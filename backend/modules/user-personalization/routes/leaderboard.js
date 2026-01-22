import express from "express";
import * as leaderboardController from "../controllers/leaderboardController.js";
import { authenticate } from "../middleware/auth.js";

const router = express.Router();

/**
 * Leaderboard Routes
 * All routes require authentication
 */

// Global leaderboard
router.get("/", authenticate, leaderboardController.getGlobalLeaderboard);

// User's rank
router.get("/my-rank", authenticate, leaderboardController.getMyRank);

// Leaderboard statistics
router.get("/stats", authenticate, leaderboardController.getStats);

export default router;
