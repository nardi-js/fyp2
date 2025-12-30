import express from 'express';
import { authenticate } from '../../user-personalization/middleware/auth.js';
import { getJobs, getJobRecommendations, searchJobs } from '../controllers/jobController.js';
import Skill from '../../skill-mission/models/Skill.js';

const router = express.Router();

// Get all jobs with skill matching
router.get('/', authenticate, getJobs);

// Get job recommendations (alias for compatibility)
router.get('/recommendations', authenticate, getJobRecommendations);

// Search jobs with query
router.get('/search', authenticate, searchJobs);

router.post('/:id/roadmap', authenticate, async (req, res) => {
  try {
    const { missingSkills } = req.body;

    const skills = await Skill.find({
      $or: missingSkills.map(skill => ({
        title: { $regex: skill, $options: 'i' }
      }))
    }).populate('missions');

    const roadmap = skills.map(skill => ({
      skill: skill.title,
      description: skill.description,
      duration: skill.duration,
      xpReward: skill.xpReward,
      missions: skill.missions.length,
      difficulty: skill.difficulty
    }));

    res.json({ roadmap });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

export default router;
