import { validationResult } from "express-validator";
import * as authService from "../services/authService.js";
import {
  successResponse,
  errorResponse,
  validationErrorResponse,
} from "../../../utils/responseHelper.js";
import { asyncHandler } from "../../../utils/asyncHandler.js";

/**
 * Authentication Controller
 * Handles HTTP requests for user authentication
 *
 * @module authController
 */

/**
 * Register a new user
 * @route POST /api/auth/register
 * @access Public
 */
export const signup = asyncHandler(async (req, res) => {
  // Validate request
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return validationErrorResponse(res, errors.array());
  }

  const { email, password } = req.body;

  // Register user
  const result = await authService.register({ email, password });

  return successResponse(res, result, "User registered successfully", 201);
});

/**
 * Login user
 * @route POST /api/auth/login
 * @access Public
 */
export const signin = asyncHandler(async (req, res) => {
  // Validate request
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return validationErrorResponse(res, errors.array());
  }

  const { email, password } = req.body;

  // Authenticate user
  const result = await authService.login(email, password);

  return successResponse(res, result, "Login successful");
});

/**
 * Complete user onboarding
 * @route POST /api/auth/onboarding
 * @access Private
 */
export const completeOnboarding = asyncHandler(async (req, res) => {
  const userId = req.userId; // From auth middleware (already set as user._id)
  const onboardingData = req.body;

  // Complete onboarding
  const result = await authService.completeOnboarding(userId, onboardingData);

  return successResponse(res, result, "Onboarding completed successfully");
});
