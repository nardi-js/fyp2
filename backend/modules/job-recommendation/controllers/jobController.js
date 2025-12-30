import * as jobService from '../services/jobService.js';
import { asyncHandler } from '../../../utils/asyncHandler.js';
import { successResponse, errorResponse } from '../../../utils/responseHelper.js';

/**
 * Job Controller
 * Handles HTTP requests for job search and recommendations
 * 
 * @module jobController
 */

/**
 * Get jobs with skill matching
 * @route GET /api/jobs
 * @access Private
 */
export const getJobs = asyncHandler(async (req, res) => {
  const { page, results_per_page, query, location } = req.query;

  const result = await jobService.getJobsWithMatching(req.userId, {
    page: parseInt(page) || 1,
    resultsPerPage: parseInt(results_per_page) || 20,
    query,
    location
  });

  return successResponse(res, result, 'Jobs fetched successfully');
});

/**
 * Get personalized job recommendations
 * @route GET /api/jobs/recommendations
 * @access Private
 */
export const getJobRecommendations = asyncHandler(async (req, res) => {
  const limit = parseInt(req.query.limit) || 10;
  
  const recommendations = await jobService.getRecommendations(req.userId, limit);

  return successResponse(res, { 
    recommendations,
    count: recommendations.length 
  }, 'Recommendations generated successfully');
});

/**
 * Search jobs with query
 * @route GET /api/jobs/search
 * @access Private
 */
export const searchJobs = asyncHandler(async (req, res) => {
  const { q, location, page, limit } = req.query;

  if (!q) {
    return errorResponse(res, 'Search query is required', 400);
  }

  const result = await jobService.getJobsWithMatching(req.userId, {
    query: q,
    location: location || 'us',
    page: parseInt(page) || 1,
    resultsPerPage: parseInt(limit) || 20
  });

  return successResponse(res, result, 'Search completed successfully');
});

/**
 * Generate learning roadmap for a job
 * @route POST /api/jobs/:id/roadmap
 * @access Private
 */
export const generateJobRoadmap = asyncHandler(async (req, res) => {
  const { missingSkills } = req.body;

  if (!missingSkills || !Array.isArray(missingSkills)) {
    return errorResponse(res, 'Missing skills array is required', 400);
  }

  const roadmap = await jobService.generateRoadmap(missingSkills);

  return successResponse(res, { 
    roadmap,
    count: roadmap.length 
  }, 'Learning roadmap generated successfully');
});
