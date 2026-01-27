import fs from 'node:fs/promises';
import path from 'node:path';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Skill from '../modules/skill-mission/models/Skill.js';
import logger from '../utils/logger.js';

dotenv.config();

const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/skillquest';
const FILE = path.resolve('scripts/skillSeeds.manual.json');

const clean = (v) => (typeof v === 'string' ? v.trim() : '');
const lower = (v) => clean(v).toLowerCase();
const toInt = (v, fb) => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.round(n) : fb;
};

const STOPWORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'of', 'to', 'in', 'for', 'with', 'on', 'at',
  'from', 'by', 'about', 'as', 'into', 'like', 'through', 'after', 'over',
  'between', 'out', 'against', 'during', 'without', 'before', 'under',
  'around', 'among', 'fundamentals', 'essentials', 'basics', 'advanced',
  'intermediate', 'beginner', 'programming', 'development', 'course', 'courses',
  'skill', 'skills', 'learn', 'learning', 'introduction', 'intro', 'complete',
  'guide', 'guided',
]);

const GENERIC_TERMS = new Set([
  'project', 'projects', 'management', 'manager', 'development', 'developer',
  'engineering', 'engineer', 'strategy', 'strategic', 'system', 'systems',
  'analysis', 'analyst', 'product', 'business', 'technology', 'tech',
  'skills', 'skill', 'basics', 'fundamentals', 'advanced', 'intermediate',
  'beginner', 'bootcamp',
]);

const normalizeTerm = (value) =>
  clean(value)
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const isGenericStandalone = (term) => {
  const normalized = normalizeTerm(term);
  if (!normalized) return true;
  if (normalized.includes(' ')) return false;
  return GENERIC_TERMS.has(normalized);
};

const normalizeList = (items) => {
  const list = Array.isArray(items) ? items : [];
  const seen = new Set();
  const result = [];

  list.forEach((item) => {
    const normalized = normalizeTerm(item);
    if (!normalized) return;
    if (isGenericStandalone(normalized)) return;
    if (seen.has(normalized)) return;
    seen.add(normalized);
    result.push(normalized);
  });

  return result;
};

const tokenize = (text) => normalizeTerm(text).split(/[\s-]+/).filter(Boolean);

const deriveKeywords = ({ title, category, description, tags = [], keywords = [] }) => {
  const terms = new Set();
  const add = (value) => {
    const normalized = normalizeTerm(value);
    if (!normalized) return;
    if (isGenericStandalone(normalized)) return;
    terms.add(normalized);
  };

  add(title);
  add(category);

  tokenize(title).forEach((token) => {
    if (token.length <= 2) return;
    if (STOPWORDS.has(token)) return;
    if (isGenericStandalone(token)) return;
    terms.add(token);
  });

  tokenize(category).forEach((token) => {
    if (token.length <= 2) return;
    if (STOPWORDS.has(token)) return;
    if (isGenericStandalone(token)) return;
    terms.add(token);
  });

  tokenize(description).forEach((token) => {
    if (token.length <= 3) return;
    if (STOPWORDS.has(token)) return;
    if (isGenericStandalone(token)) return;
    terms.add(token);
  });

  normalizeList(tags).forEach((term) => terms.add(term));
  normalizeList(keywords).forEach((term) => terms.add(term));

  return Array.from(terms);
};

const countWords = (text) => clean(text).split(/\s+/).filter(Boolean).length;

const ensureMinWords = (description, { minWords = 25, title, category } = {}) => {
  const base = clean(description);
  if (!base) return base;
  if (countWords(base) >= minWords) return base;

  const safeTitle = clean(title) || 'This skill';
  const safeCategory = lower(category) || 'general';
  const filler =
    `${safeTitle} focuses on practical ${safeCategory} outcomes through guided exercises,` +
    ` realistic scenarios, and job-ready deliverables that you can explain clearly in interviews.`;

  const merged = `${base} ${filler}`.replace(/\s+/g, ' ').trim();
  return countWords(merged) >= minWords ? merged : merged;
};

const hashString = (input) => {
  const str = clean(input);
  let hash = 5381;
  for (let i = 0; i < str.length; i += 1) hash = (hash * 33) ^ str.charCodeAt(i);
  return (hash >>> 0).toString(16);
};

const normalize = (skill) => {
  const title = clean(skill.title);
  const category = lower(skill.category) || 'general';
  const description = ensureMinWords(skill.description, {
    minWords: 25,
    title,
    category,
  });
  const difficulty = ['beginner', 'intermediate', 'advanced'].includes(lower(skill.difficulty))
    ? lower(skill.difficulty)
    : 'beginner';
  const duration = toInt(skill.duration, 120);
  const xpReward = toInt(skill.xpReward, 150);
  const icon = clean(skill.icon) || '⚔️';
  const color = /^#[0-9A-Fa-f]{6}$/.test(clean(skill.color)) ? clean(skill.color) : '#3b82f6';
  const sources = Array.isArray(skill.sources) ? skill.sources.map(clean).filter(Boolean) : [];
  const tags = normalizeList(skill.tags);
  const inputKeywords = normalizeList(skill.keywords);
  const keywords = deriveKeywords({
    title,
    category,
    description,
    tags,
    keywords: inputKeywords,
  });
  const seedKey = hashString(`${title}::${category}::${description}`);
  return {
    title,
    description,
    category,
    difficulty,
    duration,
    xpReward,
    icon,
    color,
    sources,
    tags,
    keywords,
    seedKey,
    isActive: true,
  };
};

const run = async () => {
  await mongoose.connect(mongoUri);
  logger.success('Connected to MongoDB');

  const raw = await fs.readFile(FILE, 'utf8');
  const data = JSON.parse(raw);
  if (!Array.isArray(data) || data.length === 0) {
    logger.warn('No skills in manual seed file.');
    return;
  }

  const skills = data.map(normalize).filter((s) => s.title && s.description);

  const ops = skills.map((skill) => ({
    updateOne: {
      filter: { seedKey: skill.seedKey },
      update: { $set: skill },
      upsert: true,
    },
  }));

  const result = await Skill.bulkWrite(ops, { ordered: false });
  logger.success('Manual skills seeded');
  logger.info(`Upserted: ${result.upsertedCount || 0}, Modified: ${result.modifiedCount || 0}`);
};

run()
  .then(() => process.exit(0))
  .catch((err) => {
    logger.error('Manual seed failed:', err.message);
    process.exit(1);
  });
