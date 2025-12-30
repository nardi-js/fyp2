/**
 * Service Index
 * Central export point for all services
 */

import { authService } from './authService.js';
import { userService } from './userService.js';
import { skillService } from './skillService.js';
import { missionService } from './missionService.js';

export { authService, userService, skillService, missionService };

export default {
  authService,
  userService,
  skillService,
  missionService,
};
