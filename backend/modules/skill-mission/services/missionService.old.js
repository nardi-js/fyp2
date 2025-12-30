import Mission from '../models/Mission.js';
import UserMission from '../models/UserMission.js';
import User from '../../user-personalization/models/User.js';
import { userService } from '../../user-personalization/services/userService.js';
import { XP_REWARDS, MISSION_STATUS } from '../../../constants/index.js';

/**
 * Mission Service
 * Business logic for mission operations
 */

export const missionService = {
  // Get missions by skill
  async getMissionsBySkill(skillId, userId) {
    const missions = await Mission.find({ skill: skillId }).sort({ order: 1 });
    
    // Get user's mission progress
    const userMissions = await UserMission.find({
      user: userId,
      mission: { $in: missions.map(m => m._id) }
    });

    // Map user progress to missions
    const missionsWithProgress = missions.map(mission => {
      const userMission = userMissions.find(
        um => um.mission.toString() === mission._id.toString()
      );

      return {
        ...mission.toObject(),
        status: userMission?.status || MISSION_STATUS.LOCKED,
        score: userMission?.score,
        attempts: userMission?.attempts || 0,
        completedAt: userMission?.completedAt,
      };
    });

    return missionsWithProgress;
  },

  // Get mission by ID
  async getMissionById(missionId, userId) {
    const mission = await Mission.findById(missionId).populate('skill');
    if (!mission) {
      throw new Error('Mission not found');
    }

    const userMission = await UserMission.findOne({
      user: userId,
      mission: missionId,
    });

    return {
      mission: mission.toObject(),
      status: userMission?.status || MISSION_STATUS.LOCKED,
      score: userMission?.score,
      attempts: userMission?.attempts || 0,
    };
  },

  // Start mission
  async startMission(userId, missionId) {
    const mission = await Mission.findById(missionId);
    if (!mission) {
      throw new Error('Mission not found');
    }

    // Check if already started
    let userMission = await UserMission.findOne({
      user: userId,
      mission: missionId,
    });

    if (!userMission) {
      userMission = await UserMission.create({
        user: userId,
        mission: missionId,
        status: MISSION_STATUS.IN_PROGRESS,
        startedAt: new Date(),
      });
    } else if (userMission.status !== MISSION_STATUS.COMPLETED) {
      userMission.status = MISSION_STATUS.IN_PROGRESS;
      userMission.startedAt = new Date();
      await userMission.save();
    }

    return userMission;
  },

  // Submit mission
  async submitMission(userId, missionId, submissionData) {
    const { answer, success, score } = submissionData;

    const mission = await Mission.findById(missionId);
    if (!mission) {
      throw new Error('Mission not found');
    }

    let userMission = await UserMission.findOne({
      user: userId,
      mission: missionId,
    });

    if (!userMission) {
      userMission = await UserMission.create({
        user: userId,
        mission: missionId,
      });
    }

    // Update user mission
    userMission.answer = answer;
    userMission.score = score || 0;
    userMission.attempts = (userMission.attempts || 0) + 1;
    userMission.status = success ? MISSION_STATUS.COMPLETED : MISSION_STATUS.IN_PROGRESS;

    if (success) {
      userMission.completedAt = new Date();
    }

    await userMission.save();

    // Award XP
    let xpEarned = mission.xpReward || XP_REWARDS.MISSION_COMPLETE;
    if (score >= 100) {
      xpEarned += XP_REWARDS.PERFECT_SCORE;
    }

    const xpResult = await userService.addXP(userId, xpEarned);

    // Unlock next mission
    if (success) {
      await this.unlockNextMission(mission.skill, mission.order);
    }

    return {
      success,
      score,
      xpEarned,
      leveledUp: xpResult.leveledUp,
      newLevel: xpResult.level,
    };
  },

  // Unlock next mission
  async unlockNextMission(skillId, currentOrder) {
    const nextMission = await Mission.findOne({
      skill: skillId,
      order: currentOrder + 1,
    });

    if (nextMission && nextMission.status === MISSION_STATUS.LOCKED) {
      nextMission.status = MISSION_STATUS.AVAILABLE;
      await nextMission.save();
    }
  },

  // Create mission (admin)
  async createMission(missionData) {
    const mission = await Mission.create(missionData);
    return mission;
  },

  // Update mission (admin)
  async updateMission(missionId, updateData) {
    const mission = await Mission.findByIdAndUpdate(
      missionId,
      updateData,
      { new: true, runValidators: true }
    );

    if (!mission) {
      throw new Error('Mission not found');
    }

    return mission;
  },

  // Delete mission (admin)
  async deleteMission(missionId) {
    const mission = await Mission.findByIdAndDelete(missionId);
    if (!mission) {
      throw new Error('Mission not found');
    }

    // Also delete user mission records
    await UserMission.deleteMany({ mission: missionId });

    return { message: 'Mission deleted successfully' };
  },
};

export default missionService;
