import User from '../../user-personalization/models/User.js';
import Skill from '../../skill-mission/models/Skill.js';
import { config } from '../../../config/environment.js';
import { NotFoundError } from '../../../utils/asyncHandler.js';

/**
 * Job Service
 * Handles job search and recommendations with skill matching
 * 
 * @module jobService
 */

/**
 * Calculate skill match between user skills and job content
 * @param {Array<string>} userSkills - User's skills
 * @param {Object} job - Job object with title, description, etc
 * @returns {Object} Match result with percentage and matched skills
 */
export function calculateSkillMatch(userSkills, job) {
  if (!userSkills || userSkills.length === 0) {
    return { 
      percentage: 0, 
      matchedSkills: [], 
      totalUserSkills: 0, 
      matchedCount: 0 
    };
  }

  // Combine job text fields for searching
  const jobText = [
    job.title || '',
    job.description || '',
    job.category?.label || job.category || '',
    job.company?.display_name || job.company || ''
  ].join(' ').toLowerCase();

  // Find matched skills
  const matchedSkills = userSkills.filter(skill => 
    jobText.includes(skill.toLowerCase())
  );

  const percentage = Math.round((matchedSkills.length / userSkills.length) * 100);
  
  return {
    percentage,
    matchedSkills,
    totalUserSkills: userSkills.length,
    matchedCount: matchedSkills.length
  };
}

/**
 * Get user's all skills (active and completed)
 * @param {string} userId - User ID
 * @returns {Promise<Array<string>>} Array of skill titles
 */
export async function getUserSkills(userId) {
  const user = await User.findById(userId)
    .populate('completedSkills.skillId', 'title')
    .populate('activeSkills', 'title')
    .lean();

  if (!user) {
    throw new NotFoundError('User not found');
  }

  // Combine all skills and remove duplicates
  const skills = new Set([
    ...(user.completedSkills?.map(cs => cs.skillId?.title) || []),
    ...(user.activeSkills?.map(s => s.title) || [])
  ]);

  return Array.from(skills).filter(Boolean);
}

/**
 * Fetch jobs from Adzuna API
 * @param {Object} params - Search parameters (query, location, page, etc)
 * @returns {Promise<Object>} Jobs data from API
 */
export async function fetchJobsFromAdzuna(params = {}) {
  const {
    query = 'software developer',
    location = 'us',
    page = 1,
    resultsPerPage = 20
  } = params;

  const appId = config.adzunaAppId;
  const appKey = config.adzunaAppKey;

  if (!appId || !appKey) {
    console.warn('⚠️  Adzuna API credentials not configured');
    return { results: [], count: 0 };
  }

  try {
    const url = `https://api.adzuna.com/v1/api/jobs/${location}/search/${page}`;
    const searchParams = new URLSearchParams({
      app_id: appId,
      app_key: appKey,
      results_per_page: resultsPerPage,
      what: query,
      'content-type': 'application/json'
    });

    const response = await fetch(`${url}?${searchParams}`);
    
    if (!response.ok) {
      throw new Error(`Adzuna API error: ${response.statusText}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching from Adzuna:', error.message);
    return { results: [], count: 0 };
  }
}

/**
 * Get jobs with skill matching for user
 * @param {string} userId - User ID
 * @param {Object} options - Search options
 * @returns {Promise<Object>} Jobs with match scores
 */
export async function getJobsWithMatching(userId, options = {}) {
  const {
    page = 1,
    resultsPerPage = 20,
    query = '',
    location = 'us'
  } = options;

  // Get user skills in parallel with jobs
  const [userSkills, jobsData] = await Promise.all([
    getUserSkills(userId),
    fetchJobsFromAdzuna({ query, location, page, resultsPerPage })
  ]);

  // Add skill matching to each job
  const jobsWithMatching = (jobsData.results || []).map(job => {
    const matchData = calculateSkillMatch(userSkills, job);
    
    return {
      id: job.id,
      title: job.title,
      company: job.company?.display_name || 'Company Name',
      location: job.location?.display_name || location,
      description: job.description || '',
      category: job.category?.label || job.category?.tag || 'Technology',
      salary_min: job.salary_min,
      salary_max: job.salary_max,
      contract_time: job.contract_time,
      created: job.created,
      redirect_url: job.redirect_url,
      ...matchData
    };
  });

  // Sort by match percentage (highest first)
  jobsWithMatching.sort((a, b) => b.percentage - a.percentage);

  return {
    jobs: jobsWithMatching,
    total: jobsData.count || 0,
    page,
    resultsPerPage,
    userSkills
  };
}

/**
 * Get personalized job recommendations
 * @param {string} userId - User ID
 * @param {number} limit - Number of recommendations
 * @returns {Promise<Array>} Recommended jobs
 */
export async function getRecommendations(userId, limit = 10) {
  const userSkills = await getUserSkills(userId);
  
  if (userSkills.length === 0) {
    return [];
  }

  // Use top 3 skills for recommendation query
  const topSkills = userSkills.slice(0, 3).join(' ');
  
  const jobsData = await fetchJobsFromAdzuna({
    query: topSkills,
    resultsPerPage: limit * 2 // Get more to filter
  });

  // Add matching and filter high matches
  const recommendations = (jobsData.results || [])
    .map(job => ({
      id: job.id,
      title: job.title,
      company: job.company?.display_name || 'Company Name',
      location: job.location?.display_name || 'Remote',
      description: job.description || '',
      category: job.category?.label || 'Technology',
      ...calculateSkillMatch(userSkills, job)
    }))
    .filter(job => job.percentage > 0) // Only jobs with skill match
    .sort((a, b) => b.percentage - a.percentage)
    .slice(0, limit);

  return recommendations;
}

/**
 * Generate learning roadmap for job
 * @param {Array<string>} missingSkills - Skills user doesn't have
 * @returns {Promise<Array>} Learning roadmap
 */
export async function generateRoadmap(missingSkills) {
  if (!missingSkills || missingSkills.length === 0) {
    return [];
  }

  // Find skills matching the missing skills
  const skills = await Skill.find({
    $or: missingSkills.map(skill => ({
      title: { $regex: skill, $options: 'i' }
    })),
    isActive: true
  })
    .populate('missions', 'title type difficulty')
    .lean();

  // Create roadmap
  const roadmap = skills.map(skill => ({
    skillId: skill._id,
    skill: skill.title,
    description: skill.description,
    duration: skill.duration,
    xpReward: skill.xpReward,
    missionsCount: skill.missions?.length || 0,
    difficulty: skill.difficulty,
    category: skill.category
  }));

  // Sort by difficulty (beginner first)
  const difficultyOrder = { beginner: 1, intermediate: 2, advanced: 3 };
  roadmap.sort((a, b) => 
    (difficultyOrder[a.difficulty] || 2) - (difficultyOrder[b.difficulty] || 2)
  );

  return roadmap;
}
