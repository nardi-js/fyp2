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
    question: "Apa yang paling kamu minati dalam teknologi?",
    options: [
      {
        value: "Web Development",
        label: "Web Development - Membuat website dan aplikasi web",
        skills: ["HTML", "CSS", "JavaScript", "React"],
      },
      {
        value: "Mobile Development",
        label: "Mobile Development - Membuat aplikasi mobile",
        skills: ["Kotlin", "Swift", "React Native", "Flutter"],
      },
      {
        value: "Data Science",
        label: "Data Science - Analisis data dan machine learning",
        skills: ["Python", "R", "SQL", "Machine Learning"],
      },
      {
        value: "Game Development",
        label: "Game Development - Membuat game",
        skills: ["Unity", "Unreal Engine", "C#", "C++"],
      },
      {
        value: "Cloud Computing",
        label: "Cloud Computing - Infrastruktur dan deployment",
        skills: ["AWS", "Azure", "Docker", "Kubernetes"],
      },
    ],
  },
  {
    id: 2,
    question: "Bahasa pemrograman apa yang pernah atau ingin kamu pelajari?",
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
        value: "Belum ada",
        label: "Belum pernah belajar programming",
        skills: ["HTML", "CSS", "JavaScript"],
      },
    ],
  },
  {
    id: 3,
    question: "Apa tujuan kamu belajar skill baru?",
    options: [
      {
        value: "Career",
        label: "Meningkatkan karir dan mendapat pekerjaan lebih baik",
        skills: [],
      },
      { value: "Hobby", label: "Hobi dan minat pribadi", skills: [] },
      { value: "Project", label: "Membuat project pribadi", skills: [] },
      { value: "Startup", label: "Memulai startup atau bisnis", skills: [] },
    ],
  },
  {
    id: 4,
    question: "Berapa banyak waktu yang bisa kamu dedikasikan per minggu?",
    options: [
      { value: "1-3", label: "1-3 jam (Santai)", rating: 1 },
      { value: "4-7", label: "4-7 jam (Standar)", rating: 2 },
      { value: "8-14", label: "8-14 jam (Serius)", rating: 3 },
      { value: "15+", label: "15+ jam (Intensif)", rating: 4 },
    ],
  },
  {
    id: 5,
    question: "Pengalaman programming kamu saat ini?",
    options: [
      {
        value: "beginner",
        label: "Pemula - Baru mulai atau belum ada pengalaman",
        rating: 1,
      },
      {
        value: "intermediate",
        label: "Menengah - Sudah bisa membuat project sederhana",
        rating: 3,
      },
      {
        value: "advanced",
        label: "Mahir - Berpengalaman dengan multiple technologies",
        rating: 5,
      },
    ],
  },
];
