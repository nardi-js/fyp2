import Skill from '../models/Skill.js';
import Mission from '../models/Mission.js';
import User from '../../user-personalization/models/User.js';
import UserMission from '../models/UserMission.js';
import { MISSION_STATUS } from '../../../constants/index.js';
import { NotFoundError, ConflictError } from '../../../utils/asyncHandler.js';

/**
 * Skill Service
 * Handles all skill-related business logic
 * 
 * @module skillService
 */

/**
 * Get all active skills with optional filtering
 * @param {Object} filters - Filter criteria
 * @returns {Promise<Array>} List of skills
 */
export async function getAllSkills(filters = {}) {
  const { search, difficulty, category } = filters;
  const query = { isActive: true };

  // Text search using indexed field
  if (search) {
    query.$text = { $search: search };
  }

  if (difficulty) {
    query.difficulty = difficulty;
  }

  if (category) {
    query.category = Array.isArray(category) ? { $in: category } : category;
  }

  const skills = await Skill.find(query)
    .select('-__v')
    .populate('prerequisites', 'title icon difficulty')
    .populate('relatedSkills', 'title icon difficulty')
    .sort({ createdAt: -1 })
    .lean();
    
  return skills;
},

/**
 * Get all skills with user progress
 * @param {string} userId - User ID
 * @param {Object} filters - Filter criteria
 * @returns {Promise<Array>} Skills with progress data
 */
export async function getAllSkillsWithProgress(userId, filters = {}) {
  const [skills, user] = await Promise.all([
    getAllSkills(filters),
    User.findById(userId).select('activeSkills completedSkills').lean()
  ]);

  if (!user) {
    throw new NotFoundError('User not found');
  }

  // Get all mission IDs for these skills
  const skillIds = skills.map(s => s._id);
  const [missions, userMissions] = await Promise.all([
    Mission.find({ skillId: { $in: skillIds } }).select('skillId').lean(),
    UserMission.find({ 
      userId, 
      missionId: { $in: missions.map(m => m._id) },
      status: 'completed'
    }).select('missionId').lean()
  ]);

  // Group missions by skillId
  const missionsBySkill = missions.reduce((acc, mission) => {
    const skillId = mission.skillId.toString();
    acc[skillId] = (acc[skillId] || 0) + 1;
    return acc;
  }, {});

  // Group completed missions by skillId
  const completedBySkill = userMissions.reduce((acc, um) => {
    const mission = missions.find(m => m._id.toString() === um.missionId.toString());
    if (mission) {
      const skillId = mission.skillId.toString();
      acc[skillId] = (acc[skillId] || 0) + 1;
    }
    return acc;
  }, {});

  // Map progress to skills
  return skills.map(skill => {
    const skillId = skill._id.toString();
    const totalMissions = missionsBySkill[skillId] || 0;
    const completed = completedBySkill[skillId] || 0;
    const progress = totalMissions > 0 ? (completed / totalMissions) * 100 : 0;

    return {
      ...skill,
      progress: Math.round(progress),
      isActive: user.activeSkills?.some(s => s.toString() === skillId),
      isCompleted: user.completedSkills?.some(s => s.skillId?.toString() === skillId),
      totalMissions,
      completedMissions: completed
    };
  });
}

/**
 * Get skill by ID
 * @param {string} skillId - Skill ID
 * @returns {Promise<Object>} Skill data
 */
export async function getSkillById(skillId) {
  const skill = await Skill.findById(skillId).lean();
  
  if (!skill) {
    throw new NotFoundError('Skill not found');
  }
  
  return skill;
}

/**
 * Get skill detail with user progress
 * @param {string} skillId - Skill ID
 * @param {string} userId - User ID
 * @returns {Promise<Object>} Skill with progress data
 */
export async function getSkillWithProgress(skillId, userId) {
  const [skill, user] = await Promise.all([
    Skill.findById(skillId)
      .populate('prerequisites', 'title icon difficulty')
      .populate('relatedSkills', 'title icon difficulty')
      .populate('missions', 'title type difficulty order')
      .lean(),
    User.findById(userId).select('activeSkills completedSkills').lean()
  ]);

  if (!skill) {
    throw new NotFoundError('Skill not found');
  }

  if (!user) {
    throw new NotFoundError('User not found');
  }

  // Get user mission progress
  const userMissions = await UserMission.find({
    userId,
    missionId: { $in: skill.missions.map(m => m._id) },
    status: 'completed'
  }).select('missionId').lean();

  const completedMissions = userMissions.length;
  const progress = skill.missions.length > 0 
    ? Math.round((completedMissions / skill.missions.length) * 100) 
    : 0;

  const skillId Str = skillId.toString();
  const isActive = user.activeSkills?.some(s => s.toString() === skillIdStr);
  const isCompleted = user.completedSkills?.some(s => s.skillId?.toString() === skillIdStr);

  // Add completion status to prerequisites and related skills
  const prerequisitesWithStatus = skill.prerequisites?.map(prereq => ({
    ...prereq,
    isCompleted: user.completedSkills?.some(s => s.skillId?.toString() === prereq._id.toString())
  })) || [];

  const relatedSkillsWithStatus = skill.relatedSkills?.map(related => ({
    ...related,
    isCompleted: user.completedSkills?.some(s => s.skillId?.toString() === related._id.toString())
  })) || [];

  return {
    ...skill,
    isActive,
    isCompleted,
    progress,
    completedMissions,
    totalMissions: skill.missions.length,
    prerequisites: prerequisitesWithStatus,
    relatedSkills: relatedSkillsWithStatus
  };
}

  // Take/activate skill
  async takeSkill(userId, skillId) {
    const user = await User.findById(userId);
    const skill = await Skill.findById(skillId);

    if (!skill) {
      throw new Error('Skill not found');
    }

    // Check if already taken
    const alreadyTaken = user.skills.some(s => s.skill.toString() === skillId);
    if (alreadyTaken) {
      throw new Error('Skill already activated');
    }

    // Add skill to user
    user.skills.push({
      skill: skillId,
      progress: 0,
      startedAt: new Date(),
    });

    await user.save();

    // Unlock first mission
    const firstMission = await Mission.findOne({ skill: skillId }).sort({ order: 1 });
    if (firstMission) {
      firstMission.status = MISSION_STATUS.AVAILABLE;
      await firstMission.save();
    }

    return { message: 'Skill activated successfully', skill };
  },

  // Update skill progress
  async updateSkillProgress(userId, skillId, progress) {
    const user = await User.findById(userId);
    const userSkill = user.skills.find(s => s.skill.toString() === skillId);

    if (!userSkill) {
      throw new Error('Skill not found in user profile');
    }

    userSkill.progress = progress;

    if (progress >= 100) {
      userSkill.completedAt = new Date();
    }

    await user.save();
    return userSkill;
  },

  // Create skill (admin)
  async createSkill(skillData) {
    const skill = await Skill.create(skillData);
    return skill;
  },

  // Update skill (admin)
  async updateSkill(skillId, updateData) {
    const skill = await Skill.findByIdAndUpdate(
      skillId,
      updateData,
      { new: true, runValidators: true }
    );

    if (!skill) {
      throw new Error('Skill not found');
    }

    return skill;
  },

  // Delete skill (admin)
  async deleteSkill(skillId) {
    const skill = await Skill.findByIdAndDelete(skillId);
    if (!skill) {
      throw new Error('Skill not found');
    }

    // Also delete related missions
    await Mission.deleteMany({ skill: skillId });

    return { message: 'Skill and related missions deleted successfully' };
  },
};

export default skillService;
