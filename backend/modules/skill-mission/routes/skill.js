import express from 'express';
import { authenticate } from '../../user-personalization/middleware/auth.js';
import {
  getAllSkills,
  getRecommendedSkills,
  getSkillById,
  takeSkill
} from '../controllers/skillController.js';

const router = express.Router();

router.get('/', authenticate, getAllSkills);
router.get('/recommended', authenticate, getRecommendedSkills);
router.get('/:id', authenticate, getSkillById);
router.post('/:id/take', authenticate, takeSkill);

export default router;
