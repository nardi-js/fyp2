import User from "../models/User.js";
import { NotFoundError } from "../../../utils/asyncHandler.js";
import { getDefaultAvatarUrl } from "../../../utils/avatar.js";

/**
 * Leaderboard Service
 * Handles leaderboard rankings and competitive features
 *
 * @module leaderboardService
 */

/**
 * Get global leaderboard rankings
 * @param {Object} options - Query options
 * @param {string} options.sortBy - Sort criteria (totalXP, level, streak, completedMissionsCount)
 * @param {number} options.limit - Number of users to return
 * @param {number} options.skip - Number of users to skip (pagination)
 * @returns {Promise<Object>} Leaderboard data with rankings
 */
export async function getGlobalLeaderboard({
  sortBy = "totalXP",
  limit = 100,
  skip = 0,
} = {}) {
  // Validate sort field
  const validSortFields = [
    "totalXP",
    "level",
    "streak",
    "completedMissionsCount",
  ];
  if (!validSortFields.includes(sortBy)) {
    sortBy = "totalXP";
  }

  // Build sort object - descending order for all fields
  const sortOrder = { [sortBy]: -1, _id: 1 }; // Secondary sort by _id for consistency

  // Get users with required fields only
  const users = await User.find({ hasCompletedOnboarding: true })
    .select(
      "username profileImage level totalXP streak completedMissionsCount achievements character"
    )
    .populate("achievements", "title icon category")
    .sort(sortOrder)
    .limit(limit)
    .skip(skip)
    .lean();

  // Calculate rank for each user based on their position
  const rankings = users.map((user, index) => ({
    rank: skip + index + 1,
    userId: user._id,
    username: user.username || "Anonymous",
    profileImage: user.profileImage || getDefaultAvatarUrl(user),
    character: user.character,
    level: user.level,
    totalXP: user.totalXP || 0,
    streak: user.streak || 0,
    completedMissionsCount: user.completedMissionsCount || 0,
    achievementCount: user.achievements?.length || 0,
    topAchievements: user.achievements?.slice(0, 3) || [],
  }));

  // Get total count for pagination
  const totalUsers = await User.countDocuments({
    hasCompletedOnboarding: true,
  });

  return {
    rankings,
    totalUsers,
    currentPage: Math.floor(skip / limit) + 1,
    totalPages: Math.ceil(totalUsers / limit),
    sortBy,
  };
}

/**
 * Get user's rank in the global leaderboard
 * @param {string} userId - User ID
 * @param {string} sortBy - Sort criteria (totalXP, level, streak, completedMissionsCount)
 * @returns {Promise<Object>} User's rank and nearby competitors
 */
export async function getUserRank(userId, sortBy = "totalXP") {
  // Validate sort field
  const validSortFields = [
    "totalXP",
    "level",
    "streak",
    "completedMissionsCount",
  ];
  if (!validSortFields.includes(sortBy)) {
    sortBy = "totalXP";
  }

  // Get user
  const user = await User.findById(userId)
    .select(
      "username profileImage level totalXP streak completedMissionsCount achievements character"
    )
    .populate("achievements", "title icon category")
    .lean();

  if (!user) {
    throw new NotFoundError("User not found");
  }

  // Calculate user's rank by counting users with higher score
  const userScore = user[sortBy] || 0;
  const rank =
    (await User.countDocuments({
      hasCompletedOnboarding: true,
      $or: [
        { [sortBy]: { $gt: userScore } },
        { [sortBy]: userScore, _id: { $lt: userId } },
      ],
    })) + 1;

  // Get users above and below (context)
  const nearbyUsers = await User.find({ hasCompletedOnboarding: true })
    .select(
      "username profileImage level totalXP streak completedMissionsCount achievements character"
    )
    .populate("achievements", "title icon category")
    .sort({ [sortBy]: -1, _id: 1 })
    .limit(5)
    .skip(Math.max(0, rank - 3))
    .lean();

  const nearbyRankings = nearbyUsers.map((u, index) => ({
    rank: Math.max(1, rank - 2) + index,
    userId: u._id,
    username: u.username || "Anonymous",
    profileImage: u.profileImage || getDefaultAvatarUrl(u),
    character: u.character,
    level: u.level,
    totalXP: u.totalXP || 0,
    streak: u.streak || 0,
    completedMissionsCount: u.completedMissionsCount || 0,
    achievementCount: u.achievements?.length || 0,
    isCurrentUser: u._id.toString() === userId.toString(),
  }));

  // Get total users for context
  const totalUsers = await User.countDocuments({
    hasCompletedOnboarding: true,
  });

  const safeTotalUsers = totalUsers || 1;

  return {
    rank,
    totalUsers,
    percentile: Math.round((1 - rank / safeTotalUsers) * 100),
    user: {
    userId: user._id,
    username: user.username || "Anonymous",
    profileImage: user.profileImage || getDefaultAvatarUrl(user),
    character: user.character,
    level: user.level,
      totalXP: user.totalXP || 0,
      streak: user.streak || 0,
      completedMissionsCount: user.completedMissionsCount || 0,
      achievementCount: user.achievements?.length || 0,
      topAchievements: user.achievements?.slice(0, 3) || [],
    },
    nearbyUsers: nearbyRankings,
    sortBy,
  };
}

/**
 * Get leaderboard statistics
 * @returns {Promise<Object>} Leaderboard stats
 */
export async function getLeaderboardStats() {
  const totalUsers = await User.countDocuments({
    hasCompletedOnboarding: true,
  });

  // Get top performers
  const [topByXP, topByLevel, topByStreak, topByMissions] = await Promise.all([
    User.findOne({ hasCompletedOnboarding: true })
      .select("username totalXP")
      .sort({ totalXP: -1 })
      .lean(),
    User.findOne({ hasCompletedOnboarding: true })
      .select("username level")
      .sort({ level: -1 })
      .lean(),
    User.findOne({ hasCompletedOnboarding: true })
      .select("username streak")
      .sort({ streak: -1 })
      .lean(),
    User.findOne({ hasCompletedOnboarding: true })
      .select("username completedMissionsCount")
      .sort({ completedMissionsCount: -1 })
      .lean(),
  ]);

  // Calculate averages
  const aggregateStats = await User.aggregate([
    { $match: { hasCompletedOnboarding: true } },
    {
      $group: {
        _id: null,
        avgLevel: { $avg: "$level" },
        avgTotalXP: { $avg: "$totalXP" },
        avgStreak: { $avg: "$streak" },
        avgMissions: { $avg: "$completedMissionsCount" },
      },
    },
  ]);

  const stats = aggregateStats[0] || {};

  return {
    totalActivePlayers: totalUsers,
    topPerformers: {
      highestXP: topByXP
        ? {
            username: topByXP.username,
            value: topByXP.totalXP,
          }
        : null,
      highestLevel: topByLevel
        ? {
            username: topByLevel.username,
            value: topByLevel.level,
          }
        : null,
      longestStreak: topByStreak
        ? {
            username: topByStreak.username,
            value: topByStreak.streak,
          }
        : null,
      mostMissions: topByMissions
        ? {
            username: topByMissions.username,
            value: topByMissions.completedMissionsCount,
          }
        : null,
    },
    averages: {
      level: Math.round(stats.avgLevel || 1),
      totalXP: Math.round(stats.avgTotalXP || 0),
      streak: Math.round(stats.avgStreak || 0),
      missions: Math.round(stats.avgMissions || 0),
    },
  };
}

/**
 * Get friends/nearby users for comparison
 * @param {string} userId - User ID
 * @param {number} range - Range of levels to include (+/- from user level)
 * @returns {Promise<Array>} List of nearby users
 */
export async function getNearbyCompetitors(userId, range = 5) {
  // Get current user
  const user = await User.findById(userId).select("level totalXP").lean();

  if (!user) {
    throw new NotFoundError("User not found");
  }

  // Find users within level range
  const competitors = await User.find({
    hasCompletedOnboarding: true,
    _id: { $ne: userId },
    level: {
      $gte: Math.max(1, user.level - range),
      $lte: user.level + range,
    },
  })
    .select(
      "username profileImage level totalXP streak completedMissionsCount character"
    )
    .sort({ totalXP: -1 })
    .limit(20)
    .lean();

  return competitors.map((competitor) => ({
    userId: competitor._id,
    username: competitor.username || "Anonymous",
    profileImage: competitor.profileImage || getDefaultAvatarUrl(competitor),
    character: competitor.character,
    level: competitor.level,
    totalXP: competitor.totalXP || 0,
    streak: competitor.streak || 0,
    completedMissionsCount: competitor.completedMissionsCount || 0,
    levelDifference: competitor.level - user.level,
    xpDifference: (competitor.totalXP || 0) - (user.totalXP || 0),
  }));
}
