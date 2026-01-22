import api from '../../lib/api';

/**
 * Job Service
 * Handles all job-related API calls
 */

export const jobService = {
  _recommendationsCache: new Map(),
  _buildRecommendationsKey: ({ page, limit }) =>
    `${page || 1}:${limit || 0}`,

  peekRecommendations: ({ page = 1, limit } = {}) => {
    const key = jobService._buildRecommendationsKey({ page, limit });
    return jobService._recommendationsCache.get(key) || null;
  },

  // Get job recommendations based on user skills
  getRecommendations: async ({ force = true, limit, page } = {}) => {
    const key = jobService._buildRecommendationsKey({ page, limit });
    if (!force && jobService._recommendationsCache.has(key)) {
      return jobService._recommendationsCache.get(key);
    }

    const response = await api.get('/jobs/recommendations', {
      params: { force, limit, page }
    });
    const payload = response.data.data;
    jobService._recommendationsCache.set(key, payload);
    return payload;
  },

  // Search jobs by keyword
  searchJobs: async (keyword, filters = {}) => {
    const response = await api.get('/jobs/search', {
      params: { keyword, ...filters },
    });
    return response.data.data;
  },

  // Get jobs by category
  getJobsByCategory: async (category) => {
    const response = await api.get(`/jobs/category/${category}`);
    return response.data.data;
  },

  // Save job (bookmark)
  saveJob: async (jobId) => {
    const response = await api.post(`/jobs/${jobId}/save`);
    return response.data.data;
  },

  // Unsave job (remove bookmark)
  unsaveJob: async (jobId) => {
    const response = await api.delete(`/jobs/${jobId}/save`);
    return response.data.data;
  },

  // Get saved jobs
  getSavedJobs: async () => {
    const response = await api.get('/jobs/saved');
    return response.data.data;
  },

  // Track job application
  trackApplication: async (jobId, status) => {
    const response = await api.post(`/jobs/${jobId}/apply`, { status });
    return response.data.data;
  },
};
