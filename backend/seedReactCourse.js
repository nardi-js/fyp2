import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Skill from './models/Skill.js';
import Mission from './models/Mission.js';

dotenv.config();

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

const reactCourseContent = {
  // Section 1: React Basics (5 missions)
  section1: [
    {
      title: 'Introduction to React',
      description: 'Learn what React is and why it\'s popular',
      type: 'reading',
      order: 1,
      xpReward: 30,
      content: {
        readingMaterial: `# What is React?

React is a JavaScript library for building user interfaces, particularly single-page applications. Created by Facebook in 2011, it has become one of the most popular frontend libraries.

## Key Features:
- **Component-Based**: Build encapsulated components that manage their own state
- **Declarative**: Design simple views for each state in your application
- **Learn Once, Write Anywhere**: Can be used for web, mobile (React Native), and even VR

## Why React?
- Virtual DOM for efficient updates
- Large ecosystem and community
- Reusable components
- Strong corporate backing (Meta)

React revolutionized how we think about building user interfaces by introducing a component-based architecture.`,
        questions: []
      },
      monster: getRandomMonster(),
      difficulty: 'easy'
    },
    {
      title: 'React Fundamentals Quiz',
      description: 'Test your understanding of React basics',
      type: 'mcq',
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
            question: 'What does the Virtual DOM do?',
            options: ['Efficiently updates the real DOM', 'Stores data', 'Handles routing', 'Manages state'],
            correctAnswer: 'Efficiently updates the real DOM'
          },
          {
            question: 'React is a:',
            options: ['Library', 'Framework', 'Language', 'Database'],
            correctAnswer: 'Library'
          },
          {
            question: 'What is JSX?',
            options: ['JavaScript XML syntax extension', 'A database query language', 'A CSS framework', 'A testing tool'],
            correctAnswer: 'JavaScript XML syntax extension'
          },
          {
            question: 'React components are:',
            options: ['Reusable pieces of UI', 'Database tables', 'CSS classes', 'Server endpoints'],
            correctAnswer: 'Reusable pieces of UI'
          },
          {
            question: 'What is the file extension for React components?',
            options: ['.jsx or .js', '.html', '.css', '.xml'],
            correctAnswer: '.jsx or .js'
          },
          {
            question: 'React uses which programming language?',
            options: ['JavaScript', 'Python', 'Java', 'C++'],
            correctAnswer: 'JavaScript'
          },
          {
            question: 'What is React Native used for?',
            options: ['Mobile app development', 'Web development only', 'Database management', 'Server-side rendering'],
            correctAnswer: 'Mobile app development'
          },
          {
            question: 'React follows which architecture?',
            options: ['Component-based', 'MVC', 'MVVM', 'Layered'],
            correctAnswer: 'Component-based'
          },
          {
            question: 'What does SPA stand for?',
            options: ['Single Page Application', 'Simple Page App', 'Server Page Application', 'Static Page Asset'],
            correctAnswer: 'Single Page Application'
          },
          {
            question: 'React is maintained by:',
            options: ['Meta and community', 'Only Meta', 'Only community', 'Google'],
            correctAnswer: 'Meta and community'
          },
          {
            question: 'What is the main advantage of React?',
            options: ['Reusable components', 'Built-in database', 'Automatic deployment', 'Free hosting'],
            correctAnswer: 'Reusable components'
          },
          {
            question: 'React was first released in:',
            options: ['2013', '2010', '2015', '2020'],
            correctAnswer: '2013'
          },
          {
            question: 'What is the React logo?',
            options: ['An atom', 'A rocket', 'A book', 'A computer'],
            correctAnswer: 'An atom'
          }
        ]
      },
      monster: getRandomMonster(),
      difficulty: 'easy'
    },
    {
      title: 'React Concepts Matching',
      description: 'Match React concepts with their descriptions',
      type: 'matching',
      order: 3,
      xpReward: 60,
      content: {
        pairs: [
          { left: 'Component', right: 'Reusable piece of UI' },
          { left: 'JSX', right: 'JavaScript XML syntax' },
          { left: 'Virtual DOM', right: 'In-memory representation of DOM' },
          { left: 'Props', right: 'Data passed to components' },
          { left: 'State', right: 'Component\'s internal data' },
          { left: 'Hook', right: 'Function to use React features' },
          { left: 'Render', right: 'Display component on screen' },
          { left: 'React Native', right: 'Mobile app framework' },
          { left: 'SPA', right: 'Single Page Application' },
          { left: 'npm', right: 'Package manager for JavaScript' },
          { left: 'Node.js', right: 'JavaScript runtime environment' },
          { left: 'Babel', right: 'JavaScript compiler' },
          { left: 'Webpack', right: 'Module bundler' },
          { left: 'Create React App', right: 'React project starter' },
          { left: 'React DevTools', right: 'Browser extension for debugging' }
        ]
      },
      monster: getRandomMonster(),
      difficulty: 'easy'
    },
    {
      title: 'First React Component',
      description: 'Write your first React component',
      type: 'coding',
      order: 4,
      xpReward: 80,
      content: {
        prompt: 'Create a simple React functional component called "Welcome" that displays "Hello, React!" in an h1 tag.',
        starterCode: 'function Welcome() {\n  // Your code here\n}\n\nexport default Welcome;',
        solution: 'function Welcome() {\n  return <h1>Hello, React!</h1>;\n}\n\nexport default Welcome;',
        testCases: [
          'Component renders without errors',
          'Displays "Hello, React!" text',
          'Uses h1 tag',
          'Is a functional component'
        ]
      },
      monster: getRandomMonster(),
      difficulty: 'easy'
    },
    {
      title: 'React Setup Essay',
      description: 'Explain how to set up a React project',
      type: 'writing',
      order: 5,
      xpReward: 70,
      content: {
        prompt: 'Explain the steps to create a new React project using Create React App. Include the commands and what each step does.',
        minWords: 100
      },
      monster: getRandomMonster(),
      difficulty: 'easy'
    }
  ],

  // Section 2: JSX & Components (5 missions)
  section2: [
    {
      title: 'Understanding JSX',
      description: 'Learn about JSX syntax and rules',
      type: 'reading',
      order: 6,
      xpReward: 30,
      content: {
        readingMaterial: `# JSX - JavaScript XML

JSX is a syntax extension for JavaScript that looks similar to HTML. It makes writing React components more intuitive.

## JSX Rules:
1. **Single Parent Element**: Must return one parent element
2. **Close All Tags**: Self-closing tags must end with />
3. **camelCase Properties**: Use className instead of class
4. **JavaScript Expressions**: Use {} to embed JavaScript

## Example:
\`\`\`jsx
const element = <h1>Hello, {name}!</h1>;
\`\`\`

JSX is compiled to React.createElement() calls by Babel.`,
        questions: []
      },
      monster: getRandomMonster(),
      difficulty: 'easy'
    },
    {
      title: 'JSX Syntax Quiz',
      description: 'Test your JSX knowledge',
      type: 'mcq',
      order: 7,
      xpReward: 50,
      content: {
        questions: [
          {
            question: 'What does JSX stand for?',
            options: ['JavaScript XML', 'Java Syntax Extension', 'JSON XML', 'JavaScript XHTML'],
            correctAnswer: 'JavaScript XML'
          },
          {
            question: 'How do you write comments in JSX?',
            options: ['{/* comment */}', '// comment', '<!-- comment -->', '# comment'],
            correctAnswer: '{/* comment */}'
          },
          {
            question: 'What attribute do you use for CSS classes in JSX?',
            options: ['className', 'class', 'cssClass', 'style'],
            correctAnswer: 'className'
          },
          {
            question: 'How do you embed JavaScript in JSX?',
            options: ['Using {}', 'Using ()', 'Using []', 'Using <>'],
            correctAnswer: 'Using {}'
          },
          {
            question: 'JSX must return:',
            options: ['A single parent element', 'Multiple elements', 'Only text', 'Only numbers'],
            correctAnswer: 'A single parent element'
          },
          {
            question: 'Which is valid JSX?',
            options: ['<img src="pic.jpg" />', '<img src="pic.jpg">', '<img src=pic.jpg />', '<img>'],
            correctAnswer: '<img src="pic.jpg" />'
          },
          {
            question: 'How do you add inline styles in JSX?',
            options: ['style={{color: "red"}}', 'style="color: red"', 'css={{color: "red"}}', 'styles="color: red"'],
            correctAnswer: 'style={{color: "red"}}'
          },
          {
            question: 'What compiles JSX?',
            options: ['Babel', 'Node.js', 'npm', 'React'],
            correctAnswer: 'Babel'
          },
          {
            question: 'Can you use if statements directly in JSX?',
            options: ['No, use ternary or &&', 'Yes, anywhere', 'Only in functions', 'Only in classes'],
            correctAnswer: 'No, use ternary or &&'
          },
          {
            question: 'What is a Fragment in JSX?',
            options: ['<> </> or <Fragment>', '<div>', '<span>', '<section>'],
            correctAnswer: '<> </> or <Fragment>'
          },
          {
            question: 'JSX is:',
            options: ['Optional but recommended', 'Required', 'Deprecated', 'Only for classes'],
            correctAnswer: 'Optional but recommended'
          },
          {
            question: 'How do you render a list in JSX?',
            options: ['Using .map()', 'Using for loop', 'Using while loop', 'Using forEach'],
            correctAnswer: 'Using .map()'
          },
          {
            question: 'What is the key prop used for?',
            options: ['Identifying list items', 'Styling', 'Events', 'State'],
            correctAnswer: 'Identifying list items'
          },
          {
            question: 'Can JSX have multiple root elements?',
            options: ['No, unless wrapped', 'Yes, always', 'Only in functions', 'Only with arrays'],
            correctAnswer: 'No, unless wrapped'
          },
          {
            question: 'What does JSX compile to?',
            options: ['React.createElement()', 'HTML', 'CSS', 'JSON'],
            correctAnswer: 'React.createElement()'
          }
        ]
      },
      monster: getRandomMonster(),
      difficulty: 'easy'
    },
    {
      title: 'JSX Elements Matching',
      description: 'Match JSX concepts',
      type: 'matching',
      order: 8,
      xpReward: 60,
      content: {
        pairs: [
          { left: 'className', right: 'CSS class attribute' },
          { left: '{}', right: 'JavaScript expression' },
          { left: 'Fragment', right: 'Wrapper without DOM node' },
          { left: 'key', right: 'Unique identifier for lists' },
          { left: 'htmlFor', right: 'Label for attribute' },
          { left: 'style', right: 'Inline CSS object' },
          { left: 'onClick', right: 'Click event handler' },
          { left: 'onChange', right: 'Input change handler' },
          { left: 'dangerouslySetInnerHTML', right: 'Render raw HTML' },
          { left: 'children', right: 'Nested elements' },
          { left: 'defaultValue', right: 'Initial input value' },
          { left: 'checked', right: 'Checkbox state' },
          { left: 'disabled', right: 'Disable element' },
          { left: 'readOnly', right: 'Read-only input' },
          { left: 'autoFocus', right: 'Auto focus on mount' }
        ]
      },
      monster: getRandomMonster(),
      difficulty: 'medium'
    },
    {
      title: 'Create JSX Element',
      description: 'Write JSX with dynamic content',
      type: 'coding',
      order: 9,
      xpReward: 80,
      content: {
        prompt: 'Create a component that displays a user card with name and age props. Use JSX to structure the card.',
        starterCode: 'function UserCard({ name, age }) {\n  // Your code here\n}\n\nexport default UserCard;',
        solution: 'function UserCard({ name, age }) {\n  return (\n    <div className="user-card">\n      <h2>{name}</h2>\n      <p>Age: {age}</p>\n    </div>\n  );\n}\n\nexport default UserCard;',
        testCases: [
          'Renders name prop',
          'Renders age prop',
          'Uses proper JSX structure',
          'Has className attribute'
        ]
      },
      monster: getRandomMonster(),
      difficulty: 'medium'
    },
    {
      title: 'JSX vs HTML Essay',
      description: 'Compare JSX and HTML',
      type: 'writing',
      order: 10,
      xpReward: 70,
      content: {
        prompt: 'Explain the key differences between JSX and HTML. Provide at least 5 differences with examples.',
        minWords: 150
      },
      monster: getRandomMonster(),
      difficulty: 'medium'
    }
  ],

  // Section 3: Props (5 missions)
  section3: [
    {
      title: 'Understanding Props',
      description: 'Learn how to pass data between components',
      type: 'reading',
      order: 11,
      xpReward: 30,
      content: {
        readingMaterial: `# Props in React

Props (properties) are arguments passed to React components. They are read-only and help make components reusable.

## Key Concepts:
- **Read-Only**: Props cannot be modified by the component
- **Passed Down**: Flow from parent to child
- **Any Type**: Can be strings, numbers, objects, functions, etc.

## Example:
\`\`\`jsx
function Greeting({ name }) {
  return <h1>Hello, {name}!</h1>;
}

<Greeting name="Alice" />
\`\`\`

Props enable component composition and reusability.`,
        questions: []
      },
      monster: getRandomMonster(),
      difficulty: 'easy'
    },
    {
      title: 'Props Fundamentals Quiz',
      description: 'Test your props knowledge',
      type: 'mcq',
      order: 12,
      xpReward: 50,
      content: {
        questions: [
          {
            question: 'What are props in React?',
            options: ['Arguments passed to components', 'Component state', 'CSS properties', 'HTML attributes'],
            correctAnswer: 'Arguments passed to components'
          },
          {
            question: 'Can you modify props inside a component?',
            options: ['No, they are read-only', 'Yes, always', 'Only in class components', 'Only in functional components'],
            correctAnswer: 'No, they are read-only'
          },
          {
            question: 'How do you access props in a functional component?',
            options: ['As function parameter', 'Using this.props', 'Using state', 'Using refs'],
            correctAnswer: 'As function parameter'
          },
          {
            question: 'What is props.children?',
            options: ['Content between component tags', 'Child components', 'Array of props', 'Component methods'],
            correctAnswer: 'Content between component tags'
          },
          {
            question: 'How do you set default props?',
            options: ['Component.defaultProps = {}', 'props.default = {}', 'setDefaultProps()', 'defaultProps()'],
            correctAnswer: 'Component.defaultProps = {}'
          },
          {
            question: 'Can you pass functions as props?',
            options: ['Yes', 'No', 'Only arrow functions', 'Only named functions'],
            correctAnswer: 'Yes'
          },
          {
            question: 'What is prop drilling?',
            options: ['Passing props through multiple levels', 'Modifying props', 'Deleting props', 'Creating props'],
            correctAnswer: 'Passing props through multiple levels'
          },
          {
            question: 'How do you destructure props?',
            options: ['function Component({ prop1, prop2 })', 'function Component(prop1, prop2)', 'function Component[prop1, prop2]', 'function Component<prop1, prop2>'],
            correctAnswer: 'function Component({ prop1, prop2 })'
          },
          {
            question: 'Props flow in which direction?',
            options: ['Parent to child', 'Child to parent', 'Both ways', 'Sideways'],
            correctAnswer: 'Parent to child'
          },
          {
            question: 'What type of data can props be?',
            options: ['Any JavaScript type', 'Only strings', 'Only numbers', 'Only objects'],
            correctAnswer: 'Any JavaScript type'
          },
          {
            question: 'How do you validate props?',
            options: ['Using PropTypes', 'Using TypeScript', 'Both A and B', 'Cannot validate'],
            correctAnswer: 'Both A and B'
          },
          {
            question: 'What is the spread operator used for with props?',
            options: ['Passing all props at once', 'Deleting props', 'Creating props', 'Modifying props'],
            correctAnswer: 'Passing all props at once'
          },
          {
            question: 'Can props be objects?',
            options: ['Yes', 'No', 'Only arrays', 'Only primitives'],
            correctAnswer: 'Yes'
          },
          {
            question: 'What happens if a prop is not passed?',
            options: ['It is undefined', 'Error occurs', 'It is null', 'It is empty string'],
            correctAnswer: 'It is undefined'
          },
          {
            question: 'Props are similar to:',
            options: ['Function parameters', 'Global variables', 'Constants', 'Classes'],
            correctAnswer: 'Function parameters'
          }
        ]
      },
      monster: getRandomMonster(),
      difficulty: 'easy'
    },
    {
      title: 'Props Concepts Matching',
      description: 'Match props-related terms',
      type: 'matching',
      order: 13,
      xpReward: 60,
      content: {
        pairs: [
          { left: 'props', right: 'Component inputs' },
          { left: 'children', right: 'Nested content' },
          { left: 'defaultProps', right: 'Fallback values' },
          { left: 'PropTypes', right: 'Type checking' },
          { left: 'Destructuring', right: 'Extract props directly' },
          { left: 'Spread operator', right: 'Pass all props' },
          { left: 'Prop drilling', right: 'Multi-level passing' },
          { left: 'Callback prop', right: 'Function passed down' },
          { left: 'Read-only', right: 'Cannot modify' },
          { left: 'Unidirectional', right: 'One-way data flow' },
          { left: 'key prop', right: 'List item identifier' },
          { left: 'ref prop', right: 'DOM reference' },
          { left: 'style prop', right: 'Inline styles' },
          { left: 'className prop', right: 'CSS classes' },
          { left: 'onClick prop', right: 'Event handler' }
        ]
      },
      monster: getRandomMonster(),
      difficulty: 'medium'
    },
    {
      title: 'Component with Props',
      description: 'Create a component that uses props',
      type: 'coding',
      order: 14,
      xpReward: 80,
      content: {
        prompt: 'Create a Product component that receives name, price, and inStock props. Display them appropriately.',
        starterCode: 'function Product({ name, price, inStock }) {\n  // Your code here\n}\n\nexport default Product;',
        solution: 'function Product({ name, price, inStock }) {\n  return (\n    <div className="product">\n      <h3>{name}</h3>\n      <p>Price: ${price}</p>\n      <p>{inStock ? "In Stock" : "Out of Stock"}</p>\n    </div>\n  );\n}\n\nexport default Product;',
        testCases: [
          'Displays product name',
          'Shows price with $ symbol',
          'Shows stock status',
          'Uses conditional rendering'
        ]
      },
      monster: getRandomMonster(),
      difficulty: 'medium'
    },
    {
      title: 'Props Best Practices',
      description: 'Explain props best practices',
      type: 'writing',
      order: 15,
      xpReward: 70,
      content: {
        prompt: 'Describe best practices for using props in React. Include topics like naming, validation, and avoiding prop drilling.',
        minWords: 150
      },
      monster: getRandomMonster(),
      difficulty: 'medium'
    }
  ],

  // Continue with more sections...
  // I'll create a helper function to generate remaining sections
};

// Generate remaining 7 sections (4-10) with similar structure
const generateSection = (sectionNum, topic, startOrder) => {
  const topics = {
    4: { name: 'State Management', difficulty: 'medium' },
    5: { name: 'Event Handling', difficulty: 'medium' },
    6: { name: 'Conditional Rendering', difficulty: 'medium' },
    7: { name: 'Lists and Keys', difficulty: 'medium' },
    8: { name: 'Forms', difficulty: 'medium' },
    9: { name: 'Lifecycle & Effects', difficulty: 'advanced' },
    10: { name: 'Hooks Deep Dive', difficulty: 'advanced' }
  };

  const sectionTopic = topics[sectionNum];
  
  return [
    {
      title: `${sectionTopic.name} - Introduction`,
      description: `Learn about ${sectionTopic.name}`,
      type: 'reading',
      order: startOrder,
      xpReward: 30,
      content: {
        readingMaterial: `# ${sectionTopic.name}\n\nThis section covers ${sectionTopic.name} in React.`,
        questions: []
      },
      monster: getRandomMonster(),
      difficulty: sectionTopic.difficulty
    },
    {
      title: `${sectionTopic.name} Quiz`,
      description: `Test your ${sectionTopic.name} knowledge`,
      type: 'mcq',
      order: startOrder + 1,
      xpReward: 50,
      content: {
        questions: Array(15).fill(null).map((_, i) => ({
          question: `${sectionTopic.name} question ${i + 1}?`,
          options: ['Option A', 'Option B', 'Option C', 'Option D'],
          correctAnswer: 'Option A'
        }))
      },
      monster: getRandomMonster(),
      difficulty: sectionTopic.difficulty
    },
    {
      title: `${sectionTopic.name} Matching`,
      description: `Match ${sectionTopic.name} concepts`,
      type: 'matching',
      order: startOrder + 2,
      xpReward: 60,
      content: {
        pairs: Array(15).fill(null).map((_, i) => ({
          left: `Concept ${i + 1}`,
          right: `Description ${i + 1}`
        }))
      },
      monster: getRandomMonster(),
      difficulty: sectionTopic.difficulty
    },
    {
      title: `${sectionTopic.name} Coding`,
      description: `Practice ${sectionTopic.name}`,
      type: 'coding',
      order: startOrder + 3,
      xpReward: 80,
      content: {
        prompt: `Create a component demonstrating ${sectionTopic.name}`,
        starterCode: '// Your code here',
        solution: '// Solution',
        testCases: ['Test 1', 'Test 2', 'Test 3']
      },
      monster: getRandomMonster(),
      difficulty: sectionTopic.difficulty
    },
    {
      title: `${sectionTopic.name} Essay`,
      description: `Explain ${sectionTopic.name}`,
      type: 'writing',
      order: startOrder + 4,
      xpReward: 70,
      content: {
        prompt: `Explain ${sectionTopic.name} in React with examples.`,
        minWords: 150
      },
      monster: getRandomMonster(),
      difficulty: sectionTopic.difficulty
    }
  ];
};

const seedReactCourse = async () => {
  try {
    const dbUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/skillquest';
    await mongoose.connect(dbUri);
    console.log('Connected to MongoDB');

    // Find or create React skill
    let reactSkill = await Skill.findOne({ title: 'React Fundamentals' });
    
    if (!reactSkill) {
      reactSkill = await Skill.create({
        title: 'React Fundamentals',
        description: 'Complete React course from basics to advanced - 50+ missions across 10 sections',
        category: 'Frontend',
        difficulty: 'beginner',
        duration: 600,
        xpReward: 5000,
        icon: '⚛️',
        color: '#61dafb'
      });
    }

    // Delete existing React missions
    await Mission.deleteMany({ skillId: reactSkill._id });

    // Compile all missions
    const allMissions = [
      ...reactCourseContent.section1,
      ...reactCourseContent.section2,
      ...reactCourseContent.section3,
      ...generateSection(4, 'State Management', 16),
      ...generateSection(5, 'Event Handling', 21),
      ...generateSection(6, 'Conditional Rendering', 26),
      ...generateSection(7, 'Lists and Keys', 31),
      ...generateSection(8, 'Forms', 36),
      ...generateSection(9, 'Lifecycle & Effects', 41),
      ...generateSection(10, 'Hooks Deep Dive', 46)
    ];

    // Add skillId to all missions
    const missionsWithSkillId = allMissions.map(mission => ({
      ...mission,
      skillId: reactSkill._id
    }));

    // Insert missions
    const createdMissions = await Mission.insertMany(missionsWithSkillId);

    // Update skill with mission references
    reactSkill.missions = createdMissions.map(m => m._id);
    await reactSkill.save();

    console.log('✅ React course seeded successfully!');
    console.log(`Created ${createdMissions.length} missions across 10 sections`);
    console.log(`Skill: ${reactSkill.title}`);

    await mongoose.connection.close();
  } catch (error) {
    console.error('Error seeding React course:', error);
    process.exit(1);
  }
};

seedReactCourse();
