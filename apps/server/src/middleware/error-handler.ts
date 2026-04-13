import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { env } from '../config/env.js';
import { logger } from '../config/logger.js';
import { isHttpError } from '../utils/http-error.js';

export const errorHandler = (error: unknown, req: Request, res: Response, _next: NextFunction) => {
  if (error instanceof ZodError) {
    logger.warn('Validation failed', {
      path: req.path,
      method: req.method
    });

    const payload =
      env.NODE_ENV === 'production'
        ? {
            code: 'validation_error',
            message: 'Invalid request payload'
          }
        : {
            code: 'validation_error',
            message: 'Invalid request payload',
            details: error.flatten()
          };

    res.status(400).json({ ok: false, error: payload });
    return;
  }

  if (isHttpError(error)) {
    logger.warn('Request failed', {
      status: error.status,
      code: error.payload.code,
      path: req.path,
      method: req.method
    });

    const safePayload =
      env.NODE_ENV === 'production'
        ? {
            code: error.payload.code,
            message: error.payload.message
          }
        : error.payload;

    res.status(error.status).json({ ok: false, error: safePayload });
    return;
  }

  if (error instanceof Error && error.message.startsWith('CORS blocked for origin')) {
    logger.warn('CORS blocked request', {
      path: req.path,
      method: req.method,
      reason: error.message
    });
    res.status(403).json({
      ok: false,
      error: {
        code: 'cors_blocked',
        message: 'Origin is not allowed by CORS policy'
      }
    });
    return;
  }

  logger.error('Unhandled error', error);
  res.status(500).json({
    ok: false,
    error: {
      code: 'internal_error',
      message: 'Unexpected server error'
    }
  });
};
