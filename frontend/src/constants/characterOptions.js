/**
 * Character Customization Options
 * Available options for character creation
 */

export const CHARACTER_BODIES = [
  {
    id: "warrior",
    name: "Warrior",
    description: "Strong and brave fighter",
    icon: "⚔️",
  },
  { id: "mage", name: "Mage", description: "Wise spellcaster", icon: "🔮" },
  {
    id: "archer",
    name: "Archer",
    description: "Swift and precise",
    icon: "🏹",
  },
  { id: "knight", name: "Knight", description: "Noble defender", icon: "🛡️" },
];

export const HAIR_STYLES = [
  { id: "short", name: "Short", emoji: "👨" },
  { id: "long", name: "Long", emoji: "👨‍🦰" },
  { id: "ponytail", name: "Ponytail", emoji: "👱‍♀️" },
  { id: "curly", name: "Curly", emoji: "👨‍🦱" },
  { id: "bald", name: "Bald", emoji: "👨‍🦲" },
];

export const SKIN_COLORS = [
  { id: "light", name: "Light", color: "#F5D0A9" },
  { id: "fair", name: "Fair", color: "#E8B896" },
  { id: "medium", name: "Medium", color: "#C68642" },
  { id: "tan", name: "Tan", color: "#A67C52" },
  { id: "dark", name: "Dark", color: "#8D5524" },
  { id: "deep", name: "Deep", color: "#5C3317" },
];

export const CLOTHES_STYLES = [
  {
    id: "basic",
    name: "Basic Outfit",
    description: "Simple and comfortable",
    emoji: "👕",
  },
  {
    id: "armor",
    name: "Battle Armor",
    description: "Heavy protective gear",
    emoji: "🦺",
  },
  {
    id: "robe",
    name: "Mystic Robe",
    description: "Magical garments",
    emoji: "👘",
  },
  {
    id: "casual",
    name: "Casual Wear",
    description: "Everyday clothes",
    emoji: "👔",
  },
];

export const SKILL_QUESTIONS = [
  {
    id: 1,
    question: "Which areas would you like to grow in?",
    options: [
      {
        value: "Communication",
        label: "Communication - Speak, write, and present better",
        skills: ["Communication Fundamentals", "Public Speaking", "Business Writing"],
      },
      {
        value: "Leadership",
        label: "Leadership - Lead teams and drive results",
        skills: ["Leadership Basics", "Team Management", "Decision Making"],
      },
      {
        value: "Business",
        label: "Business - Build and run an organization",
        skills: ["Entrepreneurship Basics", "Market Research", "Sales Fundamentals"],
      },
      {
        value: "Creative",
        label: "Creative - Design, media, and storytelling",
        skills: ["Graphic Design Basics", "Creative Writing", "Storytelling"],
      },
      {
        value: "Health",
        label: "Health & Wellness - Improve lifestyle and habits",
        skills: ["Health & Nutrition", "Fitness Fundamentals", "Stress Management"],
      },
    ],
  },
  {
    id: 2,
    question: "What kind of work do you enjoy most?",
    options: [
      {
        value: "Strategy",
        label: "Planning and strategy",
        skills: ["Strategic Thinking", "Project Management", "Product Strategy"],
      },
      {
        value: "People",
        label: "Working with people and teams",
        skills: ["Emotional Intelligence", "Conflict Resolution", "Customer Service"],
      },
      {
        value: "Creative",
        label: "Creating content or visuals",
        skills: ["Content Marketing", "Photography Basics", "Presentation Design"],
      },
      {
        value: "Data",
        label: "Analyzing data and insights",
        skills: ["Data Literacy", "Excel Fundamentals", "Data Visualization"],
      },
      {
        value: "HandsOn",
        label: "Hands-on practical tasks",
        skills: ["Event Planning", "Operations Management", "Quality Management"],
      },
    ],
  },
  {
    id: 3,
    question: "Which topics are you curious about right now?",
    options: [
      {
        value: "Finance",
        label: "Personal finance and money",
        skills: ["Financial Literacy", "Budgeting Basics", "Personal Investing"],
      },
      {
        value: "Marketing",
        label: "Marketing and branding",
        skills: ["Digital Marketing", "Branding Basics", "Social Media Strategy"],
      },
      {
        value: "Technology",
        label: "Technology and digital tools",
        skills: ["Digital Literacy", "Cybersecurity Awareness", "Programming Fundamentals"],
      },
      {
        value: "Science",
        label: "Science and research",
        skills: ["Research Methods", "Scientific Writing", "Environmental Science"],
      },
      {
        value: "Education",
        label: "Teaching and learning",
        skills: ["Teaching Fundamentals", "Learning Design", "Curriculum Planning"],
      },
    ],
  },
  {
    id: 4,
    question: "Which skills would help you in daily life?",
    options: [
      {
        value: "Productivity",
        label: "Productivity and organization",
        skills: ["Time Management", "Critical Thinking", "Problem Solving"],
      },
      {
        value: "Career",
        label: "Career development",
        skills: ["Career Planning", "Networking Skills", "Presentation Design"],
      },
      {
        value: "Language",
        label: "Languages and communication",
        skills: ["English Communication", "Bahasa Indonesia Communication", "Language Learning Strategies"],
      },
      {
        value: "Wellness",
        label: "Health and wellness",
        skills: ["Mindfulness Basics", "Stress Management", "Health & Nutrition"],
      },
      {
        value: "Home",
        label: "Home and lifestyle",
        skills: ["Culinary Basics", "Parenting Skills", "First Aid Basics"],
      },
    ],
  },
  {
    id: 5,
    question: "How much time can you dedicate per week?",
    options: [
      { value: "1-3", label: "1-3 hours (Casual)", rating: 1 },
      { value: "4-7", label: "4-7 hours (Standard)", rating: 2 },
      { value: "8-14", label: "8-14 hours (Serious)", rating: 3 },
      { value: "15+", label: "15+ hours (Intensive)", rating: 4 },
    ],
  },
  {
    id: 6,
    question: "What is your current experience level?",
    options: [
      {
        value: "beginner",
        label: "Beginner - Just starting or no experience",
        rating: 1,
      },
      {
        value: "intermediate",
        label: "Intermediate - Comfortable with basics",
        rating: 3,
      },
      {
        value: "advanced",
        label: "Advanced - Experienced and confident",
        rating: 5,
      },
    ],
  },
];
