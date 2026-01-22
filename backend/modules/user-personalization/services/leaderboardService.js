import User from "../models/User.js";
import { NotFoundError } from "../../../utils/asyncHandler.js";
import { getDefaultAvatarUrl } from "../../../utils/avatar.js";

const TOTAL_USERS_TTL_MS = 300000;
const totalUsersCache = {
  value: null,
  expiresAt: 0,
};

const LEADERBOARD_TTL_MS = 60000;
const leaderboardCache = new Map();

const getCachedLeaderboard = (key) => {
  const entry = leaderboardCache.get(key);
  if (entry && entry.expiresAt > Date.now()) {
    return entry.value;
  }
  if (entry) leaderboardCache.delete(key);
  return null;
};

const setCachedLeaderboard = (key, value) => {
  leaderboardCache.set(key, {
    value,
    expiresAt: Date.now() + LEADERBOARD_TTL_MS,
  });
};

const getTotalUsers = async () => {
  const now = Date.now();
  if (totalUsersCache.value !== null && totalUsersCache.expiresAt > now) {
    return totalUsersCache.value;
  }

  const totalUsers = await User.countDocuments({
    hasCompletedOnboarding: true,
  }).hint({ hasCompletedOnboarding: 1 });

  totalUsersCache.value = totalUsers;
  totalUsersCache.expiresAt = now + TOTAL_USERS_TTL_MS;

  return totalUsers;
};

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
  limit = 30,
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

  const cacheKey = `global:${sortBy}:${limit}:${skip}`;
  const cached = getCachedLeaderboard(cacheKey);
  if (cached) return cached;

  const users = await User.find({ hasCompletedOnboarding: true })
    .select("username profileImage level totalXP streak completedMissionsCount")
    .sort(sortOrder)
    .skip(skip)
    .limit(limit)
    .hint({ hasCompletedOnboarding: 1, [sortBy]: -1, _id: 1 })
    .lean();

  // Calculate rank for each user based on their position
  const rankings = users.map((user, index) => ({
    rank: skip + index + 1,
    userId: user._id,
    username: user.username || "Anonymous",
    profileImage: user.profileImage || getDefaultAvatarUrl(user),
    level: user.level || 1,
    totalXP: user.totalXP || 0,
    streak: user.streak || 0,
    completedMissionsCount: user.completedMissionsCount || 0,
  }));

  const totalUsers = await getTotalUsers();

  const response = {
    rankings,
    totalUsers,
    currentPage: Math.floor(skip / limit) + 1,
    totalPages: Math.ceil(totalUsers / limit),
    sortBy,
  };

  setCachedLeaderboard(cacheKey, response);
  return response;
}

/**
 * Get user's rank in the global leaderboard
 * @param {string} userId - User ID
 * @param {string} sortBy - Sort criteria (totalXP, level, streak, completedMissionsCount)
 * @returns {Promise<Object>} User's rank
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
    }).hint({ hasCompletedOnboarding: 1, [sortBy]: -1, _id: 1 })) + 1;

  // Get total users for context
  const totalUsers = await getTotalUsers();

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
      topAchievements: [],
    },
    sortBy,
  };
}

/**
 * Get leaderboard statistics
 * @returns {Promise<Object>} Leaderboard stats
 */
export async function getLeaderboardStats() {
  const totalUsers = await getTotalUsers();

  // Get top performers
  const [topByXP, topByLevel, topByStreak, topByMissions] = await Promise.all([
    User.findOne({ hasCompletedOnboarding: true })
      .select("username totalXP")
      .sort({ totalXP: -1 })
      .hint({ hasCompletedOnboarding: 1, totalXP: -1, _id: 1 })
      .lean(),
    User.findOne({ hasCompletedOnboarding: true })
      .select("username level")
      .sort({ level: -1 })
      .hint({ hasCompletedOnboarding: 1, level: -1, _id: 1 })
      .lean(),
    User.findOne({ hasCompletedOnboarding: true })
      .select("username streak")
      .sort({ streak: -1 })
      .hint({ hasCompletedOnboarding: 1, streak: -1, _id: 1 })
      .lean(),
    User.findOne({ hasCompletedOnboarding: true })
      .select("username completedMissionsCount")
      .sort({ completedMissionsCount: -1 })
      .hint({ hasCompletedOnboarding: 1, completedMissionsCount: -1, _id: 1 })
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
  ]).option({ hint: { hasCompletedOnboarding: 1 } });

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
