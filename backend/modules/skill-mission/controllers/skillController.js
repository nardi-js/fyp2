import * as skillService from '../services/skillService.js';
import { asyncHandler } from '../../../utils/asyncHandler.js';
import { successResponse, errorResponse, notFoundResponse } from '../../../utils/responseHelper.js';
import checkAndAwardAchievements from '../../../utils/achievementHelper.js';
import Skill from '../models/Skill.js';
import User from '../../user-personalization/models/User.js';
import Mission from '../models/Mission.js';
import UserMission from '../models/UserMission.js';
import { ensureRecommendations } from '../services/recommendationService.js';

/**
 * Skill Controller
 * Handles HTTP requests for skill operations
 * 
 * @module skillController
 */

export const getAllSkills = asyncHandler(async (req, res) => {
  const { search, category } = req.query;
  const [skills, recommendations] = await Promise.all([
    skillService.getAllSkillsWithProgress(req.userId, { search, category }),
    ensureRecommendations(req.userId),
  ]);

  const recommendedSkillIds = new Set(
    (recommendations?.skills || []).map((item) => item.skillId?.toString?.())
  );

  const skillsWithFlags = skills.map((skill) => ({
    ...skill,
    isRecommended: recommendedSkillIds.has(skill._id.toString()),
  }));

  successResponse(res, {
    skills: skillsWithFlags,
    recommendedSkills: recommendations?.skills || [],
    recommendedCategories: recommendations?.categories || [],
    recommendationProfileText: recommendations?.profileText || null,
  });
});

export const getRecommendedSkills = asyncHandler(async (req, res) => {
  const recommendations = await ensureRecommendations(req.userId);
  const recommendedSkills = recommendations?.skills || [];

  const skillsById = new Map();
  if (recommendedSkills.length > 0) {
    const skillDocs = await Skill.find({
      _id: { $in: recommendedSkills.map((item) => item.skillId) }
    }).lean();
    skillDocs.forEach((skill) => {
      skillsById.set(skill._id.toString(), skill);
    });
  }

  const ordered = recommendedSkills.map((item) => {
    const skill = skillsById.get(item.skillId?.toString?.());
    return skill
      ? { ...skill, recommendation: { score: item.score, reasons: item.reasons } }
      : null;
  }).filter(Boolean);

  successResponse(res, { skills: ordered });
});

export const getSkillById = asyncHandler(async (req, res) => {
  const skillWithProgress = await skillService.getSkillWithProgress(req.params.id, req.userId);
  successResponse(res, { skill: skillWithProgress });
});

export const takeSkill = asyncHandler(async (req, res) => {
  const skill = await Skill.findById(req.params.id).populate('prerequisites');
  if (!skill) {
    return notFoundResponse(res, 'Skill not found');
  }

  const user = await User.findById(req.userId);

  if (user.activeSkills.includes(skill._id)) {
    return errorResponse(res, 'Skill already active', 400);
  }

  // Check if all prerequisites are completed
  if (skill.prerequisites && skill.prerequisites.length > 0) {
    const incompletedPrereqs = [];
    for (const prereq of skill.prerequisites) {
      const isCompleted = user.completedSkills.some(
        cs => cs.skillId.toString() === prereq._id.toString()
      );
      if (!isCompleted) {
        incompletedPrereqs.push(prereq.title);
      }
    }
    
    if (incompletedPrereqs.length > 0) {
      return errorResponse(res, `You must complete these skills first: ${incompletedPrereqs.join(', ')}`, 400);
    }
  }

  user.activeSkills.push(skill._id);
  await user.save();

  // Check for "Skill Starter" achievement
  const newAchievements = await checkAndAwardAchievements(user);

  const missions = await Mission.find({ skillId: skill._id }).sort('order');
  
  // Batch check existing missions
  const existingUserMissions = await UserMission.find({
    userId: req.userId,
    missionId: { $in: missions.map(m => m._id) }
  });

  const existingMissionIds = new Set(existingUserMissions.map(um => um.missionId.toString()));
  
  // Bulk insert new missions
  const newUserMissions = missions
    .filter(mission => !existingMissionIds.has(mission._id.toString()))
    .map((mission, index) => ({
      userId: req.userId,
      missionId: mission._id,
      status: index === 0 ? 'available' : 'locked'
    }));

  if (newUserMissions.length > 0) {
    await UserMission.insertMany(newUserMissions);
  }

  // Check if skill should be auto-completed (all missions already done)
  const allUserMissions = await UserMission.find({
    userId: req.userId,
    missionId: { $in: missions.map(m => m._id) }
  });
  
  const allCompleted = allUserMissions.length === missions.length && 
                      allUserMissions.every(um => um.status === 'completed');
  
  if (allCompleted && !user.completedSkills.some(cs => cs.skillId.toString() === skill._id.toString())) {
    user.completedSkills.push({
      skillId: skill._id,
      completedAt: new Date(),
      xpEarned: skill.xpReward
    });
    user.addXP(skill.xpReward);
    
    user.activeSkills = user.activeSkills.filter(s => s.toString() !== skill._id.toString());
    await user.save();
    
    await checkAndAwardAchievements(user);
  }

  successResponse(res, {
    skill,
    newAchievements: newAchievements.length > 0 ? newAchievements : undefined
  }, 'Skill activated successfully');
});
