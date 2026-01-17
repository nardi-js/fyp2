import axios from 'axios';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Skill from './modules/skill-mission/models/Skill.js';

dotenv.config();

const JOOBLE_API_KEY = process.env.JOOBLE_API_KEY;
const JOOBLE_BASE_URL = 'https://jooble.org/api';

async function testJoobleSkills() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB\n');

    // Fetch all skills from database
    const allSkills = await Skill.find().lean();
    console.log(`📚 Total skills in database: ${allSkills.length}\n`);
    console.log('Sample skills:', allSkills.slice(0, 10).map(s => s.title).join(', '));
    console.log('\n' + '='.repeat(80) + '\n');

    // Fetch jobs from Jooble
    console.log('🔍 Fetching jobs from Jooble API...\n');
    const url = `${JOOBLE_BASE_URL}/${JOOBLE_API_KEY}`;
    const payload = {
      keywords: 'software developer',
      location: 'remote',
      page: 1,
    };

    const response = await axios.post(url, payload, {
      headers: { 'Content-Type': 'application/json' },
      timeout: 10000,
    });

    const jobs = response.data.jobs || [];
    console.log(`✅ Fetched ${jobs.length} jobs from Jooble\n`);
    console.log('='.repeat(80) + '\n');

    // Analyze first 3 jobs
    for (let i = 0; i < Math.min(3, jobs.length); i++) {
      const job = jobs[i];
      console.log(`\n📋 JOB #${i + 1}:`);
      console.log(`Title: ${job.title || 'N/A'}`);
      console.log(`Company: ${job.company || 'N/A'}`);
      console.log(`Location: ${job.location || 'N/A'}`);
      console.log(`Type: ${job.type || 'N/A'}`);
      console.log(`Salary: ${job.salary || 'N/A'}`);
      console.log(`\nSnippet:\n${job.snippet || 'N/A'}`);
      console.log(`\nDescription:\n${job.description || 'N/A'}`);
      
      // Extract job text
      const jobText = [
        job.title || '',
        job.snippet || '',
        job.description || '',
      ].join(' ').toLowerCase();

      console.log(`\n🔍 Detecting skills in job text...`);
      
      // Find matching skills
      const detectedSkills = [];
      allSkills.forEach(skill => {
        const skillTitle = (skill.title || '').toLowerCase();
        if (jobText.includes(skillTitle)) {
          detectedSkills.push(skill.title);
        }
      });

      console.log(`\n✅ Detected ${detectedSkills.length} skills:`);
      if (detectedSkills.length > 0) {
        console.log(detectedSkills.join(', '));
      } else {
        console.log('⚠️ NO SKILLS DETECTED!');
        console.log('\nLet\'s check if common tech terms exist in the text:');
        const commonTerms = ['javascript', 'python', 'java', 'react', 'node', 'sql', 'aws', 'docker', 'kubernetes', 'git'];
        commonTerms.forEach(term => {
          if (jobText.includes(term)) {
            console.log(`  ✓ Found: "${term}"`);
          }
        });
      }
      
      console.log('\n' + '-'.repeat(80));
    }

    await mongoose.connection.close();
    console.log('\n\n✅ Test completed!');
    process.exit(0);

  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.response) {
      console.error('Response data:', error.response.data);
    }
    process.exit(1);
  }
}

testJoobleSkills();
