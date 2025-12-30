import express from 'express';
import cors from 'cors';
import { config } from './environment.js';

/**
 * Middleware Configuration
 * Setup all application middleware
 */

export const setupMiddleware = (app) => {
  // CORS
  app.use(cors({
    origin: config.corsOrigin,
    credentials: true,
  }));

  // Body parser
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // Request logging (development only)
  if (config.nodeEnv === 'development') {
    app.use((req, res, next) => {
      console.log(`${req.method} ${req.path}`);
      next();
    });
  }
};

export default setupMiddleware;
