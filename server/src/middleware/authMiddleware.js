import createError from 'http-errors';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { env } from '../config/env.js';
import { getCookie } from '../utils/cookies.js';

export async function authMiddleware(req, res, next) {
  try {
    const token = getCookie(req, 'accessToken') || req.headers.authorization?.replace('Bearer ', '');
    if (!token) throw createError(401, 'Authentication required');

    const payload = jwt.verify(token, env.jwtAccessSecret);
    const user = await User.findById(payload.sub).select('-password');
    if (!user) throw createError(401, 'User no longer exists');

    req.user = user;
    next();
  } catch (error) {
    next(createError(401, 'Invalid or expired access token'));
  }
}
