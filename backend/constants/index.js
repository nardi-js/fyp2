/**
 * Application Constants
 * Centralized constants for the application
 */

// User Roles
export const USER_ROLES = {
  USER: 'user',
  ADMIN: 'admin',
};

// Mission Types
export const MISSION_TYPES = {
  MCQ: 'mcq',
  CODING: 'coding',
  READING: 'reading',
  WRITING: 'writing',
  MATCHING: 'matching',
  VIDEO: 'video',
  PDF: 'pdf',
  FINAL_BOSS: 'final_boss',
};

// Mission Status
export const MISSION_STATUS = {
  LOCKED: 'locked',
  AVAILABLE: 'available',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
};

// Skill Difficulty
export const SKILL_DIFFICULTY = {
  BEGINNER: 'beginner',
  INTERMEDIATE: 'intermediate',
  ADVANCED: 'advanced',
};

// XP Rewards
export const XP_REWARDS = {
  MISSION_COMPLETE: 50,
  SKILL_COMPLETE: 200,
  PERFECT_SCORE: 100,
  STREAK_BONUS: 25,
};

// Level System
export const LEVEL_SYSTEM = {
  XP_PER_LEVEL: 1000,
  MAX_LEVEL: 100,
  MAX_DARAH: 100,
};

// Job Categories
export const JOB_CATEGORIES = {
  SOFTWARE_DEVELOPMENT: 'Software Development',
  WEB_DEVELOPMENT: 'Web Development',
  MOBILE_DEVELOPMENT: 'Mobile Development',
  DATA_SCIENCE: 'Data Science',
  DEVOPS: 'DevOps',
  DESIGN: 'Design',
  PRODUCT_MANAGEMENT: 'Product Management',
};

// Achievement Types
export const ACHIEVEMENT_TYPES = {
  SKILL_MASTER: 'skill_master',
  MISSION_STREAK: 'mission_streak',
  PERFECT_SCORE: 'perfect_score',
  FAST_LEARNER: 'fast_learner',
};

export default {
  USER_ROLES,
  MISSION_TYPES,
  MISSION_STATUS,
  SKILL_DIFFICULTY,
  XP_REWARDS,
  LEVEL_SYSTEM,
  JOB_CATEGORIES,
  ACHIEVEMENT_TYPES,
};
