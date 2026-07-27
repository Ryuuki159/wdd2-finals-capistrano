import rateLimit from 'express-rate-limit';
import { RATE_LIMITS } from '@retro-app/shared';

export const loginLimiter = rateLimit({
  windowMs: RATE_LIMITS.LOGIN.windowMs,
  max: RATE_LIMITS.LOGIN.max,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: { code: 'RATE_LIMITED', message: 'Too many login attempts. Please try again later.' },
  },
});

export const registerLimiter = rateLimit({
  windowMs: RATE_LIMITS.REGISTER.windowMs,
  max: RATE_LIMITS.REGISTER.max,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: { code: 'RATE_LIMITED', message: 'Too many registration attempts. Please try again later.' },
  },
});

export const changePasswordLimiter = rateLimit({
  windowMs: RATE_LIMITS.CHANGE_PASSWORD.windowMs,
  max: RATE_LIMITS.CHANGE_PASSWORD.max,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: { code: 'RATE_LIMITED', message: 'Too many password change attempts. Please try again later.' },
  },
});
