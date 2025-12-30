/**
 * Service Index
 * Central export point for all services
 */

// Module 1: User & Personalization
import { authService } from '../modules/user-personalization/services/authService.js';
import { userService } from '../modules/user-personalization/services/userService.js';

// Module 2: Skill & Mission
import { skillService } from '../modules/skill-mission/services/skillService.js';
import { missionService } from '../modules/skill-mission/services/missionService.js';

export { authService, userService, skillService, missionService };

export default {
  authService,
  userService,
  skillService,
  missionService,
};
