import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Achievement from './modules/user-personalization/models/Achievement.js';

dotenv.config();

/**
 * Seed achievements to database
 */
async function seedAchievements() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    const achievements = [
      // Level achievements
      {
        title: 'Newbie',
        description: 'Reach level 5',
        icon: '🌱',
        type: 'level',
        requirement: 5,
        xpReward: 100,
        category: 'bronze'
      },
      {
        title: 'Apprentice',
        description: 'Reach level 10',
        icon: '⚔️',
        type: 'level',
        requirement: 10,
        xpReward: 250,
        category: 'silver'
      },
      {
        title: 'Expert',
        description: 'Reach level 20',
        icon: '🏆',
        type: 'level',
        requirement: 20,
        xpReward: 500,
        category: 'gold'
      },
      
      // XP achievements
      {
        title: 'XP Hunter',
        description: 'Earn 1000 total XP',
        icon: '⚡',
        type: 'xp_milestone',
        requirement: 1000,
        xpReward: 150,
        category: 'bronze'
      },
      {
        title: 'XP Master',
        description: 'Earn 5000 total XP',
        icon: '💎',
        type: 'xp_milestone',
        requirement: 5000,
        xpReward: 500,
        category: 'gold'
      },
      
      // Mission achievements
      {
        title: 'First Steps',
        description: 'Complete your first mission',
        icon: '👣',
        type: 'mission_count',
        requirement: 1,
        xpReward: 50,
        category: 'bronze'
      },
      {
        title: 'Mission Warrior',
        description: 'Complete 10 missions',
        icon: '🗡️',
        type: 'mission_count',
        requirement: 10,
        xpReward: 200,
        category: 'silver'
      },
      {
        title: 'Mission Legend',
        description: 'Complete 50 missions',
        icon: '👑',
        type: 'mission_count',
        requirement: 50,
        xpReward: 1000,
        category: 'gold'
      },
      
      // Perfect score achievements
      {
        title: 'Perfectionist',
        description: 'Get 5 perfect scores',
        icon: '💯',
        type: 'perfect_score',
        requirement: 5,
        xpReward: 300,
        category: 'silver'
      },
      
      // Streak achievements
      {
        title: 'On Fire!',
        description: 'Maintain a 7-day streak',
        icon: '🔥',
        type: 'streak',
        requirement: 7,
        xpReward: 350,
        category: 'silver'
      },
      {
        title: 'Unstoppable',
        description: 'Maintain a 30-day streak',
        icon: '🌟',
        type: 'streak',
        requirement: 30,
        xpReward: 1500,
        category: 'gold'
      }
    ];

    console.log(`📊 Seeding ${achievements.length} achievements...\n`);

    for (const ach of achievements) {
      const result = await Achievement.findOneAndUpdate(
        { title: ach.title },
        ach,
        { upsert: true, new: true }
      );
      console.log(`✅ ${result.icon} ${result.title} - ${result.description}`);
    }

    console.log(`\n✅ Successfully seeded ${achievements.length} achievements!`);
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

seedAchievements();
