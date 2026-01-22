import Skill from '../../skill-mission/models/Skill.js';

const DICTIONARY_TTL_MS = 10 * 60 * 1000;
let cachedDictionary = null;
let cachedAt = 0;

const SYNONYM_MAP = new Map([
  ['javascript', ['js', 'ecmascript']],
  ['typescript', ['ts']],
  ['node.js', ['nodejs', 'node js', 'node']],
  ['react', ['reactjs', 'react js', 'react.js']],
  ['vue', ['vuejs', 'vue js', 'vue.js']],
  ['angular', ['angularjs', 'angular js', 'angular.js']],
  ['next.js', ['nextjs', 'next js', 'next']],
  ['nuxt.js', ['nuxtjs', 'nuxt js', 'nuxt']],
  ['express', ['expressjs', 'express js', 'express.js']],
  ['nestjs', ['nest', 'nest js', 'nest.js']],
  ['graphql', ['gql']],
  ['rest', ['restful', 'rest api', 'restful api']],
  ['mongodb', ['mongo', 'mongo db', 'mongo-db']],
  ['postgresql', ['postgres', 'postgre', 'psql']],
  ['mysql', ['mariadb', 'maria db']],
  ['redis', ['cache', 'caching']],
  ['docker', ['container', 'containers']],
  ['kubernetes', ['k8s']],
  ['aws', ['amazon web services', 'aws cloud']],
  ['gcp', ['google cloud', 'gcloud']],
  ['azure', ['microsoft azure']],
  ['machine learning', ['ml', 'machine-learning']],
  ['data science', ['data-science']],
  ['nlp', ['natural language processing']],
  ['ai', ['artificial intelligence']],
  ['ui', ['user interface']],
  ['ux', ['user experience']],
  ['full stack', ['fullstack', 'full-stack']],
  ['frontend', ['front end', 'front-end']],
  ['backend', ['back end', 'back-end']],
  ['devops', ['dev ops', 'dev-ops']],
  ['qa', ['quality assurance', 'testing']],
  ['seo', ['search engine optimization']],
  ['c++', ['cpp']],
  ['c#', ['csharp']],
  ['.net', ['dotnet', 'dot net']],
]);

const normalizeText = (value) => {
  // First, strip HTML tags and entities
  const cleaned = value
    .replace(/<[^>]*>/g, ' ')  // Remove HTML tags
    .replace(/&nbsp;/g, ' ')    // Remove &nbsp;
    .replace(/&amp;/g, '&')     // Decode &amp;
    .replace(/&lt;/g, '<')      // Decode &lt;
    .replace(/&gt;/g, '>')      // Decode &gt;
    .replace(/&quot;/g, '"')    // Decode &quot;
    .replace(/&#39;/g, "'");    // Decode &#39;
  
  // Then normalize
  return cleaned
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
};

const escapeRegExp = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const expandTerm = (term) => {
  const expanded = new Set();
  const normalized = normalizeText(term || '');
  if (!normalized) {
    return expanded;
  }

  expanded.add(normalized);

  const baseVariants = [
    normalized.replace(/\./g, ''),
    normalized.replace(/\./g, ' '),
    normalized.replace(/\s+/g, ' ').trim(),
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
    .select('title aliases searchTerms')
    .lean();

  const dictionary = skills.map((skill) => {
    const aliases = Array.isArray(skill.aliases) ? skill.aliases : [];
    const searchTerms = Array.isArray(skill.searchTerms) ? skill.searchTerms : [];
    const terms = [skill.title, ...aliases, ...searchTerms];
    const expandedTerms = terms.flatMap((term) => Array.from(expandTerm(term)));
    const uniqueTerms = Array.from(new Set(expandedTerms));
    const patterns = uniqueTerms.map(
      (term) => new RegExp(`(?:^|\\s)${escapeRegExp(term)}(?:$|\\s)`)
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
    for (const pattern of skill.patterns) {
      if (pattern.test(normalizedText)) {
        matchedSkills.add(skill.id);
        break;
      }
    }
  });

  return Array.from(matchedSkills);
};

export const normalizeForMatch = normalizeText;
