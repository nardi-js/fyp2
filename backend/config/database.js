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
const connectDB = async () => {
  try {
    const mongoURI = config.mongoURI;
    
    if (!mongoURI) {
      throw new Error('MONGODB_URI is not defined in environment variables');
    }
    
    // Connect to MongoDB
    await mongoose.connect(mongoURI, connectionOptions);
    
    logger.success('✅ MongoDB connected successfully');
    logger.info(`📍 Database: ${mongoose.connection.name}`);

    // Connection event handlers
    mongoose.connection.on('error', (err) => {
      logger.error('❌ MongoDB connection error:', err.message);
    });

    mongoose.connection.on('disconnected', () => {
      logger.warning('⚠️  MongoDB disconnected');
    });

    mongoose.connection.on('reconnected', () => {
      logger.success('✅ MongoDB reconnected');
    });

    // Graceful shutdown
    process.on('SIGINT', async () => {
      await mongoose.connection.close();
      logger.info('📴 MongoDB connection closed through app termination');
      process.exit(0);
    });

  } catch (error) {
    logger.error('❌ Failed to connect to MongoDB:', error.message);
    
    // Retry connection in development
    if (config.nodeEnv === 'development') {
      logger.info('🔄 Retrying connection in 5 seconds...');
      setTimeout(connectDB, 5000);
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
