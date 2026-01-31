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

// Module 1: User & Personalization
export { authService } from "./user-personalization/authService";
export { userService } from "./user-personalization/userService";
export { dashboardService } from "./user-personalization/dashboardService";
export * as leaderboardService from "./user-personalization/leaderboardService";

// Module 2: Skill & Mission
export { skillService } from "./skill-mission/skillService";
export { missionService } from "./skill-mission/missionService";

// Module 3: Job Recommendation
export { jobService } from "./job-recommendation/jobService";

// Module 4: Help Assistant
export { helpService } from "./help-assistant/helpService";
