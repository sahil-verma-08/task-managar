import createError from 'http-errors';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { clearAuthCookies, setAuthCookies, signAccessToken, signRefreshToken } from '../utils/tokens.js';
import { env } from '../config/env.js';
import { getCookie } from '../utils/cookies.js';

const publicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  createdAt: user.createdAt
});

function issueSession(res, user) {
  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);
  setAuthCookies(res, accessToken, refreshToken);
}

export const signup = asyncHandler(async (req, res) => {
  const user = await User.create({ ...req.body, role: 'Member' });
  issueSession(res, user);
  res.status(201).json({ user: publicUser(user) });
});

export const login = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email }).select('+password');
  if (!user || !(await user.comparePassword(req.body.password))) {
    throw createError(401, 'Invalid email or password');
  }

  issueSession(res, user);
  res.json({ user: publicUser(user) });
});

export const refresh = asyncHandler(async (req, res) => {
  const token = getCookie(req, 'refreshToken');
  if (!token) throw createError(401, 'Refresh token required');

  const payload = jwt.verify(token, env.jwtRefreshSecret);
  const user = await User.findById(payload.sub);
  if (!user || user.tokenVersion !== payload.tokenVersion) {
    throw createError(401, 'Invalid refresh token');
  }

  issueSession(res, user);
  res.json({ user: publicUser(user) });
});

export const logout = asyncHandler(async (req, res) => {
  if (req.user) {
    await User.findByIdAndUpdate(req.user._id, { $inc: { tokenVersion: 1 } });
  }
  clearAuthCookies(res);
  res.status(204).send();
});

export const me = asyncHandler(async (req, res) => {
  res.json({ user: publicUser(req.user) });
});
