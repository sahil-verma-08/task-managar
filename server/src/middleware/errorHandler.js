import { ZodError } from 'zod';
import { env } from '../config/env.js';

export function notFound(req, res, next) {
  const error = new Error(`Route not found: ${req.originalUrl}`);
  error.status = 404;
  next(error);
}

export function errorHandler(error, req, res, next) {
  const status = error.status || error.statusCode || 500;

  if (error instanceof ZodError) {
    return res.status(422).json({
      message: 'Validation failed',
      errors: error.errors.map((issue) => ({ path: issue.path.join('.'), message: issue.message }))
    });
  }

  if (error.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid resource id' });
  }

  if (error.code === 11000) {
    return res.status(409).json({ message: 'Resource already exists' });
  }

  res.status(status).json({
    message: error.message || 'Internal server error',
    stack: env.isProduction ? undefined : error.stack
  });
}
