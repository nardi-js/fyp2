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
        title: 'Introduction to React',
        description: 'Learn what React is and why it\'s popular',
        type: 'reading',
        skillId: reactSkill._id,
        order: 1,
        xpReward: 30,
        content: {
          readingMaterial: `# Introduction to React

React is a **JavaScript library** for building user interfaces, developed and maintained by Facebook (Meta). It has become one of the most popular tools for creating modern web applications.

## Why React?

React makes it easy to create interactive UIs by:

1. **Component-Based Architecture** - Build encapsulated components that manage their own state
2. **Declarative** - Design simple views for each state, and React efficiently updates the right components
3. **Learn Once, Write Anywhere** - Use React for web, mobile (React Native), and even VR applications

## Key Concepts

### Components
Components are the building blocks of React applications. They can be:
- **Function Components** (modern approach)
- **Class Components** (legacy approach)

Example:
\`\`\`javascript
function Welcome() {
  return <h1>Hello, World!</h1>;
}
\`\`\`

### JSX
JSX is a syntax extension that looks like HTML but lives in JavaScript:
\`\`\`javascript
const element = <h1>Hello, React!</h1>;
\`\`\`

### Virtual DOM
React uses a Virtual DOM to optimize updates, making your app fast and efficient.

## Getting Started

You can create a new React app with:
\`\`\`bash
npm create vite@latest my-app -- --template react
\`\`\`

Ready to dive deeper? Let's continue learning!`
        },
        monster: monsters[0],
        difficulty: 'easy'
      },
      {
        title: 'What is React?',
        description: 'Test your understanding of React basics',
        type: 'mcq',
        skillId: reactSkill._id,
        order: 2,
        xpReward: 50,
        content: {
          questions: [
            {
              question: 'What is React primarily used for?',
              options: [
                'Building user interfaces',
                'Database management',
                'Server configuration',
                'Network security'
              ],
              correctAnswer: 'Building user interfaces'
            },
            {
              question: 'Who created React?',
              options: [
                'Facebook (Meta)',
                'Google',
                'Microsoft',
                'Amazon'
              ],
              correctAnswer: 'Facebook (Meta)'
            },
            {
              question: 'What is JSX?',
              options: [
                'JavaScript XML syntax extension',
                'A CSS framework',
                'A database query language',
                'A testing library'
              ],
              correctAnswer: 'JavaScript XML syntax extension'
            },
            {
              question: 'React is a:',
              options: [
                'Library',
                'Framework',
                'Programming language',
                'Database'
              ],
              correctAnswer: 'Library'
            },
            {
              question: 'What does the Virtual DOM do?',
              options: [
                'Efficiently updates the real DOM',
                'Stores application data',
                'Handles routing',
                'Manages user authentication'
              ],
              correctAnswer: 'Efficiently updates the real DOM'
            }
          ]
        },
        monster: monsters[0],
        difficulty: 'easy'
      },
      {
        title: 'Understanding Components',
        description: 'Deep dive into React components',
        type: 'reading',
        skillId: reactSkill._id,
        order: 3,
        xpReward: 40,
        content: {
          readingMaterial: `# React Components

Components let you split the UI into independent, reusable pieces. Think of them as custom HTML elements with their own logic and styling.

## Types of Components

### Function Components (Recommended)
Modern React uses function components with Hooks:

\`\`\`javascript
function Greeting({ name }) {
  return <h1>Hello, {name}!</h1>;
}
\`\`\`

**Benefits:**
- Simpler syntax
- Easier to test
- Better performance
- Access to React Hooks

### Class Components (Legacy)
Older way of creating components:

\`\`\`javascript
class Greeting extends React.Component {
  render() {
    return <h1>Hello, {this.props.name}!</h1>;
  }
}
\`\`\`

## Component Composition

You can compose components together:

\`\`\`javascript
function App() {
  return (
    <div>
      <Header />
      <MainContent />
      <Footer />
    </div>
  );
}
\`\`\`

## Props: Passing Data

Props (properties) let you pass data from parent to child:

\`\`\`javascript
function Welcome({ name, age }) {
  return <p>{name} is {age} years old</p>;
}

// Usage
<Welcome name="Alice" age={25} />
\`\`\`

**Important:** Props are **read-only** - never modify them!

## Best Practices

1. **Keep components small** - One component, one responsibility
2. **Use descriptive names** - \`UserProfile\` not \`Component1\`
3. **Extract reusable logic** - Don't repeat yourself
4. **Organize by feature** - Group related components together

Components are the heart of React. Master them, and you'll master React!`
        },
        monster: monsters[1],
        difficulty: 'easy'
      },
      {
        title: 'Components Quiz',
        description: 'Test your component knowledge',
        type: 'mcq',
        skillId: reactSkill._id,
        order: 4,
        xpReward: 60,
        content: {
          questions: [
            {
              question: 'Which of these is a valid way to create a React component?',
              options: [
                'function Component() { return <div>Hello</div> }',
                'component = <div>Hello</div>',
                'React.component(<div>Hello</div>)',
                'new Component(<div>Hello</div>)'
              ],
              correctAnswer: 'function Component() { return <div>Hello</div> }'
            },
            {
              question: 'What are props in React?',
              options: [
                'Arguments passed to components',
                'Component internal state',
                'CSS properties',
                'HTML attributes'
              ],
              correctAnswer: 'Arguments passed to components'
            },
            {
              question: 'Can you modify props inside a component?',
              options: [
                'No, they are read-only',
                'Yes, always',
                'Only in class components',
                'Only with setState'
              ],
              correctAnswer: 'No, they are read-only'
            },
            {
              question: 'What is the purpose of the key prop in lists?',
              options: [
                'Help React identify which items changed',
                'Style the list items',
                'Handle click events',
                'Store item data'
              ],
              correctAnswer: 'Help React identify which items changed'
            },
            {
              question: 'How do you pass data from parent to child component?',
              options: [
                'Using props',
                'Using state',
                'Using refs',
                'Using context'
              ],
              correctAnswer: 'Using props'
            }
          ]
        },
        monster: monsters[1],
        difficulty: 'easy'
      },
      {
        title: 'Props and State',
        description: 'Explain the difference between props and state',
        type: 'writing',
        skillId: reactSkill._id,
        order: 5,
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
        order: 6,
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
          questions: [
            {
              question: 'Which keyword should you use for variables that won\'t be reassigned?',
              options: ['const', 'let', 'var', 'static'],
              correctAnswer: 'const'
            },
            {
              question: 'What is the scope of let?',
              options: ['Block scope', 'Function scope', 'Global scope', 'No scope'],
              correctAnswer: 'Block scope'
            },
            {
              question: 'Can you reassign a const variable?',
              options: ['No', 'Yes', 'Only numbers', 'Only strings'],
              correctAnswer: 'No'
            },
            {
              question: 'What is hoisting?',
              options: ['Moving declarations to top', 'Removing variables', 'Creating variables', 'Deleting code'],
              correctAnswer: 'Moving declarations to top'
            },
            {
              question: 'Which has function scope?',
              options: ['var', 'let', 'const', 'None'],
              correctAnswer: 'var'
            }
          ]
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
          questions: [
            {
              question: 'What is the correct syntax for an arrow function?',
              options: [
                '() => {}',
                'function => ()',
                '=> function()',
                'arrow function()'
              ],
              correctAnswer: '() => {}'
            },
            {
              question: 'Do arrow functions have their own "this"?',
              options: ['No', 'Yes', 'Sometimes', 'Only in classes'],
              correctAnswer: 'No'
            },
            {
              question: 'Can arrow functions be used as constructors?',
              options: ['No', 'Yes', 'Only with new', 'Only in classes'],
              correctAnswer: 'No'
            },
            {
              question: 'What does an arrow function return implicitly?',
              options: ['Single expression', 'Nothing', 'Undefined', 'Null'],
              correctAnswer: 'Single expression'
            },
            {
              question: 'When should you use regular functions over arrow functions?',
              options: ['When you need "this" context', 'Never', 'Always', 'Only in loops'],
              correctAnswer: 'When you need "this" context'
            }
          ]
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
          questions: [
            {
              question: 'What is Node.js built on?',
              options: [
                'V8 JavaScript engine',
                'Python interpreter',
                'Java Virtual Machine',
                'Ruby runtime'
              ],
              correctAnswer: 'V8 JavaScript engine'
            },
            {
              question: 'Is Node.js single-threaded?',
              options: ['Yes', 'No', 'Sometimes', 'Depends on OS'],
              correctAnswer: 'Yes'
            },
            {
              question: 'What is npm?',
              options: ['Node Package Manager', 'Node Program Manager', 'New Package Manager', 'Node Process Manager'],
              correctAnswer: 'Node Package Manager'
            },
            {
              question: 'What is the Event Loop?',
              options: ['Handles async operations', 'Creates threads', 'Manages memory', 'Compiles code'],
              correctAnswer: 'Handles async operations'
            },
            {
              question: 'Which module system does Node.js use?',
              options: ['CommonJS', 'AMD', 'UMD', 'SystemJS'],
              correctAnswer: 'CommonJS'
            }
          ]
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
          questions: [
            {
              question: 'What is Express.js?',
              options: [
                'A web application framework for Node.js',
                'A database management system',
                'A CSS framework',
                'A testing library'
              ],
              correctAnswer: 'A web application framework for Node.js'
            },
            {
              question: 'How do you create a basic Express server?',
              options: ['const app = express()', 'new Express()', 'Express.create()', 'createServer()'],
              correctAnswer: 'const app = express()'
            },
            {
              question: 'What is middleware in Express?',
              options: ['Functions that process requests', 'Database connections', 'Frontend templates', 'CSS files'],
              correctAnswer: 'Functions that process requests'
            },
            {
              question: 'How do you handle GET requests?',
              options: ['app.get()', 'app.request()', 'app.receive()', 'app.fetch()'],
              correctAnswer: 'app.get()'
            },
            {
              question: 'What does next() do in middleware?',
              options: ['Pass control to next middleware', 'End response', 'Start server', 'Close connection'],
              correctAnswer: 'Pass control to next middleware'
            }
          ]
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
      // Mission-based achievements
      {
        title: 'First Steps',
        description: 'Complete your first mission',
        icon: '🎯',
        type: 'mission_count',
        requirement: 1,
        xpReward: 50,
        color: 'from-green-500 to-emerald-600',
        category: 'bronze'
      },
      {
        title: 'Mission Master',
        description: 'Complete 10 missions',
        icon: '⚔️',
        type: 'mission_count',
        requirement: 10,
        xpReward: 150,
        color: 'from-blue-500 to-cyan-600',
        category: 'silver'
      },
      {
        title: 'Mission Legend',
        description: 'Complete 50 missions',
        icon: '👑',
        type: 'mission_count',
        requirement: 50,
        xpReward: 500,
        color: 'from-yellow-400 to-amber-600',
        category: 'gold'
      },
      
      // Skill-based achievements
      {
        title: 'Skill Starter',
        description: 'Start your first skill',
        icon: '📚',
        type: 'special',
        requirement: 1,
        xpReward: 25,
        color: 'from-purple-500 to-pink-600',
        category: 'bronze'
      },
      {
        title: 'Skill Master',
        description: 'Complete your first skill',
        icon: '🏆',
        type: 'skill_completion',
        requirement: 1,
        xpReward: 200,
        color: 'from-yellow-500 to-orange-600',
        category: 'gold'
      },
      {
        title: 'Skill Champion',
        description: 'Complete 5 skills',
        icon: '💎',
        type: 'skill_completion',
        requirement: 5,
        xpReward: 1000,
        color: 'from-cyan-400 to-blue-600',
        category: 'diamond'
      },
      
      // XP-based achievements
      {
        title: 'XP Hunter',
        description: 'Earn 500 XP',
        icon: '⭐',
        type: 'xp_milestone',
        requirement: 500,
        xpReward: 50,
        color: 'from-amber-500 to-yellow-600',
        category: 'bronze'
      },
      {
        title: 'XP Master',
        description: 'Earn 2000 XP',
        icon: '💫',
        type: 'xp_milestone',
        requirement: 2000,
        xpReward: 200,
        color: 'from-orange-500 to-red-600',
        category: 'silver'
      },
      {
        title: 'XP Legend',
        description: 'Earn 10000 XP',
        icon: '🌟',
        type: 'xp_milestone',
        requirement: 10000,
        xpReward: 1000,
        color: 'from-yellow-300 to-amber-500',
        category: 'platinum'
      },
      
      // Streak achievements
      {
        title: 'On Fire',
        description: 'Maintain a 3-day streak',
        icon: '🔥',
        type: 'streak',
        requirement: 3,
        xpReward: 50,
        color: 'from-red-500 to-orange-600',
        category: 'bronze'
      },
      {
        title: 'Unstoppable',
        description: 'Maintain a 7-day streak',
        icon: '💪',
        type: 'streak',
        requirement: 7,
        xpReward: 150,
        color: 'from-pink-500 to-rose-600',
        category: 'silver'
      },
      {
        title: 'Legendary Streak',
        description: 'Maintain a 30-day streak',
        icon: '⚡',
        type: 'streak',
        requirement: 30,
        xpReward: 500,
        color: 'from-purple-400 to-pink-600',
        category: 'platinum'
      },
      
      // Level achievements
      {
        title: 'Rising Hero',
        description: 'Reach level 5',
        icon: '🌟',
        type: 'level',
        requirement: 5,
        xpReward: 100,
        color: 'from-indigo-500 to-purple-600',
        category: 'silver'
      },
      {
        title: 'Champion',
        description: 'Reach level 10',
        icon: '👑',
        type: 'level',
        requirement: 10,
        xpReward: 250,
        color: 'from-yellow-400 to-amber-600',
        category: 'gold'
      },
      {
        title: 'Grand Master',
        description: 'Reach level 20',
        icon: '🏅',
        type: 'level',
        requirement: 20,
        xpReward: 500,
        color: 'from-purple-300 to-pink-500',
        category: 'platinum'
      },
      
      // Perfect score achievements
      {
        title: 'Perfectionist',
        description: 'Get 100% on a mission',
        icon: '💎',
        type: 'perfect_score',
        requirement: 1,
        xpReward: 100,
        color: 'from-cyan-400 to-blue-600',
        category: 'gold'
      },
      {
        title: 'Flawless Victory',
        description: 'Get 100% on 10 missions',
        icon: '🔱',
        type: 'perfect_score',
        requirement: 10,
        xpReward: 500,
        color: 'from-teal-400 to-cyan-600',
        category: 'platinum'
      }
    ];

    await Achievement.insertMany(achievements);

    console.log('✅ Database seeded successfully!');
    console.log(`Created ${await Skill.countDocuments()} skills`);
    console.log(`Created ${await Mission.countDocuments()} missions`);
    console.log(`Created ${await Achievement.countDocuments()} achievements`);
    console.log('\n🏆 Achievement Categories:');
    const achievementsByCategory = await Achievement.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);
    achievementsByCategory.forEach(cat => {
      console.log(`  ${cat._id}: ${cat.count}`);
    });

    await mongoose.connection.close();
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
