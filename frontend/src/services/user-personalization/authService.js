import api from "../../lib/api";

/**
 * Authentication Service
 * Handles all authentication-related API calls
 */

export const authService = {
  // Register new user
  register: async (email, password) => {
    const response = await api.post("/auth/register", {
      email,
      password,
    });
    return response.data.data; // Extract data from standardized response
  },

  // Login user
  login: async (email, password) => {
    const response = await api.post("/auth/login", {
      email,
      password,
    });
    return response.data.data; // Extract data from standardized response
  },

  // Logout user
  logout: () => {
    localStorage.removeItem("auth-storage");
  },

  // Get current user info
  getCurrentUser: async () => {
    const response = await api.get("/auth/me");
    return response.data.data; // Extract data from standardized response
  },

  // Update user profile
  updateProfile: async (userData) => {
    const response = await api.put("/auth/profile", userData);
    return response.data.data; // Extract data from standardized response
  },

  // Change password
  changePassword: async (currentPassword, newPassword) => {
    const response = await api.put("/auth/password", {
      currentPassword,
      newPassword,
    });
    return response.data.data; // Extract data from standardized response
  },

  // Complete onboarding
  completeOnboarding: async (onboardingData) => {
    const response = await api.post("/auth/onboarding", onboardingData);
    return response.data.data; // Extract data from standardized response
  },
};
