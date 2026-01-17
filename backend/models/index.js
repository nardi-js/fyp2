/**
 * Models Index
 * Central export point for all database models
 */

// Module 1: User & Personalization Models
export { User, Admin, Achievement } from '../modules/user-personalization/models/index.js';

// Module 2: Skill & Mission Models
export { Skill, Mission, UserMission } from '../modules/skill-mission/models/index.js';

// Module 3: Job Recommendation Models
export { JobRecommendationCache } from '../modules/job-recommendation/models/index.js';
