import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Admin from '../modules/user-personalization/models/Admin.js';
import logger from '../utils/logger.js';

dotenv.config();

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/skillquest');
    logger.success('Connected to MongoDB');

    // Check if admin already exists
    const existingAdmin = await Admin.findOne({ email: '700nardi@gmail.com' });
    if (existingAdmin) {
      logger.info('Admin already exists!');
      logger.info('Email: 700nardi@gmail.com');
      logger.info('Password: admin123 (Please change this password!)');
      process.exit(0);
    }

    // Create admin
    const admin = await Admin.create({
      email: '700nardi@gmail.com',
      password: 'admin123', // You should change this!
      name: 'Admin',
      role: 'superadmin'
    });

    logger.success('Admin created successfully!');
    logger.info('Email: 700nardi@gmail.com');
    logger.info('Password: admin123 (Please change this password!)');
    logger.info('Admin ID:', admin._id);

    process.exit(0);
  } catch (error) {
    logger.error('Error creating admin:', error);
    process.exit(1);
  }
};

createAdmin();