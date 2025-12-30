import express from 'express';
import { config } from './config/environment.js';
import connectDB from './config/database.js';
import { setupMiddleware } from './config/middleware.js';
import { setupRoutes } from './config/routes.js';
import logger from './utils/logger.js';

// Import models to register schemas
import './models/index.js';

/**
 * Skill Quest API Server
 * Main application entry point
 */

const app = express();

// Setup middleware
setupMiddleware(app);

// Connect to database
connectDB();

// Setup routes
setupRoutes(app);

// Start server
const PORT = config.port;
app.listen(PORT, () => {
  logger.success(`🚀 Server running on port ${PORT}`);
  logger.info(`📝 Environment: ${config.nodeEnv}`);
  logger.info(`🔗 Health check: http://localhost:${PORT}/api/health`);
});
