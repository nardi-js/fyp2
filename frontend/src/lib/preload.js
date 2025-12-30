import { skillService, dashboardService, userService, missionService } from '../services';
import { cacheManager } from './cache';

// Preload frequently accessed data in background
export const preloadManager = {
  // Preload skills data
  async preloadSkills() {
    try {
      const cached = cacheManager.get('skills');
      if (!cached) {
        const data = await skillService.getAllSkills();
        cacheManager.set('skills', data.skills);
      }
    } catch (error) {
      console.warn('Preload skills failed:', error);
    }
  },

  // Preload dashboard data
  async preloadDashboard() {
    try {
      const cached = cacheManager.get('dashboard');
      if (!cached) {
        const data = await dashboardService.getDashboard();
        cacheManager.set('dashboard', data);
      }
    } catch (error) {
      console.warn('Preload dashboard failed:', error);
    }
  },

  // Preload profile data
  async preloadProfile() {
    try {
      const cached = cacheManager.get('profile');
      if (!cached) {
        const data = await userService.getProfile();
        cacheManager.set('profile', data.user);
      }
    } catch (error) {
      console.warn('Preload profile failed:', error);
    }
  },

  // Preload missions for a skill
  async preloadMissions(skillId) {
    try {
      const cacheKey = `missions_${skillId}`;
      const cached = cacheManager.get(cacheKey);
      if (!cached) {
        const data = await missionService.getMissionsBySkillId(skillId);
        cacheManager.set(cacheKey, data.missions);
      }
    } catch (error) {
      console.warn('Preload missions failed:', error);
    }
  },

  // Preload all common data
  async preloadAll() {
    // Run preloads in parallel for speed
    await Promise.allSettled([
      this.preloadDashboard(),
      this.preloadSkills(),
      this.preloadProfile()
    ]);
  }
};
