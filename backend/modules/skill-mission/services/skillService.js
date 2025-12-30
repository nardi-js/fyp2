import Skill from '../models/Skill.js';
import Mission from '../models/Mission.js';
import User from '../../user-personalization/models/User.js';
import { MISSION_STATUS } from '../../../constants/index.js';

/**
 * Skill Service
 * Business logic for skill operations
 */

export const skillService = {
  // Get all skills
  async getAllSkills(filters = {}) {
    const { search, difficulty, category } = filters;
    const query = { isActive: true };

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    if (difficulty) {
      query.difficulty = difficulty;
    }

    if (category) {
      if (Array.isArray(category)) {
        query.category = { $in: category };
      } else {
        query.category = category;
      }
    }

    const skills = await Skill.find(query)
      .populate('prerequisites')
      .populate('relatedSkills')
      .sort({ order: 1, createdAt: -1 });
    return skills;
  },

  // Get all skills with user progress
  async getAllSkillsWithProgress(userId, filters = {}) {
    const skills = await this.getAllSkills(filters);
    const user = await User.findById(userId);

    const skillsWithProgress = await Promise.all(skills.map(async (skill) => {
      const missions = await Mission.find({ skillId: skill._id });
      const userMissions = await Mission.find({
        userId,
        missionId: { $in: missions.map(m => m._id) }
      });

      const completedMissions = userMissions.filter(um => um.status === 'completed').length;
      const progress = missions.length > 0 ? (completedMissions / missions.length) * 100 : 0;

      const isActive = user.activeSkills.some(s => s.toString() === skill._id.toString());
      const isCompleted = user.completedSkills.some(s => s.skillId.toString() === skill._id.toString());

      return {
        ...skill.toObject(),
        progress,
        isActive,
        isCompleted,
        totalMissions: missions.length
      };
    }));

    return skillsWithProgress;
  },

  // Get skill by ID
  async getSkillById(skillId) {
    const skill = await Skill.findById(skillId);
    if (!skill) {
      throw new Error('Skill not found');
    }
    return skill;
  },

  // Get skill with user progress
  async getSkillWithProgress(skillId, userId) {
    const skill = await Skill.findById(skillId)
      .populate('prerequisites')
      .populate('relatedSkills')
      .populate('missions');

    if (!skill) {
      throw new Error('Skill not found');
    }

    const user = await User.findById(userId);
    const isActive = user.activeSkills.some(s => s.toString() === skill._id.toString());
    const isCompleted = user.completedSkills.some(s => s.skillId.toString() === skill._id.toString());

    const userMissions = await Mission.find({
      userId,
      missionId: { $in: skill.missions.map(m => m._id) }
    });

    const completedMissions = userMissions.filter(um => um.status === 'completed').length;
    const progress = skill.missions.length > 0 ? (completedMissions / skill.missions.length) * 100 : 0;

    // Add isCompleted flag to prerequisites
    const prerequisitesWithStatus = skill.prerequisites.map(prereq => ({
      ...prereq.toObject(),
      isCompleted: user.completedSkills.some(s => s.skillId.toString() === prereq._id.toString())
    }));

    // Add isCompleted flag to related skills
    const relatedSkillsWithStatus = skill.relatedSkills.map(related => ({
      ...related.toObject(),
      isCompleted: user.completedSkills.some(s => s.skillId.toString() === related._id.toString())
    }));

    return {
      ...skill.toObject(),
      isActive,
      isCompleted,
      progress,
      prerequisites: prerequisitesWithStatus,
      relatedSkills: relatedSkillsWithStatus
    };
  },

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
