import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Skill from './modules/skill-mission/models/Skill.js';

dotenv.config();

const skillCatalog = [
  { title: 'Communication Fundamentals', category: 'communication', difficulty: 'beginner' },
  { title: 'Public Speaking', category: 'communication', difficulty: 'intermediate' },
  { title: 'Business Writing', category: 'communication', difficulty: 'beginner' },
  { title: 'Presentation Design', category: 'communication', difficulty: 'beginner' },
  { title: 'Negotiation Skills', category: 'communication', difficulty: 'intermediate' },
  { title: 'Conflict Resolution', category: 'communication', difficulty: 'intermediate' },
  { title: 'Networking Skills', category: 'communication', difficulty: 'beginner' },
  { title: 'Storytelling', category: 'communication', difficulty: 'intermediate' },
  { title: 'Customer Service', category: 'service', difficulty: 'beginner' },
  { title: 'Facilitation Skills', category: 'leadership', difficulty: 'intermediate' },
  { title: 'Leadership Basics', category: 'leadership', difficulty: 'beginner' },
  { title: 'Team Management', category: 'leadership', difficulty: 'intermediate' },
  { title: 'Coaching Basics', category: 'leadership', difficulty: 'intermediate' },
  { title: 'Mentoring Skills', category: 'leadership', difficulty: 'intermediate' },
  { title: 'Decision Making', category: 'leadership', difficulty: 'intermediate' },
  { title: 'Strategic Thinking', category: 'leadership', difficulty: 'advanced' },
  { title: 'Project Management', category: 'productivity', difficulty: 'intermediate' },
  { title: 'Project Planning', category: 'productivity', difficulty: 'beginner' },
  { title: 'Agile Methodology', category: 'productivity', difficulty: 'intermediate' },
  { title: 'Time Management', category: 'productivity', difficulty: 'beginner' },
  { title: 'Risk Management', category: 'productivity', difficulty: 'intermediate' },
  { title: 'Problem Solving', category: 'thinking', difficulty: 'beginner' },
  { title: 'Critical Thinking', category: 'thinking', difficulty: 'intermediate' },
  { title: 'Emotional Intelligence', category: 'personal development', difficulty: 'intermediate' },
  { title: 'Creativity Techniques', category: 'arts', difficulty: 'beginner' },
  { title: 'Creative Writing', category: 'arts', difficulty: 'beginner' },
  { title: 'Graphic Design Basics', category: 'design', difficulty: 'beginner' },
  { title: 'UX Design Fundamentals', category: 'design', difficulty: 'beginner' },
  { title: 'UI Design Essentials', category: 'design', difficulty: 'beginner' },
  { title: 'UX Research', category: 'design', difficulty: 'intermediate' },
  { title: 'Design Thinking', category: 'design', difficulty: 'intermediate' },
  { title: 'Branding Basics', category: 'marketing', difficulty: 'beginner' },
  { title: 'Brand Strategy', category: 'marketing', difficulty: 'intermediate' },
  { title: 'Digital Marketing', category: 'marketing', difficulty: 'beginner' },
  { title: 'Content Marketing', category: 'marketing', difficulty: 'beginner' },
  { title: 'Social Media Strategy', category: 'marketing', difficulty: 'beginner' },
  { title: 'SEO Basics', category: 'marketing', difficulty: 'beginner' },
  { title: 'Copywriting Basics', category: 'marketing', difficulty: 'beginner' },
  { title: 'Market Research', category: 'business', difficulty: 'beginner' },
  { title: 'Customer Research', category: 'business', difficulty: 'beginner' },
  { title: 'Sales Fundamentals', category: 'business', difficulty: 'beginner' },
  { title: 'Entrepreneurship Basics', category: 'business', difficulty: 'beginner' },
  { title: 'Innovation Management', category: 'business', difficulty: 'intermediate' },
  { title: 'Product Management', category: 'product', difficulty: 'intermediate' },
  { title: 'Product Strategy', category: 'product', difficulty: 'advanced' },
  { title: 'Business Ethics', category: 'business', difficulty: 'beginner' },
  { title: 'HR Fundamentals', category: 'business', difficulty: 'beginner' },
  { title: 'Recruitment Basics', category: 'business', difficulty: 'beginner' },
  { title: 'E-commerce Basics', category: 'business', difficulty: 'beginner' },
  { title: 'Freelancing Basics', category: 'business', difficulty: 'beginner' },
  { title: 'Financial Literacy', category: 'finance', difficulty: 'beginner' },
  { title: 'Budgeting Basics', category: 'finance', difficulty: 'beginner' },
  { title: 'Personal Investing', category: 'finance', difficulty: 'intermediate' },
  { title: 'Accounting Basics', category: 'finance', difficulty: 'beginner' },
  { title: 'Entrepreneurship Finance', category: 'finance', difficulty: 'intermediate' },
  { title: 'Data Literacy', category: 'data', difficulty: 'beginner' },
  { title: 'Excel Fundamentals', category: 'data', difficulty: 'beginner' },
  { title: 'Advanced Excel', category: 'data', difficulty: 'intermediate' },
  { title: 'Data Visualization', category: 'data', difficulty: 'intermediate' },
  { title: 'Statistics Basics', category: 'data', difficulty: 'beginner' },
  { title: 'Data Analytics', category: 'data', difficulty: 'intermediate' },
  { title: 'Machine Learning Concepts', category: 'data', difficulty: 'advanced' },
  { title: 'AI Literacy', category: 'data', difficulty: 'beginner' },
  { title: 'Research Methods', category: 'science', difficulty: 'intermediate' },
  { title: 'Scientific Writing', category: 'science', difficulty: 'intermediate' },
  { title: 'Environmental Science', category: 'science', difficulty: 'beginner' },
  { title: 'Biology Basics', category: 'science', difficulty: 'beginner' },
  { title: 'Psychology Basics', category: 'social science', difficulty: 'beginner' },
  { title: 'Sociology Basics', category: 'social science', difficulty: 'beginner' },
  { title: 'Economics Basics', category: 'social science', difficulty: 'beginner' },
  { title: 'Sustainability Practices', category: 'science', difficulty: 'beginner' },
  { title: 'Agriculture Basics', category: 'science', difficulty: 'beginner' },
  { title: 'Teaching Fundamentals', category: 'education', difficulty: 'beginner' },
  { title: 'Curriculum Planning', category: 'education', difficulty: 'intermediate' },
  { title: 'Learning Design', category: 'education', difficulty: 'intermediate' },
  { title: 'Classroom Management', category: 'education', difficulty: 'intermediate' },
  { title: 'Language Learning Strategies', category: 'language', difficulty: 'beginner' },
  { title: 'English Communication', category: 'language', difficulty: 'beginner' },
  { title: 'Bahasa Indonesia Communication', category: 'language', difficulty: 'beginner' },
  { title: 'Spanish Basics', category: 'language', difficulty: 'beginner' },
  { title: 'Health & Nutrition', category: 'health', difficulty: 'beginner' },
  { title: 'Fitness Fundamentals', category: 'health', difficulty: 'beginner' },
  { title: 'Mindfulness Basics', category: 'health', difficulty: 'beginner' },
  { title: 'Stress Management', category: 'health', difficulty: 'intermediate' },
  { title: 'First Aid Basics', category: 'health', difficulty: 'beginner' },
  { title: 'Personal Safety', category: 'health', difficulty: 'beginner' },
  { title: 'Parenting Skills', category: 'lifestyle', difficulty: 'beginner' },
  { title: 'Culinary Basics', category: 'lifestyle', difficulty: 'beginner' },
  { title: 'Hospitality Basics', category: 'service', difficulty: 'beginner' },
  { title: 'Event Planning', category: 'service', difficulty: 'intermediate' },
  { title: 'Supply Chain Basics', category: 'operations', difficulty: 'beginner' },
  { title: 'Operations Management', category: 'operations', difficulty: 'intermediate' },
  { title: 'Quality Management', category: 'operations', difficulty: 'intermediate' },
  { title: 'Legal Literacy', category: 'law', difficulty: 'beginner' },
  { title: 'Contract Basics', category: 'law', difficulty: 'beginner' },
  { title: 'Ethics & Compliance', category: 'law', difficulty: 'intermediate' },
  { title: 'Digital Literacy', category: 'tech', difficulty: 'beginner' },
  { title: 'Cybersecurity Awareness', category: 'tech', difficulty: 'beginner' },
  { title: 'Programming Fundamentals', category: 'tech', difficulty: 'beginner' },
  { title: 'Career Planning', category: 'personal development', difficulty: 'beginner' },
];

const difficultyMeta = {
  beginner: { duration: 45, xpReward: 120 },
  intermediate: { duration: 90, xpReward: 220 },
  advanced: { duration: 150, xpReward: 360 },
};

const buildAliases = (title) => {
  const normalized = title.toLowerCase();
  return Array.from(new Set([normalized]));
};

async function seedGeneralSkills() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB\n');

    let created = 0;
    for (const skillData of skillCatalog) {
      const existing = await Skill.findOne({ title: skillData.title });
      if (existing) {
        console.log(`⏭️  Skipping "${skillData.title}" - already exists`);
        continue;
      }

      const meta = difficultyMeta[skillData.difficulty] || difficultyMeta.beginner;

      const skill = new Skill({
        title: skillData.title,
        description: `Learn ${skillData.title} to build practical, real-world skills.`,
        category: skillData.category,
        difficulty: skillData.difficulty,
        duration: meta.duration,
        xpReward: meta.xpReward,
        aliases: buildAliases(skillData.title),
        isActive: true,
      });

      await skill.save();
      created += 1;
      console.log(`✅ Added "${skillData.title}"`);
    }

    console.log(`\n✅ Seeded ${created} general skills.`);
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

seedGeneralSkills();
