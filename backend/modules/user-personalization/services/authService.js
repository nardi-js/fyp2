import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { config } from "../../../config/environment.js";
import {
  ConflictError,
  AuthenticationError,
  NotFoundError,
} from "../../../utils/asyncHandler.js";
import { generateSkillRecommendations } from "../../skill-mission/services/recommendationService.js";
import { getDefaultAvatarUrl } from "../../../utils/avatar.js";

/**
 * Authentication Service
 * Handles user registration, login, and token management
 *
 * @module authService
 */

/**
 * Register a new user
 * @param {Object} userData - User registration data
 * @param {string} userData.email - User's email
 * @param {string} userData.password - User's password
 * @returns {Promise<Object>} User data and JWT token
 */
export async function register(userData) {
  const { email, password } = userData;

  // Check if user already exists
  const existingUser = await User.findOne({ email });

  if (existingUser) {
    throw new ConflictError("Email already registered");
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 10);

  // Generate temporary username from email
  const tempUsername = `user_${email.split("@")[0]}_${Date.now()
    .toString()
    .slice(-6)}`;

  // Create new user with default values
  const user = await User.create({
    username: tempUsername, // Temporary username, will be changed during onboarding
    email,
    password: hashedPassword,
    level: 1,
    xp: 0,
    totalXP: 0,
    skills: [],
    achievements: [],
  });

  let profileImage = user.profileImage;
  if (!profileImage) {
    profileImage = getDefaultAvatarUrl(user);
    await User.updateOne(
      { _id: user._id },
      { $set: { profileImage } }
    );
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
      totalXP: user.totalXP,
      darah: user.darah,
      maxDarah: user.maxDarah,
      streak: user.streak,
      profileImage,
      hasCompletedOnboarding: user.hasCompletedOnboarding || false,
      character: user.character || {
        body: "warrior",
        hair: "short",
        skinColor: "#F5D0A9",
        clothes: "basic",
      },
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
  const normalizedEmail = email?.trim().toLowerCase();

  // Find user by email
  const user = await User.findOne({ email: normalizedEmail })
    .select(
      "email username password level xp totalXP darah maxDarah streak profileImage hasCompletedOnboarding character"
    )
    .lean();

  if (!user || !user.password) {
    throw new AuthenticationError("Invalid email or password");
  }

  // Verify password
  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    throw new AuthenticationError("Invalid email or password");
  }

  let profileImage = user.profileImage;
  if (!profileImage) {
    profileImage = getDefaultAvatarUrl(user);
    await User.updateOne(
      { _id: user._id },
      { $set: { profileImage } }
    );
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
      totalXP: user.totalXP,
      darah: user.darah,
      maxDarah: user.maxDarah,
      streak: user.streak,
      profileImage,
      hasCompletedOnboarding: user.hasCompletedOnboarding || false,
      character: user.character || {
        body: "warrior",
        hair: "short",
        skinColor: "#F5D0A9",
        clothes: "basic",
      },
    },
    token,
  };
}

/**
 * Complete user onboarding
 * @param {string} userId - User ID
 * @param {Object} onboardingData - Onboarding data
 * @param {string} onboardingData.username - Updated username
 * @param {Object} onboardingData.character - Character customization
 * @param {Array} onboardingData.interests - User interests and skills
 * @returns {Promise<Object>} Updated user data and token
 */
export async function completeOnboarding(userId, onboardingData) {
  const { username, character, interests } = onboardingData;
  const personalizationAnswers = {
    ...(onboardingData?.personalizationAnswers || onboardingData?.answers || onboardingData?.questionnaire || {}),
    interests: onboardingData?.interests || onboardingData?.personalizationAnswers?.interests || interests || [],
    goal: onboardingData?.goal || onboardingData?.personalizationAnswers?.goal,
    level: onboardingData?.level || onboardingData?.personalizationAnswers?.level,
    learning_style: onboardingData?.learning_style || onboardingData?.personalizationAnswers?.learning_style,
    hours_per_week: onboardingData?.hours_per_week || onboardingData?.personalizationAnswers?.hours_per_week,
    preferences: onboardingData?.preferences || onboardingData?.personalizationAnswers?.preferences,
    note: onboardingData?.note || onboardingData?.personalizationAnswers?.note,
  };

  // First, get the current user
  const currentUser = await User.findById(userId);
  if (!currentUser) {
    throw new NotFoundError("User not found");
  }

  // Check if username is already taken by another user
  if (username && username !== currentUser.username) {
    const existingUser = await User.findOne({
      username,
      _id: { $ne: userId },
    });

    if (existingUser) {
      throw new ConflictError("Username already taken");
    }
  }

  // Update user with onboarding data
  const user = await User.findByIdAndUpdate(
    userId,
    {
      $set: {
        username: username || currentUser.username,
        character: character || {
          body: "warrior",
          hair: "short",
          skinColor: "#F5D0A9",
          clothes: "basic",
        },
        interests: interests || [],
        hasCompletedOnboarding: true,
        personalizationAnswers,
      },
    },
    { new: true, runValidators: true }
  ).select("-password");

  if (!user) {
    throw new NotFoundError("User not found");
  }

  const profileImage = user.profileImage || getDefaultAvatarUrl(user);

  // Generate new JWT token with updated user data
  const token = jwt.sign(
    { userId: user._id, email: user.email },
    config.jwtSecret,
    { expiresIn: config.jwtExpiresIn }
  );

  try {
    await generateSkillRecommendations(userId, personalizationAnswers, { force: true });
  } catch (error) {
    console.error("Failed to generate recommendations during onboarding:", error.message);
  }

  return {
    user: {
      id: user._id,
      username: user.username,
      email: user.email,
      level: user.level,
      xp: user.xp,
      totalXP: user.totalXP,
      darah: user.darah,
      maxDarah: user.maxDarah,
      streak: user.streak,
      profileImage,
      hasCompletedOnboarding: user.hasCompletedOnboarding,
      character: user.character,
      interests: user.interests,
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
    throw new AuthenticationError("Invalid or expired token");
  }
}
