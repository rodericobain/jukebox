import type { Request, Response, NextFunction } from 'express';
import { HttpError } from '../utils/http-error.js';

export const requireAuth = (req: Request, _res: Response, next: NextFunction) => {
  if (!req.session.spotify || !req.session.user) {
    throw new HttpError(401, {
      code: 'unauthenticated',
      message: 'You must login with Spotify first'
    });
  }

  const spotify = req.session.spotify;
  if (!spotify.accessToken || !spotify.refreshToken || !Number.isFinite(spotify.expiresAt)) {
    req.session.spotify = undefined;
    req.session.user = undefined;
    throw new HttpError(401, {
      code: 'session_corrupted',
      message: 'Spotify session data was invalid and has been reset. Login again.'
    });
  }

  next();
};
