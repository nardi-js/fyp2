import api from "../../lib/api";

/**
 * Leaderboard Service
 * Handles leaderboard-related API calls
 */

/**
 * Get global leaderboard rankings
 * @param {Object} params - Query parameters
 * @param {string} params.sortBy - Sort criteria (totalXP, level, streak, completedMissionsCount)
 * @param {number} params.limit - Number of users to return
 * @param {number} params.page - Page number for pagination
 * @returns {Promise<Object>} Leaderboard data
 */
export const getGlobalLeaderboard = async ({
  sortBy = "totalXP",
  limit = 100,
  page = 1,
} = {}) => {
  const response = await api.get("/leaderboard", {
    params: { sortBy, limit, page },
  });
  return response.data;
};

/**
 * Get current user's rank
 * @param {string} sortBy - Sort criteria
 * @returns {Promise<Object>} User rank data
 */
export const getMyRank = async (sortBy = "totalXP") => {
  const response = await api.get("/leaderboard/my-rank", {
    params: { sortBy },
  });
  return response.data;
};

/**
 * Get leaderboard statistics
 * @returns {Promise<Object>} Leaderboard stats
 */
export const getLeaderboardStats = async () => {
  const response = await api.get("/leaderboard/stats");
  return response.data;
};

/**
 * Get nearby competitors
 * @param {number} range - Level range
 * @returns {Promise<Object>} Nearby competitors
 */
export const getNearbyCompetitors = async (range = 5) => {
  const response = await api.get("/leaderboard/nearby-competitors", {
    params: { range },
  });
  return response.data;
};
