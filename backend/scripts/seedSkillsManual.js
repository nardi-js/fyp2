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

const hashString = (input) => {
  const str = clean(input);
  let hash = 5381;
  for (let i = 0; i < str.length; i += 1) hash = (hash * 33) ^ str.charCodeAt(i);
  return (hash >>> 0).toString(16);
};

const normalize = (skill) => {
  const title = clean(skill.title);
  const description = clean(skill.description);
  const category = lower(skill.category) || 'general';
  const difficulty = ['beginner', 'intermediate', 'advanced'].includes(lower(skill.difficulty))
    ? lower(skill.difficulty)
    : 'beginner';
  const duration = toInt(skill.duration, 120);
  const xpReward = toInt(skill.xpReward, 150);
  const icon = clean(skill.icon) || '⚔️';
  const color = /^#[0-9A-Fa-f]{6}$/.test(clean(skill.color)) ? clean(skill.color) : '#3b82f6';
  const sources = Array.isArray(skill.sources) ? skill.sources.map(clean).filter(Boolean) : [];
  const seedKey = hashString(`${title}::${category}::${description}`);
  return { title, description, category, difficulty, duration, xpReward, icon, color, sources, seedKey, isActive: true };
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
