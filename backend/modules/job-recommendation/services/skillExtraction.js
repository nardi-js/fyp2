import Skill from "../../skill-mission/models/Skill.js";

const DICTIONARY_TTL_MS = 10 * 60 * 1000;
let cachedDictionary = null;
let cachedAt = 0;

const KEYWORD_STOPWORDS = new Set([
  "the",
  "and",
  "for",
  "with",
  "that",
  "this",
  "from",
  "into",
  "your",
  "you",
  "will",
  "are",
  "our",
  "their",
  "them",
  "they",
  "have",
  "has",
  "had",
  "not",
  "but",
  "can",
  "use",
  "using",
  "used",
  "learn",
  "learning",
  "build",
  "builds",
  "based",
  "core",
  "strong",
  "clear",
  "guided",
  "practice",
  "practical",
  "challenges",
  "challenge",
  "projects",
  "project",
  "skills",
  "skill",
  "fundamentals",
  "essentials",
  "basics",
  "advanced",
  "intermediate",
  "beginner",
  "introduction",
  "intro",
  "overview",
  "complete",
]);

// Terms that are too generic to be used as standalone skill matches.
const GENERIC_MATCH_TERMS = new Set([
  "project",
  "projects",
  "management",
  "manager",
  "development",
  "developer",
  "engineering",
  "engineer",
  "strategy",
  "strategic",
  "system",
  "systems",
  "analysis",
  "analyst",
  "product",
  "business",
  "technology",
  "tech",
  "skills",
  "skill",
  "basics",
  "fundamentals",
  "advanced",
  "intermediate",
  "beginner",
  "bootcamp",
]);

const SYNONYM_MAP = new Map([
  ["javascript", ["js", "ecmascript"]],
  ["typescript", ["ts"]],
  ["node.js", ["nodejs", "node js", "node"]],
  ["react", ["reactjs", "react js", "react.js"]],
  ["vue", ["vuejs", "vue js", "vue.js"]],
  ["angular", ["angularjs", "angular js", "angular.js"]],
  ["next.js", ["nextjs", "next js", "next"]],
  ["nuxt.js", ["nuxtjs", "nuxt js", "nuxt"]],
  ["express", ["expressjs", "express js", "express.js"]],
  ["nestjs", ["nest", "nest js", "nest.js"]],
  ["graphql", ["gql"]],
  ["rest", ["restful", "rest api", "restful api"]],
  ["mongodb", ["mongo", "mongo db", "mongo-db"]],
  ["postgresql", ["postgres", "postgre", "psql"]],
  ["mysql", ["mariadb", "maria db"]],
  ["redis", ["cache", "caching"]],
  ["docker", ["container", "containers"]],
  ["kubernetes", ["k8s"]],
  ["aws", ["amazon web services", "aws cloud"]],
  ["gcp", ["google cloud", "gcloud"]],
  ["azure", ["microsoft azure"]],
  ["machine learning", ["ml", "machine-learning"]],
  ["data science", ["data-science"]],
  ["nlp", ["natural language processing"]],
  ["ai", ["artificial intelligence"]],
  ["ui", ["user interface"]],
  ["ux", ["user experience"]],
  ["full stack", ["fullstack", "full-stack"]],
  ["frontend", ["front end", "front-end"]],
  ["backend", ["back end", "back-end"]],
  ["devops", ["dev ops", "dev-ops"]],
  ["qa", ["quality assurance", "testing"]],
  ["seo", ["search engine optimization"]],
  ["c++", ["cpp"]],
  ["c#", ["csharp"]],
  [".net", ["dotnet", "dot net"]],
]);

const normalizeText = (value) => {
  // First, strip HTML tags and entities
  const cleaned = value
    .replace(/<[^>]*>/g, " ") // Remove HTML tags
    .replace(/&nbsp;/g, " ") // Remove &nbsp;
    .replace(/&amp;/g, "&") // Decode &amp;
    .replace(/&lt;/g, "<") // Decode &lt;
    .replace(/&gt;/g, ">") // Decode &gt;
    .replace(/&quot;/g, '"') // Decode &quot;
    .replace(/&#39;/g, "'"); // Decode &#39;

  // Then normalize
  return cleaned
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
};

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const isGenericStandaloneTerm = (term) => {
  const normalized = normalizeText(term || "");
  if (!normalized) return true;
  // Only filter single-word generic terms; keep multi-word phrases.
  if (normalized.includes(" ")) return false;
  return GENERIC_MATCH_TERMS.has(normalized);
};

const deriveKeywordsFromText = (text, { limit = 8 } = {}) => {
  const normalized = normalizeText(text || "");
  if (!normalized) return [];

  const tokens = normalized.split(/\s+/).filter(Boolean);
  const counts = new Map();

  tokens.forEach((token) => {
    if (token.length <= 3) return;
    if (KEYWORD_STOPWORDS.has(token)) return;
    if (/^[0-9]+$/.test(token)) return;
    counts.set(token, (counts.get(token) || 0) + 1);
  });

  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([token]) => token);
};

const expandTerm = (term) => {
  const expanded = new Set();
  const normalized = normalizeText(term || "");
  if (!normalized) {
    return expanded;
  }

  expanded.add(normalized);

  const baseVariants = [
    normalized.replace(/\./g, ""),
    normalized.replace(/\./g, " "),
    normalized.replace(/\s+/g, " ").trim(),
  ];
  baseVariants.forEach((variant) => {
    if (variant) expanded.add(variant);
  });

  const synonyms = SYNONYM_MAP.get(normalized) || [];
  synonyms.forEach((synonym) => {
    const normalizedSynonym = normalizeText(synonym);
    if (normalizedSynonym) {
      expanded.add(normalizedSynonym);
    }
  });

  return expanded;
};

export const loadSkillDictionary = async () => {
  const now = Date.now();
  if (cachedDictionary && now - cachedAt < DICTIONARY_TTL_MS) {
    return cachedDictionary;
  }

  const skills = await Skill.find({ isActive: true })
    .select("title aliases tags keywords searchTerms description category")
    .lean();

  const dictionary = skills.map((skill) => {
    const aliases = Array.isArray(skill.aliases) ? skill.aliases : [];
    const tags = Array.isArray(skill.tags) ? skill.tags : [];
    const keywords = Array.isArray(skill.keywords) ? skill.keywords : [];
    const searchTerms =
      Array.isArray(skill.searchTerms) ? skill.searchTerms : [];
    const derivedFromDescription = deriveKeywordsFromText(skill.description, {
      limit: 10,
    });
    const derivedFromCategory = deriveKeywordsFromText(skill.category, {
      limit: 3,
    });

    const terms = [
      skill.title,
      skill.category,
      ...aliases,
      ...tags,
      ...keywords,
      ...searchTerms,
      ...derivedFromDescription,
      ...derivedFromCategory,
    ];

    // Remove overly generic single-word terms like "project" or "management".
    const filteredTerms = terms.filter(
      (term) => !isGenericStandaloneTerm(term),
    );

    const expandedTerms = filteredTerms.flatMap((term) =>
      Array.from(expandTerm(term)),
    );
    const uniqueTerms = Array.from(new Set(expandedTerms)).filter(
      (term) => !isGenericStandaloneTerm(term),
    );

    const patterns = uniqueTerms.map(
      (term) => new RegExp(`(?:^|\\s)${escapeRegExp(term)}(?:$|\\s)`),
    );

    return {
      id: skill._id.toString(),
      title: skill.title,
      patterns,
    };
  });

  cachedDictionary = dictionary;
  cachedAt = now;
  return dictionary;
};

export const extractJobSkills = (jobText, skillDictionary) => {
  const normalizedText = ` ${normalizeText(jobText)} `;
  const matchedSkills = new Set();

  skillDictionary.forEach((skill) => {
    const skillTitle = normalizeText(skill.title);
    const wordCount = skillTitle.split(/\s+/).length;

    // For multi-word skills (2+ words), require stricter matching
    if (wordCount >= 2) {
      // Must match at least 2 consecutive words from the skill title
      const words = skillTitle.split(/\s+/);
      let hasValidMatch = false;

      // Check if at least 2 consecutive words appear in job text
      for (let i = 0; i < words.length - 1; i++) {
        const twoWordPhrase = `${words[i]} ${words[i + 1]}`;
        const phrasePattern = new RegExp(
          `(?:^|\\s)${escapeRegExp(twoWordPhrase)}(?:$|\\s)`,
        );
        if (phrasePattern.test(normalizedText)) {
          hasValidMatch = true;
          break;
        }
      }

      if (hasValidMatch) {
        matchedSkills.add(skill.id);
      }
    } else {
      // Single-word skills: use existing pattern matching
      for (const pattern of skill.patterns) {
        if (pattern.test(normalizedText)) {
          matchedSkills.add(skill.id);
          break;
        }
      }
    }
  });

  return Array.from(matchedSkills);
};

export const normalizeForMatch = normalizeText;
