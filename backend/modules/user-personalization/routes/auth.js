import express from "express";
import { body } from "express-validator";
import {
  signup,
  signin,
  completeOnboarding,
} from "../controllers/authController.js";
import { authenticate } from "../middleware/auth.js";

const router = express.Router();

router.post(
  "/register",
  [
    body("email").isEmail().withMessage("Invalid email format"),
    body("password")
      .isLength({ min: 6 })
      .withMessage("Password must be at least 6 characters"),
  ],
  signup
);

router.post(
  "/login",
  [
    body("email").isEmail().withMessage("Invalid email format"),
    body("password").notEmpty().withMessage("Password is required"),
  ],
  signin
);

router.post(
  "/onboarding",
  authenticate,
  [
    body("username")
      .optional()
      .isLength({ min: 3, max: 30 })
      .withMessage("Username must be 3-30 characters"),
    body("character")
      .optional()
      .isObject()
      .withMessage("Character must be an object"),
    body("interests")
      .optional()
      .isArray()
      .withMessage("Interests must be an array"),
  ],
  completeOnboarding
);

export default router;
