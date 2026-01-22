import api from '../../lib/api';

/**
 * Mission Service
 * Handles all mission-related API calls
 */

export const missionService = {
  // Get missions by skill ID
  getMissionsBySkillId: async (skillId) => {
    const response = await api.get(`/missions/skill/${skillId}`);
    return response.data.data;
  },

  // Get all missions
  getAllMissions: async () => {
    const response = await api.get('/missions');
    return response.data.data;
  },

  // Get mission by ID
  getMissionById: async (missionId) => {
    const response = await api.get(`/missions/${missionId}`);
    return response.data.data;
  },

  // Get mission questions
  getMissionQuestions: async (missionId) => {
    const response = await api.get(`/missions/${missionId}/questions`);
    return response.data.data;
  },

  // Start mission
  startMission: async (missionId) => {
    const response = await api.post(`/missions/${missionId}/start`);
    return response.data.data;
  },

  // Submit mission answer/completion
  submitMission: async (missionId, payload) => {
    const response = await api.post(`/missions/${missionId}/submit`, payload);
    return response.data.data;
  },

  // Run code against mission test cases
  runMissionCode: async (missionId, payload) => {
    const response = await api.post(`/missions/${missionId}/run`, payload);
    return response.data.data;
  },

  // Submit mission answer
  submitAnswer: async (missionId, questionId, answer) => {
    const response = await api.post(`/missions/${missionId}/submit`, {
      questionId,
      answer,
    });
    return response.data.data;
  },

  // Complete mission
  completeMission: async (missionId, score, answers) => {
    const response = await api.post(`/missions/${missionId}/complete`, {
      score,
      answers,
    });
    return response.data.data;
  },

  // Get user's mission progress
  getUserMissionProgress: async (missionId) => {
    const response = await api.get(`/missions/${missionId}/progress`);
    return response.data.data;
  },

  // Get user's completed missions
  getCompletedMissions: async () => {
    const response = await api.get('/missions/completed');
    return response.data.data;
  },
};
