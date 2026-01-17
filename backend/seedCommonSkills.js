import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Skill from './modules/skill-mission/models/Skill.js';

dotenv.config();

const commonTechSkills = [
  { title: 'Full Stack Development', aliases: ['full stack', 'fullstack', 'full-stack'], category: 'web development', difficulty: 'intermediate', duration: 120, xpReward: 300 },
  { title: 'AWS Cloud', aliases: ['aws', 'amazon web services', 'cloud'], category: 'cloud computing', difficulty: 'intermediate', duration: 90, xpReward: 250 },
  { title: 'Docker & Containers', aliases: ['docker', 'containers', 'containerization'], category: 'devops', difficulty: 'intermediate', duration: 60, xpReward: 200 },
  { title: 'Git Version Control', aliases: ['git', 'version control', 'github', 'gitlab'], category: 'development tools', difficulty: 'beginner', duration: 30, xpReward: 100 },
  { title: 'REST API Development', aliases: ['rest api', 'api', 'restful', 'web services'], category: 'backend', difficulty: 'intermediate', duration: 60, xpReward: 200 },
  { title: 'TypeScript', aliases: ['typescript', 'ts'], category: 'programming', difficulty: 'intermediate', duration: 60, xpReward: 200 },
  { title: 'SQL Databases', aliases: ['sql', 'mysql', 'postgresql', 'postgres'], category: 'database', difficulty: 'intermediate', duration: 60, xpReward: 200 },
  { title: 'Software Engineering', aliases: ['software engineering', 'software engineer', 'software development'], category: 'general', difficulty: 'advanced', duration: 180, xpReward: 400 },
];

async function seedCommonSkills() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB\n');

    for (const skillData of commonTechSkills) {
      const existing = await Skill.findOne({ 
        $or: [
          { title: skillData.title },
          { aliases: { $in: skillData.aliases } }
        ]
      });

      if (existing) {
        console.log(`⏭️  Skipping "${skillData.title}" - already exists`);
        continue;
      }

      const skill = new Skill({
        title: skillData.title,
        description: `Learn ${skillData.title} to enhance your development skills`,
        category: skillData.category,
        difficulty: skillData.difficulty,
        duration: skillData.duration,
        xpReward: skillData.xpReward,
        aliases: skillData.aliases,
        isActive: true
      });

      await skill.save();
      console.log(`✅ Added "${skillData.title}" with aliases: [${skillData.aliases.join(', ')}]`);
    }

    console.log('\n✅ Common skills seeded successfully!');
    await mongoose.connection.close();
    process.exit(0);

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

seedCommonSkills();
