import express from 'express';
import { authenticate } from '../../user-personalization/middleware/auth.js';
import { 
  getJobs, 
  getJobRecommendations, 
  searchJobs,
  getJobDetails,
  generateJobRoadmap 
} from '../controllers/jobController.js';

/**
 * Job Routes
 * Routes for job search and recommendations
 */

const router = express.Router();

// Get all jobs with skill matching
router.get('/', authenticate, getJobs);

// Get personalized job recommendations
router.get('/recommendations', authenticate, getJobRecommendations);

// Search jobs with query
router.get('/search', authenticate, searchJobs);

// Get job details by ID
router.get('/:id', authenticate, getJobDetails);

// Generate learning roadmap for a job
router.post('/:id/roadmap', authenticate, generateJobRoadmap);

export default router;
