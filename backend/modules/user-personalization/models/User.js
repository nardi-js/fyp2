import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { getDefaultAvatarUrl } from "../../../utils/avatar.js";

/**
 * User Schema
 * Core user model with gamification features
 *
 * @schema User
 */
const userSchema = new mongoose.Schema(
  {
    // Authentication
    email: {
      type: String,
      required: [true, "Email is required"],
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please enter a valid email"],
      unique: true,
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [6, "Password must be at least 6 characters"],
      select: false, // Don't return password by default
    },
    // Profile
    username: {
      type: String,
      required: false, // Will be set during onboarding
      trim: true,
      minlength: [3, "Username must be at least 3 characters"],
      maxlength: [30, "Username cannot exceed 30 characters"],
    },
    profileImage: {
      type: String,
      default: function () {
        return getDefaultAvatarUrl(this);
      },
    },
    bio: {
      type: String,
      default: "",
      maxlength: [500, "Bio cannot exceed 500 characters"],
    },

    // Character Customization
    character: {
      body: {
        type: String,
        default: "warrior", // warrior, mage, archer, knight
      },
      hair: {
        type: String,
        default: "short", // short, long, ponytail, bald, curly
      },
      skinColor: {
        type: String,
        default: "#F5D0A9", // hex color
      },
      clothes: {
        type: String,
        default: "basic", // basic, armor, robe, casual
      },
    },

    // Onboarding
    hasCompletedOnboarding: {
      type: Boolean,
      default: false,
    },
    personalizationAnswers: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    recommendations: {
      skills: [
        {
          skillId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Skill",
          },
          title: { type: String },
          category: { type: String },
          score: { type: Number },
          reasons: { type: [String], default: [] },
        },
      ],
      categories: [
        {
          category: { type: String },
          score: { type: Number },
          reasons: { type: [String], default: [] },
        },
      ],
      profileText: { type: String },
      generatedAt: { type: Date },
    },

    // Gamification Stats
    level: {
      type: Number,
      default: 1,
      min: [1, "Level must be at least 1"],
    },
    xp: {
      type: Number,
      default: 0,
      min: [0, "XP cannot be negative"],
    },
    totalXP: {
      type: Number,
      default: 0,
      min: [0, "Total XP cannot be negative"],
    },
    darah: {
      type: Number,
      default: 100,
      min: [0, "Health cannot be negative"],
    },
    maxDarah: {
      type: Number,
      default: 100,
      min: [0, "Max health cannot be negative"],
    },
    streak: {
      type: Number,
      default: 0,
      min: [0, "Streak cannot be negative"],
    },
    lastActive: {
      type: Date,
      default: null,
    },
    lastLoginDate: {
      type: Date,
      default: Date.now,
    },
    // Skills & Interests
    interests: [
      {
        skill: {
          type: String,
          required: true,
        },
        rating: {
          type: Number,
          min: 1,
          max: 5,
          default: 3,
        },
      },
    ],
    // Accumulated job-matching keywords derived from completed skills
    profileKeywords: [
      {
        type: String,
        trim: true,
        lowercase: true,
      },
    ],
    activeSkills: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Skill",
      },
    ],
    completedSkills: [
      {
        skillId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Skill",
        },
        completedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],

    // Achievements & Progress
    achievements: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Achievement",
      },
    ],
    completedMissionsCount: {
      type: Number,
      default: 0,
      min: [0, "Completed missions cannot be negative"],
    },
    perfectMissionsCount: {
      type: Number,
      default: 0,
      min: [0, "Perfect missions cannot be negative"],
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Indexes for better query performance
userSchema.index({ username: 1 });
userSchema.index({ level: -1 });
userSchema.index({ totalXP: -1 });
userSchema.index({ createdAt: -1 });
userSchema.index({ hasCompletedOnboarding: 1, totalXP: -1, _id: 1 });
userSchema.index({ hasCompletedOnboarding: 1, level: -1, _id: 1 });
userSchema.index({ hasCompletedOnboarding: 1, streak: -1, _id: 1 });
userSchema.index({ hasCompletedOnboarding: 1, completedMissionsCount: -1, _id: 1 });
userSchema.index({ profileKeywords: 1 });

/**
 * Pre-save middleware
 * Hash password before saving if it's modified
 */ userSchema.pre("save", async function (next) {
  // Only hash password if it's modified and not already hashed
  if (!this.isModified("password")) return next();

  // Don't rehash if already hashed (starts with $2a$ or $2b$)
  if (this.password.startsWith("$2")) return next();

  this.password = await bcrypt.hash(this.password, 10);
  next();
});

/**
 * Compare password method
 * @param {string} candidatePassword - Password to compare
 * @returns {Promise<boolean>} True if password matches
 */
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

/**
 * Add XP and handle level up
 * @param {number} amount - Amount of XP to add
 * @returns {Object} Level up info if applicable
 */
userSchema.methods.addXP = function (amount) {
  this.totalXP += amount;

  const XP_PER_LEVEL = 1000;
  let leveledUp = false;
  let levelsGained = 0;

  // Calculate total XP needed for current level
  let xpNeededForCurrentLevel = (this.level - 1) * XP_PER_LEVEL;
  let xpNeededForNextLevel = this.level * XP_PER_LEVEL;

  // Check for level ups
  while (this.totalXP >= xpNeededForNextLevel) {
    this.level += 1;
    levelsGained += 1;
    this.maxDarah += 10;
    this.darah = this.maxDarah;
    leveledUp = true;

    xpNeededForCurrentLevel = (this.level - 1) * XP_PER_LEVEL;
    xpNeededForNextLevel = this.level * XP_PER_LEVEL;
  }

  // Calculate XP within current level
  const xpInCurrentLevel = this.totalXP - xpNeededForCurrentLevel;
  this.xp = xpInCurrentLevel;

  return {
    leveledUp,
    levelsGained,
    newLevel: this.level,
    currentXP: this.xp,
    totalXP: this.totalXP,
    xpForNextLevel: xpNeededForNextLevel - xpNeededForCurrentLevel,
  };
};

/**
 * Update daily streak
 * Call this when user completes a mission or logs in
 * Uses calendar days (00:00 - 23:59) instead of 24-hour periods
 */
userSchema.methods.updateStreak = function () {
  const now = new Date();
  const lastActive = this.lastActive ? new Date(this.lastActive) : null;

  if (!lastActive) {
    // First time
    this.streak = 1;
    this.lastActive = now;
    return { streakUpdated: true, newStreak: 1 };
  }

  // Reset time to 00:00:00 for calendar day comparison
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const lastDay = new Date(
    lastActive.getFullYear(),
    lastActive.getMonth(),
    lastActive.getDate()
  );
  const daysDiff = Math.floor((today - lastDay) / (1000 * 60 * 60 * 24));

  if (daysDiff === 0) {
    // Same day, no change
    return { streakUpdated: false, newStreak: this.streak };
  } else if (daysDiff === 1) {
    // Next day, increment streak
    this.streak += 1;
    this.lastActive = now;
    return { streakUpdated: true, newStreak: this.streak };
  } else {
    // Missed days, reset streak
    this.streak = 1;
    this.lastActive = now;
    return { streakUpdated: true, newStreak: 1, streakBroken: true };
  }
};

export default mongoose.model("User", userSchema);
