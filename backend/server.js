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

// Health check endpoint (before error handling)
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: config.nodeEnv
  });
});

// Start server
const PORT = config.port;
const server = app.listen(PORT, () => {
  logger.success(`🚀 Server running on port ${PORT}`);
  logger.info(`📝 Environment: ${config.nodeEnv}`);
  logger.info(`🔗 Health check: http://localhost:${PORT}/health`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM signal received: closing HTTP server');
  server.close(() => {
    logger.info('HTTP server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  logger.info('SIGINT signal received: closing HTTP server');
  server.close(() => {
    logger.info('HTTP server closed');
    process.exit(0);
  });
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

