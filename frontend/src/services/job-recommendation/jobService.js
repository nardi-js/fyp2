import api from '../../lib/api';

/**
 * Job Service
 * Handles all job-related API calls
 */

export const jobService = {
  // Get job recommendations based on user skills
  getRecommendations: async (force = true) => {
    const response = await api.get('/jobs/recommendations', {
      params: { force }
    });
    return response.data.data;
  },

  // Get job by ID
  getJobById: async (jobId) => {
    const response = await api.get(`/jobs/${jobId}`);
    return response.data.data;
  },

  // Generate learning roadmap for a job
  generateRoadmap: async (jobId) => {
    const response = await api.get(`/jobs/${jobId}/roadmap`);
    return response.data.data;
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
