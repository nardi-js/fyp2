import api from '../../lib/api';

/**
 * Skill Service
 * Handles all skill-related API calls
 */

export const skillService = {
  // Get all skills
  getAllSkills: async (searchParams) => {
    const response = await api.get('/skills', {
      params: searchParams,
    });
    return response.data.data;
  },

  // Get skill by ID
  getSkillById: async (skillId) => {
    const response = await api.get(`/skills/${skillId}`);
    return response.data.data;
  },

  // Get user's skills with progress
  getUserSkills: async () => {
    const response = await api.get('/skills/user');
    return response.data.data;
  },

  // Get skill missions
  getSkillMissions: async (skillId) => {
    const response = await api.get(`/skills/${skillId}/missions`);
    return response.data.data;
  },

  // Update skill progress
  updateSkillProgress: async (skillId, progress) => {
    const response = await api.put(`/skills/${skillId}/progress`, { progress });
    return response.data.data;
  },

  // Complete skill
  completeSkill: async (skillId) => {
    const response = await api.post(`/skills/${skillId}/complete`);
    return response.data.data;
  },

  // Take/activate skill
  takeSkill: async (skillId) => {
    const response = await api.post(`/skills/${skillId}/take`);
    return response.data.data;
  },
};
