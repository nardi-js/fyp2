import Skill from '../../skill-mission/models/Skill.js';

const DICTIONARY_TTL_MS = 10 * 60 * 1000;
let cachedDictionary = null;
let cachedAt = 0;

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

export const loadSkillDictionary = async () => {
  const now = Date.now();
  if (cachedDictionary && now - cachedAt < DICTIONARY_TTL_MS) {
    return cachedDictionary;
  }

  const skills = await Skill.find({ isActive: true })
    .select('title aliases')
    .lean();

  const dictionary = skills.map((skill) => {
    const aliases = Array.isArray(skill.aliases) ? skill.aliases : [];
    const terms = [skill.title, ...aliases]
      .map((term) => normalizeText(term || ''))
      .filter(Boolean);
    const uniqueTerms = Array.from(new Set(terms));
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
