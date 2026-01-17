import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Skill from './modules/skill-mission/models/Skill.js';

dotenv.config();

async function updateSkillAliases() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB\n');

    const skills = await Skill.find();
    console.log(`📚 Found ${skills.length} skills\n`);

    for (const skill of skills) {
      const title = skill.title || '';
      const stopWords = ['fundamentals', 'essentials', 'basics', 'advanced', 'intermediate', 'beginner', 'programming', 'development', 'the', 'a', 'an', 'and', 'or', 'database', 'semantic', 'web', 'backend', 'frontend'];
      
      const words = title.toLowerCase().split(/[\s&-]+/);
      const keywords = words.filter(word => 
        word.length > 2 && !stopWords.includes(word)
      );
      
      const aliases = Array.from(new Set(keywords));
      
      console.log(`Skill: "${title}"`);
      console.log(`  Aliases: [${aliases.join(', ')}]`);
      
      skill.aliases = aliases;
      await skill.save();
    }

    console.log('\n✅ All skills updated!');
    await mongoose.connection.close();
    process.exit(0);

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

updateSkillAliases();
