import Admin from '../models/Admin.js';
import Skill from '../../skill-mission/models/Skill.js';
import Mission from '../../skill-mission/models/Mission.js';
import UserMission from '../../skill-mission/models/UserMission.js';
import User from '../models/User.js';
import jwt from 'jsonwebtoken';
import { AuthenticationError, NotFoundError, ValidationError } from '../../../utils/asyncHandler.js';

/**
 * Admin Authentication
 */
export async function login(email, password) {
  const admin = await Admin.findOne({ email });
  if (!admin) {
    throw new AuthenticationError('Invalid credentials');
  }

  const isValidPassword = await admin.comparePassword(password);
  if (!isValidPassword) {
    throw new AuthenticationError('Invalid credentials');
  }

  const token = jwt.sign(
    { adminId: admin._id, role: admin.role },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );

  return {
    token,
    admin: {
      id: admin._id,
      email: admin.email,
      name: admin.name,
      role: admin.role
    }
  };
}

/**
 * Get admin profile
 */
export async function getProfile(adminId) {
  const admin = await Admin.findById(adminId).select('-password').lean();
  if (!admin) {
    throw new NotFoundError('Admin not found');
  }
  return admin;
}

/**
 * Skill Management
 */
export async function getAllSkills() {
  const skills = await Skill.find()
    .select(
      'title description category difficulty duration xpReward icon color prerequisites relatedSkills sources isActive createdAt'
    )
    .sort('-createdAt')
    .lean();

  // Get mission counts in parallel
  const skillIds = skills.map(s => s._id);
  const missionCounts = await Mission.aggregate([
    { $match: { skillId: { $in: skillIds } } },
    { $group: { _id: '$skillId', count: { $sum: 1 } } }
  ]);

  const countMap = new Map(missionCounts.map(c => [c._id.toString(), c.count]));

  return skills.map(skill => ({
    ...skill,
    missionCount: countMap.get(skill._id.toString()) || 0
  }));
}

export async function createSkill(skillData) {
  const {
    title,
    description,
    category,
    difficulty,
    prerequisites,
    duration,
    xpReward,
    tags,
    keywords,
    icon,
    color,
    relatedSkills,
    sources
  } = skillData;

  const skill = await Skill.create({
    title,
    description,
    category,
    difficulty,
    prerequisites: prerequisites || [],
    duration,
    xpReward,
    tags: Array.isArray(tags) ? tags : [],
    keywords: Array.isArray(keywords) ? keywords : [],
    icon: icon || '⚔️',
    color: color || '#3b82f6',
    relatedSkills: relatedSkills || [],
    sources: Array.isArray(sources) ? sources : []
  });

  return skill;
}

export async function updateSkill(skillId, updates) {
  const skill = await Skill.findByIdAndUpdate(
    skillId,
    updates,
    { new: true, runValidators: true }
  ).lean();

  if (!skill) {
    throw new NotFoundError('Skill not found');
  }

  return skill;
}

export async function deleteSkill(skillId) {
  const skill = await Skill.findByIdAndDelete(skillId);
  
  if (!skill) {
    throw new NotFoundError('Skill not found');
  }

  // Delete associated missions
  await Mission.deleteMany({ skillId: skill._id });

  return { message: 'Skill and associated missions deleted successfully' };
}

/**
 * Mission Management
 */
export async function getAllMissions({ skillId = null, summary = false } = {}) {
  const query = skillId ? { skillId } : {};

  let missionQuery = Mission.find(query).populate('skillId', 'title category');

  if (summary) {
    missionQuery = missionQuery.select(
      'title description type skillId order xpReward difficulty'
    );
  }

  const missions = await missionQuery.sort('skillId order').lean();

  return missions;
}

export async function getMission(missionId) {
  const mission = await Mission.findById(missionId)
    .populate('skillId', 'title category')
    .lean();

  if (!mission) {
    throw new NotFoundError('Mission not found');
  }

  return mission;
}

export async function createMission(missionData) {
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
  } = missionData;

  // Verify skill exists
  const skill = await Skill.findById(skillId);
  if (!skill) {
    throw new NotFoundError('Skill not found');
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

  return mission;
}

export async function updateMission(missionId, updates) {
  const mission = await Mission.findByIdAndUpdate(
    missionId,
    updates,
    { new: true, runValidators: true }
  ).lean();

  if (!mission) {
    throw new NotFoundError('Mission not found');
  }

  return mission;
}

export async function deleteMission(missionId) {
  const mission = await Mission.findByIdAndDelete(missionId);
  
  if (!mission) {
    throw new NotFoundError('Mission not found');
  }

  // Remove from skill's missions array
  await Skill.findByIdAndUpdate(
    mission.skillId,
    { $pull: { missions: mission._id } }
  );

  return { message: 'Mission deleted successfully' };
}

/**
 * Statistics
 */
export async function getStatistics() {
  const [
    totalSkills,
    totalMissions,
    activeSkills,
    missionsByType,
    skillsByCategory
  ] = await Promise.all([
    Skill.countDocuments(),
    Mission.countDocuments(),
    Skill.countDocuments({ isActive: true }),
    Mission.aggregate([
      { $group: { _id: '$type', count: { $sum: 1 } } }
    ]),
    Skill.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ])
  ]);

  return {
    totalSkills,
    totalMissions,
    activeSkills,
    missionsByType,
    skillsByCategory
  };
}

/**
 * User Management
 */
export async function getAllUsers() {
  const users = await User.find()
    .select('username email level totalXP streak createdAt')
    .sort({ createdAt: -1 })
    .lean();

  return { users, total: users.length };
}

export async function getUserById(userId) {
  const user = await User.findById(userId).select('-password').lean();
  
  if (!user) {
    throw new NotFoundError('User not found');
  }

  return user;
}

export async function updateUser(userId, updates) {
  // Don't allow password updates
  delete updates.password;

  const user = await User.findByIdAndUpdate(
    userId,
    updates,
    { new: true, runValidators: true }
  ).select('-password').lean();

  if (!user) {
    throw new NotFoundError('User not found');
  }

  return user;
}

export async function deleteUser(userId) {
  const user = await User.findByIdAndDelete(userId);

  if (!user) {
    throw new NotFoundError('User not found');
  }

  // Could add cleanup of user's missions, achievements, etc.
  await UserMission.deleteMany({ userId });

  return { message: 'User deleted successfully' };
}

export async function resetUserPassword(userId, newPassword) {
  if (!newPassword || newPassword.length < 6) {
    throw new ValidationError('Password must be at least 6 characters');
  }

  const user = await User.findById(userId);
  if (!user) {
    throw new NotFoundError('User not found');
  }

  user.password = newPassword;
  await user.save();

  return { message: 'Password reset successfully' };
}

export async function getUserStatistics(userId) {
  const [user, completedMissions, inProgressMissions] = await Promise.all([
    User.findById(userId).select('-password').lean(),
    UserMission.countDocuments({ userId, status: 'completed' }),
    UserMission.countDocuments({ userId, status: 'in_progress' })
  ]);

  if (!user) {
    throw new NotFoundError('User not found');
  }

  return {
    user,
    statistics: {
      completedMissions,
      inProgressMissions,
      totalXP: user.totalXP,
      level: user.level,
      streak: user.streak
    }
  };
}
