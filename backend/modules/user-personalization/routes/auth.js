import express from 'express';
import { body } from 'express-validator';
import { signup, signin } from '../controllers/authController.js';

const router = express.Router();

router.post('/register',
  [
    body('email').isEmail().withMessage('Invalid email format'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('username').notEmpty().withMessage('Username is required')
  ],
  signup
);

router.post('/login',
  [
    body('email').isEmail().withMessage('Invalid email format'),
    body('password').notEmpty().withMessage('Password is required')
  ],
  signin
);

export default router;
