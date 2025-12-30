import User from '../models/User.js';
import Skill from '../../skill-mission/models/Skill.js';
import Mission from '../../skill-mission/models/Mission.js';
import UserMission from '../../skill-mission/models/UserMission.js';
import { XP_REWARDS, LEVEL_SYSTEM } from '../../../constants/index.js';

/**
 * User Service
 * Business logic for user operations
 */

export const userService = {
  // Get user profile
  async getProfile(userId) {
    const user = await User.findById(userId)
      .select('-password')
      .populate('skills.skill')
      .populate('achievements');

    if (!user) {
      throw new Error('User not found');
    }

    return user;
  },

  // Get user dashboard
  async getDashboard(userId) {
    const user = await User.findById(userId).select('-password');
    if (!user) {
      throw new Error('User not found');
    }

    // Get active skills
    const activeSkills = await Skill.find({
      _id: { $in: user.skills.map(s => s.skill) }
    }).limit(3);

    // Get recent missions
    const recentMissions = await UserMission.find({ user: userId })
      .populate('mission')
      .sort({ completedAt: -1 })
      .limit(5);

    // Calculate next level XP
    const currentLevelXP = (user.level - 1) * LEVEL_SYSTEM.XP_PER_LEVEL;
    const nextLevelXP = user.level * LEVEL_SYSTEM.XP_PER_LEVEL;
    const xpProgress = user.xp - currentLevelXP;
    const xpNeeded = nextLevelXP - currentLevelXP;

    return {
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        level: user.level,
        xp: user.xp,
        avatar: user.avatar,
      },
      stats: {
        totalSkills: user.skills.length,
        completedMissions: recentMissions.filter(m => m.status === 'completed').length,
        totalXP: user.xp,
        level: user.level,
        xpProgress,
        xpNeeded,
        achievements: user.achievements.length,
      },
      activeSkills,
      recentMissions,
    };
  },

  // Update profile
  async updateProfile(userId, updateData) {
    const allowedUpdates = ['username', 'bio', 'avatar'];
    const updates = {};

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
      throw new Error('User not found');
    }

    return user;
  },

  // Change password
  async changePassword(userId, currentPassword, newPassword) {
    const bcrypt = (await import('bcryptjs')).default;
    
    const user = await User.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    // Verify current password
    const isValid = await bcrypt.compare(currentPassword, user.password);
    if (!isValid) {
      throw new Error('Current password is incorrect');
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    await user.save();

    return { message: 'Password changed successfully' };
  },

  // Add XP to user
  async addXP(userId, xpAmount) {
    const user = await User.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    user.xp += xpAmount;

    // Check for level up
    const newLevel = Math.floor(user.xp / LEVEL_SYSTEM.XP_PER_LEVEL) + 1;
    const leveledUp = newLevel > user.level;
    
    if (leveledUp) {
      user.level = newLevel;
    }

    await user.save();

    return {
      xp: user.xp,
      level: user.level,
      leveledUp,
      xpGained: xpAmount,
    };
  },
};

export default userService;
