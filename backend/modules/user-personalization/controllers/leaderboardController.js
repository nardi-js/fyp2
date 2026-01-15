import * as leaderboardService from "../services/leaderboardService.js";
import { asyncHandler } from "../../../utils/asyncHandler.js";
import { successResponse } from "../../../utils/responseHelper.js";

/**
 * Leaderboard Controller
 * Handles HTTP requests for leaderboard features
 *
 * @module leaderboardController
 */

/**
 * GET /api/leaderboard
 * Get global leaderboard rankings
 */
export const getGlobalLeaderboard = asyncHandler(async (req, res) => {
  const { sortBy = "totalXP", limit = 100, page = 1 } = req.query;

  const limitNum = Math.min(parseInt(limit) || 100, 100); // Max 100 per page
  const pageNum = parseInt(page) || 1;
  const skip = (pageNum - 1) * limitNum;

  const leaderboard = await leaderboardService.getGlobalLeaderboard({
    sortBy,
    limit: limitNum,
    skip,
  });

  successResponse(res, leaderboard, "Leaderboard retrieved successfully");
});

/**
 * GET /api/leaderboard/my-rank
 * Get current user's rank and nearby competitors
 */
export const getMyRank = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { sortBy = "totalXP" } = req.query;

  const rankData = await leaderboardService.getUserRank(userId, sortBy);

  successResponse(res, rankData, "Rank retrieved successfully");
});

/**
 * GET /api/leaderboard/stats
 * Get leaderboard statistics
 */
export const getStats = asyncHandler(async (req, res) => {
  const stats = await leaderboardService.getLeaderboardStats();

  successResponse(res, stats, "Stats retrieved successfully");
});

/**
 * GET /api/leaderboard/nearby-competitors
 * Get nearby competitors within similar level range
 */
export const getNearbyCompetitors = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { range = 5 } = req.query;

  const competitors = await leaderboardService.getNearbyCompetitors(
    userId,
    parseInt(range) || 5
  );

  successResponse(
    res,
    { competitors },
    "Nearby competitors retrieved successfully"
  );
});
