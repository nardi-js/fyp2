import cluster from 'node:cluster';
import os from 'node:os';
import express from 'express';
import { config } from './config/environment.js';
import connectDB from './config/database.js';
import { setupMiddleware } from './config/middleware.js';
import { setupRoutes } from './config/routes.js';
import logger from './utils/logger.js';

// Import models to register schemas
import './models/index.js';

/**
 * Larvra System API Server
 * Main application entry point
 */

const createApp = () => {
  const app = express();

  // Setup middleware
  setupMiddleware(app);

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

  return app;
};

const startServer = ({ shouldFallbackPort }) => {
  const app = createApp();

  // Connect to database
  connectDB();

  const DEFAULT_PORT = config.port;
  let server;

  const listen = (port) => {
    server = app.listen(port, () => {
      logger.success(`🚀 Server running on port ${port}`);
      logger.info(`📝 Environment: ${config.nodeEnv}`);
      logger.info(`🔗 Health check: http://localhost:${port}/health`);
    });

    server.on('error', (error) => {
      if (error.code === 'EADDRINUSE' && shouldFallbackPort) {
        const nextPort = port + 1;
        logger.warn(`Port ${port} in use. Trying ${nextPort}...`);
        listen(nextPort);
        return;
      }
      logger.error('Failed to start server:', error);
      process.exit(1);
    });
  };

  listen(DEFAULT_PORT);

  const shutdown = (signal) => {
    logger.info(`${signal} signal received: closing HTTP server`);
    if (!server) {
      process.exit(0);
    }
    server.close(() => {
      logger.info('HTTP server closed');
      process.exit(0);
    });
  };

  // Graceful shutdown
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));

  // Handle uncaught exceptions
  process.on('uncaughtException', (error) => {
    logger.error('Uncaught Exception:', error);
    process.exit(1);
  });

  process.on('unhandledRejection', (reason, promise) => {
    logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
    process.exit(1);
  });
};

const isPrimary =
  typeof cluster.isPrimary === 'boolean' ? cluster.isPrimary : cluster.isMaster;
const cpuCount = os.availableParallelism
  ? os.availableParallelism()
  : os.cpus().length;
const envWorkers = Number.parseInt(process.env.WEB_CONCURRENCY || '', 10);
const workerCount =
  Number.isFinite(envWorkers) && envWorkers > 0 ? envWorkers : cpuCount;
const shouldCluster =
  (config.nodeEnv === 'production' || process.env.CLUSTER_MODE === '1') &&
  workerCount > 1;

if (isPrimary && shouldCluster) {
  logger.info(`Primary ${process.pid} starting ${workerCount} workers...`);
  for (let i = 0; i < workerCount; i += 1) {
    cluster.fork();
  }

  cluster.on('exit', (worker, code, signal) => {
    logger.warn(
      `Worker ${worker.process.pid} exited (code ${code || 'n/a'}, signal ${signal || 'n/a'})`
    );
    if (!worker.exitedAfterDisconnect) {
      cluster.fork();
    }
  });

  const shutdownCluster = (signal) => {
    logger.info(`${signal} signal received: shutting down workers`);
    cluster.disconnect(() => {
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10000).unref();
  };

  process.on('SIGTERM', () => shutdownCluster('SIGTERM'));
  process.on('SIGINT', () => shutdownCluster('SIGINT'));
} else {
  const shouldFallbackPort = !process.env.PORT && !shouldCluster;
  startServer({ shouldFallbackPort });
}
