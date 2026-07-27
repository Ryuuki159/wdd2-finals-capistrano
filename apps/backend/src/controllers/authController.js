import { registerUser, loginUser, changePassword, getUserById, updateProfile } from '../services/authService.js';
import { signAccessToken, verifyRefreshToken, COOKIE_OPTIONS, clearCookieOptions } from '../utils/token.js';
import { AUTH_COOKIE_NAMES } from '@retro-app/shared';
const { ACCESS_TOKEN, REFRESH_TOKEN } = AUTH_COOKIE_NAMES;

function setAuthCookies(res, accessToken, refreshToken) {
  res.cookie(ACCESS_TOKEN, accessToken, { ...COOKIE_OPTIONS, maxAge: 15 * 60 * 1000 });
  res.cookie(REFRESH_TOKEN, refreshToken, { ...COOKIE_OPTIONS, maxAge: 7 * 24 * 60 * 60 * 1000 });
}

function clearAuthCookies(res) {
  res.cookie(ACCESS_TOKEN, '', clearCookieOptions());
  res.cookie(REFRESH_TOKEN, '', clearCookieOptions());
}

export async function register(req, res, next) {
  try {
    const { user, accessToken, refreshToken } = await registerUser(req.body);
    setAuthCookies(res, accessToken, refreshToken);
    res.status(201).json({
      data: { user: user.toPublicJSON() },
      meta: { message: 'Account created successfully' },
    });
  } catch (err) {
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { user, accessToken, refreshToken } = await loginUser(req.body);
    setAuthCookies(res, accessToken, refreshToken);
    res.json({
      data: { user: user.toPublicJSON() },
    });
  } catch (err) {
    next(err);
  }
}

export async function logout(req, res) {
  clearAuthCookies(res);
  res.json({ data: null, meta: { message: 'Logged out successfully' } });
}

export async function changePasswordHandler(req, res, next) {
  try {
    await changePassword(req.userId, req.body);
    clearAuthCookies(res);
    res.json({ data: null, meta: { message: 'Password changed successfully. Please log in again.' } });
  } catch (err) {
    next(err);
  }
}

export async function getProfile(req, res, next) {
  try {
    const user = await getUserById(req.userId);
    res.json({ data: { user: user.toPublicJSON() } });
  } catch (err) {
    next(err);
  }
}

export async function updateProfileHandler(req, res, next) {
  try {
    const user = await updateProfile(req.userId, req.body);
    res.json({ data: { user: user.toPublicJSON() }, meta: { message: 'Profile updated' } });
  } catch (err) {
    next(err);
  }
}

export async function refreshTokenHandler(req, res, next) {
  try {
    const token = req.cookies?.[REFRESH_TOKEN];
    if (!token) {
      return res.status(401).json({
        error: { code: 'TOKEN_EXPIRED', message: 'Session expired. Please log in again.' },
      });
    }
    const payload = verifyRefreshToken(token);
    const user = await getUserById(payload.sub);
    if (user.token_version !== payload.ver) {
      clearAuthCookies(res);
      return res.status(401).json({
        error: { code: 'TOKEN_EXPIRED', message: 'Session expired. Please log in again.' },
      });
    }
    const accessToken = signAccessToken(user._id.toString(), user.token_version);
    res.cookie(ACCESS_TOKEN, accessToken, { ...COOKIE_OPTIONS, maxAge: 15 * 60 * 1000 });
    res.json({ data: { message: 'Token refreshed' } });
  } catch (err) {
    clearAuthCookies(res);
    res.status(401).json({
      error: { code: 'TOKEN_EXPIRED', message: 'Session expired. Please log in again.' },
    });
  }
}
