import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './modules/user-personalization/models/User.js';
import { checkAndAwardAchievements } from './utils/achievementHelper.js';

dotenv.config();

/**
 * Check and award achievements for all existing users
 */
async function checkAllUserAchievements() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    const users = await User.find({});
    console.log(`📊 Checking achievements for ${users.length} users...\n`);

    for (const user of users) {
      console.log(`👤 ${user.username}:`);
      console.log(`   Level: ${user.level}, XP: ${user.totalXP}`);
      console.log(`   Missions: ${user.completedMissionsCount || 0}, Streak: ${user.streak || 0}`);
      
      const newAchievements = await checkAndAwardAchievements(user);
      
      if (newAchievements.length > 0) {
        console.log(`   🎉 Awarded ${newAchievements.length} achievements:`);
        newAchievements.forEach(a => {
          console.log(`      ${a.icon} ${a.title} (+${a.xpReward} XP)`);
        });
      } else {
        console.log(`   ℹ️  No new achievements`);
      }
      console.log('');
    }

    console.log('✅ Achievement check complete!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

checkAllUserAchievements();
