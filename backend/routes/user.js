import express from 'express';
import bcrypt from 'bcryptjs';
import { authenticate } from '../middleware/auth.js';
import User from '../models/User.js';
import Achievement from '../models/Achievement.js';

const router = express.Router();

router.get('/profile', authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.userId)
      .populate('achievements')
      .populate('activeSkills')
      .populate('completedSkills.skillId');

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
        achievements: user.achievements,
        activeSkills: user.activeSkills,
        completedSkills: user.completedSkills,
        profileImage: user.profileImage,
        bio: user.bio
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.put('/profile', authenticate, async (req, res) => {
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
});

router.post('/interests', authenticate, async (req, res) => {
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
});

router.get('/dashboard', authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.userId)
      .populate('achievements')
      .populate('activeSkills');

    const xpForNextLevel = user.level * 100;
    const xpProgress = (user.xp / xpForNextLevel) * 100;

    const recentAchievements = user.achievements
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, 5);

    res.json({
      level: user.level,
      xp: user.xp,
      xpForNextLevel,
      xpProgress,
      streak: user.streak,
      darah: user.darah,
      maxDarah: user.maxDarah,
      totalXP: user.totalXP,
      activeSkills: user.activeSkills,
      recentAchievements
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Change password
router.put('/password', authenticate, async (req, res) => {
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
});

export default router;
