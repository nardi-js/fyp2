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
  updateProfileImage: async (profileImage) => {
    if (typeof File !== "undefined" && profileImage instanceof File) {
      const formData = new FormData();
      formData.append("profileImage", profileImage);
      const response = await api.put("/user/profile/image", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return response.data.data;
    }

    if (profileImage instanceof FormData) {
      const response = await api.put("/user/profile/image", profileImage, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return response.data.data;
    }

    const response = await api.put("/user/profile/image", {
      profileImage,
    });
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
    const response = await api.get("/user/dashboard", {
      params: { summary: 1 },
    });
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
