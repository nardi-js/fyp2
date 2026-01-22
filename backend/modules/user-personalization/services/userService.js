import User from '../models/User.js';
import Skill from '../../skill-mission/models/Skill.js';
import Achievement from '../models/Achievement.js';
import { LEVEL_SYSTEM } from '../../../constants/index.js';
import { NotFoundError, ValidationError, AuthenticationError } from '../../../utils/asyncHandler.js';
import { getDefaultAvatarUrl } from '../../../utils/avatar.js';

/**
 * User Service
 * Handles all user-related business logic
 * 
 * @module userService
 */

/**
 * Get user profile with populated data
 * @param {string} userId - User ID
 * @returns {Promise<Object>} User profile
 * @throws {NotFoundError} If user not found
 */
export async function getProfile(userId) {
  const user = await User.findById(userId)
    .select(
      'email username level xp totalXP darah maxDarah streak interests achievements completedMissionsCount perfectMissionsCount activeSkills completedSkills profileImage bio'
    )
    .lean();

  if (!user) {
    throw new NotFoundError('User not found');
  }

  if (!user.profileImage) {
    const profileImage = getDefaultAvatarUrl(user);
    await User.updateOne({ _id: user._id }, { $set: { profileImage } });
    user.profileImage = profileImage;
  }

  return user;
}

/**
 * Get user dashboard data
 * @param {string} userId - User ID
 * @returns {Promise<Object>} Dashboard data with stats and recent activity
 * @throws {NotFoundError} If user not found
 */
export async function getDashboard(userId, { summary = false } = {}) {
  const user = await User.findById(userId)
    .select(
      'username email profileImage bio level totalXP streak darah maxDarah activeSkills completedSkills achievements completedMissionsCount'
    )
    .lean();
  
  if (!user) {
    throw new NotFoundError('User not found');
  }

  let profileImage = user.profileImage;
  if (!profileImage) {
    profileImage = getDefaultAvatarUrl(user);
    await User.updateOne({ _id: user._id }, { $set: { profileImage } });
  }

  let activeSkills = [];
  let recentAchievements = [];

  if (!summary) {
    [activeSkills, recentAchievements] = await Promise.all([
      user.activeSkills?.length
        ? Skill.find({ _id: { $in: user.activeSkills } })
            .select('title icon category')
            .lean()
        : [],
      user.achievements?.length
        ? Achievement.find({ _id: { $in: user.achievements } })
            .select('title description icon xpReward')
            .sort({ createdAt: -1 })
            .limit(5)
            .lean()
        : [],
    ]);
  }

  // Calculate level progress
  const XP_PER_LEVEL = 1000;
  const xpNeededForCurrentLevel = (user.level - 1) * XP_PER_LEVEL;
  const xpNeededForNextLevel = user.level * XP_PER_LEVEL;
  const xpInCurrentLevel = user.totalXP - xpNeededForCurrentLevel;
  const xpToNextLevel = xpNeededForNextLevel - xpNeededForCurrentLevel;
  const xpProgressPercentage = Math.max(0, Math.min(100, Math.floor((xpInCurrentLevel / xpToNextLevel) * 100)));

  return {
    // User info
    username: user.username,
    email: user.email,
    profileImage,
    bio: user.bio,
    
    // Level and XP
    level: user.level,
    xp: xpInCurrentLevel, // Current XP in this level
    totalXP: user.totalXP || 0,
    xpForNextLevel: xpToNextLevel,
    xpProgress: xpProgressPercentage,
    
    // Stats
    streak: user.streak || 0,
    darah: user.darah || LEVEL_SYSTEM.MAX_DARAH,
    maxDarah: user.maxDarah || LEVEL_SYSTEM.MAX_DARAH,
    
    // Skills and achievements
    totalSkills: user.activeSkills?.length || 0,
    completedMissions: user.completedMissionsCount || 0,
    achievements: user.achievements?.length || 0,
    
    // Recent activity
    activeSkills,
    recentAchievements,
  };
}

/**
 * Update user profile
 * @param {string} userId - User ID
 * @param {Object} updateData - Profile data to update
 * @returns {Promise<Object>} Updated user
 * @throws {NotFoundError} If user not found
 */
export async function updateProfile(userId, updateData) {
  const allowedUpdates = ['username', 'bio', 'profileImage'];
  const updates = {};

  // Filter allowed fields only
  for (const key of allowedUpdates) {
    if (updateData[key] !== undefined) {
      updates[key] = updateData[key];
    }
  }

  const user = await User.findByIdAndUpdate(
    userId,
    updates,
    { new: true, runValidators: true }
  ).select('-password');

  if (!user) {
    throw new NotFoundError('User not found');
  }

  return user;
}

/**
 * Change user password
 * @param {string} userId - User ID
 * @param {string} currentPassword - Current password
 * @param {string} newPassword - New password
 * @returns {Promise<Object>} Success message
 * @throws {NotFoundError} If user not found
 * @throws {AuthenticationError} If current password is incorrect
 */
export async function changePassword(userId, currentPassword, newPassword) {
  const bcrypt = (await import('bcryptjs')).default;
  
  const user = await User.findById(userId).select('+password');
  
  if (!user) {
    throw new NotFoundError('User not found');
  }

  // Verify current password
  const isValid = await bcrypt.compare(currentPassword, user.password);
  
  if (!isValid) {
    throw new AuthenticationError('Current password is incorrect');
  }

  // Update password (will be hashed by pre-save hook)
  user.password = newPassword;
  await user.save();

  return { message: 'Password changed successfully' };
}

/**
 * Add XP to user and handle level progression
 * @param {string} userId - User ID
 * @param {number} xpAmount - Amount of XP to add
 * @returns {Promise<Object>} XP and level info
 * @throws {NotFoundError} If user not found
 */
export async function addXP(userId, xpAmount) {
  const user = await User.findById(userId);
  
  if (!user) {
    throw new NotFoundError('User not found');
  }

  // Use the model's addXP method
  const levelInfo = user.addXP(xpAmount);
  await user.save();

  return {
    xp: user.xp,
    totalXP: user.totalXP,
    level: user.level,
    leveledUp: levelInfo.leveledUp,
    xpGained: xpAmount,
    xpForNextLevel: levelInfo.xpForNextLevel,
  };
}
