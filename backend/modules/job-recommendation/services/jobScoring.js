import { normalizeForMatch } from './skillExtraction.js';

export const computeLocationMatch = (jobLocation, userLocation) => {
  const normalizedJob = normalizeForMatch(jobLocation || '');
  const normalizedUser = normalizeForMatch(userLocation || '');

  if (!normalizedUser) {
    return 0.5;
  }

  if (normalizedJob.includes(normalizedUser)) {
    return 1;
  }

  if (normalizedJob.includes('remote') || normalizedJob.includes('anywhere')) {
    return 0.5;
  }

  return 0.1;
};

export const computeKeywordBoost = (jobText, keywords = []) => {
  if (!keywords.length) return 0;

  const normalizedJob = normalizeForMatch(jobText || '');
  const normalizedKeywords = keywords
    .map((keyword) => normalizeForMatch(keyword || ''))
    .filter(Boolean);

  if (!normalizedKeywords.length) return 0;

  const matches = normalizedKeywords.filter((keyword) =>
    normalizedJob.includes(keyword)
  );

  return matches.length / normalizedKeywords.length;
};

export const scoreJob = ({
  userSkillIds = [],
  jobSkillIds = [],
  jobLocation,
  userLocation,
  keywordBoost,
}) => {
  const jobSkillCount = Math.max(jobSkillIds.length, 1);
  const userSkillSet = new Set(userSkillIds);
  const matchedSkills = jobSkillIds.filter((skillId) =>
    userSkillSet.has(skillId)
  );

  const skillMatch = matchedSkills.length / jobSkillCount;
  const locationMatch = computeLocationMatch(jobLocation, userLocation);
  const score = 0.7 * skillMatch + 0.2 * locationMatch + 0.1 * keywordBoost;

  return {
    score,
    matchedSkills,
    skillMatch,
    locationMatch,
  };
};

export const rankJobs = (jobs = []) => {
  return [...jobs].sort((a, b) => {
    if (b.score !== a.score) {
      return b.score - a.score;
    }

    if (b.matchedSkills.length !== a.matchedSkills.length) {
      return b.matchedSkills.length - a.matchedSkills.length;
    }

    return (b.postedAt || 0) - (a.postedAt || 0);
  });
};
