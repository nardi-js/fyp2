// Quick test script to check dashboard endpoint
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';

dotenv.config();

const testDashboard = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB connected');

    // Get first user
    const user = await User.findOne()
      .populate('achievements')
      .populate('activeSkills');

    if (!user) {
      console.log('❌ No users found in database');
      process.exit(1);
    }

    console.log('\n📊 User Data:');
    console.log('- ID:', user._id);
    console.log('- Username:', user.username);
    console.log('- Level:', user.level);
    console.log('- XP:', user.xp);
    console.log('- Total XP:', user.totalXP);
    console.log('- Streak:', user.streak);
    console.log('- Darah:', user.darah);
    console.log('- Max Darah:', user.maxDarah);
    console.log('- Active Skills:', user.activeSkills.length);
    console.log('- Achievements:', user.achievements.length);

    const xpForNextLevel = user.level * 100;
    const xpProgress = (user.xp / xpForNextLevel) * 100;

    console.log('\n📈 Calculated:');
    console.log('- XP for next level:', xpForNextLevel);
    console.log('- XP Progress:', xpProgress.toFixed(2) + '%');

    console.log('\n✅ Dashboard data looks good!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
};

testDashboard();
