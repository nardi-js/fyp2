import express from 'express';
import cors from 'cors';
import { config } from './environment.js';
import logger from '../utils/logger.js';

/**
 * Middleware Configuration
 * Setup all application middleware for Express
 * 
 * @module middleware
 */

export const setupMiddleware = (app) => {
  // CORS - Allow cross-origin requests
  app.use(cors({
    origin: (origin, callback) => {
      // Allow server-to-server or same-origin requests
      if (!origin) {
        return callback(null, true);
      }

      if (config.corsOrigin.includes(origin)) {
        return callback(null, true);
      }

      // Allow Vercel preview/production origins.
      if (/^https:\/\/.*\.vercel\.app$/.test(origin)) {
        return callback(null, true);
      }

      return callback(new Error('Not allowed by CORS'));
    },
    credentials: true,
  }));

  // Body Parser - Parse JSON and URL-encoded bodies
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // Request Logging (development only)
  if (config.nodeEnv === 'development') {
    app.use((req, res, next) => {
      const start = Date.now();
      
      // Log when response finishes
      res.on('finish', () => {
        const duration = Date.now() - start;
        logger.info(`${req.method} ${req.path} - ${res.statusCode} [${duration}ms]`);
      });
      
      next();
    });
  }
};

export default setupMiddleware;
