import User from '../models/User.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { config } from '../../../config/environment.js';
import { ConflictError, AuthenticationError } from '../../../utils/asyncHandler.js';

/**
 * Authentication Service
 * Handles user registration, login, and token management
 * 
 * @module authService
 */

/**
 * Register a new user
 * @param {Object} userData - User registration data
 * @param {string} userData.username - User's username
 * @param {string} userData.email - User's email
 * @param {string} userData.password - User's password
 * @returns {Promise<Object>} User data and JWT token
 */
export async function register(userData) {
  const { username, email, password } = userData;

  // Check if user already exists
  const existingUser = await User.findOne({ 
    $or: [{ email }, { username }] 
  });

  if (existingUser) {
    if (existingUser.email === email) {
      throw new ConflictError('Email already registered');
    }
    throw new ConflictError('Username already taken');
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 10);

  // Create new user with default values
  const user = await User.create({
    username,
    email,
    password: hashedPassword,
    level: 1,
    xp: 0,
    totalXP: 0,
    skills: [],
    achievements: [],
  });

  // Generate JWT token
  const token = jwt.sign(
    { userId: user._id, email: user.email },
    config.jwtSecret,
    { expiresIn: config.jwtExpiresIn }
  );

  // Return user data without password
  return {
    user: {
      id: user._id,
      username: user.username,
      email: user.email,
      level: user.level,
      xp: user.xp,
    },
    token,
  };
}

/**
 * Authenticate user and generate JWT token
 * @param {string} email - User's email
 * @param {string} password - User's password
 * @returns {Promise<Object>} User data and JWT token
 * @throws {Error} If credentials are invalid
 */
export async function login(email, password) {
  // Find user by email
  const user = await User.findOne({ email }).select('+password');
  
  if (!user) {
    throw new AuthenticationError('Invalid email or password');
  }

  // Verify password
  const isPasswordValid = await bcrypt.compare(password, user.password);
  
  if (!isPasswordValid) {
    throw new AuthenticationError('Invalid email or password');
  }

  // Generate JWT token
  const token = jwt.sign(
    { userId: user._id, email: user.email },
    config.jwtSecret,
    { expiresIn: config.jwtExpiresIn }
  );

  // Return user data without password
  return {
    user: {
      id: user._id,
      username: user.username,
      email: user.email,
      level: user.level,
      xp: user.xp,
    },
    token,
  };
}

/**
 * Verify JWT token
 * @param {string} token - JWT token to verify
 * @returns {Object} Decoded token payload
 * @throws {Error} If token is invalid or expired
 */
export function verifyToken(token) {
  try {
    return jwt.verify(token, config.jwtSecret);
  } catch (error) {
    throw new AuthenticationError('Invalid or expired token');
  }
}
