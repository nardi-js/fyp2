import User from "../../user-personalization/models/User.js";
import Skill from "../../skill-mission/models/Skill.js";
import { JobRecommendationCache } from "../models/index.js";
import { APIError, NotFoundError } from "../../../utils/asyncHandler.js";
import logger from "../../../utils/logger.js";
import crypto from "crypto";
import OpenAI from "openai";
import {
  fetchJobsFromJooble,
  fetchMultiplePagesFromJooble,
} from "./joobleClient.js";
import {
  extractJobSkills,
  loadSkillDictionary,
  normalizeForMatch,
} from "./skillExtraction.js";
import {
  computeKeywordBoost,
  computeLocationMatch,
  rankJobs,
  scoreJob,
} from "./jobScoring.js";

const COMMON_SKILLS_FALLBACK = [
  "JavaScript",
  "TypeScript",
  "Python",
  "Java",
  "C++",
  "C#",
  "Go",
  "Rust",
  "React",
  "Vue",
  "Angular",
  "Node.js",
  "Express",
  "Django",
  "Flask",
  "MongoDB",
  "PostgreSQL",
  "MySQL",
  "Redis",
  "Elasticsearch",
  "AWS",
  "Azure",
  "GCP",
  "Docker",
  "Kubernetes",
  "CI/CD",
  "Git",
  "REST API",
  "GraphQL",
  "Microservices",
  "Agile",
  "HTML",
  "CSS",
];

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const stripDigits = (value) => value.replace(/[0-9]/g, "");

const addTermVariants = (terms, term) => {
  const normalized = normalizeForMatch(term);
  if (!normalized) return;
  terms.add(normalized);
  const noDigits = stripDigits(normalized);
  if (noDigits && noDigits !== normalized) terms.add(noDigits);
  normalized.split(" ").forEach((token) => {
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
    const pattern = new RegExp(
      `(?:^|\\s)${escapeRegExp(normalizedTerm)}(?:$|\\s)`,
    );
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
      relevanceScore: 0,
    };
  }

  // Combine job text fields for searching
  const jobTitle = (job.title || "").toLowerCase();
  const jobDescription = (job.description || "").toLowerCase();
  const jobCategory = (job.category?.label || job.category || "").toLowerCase();
  const jobCompany = (
    job.company?.display_name ||
    job.company ||
    ""
  ).toLowerCase();

  const jobText = `${jobTitle} ${jobDescription} ${jobCategory} ${jobCompany}`;

  // Find matched skills with frequency analysis
  const skillMatches = userSkills
    .map((skill) => {
      const skillLower = skill.toLowerCase();

      // Check if skill is in job text
      if (!jobText.includes(skillLower)) {
        return null;
      }

      // Calculate frequency (how many times skill appears)
      const regex = new RegExp(
        skillLower.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        "gi",
      );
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
        weight,
      };
    })
    .filter(Boolean);

  const matchedSkills = skillMatches.map((m) => m.skill);
  const matchedCount = matchedSkills.length;

  // Calculate basic percentage
  const percentage = Math.round((matchedCount / userSkills.length) * 100);

  // Calculate relevance score (0-100) based on weights
  const totalWeight = skillMatches.reduce((sum, m) => sum + m.weight, 0);
  const maxPossibleWeight = userSkills.length * 6; // Max weight per skill
  const relevanceScore = Math.min(
    Math.round((totalWeight / maxPossibleWeight) * 100),
    100,
  );

  return {
    percentage,
    matchedSkills,
    totalUserSkills: userSkills.length,
    matchedCount,
    relevanceScore,
    skillDetails: skillMatches,
  };
}

/**
 * Get user's all skills (active and completed)
 * @param {string} userId - User ID
 * @returns {Promise<Array<string>>} Array of skill titles
 */
export async function getUserSkills(userId) {
  const user = await User.findById(userId)
    .populate("completedSkills.skillId", "title")
    .populate("activeSkills", "title")
    .lean();

  if (!user) {
    throw new NotFoundError("User not found");
  }

  // Combine all skills and remove duplicates
  const skills = new Set([
    ...(user.completedSkills?.map((cs) => cs.skillId?.title) || []),
    ...(user.activeSkills?.map((s) => s.title) || []),
  ]);

  return Array.from(skills).filter(Boolean);
}

const CACHE_TTL_MS = 60 * 60 * 1000;
const AI_KEYWORD_MODEL = process.env.OPENAI_KEYWORD_MODEL || "gpt-4o-mini";
const AI_KEYWORD_MAX = 18;
let openaiClient = null;

const buildCacheKey = ({ location, level, keywords, skillIds, page }) => {
  const normalizedLocation = normalizeForMatch(location || "");
  const normalizedKeywords = (keywords || [])
    .map((keyword) => normalizeForMatch(keyword || ""))
    .filter(Boolean)
    .sort();
  const normalizedSkills = (skillIds || []).map(String).sort();
  const base = [
    "v12",
    normalizedLocation,
    level || "",
    normalizedKeywords.join(","),
    normalizedSkills.join(","),
    page || 1,
  ].join("|");

  return crypto.createHash("sha256").update(base).digest("hex");
};

const getLevelKeyword = (level) => {
  if (!level) return "";
  if (level <= 5) return "junior";
  if (level <= 12) return "mid";
  return "senior";
};

const clamp01 = (value) => Math.max(0, Math.min(1, value));

/**
 * Generate required skills for a job using AI
 * @param {string} jobTitle - Job title
 * @param {string} jobSnippet - Job description snippet
 * @param {Array} skillDictionary - Available skills from database
 * @returns {Promise<Array<string>>} Array of skill IDs (max 25)
 */
const generateJobSkillsWithAI = async (jobTitle, jobSnippet, skillDictionary) => {
  const client = getOpenAIClient();
  if (!client) {
    // Fallback to extraction if no API key
    return extractJobSkills(`${jobTitle} ${jobSnippet}`, skillDictionary);
  }

  try {
    // Get available skill titles from dictionary
    const availableSkills = skillDictionary.map(s => s.title).slice(0, 100); // Limit to avoid token overflow
    
    const prompt = `You are a job requirements analyzer. Based on the job title and description, identify the required skills.

Job Title: ${jobTitle}
Job Description: ${jobSnippet}

Available skills in our database:
${availableSkills.join(', ')}

Analyze this job posting and return ONLY the skills that are genuinely required for this position. 
Focus on technical skills, tools, frameworks, and technologies mentioned or implied by the job.
Return a maximum of 25 skills.

Return STRICT JSON format: {"skills": ["skill1", "skill2", ...]}

Rules:
1. Only return skills from the available skills list above
2. Match skills exactly as they appear in the list
3. Prioritize skills explicitly mentioned in the job posting
4. Include implied skills that are standard for this role
5. Maximum 25 skills
6. No explanations, only JSON`;

    const response = await client.chat.completions.create({
      model: AI_KEYWORD_MODEL,
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.3,
      max_tokens: 500,
    });

    const content = response.choices?.[0]?.message?.content || '';
    const parsed = safeJsonParse(content);
    
    if (!parsed || !Array.isArray(parsed.skills)) {
      logger.warn('[AI] Failed to parse AI response, falling back to extraction');
      return extractJobSkills(`${jobTitle} ${jobSnippet}`, skillDictionary);
    }

    // Map skill titles to IDs
    const skillTitleToId = new Map();
    skillDictionary.forEach(skill => {
      skillTitleToId.set(normalizeForMatch(skill.title), skill.id);
    });

    const skillIds = parsed.skills
      .slice(0, 25) // Max 25 skills
      .map(skillTitle => skillTitleToId.get(normalizeForMatch(skillTitle)))
      .filter(Boolean);

    logger.info(`[AI] Generated ${skillIds.length} skills for job: ${jobTitle}`);
    return skillIds;

  } catch (error) {
    logger.warn('[AI] Error generating job skills with AI:', error.message);
    // Fallback to extraction
    return extractJobSkills(`${jobTitle} ${jobSnippet}`, skillDictionary);
  }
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
  if (!value || typeof value !== "string") {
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
  if (
    typeof response?.output_text === "string" &&
    response.output_text.trim()
  ) {
    return response.output_text;
  }

  const outputItems = Array.isArray(response?.output) ? response.output : [];
  const chunks = [];

  outputItems.forEach((item) => {
    const contentItems = Array.isArray(item?.content) ? item.content : [];
    contentItems.forEach((content) => {
      if (typeof content?.text === "string") {
        chunks.push(content.text);
      }
    });
  });

  return chunks.join("\n");
};

const normalizeKeywordList = (keywords, { max = AI_KEYWORD_MAX } = {}) => {
  const items = Array.isArray(keywords) ? keywords : [];
  const seen = new Set();
  const result = [];

  for (const raw of items) {
    const value = typeof raw === "string" ? raw.trim() : "";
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
  const explicit = explicitKeywords.slice(0, 10).join(", ") || "none";
  const interestList = interests.slice(0, 12).join(", ") || "none";
  const levelLine = levelLabel || "unspecified";
  const locationLine = location || "remote";

  return [
    "You are helping generate job-search keywords.",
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
  ].join("\n");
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
    const parsed = safeJsonParse(responseText || "");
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
  const topKeywords = keywords.slice(0, 20).join(", ") || "none";
  const topSkillKeywords = skillKeywords.slice(0, 30).join(", ") || "none";
  const topSkillTitles = skillTitles.slice(0, 15).join(", ") || "none";
  const levelLabel = getLevelKeyword(level) || "unspecified";

  return [
    `Role level: ${levelLabel}.`,
    `Preferred location: ${location || "remote"}.`,
    `Interests and keywords: ${topKeywords}.`,
    `Completed or active courses: ${topSkillTitles}.`,
    `Skills and related terms: ${topSkillKeywords}.`,
  ].join(" ");
};

const getUserRecommendationProfile = async (userId, options = {}) => {
  const user = await User.findById(userId)
    .populate(
      "completedSkills.skillId",
      "title category aliases tags keywords searchTerms",
    )
    .populate(
      "activeSkills",
      "title category aliases tags keywords searchTerms",
    )
    .select(
      "level location interests profileKeywords personalizationAnswers completedSkills activeSkills",
    )
    .lean();

  if (!user) {
    throw new NotFoundError("User not found");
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
    (Array.isArray(skill.searchTerms) ? skill.searchTerms : []).forEach(
      (term) => {
        if (term) skillKeywordSet.add(term);
      },
    );
  });

  const interestKeywords = (user.interests || []).map(
    (interest) => interest.skill,
  );
  const profileKeywords =
    Array.isArray(user.profileKeywords) ? user.profileKeywords : [];
  const levelKeyword = getLevelKeyword(user.level);
  const explicitKeywords =
    Array.isArray(options.keywords) ? options.keywords : [];
  const profileText = [
    user.personalizationAnswers?.goal,
    user.personalizationAnswers?.note,
    ...(user.personalizationAnswers?.interests || []).map((item) =>
      typeof item === "string" ? item : item?.skill,
    ),
    ...interestKeywords,
    ...profileKeywords,
    ...Array.from(skillTitleSet),
  ]
    .filter(Boolean)
    .join(". ");

  const aiKeywords = await generateAiKeywords({
    profileText,
    explicitKeywords,
    interests: interestKeywords,
    levelLabel: levelKeyword,
    location: options.location || user.location || "remote",
  });

  const baseKeywords = normalizeKeywordList([
    ...explicitKeywords,
    ...interestKeywords,
    ...profileKeywords,
    ...Array.from(skillKeywordSet).slice(0, 12),
    levelKeyword,
  ]);

  const keywords =
    aiKeywords.length > 0 ?
      normalizeKeywordList([
        ...explicitKeywords,
        ...aiKeywords,
        ...interestKeywords,
        ...profileKeywords,
        levelKeyword,
      ])
    : baseKeywords;

  const keywordMode = aiKeywords.length > 0 ? "ai" : "base";
  logger.info(
    `[jobs] keyword-mode=${keywordMode} total=${keywords.length} location=${options.location || user.location || "remote"}`,
  );

  const skillKeywords = Array.from(skillKeywordSet).filter(Boolean);
  const skillTitles = Array.from(skillTitleSet).filter(Boolean);

  return {
    user,
    level: user.level,
    location: options.location || user.location || "remote",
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
    query = "",
    location = "us",
  } = options;

  // Get user skills in parallel with jobs
  const [userSkills, jobsData] = await Promise.all([
    getUserSkills(userId),
    fetchJobsFromJooble({
      keywords: query || "software developer",
      location,
      page,
    }),
  ]);

  // Add skill matching to each job
  const jobsWithMatching = (jobsData.jobs || []).map((job) => {
    const matchData = calculateSkillMatch(userSkills, job);

    return {
      id: job.id || crypto.randomUUID(),
      title: job.title,
      company: job.company || "Company Name",
      location: job.location || location,
      snippet: job.snippet || "",
      description: job.snippet || "",
      salary: job.salary || "",
      source: job.source || "jooble",
      type: job.type || "Full-time",
      link: job.link || "",
      updated: job.updated || new Date().toISOString(),
      redirect_url: job.link,
      ...matchData,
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
    userSkills,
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

  // Check minimum completed skills requirement
  const user = await User.findById(userId).select("completedSkills").lean();
  if (!user) {
    throw new NotFoundError("User not found");
  }

  const completedSkillsCount = user.completedSkills?.length || 0;
  const MIN_COMPLETED_SKILLS = 20;

  // Return locked state if user has less than minimum required skills
  if (completedSkillsCount < MIN_COMPLETED_SKILLS) {
    return {
      source: "locked",
      cached: false,
      locked: true,
      completedSkillsCount,
      requiredSkills: MIN_COMPLETED_SKILLS,
      message: "Complete at least 20 skills to unlock job recommendations",
      results: [],
      total: 0,
      page,
      limit,
      hasMore: false,
    };
  }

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
      completedSkillsCount,
    };
  }

  const skillDictionary = await loadSkillDictionary();
  const queryKeywords = keywords.slice(0, 10).join(" ");

  let jobsData;
  try {
    // Fetch multiple pages to get ~50 jobs (3 pages × ~20 jobs each)
    jobsData = await fetchMultiplePagesFromJooble({
      keywords: queryKeywords || "software developer",
      location,
    }, 3); // Fetch 3 pages to get approximately 50-60 jobs
  } catch (error) {
    if (cached) {
      return {
        ...cached.payload,
        cached: true,
        warning: "stale_cache",
      };
    }

    throw new APIError("Job recommendations are unavailable right now", 503);
  }

  const jobsList = jobsData.jobs || [];

  const userSkillSet = new Set(userSkillIds);

  // Create a map of skill IDs to skill titles for quick lookup
  const skillIdToTitle = new Map();
  skillDictionary.forEach((skill) => {
    skillIdToTitle.set(skill.id, skill.title);
  });

  // Process jobs with AI-generated skill requirements
  // Batch process to optimize AI calls (process 10 jobs at a time for ~50 total jobs)
  const batchSize = 10;
  const jobResults = [];
  
  logger.info(`[AI] Processing ${jobsList.length} jobs with AI skill generation...`);
  
  for (let i = 0; i < jobsList.length; i += batchSize) {
    const batch = jobsList.slice(i, i + batchSize);
    logger.info(`[AI] Processing batch ${Math.floor(i / batchSize) + 1}/${Math.ceil(jobsList.length / batchSize)} (${batch.length} jobs)`);
    
    const batchResults = await Promise.all(
      batch.map(async (job) => {
        // Use AI to generate required skills for this job (max 25)
        const jobRequiredSkillIds = await generateJobSkillsWithAI(
          job.title || '',
          job.snippet || job.description || '',
          skillDictionary
        );

        // Skills yang user punya dan match dengan job requirements
        const matchedSkillIds = jobRequiredSkillIds.filter((id) =>
          userSkillSet.has(id),
        );

        // Skills yang job butuhkan tapi user belum punya
        const missingSkillIds = jobRequiredSkillIds.filter(
          (id) => !userSkillSet.has(id),
        );

        const keywordBoost = computeKeywordBoost(
          `${job.title || ""} ${job.snippet || ""}`,
          keywords,
        );

        // Calculate score: seberapa qualified user untuk job ini
        const totalJobSkills = Math.max(jobRequiredSkillIds.length, 1);
        const skillMatchRatio = matchedSkillIds.length / totalJobSkills;
        const locationMatch = computeLocationMatch(job.location, location);

        // Simple keyword-based scoring (no AI/embedding)
        const calculatedScore =
          0.7 * skillMatchRatio + 0.2 * locationMatch + 0.1 * keywordBoost;

        // Convert to skill names
        const matchedSkills = matchedSkillIds
          .map((skillId) => skillIdToTitle.get(skillId))
          .filter(Boolean);

        const missingSkills = missingSkillIds
          .map((skillId) => skillIdToTitle.get(skillId))
          .filter(Boolean);

        const postedAt = job.updated ? new Date(job.updated).getTime() : 0;

        // Percentage = seberapa banyak job requirements yang user penuhi
        const percentage =
          jobRequiredSkillIds.length > 0 ?
            Math.round((matchedSkillIds.length / jobRequiredSkillIds.length) * 100)
          : 0;

        return {
          id: job.id?.toString() || job.link || job.url,
          title: job.title || "Untitled Role",
          company: job.company || job.company_name || "Company Name",
          location: job.location || location,
          applyUrl: job.link || job.url,
          score: calculatedScore,
          percentage,
          skillMatch: skillMatchRatio,
          locationMatch: locationMatch,
          matchedSkills,
          missingSkills,
          postedAt,
        };
      })
    );
    
    jobResults.push(...batchResults);
  }

  const ranked = rankJobs(jobResults).map((job) => ({
    id: job.id,
    title: job.title,
    company: job.company,
    location: job.location,
    applyUrl: job.applyUrl,
    score: job.score,
    percentage: job.percentage,
    skillMatch: job.skillMatch,
    matchedSkills: job.matchedSkills,
    missingSkills: job.missingSkills,
  }));

  const pageSize = jobsData.jobs?.length || limit;
  const total = jobsData.totalCount || ranked.length;
  const pagedResults = ranked.slice(0, pageSize);
  const payload = {
    source: "jooble",
    cached: false,
    warning: null,
    locked: false,
    completedSkillsCount,
    query: {
      location,
      level,
      keywords,
      embedding: false, // No more AI/embedding matching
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
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );
  } catch (error) {
    logger.warn("Failed to cache job recommendations");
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
  const { userSkillIds, keywords, location, level } =
    await getUserRecommendationProfile(userId, {});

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
    const cachedJob = cached.payload.results.find(
      (j) => j.id === jobId || j.id?.toString() === jobId,
    );
    if (cachedJob) {
      // Get user skills for additional calculations
      const userSkills = await getUserSkills(userId);
      const missingSkills = await getMissingSkills(userSkills, cachedJob);
      const suggestedSkills = await getSuggestedSkills(missingSkills);

      const applyUrl =
        cachedJob.applyUrl ||
        cachedJob.link ||
        cachedJob.url ||
        cachedJob.redirect_url;

      return {
        ...cachedJob,
        snippet: cachedJob.snippet || "",
        fullDescription: cachedJob.snippet || "",
        applyUrl,
        link: applyUrl,
        redirect_url: applyUrl,
        suggestedSkills,
      };
    }
  }

  // If not in cache, fetch fresh recommendations
  logger.info("Job not in cache, fetching fresh recommendations");
  const recommendations = await getRecommendations(userId, { force: true });

  const job = recommendations.results?.find(
    (j) => j.id === jobId || j.id?.toString() === jobId,
  );

  if (!job) {
    throw new NotFoundError("Job not found");
  }

  // Get user skills for additional calculations
  const userSkills = await getUserSkills(userId);
  const missingSkills = await getMissingSkills(userSkills, job);
  const suggestedSkills = await getSuggestedSkills(missingSkills);
  const applyUrl = job.applyUrl || job.link || job.url || job.redirect_url;

  return {
    ...job,
    snippet: job.snippet || "",
    fullDescription: job.snippet || "",
    applyUrl,
    link: applyUrl,
    redirect_url: applyUrl,
    suggestedSkills,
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
    job.title || "",
    job.description || "",
    job.snippet || "",
    job.category?.label || job.category || "",
  ]
    .join(" ")
    .toLowerCase();

  const userSkillsLower = userSkills.map((s) => s.toLowerCase());

  // Find skills mentioned in job but not in user's skills
  const missing = commonSkills.filter((skill) => {
    const skillLower = skill.toLowerCase();
    return (
      jobText.includes(skillLower) && !userSkillsLower.includes(skillLower)
    );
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
    $or: missingSkills.map((skill) => ({
      title: { $regex: skill, $options: "i" },
    })),
    isActive: true,
  })
    .populate("missions", "title type difficulty")
    .select("title description duration xpReward difficulty category missions")
    .lean();

  return skills.map((skill) => ({
    skillId: skill._id,
    skill: skill.title,
    description: skill.description,
    duration: skill.duration,
    xpReward: skill.xpReward,
    missionsCount: skill.missions?.length || 0,
    difficulty: skill.difficulty,
    category: skill.category,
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
  roadmap.sort(
    (a, b) =>
      (difficultyOrder[a.difficulty] || 2) -
      (difficultyOrder[b.difficulty] || 2),
  );

  return roadmap;
}
