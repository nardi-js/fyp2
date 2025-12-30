import { validationResult } from 'express-validator';
import { authService } from '../services/index.js';
import { successResponse, errorResponse, validationErrorResponse } from '../../../utils/responseHelper.js';
import { asyncHandler } from '../../../utils/asyncHandler.js';

export const signup = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return validationErrorResponse(res, errors.array());
  }

  const { email, password, username } = req.body;

  try {
    const result = await authService.register(username, email, password);
    
    successResponse(
      res, 
      result, 
      'User created successfully', 
      201
    );
  } catch (error) {
    if (error.message === 'Email already registered' || error.message === 'Username already taken') {
      return errorResponse(res, error.message, 400);
    }
    throw error;
  }
});

export const signin = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return validationErrorResponse(res, errors.array());
  }

  const { email, password } = req.body;

  try {
    const result = await authService.login(email, password);
    
    successResponse(res, result, 'Login successful');
  } catch (error) {
    if (error.message === 'Invalid email or password') {
      return errorResponse(res, 'Invalid credentials', 401);
    }
    throw error;
  }
});
