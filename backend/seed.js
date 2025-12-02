import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Skill from './models/Skill.js';
import Mission from './models/Mission.js';
import Achievement from './models/Achievement.js';

dotenv.config();

const monsters = [
  { name: 'Code Goblin', type: 'bug', health: 50, attack: 10, image: '👾' },
  { name: 'Syntax Dragon', type: 'error', health: 100, attack: 20, image: '🐉' },
  { name: 'Logic Demon', type: 'logic', health: 75, attack: 15, image: '👹' },
  { name: 'Memory Wraith', type: 'memory', health: 60, attack: 12, image: '👻' },
  { name: 'Bug Beast', type: 'bug', health: 80, attack: 18, image: '🦖' },
  { name: 'Error Elemental', type: 'error', health: 90, attack: 22, image: '⚡' },
];

const seedDatabase = async () => {
  try {
    const dbUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/skillquest';
    await mongoose.connect(dbUri);
    console.log('Connected to MongoDB');

    // Drop the entire database to clear stale indexes
    await mongoose.connection.dropDatabase();
    console.log('Dropped database');

    // Clear collections (in case dropDatabase didn't work)
    await Skill.deleteMany({});
    await Mission.deleteMany({});
    await Achievement.deleteMany({});
    console.log('Cleared existing data');

    const reactSkill = await Skill.create({
      title: 'React Fundamentals',
      description: 'Master the basics of React including components, props, and state management',
      category: 'Frontend',
      difficulty: 'beginner',
      duration: 120,
      xpReward: 500,
      icon: '⚛️',
      color: '#61dafb'
    });

    const jsSkill = await Skill.create({
      title: 'JavaScript Essentials',
      description: 'Learn core JavaScript concepts including ES6+, async/await, and more',
      category: 'Programming',
      difficulty: 'beginner',
      duration: 180,
      xpReward: 600,
      icon: '📜',
      color: '#f7df1e'
    });

    const nodeSkill = await Skill.create({
      title: 'Node.js Backend',
      description: 'Build scalable backend applications with Node.js and Express',
      category: 'Backend',
      difficulty: 'intermediate',
      prerequisites: [jsSkill._id],
      duration: 200,
      xpReward: 700,
      icon: '🟢',
      color: '#68a063'
    });

    const mongoSkill = await Skill.create({
      title: 'MongoDB Database',
      description: 'Master NoSQL database design and operations with MongoDB',
      category: 'Database',
      difficulty: 'intermediate',
      duration: 150,
      xpReward: 550,
      icon: '🍃',
      color: '#4db33d'
    });

    const pythonSkill = await Skill.create({
      title: 'Python Programming',
      description: 'Learn Python from basics to advanced concepts',
      category: 'Programming',
      difficulty: 'beginner',
      duration: 160,
      xpReward: 580,
      icon: '🐍',
      color: '#3776ab'
    });

    reactSkill.relatedSkills = [jsSkill._id, nodeSkill._id];
    nodeSkill.relatedSkills = [reactSkill._id, mongoSkill._id];
    await reactSkill.save();
    await nodeSkill.save();

    const reactMissions = [
      {
        title: 'What is React?',
        description: 'Learn the fundamentals of React library',
        type: 'mcq',
        skillId: reactSkill._id,
        order: 1,
        xpReward: 50,
        content: {
          question: 'What is React primarily used for?',
          options: [
            'Building user interfaces',
            'Database management',
            'Server configuration',
            'Network security'
          ],
          correctAnswer: 'Building user interfaces'
        },
        monster: monsters[0],
        difficulty: 'easy'
      },
      {
        title: 'Components Basics',
        description: 'Understand React components',
        type: 'mcq',
        skillId: reactSkill._id,
        order: 2,
        xpReward: 60,
        content: {
          question: 'Which of these is a valid way to create a React component?',
          options: [
            'function Component() { return <div>Hello</div> }',
            'component = <div>Hello</div>',
            'React.component(<div>Hello</div>)',
            'new Component(<div>Hello</div>)'
          ],
          correctAnswer: 'function Component() { return <div>Hello</div> }'
        },
        monster: monsters[1],
        difficulty: 'easy'
      },
      {
        title: 'Props and State',
        description: 'Explain the difference between props and state',
        type: 'writing',
        skillId: reactSkill._id,
        order: 3,
        xpReward: 80,
        content: {
          prompt: 'Explain the difference between props and state in React. When would you use each?',
          minWords: 50
        },
        monster: monsters[2],
        difficulty: 'medium'
      },
      {
        title: 'React Hooks Matching',
        description: 'Match React hooks with their purposes',
        type: 'matching',
        skillId: reactSkill._id,
        order: 4,
        xpReward: 70,
        content: {
          pairs: [
            { left: 'useState', right: 'Manage component state' },
            { left: 'useEffect', right: 'Handle side effects' },
            { left: 'useContext', right: 'Access context values' },
            { left: 'useRef', right: 'Reference DOM elements' }
          ]
        },
        monster: monsters[3],
        difficulty: 'medium'
      }
    ];

    const jsMissions = [
      {
        title: 'JavaScript Variables',
        description: 'Understanding var, let, and const',
        type: 'mcq',
        skillId: jsSkill._id,
        order: 1,
        xpReward: 50,
        content: {
          question: 'Which keyword should you use for variables that won\'t be reassigned?',
          options: ['var', 'let', 'const', 'static'],
          correctAnswer: 'const'
        },
        monster: monsters[0],
        difficulty: 'easy'
      },
      {
        title: 'Arrow Functions',
        description: 'Master ES6 arrow functions',
        type: 'mcq',
        skillId: jsSkill._id,
        order: 2,
        xpReward: 60,
        content: {
          question: 'What is the correct syntax for an arrow function?',
          options: [
            '() => {}',
            'function => ()',
            '=> function()',
            'arrow function()'
          ],
          correctAnswer: '() => {}'
        },
        monster: monsters[1],
        difficulty: 'easy'
      },
      {
        title: 'Async/Await Explanation',
        description: 'Explain asynchronous JavaScript',
        type: 'writing',
        skillId: jsSkill._id,
        order: 3,
        xpReward: 80,
        content: {
          prompt: 'Explain how async/await works in JavaScript and why it\'s useful.',
          minWords: 50
        },
        monster: monsters[2],
        difficulty: 'medium'
      }
    ];

    const nodeMissions = [
      {
        title: 'Node.js Basics',
        description: 'Understanding Node.js runtime',
        type: 'mcq',
        skillId: nodeSkill._id,
        order: 1,
        xpReward: 60,
        content: {
          question: 'What is Node.js built on?',
          options: [
            'V8 JavaScript engine',
            'Python interpreter',
            'Java Virtual Machine',
            'Ruby runtime'
          ],
          correctAnswer: 'V8 JavaScript engine'
        },
        monster: monsters[4],
        difficulty: 'easy'
      },
      {
        title: 'Express Framework',
        description: 'Learn Express.js basics',
        type: 'mcq',
        skillId: nodeSkill._id,
        order: 2,
        xpReward: 70,
        content: {
          question: 'What is Express.js?',
          options: [
            'A web application framework for Node.js',
            'A database management system',
            'A CSS framework',
            'A testing library'
          ],
          correctAnswer: 'A web application framework for Node.js'
        },
        monster: monsters[5],
        difficulty: 'medium'
      }
    ];

    await Mission.insertMany([...reactMissions, ...jsMissions, ...nodeMissions]);

    const missions = await Mission.find();
    reactSkill.missions = missions.filter(m => m.skillId.toString() === reactSkill._id.toString()).map(m => m._id);
    jsSkill.missions = missions.filter(m => m.skillId.toString() === jsSkill._id.toString()).map(m => m._id);
    nodeSkill.missions = missions.filter(m => m.skillId.toString() === nodeSkill._id.toString()).map(m => m._id);

    await reactSkill.save();
    await jsSkill.save();
    await nodeSkill.save();

    const achievements = [
      {
        title: 'First Steps',
        description: 'Complete your first mission',
        icon: '🎯',
        type: 'mission_count',
        requirement: 1,
        xpReward: 50
      },
      {
        title: 'Skill Master',
        description: 'Complete your first skill',
        icon: '🏆',
        type: 'skill_completion',
        requirement: 1,
        xpReward: 200
      },
      {
        title: 'Week Warrior',
        description: 'Maintain a 7-day streak',
        icon: '🔥',
        type: 'streak',
        requirement: 7,
        xpReward: 150
      },
      {
        title: 'XP Hunter',
        description: 'Earn 1000 total XP',
        icon: '⭐',
        type: 'xp_milestone',
        requirement: 1000,
        xpReward: 100
      }
    ];

    await Achievement.insertMany(achievements);

    console.log('✅ Database seeded successfully!');
    console.log(`Created ${await Skill.countDocuments()} skills`);
    console.log(`Created ${await Mission.countDocuments()} missions`);
    console.log(`Created ${await Achievement.countDocuments()} achievements`);

    await mongoose.connection.close();
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
