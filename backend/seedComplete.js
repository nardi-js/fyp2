import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Skill from './modules/skill-mission/models/Skill.js';
import Mission from './modules/skill-mission/models/Mission.js';
import Achievement from './modules/user-personalization/models/Achievement.js';
import logger from './utils/logger.js';

dotenv.config();

// Monster data
const monsters = [
  { name: 'Code Goblin', type: 'bug', health: 50, attack: 10, image: '👾' },
  { name: 'Syntax Dragon', type: 'error', health: 100, attack: 20, image: '🐉' },
  { name: 'Logic Demon', type: 'logic', health: 75, attack: 15, image: '👹' },
  { name: 'Memory Wraith', type: 'memory', health: 60, attack: 12, image: '👻' },
  { name: 'Bug Beast', type: 'bug', health: 80, attack: 18, image: '🦖' },
  { name: 'Error Elemental', type: 'error', health: 90, attack: 22, image: '⚡' },
  { name: 'State Specter', type: 'state', health: 70, attack: 16, image: '🌀' },
  { name: 'Props Phantom', type: 'props', health: 65, attack: 14, image: '👤' },
  { name: 'Hook Horror', type: 'hooks', health: 85, attack: 19, image: '🪝' },
  { name: 'Component Chaos', type: 'component', health: 95, attack: 21, image: '🔥' },
];

const getRandomMonster = () => monsters[Math.floor(Math.random() * monsters.length)];

const seedDatabase = async () => {
  try {
    const dbUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/skillquest';
    await mongoose.connect(dbUri);
    logger.success('Connected to MongoDB');

    // Drop database and clear collections
    await mongoose.connection.dropDatabase();
    logger.info('Database reset complete');

    // ==================== CREATE SKILLS ====================
    logger.info('Creating skills...');

    const reactSkill = await Skill.create({
      title: 'React Fundamentals',
      description: 'Master the basics of React including components, props, state, and hooks',
      category: 'Frontend',
      difficulty: 'beginner',
      duration: 180,
      xpReward: 500,
      icon: '⚛️',
      color: '#61dafb'
    });

    const jsSkill = await Skill.create({
      title: 'JavaScript Essentials',
      description: 'Learn core JavaScript concepts including ES6+, async/await, and more',
      category: 'Programming',
      difficulty: 'beginner',
      duration: 200,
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
      duration: 220,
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
      duration: 180,
      xpReward: 580,
      icon: '🐍',
      color: '#3776ab'
    });

    const htmlSkill = await Skill.create({
      title: 'HTML5 & Semantic Web',
      description: 'Master modern HTML5 and semantic markup',
      category: 'Frontend',
      difficulty: 'beginner',
      duration: 90,
      xpReward: 300,
      icon: '📄',
      color: '#e34f26'
    });

    const cssSkill = await Skill.create({
      title: 'CSS3 & Flexbox',
      description: 'Create beautiful responsive layouts with modern CSS',
      category: 'Frontend',
      difficulty: 'beginner',
      prerequisites: [htmlSkill._id],
      duration: 120,
      xpReward: 400,
      icon: '🎨',
      color: '#1572b6'
    });

    // Set related skills
    reactSkill.relatedSkills = [jsSkill._id, nodeSkill._id];
    nodeSkill.relatedSkills = [reactSkill._id, mongoSkill._id];
    jsSkill.relatedSkills = [reactSkill._id, nodeSkill._id];
    htmlSkill.relatedSkills = [cssSkill._id, reactSkill._id];
    cssSkill.relatedSkills = [htmlSkill._id, reactSkill._id];

    await Promise.all([
      reactSkill.save(),
      nodeSkill.save(),
      jsSkill.save(),
      htmlSkill.save(),
      cssSkill.save()
    ]);

    logger.success(`Created ${await Skill.countDocuments()} skills`);

    // ==================== CREATE MISSIONS ====================
    logger.info('Creating missions...');

    const missions = [];

    // REACT MISSIONS
    missions.push(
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

Ready to dive deeper? Let's continue learning!`,
          questions: []
        },
        monster: getRandomMonster(),
        difficulty: 'easy'
      },
      {
        title: 'React Basics Quiz',
        description: 'Test your understanding of React fundamentals',
        type: 'mcq',
        skillId: reactSkill._id,
        order: 2,
        xpReward: 50,
        content: {
          questions: [
            {
              question: 'What is React primarily used for?',
              options: ['Building user interfaces', 'Database management', 'Server configuration', 'Network security'],
              correctAnswer: 'Building user interfaces'
            },
            {
              question: 'Who created React?',
              options: ['Facebook (Meta)', 'Google', 'Microsoft', 'Amazon'],
              correctAnswer: 'Facebook (Meta)'
            },
            {
              question: 'What is JSX?',
              options: ['JavaScript XML syntax extension', 'A CSS framework', 'A database query language', 'A testing library'],
              correctAnswer: 'JavaScript XML syntax extension'
            },
            {
              question: 'React is a:',
              options: ['Library', 'Framework', 'Programming language', 'Database'],
              correctAnswer: 'Library'
            },
            {
              question: 'What does the Virtual DOM do?',
              options: ['Efficiently updates the real DOM', 'Stores application data', 'Handles routing', 'Manages user authentication'],
              correctAnswer: 'Efficiently updates the real DOM'
            }
          ]
        },
        monster: getRandomMonster(),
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

Components are the heart of React. Master them, and you'll master React!`,
          questions: []
        },
        monster: getRandomMonster(),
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
              options: ['Arguments passed to components', 'Component internal state', 'CSS properties', 'HTML attributes'],
              correctAnswer: 'Arguments passed to components'
            },
            {
              question: 'Can you modify props inside a component?',
              options: ['No, they are read-only', 'Yes, always', 'Only in class components', 'Only with setState'],
              correctAnswer: 'No, they are read-only'
            },
            {
              question: 'What is the purpose of the key prop in lists?',
              options: ['Help React identify which items changed', 'Style the list items', 'Handle click events', 'Store item data'],
              correctAnswer: 'Help React identify which items changed'
            },
            {
              question: 'How do you pass data from parent to child component?',
              options: ['Using props', 'Using state', 'Using refs', 'Using context'],
              correctAnswer: 'Using props'
            }
          ]
        },
        monster: getRandomMonster(),
        difficulty: 'easy'
      },
      {
        title: 'Props and State Explanation',
        description: 'Explain the difference between props and state',
        type: 'writing',
        skillId: reactSkill._id,
        order: 5,
        xpReward: 80,
        content: {
          prompt: 'Explain the difference between props and state in React. When would you use each? Provide examples to support your explanation.',
          minWords: 50
        },
        monster: getRandomMonster(),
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
            { left: 'useRef', right: 'Reference DOM elements' },
            { left: 'useMemo', right: 'Memoize expensive calculations' },
            { left: 'useCallback', right: 'Memoize functions' }
          ]
        },
        monster: getRandomMonster(),
        difficulty: 'medium'
      }
    );

    // JAVASCRIPT MISSIONS
    missions.push(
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
        monster: getRandomMonster(),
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
              options: ['() => {}', 'function => ()', '=> function()', 'arrow function()'],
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
        monster: getRandomMonster(),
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
          prompt: 'Explain how async/await works in JavaScript and why it\'s useful. Include examples of when you would use it.',
          minWords: 50
        },
        monster: getRandomMonster(),
        difficulty: 'medium'
      },
      {
        title: 'Array Methods',
        description: 'Master JavaScript array methods',
        type: 'mcq',
        skillId: jsSkill._id,
        order: 4,
        xpReward: 55,
        content: {
          questions: [
            {
              question: 'Which method transforms each element in an array?',
              options: ['map()', 'filter()', 'reduce()', 'forEach()'],
              correctAnswer: 'map()'
            },
            {
              question: 'Which method returns a new array with filtered elements?',
              options: ['filter()', 'map()', 'find()', 'reduce()'],
              correctAnswer: 'filter()'
            },
            {
              question: 'Which method reduces an array to a single value?',
              options: ['reduce()', 'map()', 'filter()', 'find()'],
              correctAnswer: 'reduce()'
            },
            {
              question: 'Which method finds the first matching element?',
              options: ['find()', 'filter()', 'map()', 'some()'],
              correctAnswer: 'find()'
            },
            {
              question: 'Which method tests if at least one element passes?',
              options: ['some()', 'every()', 'find()', 'filter()'],
              correctAnswer: 'some()'
            }
          ]
        },
        monster: getRandomMonster(),
        difficulty: 'medium'
      }
    );

    // NODE.JS MISSIONS
    missions.push(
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
              options: ['V8 JavaScript engine', 'Python interpreter', 'Java Virtual Machine', 'Ruby runtime'],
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
        monster: getRandomMonster(),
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
              options: ['A web application framework for Node.js', 'A database management system', 'A CSS framework', 'A testing library'],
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
        monster: getRandomMonster(),
        difficulty: 'medium'
      },
      {
        title: 'REST API Design',
        description: 'Understanding RESTful APIs',
        type: 'writing',
        skillId: nodeSkill._id,
        order: 3,
        xpReward: 85,
        content: {
          prompt: 'Explain what a RESTful API is and describe the main HTTP methods (GET, POST, PUT, DELETE) and when to use each one.',
          minWords: 60
        },
        monster: getRandomMonster(),
        difficulty: 'medium'
      }
    );

    // PYTHON MISSIONS
    missions.push(
      {
        title: 'Python Basics',
        description: 'Introduction to Python programming',
        type: 'mcq',
        skillId: pythonSkill._id,
        order: 1,
        xpReward: 50,
        content: {
          questions: [
            {
              question: 'What is Python?',
              options: ['A high-level programming language', 'A snake', 'A database', 'An operating system'],
              correctAnswer: 'A high-level programming language'
            },
            {
              question: 'Which symbol is used for comments in Python?',
              options: ['#', '//', '/*', '--'],
              correctAnswer: '#'
            },
            {
              question: 'How do you print in Python?',
              options: ['print()', 'console.log()', 'echo', 'printf()'],
              correctAnswer: 'print()'
            },
            {
              question: 'Is Python case-sensitive?',
              options: ['Yes', 'No', 'Sometimes', 'Depends on version'],
              correctAnswer: 'Yes'
            },
            {
              question: 'What is the file extension for Python files?',
              options: ['.py', '.python', '.pt', '.pyt'],
              correctAnswer: '.py'
            }
          ]
        },
        monster: getRandomMonster(),
        difficulty: 'easy'
      },
      {
        title: 'Python Data Types',
        description: 'Understanding Python data types',
        type: 'mcq',
        skillId: pythonSkill._id,
        order: 2,
        xpReward: 55,
        content: {
          questions: [
            {
              question: 'Which data type is ordered and changeable?',
              options: ['List', 'Tuple', 'Set', 'Dictionary'],
              correctAnswer: 'List'
            },
            {
              question: 'Which data type uses curly braces {}?',
              options: ['Dictionary or Set', 'List', 'Tuple', 'String'],
              correctAnswer: 'Dictionary or Set'
            },
            {
              question: 'Which data type is ordered and unchangeable?',
              options: ['Tuple', 'List', 'Set', 'Dictionary'],
              correctAnswer: 'Tuple'
            },
            {
              question: 'How do you create a string in Python?',
              options: ['Using quotes', 'Using brackets', 'Using parentheses', 'Using braces'],
              correctAnswer: 'Using quotes'
            },
            {
              question: 'What does len() function do?',
              options: ['Returns length of an object', 'Creates a list', 'Deletes an item', 'Sorts an array'],
              correctAnswer: 'Returns length of an object'
            }
          ]
        },
        monster: getRandomMonster(),
        difficulty: 'easy'
      }
    );

    // HTML MISSIONS
    missions.push(
      {
        title: 'HTML Fundamentals',
        description: 'Learn the basics of HTML',
        type: 'mcq',
        skillId: htmlSkill._id,
        order: 1,
        xpReward: 40,
        content: {
          questions: [
            {
              question: 'What does HTML stand for?',
              options: ['HyperText Markup Language', 'Home Tool Markup Language', 'Hyperlinks and Text Markup Language', 'Hyper Tool Markup Language'],
              correctAnswer: 'HyperText Markup Language'
            },
            {
              question: 'Which tag is used for the largest heading?',
              options: ['<h1>', '<h6>', '<head>', '<heading>'],
              correctAnswer: '<h1>'
            },
            {
              question: 'Which tag creates a paragraph?',
              options: ['<p>', '<para>', '<paragraph>', '<text>'],
              correctAnswer: '<p>'
            },
            {
              question: 'Which attribute specifies the destination of a link?',
              options: ['href', 'src', 'link', 'url'],
              correctAnswer: 'href'
            },
            {
              question: 'What is the correct HTML for creating a hyperlink?',
              options: ['<a href="url">text</a>', '<link href="url">text</link>', '<hyperlink url>text</hyperlink>', '<url>text</url>'],
              correctAnswer: '<a href="url">text</a>'
            }
          ]
        },
        monster: getRandomMonster(),
        difficulty: 'easy'
      },
      {
        title: 'HTML Semantic Elements',
        description: 'Understanding semantic HTML',
        type: 'mcq',
        skillId: htmlSkill._id,
        order: 2,
        xpReward: 45,
        content: {
          questions: [
            {
              question: 'Which element defines navigation links?',
              options: ['<nav>', '<navigation>', '<menu>', '<links>'],
              correctAnswer: '<nav>'
            },
            {
              question: 'Which element defines a section in a document?',
              options: ['<section>', '<div>', '<part>', '<block>'],
              correctAnswer: '<section>'
            },
            {
              question: 'Which element defines independent content?',
              options: ['<article>', '<content>', '<post>', '<item>'],
              correctAnswer: '<article>'
            },
            {
              question: 'Which element defines a footer for a document?',
              options: ['<footer>', '<bottom>', '<end>', '<foot>'],
              correctAnswer: '<footer>'
            },
            {
              question: 'Which element defines a header for a document?',
              options: ['<header>', '<head>', '<top>', '<heading>'],
              correctAnswer: '<header>'
            }
          ]
        },
        monster: getRandomMonster(),
        difficulty: 'easy'
      }
    );

    // CSS MISSIONS
    missions.push(
      {
        title: 'CSS Basics',
        description: 'Introduction to CSS styling',
        type: 'mcq',
        skillId: cssSkill._id,
        order: 1,
        xpReward: 45,
        content: {
          questions: [
            {
              question: 'What does CSS stand for?',
              options: ['Cascading Style Sheets', 'Computer Style Sheets', 'Creative Style Sheets', 'Colorful Style Sheets'],
              correctAnswer: 'Cascading Style Sheets'
            },
            {
              question: 'How do you select an element with id "demo"?',
              options: ['#demo', '.demo', 'demo', '*demo'],
              correctAnswer: '#demo'
            },
            {
              question: 'How do you select elements with class "test"?',
              options: ['.test', '#test', 'test', '*test'],
              correctAnswer: '.test'
            },
            {
              question: 'How do you make text bold?',
              options: ['font-weight: bold', 'text-style: bold', 'font: bold', 'text-weight: bold'],
              correctAnswer: 'font-weight: bold'
            },
            {
              question: 'How do you change the text color?',
              options: ['color:', 'text-color:', 'font-color:', 'text:'],
              correctAnswer: 'color:'
            }
          ]
        },
        monster: getRandomMonster(),
        difficulty: 'easy'
      },
      {
        title: 'CSS Flexbox',
        description: 'Master CSS Flexbox layout',
        type: 'mcq',
        skillId: cssSkill._id,
        order: 2,
        xpReward: 60,
        content: {
          questions: [
            {
              question: 'How do you create a flex container?',
              options: ['display: flex', 'flex: container', 'layout: flex', 'container: flex'],
              correctAnswer: 'display: flex'
            },
            {
              question: 'Which property changes the main axis direction?',
              options: ['flex-direction', 'flex-axis', 'direction', 'axis'],
              correctAnswer: 'flex-direction'
            },
            {
              question: 'Which property aligns items along the main axis?',
              options: ['justify-content', 'align-items', 'align-content', 'flex-align'],
              correctAnswer: 'justify-content'
            },
            {
              question: 'Which property aligns items along the cross axis?',
              options: ['align-items', 'justify-content', 'cross-align', 'flex-align'],
              correctAnswer: 'align-items'
            },
            {
              question: 'What is the default flex-direction?',
              options: ['row', 'column', 'row-reverse', 'column-reverse'],
              correctAnswer: 'row'
            }
          ]
        },
        monster: getRandomMonster(),
        difficulty: 'medium'
      }
    );

    // MONGODB MISSIONS
    missions.push(
      {
        title: 'MongoDB Basics',
        description: 'Introduction to MongoDB',
        type: 'mcq',
        skillId: mongoSkill._id,
        order: 1,
        xpReward: 55,
        content: {
          questions: [
            {
              question: 'What type of database is MongoDB?',
              options: ['NoSQL', 'SQL', 'Relational', 'Graph'],
              correctAnswer: 'NoSQL'
            },
            {
              question: 'What format does MongoDB use to store data?',
              options: ['BSON', 'JSON', 'XML', 'CSV'],
              correctAnswer: 'BSON'
            },
            {
              question: 'What is a collection in MongoDB?',
              options: ['A group of documents', 'A database', 'A table', 'A row'],
              correctAnswer: 'A group of documents'
            },
            {
              question: 'What is a document in MongoDB?',
              options: ['A record in a collection', 'A database', 'A table', 'A column'],
              correctAnswer: 'A record in a collection'
            },
            {
              question: 'Which method is used to find documents?',
              options: ['find()', 'get()', 'select()', 'fetch()'],
              correctAnswer: 'find()'
            }
          ]
        },
        monster: getRandomMonster(),
        difficulty: 'easy'
      },
      {
        title: 'MongoDB CRUD Operations',
        description: 'Master MongoDB operations',
        type: 'mcq',
        skillId: mongoSkill._id,
        order: 2,
        xpReward: 65,
        content: {
          questions: [
            {
              question: 'Which method inserts a single document?',
              options: ['insertOne()', 'insert()', 'create()', 'add()'],
              correctAnswer: 'insertOne()'
            },
            {
              question: 'Which method updates documents?',
              options: ['updateOne() or updateMany()', 'update()', 'modify()', 'change()'],
              correctAnswer: 'updateOne() or updateMany()'
            },
            {
              question: 'Which method deletes documents?',
              options: ['deleteOne() or deleteMany()', 'remove()', 'delete()', 'destroy()'],
              correctAnswer: 'deleteOne() or deleteMany()'
            },
            {
              question: 'What does findOne() return?',
              options: ['A single document', 'An array', 'A collection', 'A database'],
              correctAnswer: 'A single document'
            },
            {
              question: 'How do you sort results in MongoDB?',
              options: ['sort()', 'orderBy()', 'arrange()', 'organize()'],
              correctAnswer: 'sort()'
            }
          ]
        },
        monster: getRandomMonster(),
        difficulty: 'medium'
      }
    );

    await Mission.insertMany(missions);
    logger.success(`Created ${missions.length} missions`);

    // Update skill missions references
    const allMissions = await Mission.find();
    const skillIds = [reactSkill._id, jsSkill._id, nodeSkill._id, pythonSkill._id, htmlSkill._id, cssSkill._id, mongoSkill._id];
    
    for (const skillId of skillIds) {
      const skill = await Skill.findById(skillId);
      skill.missions = allMissions.filter(m => m.skillId.toString() === skillId.toString()).map(m => m._id);
      await skill.save();
    }

    // ==================== CREATE ACHIEVEMENTS ====================
    logger.info('Creating achievements...');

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
    logger.success(`Created ${achievements.length} achievements`);

    // ==================== SUMMARY ====================
    logger.info('\n========================================');
    logger.success('✅ Database seeded successfully!');
    logger.info('========================================');
    logger.info(`📊 Summary:`);
    logger.info(`   - Skills: ${await Skill.countDocuments()}`);
    logger.info(`   - Missions: ${await Mission.countDocuments()}`);
    logger.info(`   - Achievements: ${await Achievement.countDocuments()}`);
    logger.info(`   - Monsters: ${monsters.length} types`);
    
    logger.info('\n🎯 Skills Created:');
    const skills = await Skill.find().select('title category difficulty');
    skills.forEach(skill => {
      logger.info(`   - ${skill.icon || '⚔️'} ${skill.title} (${skill.category}, ${skill.difficulty})`);
    });

    logger.info('\n🏆 Achievement Categories:');
    const achievementsByCategory = await Achievement.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);
    achievementsByCategory.forEach(cat => {
      logger.info(`   - ${cat._id}: ${cat.count}`);
    });

    logger.info('\n👾 Monsters Available:');
    monsters.forEach(monster => {
      logger.info(`   - ${monster.image} ${monster.name} (${monster.type}) - HP: ${monster.health}, ATK: ${monster.attack}`);
    });

    logger.info('\n========================================');
    logger.success('Ready to use! Start the server and begin learning!');
    logger.info('========================================\n');

    await mongoose.connection.close();
  } catch (error) {
    logger.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
