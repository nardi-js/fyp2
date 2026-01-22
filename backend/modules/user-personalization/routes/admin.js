import express from 'express';
import {
  adminLogin,
  getAdminProfile,
  getAllSkillsAdmin,
  createSkill,
  updateSkill,
  deleteSkill,
  getAllMissionsAdmin,
  getMissionAdmin,
  createMission,
  updateMission,
  deleteMission,
  uploadMissionMonsterImage,
  getStatistics,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  resetUserPassword,
  getUserStatistics
} from '../controllers/adminController.js';
import { adminAuth } from '../middleware/adminAuth.js';
import { profileImageUpload } from '../middleware/upload.js';

const router = express.Router();

// Auth routes
router.post('/login', adminLogin);
router.get('/profile', adminAuth, getAdminProfile);

// Statistics
router.get('/statistics', adminAuth, getStatistics);

// Skill management
router.get('/skills', adminAuth, getAllSkillsAdmin);
router.post('/skills', adminAuth, createSkill);
router.put('/skills/:id', adminAuth, updateSkill);
router.delete('/skills/:id', adminAuth, deleteSkill);

// Mission management
router.get('/missions', adminAuth, getAllMissionsAdmin);
router.get('/missions/:id', adminAuth, getMissionAdmin);
router.post('/missions', adminAuth, createMission);
router.put('/missions/:id', adminAuth, updateMission);
router.delete('/missions/:id', adminAuth, deleteMission);
router.post(
  '/missions/monster-image',
  adminAuth,
  profileImageUpload.single('image'),
  uploadMissionMonsterImage
);

// User management
router.get('/users', adminAuth, getAllUsers);
router.get('/users/:id', adminAuth, getUserById);
router.get('/users/:id/statistics', adminAuth, getUserStatistics);
router.put('/users/:id', adminAuth, updateUser);
router.post('/users/:id/reset-password', adminAuth, resetUserPassword);
router.delete('/users/:id', adminAuth, deleteUser);

export default router;
