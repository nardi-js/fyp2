const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const getAuthHeaders = () => {
  try {
    const authData = localStorage.getItem("auth-storage");
    const token = authData ? JSON.parse(authData)?.token : null;
    return token ? { Authorization: `Bearer ${token}` } : {};
  } catch (error) {
    return {};
  }
};

const fetchJson = async (path, params = "") => {
  const suffix = params ? `?${params}` : "";
  const response = await fetch(`${API_BASE_URL}${path}${suffix}`, {
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeaders(),
    },
  });

  if (response.status === 401 && window.location.pathname !== "/login") {
    const authData = localStorage.getItem("auth-storage");
    if (authData) {
      localStorage.removeItem("auth-storage");
      window.location.href = "/welcome";
    }
  }

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }

  return response.json();
};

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
  limit = 30,
  page = 1,
} = {}) => {
  const params = new URLSearchParams({
    sortBy,
    limit: String(limit),
    page: String(page),
  });
  const payload = await fetchJson("/leaderboard", params.toString());
  return payload.data;
};

/**
 * Get current user's rank
 * @param {string} sortBy - Sort criteria
 * @returns {Promise<Object>} User rank data
 */
export const getMyRank = async (sortBy = "totalXP") => {
  const params = new URLSearchParams({ sortBy });
  const payload = await fetchJson("/leaderboard/my-rank", params.toString());
  return payload.data;
};

/**
 * Get leaderboard statistics
 * @returns {Promise<Object>} Leaderboard stats
 */
export const getLeaderboardStats = async () => {
  const payload = await fetchJson("/leaderboard/stats");
  return payload.data;
};
