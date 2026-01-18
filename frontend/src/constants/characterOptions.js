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
    question: "What interests you most in technology?",
    options: [
      {
        value: "Web Development",
        label: "Web Development - Creating websites and web applications",
        skills: ["HTML", "CSS", "JavaScript", "React"],
      },
      {
        value: "Mobile Development",
        label: "Mobile Development - Building mobile applications",
        skills: ["Kotlin", "Swift", "React Native", "Flutter"],
      },
      {
        value: "Data Science",
        label: "Data Science - Data analysis and machine learning",
        skills: ["Python", "R", "SQL", "Machine Learning"],
      },
      {
        value: "Game Development",
        label: "Game Development - Creating games",
        skills: ["Unity", "Unreal Engine", "C#", "C++"],
      },
      {
        value: "Cloud Computing",
        label: "Cloud Computing - Infrastructure and deployment",
        skills: ["AWS", "Azure", "Docker", "Kubernetes"],
      },
    ],
  },
  {
    id: 2,
    question: "Which programming language have you learned or want to learn?",
    options: [
      {
        value: "JavaScript",
        label: "JavaScript",
        skills: ["JavaScript", "Node.js", "React"],
      },
      {
        value: "Python",
        label: "Python",
        skills: ["Python", "Django", "Flask"],
      },
      { value: "Java", label: "Java", skills: ["Java", "Spring Boot"] },
      { value: "C++", label: "C++", skills: ["C++", "C"] },
      { value: "Go", label: "Go", skills: ["Go"] },
      {
        value: "None",
        label: "I haven't learned programming yet",
        skills: ["HTML", "CSS", "JavaScript"],
      },
    ],
  },
  {
    id: 3,
    question: "What is your goal for learning new skills?",
    options: [
      {
        value: "Career",
        label: "Advance my career and get a better job",
        skills: [],
      },
      { value: "Hobby", label: "Personal hobby and interest", skills: [] },
      { value: "Project", label: "Build personal projects", skills: [] },
      { value: "Startup", label: "Start a startup or business", skills: [] },
    ],
  },
  {
    id: 4,
    question: "How much time can you dedicate per week?",
    options: [
      { value: "1-3", label: "1-3 hours (Casual)", rating: 1 },
      { value: "4-7", label: "4-7 hours (Standard)", rating: 2 },
      { value: "8-14", label: "8-14 hours (Serious)", rating: 3 },
      { value: "15+", label: "15+ hours (Intensive)", rating: 4 },
    ],
  },
  {
    id: 5,
    question: "What is your current programming experience level?",
    options: [
      {
        value: "beginner",
        label: "Beginner - Just starting or no experience",
        rating: 1,
      },
      {
        value: "intermediate",
        label: "Intermediate - Can build simple projects",
        rating: 3,
      },
      {
        value: "advanced",
        label: "Advanced - Experienced with multiple technologies",
        rating: 5,
      },
    ],
  },
];
