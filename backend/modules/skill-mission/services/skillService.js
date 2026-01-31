import Skill from "../models/Skill.js";
import Mission from "../models/Mission.js";
import User from "../../user-personalization/models/User.js";
import UserMission from "../models/UserMission.js";
import { MISSION_STATUS } from "../../../constants/index.js";
import { NotFoundError, ConflictError } from "../../../utils/asyncHandler.js";
import { mergeProfileKeywords } from "../utils/profileKeywords.js";

/**
 * Skill Service
 * Handles all skill-related business logic with optimized database queries
 *
 * @module skillService
 */

/**
 * Get all active skills with optional filtering
 * @param {Object} filters - Filter criteria (search, difficulty, category)
 * @returns {Promise<Array>} List of skills
 */
export async function getAllSkills(filters = {}) {
  const { search, difficulty, category } = filters;
  const query = { isActive: true };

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
    .select(
      "title description category difficulty prerequisites duration xpReward icon color missions isActive aliases searchTerms tags keywords createdAt",
    )
    .populate("prerequisites", "title icon difficulty")
    .sort({ createdAt: -1 })
    .lean();

  return skills;
}

/**
 * Get all skills with user progress (optimized with minimal queries)
 * @param {string} userId - User ID
 * @param {Object} filters - Filter criteria
 * @returns {Promise<Array>} Skills with progress data
 */
export async function getAllSkillsWithProgress(userId, filters = {}) {
  // Parallel fetch of skills and user data
  const [skills, user] = await Promise.all([
    getAllSkills(filters),
    User.findById(userId).select("activeSkills completedSkills").lean(),
  ]);

  if (!user) {
    throw new NotFoundError("User not found");
  }

  // Get all missions and user progress in parallel
  const skillIds = skills.map((s) => s._id);
  const [missions, userMissions] = await Promise.all([
    Mission.find({ skillId: { $in: skillIds } })
      .select("skillId")
      .lean(),
    UserMission.find({
      userId,
      status: "completed",
    })
      .select("missionId")
      .lean(),
  ]);

  // Group missions by skill for O(1) lookup
  const missionsBySkill = missions.reduce((acc, mission) => {
    const skillId = mission.skillId.toString();
    acc[skillId] = (acc[skillId] || 0) + 1;
    return acc;
  }, {});

  // Create set of completed mission IDs for O(1) lookup
  const completedMissionIds = new Set(
    userMissions.map((um) => um.missionId.toString()),
  );

  // Group completed missions by skill
  const completedBySkill = missions.reduce((acc, mission) => {
    if (completedMissionIds.has(mission._id.toString())) {
      const skillId = mission.skillId.toString();
      acc[skillId] = (acc[skillId] || 0) + 1;
    }
    return acc;
  }, {});

  // Map progress to skills
  return skills.map((skill) => {
    const skillId = skill._id.toString();
    const totalMissions = missionsBySkill[skillId] || 0;
    const completed = completedBySkill[skillId] || 0;
    const progress = totalMissions > 0 ? (completed / totalMissions) * 100 : 0;

    return {
      ...skill,
      progress: Math.round(progress),
      isActive: user.activeSkills?.some((s) => s.toString() === skillId),
      isCompleted: user.completedSkills?.some(
        (s) => s.skillId?.toString() === skillId,
      ),
      totalMissions,
      completedMissions: completed,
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
    throw new NotFoundError("Skill not found");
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
  // Parallel fetch of skill and user data
  const [skill, user] = await Promise.all([
    Skill.findById(skillId)
      .populate("prerequisites", "title icon difficulty")
      .populate("relatedSkills", "title icon difficulty")
      .populate("missions", "title type difficulty order")
      .lean(),
    User.findById(userId).select("activeSkills completedSkills").lean(),
  ]);

  if (!skill) {
    throw new NotFoundError("Skill not found");
  }

  if (!user) {
    throw new NotFoundError("User not found");
  }

  // Get user mission progress
  const userMissions = await UserMission.find({
    userId,
    missionId: { $in: skill.missions.map((m) => m._id) },
    status: "completed",
  })
    .select("missionId")
    .lean();

  const completedMissions = userMissions.length;
  const progress =
    skill.missions.length > 0 ?
      Math.round((completedMissions / skill.missions.length) * 100)
    : 0;

  const skillIdStr = skillId.toString();
  const isActive = user.activeSkills?.some((s) => s.toString() === skillIdStr);
  const isCompleted = user.completedSkills?.some(
    (s) => s.skillId?.toString() === skillIdStr,
  );

  // Add completion status to prerequisites and related skills
  const prerequisitesWithStatus =
    skill.prerequisites?.map((prereq) => ({
      ...prereq,
      isCompleted: user.completedSkills?.some(
        (s) => s.skillId?.toString() === prereq._id.toString(),
      ),
    })) || [];

  const relatedSkillsWithStatus =
    skill.relatedSkills?.map((related) => ({
      ...related,
      isCompleted: user.completedSkills?.some(
        (s) => s.skillId?.toString() === related._id.toString(),
      ),
    })) || [];

  return {
    ...skill,
    isActive,
    isCompleted,
    progress,
    completedMissions,
    totalMissions: skill.missions.length,
    prerequisites: prerequisitesWithStatus,
    relatedSkills: relatedSkillsWithStatus,
  };
}

/**
 * Activate/take a skill for user
 * @param {string} userId - User ID
 * @param {string} skillId - Skill ID
 * @returns {Promise<Object>} Result message and skill
 */
export async function takeSkill(userId, skillId) {
  const [user, skill] = await Promise.all([
    User.findById(userId),
    Skill.findById(skillId).lean(),
  ]);

  if (!skill) {
    throw new NotFoundError("Skill not found");
  }

  if (!user) {
    throw new NotFoundError("User not found");
  }

  // Check if already taken
  const alreadyTaken = user.activeSkills?.some((s) => s.toString() === skillId);
  if (alreadyTaken) {
    throw new ConflictError("Skill already activated");
  }

  // Add skill to user's active skills
  user.activeSkills = user.activeSkills || [];
  user.activeSkills.push(skillId);
  await user.save();

  // Unlock first mission
  const firstMission = await Mission.findOne({ skillId }).sort({ order: 1 });
  if (firstMission) {
    await UserMission.findOneAndUpdate(
      { userId, missionId: firstMission._id },
      { status: MISSION_STATUS.AVAILABLE },
      { upsert: true, new: true },
    );
  }

  return {
    message: "Skill activated successfully",
    skill,
  };
}

/**
 * Update skill progress for a user
 * @param {string} userId - User ID
 * @param {string} skillId - Skill ID
 * @param {number} progress - Progress percentage (0-100)
 * @returns {Promise<Object>} Updated progress data
 */
export async function updateSkillProgress(userId, skillId, progress) {
  const user = await User.findById(userId);

  if (!user) {
    throw new NotFoundError("User not found");
  }

  // Check if skill is completed
  if (progress >= 100) {
    const alreadyCompleted = user.completedSkills?.some(
      (s) => s.skillId?.toString() === skillId,
    );

    if (!alreadyCompleted) {
      const skill = await Skill.findById(skillId).select(
        "title description category aliases tags keywords searchTerms",
      );

      user.completedSkills = user.completedSkills || [];
      user.completedSkills.push({
        skillId,
        completedAt: new Date(),
      });

      if (skill) {
        mergeProfileKeywords(user, skill);
      }
      await user.save();
    }
  }

  return {
    progress,
    completed: progress >= 100,
  };
}

/**
 * Create a new skill (admin only)
 * @param {Object} skillData - Skill data
 * @returns {Promise<Object>} Created skill
 */
export async function createSkill(skillData) {
  const skill = await Skill.create(skillData);
  return skill;
}

/**
 * Update existing skill (admin only)
 * @param {string} skillId - Skill ID
 * @param {Object} updateData - Data to update
 * @returns {Promise<Object>} Updated skill
 */
export async function updateSkill(skillId, updateData) {
  const skill = await Skill.findByIdAndUpdate(skillId, updateData, {
    new: true,
    runValidators: true,
  });

  if (!skill) {
    throw new NotFoundError("Skill not found");
  }

  return skill;
}

/**
 * Delete skill and related missions (admin only)
 * @param {string} skillId - Skill ID
 * @returns {Promise<Object>} Deletion result
 */
export async function deleteSkill(skillId) {
  const skill = await Skill.findByIdAndDelete(skillId);

  if (!skill) {
    throw new NotFoundError("Skill not found");
  }

  // Delete related missions and user mission records in parallel
  await Promise.all([
    Mission.deleteMany({ skillId }),
    UserMission.deleteMany({
      missionId: { $in: skill.missions },
    }),
  ]);

  return {
    message: "Skill and related missions deleted successfully",
  };
}
