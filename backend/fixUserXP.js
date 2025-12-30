import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './modules/user-personalization/models/User.js';

dotenv.config();

/**
 * Fix XP calculation for existing users
 * Recalculates level and xp based on totalXP
 */
async function fixUserXP() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    const users = await User.find({});
    console.log(`📊 Found ${users.length} users to fix\n`);

    const XP_PER_LEVEL = 1000;

    for (const user of users) {
      const totalXP = user.totalXP || 0;
      
      // Calculate correct level based on totalXP
      const correctLevel = Math.floor(totalXP / XP_PER_LEVEL) + 1;
      
      // Calculate XP within current level
      const xpNeededForCurrentLevel = (correctLevel - 1) * XP_PER_LEVEL;
      const xpInCurrentLevel = totalXP - xpNeededForCurrentLevel;
      
      // Calculate max darah based on level
      const maxDarah = 100 + (correctLevel - 1) * 10;
      
      console.log(`👤 ${user.username}:`);
      console.log(`   Old: Level ${user.level}, XP ${user.xp}, Total ${user.totalXP}`);
      console.log(`   New: Level ${correctLevel}, XP ${xpInCurrentLevel}, Total ${totalXP}`);
      
      // Update user
      user.level = correctLevel;
      user.xp = xpInCurrentLevel;
      user.totalXP = totalXP;
      user.maxDarah = maxDarah;
      user.darah = Math.min(user.darah || 100, maxDarah);
      
      await user.save();
      console.log(`   ✅ Fixed!\n`);
    }

    console.log('✅ All users fixed!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

fixUserXP();
