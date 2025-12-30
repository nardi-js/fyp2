// Module 1: User & Personalization
import authRoutes from '../modules/user-personalization/routes/auth.js';
import userRoutes from '../modules/user-personalization/routes/user.js';
import adminRoutes from '../modules/user-personalization/routes/admin.js';

// Module 2: Skill & Mission
import skillRoutes from '../modules/skill-mission/routes/skill.js';
import missionRoutes from '../modules/skill-mission/routes/mission.js';

// Module 3: Job Recommendation
import jobRoutes from '../modules/job-recommendation/routes/job.js';

/**
 * Routes Configuration
 * Setup all application routes
 */

export const setupRoutes = (app) => {
  // API Routes
  app.use('/api/auth', authRoutes);
  app.use('/api/user', userRoutes);
  app.use('/api/skills', skillRoutes);
  app.use('/api/missions', missionRoutes);
  app.use('/api/jobs', jobRoutes);
  app.use('/api/admin', adminRoutes);

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ 
      status: 'ok', 
      message: 'Skill Quest API is running',
      timestamp: new Date().toISOString(),
    });
  });

  // 404 handler
  app.use('*', (req, res) => {
    res.status(404).json({
      success: false,
      message: 'API endpoint not found',
    });
  });

  // Error handler
  app.use((err, req, res, next) => {
    console.error('Error:', err);
    
    res.status(err.status || 500).json({
      success: false,
      message: err.message || 'Internal server error',
      ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
    });
  });
};

export default setupRoutes;
