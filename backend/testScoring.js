import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './modules/user-personalization/models/User.js';
import { getRecommendations } from './modules/job-recommendation/services/jobService.js';

dotenv.config();

async function testScoring() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB\n');

    // Get a test user
    const user = await User.findOne()
      .populate('completedSkills.skillId', 'title')
      .populate('activeSkills', 'title');

    if (!user) {
      console.log('❌ No user found');
      process.exit(1);
    }

    console.log(`👤 User: ${user.username}`);
    console.log(`📚 Completed skills: ${user.completedSkills?.map(s => s.skillId?.title).join(', ')}`);
    console.log(`🎯 Active skills: ${user.activeSkills?.map(s => s.title).join(', ')}`);
    console.log('\n' + '='.repeat(80) + '\n');

    // Get recommendations
    console.log('🔍 Fetching job recommendations...\n');
    const recommendations = await getRecommendations(user._id, { 
      force: true,
      limit: 5
    });

    console.log(`✅ Got ${recommendations.results?.length || 0} recommendations\n`);
    console.log('='.repeat(80) + '\n');

    // Display first 3 jobs with scores
    recommendations.results?.slice(0, 3).forEach((job, index) => {
      const percentage = Math.round(job.score * 100);
      console.log(`\n📋 JOB #${index + 1}:`);
      console.log(`Title: ${job.title}`);
      console.log(`Company: ${job.company}`);
      console.log(`Location: ${job.location}`);
      console.log(`\n🎯 SCORE: ${percentage}%`);
      console.log(`   Matched Skills (${job.matchedSkills?.length || 0}): ${job.matchedSkills?.join(', ') || 'None'}`);
      console.log(`   Missing Skills (${job.missingSkills?.length || 0}): ${job.missingSkills?.join(', ') || 'None'}`);
      console.log('\n' + '-'.repeat(80));
    });

    await mongoose.connection.close();
    console.log('\n✅ Test completed!');
    process.exit(0);

  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

testScoring();
