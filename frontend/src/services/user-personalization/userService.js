import api from "../../lib/api";

/**
 * User Service
 * Handles all user-related API calls
 */

export const userService = {
  // Get user profile
  getProfile: async (userId) => {
    const response = await api.get(
      userId ? `/users/${userId}` : "/user/profile"
    );
    return response.data.data;
  },

  // Update user profile
  updateProfile: async (profileData) => {
    const response = await api.put("/user/profile", profileData);
    return response.data.data;
  },

  // Update profile image
  updateProfileImage: async (profileData) => {
    const response = await api.put("/user/profile/image", profileData);
    return response.data.data;
  },

  // Change password
  changePassword: async (currentPassword, newPassword) => {
    const response = await api.put("/user/password", {
      currentPassword,
      newPassword,
    });
    return response.data.data;
  },

  // Get user stats (XP, level, achievements)
  getUserStats: async () => {
    const response = await api.get("/user/dashboard");
    return response.data.data;
  },

  // Get user achievements
  getAchievements: async () => {
    const response = await api.get("/users/achievements");
    return response.data.data;
  },

  // Get user leaderboard position
  getLeaderboardPosition: async () => {
    const response = await api.get("/users/leaderboard");
    return response.data.data;
  },

  // Update user settings
  updateSettings: async (settings) => {
    const response = await api.put("/users/settings", settings);
    return response.data.data;
  },
};
