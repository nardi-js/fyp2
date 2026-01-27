import { normalizeForMatch } from '../../job-recommendation/services/skillExtraction.js';

const PROFILE_KEYWORD_MAX = 120;

const STOPWORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'into', 'your', 'you',
  'will', 'are', 'our', 'their', 'them', 'they', 'have', 'has', 'had', 'not',
  'but', 'can', 'use', 'using', 'used', 'learn', 'learning', 'build', 'builds',
  'based', 'core', 'strong', 'clear', 'guided', 'practice', 'practical',
  'challenges', 'challenge', 'projects', 'project', 'skills', 'skill',
  'fundamentals', 'essentials', 'basics', 'advanced', 'intermediate',
  'beginner', 'introduction', 'intro', 'overview', 'complete', 'course',
  'courses',
]);

const GENERIC_TERMS = new Set([
  'project', 'projects', 'management', 'manager', 'development', 'developer',
  'engineering', 'engineer', 'strategy', 'strategic', 'system', 'systems',
  'analysis', 'analyst', 'product', 'business', 'technology', 'tech',
  'skills', 'skill', 'basics', 'fundamentals', 'advanced', 'intermediate',
  'beginner', 'bootcamp',
]);

const cleanTerm = (value) => normalizeForMatch(value || '');

const isGenericStandalone = (term) => {
  if (!term) return true;
  if (term.includes(' ')) return false;
  return GENERIC_TERMS.has(term);
};

const tokenize = (text) => {
  const normalized = cleanTerm(text);
  if (!normalized) return [];
  return normalized.split(/\s+/).filter(Boolean);
};

const normalizeList = (items = []) => {
  const list = Array.isArray(items) ? items : [];
  const seen = new Set();
  const result = [];

  list.forEach((item) => {
    const normalized = cleanTerm(item);
    if (!normalized) return;
    if (isGenericStandalone(normalized)) return;
    if (seen.has(normalized)) return;
    seen.add(normalized);
    result.push(normalized);
  });

  return result;
};

const deriveSkillTerms = (skill) => {
  if (!skill) return [];

  const terms = new Set();
  const add = (value) => {
    const normalized = cleanTerm(value);
    if (!normalized) return;
    if (isGenericStandalone(normalized)) return;
    terms.add(normalized);
  };

  add(skill.title);
  add(skill.category);

  tokenize(skill.title).forEach((token) => {
    if (token.length <= 2) return;
    if (STOPWORDS.has(token)) return;
    if (isGenericStandalone(token)) return;
    terms.add(token);
  });

  tokenize(skill.description).forEach((token) => {
    if (token.length <= 3) return;
    if (STOPWORDS.has(token)) return;
    if (isGenericStandalone(token)) return;
    terms.add(token);
  });

  normalizeList(skill.aliases).forEach((term) => terms.add(term));
  normalizeList(skill.tags).forEach((term) => terms.add(term));
  normalizeList(skill.keywords).forEach((term) => terms.add(term));
  normalizeList(skill.searchTerms).forEach((term) => terms.add(term));

  return Array.from(terms);
};

export const mergeProfileKeywords = (user, skill) => {
  if (!user || !skill) return;

  const existing = normalizeList(user.profileKeywords || []);
  const derived = deriveSkillTerms(skill);
  if (derived.length === 0) {
    user.profileKeywords = existing;
    return;
  }

  const merged = normalizeList([...existing, ...derived]).slice(0, PROFILE_KEYWORD_MAX);
  user.profileKeywords = merged;
};

export default {
  mergeProfileKeywords,
};

