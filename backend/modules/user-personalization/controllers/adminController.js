import * as adminService from '../services/adminService.js';
import { asyncHandler } from '../../../utils/asyncHandler.js';
import { sendSuccess, sendError } from '../../../utils/responseHelper.js';

/**
 * Admin Authentication
 */
export const adminLogin = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const result = await adminService.login(email, password);
  sendSuccess(res, result, 'Login successful');
});

export const getAdminProfile = asyncHandler(async (req, res) => {
  const admin = await adminService.getProfile(req.adminId);
  sendSuccess(res, { admin });
});

/**
 * Skill Management
 */
export const getAllSkillsAdmin = asyncHandler(async (req, res) => {
  const skills = await adminService.getAllSkills();
  sendSuccess(res, { skills });
});

export const createSkill = asyncHandler(async (req, res) => {
  const skill = await adminService.createSkill(req.body);
  sendSuccess(res, { skill }, 'Skill created successfully', 201);
});

export const updateSkill = asyncHandler(async (req, res) => {
  const skill = await adminService.updateSkill(req.params.id, req.body);
  sendSuccess(res, { skill }, 'Skill updated successfully');
});

export const deleteSkill = asyncHandler(async (req, res) => {
  const result = await adminService.deleteSkill(req.params.id);
  sendSuccess(res, result);
});

/**
 * Mission Management
 */
export const getAllMissionsAdmin = asyncHandler(async (req, res) => {
  const missions = await adminService.getAllMissions(req.query.skillId);
  sendSuccess(res, { missions });
});

export const getMissionAdmin = asyncHandler(async (req, res) => {
  const mission = await adminService.getMission(req.params.id);
  sendSuccess(res, { mission });
});

export const createMission = asyncHandler(async (req, res) => {
  const mission = await adminService.createMission(req.body);
  sendSuccess(res, { mission }, 'Mission created successfully', 201);
});

export const updateMission = asyncHandler(async (req, res) => {
  const mission = await adminService.updateMission(req.params.id, req.body);
  sendSuccess(res, { mission }, 'Mission updated successfully');
});

export const deleteMission = asyncHandler(async (req, res) => {
  const result = await adminService.deleteMission(req.params.id);
  sendSuccess(res, result);
});

/**
 * Statistics
 */
export const getStatistics = asyncHandler(async (req, res) => {
  const statistics = await adminService.getStatistics();
  sendSuccess(res, { statistics });
});

/**
 * User Management
 */
export const getAllUsers = asyncHandler(async (req, res) => {
  const result = await adminService.getAllUsers();
  sendSuccess(res, result);
});

export const getUserById = asyncHandler(async (req, res) => {
  const user = await adminService.getUserById(req.params.id);
  sendSuccess(res, { user });
});

export const updateUser = asyncHandler(async (req, res) => {
  const user = await adminService.updateUser(req.params.id, req.body);
  sendSuccess(res, { user }, 'User updated successfully');
});

export const deleteUser = asyncHandler(async (req, res) => {
  const result = await adminService.deleteUser(req.params.id);
  sendSuccess(res, result);
});

export const resetUserPassword = asyncHandler(async (req, res) => {
  const result = await adminService.resetUserPassword(req.params.id, req.body.newPassword);
  sendSuccess(res, result);
});

export const getUserStatistics = asyncHandler(async (req, res) => {
  const result = await adminService.getUserStatistics(req.params.id);
  sendSuccess(res, result);
});
