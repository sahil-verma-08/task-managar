import createError from 'http-errors';

export const requireRole = (...roles) => (req, res, next) => {
  if (!req.user) return next(createError(401, 'Authentication required'));
  if (!roles.includes(req.user.role)) return next(createError(403, 'Insufficient permissions'));
  next();
};
