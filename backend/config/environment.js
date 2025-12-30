import dotenv from 'dotenv';

dotenv.config();

/**
 * Environment Configuration
 * Centralized configuration for all environment variables
 */

export const config = {
  // Server
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  
  // Database
  mongoURI: process.env.MONGODB_URI || 'mongodb://localhost:27017/skillquest',
  
  // JWT
  jwtSecret: process.env.JWT_SECRET || 'your-secret-key-change-in-production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  
  // CORS
  corsOrigin: process.env.CORS_ORIGIN || '*',
  
  // API Keys (for future use)
  adzunaAppId: process.env.ADZUNA_APP_ID,
  adzunaAppKey: process.env.ADZUNA_APP_KEY,
};

export default config;
