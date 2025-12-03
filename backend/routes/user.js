import express from 'express';
import { authenticate } from '../middleware/auth.js';
import {
  getProfile,
  updateProfile,
  updateInterests,
  getDashboard,
  changePassword
} from '../controllers/userController.js';

const router = express.Router();

router.get('/profile', authenticate, getProfile);
router.put('/profile', authenticate, updateProfile);
router.post('/interests', authenticate, updateInterests);
router.get('/dashboard', authenticate, getDashboard);
router.put('/password', authenticate, changePassword);

export default router;
