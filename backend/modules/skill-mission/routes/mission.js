import express from 'express';
import { authenticate } from '../../user-personalization/middleware/auth.js';
import {
  getMissionsBySkill,
  getMissionById,
  startMission,
  submitMission,
  retryMission
} from '../controllers/missionController.js';

const router = express.Router();

router.get('/skill/:skillId', authenticate, getMissionsBySkill);
router.get('/:id', authenticate, getMissionById);
router.post('/:id/start', authenticate, startMission);
router.post('/:id/submit', authenticate, submitMission);
router.post('/:id/retry', authenticate, retryMission);

export default router;
