import mongoose from 'mongoose';
import logger from '../utils/logger.js';
import { config } from './environment.js';

/**
 * Database Configuration
 * Handles MongoDB connection with optimized settings and error handling
 * 
 * @module database
 */

/**
 * MongoDB connection options for optimal performance
 */
const connectionOptions = {
  // Connection pool settings
  maxPoolSize: 10, // Maximum number of connections
  minPoolSize: 2,  // Minimum number of connections
  
  // Timeout settings
  serverSelectionTimeoutMS: 5000, // Timeout for initial connection
  socketTimeoutMS: 45000, // Timeout for socket operations
  
  // Performance settings
  autoIndex: config.nodeEnv === 'development', // Only create indexes in development
  
  // Retry settings
  retryWrites: true,
  retryReads: true,
};

/**
 * Connect to MongoDB with retry logic
 * @returns {Promise<void>}
 */
const MAX_RETRIES = Number(process.env.DB_CONNECT_RETRIES || 3);
const RETRY_DELAY_MS = Number(process.env.DB_CONNECT_RETRY_DELAY_MS || 5000);
const FALLBACK_URI = process.env.MONGODB_URI_FALLBACK;
let retryCount = 0;
let triedFallback = false;

const maskMongoUri = (uri) => {
  if (!uri) return '';
  try {
    const url = new URL(uri);
    if (url.username) url.username = '***';
    if (url.password) url.password = '***';
    return url.toString();
  } catch (error) {
    return uri.replace(/\/\/.*@/, '//***:***@');
  }
};

const logMongoUriDetails = (uri) => {
  if (!uri) return;
  try {
    const url = new URL(uri);
    logger.info('🔌 MongoDB URI:', maskMongoUri(uri));
    if (url.hostname) logger.info('🧭 MongoDB host:', url.hostname);
    if (url.pathname && url.pathname !== '/') {
      logger.info('🗄️  MongoDB database:', url.pathname.slice(1));
    }
  } catch (error) {
    logger.info('🔌 MongoDB URI:', maskMongoUri(uri));
  }
};

const setupConnectionHandlers = () => {
  mongoose.connection.on('error', (err) => {
    logger.error('❌ MongoDB connection error:', err.message);
  });

  mongoose.connection.on('disconnected', () => {
    logger.warning('⚠️  MongoDB disconnected');
  });

  mongoose.connection.on('reconnected', () => {
    logger.success('✅ MongoDB reconnected');
  });

  process.on('SIGINT', async () => {
    await mongoose.connection.close();
    logger.info('📴 MongoDB connection closed through app termination');
    process.exit(0);
  });
};

const connectDB = async () => {
  const mongoURI = config.mongoURI;

  try {
    if (!mongoURI) {
      throw new Error('MONGODB_URI is not defined in environment variables');
    }

    logMongoUriDetails(mongoURI);

    // Connect to MongoDB
    await mongoose.connect(mongoURI, connectionOptions);
    
    logger.success('✅ MongoDB connected successfully');
    logger.info(`📍 Database: ${mongoose.connection.name}`);
    setupConnectionHandlers();

  } catch (error) {
    logger.error('❌ Failed to connect to MongoDB:', error.message);
    if (error?.code) {
      logger.error('❌ MongoDB error code:', error.code);
    }
    if (mongoURI?.includes('mongodb+srv') || mongoURI?.includes('mongodb.net')) {
      logger.info('💡 If using MongoDB Atlas, make sure your IP is whitelisted.');
    }

    if (config.nodeEnv === 'development' && FALLBACK_URI && !triedFallback) {
      triedFallback = true;
      logger.info('🔁 Trying fallback MongoDB URI...');
      try {
        await mongoose.connect(FALLBACK_URI, connectionOptions);
        logger.success('✅ MongoDB connected using fallback URI');
        logger.info(`📍 Database: ${mongoose.connection.name}`);
        setupConnectionHandlers();
        return;
      } catch (fallbackError) {
        logger.error('❌ Fallback MongoDB connection failed:', fallbackError.message);
      }
    }
    
    // Retry connection in development
    if (config.nodeEnv === 'development') {
      retryCount += 1;
      if (retryCount > MAX_RETRIES) {
        logger.error('❌ Max MongoDB connection retries reached.');
        process.exit(1);
      }
      logger.info(`🔄 Retrying connection in ${RETRY_DELAY_MS / 1000} seconds...`);
      setTimeout(connectDB, RETRY_DELAY_MS);
    } else {
      process.exit(1);
    }
  }
};

/**
 * Get database connection status
 * @returns {Object} Connection status
 */
export const getConnectionStatus = () => {
  return {
    isConnected: mongoose.connection.readyState === 1,
    state: mongoose.connection.readyState,
    host: mongoose.connection.host,
    name: mongoose.connection.name,
  };
};

export default connectDB;
