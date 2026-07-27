import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-in-production';
const ACCESS_EXPIRY = process.env.ACCESS_TOKEN_EXPIRY || '15m';
const REFRESH_EXPIRY = process.env.REFRESH_TOKEN_EXPIRY || '7d';

export const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  path: '/api',
};

export function signAccessToken(userId, tokenVersion) {
  return jwt.sign({ sub: userId, ver: tokenVersion }, JWT_SECRET, {
    expiresIn: ACCESS_EXPIRY,
  });
}

export function signRefreshToken(userId, tokenVersion) {
  return jwt.sign({ sub: userId, ver: tokenVersion }, JWT_SECRET, {
    expiresIn: REFRESH_EXPIRY,
  });
}

export function verifyAccessToken(token) {
  return jwt.verify(token, JWT_SECRET);
}

export function verifyRefreshToken(token) {
  return jwt.verify(token, JWT_SECRET);
}

export function clearCookieOptions() {
  return {
    ...COOKIE_OPTIONS,
    maxAge: 0,
  };
}
