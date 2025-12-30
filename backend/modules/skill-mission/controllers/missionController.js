import * as missionService from '../services/missionService.js';
import { asyncHandler } from '../../../utils/asyncHandler.js';
import { successResponse, errorResponse, notFoundResponse } from '../../../utils/responseHelper.js';
import checkAndAwardAchievements from '../../../utils/achievementHelper.js';
import Mission from '../models/Mission.js';
import UserMission from '../models/UserMission.js';
import User from '../../user-personalization/models/User.js';
import Skill from '../models/Skill.js';

/**
 * Mission Controller
 * Handles HTTP requests for mission operations
 * 
 * @module missionController
 */

export const getMissionsBySkill = asyncHandler(async (req, res) => {
  const missions = await Mission.find({ skillId: req.params.skillId }).sort('order');
  
  const userMissions = await UserMission.find({
    userId: req.userId,
    missionId: { $in: missions.map(m => m._id) }
  });

  // Auto-check if skill should be completed
  const user = await User.findById(req.userId);
  const skill = await Skill.findById(req.params.skillId);
  
  if (skill && user) {
    const allCompleted = userMissions.length === missions.length && 
                        userMissions.every(um => um.status === 'completed');
    
    if (allCompleted && !user.completedSkills.some(cs => cs.skillId.toString() === skill._id.toString())) {
      user.completedSkills.push({
        skillId: skill._id,
        completedAt: new Date(),
        xpEarned: skill.xpReward
      });
      
      user.activeSkills = user.activeSkills.filter(s => s.toString() !== skill._id.toString());
      user.addXP(skill.xpReward);
      await user.save();
      
      await checkAndAwardAchievements(user);
    }
  }

  const userMissionMap = {};
  userMissions.forEach(um => {
    userMissionMap[um.missionId.toString()] = um;
  });

  const missionsWithStatus = missions.map(mission => {
    const userMission = userMissionMap[mission._id.toString()];
    return {
      ...mission.toObject(),
      status: userMission?.status || 'locked',
      attempts: userMission?.attempts || 0,
      score: userMission?.score || 0,
      monsterDefeated: userMission?.monsterDefeated || false
    };
  });

  successResponse(res, { missions: missionsWithStatus });
});

export const getMissionById = asyncHandler(async (req, res) => {
  const mission = await Mission.findById(req.params.id);
  if (!mission) {
    return notFoundResponse(res, 'Mission not found');
  }

  const userMission = await UserMission.findOne({
    userId: req.userId,
    missionId: mission._id
  });

  successResponse(res, {
    mission: {
      ...mission.toObject(),
      status: userMission?.status || 'locked',
      attempts: userMission?.attempts || 0,
      score: userMission?.score || 0
    }
  });
});

export const startMission = asyncHandler(async (req, res) => {
  const userMission = await UserMission.findOne({
    userId: req.userId,
    missionId: req.params.id
  });

  if (!userMission) {
    return notFoundResponse(res, 'Mission not found');
  }

  if (userMission.status === 'locked') {
    return errorResponse(res, 'Mission is locked', 400);
  }

  userMission.status = 'in_progress';
  await userMission.save();

  successResponse(res, { userMission }, 'Mission started');
});

export const submitMission = asyncHandler(async (req, res) => {
  const { answer, success, score: providedScore } = req.body;
  const mission = await Mission.findById(req.params.id);
  
  if (!mission) {
    return notFoundResponse(res, 'Mission not found');
  }

  const userMission = await UserMission.findOne({
    userId: req.userId,
    missionId: mission._id
  });

  if (!userMission) {
    return notFoundResponse(res, 'User mission not found');
  }

    userMission.attempts += 1;
    userMission.userAnswer = answer;

    let isCorrect = false;
    let score = 0;

    // Handle different mission types
    if (mission.type === 'reading' || mission.type === 'coding') {
      // Reading and coding missions are auto-success
      isCorrect = success !== false;
      score = 100;
    } else if (mission.type === 'mcq') {
      // Use provided score from frontend (calculated from correct answers)
      if (providedScore !== undefined) {
        score = providedScore;
        isCorrect = score >= 70; // 70% threshold
      } else {
        // Fallback for old single-question format
        isCorrect = answer === mission.content.correctAnswer;
        score = isCorrect ? 100 : 0;
      }
    } else if (mission.type === 'matching') {
      // Use provided score from frontend if available
      if (providedScore !== undefined) {
        score = providedScore;
        isCorrect = score >= 70; // 70% threshold
      } else {
        // Fallback calculation
        const correctPairs = mission.content.pairs;
        let correctMatches = 0;
        
        Object.keys(answer).forEach(key => {
          const correctPair = correctPairs.find(p => p.left === key);
          if (correctPair && correctPair.right === answer[key]) {
            correctMatches++;
          }
        });
        
        score = (correctMatches / correctPairs.length) * 100;
        isCorrect = score >= 70;
      }
    } else if (mission.type === 'writing') {
      const wordCount = answer.trim().split(/\s+/).length;
      const minWords = mission.content.minWords || 50;
      isCorrect = wordCount >= minWords;
      score = isCorrect ? 100 : (wordCount / minWords) * 100;
    }

    userMission.score = score;

    if (isCorrect) {
      userMission.status = 'completed';
      userMission.completedAt = new Date();
      userMission.monsterDefeated = true;

      const user = await User.findById(req.userId);
      user.addXP(mission.xpReward);
      
      // Track mission completion
      user.completedMissionsCount = (user.completedMissionsCount || 0) + 1;
      
      // Track perfect scores
      if (score === 100) {
        user.perfectMissionsCount = (user.perfectMissionsCount || 0) + 1;
      }
      
      await user.save();

      // Check and award achievements
      const newAchievements = await checkAndAwardAchievements(user);

      const allMissions = await Mission.find({ skillId: mission.skillId }).sort('order');
      const currentIndex = allMissions.findIndex(m => m._id.toString() === mission._id.toString());
      
      if (currentIndex < allMissions.length - 1) {
        const nextMission = allMissions[currentIndex + 1];
        await UserMission.findOneAndUpdate(
          { userId: req.userId, missionId: nextMission._id },
          { status: 'available' },
          { upsert: true }
        );
      }
      
      // Check if ALL missions in this skill are completed
      const skill = await Skill.findById(mission.skillId);
      const userSkillMissions = await UserMission.find({
        userId: req.userId,
        missionId: { $in: allMissions.map(m => m._id) }
      });

      // Important: Check if we have UserMission records for ALL missions
      // AND all of them are completed
      const allCompleted = userSkillMissions.length === allMissions.length && 
                          userSkillMissions.every(um => um.status === 'completed');
      
      let skillCompleted = false;
      
      if (allCompleted && !user.completedSkills.some(cs => cs.skillId.toString() === skill._id.toString())) {
        console.log('✅ Skill completed:', skill.title);
        
        skillCompleted = true;
        
        // Add to completed skills
        user.completedSkills.push({
          skillId: skill._id,
          completedAt: new Date(),
          xpEarned: skill.xpReward
        });
        
        // Remove from active skills
        user.activeSkills = user.activeSkills.filter(s => s.toString() !== skill._id.toString());
        
        // Award skill completion XP
        user.addXP(skill.xpReward);
        await user.save();
        
        // Check achievements again after skill completion
        await checkAndAwardAchievements(user);
      }

      await userMission.save();

    successResponse(res, {
      success: true,
      xpEarned: mission.xpReward,
      score,
      userMission,
      skillCompleted,
      newAchievements: newAchievements.length > 0 ? newAchievements : undefined
    }, 'Mission completed!');
  } else {
    userMission.status = 'failed';
    await userMission.save();

    successResponse(res, {
      success: false,
      score,
      userMission
    }, 'Mission failed. Try again!');
  }
});

export const retryMission = asyncHandler(async (req, res) => {
  const userMission = await UserMission.findOne({
    userId: req.userId,
    missionId: req.params.id
  });

  if (!userMission) {
    return notFoundResponse(res, 'Mission not found');
  }

  userMission.status = 'available';
  userMission.userAnswer = null;
  await userMission.save();

  successResponse(res, { userMission }, 'Mission reset for retry');
});
