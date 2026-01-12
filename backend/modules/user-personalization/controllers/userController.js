import bcrypt from "bcryptjs";
import * as userService from "../services/userService.js";
import { asyncHandler } from "../../../utils/asyncHandler.js";
import {
  successResponse,
  errorResponse,
} from "../../../utils/responseHelper.js";
import Achievement from "../models/Achievement.js";
import User from "../models/User.js";

export const getProfile = asyncHandler(async (req, res) => {
  const user = await userService.getProfile(req.userId);

  // Get all achievements to show progress
  const allAchievements = await Achievement.find().sort({ requirement: 1 });

  // Check which achievements are earned
  const achievementsWithProgress = allAchievements.map((achievement) => {
    let currentValue = 0;
    let isEarned = user.achievements.some(
      (a) => a._id.toString() === achievement._id.toString()
    );

    // Calculate current progress based on achievement type
    switch (achievement.type) {
      case "mission_count":
        currentValue = user.completedMissionsCount || 0;
        break;
      case "skill_completion":
        currentValue = user.completedSkills?.length || 0;
        break;
      case "xp_milestone":
        currentValue = user.totalXP || 0;
        break;
      case "streak":
        currentValue = user.streak || 0;
        break;
      case "level":
        currentValue = user.level || 1;
        break;
      case "perfect_score":
        currentValue = user.perfectMissionsCount || 0;
        break;
      case "special":
        currentValue = user.activeSkills?.length || 0;
        break;
      default:
        currentValue = 0;
    }

    return {
      ...achievement.toObject(),
      isEarned,
      currentValue,
      progress: Math.min(100, (currentValue / achievement.requirement) * 100),
    };
  });

  successResponse(res, {
    user: {
      id: user._id,
      email: user.email,
      username: user.username,
      level: user.level,
      xp: user.xp,
      totalXP: user.totalXP,
      darah: user.darah,
      maxDarah: user.maxDarah,
      streak: user.streak,
      interests: user.interests,
      achievements: user.achievements || [],
      allAchievements: achievementsWithProgress,
      completedMissionsCount: user.completedMissionsCount || 0,
      perfectMissionsCount: user.perfectMissionsCount || 0,
      activeSkills: user.activeSkills || [],
      completedSkills: user.completedSkills || [],
      profileImage: user.profileImage,
      bio: user.bio,
    },
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const { username, bio, profileImage } = req.body;
  const updatedUser = await userService.updateProfile(req.userId, {
    username,
    bio,
    profileImage,
  });

  successResponse(
    res,
    {
      user: {
        id: updatedUser._id,
        username: updatedUser.username,
        bio: updatedUser.bio,
        profileImage: updatedUser.profileImage,
      },
    },
    "Profile updated successfully"
  );
});

export const updateProfileImage = asyncHandler(async (req, res) => {
  const { profileImage } = req.body;

  if (!profileImage) {
    return errorResponse(res, "Profile image is required", 400);
  }

  const updatedUser = await userService.updateProfile(req.userId, {
    profileImage,
  });

  successResponse(
    res,
    {
      user: {
        id: updatedUser._id,
        username: updatedUser.username,
        email: updatedUser.email,
        profileImage: updatedUser.profileImage,
        level: updatedUser.level,
        xp: updatedUser.xp,
        totalXP: updatedUser.totalXP,
        streak: updatedUser.streak,
      },
    },
    "Profile image updated successfully"
  );
});

export const updateInterests = asyncHandler(async (req, res) => {
  const { interests } = req.body;
  const user = await User.findById(req.userId);

  user.interests = interests.map((interest) => ({
    skill: interest.skill,
    rating: interest.rating || 3,
  }));

  await user.save();

  successResponse(
    res,
    { interests: user.interests },
    "Interests updated successfully"
  );
});

export const getDashboard = asyncHandler(async (req, res) => {
  const dashboardData = await userService.getDashboard(req.userId);
  successResponse(res, dashboardData);
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    return errorResponse(
      res,
      "Current password and new password are required",
      400
    );
  }

  if (newPassword.length < 6) {
    return errorResponse(
      res,
      "New password must be at least 6 characters",
      400
    );
  }

  const user = await User.findById(req.userId);

  // Verify current password
  const isMatch = await bcrypt.compare(currentPassword, user.password);
  if (!isMatch) {
    return errorResponse(res, "Current password is incorrect", 400);
  }

  // Hash new password
  const salt = await bcrypt.genSalt(10);
  user.password = await bcrypt.hash(newPassword, salt);
  await user.save();

  successResponse(res, null, "Password changed successfully");
});
