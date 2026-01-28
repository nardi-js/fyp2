import Skill from '../models/Skill.js';
import User from '../../user-personalization/models/User.js';
import logger from '../../../utils/logger.js';
import { embedBatch, embedText, EMBEDDING_MODEL } from './embeddingService.js';
import { cosineSimilarity } from '../utils/similarity.js';

const MAX_SKILLS = 15;
const MAX_CATEGORIES = 6;

const normalizeInterests = (interests) => {
  if (!Array.isArray(interests)) {
    return [];
  }

  if (interests.length === 0) {
    return [];
  }

  if (typeof interests[0] === 'string') {
    return interests.map((item) => item.trim()).filter(Boolean);
  }

  return interests
    .map((item) => (item?.skill ? item.skill.trim() : ''))
    .filter(Boolean);
};

const normalizeList = (items) => {
  if (!Array.isArray(items)) {
    return [];
  }

  const seen = new Set();
  const result = [];
  items.forEach((item) => {
    const value = typeof item === 'string' ? item.trim() : '';
    if (!value) return;
    const key = value.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    result.push(value);
  });
  return result;
};

const buildUserProfileText = (answers) => {
  const goal = answers?.goal?.trim() || 'learn new skills';
  const interests = normalizeInterests(answers?.interests);
  const level = answers?.level || 'beginner';
  const learningStyle = Array.isArray(answers?.learning_style)
    ? answers.learning_style.join(', ')
    : 'unspecified';
  const hoursPerWeek = answers?.hours_per_week || 'unspecified';
  const note = answers?.note?.trim();
  const profileKeywords = normalizeList(answers?.profileKeywords).slice(0, 40);

  const lines = [
    `Goal: ${goal}.`,
    `Interests: ${interests.join(', ') || 'none'}.`,
    `Level: ${level}.`,
    `Learning style: ${learningStyle}.`,
    `Hours per week: ${hoursPerWeek}.`
  ];

  if (note) {
    lines.push(`Additional notes: ${note}.`);
  }

  if (profileKeywords.length > 0) {
    lines.push(`Profile keywords: ${profileKeywords.join(', ')}.`);
  }

  return lines.join(' ');
};

const buildSkillText = (skill) => {
  const title = skill?.title || 'Unknown skill';
  const description = skill?.description || 'No description provided';
  const category = skill?.category || 'general';
  const difficulty = skill?.difficulty || 'beginner';
  const tags = normalizeList(skill?.tags);
  const keywords = normalizeList(skill?.keywords);
  const aliases = normalizeList(skill?.aliases);
  const searchTerms = normalizeList(skill?.searchTerms);

  return [
    `Skill: ${title}.`,
    `Description: ${description}.`,
    `Category: ${category}.`,
    `Difficulty: ${difficulty}.`,
    `Tags: ${tags.join(', ') || 'none'}.`,
    `Keywords: ${keywords.join(', ') || 'none'}.`,
    `Aliases: ${aliases.join(', ') || 'none'}.`,
    `Search terms: ${searchTerms.join(', ') || 'none'}.`,
  ].join(' ');
};

const tokenize = (value) => {
  if (!value) {
    return [];
  }

  return value
    .toLowerCase()
    .replace(/[^a-z0-9+#\s]/g, ' ')
    .split(/\s+/)
    .filter((token) => token.length > 2);
};

const buildKeywordSet = (answers) => {
  const tokens = [];
  tokens.push(...tokenize(answers?.goal));
  tokens.push(...tokenize(answers?.note));
  tokens.push(...tokenize((answers?.profileKeywords || []).join(' ')));

  const interests = normalizeInterests(answers?.interests);
  interests.forEach((interest) => tokens.push(...tokenize(interest)));

  return new Set(tokens);
};

const scoreSkillByKeywords = (skill, keywordSet) => {
  if (!keywordSet || keywordSet.size === 0) {
    return 0;
  }

  const tags = normalizeList(skill?.tags).join(' ');
  const keywords = normalizeList(skill?.keywords).join(' ');
  const aliases = normalizeList(skill?.aliases).join(' ');
  const searchTerms = normalizeList(skill?.searchTerms).join(' ');
  const text = [
    skill.title || '',
    skill.description || '',
    skill.category || '',
    tags,
    keywords,
    aliases,
    searchTerms,
  ].join(' ');
  const tokens = new Set(tokenize(text));
  if (tokens.size === 0) {
    return 0;
  }

  let overlap = 0;
  keywordSet.forEach((keyword) => {
    if (tokens.has(keyword)) {
      overlap += 1;
    }
  });

  return overlap / keywordSet.size;
};

const ensureSkillEmbeddings = async (skills) => {
  const toEmbed = skills.filter(
    (skill) =>
      !Array.isArray(skill.embedding) ||
      skill.embedding.length === 0 ||
      skill.embedding_model !== EMBEDDING_MODEL ||
      (skill.updatedAt && skill.embedding_updatedAt && new Date(skill.embedding_updatedAt) < new Date(skill.updatedAt)) ||
      (skill.updatedAt && !skill.embedding_updatedAt)
  );

  if (toEmbed.length === 0) {
    return;
  }

  const texts = toEmbed.map(buildSkillText);
  const embeddings = await embedBatch(texts, { requestId: 'skill-embeddings' });

  // Update the in-memory skills so scoring uses fresh embeddings immediately.
  toEmbed.forEach((skill, index) => {
    skill.embedding = embeddings[index] || [];
    skill.embedding_model = EMBEDDING_MODEL;
    skill.embedding_updatedAt = new Date();
  });

  const updates = toEmbed.map((skill, index) => ({
    updateOne: {
      filter: { _id: skill._id },
      update: {
        $set: {
          embedding: embeddings[index] || [],
          embedding_model: EMBEDDING_MODEL,
          embedding_updatedAt: new Date()
        }
      }
    }
  }));

  if (updates.length > 0) {
    await Skill.bulkWrite(updates);
  }
};

const scoreSkillsWithEmbeddings = (skills, userEmbedding) => {
  return skills.map((skill) => ({
    ...skill,
    score: cosineSimilarity(userEmbedding, skill.embedding || [])
  }));
};

const scoreSkillsWithKeywords = (skills, answers) => {
  const keywordSet = buildKeywordSet(answers);
  return skills.map((skill) => ({
    ...skill,
    score: scoreSkillByKeywords(skill, keywordSet)
  }));
};

const buildSkillReasons = (skill, answers) => {
  const reasons = [];
  const interests = normalizeInterests(answers?.interests).map((item) => item.toLowerCase());

  reasons.push('Matches your learning goals');

  if (skill.category) {
    reasons.push(`Relevant category: ${skill.category}`);
  }

  if (interests.includes((skill.title || '').toLowerCase())) {
    reasons.push(`Matches your interest in ${skill.title}`);
  }

  return reasons;
};

const buildCategoryReasons = (category, topSkills) => {
  const reasons = [];
  if (topSkills.length > 0) {
    reasons.push(`Top skills: ${topSkills.slice(0, 2).join(', ')}`);
  }
  reasons.push(`Strong match for your profile`);
  return reasons;
};

const aggregateCategories = (skills) => {
  const categoryMap = new Map();

  skills.forEach((skill) => {
    const category = skill.category || 'general';
    const entry = categoryMap.get(category) || { score: 0, skills: [] };
    entry.score += skill.score || 0;
    if (skill.title) {
      entry.skills.push(skill.title);
    }
    categoryMap.set(category, entry);
  });

  return Array.from(categoryMap.entries()).map(([category, data]) => ({
    category,
    score: data.score,
    reasons: buildCategoryReasons(category, data.skills)
  }));
};

export const generateSkillRecommendations = async (userId, answers = {}, options = {}) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new Error('User not found');
  }

  if (!options.force && user.recommendations?.skills?.length) {
    return user.recommendations;
  }

  const mergedAnswers = {
    ...answers,
    profileKeywords: normalizeList([
      ...(answers?.profileKeywords || []),
      ...(user.profileKeywords || []),
    ]),
  };

  const profileText = buildUserProfileText(mergedAnswers);
  let demoMode = process.env.DEMO_MODE === 'true';
  let userEmbedding = [];

  if (!demoMode) {
    try {
      userEmbedding = await embedText(profileText, { requestId: `user-${userId}` });
    } catch (error) {
      demoMode = true;
      logger.warn('Embedding failed for user, using keyword fallback');
    }
  }

  const skills = await Skill.find({ isActive: true }).lean();
  if (!skills.length) {
    return {
      skills: [],
      categories: [],
      profileText,
      generatedAt: new Date()
    };
  }

  if (!demoMode) {
    await ensureSkillEmbeddings(skills);
  }

  const scored = demoMode
    ? scoreSkillsWithKeywords(skills, mergedAnswers)
    : scoreSkillsWithEmbeddings(skills, userEmbedding);

  scored.sort((a, b) => b.score - a.score);

  const topDebug = scored.slice(0, 5).map((s) => ({
    title: s.title,
    category: s.category,
    score: Number.isFinite(s.score) ? Number(s.score.toFixed(4)) : 0,
  }));
  logger.info(
    `[reco] mode=${demoMode ? 'keywords' : 'embeddings'} top5=${JSON.stringify(topDebug)}`
  );

  const topSkills = scored.slice(0, MAX_SKILLS).map((skill) => ({
    skillId: skill._id,
    title: skill.title,
    category: skill.category,
    score: skill.score,
    reasons: buildSkillReasons(skill, mergedAnswers)
  }));

  const categories = aggregateCategories(scored.slice(0, MAX_SKILLS))
    .sort((a, b) => b.score - a.score)
    .slice(0, MAX_CATEGORIES);

  const recommendations = {
    skills: topSkills,
    categories,
    profileText,
    generatedAt: new Date()
  };

  user.recommendations = recommendations;
  user.personalizationAnswers = mergedAnswers;
  await user.save();

  return recommendations;
};

export const getCachedRecommendations = async (userId) => {
  const user = await User.findById(userId).select('recommendations personalizationAnswers').lean();
  return user?.recommendations || null;
};

export const ensureRecommendations = async (userId) => {
  const user = await User.findById(userId)
    .select('recommendations personalizationAnswers interests profileKeywords')
    .lean();
  if (!user) {
    return null;
  }

  if (user.recommendations?.skills?.length) {
    return user.recommendations;
  }

  const answers = user.personalizationAnswers && Object.keys(user.personalizationAnswers).length > 0
    ? user.personalizationAnswers
    : { interests: user.interests || [] };

  const enrichedAnswers = {
    ...answers,
    profileKeywords: normalizeList([
      ...(answers?.profileKeywords || []),
      ...(user.profileKeywords || []),
    ]),
  };

  return generateSkillRecommendations(userId, enrichedAnswers, { force: true });
};

export default {
  generateSkillRecommendations,
  getCachedRecommendations,
  ensureRecommendations
};
