/**
 * Main Service Exports
 * Central export point for all API services
 * 
 * Usage:
 * import { authService, userService, skillService, missionService, jobService, dashboardService } from '@/services';
 * 
 * Example:
 * const data = await authService.login(email, password);
 * const skills = await skillService.getAllSkills();
 */

export { authService } from './authService';
export { userService } from './userService';
export { skillService } from './skillService';
export { missionService } from './missionService';
export { jobService } from './jobService';
export { dashboardService } from './dashboardService';
