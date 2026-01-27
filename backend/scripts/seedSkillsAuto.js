import fs from 'node:fs/promises';
import path from 'node:path';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import OpenAI from 'openai';
import Skill from '../modules/skill-mission/models/Skill.js';
import logger from '../utils/logger.js';

dotenv.config();

const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/skillquest';
const BASE_FILE = path.resolve('scripts/skillSeeds.base.json');
const GENERATED_FILE = path.resolve('scripts/skillSeeds.generated.json');

const DEFAULT_GENERATE_COUNT = Number.parseInt(process.env.SKILL_GENERATE_COUNT || '100', 10);
const SHOULD_GENERATE = process.argv.includes('--generate') || process.env.GENERATE_WITH_OPENAI === '1';
const FORCE_INSERT = process.argv.includes('--force') || process.env.FORCE_INSERT === '1';

const cleanString = (value) => (typeof value === 'string' ? value.trim() : '');
const toLower = (value) => cleanString(value).toLowerCase();
const toInt = (value, fallback) => {
  const num = Number(value);
  return Number.isFinite(num) ? Math.round(num) : fallback;
};

// Stable hash so we can upsert on content, not only title
const hashString = (input) => {
  const str = cleanString(input);
  let hash = 5381;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash * 33) ^ str.charCodeAt(i);
  }
  return (hash >>> 0).toString(16);
};

const normalizeSkill = (skill) => {
  const title = cleanString(skill.title);
  const description = cleanString(skill.description);
  const category = toLower(skill.category) || 'general';
  const difficulty = ['beginner', 'intermediate', 'advanced'].includes(toLower(skill.difficulty))
    ? toLower(skill.difficulty)
    : 'beginner';

  const duration = toInt(skill.duration, 120);
  const xpReward = toInt(skill.xpReward, 150);
  const icon = cleanString(skill.icon) || '⚔️';
  const color = /^#[0-9A-Fa-f]{6}$/.test(cleanString(skill.color))
    ? cleanString(skill.color)
    : '#3b82f6';
  const sources = Array.isArray(skill.sources)
    ? skill.sources.map(cleanString).filter(Boolean)
    : [];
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
    seedKey,
    isActive: skill.isActive !== false,
  };
};

const parseJsonSafe = (text) => {
  try {
    return JSON.parse(text);
  } catch (error) {
    const match = text.match(/```json\s*([\s\S]*?)```/i);
    if (match) {
      return JSON.parse(match[1]);
    }
    throw error;
  }
};

const generateSkillsWithOpenAI = async (count) => {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY is not set');
  }

  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

  const prompt = [
    'Generate a JSON array of skills for a general learning platform (not only tech).',
    `Return exactly ${count} items.`,
    'Each item must include: title, description, category, difficulty, duration, xpReward, icon, color, sources.',
    'Use categories like: business, finance, marketing, design, art, communication, writing, health, lifestyle, productivity, technology, data, education, law, customer, research, creativity, music, photography, sports, travel, community.',
    'difficulty must be one of: beginner, intermediate, advanced.',
    'duration is minutes (60-240). xpReward is 80-250.',
    'sources must be 2-3 reputable URLs per skill (official orgs, universities, reputable publications).',
    'Use ASCII where possible; keep labels concise.',
    'Output JSON only.'
  ].join('\n');

  const response = await client.responses.create({
    model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
    input: prompt,
    temperature: 0.4,
  });

  const text = response.output_text || '';
  const data = parseJsonSafe(text);

  if (!Array.isArray(data)) {
    throw new Error('OpenAI response is not a JSON array');
  }

  return data;
};

const loadBaseSkills = async () => {
  const raw = await fs.readFile(BASE_FILE, 'utf8');
  const data = JSON.parse(raw);
  if (!Array.isArray(data)) {
    throw new Error('Base skills file must be a JSON array');
  }
  return data;
};

const writeGeneratedSkills = async (skills) => {
  await fs.writeFile(GENERATED_FILE, JSON.stringify(skills, null, 2));
};

const dedupeByTitle = (skills) => {
  const seen = new Set();
  const result = [];
  for (const skill of skills) {
    const title = toLower(skill.title);
    if (!title || seen.has(title)) continue;
    seen.add(title);
    result.push(skill);
  }
  return result;
};

const seedSkills = async () => {
  await mongoose.connect(mongoUri);
  logger.success('Connected to MongoDB');

  const baseSkills = await loadBaseSkills();
  let generatedSkills = [];

  if (SHOULD_GENERATE) {
    logger.info(`Generating ${DEFAULT_GENERATE_COUNT} skills with OpenAI...`);
    const raw = await generateSkillsWithOpenAI(DEFAULT_GENERATE_COUNT);
    generatedSkills = raw;
    await writeGeneratedSkills(raw);
    logger.success(`Saved generated skills to ${GENERATED_FILE}`);
  }

  const combined = dedupeByTitle([
    ...baseSkills.map(normalizeSkill),
    ...generatedSkills.map(normalizeSkill)
  ]).filter((skill) => skill.title && skill.description);

  if (combined.length === 0) {
    logger.warn('No valid skills to insert.');
    process.exit(0);
  }

  let payload = combined;

  if (FORCE_INSERT) {
    const existing = await Skill.find(
      {},
      { title: 1, category: 1 }
    ).lean();
    const existingKey = new Set(
      existing.map((s) => `${toLower(s.title)}::${toLower(s.category)}`)
    );

    payload = combined.map((skill) => {
      let title = skill.title;
      let suffix = 2;
      let key = `${toLower(title)}::${toLower(skill.category)}`;
      while (existingKey.has(key)) {
        title = `${skill.title} (v${suffix})`;
        key = `${toLower(title)}::${toLower(skill.category)}`;
        suffix += 1;
      }
      existingKey.add(key);
      const seedKey = hashString(`${title}::${skill.category}::${skill.description}`);
      return { ...skill, title, seedKey };
    });
  }

  const bulkOps = payload.map((skill) => ({
    updateOne: {
      filter: skill.seedKey ? { seedKey: skill.seedKey } : { title: skill.title, category: skill.category },
      update: { $set: skill },
      upsert: true,
    }
  }));

  const result = await Skill.bulkWrite(bulkOps, { ordered: false });
  logger.success('Skills seeded successfully');
  logger.info(`Upserted: ${result.upsertedCount || 0}, Modified: ${result.modifiedCount || 0}`);
};

seedSkills()
  .then(() => process.exit(0))
  .catch((error) => {
    logger.error('Seed skills failed:', error.message);
    process.exit(1);
  });
