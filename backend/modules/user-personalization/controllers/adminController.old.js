import Admin from '../models/Admin.js';
import Skill from '../../skill-mission/models/Skill.js';
import Mission from '../../skill-mission/models/Mission.js';
import User from '../models/User.js';
import jwt from 'jsonwebtoken';

// Admin Login
export const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    const admin = await Admin.findOne({ email });
    if (!admin) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isValidPassword = await admin.comparePassword(password);
    if (!isValidPassword) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { adminId: admin._id, role: admin.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Login successful',
      token,
      admin: {
        id: admin._id,
        email: admin.email,
        name: admin.name,
        role: admin.role
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};


// Get Admin Profile
export const getAdminProfile = async (req, res) => {
  try {
    const admin = await Admin.findById(req.adminId).select('-password');
    if (!admin) {
      return res.status(404).json({ message: 'Admin not found' });
    }
    res.json({ admin });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// ===== SKILL MANAGEMENT =====


// Get all skills (admin view)
export const getAllSkillsAdmin = async (req, res) => {
  try {
    const skills = await Skill.find()
      .populate('prerequisites')
      .populate('relatedSkills')
      .sort('-createdAt');

    const skillsWithMissionCount = await Promise.all(skills.map(async (skill) => {
      const missionCount = await Mission.countDocuments({ skillId: skill._id });
      return {
        ...skill.toObject(),
        missionCount
      };
    }));

    res.json({ skills: skillsWithMissionCount });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};


// Create new skill
export const createSkill = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      difficulty,
      prerequisites,
      duration,
      xpReward,
      icon,
      color,
      relatedSkills
    } = req.body;

    const skill = await Skill.create({
      title,
      description,
      category,
      difficulty,
      prerequisites: prerequisites || [],
      duration,
      xpReward,
      icon: icon || '⚔️',
      color: color || '#3b82f6',
      relatedSkills: relatedSkills || []
    });

    res.status(201).json({
      message: 'Skill created successfully',
      skill
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};


// Update skill
export const updateSkill = async (req, res) => {
  try {
    const skill = await Skill.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!skill) {
      return res.status(404).json({ message: 'Skill not found' });
    }

    res.json({
      message: 'Skill updated successfully',
      skill
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete skill
export const deleteSkill = async (req, res) => {
  try {
    const skill = await Skill.findByIdAndDelete(req.params.id);
    
    if (!skill) {
      return res.status(404).json({ message: 'Skill not found' });
    }

    // Delete all missions associated with this skill
    await Mission.deleteMany({ skillId: skill._id });

    res.json({ message: 'Skill and associated missions deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};


// ===== MISSION MANAGEMENT =====

// Get all missions (admin view)
export const getAllMissionsAdmin = async (req, res) => {
  try {
    const { skillId } = req.query;
    let query = {};
    
    if (skillId) {
      query.skillId = skillId;
    }

    const missions = await Mission.find(query)
      .populate('skillId', 'title category')
      .sort('skillId order');

    res.json({ missions });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get single mission (admin view)
export const getMissionAdmin = async (req, res) => {
  try {
    const mission = await Mission.findById(req.params.id)
      .populate('skillId', 'title category');

    if (!mission) {
      return res.status(404).json({ message: 'Mission not found' });
    }

    res.json({ mission });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};


// Create new mission
export const createMission = async (req, res) => {
  try {
    const {
      title,
      description,
      type,
      skillId,
      order,
      xpReward,
      content,
      monster,
      difficulty
    } = req.body;

    // Verify skill exists
    const skill = await Skill.findById(skillId);
    if (!skill) {
      return res.status(404).json({ message: 'Skill not found' });
    }

    const mission = await Mission.create({
      title,
      description,
      type,
      skillId,
      order,
      xpReward,
      content,
      monster,
      difficulty: difficulty || 'medium'
    });

    // Add mission to skill's missions array
    skill.missions.push(mission._id);
    await skill.save();

    res.status(201).json({
      message: 'Mission created successfully',
      mission
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update mission
export const updateMission = async (req, res) => {
  try {
    const mission = await Mission.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!mission) {
      return res.status(404).json({ message: 'Mission not found' });
    }

    res.json({
      message: 'Mission updated successfully',
      mission
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete mission
export const deleteMission = async (req, res) => {
  try {
    const mission = await Mission.findByIdAndDelete(req.params.id);
    
    if (!mission) {
      return res.status(404).json({ message: 'Mission not found' });
    }

    // Remove mission from skill's missions array
    await Skill.findByIdAndUpdate(
      mission.skillId,
      { $pull: { missions: mission._id } }
    );

    res.json({ message: 'Mission deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};



// Get statistics
export const getStatistics = async (req, res) => {
  try {
    const totalSkills = await Skill.countDocuments();
    const totalMissions = await Mission.countDocuments();
    const activeSkills = await Skill.countDocuments({ isActive: true });
    
    const missionsByType = await Mission.aggregate([
      {
        $group: {
          _id: '$type',
          count: { $sum: 1 }
        }
      }
    ]);

    const skillsByCategory = await Skill.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 }
        }
      }
    ]);

    res.json({
      statistics: {
        totalSkills,
        totalMissions,
        activeSkills,
        missionsByType,
        skillsByCategory
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// ==================== USER MANAGEMENT ====================

// Get all users
export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select('-password')
      .sort({ createdAt: -1 });
    
    res.json({ users, total: users.length });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get user by ID
export const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ user });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update user
export const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    // Don't allow password updates through this endpoint
    delete updates.password;

    const user = await User.findByIdAndUpdate(
      id,
      updates,
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ message: 'User updated successfully', user });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete user
export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findByIdAndDelete(id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Reset user password
export const resetUserPassword = async (req, res) => {
  try {
    const { id } = req.params;
    const { newPassword } = req.body;

    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.password = newPassword;
    await user.save();

    res.json({ message: 'Password reset successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get user statistics
export const getUserStatistics = async (req, res) => {
  try {
    const { id } = req.params;
    
    const user = await User.findById(id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Get user's mission progress
    const UserMission = (await import('../models/UserMission.js')).default;
    const completedMissions = await UserMission.countDocuments({
      userId: id,
      status: 'completed'
    });

    const inProgressMissions = await UserMission.countDocuments({
      userId: id,
      status: 'in_progress'
    });

    res.json({
      user,
      statistics: {
        completedMissions,
        inProgressMissions,
        totalXP: user.totalXP,
        level: user.level,
        streak: user.streak
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
