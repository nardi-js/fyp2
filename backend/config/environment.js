import dotenv from "dotenv";

// Load environment variables from .env file (local only)
dotenv.config();

/**
 * Environment Configuration
 * Centralized configuration for all environment variables
 *
 * @module environment
 */
export const config = {
  // Server Configuration
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || "development",

  // Database Configuration
  mongoURI: process.env.MONGODB_URI || "mongodb://localhost:27017/skillquest",

  // JWT Configuration
  jwtSecret: process.env.JWT_SECRET || "dev-secret-change-me",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",

  // CORS Configuration
  corsOrigin: process.env.CORS_ORIGIN
    ? process.env.CORS_ORIGIN.split(",").map((origin) => origin.trim())
    : ["http://localhost:5173", "http://localhost:3000"],

  // External API Keys
  joobleApiKey: process.env.JOOBLE_API_KEY,
  openaiApiKey: process.env.OPENAI_API_KEY,

  // Cloudinary Configuration
  cloudinaryCloudName: process.env.CLOUDINARY_CLOUD_NAME,
  cloudinaryApiKey: process.env.CLOUDINARY_API_KEY,
  cloudinaryApiSecret: process.env.CLOUDINARY_API_SECRET,
};

// Validate required environment variables (only in production)
const requiredEnvVars = ["MONGODB_URI", "JWT_SECRET"];
const missingEnvVars = requiredEnvVars.filter((envVar) => !process.env[envVar]);

if (missingEnvVars.length > 0 && config.nodeEnv === "production") {
  console.error(
    `❌ Missing required environment variables: ${missingEnvVars.join(", ")}`
  );
  process.exit(1);
}

export default config;