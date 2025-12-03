import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Achievement from '../models/Achievement.js';

export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.userId)
      .populate('activeSkills')
      .populate('completedSkills.skillId')
      .populate('achievements');

    // Get all achievements to show progress
    const allAchievements = await Achievement.find().sort({ requirement: 1 });

    // Check which achievements are earned
    const achievementsWithProgress = allAchievements.map(achievement => {
      let currentValue = 0;
      let isEarned = user.achievements.some(a => a._id.toString() === achievement._id.toString());

      // Calculate current progress based on achievement type
      switch (achievement.type) {
        case 'mission_count':
          currentValue = user.completedMissionsCount || 0;
          break;
        case 'skill_completion':
          currentValue = user.completedSkills?.length || 0;
          break;
        case 'xp_milestone':
          currentValue = user.totalXP || 0;
          break;
        case 'streak':
          currentValue = user.streak || 0;
          break;
        case 'level':
          currentValue = user.level || 1;
          break;
        case 'perfect_score':
          currentValue = user.perfectMissionsCount || 0;
          break;
        case 'special':
          // For special achievements like "Skill Starter"
          currentValue = user.activeSkills?.length || 0;
          break;
        default:
          currentValue = 0;
      }

      return {
        ...achievement.toObject(),
        isEarned,
        currentValue,
        progress: Math.min(100, (currentValue / achievement.requirement) * 100)
      };
    });

    res.json({
      user: {
        id: user._id,
        email: user.email,
        username: user.username,
        level: user.level,
        xp: user.xp,
        totalXP: user.totalXP,
        darah: user.darah,
        maxDarah: user.maxDarah,
        streak: user.streak,
        interests: user.interests,
        achievements: user.achievements || [],
        allAchievements: achievementsWithProgress,
        completedMissionsCount: user.completedMissionsCount || 0,
        perfectMissionsCount: user.perfectMissionsCount || 0,
        activeSkills: user.activeSkills || [],
        completedSkills: user.completedSkills || [],
        profileImage: user.profileImage,
        bio: user.bio
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const { username, bio, profileImage } = req.body;
    const user = await User.findById(req.userId);

    if (username) user.username = username;
    if (bio !== undefined) user.bio = bio;
    if (profileImage !== undefined) user.profileImage = profileImage;

    await user.save();

    res.json({
      message: 'Profile updated successfully',
      user: {
        id: user._id,
        username: user.username,
        bio: user.bio,
        profileImage: user.profileImage
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const updateInterests = async (req, res) => {
  try {
    const { interests } = req.body;
    const user = await User.findById(req.userId);

    user.interests = interests.map(interest => ({
      skill: interest.skill,
      rating: interest.rating || 3
    }));

    await user.save();

    res.json({
      message: 'Interests updated successfully',
      interests: user.interests
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const getDashboard = async (req, res) => {
  try {
    const user = await User.findById(req.userId)
      .populate('activeSkills')
      .populate('achievements');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const xpForNextLevel = user.level * 100;
    const xpProgress = (user.xp / xpForNextLevel) * 100;

    // Get recent achievements (last 5)
    const recentAchievements = user.achievements.slice(-5).reverse();

    res.json({
      level: user.level,
      xp: user.xp,
      xpForNextLevel,
      xpProgress,
      streak: user.streak,
      darah: user.darah,
      maxDarah: user.maxDarah,
      totalXP: user.totalXP,
      activeSkills: user.activeSkills || [],
      recentAchievements
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Current password and new password are required' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: 'New password must be at least 6 characters' });
    }

    const user = await User.findById(req.userId);

    // Verify current password
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Current password is incorrect' });
    }

    // Hash new password
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();

    res.json({ message: 'Password changed successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
