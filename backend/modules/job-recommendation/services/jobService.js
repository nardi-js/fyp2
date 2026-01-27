import User from '../../user-personalization/models/User.js';
import Skill from '../../skill-mission/models/Skill.js';
import { JobRecommendationCache } from '../models/index.js';
import { APIError, NotFoundError } from '../../../utils/asyncHandler.js';
import logger from '../../../utils/logger.js';
import crypto from 'crypto';
import OpenAI from 'openai';
import { fetchJobsFromJooble } from './joobleClient.js';
import { extractJobSkills, loadSkillDictionary, normalizeForMatch } from './skillExtraction.js';
import { computeKeywordBoost, computeLocationMatch, rankJobs, scoreJob } from './jobScoring.js';
import { embedBatch } from '../../skill-mission/services/embeddingService.js';
import { cosineSimilarity } from '../../skill-mission/utils/similarity.js';

const COMMON_SKILLS_FALLBACK = [
  'JavaScript', 'TypeScript', 'Python', 'Java', 'C++', 'C#', 'Go', 'Rust',
  'React', 'Vue', 'Angular', 'Node.js', 'Express', 'Django', 'Flask',
  'MongoDB', 'PostgreSQL', 'MySQL', 'Redis', 'Elasticsearch',
  'AWS', 'Azure', 'GCP', 'Docker', 'Kubernetes', 'CI/CD',
  'Git', 'REST API', 'GraphQL', 'Microservices', 'Agile', 'HTML', 'CSS'
];

const escapeRegExp = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const stripDigits = (value) => value.replace(/[0-9]/g, '');

const addTermVariants = (terms, term) => {
  const normalized = normalizeForMatch(term);
  if (!normalized) return;
  terms.add(normalized);
  const noDigits = stripDigits(normalized);
  if (noDigits && noDigits !== normalized) terms.add(noDigits);
  normalized.split(' ').forEach((token) => {
    if (token.length > 1) {
      terms.add(token);
      const tokenNoDigits = stripDigits(token);
      if (tokenNoDigits && tokenNoDigits !== token) terms.add(tokenNoDigits);
    }
  });
};

const extractFromTerms = (jobText, terms) => {
  const normalizedText = ` ${normalizeForMatch(jobText)} `;
  return terms.filter((term) => {
    const normalizedTerm = normalizeForMatch(term);
    if (!normalizedTerm) return false;
    const pattern = new RegExp(`(?:^|\\s)${escapeRegExp(normalizedTerm)}(?:$|\\s)`);
    return pattern.test(normalizedText);
  });
};

/**
 * Job Service
 * Handles job search and recommendations with skill matching
 * 
 * @module jobService
 */

/**
 * Calculate skill match between user skills and job content
 * Enhanced version with frequency analysis and skill weighting
 * @param {Array<string>} userSkills - User's skills
 * @param {Object} job - Job object with title, description, etc
 * @returns {Object} Match result with percentage and matched skills
 */
export function calculateSkillMatch(userSkills, job) {
  if (!userSkills || userSkills.length === 0) {
    return { 
      percentage: 0, 
      matchedSkills: [], 
      totalUserSkills: 0, 
      matchedCount: 0,
      relevanceScore: 0
    };
  }

  // Combine job text fields for searching
  const jobTitle = (job.title || '').toLowerCase();
  const jobDescription = (job.description || '').toLowerCase();
  const jobCategory = (job.category?.label || job.category || '').toLowerCase();
  const jobCompany = (job.company?.display_name || job.company || '').toLowerCase();
  
  const jobText = `${jobTitle} ${jobDescription} ${jobCategory} ${jobCompany}`;

  // Find matched skills with frequency analysis
  const skillMatches = userSkills.map(skill => {
    const skillLower = skill.toLowerCase();
    
    // Check if skill is in job text
    if (!jobText.includes(skillLower)) {
      return null;
    }
    
    // Calculate frequency (how many times skill appears)
    const regex = new RegExp(skillLower.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
    const frequency = (jobText.match(regex) || []).length;
    
    // Calculate weight based on where skill appears
    let weight = 1;
    
    // Higher weight if in title
    if (jobTitle.includes(skillLower)) {
      weight += 2;
    }
    
    // Medium weight if in category
    if (jobCategory.includes(skillLower)) {
      weight += 1;
    }
    
    // Bonus for frequency
    weight += Math.min(frequency - 1, 3) * 0.5;
    
    return {
      skill,
      frequency,
      weight
    };
  }).filter(Boolean);

  const matchedSkills = skillMatches.map(m => m.skill);
  const matchedCount = matchedSkills.length;
  
  // Calculate basic percentage
  const percentage = Math.round((matchedCount / userSkills.length) * 100);
  
  // Calculate relevance score (0-100) based on weights
  const totalWeight = skillMatches.reduce((sum, m) => sum + m.weight, 0);
  const maxPossibleWeight = userSkills.length * 6; // Max weight per skill
  const relevanceScore = Math.min(Math.round((totalWeight / maxPossibleWeight) * 100), 100);
  
  return {
    percentage,
    matchedSkills,
    totalUserSkills: userSkills.length,
    matchedCount,
    relevanceScore,
    skillDetails: skillMatches
  };
}

/**
 * Get user's all skills (active and completed)
 * @param {string} userId - User ID
 * @returns {Promise<Array<string>>} Array of skill titles
 */
export async function getUserSkills(userId) {
  const user = await User.findById(userId)
    .populate('completedSkills.skillId', 'title')
    .populate('activeSkills', 'title')
    .lean();

  if (!user) {
    throw new NotFoundError('User not found');
  }

  // Combine all skills and remove duplicates
  const skills = new Set([
    ...(user.completedSkills?.map(cs => cs.skillId?.title) || []),
    ...(user.activeSkills?.map(s => s.title) || [])
  ]);

  return Array.from(skills).filter(Boolean);
}

const CACHE_TTL_MS = 60 * 60 * 1000;
const EMBEDDING_CACHE_TTL_MS = 30 * 60 * 1000;
const AI_KEYWORD_MODEL = process.env.OPENAI_KEYWORD_MODEL || 'gpt-4o-mini';
const AI_KEYWORD_MAX = 18;
const embeddingCache = new Map();
let openaiClient = null;

const buildCacheKey = ({ location, level, keywords, skillIds, page }) => {
  const normalizedLocation = normalizeForMatch(location || '');
  const normalizedKeywords = (keywords || [])
    .map((keyword) => normalizeForMatch(keyword || ''))
    .filter(Boolean)
    .sort();
  const normalizedSkills = (skillIds || []).map(String).sort();
  const base = [
    "v12",
    normalizedLocation,
    level || '',
    normalizedKeywords.join(','),
    normalizedSkills.join(','),
    page || 1,
  ].join('|');

  return crypto.createHash('sha256').update(base).digest('hex');
};

const getLevelKeyword = (level) => {
  if (!level) return '';
  if (level <= 5) return 'junior';
  if (level <= 12) return 'mid';
  return 'senior';
};

const clamp01 = (value) => Math.max(0, Math.min(1, value));

const toUnitIntervalFromCosine = (similarity) => {
  if (!Number.isFinite(similarity)) return 0;
  // Cosine similarity is usually [0,1] here, but clamp defensively.
  return clamp01(similarity);
};

const hashEmbeddingText = (text) =>
  crypto.createHash('sha1').update(normalizeForMatch(text || '')).digest('hex');

const getCachedEmbedding = (text) => {
  const key = hashEmbeddingText(text);
  const entry = embeddingCache.get(key);
  if (!entry) return null;
  if (entry.expiresAt <= Date.now()) {
    embeddingCache.delete(key);
    return null;
  }
  return entry.embedding;
};

const setCachedEmbedding = (text, embedding) => {
  if (!Array.isArray(embedding) || embedding.length === 0) return;
  const key = hashEmbeddingText(text);
  embeddingCache.set(key, {
    embedding,
    expiresAt: Date.now() + EMBEDDING_CACHE_TTL_MS,
  });
};

const embedBatchWithCache = async (texts, options = {}) => {
  const inputs = Array.isArray(texts) ? texts : [];
  if (inputs.length === 0) return [];

  const cachedResults = new Array(inputs.length).fill(null);
  const missing = [];
  const missingIndexes = [];

  inputs.forEach((text, index) => {
    const cached = getCachedEmbedding(text);
    if (cached) {
      cachedResults[index] = cached;
    } else {
      missing.push(text);
      missingIndexes.push(index);
    }
  });

  if (missing.length > 0) {
    const embedded = await embedBatch(missing, options);
    embedded.forEach((embedding, i) => {
      const idx = missingIndexes[i];
      cachedResults[idx] = embedding || [];
      setCachedEmbedding(missing[i], embedding || []);
    });
  }

  return cachedResults.map((item) => item || []);
};

const getOpenAIClient = () => {
  if (!process.env.OPENAI_API_KEY) {
    return null;
  }

  if (!openaiClient) {
    openaiClient = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }

  return openaiClient;
};

const safeJsonParse = (value) => {
  if (!value || typeof value !== 'string') {
    return null;
  }

  try {
    return JSON.parse(value);
  } catch (error) {
    const match = value.match(/\{[\s\S]*\}/);
    if (!match) {
      return null;
    }

    try {
      return JSON.parse(match[0]);
    } catch (innerError) {
      return null;
    }
  }
};

const extractResponseText = (response) => {
  if (typeof response?.output_text === 'string' && response.output_text.trim()) {
    return response.output_text;
  }

  const outputItems = Array.isArray(response?.output) ? response.output : [];
  const chunks = [];

  outputItems.forEach((item) => {
    const contentItems = Array.isArray(item?.content) ? item.content : [];
    contentItems.forEach((content) => {
      if (typeof content?.text === 'string') {
        chunks.push(content.text);
      }
    });
  });

  return chunks.join('\n');
};

const normalizeKeywordList = (keywords, { max = AI_KEYWORD_MAX } = {}) => {
  const items = Array.isArray(keywords) ? keywords : [];
  const seen = new Set();
  const result = [];

  for (const raw of items) {
    const value = typeof raw === 'string' ? raw.trim() : '';
    if (!value) continue;

    const normalized = normalizeForMatch(value);
    if (!normalized || seen.has(normalized)) continue;

    seen.add(normalized);
    result.push(value);

    if (result.length >= max) {
      break;
    }
  }

  return result;
};

const buildAiKeywordPrompt = ({
  profileText,
  explicitKeywords = [],
  interests = [],
  levelLabel,
  location,
}) => {
  const explicit = explicitKeywords.slice(0, 10).join(', ') || 'none';
  const interestList = interests.slice(0, 12).join(', ') || 'none';
  const levelLine = levelLabel || 'unspecified';
  const locationLine = location || 'remote';

  return [
    'You are helping generate job-search keywords.',
    'Return STRICT JSON only with shape: {"keywords": string[]}.',
    `Constraints:`,
    `- Use English.`,
    `- Focus on roles, specializations, and tools.`,
    `- Prefer 2-4 word phrases.`,
    `- Avoid generic words like "developer" alone.`,
    `- Do not simply copy course titles; infer logical job keywords.`,
    `Context:`,
    `- Level: ${levelLine}.`,
    `- Preferred location: ${locationLine}.`,
    `- Explicit user keywords: ${explicit}.`,
    `- User interests: ${interestList}.`,
    `- User profile summary: ${profileText}.`,
    `Output 10-18 keywords ordered by usefulness.`,
  ].join('\n');
};

const generateAiKeywords = async ({
  profileText,
  explicitKeywords = [],
  interests = [],
  levelLabel,
  location,
}) => {
  const client = getOpenAIClient();
  if (!client) {
    return [];
  }

  const prompt = buildAiKeywordPrompt({
    profileText,
    explicitKeywords,
    interests,
    levelLabel,
    location,
  });

  try {
    const response = await client.responses.create({
      model: AI_KEYWORD_MODEL,
      temperature: 0.2,
      max_output_tokens: 300,
      input: prompt,
    });

    const responseText = extractResponseText(response);
    const parsed = safeJsonParse(responseText || '');
    const keywords = normalizeKeywordList(parsed?.keywords || []);

    if (keywords.length > 0) {
      logger.info(`[jobs] AI keywords generated (${keywords.length})`);
    }

    return keywords;
  } catch (error) {
    logger.warn(`[jobs] AI keyword generation failed: ${error.message}`);
    return [];
  }
};

const buildUserJobProfileText = ({
  keywords = [],
  location,
  level,
  skillKeywords = [],
  skillTitles = [],
}) => {
  const topKeywords = keywords.slice(0, 20).join(', ') || 'none';
  const topSkillKeywords = skillKeywords.slice(0, 30).join(', ') || 'none';
  const topSkillTitles = skillTitles.slice(0, 15).join(', ') || 'none';
  const levelLabel = getLevelKeyword(level) || 'unspecified';

  return [
    `Role level: ${levelLabel}.`,
    `Preferred location: ${location || 'remote'}.`,
    `Interests and keywords: ${topKeywords}.`,
    `Completed or active courses: ${topSkillTitles}.`,
    `Skills and related terms: ${topSkillKeywords}.`,
  ].join(' ');
};

const getUserRecommendationProfile = async (userId, options = {}) => {
  const user = await User.findById(userId)
    .populate('completedSkills.skillId', 'title category aliases tags keywords searchTerms')
    .populate('activeSkills', 'title category aliases tags keywords searchTerms')
    .select('level location interests profileKeywords personalizationAnswers completedSkills activeSkills')
    .lean();

  if (!user) {
    throw new NotFoundError('User not found');
  }

  const skillDocs = [
    ...(user.completedSkills || []).map((skill) => skill.skillId),
    ...(user.activeSkills || []),
  ].filter(Boolean);

  const skillIdSet = new Set(skillDocs.map((skill) => skill._id.toString()));
  const skillKeywordSet = new Set();
  const skillTitleSet = new Set();

  skillDocs.forEach((skill) => {
    if (skill.title) skillKeywordSet.add(skill.title);
    if (skill.title) skillTitleSet.add(skill.title);
    if (skill.category) skillKeywordSet.add(skill.category);
    (Array.isArray(skill.aliases) ? skill.aliases : []).forEach((alias) => {
      if (alias) skillKeywordSet.add(alias);
    });
    (Array.isArray(skill.tags) ? skill.tags : []).forEach((tag) => {
      if (tag) skillKeywordSet.add(tag);
    });
    (Array.isArray(skill.keywords) ? skill.keywords : []).forEach((keyword) => {
      if (keyword) skillKeywordSet.add(keyword);
    });
    (Array.isArray(skill.searchTerms) ? skill.searchTerms : []).forEach((term) => {
      if (term) skillKeywordSet.add(term);
    });
  });

  const interestKeywords = (user.interests || []).map((interest) => interest.skill);
  const profileKeywords = Array.isArray(user.profileKeywords) ? user.profileKeywords : [];
  const levelKeyword = getLevelKeyword(user.level);
  const explicitKeywords = Array.isArray(options.keywords) ? options.keywords : [];
  const profileText = [
    user.personalizationAnswers?.goal,
    user.personalizationAnswers?.note,
    ...(user.personalizationAnswers?.interests || []).map((item) =>
      typeof item === 'string' ? item : item?.skill
    ),
    ...interestKeywords,
    ...profileKeywords,
    ...Array.from(skillTitleSet),
  ]
    .filter(Boolean)
    .join('. ');

  const aiKeywords = await generateAiKeywords({
    profileText,
    explicitKeywords,
    interests: interestKeywords,
    levelLabel: levelKeyword,
    location: options.location || user.location || 'remote',
  });

  const baseKeywords = normalizeKeywordList([
    ...explicitKeywords,
    ...interestKeywords,
    ...profileKeywords,
    ...Array.from(skillKeywordSet).slice(0, 12),
    levelKeyword,
  ]);

  const keywords = aiKeywords.length > 0
    ? normalizeKeywordList([
        ...explicitKeywords,
        ...aiKeywords,
        ...interestKeywords,
        ...profileKeywords,
        levelKeyword,
      ])
    : baseKeywords;

  const keywordMode = aiKeywords.length > 0 ? 'ai' : 'base';
  logger.info(
    `[jobs] keyword-mode=${keywordMode} total=${keywords.length} location=${options.location || user.location || 'remote'}`
  );

  const skillKeywords = Array.from(skillKeywordSet).filter(Boolean);
  const skillTitles = Array.from(skillTitleSet).filter(Boolean);

  return {
    user,
    level: user.level,
    location: options.location || user.location || 'remote',
    keywords,
    keywordMode,
    userSkillIds: Array.from(skillIdSet),
    skillKeywords,
    skillTitles,
  };
};



/**
 * Get jobs with skill matching for user
 * @param {string} userId - User ID
 * @param {Object} options - Search options
 * @returns {Promise<Object>} Jobs with match scores
 */
export async function getJobsWithMatching(userId, options = {}) {
  const {
    page = 1,
    resultsPerPage = 20,
    query = '',
    location = 'us'
  } = options;

  // Get user skills in parallel with jobs
  const [userSkills, jobsData] = await Promise.all([
    getUserSkills(userId),
    fetchJobsFromJooble({ 
      keywords: query || 'software developer', 
      location, 
      page 
    })
  ]);

  // Add skill matching to each job
  const jobsWithMatching = (jobsData.jobs || []).map(job => {
    const matchData = calculateSkillMatch(userSkills, job);
    
    return {
      id: job.id || crypto.randomUUID(),
      title: job.title,
      company: job.company || 'Company Name',
      location: job.location || location,
      snippet: job.snippet || '',
      description: job.snippet || '',
      salary: job.salary || '',
      source: job.source || 'jooble',
      type: job.type || 'Full-time',
      link: job.link || '',
      updated: job.updated || new Date().toISOString(),
      redirect_url: job.link,
      ...matchData
    };
  });

  // Sort by relevance score first, then by match percentage
  jobsWithMatching.sort((a, b) => {
    if (b.relevanceScore !== a.relevanceScore) {
      return b.relevanceScore - a.relevanceScore;
    }
    return b.percentage - a.percentage;
  });

  return {
    jobs: jobsWithMatching,
    total: jobsData.totalCount || 0,
    page,
    resultsPerPage,
    userSkills
  };
}

/**
 * Get personalized job recommendations
 * @param {string} userId - User ID
 * @param {number} limit - Number of recommendations
 * @returns {Promise<Array>} Recommended jobs
 */
export async function getRecommendations(userId, options = {}) {
  const limit = options.limit || 20;
  const page = options.page || 1;

  const {
    userSkillIds,
    keywords,
    location,
    level,
    skillKeywords,
    skillTitles,
  } = await getUserRecommendationProfile(userId, options);

  const cacheKey = buildCacheKey({
    location,
    level,
    keywords,
    skillIds: userSkillIds,
    page,
  });

  const cached = await JobRecommendationCache.findOne({ cacheKey }).lean();
  const now = Date.now();

  // Return cache only if not forced and cache is still valid
  if (!options.force && cached && cached.expiresAt?.getTime() > now) {
    return {
      ...cached.payload,
      cached: true,
      warning: null,
    };
  }

  const skillDictionary = await loadSkillDictionary();
  const queryKeywords = keywords.slice(0, 10).join(' ');

  let jobsData;
  try {
    jobsData = await fetchJobsFromJooble({
      keywords: queryKeywords || 'software developer',
      location,
      page,
    });
  } catch (error) {
    if (cached) {
      return {
        ...cached.payload,
        cached: true,
        warning: 'stale_cache',
      };
    }

    throw new APIError('Job recommendations are unavailable right now', 503);
  }

  const userSkillSet = new Set(userSkillIds);
  
  // Create a map of skill IDs to skill titles for quick lookup
  const skillIdToTitle = new Map();
  skillDictionary.forEach((skill) => {
    skillIdToTitle.set(skill.id, skill.title);
  });

  const jobsList = jobsData.jobs || [];
  const jobTexts = jobsList.map((job) =>
    [
      job.title || '',
      job.snippet || '',
      job.description || '',
      job.company || job.company_name || '',
      job.location || '',
    ].join(' ')
  );

  let userEmbedding = null;
  let jobEmbeddings = [];
  const canUseEmbeddings = Boolean(process.env.OPENAI_API_KEY) && jobTexts.length > 0;

  if (canUseEmbeddings) {
    const userProfileText = buildUserJobProfileText({
      keywords,
      location,
      level,
      skillKeywords,
      skillTitles,
    });

    try {
      const embeddings = await embedBatchWithCache([userProfileText, ...jobTexts], {
        requestId: 'job-recommendations',
        batchSize: 50,
      });

      userEmbedding = embeddings[0] || null;
      jobEmbeddings = embeddings.slice(1);
    } catch (error) {
      logger.warn('[jobs] Embedding scoring failed, falling back to keyword scoring');
      userEmbedding = null;
      jobEmbeddings = [];
    }
  }
  
  const jobResults = jobsList.map((job, index) => {
    const jobText = [
      job.title || '',
      job.snippet || '',
      job.description || '',
    ].join(' ');

    const jobSkillIds = extractJobSkills(jobText, skillDictionary);
    
    // Match user skills directly with job title/snippet using skill titles
    const normalizedJobText = normalizeForMatch(jobText);
    const titleMatchedSkillIds = userSkillIds.filter(skillId => {
      const skillTitle = skillIdToTitle.get(skillId);
      if (!skillTitle) return false;
      
      const normalizedSkillTitle = normalizeForMatch(skillTitle);
      return normalizedJobText.includes(normalizedSkillTitle);
    });
    
    // Combine both methods: skills extracted from job + skills matched from user
    const allMatchedSkillIds = Array.from(new Set([
      ...jobSkillIds.filter(id => userSkillSet.has(id)),
      ...titleMatchedSkillIds
    ]));
    
    // All job skills (extracted + any skills mentioned)
    const allJobSkillIds = Array.from(new Set([...jobSkillIds, ...titleMatchedSkillIds]));
    
    const keywordBoost = computeKeywordBoost(
      `${job.title || ''} ${job.snippet || ''}`,
      keywords
    );

    // Calculate score based on job skill requirements (matched vs missing)
    const totalJobSkills = Math.max(allJobSkillIds.length, 1);
    const skillMatchRatio = allMatchedSkillIds.length / totalJobSkills;
    const locationMatch = computeLocationMatch(job.location, location);
    
    // Score blends skills/location/keywords with optional embedding similarity.
    let embeddingScore = 0;
    if (userEmbedding && Array.isArray(jobEmbeddings[index]) && jobEmbeddings[index].length > 0) {
      embeddingScore = toUnitIntervalFromCosine(
        cosineSimilarity(userEmbedding, jobEmbeddings[index])
      );
    }

    const hasExtractedSkills = allJobSkillIds.length > 0;
    const calculatedScore = userEmbedding
      ? hasExtractedSkills
        ? (0.50 * skillMatchRatio) +
          (0.15 * locationMatch) +
          (0.10 * keywordBoost) +
          (0.25 * embeddingScore)
        : (0.25 * skillMatchRatio) +
          (0.20 * locationMatch) +
          (0.15 * keywordBoost) +
          (0.40 * embeddingScore)
      : (0.7 * skillMatchRatio) + (0.2 * locationMatch) + (0.1 * keywordBoost);
    
    const missingSkillIds = allJobSkillIds.filter(
      (skillId) => !userSkillSet.has(skillId)
    );
    
    // Convert matched skill IDs to skill names
    const matchedSkills = allMatchedSkillIds
      .map((skillId) => skillIdToTitle.get(skillId))
      .filter(Boolean);
    
    // Convert missing skill IDs to skill names
    const missingSkills = missingSkillIds
      .map((skillId) => skillIdToTitle.get(skillId))
      .filter(Boolean);

    const postedAt = job.updated ? new Date(job.updated).getTime() : 0;

    return {
      id: job.id?.toString() || job.link || job.url,
      title: job.title || 'Untitled Role',
      company: job.company || job.company_name || 'Company Name',
      location: job.location || location,
      applyUrl: job.link || job.url,
      score: calculatedScore,
      skillMatch: skillMatchRatio,
      locationMatch: locationMatch,
      embeddingScore,
      matchedSkills,
      missingSkills,
      postedAt,
    };
  });

  const ranked = rankJobs(jobResults).map((job) => ({
    id: job.id,
    title: job.title,
    company: job.company,
    location: job.location,
      applyUrl: job.applyUrl,
      score: job.score,
      skillMatch: job.skillMatch,
      matchedSkills: job.matchedSkills,
      missingSkills: job.missingSkills,
      embeddingScore: job.embeddingScore,
    }));

  const pageSize = jobsData.jobs?.length || limit;
  const total = jobsData.totalCount || ranked.length;
  const pagedResults = ranked.slice(0, pageSize);
  const payload = {
    source: 'jooble',
    cached: false,
    warning: null,
    query: {
      location,
      level,
      keywords,
      embedding: Boolean(userEmbedding),
    },
    results: pagedResults,
    total,
    page,
    limit: pageSize,
    hasMore: page * pageSize < total,
  };

  try {
    await JobRecommendationCache.findOneAndUpdate(
      { cacheKey },
      {
        cacheKey,
        payload,
        expiresAt: new Date(now + CACHE_TTL_MS),
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  } catch (error) {
    logger.warn('Failed to cache job recommendations');
  }

  return payload;
}

/**
 * Get job by ID with skill matching
 * @param {string} userId - User ID
 * @param {string} jobId - Job ID from external API
 * @returns {Promise<Object>} Job details with matching info
 */
export async function getJobById(userId, jobId) {
  // First, try to get from recommendations cache
  const {
    userSkillIds,
    keywords,
    location,
    level,
  } = await getUserRecommendationProfile(userId, {});

  const cacheKey = buildCacheKey({
    location,
    level,
    keywords,
    skillIds: userSkillIds,
    page: 1,
  });

  const cached = await JobRecommendationCache.findOne({ cacheKey }).lean();
  
  // Try to find job in cache first
  if (cached && cached.payload && cached.payload.results) {
    const cachedJob = cached.payload.results.find(j => j.id === jobId || j.id?.toString() === jobId);
    if (cachedJob) {
      // Get user skills for additional calculations
      const userSkills = await getUserSkills(userId);
      const missingSkills = await getMissingSkills(userSkills, cachedJob);
      const suggestedSkills = await getSuggestedSkills(missingSkills);

      const applyUrl = cachedJob.applyUrl || cachedJob.link || cachedJob.url || cachedJob.redirect_url;

      return {
        ...cachedJob,
        snippet: cachedJob.snippet || '',
        fullDescription: cachedJob.snippet || '',
        applyUrl,
        link: applyUrl,
        redirect_url: applyUrl,
        suggestedSkills
      };
    }
  }

  // If not in cache, fetch fresh recommendations
  logger.info('Job not in cache, fetching fresh recommendations');
  const recommendations = await getRecommendations(userId, { force: true });
  
  const job = recommendations.results?.find(j => j.id === jobId || j.id?.toString() === jobId);
  
  if (!job) {
    throw new NotFoundError('Job not found');
  }

  // Get user skills for additional calculations
  const userSkills = await getUserSkills(userId);
  const missingSkills = await getMissingSkills(userSkills, job);
  const suggestedSkills = await getSuggestedSkills(missingSkills);
  const applyUrl = job.applyUrl || job.link || job.url || job.redirect_url;

  return {
    ...job,
    snippet: job.snippet || '',
    fullDescription: job.snippet || '',
    applyUrl,
    link: applyUrl,
    redirect_url: applyUrl,
    suggestedSkills
  };
}

/**
 * Get missing skills for a job
 * @param {Array<string>} userSkills - User's current skills
 * @param {Object} job - Job object
 * @returns {Promise<Array<string>>} Missing skills
 */
export async function getMissingSkills(userSkills, job) {
  // If job already has missingSkills array, return it
  if (job.missingSkills && Array.isArray(job.missingSkills)) {
    return job.missingSkills;
  }

  // Otherwise, calculate from common skills
  const commonSkills = COMMON_SKILLS_FALLBACK;

  const jobText = [
    job.title || '',
    job.description || '',
    job.snippet || '',
    job.category?.label || job.category || ''
  ].join(' ').toLowerCase();

  const userSkillsLower = userSkills.map(s => s.toLowerCase());
  
  // Find skills mentioned in job but not in user's skills
  const missing = commonSkills.filter(skill => {
    const skillLower = skill.toLowerCase();
    return jobText.includes(skillLower) && !userSkillsLower.includes(skillLower);
  });

  return missing;
}

/**
 * Get suggested skills to learn for missing skills
 * @param {Array<string>} missingSkills - Skills user doesn't have
 * @returns {Promise<Array>} Suggested internal skills
 */
export async function getSuggestedSkills(missingSkills) {
  if (!missingSkills || missingSkills.length === 0) {
    return [];
  }

  // Find skills matching the missing skills
  const skills = await Skill.find({
    $or: missingSkills.map(skill => ({
      title: { $regex: skill, $options: 'i' }
    })),
    isActive: true
  })
    .populate('missions', 'title type difficulty')
    .select('title description duration xpReward difficulty category missions')
    .lean();

  return skills.map(skill => ({
    skillId: skill._id,
    skill: skill.title,
    description: skill.description,
    duration: skill.duration,
    xpReward: skill.xpReward,
    missionsCount: skill.missions?.length || 0,
    difficulty: skill.difficulty,
    category: skill.category
  }));
}

/**
 * Generate learning roadmap for job
 * @param {Array<string>} missingSkills - Skills user doesn't have
 * @returns {Promise<Array>} Learning roadmap
 */
export async function generateRoadmap(missingSkills) {
  if (!missingSkills || missingSkills.length === 0) {
    return [];
  }

  const roadmap = await getSuggestedSkills(missingSkills);

  // Sort by difficulty (beginner first)
  const difficultyOrder = { beginner: 1, intermediate: 2, advanced: 3 };
  roadmap.sort((a, b) => 
    (difficultyOrder[a.difficulty] || 2) - (difficultyOrder[b.difficulty] || 2)
  );

  return roadmap;
}
