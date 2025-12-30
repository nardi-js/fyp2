import api from '../../lib/api';

/**
 * Dashboard Service
 * Handles dashboard and analytics API calls
 */

export const dashboardService = {
  // Get user dashboard data
  getDashboard: async () => {
    const response = await api.get('/user/dashboard');
    return response.data.data;
  },

  // Get user statistics
  getUserStatistics: async () => {
    const response = await api.get('/user/statistics');
    return response.data.data;
  },

  // Get recent activity
  getRecentActivity: async (limit = 10) => {
    const response = await api.get('/user/activity', {
      params: { limit },
    });
    return response.data.data;
  },
};
