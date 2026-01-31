// Module 1: User & Personalization
import authRoutes from "../modules/user-personalization/routes/auth.js";
import userRoutes from "../modules/user-personalization/routes/user.js";
import adminRoutes from "../modules/user-personalization/routes/admin.js";
import leaderboardRoutes from "../modules/user-personalization/routes/leaderboard.js";

// Module 2: Skill & Mission
import skillRoutes from "../modules/skill-mission/routes/skill.js";
import missionRoutes from "../modules/skill-mission/routes/mission.js";

// Module 3: Job Recommendation
import jobRoutes from "../modules/job-recommendation/routes/job.js";
import helpRoutes from "../modules/help-assistant/routes/help.js";

// Configuration
import { config } from "./environment.js";

/**
 * Routes Configuration
 * Setup all application routes
 */

export const setupRoutes = (app) => {
  // Fast root response for accidental hits
  app.get("/", (req, res) => {
    res.status(204).end();
  });

  // API Routes
  app.use("/api/auth", authRoutes);
  app.use("/api/user", userRoutes);
  app.use("/api/leaderboard", leaderboardRoutes);
  app.use("/api/skills", skillRoutes);
  app.use("/api/missions", missionRoutes);
  app.use("/api/jobs", jobRoutes);
  app.use("/api/admin", adminRoutes);
  app.use("/api/help", helpRoutes);

  // Health check
  app.get("/api/health", (req, res) => {
    res.json({
      status: "ok",
      message: "Larvra System API is running",
      timestamp: new Date().toISOString(),
    });
  });

  // 404 handler
  app.use("*", (req, res) => {
    res.status(404).json({
      success: false,
      message: "API endpoint not found",
    });
  });

  // Error handler
  app.use((err, req, res, next) => {
    // Log error details in development
    if (config.nodeEnv === "development") {
      console.error("❌ Error occurred:");
      console.error("Message:", err.message);
      console.error("Status:", err.statusCode || 500);
      console.error("Stack:", err.stack);
    } else {
      // Log minimal info in production
      console.error(`❌ Error: ${err.message}`);
    }

    // Determine status code
    const statusCode = err.statusCode || err.status || 500;

    // Send error response
    res.status(statusCode).json({
      success: false,
      message: err.message || "Internal server error",
      ...(config.nodeEnv === "development" && {
        stack: err.stack,
        details: err.details,
      }),
    });
  });
};

export default setupRoutes;
