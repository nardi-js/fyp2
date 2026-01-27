import mongoose from 'mongoose';
import dotenv from 'dotenv';
import logger from '../utils/logger.js';
import Skill from '../modules/skill-mission/models/Skill.js';
import Mission from '../modules/skill-mission/models/Mission.js';
import UserMission from '../modules/skill-mission/models/UserMission.js';
import User from '../modules/user-personalization/models/User.js';

dotenv.config();

const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/skillquest';

const clearSkillsAndCourses = async () => {
  try {
    await mongoose.connect(mongoUri);
    logger.success('Connected to MongoDB');

    const [missionsResult, skillsResult, userMissionsResult, userResult] = await Promise.all([
      Mission.deleteMany({}),
      Skill.deleteMany({}),
      UserMission.deleteMany({}),
      User.updateMany(
        {},
        {
          $set: {
            activeSkills: [],
            completedSkills: [],
            profileKeywords: [],
            completedMissionsCount: 0,
            perfectMissionsCount: 0,
          },
        }
      ),
    ]);

    logger.success('Cleared skills and missions data');
    logger.info('Deleted missions:', missionsResult.deletedCount);
    logger.info('Deleted skills:', skillsResult.deletedCount);
    logger.info('Deleted user missions:', userMissionsResult.deletedCount);
    logger.info('Updated users:', userResult.modifiedCount);

    process.exit(0);
  } catch (error) {
    logger.error('Error clearing skills and missions:', error);
    process.exit(1);
  }
};

clearSkillsAndCourses();
