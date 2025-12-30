/**
 * Model Registration
 * Import all models to register schemas with Mongoose
 */

import './User.js';
import './Skill.js';
import './Mission.js';
import './UserMission.js';
import './Achievement.js';
import './Admin.js';

export default {
  User: './User.js',
  Skill: './Skill.js',
  Mission: './Mission.js',
  UserMission: './UserMission.js',
  Achievement: './Achievement.js',
  Admin: './Admin.js',
};
