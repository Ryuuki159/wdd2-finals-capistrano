import bcrypt from 'bcrypt';
import User from '../models/User.js';
import { signAccessToken, signRefreshToken } from '../utils/token.js';

const SALT_ROUNDS = 12;

async function hashPassword(password) {
  return bcrypt.hash(password, SALT_ROUNDS);
}

function setDisplayName(email) {
  return email.split('@')[0];
}

export async function registerUser({ email, password }) {
  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    const err = new Error('Email is already registered');
    err.status = 409;
    err.code = 'EMAIL_EXISTS';
    throw err;
  }

  const password_hash = await hashPassword(password);
  const display_name = setDisplayName(email);

  const user = await User.create({
    email: email.toLowerCase(),
    password_hash,
    display_name,
  });

  const accessToken = signAccessToken(user._id.toString(), user.token_version);
  const refreshToken = signRefreshToken(user._id.toString(), user.token_version);

  return { user, accessToken, refreshToken };
}

export async function loginUser({ email, password }) {
  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) {
    const err = new Error('Invalid email or password');
    err.status = 401;
    err.code = 'INVALID_CREDENTIALS';
    throw err;
  }

  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) {
    const err = new Error('Invalid email or password');
    err.status = 401;
    err.code = 'INVALID_CREDENTIALS';
    throw err;
  }

  const accessToken = signAccessToken(user._id.toString(), user.token_version);
  const refreshToken = signRefreshToken(user._id.toString(), user.token_version);

  return { user, accessToken, refreshToken };
}

export async function changePassword(userId, { currentPassword, newPassword }) {
  const user = await User.findById(userId);
  if (!user) {
    const err = new Error('User not found');
    err.status = 404;
    err.code = 'USER_NOT_FOUND';
    throw err;
  }

  const valid = await bcrypt.compare(currentPassword, user.password_hash);
  if (!valid) {
    const err = new Error('Current password is incorrect');
    err.status = 401;
    err.code = 'INVALID_PASSWORD';
    throw err;
  }

  user.password_hash = await hashPassword(newPassword);
  user.token_version += 1;
  await user.save();
}

export async function getUserById(userId) {
  const user = await User.findById(userId);
  if (!user) {
    const err = new Error('User not found');
    err.status = 404;
    err.code = 'USER_NOT_FOUND';
    throw err;
  }
  return user;
}

export async function updateProfile(userId, { display_name, bio }) {
  const user = await User.findById(userId);
  if (!user) {
    const err = new Error('User not found');
    err.status = 404;
    err.code = 'USER_NOT_FOUND';
    throw err;
  }
  if (display_name !== undefined) user.display_name = display_name.trim();
  if (bio !== undefined) user.bio = bio.trim();
  await user.save();
  return user;
}
