import { verifyAccessToken } from '../utils/token.js';
import { AUTH_COOKIE_NAMES } from '@retro-app/shared';

export function authMiddleware(req, res, next) {
  const token = req.cookies?.[AUTH_COOKIE_NAMES.ACCESS_TOKEN];
  if (!token) {
    return res.status(401).json({
      error: { code: 'TOKEN_EXPIRED', message: 'Session expired. Please log in again.' },
    });
  }

  try {
    const payload = verifyAccessToken(token);
    req.userId = payload.sub;
    req.tokenVersion = payload.ver;
    next();
  } catch {
    return res.status(401).json({
      error: { code: 'TOKEN_EXPIRED', message: 'Session expired. Please log in again.' },
    });
  }
}
