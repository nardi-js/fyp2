import Mission from "../models/Mission.js";
import UserMission from "../models/UserMission.js";
import User from "../../user-personalization/models/User.js";
import { XP_REWARDS, MISSION_STATUS } from "../../../constants/index.js";
import { NotFoundError } from "../../../utils/asyncHandler.js";

/**
 * Mission Service
 * Handles all mission-related business logic with optimized queries
 *
 * @module missionService
 */

/**
 * Get all missions for a skill with user progress
 * @param {string} skillId - Skill ID
 * @param {string} userId - User ID
 * @returns {Promise<Array>} Missions with progress data
 */
export async function getMissionsBySkill(skillId, userId) {
  // Fetch missions and user progress in parallel
  const [missions, userMissions] = await Promise.all([
    Mission.find({ skillId }).sort({ order: 1 }).lean(),
    UserMission.find({
      userId,
      missionId: { $in: await Mission.find({ skillId }).distinct("_id") },
    })
      .select("missionId status score attempts completedAt")
      .lean(),
  ]);

  // Create map of user missions for O(1) lookup
  const userMissionMap = userMissions.reduce((acc, um) => {
    acc[um.missionId.toString()] = um;
    return acc;
  }, {});

  // Map user progress to missions
  return missions.map((mission) => {
    const userMission = userMissionMap[mission._id.toString()];

    return {
      ...mission,
      status: userMission?.status || MISSION_STATUS.LOCKED,
      score: userMission?.score || 0,
      attempts: userMission?.attempts || 0,
      completedAt: userMission?.completedAt,
    };
  });
}

/**
 * Get mission by ID with user progress
 * @param {string} missionId - Mission ID
 * @param {string} userId - User ID
 * @returns {Promise<Object>} Mission with progress data
 */
export async function getMissionById(missionId, userId) {
  const [mission, userMission] = await Promise.all([
    Mission.findById(missionId).populate("skillId", "title icon").lean(),
    UserMission.findOne({ userId, missionId }).lean(),
  ]);

  if (!mission) {
    throw new NotFoundError("Mission not found");
  }

  return {
    ...mission,
    status: userMission?.status || MISSION_STATUS.LOCKED,
    score: userMission?.score || 0,
    attempts: userMission?.attempts || 0,
    completedAt: userMission?.completedAt,
  };
}

/**
 * Start a mission for user
 * @param {string} userId - User ID
 * @param {string} missionId - Mission ID
 * @returns {Promise<Object>} User mission record
 */
export async function startMission(userId, missionId) {
  const mission = await Mission.findById(missionId).lean();

  if (!mission) {
    throw new NotFoundError("Mission not found");
  }

  // Find or create user mission
  const userMission = await UserMission.findOneAndUpdate(
    { userId, missionId },
    {
      $setOnInsert: { userId, missionId },
      $set: {
        status: MISSION_STATUS.IN_PROGRESS,
        startedAt: new Date(),
      },
    },
    { upsert: true, new: true }
  );

  return userMission;
}

/**
 * Submit mission answer and update progress
 * @param {string} userId - User ID
 * @param {string} missionId - Mission ID
 * @param {Object} submissionData - Submission data (answer, success, score)
 * @returns {Promise<Object>} Submission result with XP and level info
 */
export async function submitMission(userId, missionId, submissionData) {
  const { answer, success, score } = submissionData;

  const mission = await Mission.findById(missionId)
    .select("xpReward skillId order")
    .lean();

  if (!mission) {
    throw new NotFoundError("Mission not found");
  }

  // Check if this mission was already completed before (for retake tracking)
  const existingUserMission = await UserMission.findOne({
    userId,
    missionId,
  }).lean();
  const isFirstCompletion =
    success &&
    (!existingUserMission ||
      existingUserMission.status !== MISSION_STATUS.COMPLETED);
  const isRetake =
    existingUserMission &&
    existingUserMission.status === MISSION_STATUS.COMPLETED;

  // Update user mission
  const userMission = await UserMission.findOneAndUpdate(
    { userId, missionId },
    {
      $set: {
        userAnswer: answer,
        score: score || 0,
        status: success ? MISSION_STATUS.COMPLETED : MISSION_STATUS.IN_PROGRESS,
        ...(success && { completedAt: new Date() }),
        monsterDefeated: success,
      },
      $inc: { attempts: 1 },
    },
    { upsert: true, new: true }
  );

  // Calculate XP reward (only for first completion)
  let xpEarned = 0;
  if (isFirstCompletion) {
    xpEarned = mission.xpReward || XP_REWARDS.MISSION_COMPLETE;
    if (score >= 100) {
      xpEarned += XP_REWARDS.PERFECT_SCORE || 50;
    }
  }

  // Award XP if successful and first completion
  let xpResult = { leveledUp: false, level: 1 };
  let newAchievements = [];

  if (!success || !isFirstCompletion) {
    const user = await User.findById(userId);
    if (user) {
      user.updateStreak();
      await user.save();
    }
  }

  if (success && isFirstCompletion) {
    // Update streak and check achievements
    const user = await User.findById(userId);
    if (user) {
      user.updateStreak();

      xpResult = user.addXP(xpEarned);

      // Update mission stats (only on first completion)
      user.completedMissionsCount = (user.completedMissionsCount || 0) + 1;
      if (score >= 100) {
        user.perfectMissionsCount = (user.perfectMissionsCount || 0) + 1;
      }

      await user.save();

      // Check and award achievements
      const { checkAndAwardAchievements } = await import(
        "../../../utils/achievementHelper.js"
      );
      newAchievements = await checkAndAwardAchievements(user);
    }

    // Unlock next mission
    await unlockNextMission(mission.skillId, mission.order, userId);
  }

  return {
    success,
    score: score || 0,
    xpEarned,
    leveledUp: xpResult.leveledUp,
    newLevel: xpResult.newLevel || xpResult.level,
    attempts: userMission.attempts,
    isRetake,
    newAchievements: newAchievements.map((a) => ({
      title: a.title,
      description: a.description,
      icon: a.icon,
      xpReward: a.xpReward,
    })),
  };
}

/**
 * Unlock next mission in skill progression
 * @param {string} skillId - Skill ID
 * @param {number} currentOrder - Current mission order
 * @param {string} userId - User ID
 * @returns {Promise<void>}
 */
export async function unlockNextMission(skillId, currentOrder, userId) {
  const nextMission = await Mission.findOne({
    skillId,
    order: currentOrder + 1,
  })
    .select("_id")
    .lean();

  if (nextMission) {
    await UserMission.findOneAndUpdate(
      { userId, missionId: nextMission._id },
      {
        $setOnInsert: { userId, missionId: nextMission._id },
        $set: { status: MISSION_STATUS.AVAILABLE },
      },
      { upsert: true }
    );
  }
}

/**
 * Create new mission (admin only)
 * @param {Object} missionData - Mission data
 * @returns {Promise<Object>} Created mission
 */
export async function createMission(missionData) {
  const mission = await Mission.create(missionData);
  return mission;
}

/**
 * Update existing mission (admin only)
 * @param {string} missionId - Mission ID
 * @param {Object} updateData - Data to update
 * @returns {Promise<Object>} Updated mission
 */
export async function updateMission(missionId, updateData) {
  const mission = await Mission.findByIdAndUpdate(missionId, updateData, {
    new: true,
    runValidators: true,
  });

  if (!mission) {
    throw new NotFoundError("Mission not found");
  }

  return mission;
}

/**
 * Delete mission and user records (admin only)
 * @param {string} missionId - Mission ID
 * @returns {Promise<Object>} Deletion result
 */
export async function deleteMission(missionId) {
  const [mission] = await Promise.all([
    Mission.findByIdAndDelete(missionId),
    UserMission.deleteMany({ missionId }),
  ]);

  if (!mission) {
    throw new NotFoundError("Mission not found");
  }

  return {
    message: "Mission and user records deleted successfully",
  };
}

/**
 * Get mission leaderboard (top scores)
 * @param {string} missionId - Mission ID
 * @param {number} limit - Number of results (default: 10)
 * @returns {Promise<Array>} Top user scores
 */
export async function getMissionLeaderboard(missionId, limit = 10) {
  const leaderboard = await UserMission.find({
    missionId,
    status: MISSION_STATUS.COMPLETED,
  })
    .sort({ score: -1, completedAt: 1 })
    .limit(limit)
    .populate("userId", "username profileImage level")
    .lean();

  return leaderboard.map((entry, index) => ({
    rank: index + 1,
    user: entry.userId,
    score: entry.score,
    completedAt: entry.completedAt,
    attempts: entry.attempts,
  }));
}
