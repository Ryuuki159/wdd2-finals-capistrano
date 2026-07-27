import { Router } from 'express';
import {
  register, login, logout, changePasswordHandler,
  getProfile, updateProfileHandler, refreshTokenHandler,
} from '../controllers/authController.js';
import { getMyReviews } from '../controllers/reviewController.js';
import { authMiddleware } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { loginLimiter, registerLimiter, changePasswordLimiter } from '../middleware/rateLimiter.js';
import { registerValidation, loginValidation, changePasswordValidation, updateProfileValidation } from '../validators/authValidators.js';

const router = Router();

router.post('/register', registerLimiter, registerValidation, validate, register);
router.post('/login', loginLimiter, loginValidation, validate, login);
router.post('/logout', logout);
router.post('/change-password', authMiddleware, changePasswordLimiter, changePasswordValidation, validate, changePasswordHandler);
router.post('/refresh', refreshTokenHandler);
router.get('/me', authMiddleware, getProfile);
router.put('/me', authMiddleware, updateProfileValidation, validate, updateProfileHandler);
router.get('/me/reviews', authMiddleware, getMyReviews);

export default router;
