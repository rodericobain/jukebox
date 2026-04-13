import { Router } from 'express';
import { env } from '../../config/env.js';
import { logger } from '../../config/logger.js';
import { asyncHandler } from '../../middleware/async-handler.js';
import { AuthService } from './auth.service.js';
import { HttpError } from '../../utils/http-error.js';
import { SpotifyService } from '../spotify/spotify.service.js';

const authService = new AuthService();
const spotifyService = new SpotifyService();

export const authRouter = Router();

authRouter.get(
  '/login',
  asyncHandler(async (req, res) => {
    const state = authService.createState();
    req.session.spotifyAuthState = {
      value: state,
      createdAt: Date.now()
    };

    res.redirect(authService.getAuthorizeUrl(state));
  })
);

authRouter.get(
  '/callback',
  asyncHandler(async (req, res) => {
    const { code, state, error } = req.query;

    if (error) {
      throw new HttpError(400, {
        code: 'spotify_auth_denied',
        message: `Spotify auth denied: ${String(error)}`
      });
    }

    const expectedState = req.session.spotifyAuthState;
    const isStateObject =
      expectedState && typeof expectedState === 'object' && 'value' in expectedState && 'createdAt' in expectedState;

    if (!code || !state || !isStateObject || expectedState.value !== state) {
      throw new HttpError(400, {
        code: 'spotify_state_invalid',
        message: 'Invalid OAuth state or missing authorization code'
      });
    }

    if (Date.now() - expectedState.createdAt > env.SPOTIFY_OAUTH_STATE_TTL_MS) {
      req.session.spotifyAuthState = undefined;
      throw new HttpError(400, {
        code: 'spotify_state_expired',
        message: 'OAuth state expired. Please retry login.'
      });
    }

    const token = await authService.exchangeCodeForToken(String(code));
    const user = await authService.getCurrentUser(token.accessToken);

    req.session.spotify = token;
    req.session.user = user;
    req.session.spotifyAuthState = undefined;

    await new Promise<void>((resolve, reject) => {
      req.session.save((saveError) => {
        if (saveError) {
          reject(saveError);
          return;
        }
        resolve();
      });
    });

    res.redirect(`${env.WEB_URL}/?auth=success`);
  })
);

authRouter.post(
  '/logout',
  asyncHandler(async (req, res) => {
    await new Promise<void>((resolve, reject) => {
      req.session.destroy((error) => {
        if (error) {
          reject(error);
          return;
        }
        resolve();
      });
    });

    res.clearCookie(env.SESSION_COOKIE_NAME);
    res.json({ ok: true });
  })
);

authRouter.get(
  '/session',
  asyncHandler(async (req, res) => {
    const spotify = req.session.spotify;
    const user = req.session.user;

    if (spotify && (!spotify.accessToken || !spotify.refreshToken || !Number.isFinite(spotify.expiresAt))) {
      logger.warn('Detected corrupted spotify session payload. Resetting session.', {
        sessionId: req.sessionID
      });

      req.session.spotify = undefined;
      req.session.user = undefined;
    }

    res.json({
      ok: true,
      data: {
        isAuthenticated: Boolean(req.session.spotify && user),
        user: req.session.user ?? null,
        scopes: req.session.spotify?.scopes ?? [],
        expiresAt: req.session.spotify?.expiresAt ?? null
      }
    });
  })
);

authRouter.get(
  '/web-playback-token',
  asyncHandler(async (req, res) => {
    if (!req.session.spotify || !req.session.user) {
      throw new HttpError(401, {
        code: 'unauthenticated',
        message: 'Spotify login is required before using Web Playback SDK.'
      });
    }

    const scopes = req.session.spotify.scopes ?? [];
    if (!scopes.includes('streaming')) {
      throw new HttpError(403, {
        code: 'spotify_scope_streaming_missing',
        message: 'Missing streaming scope. Re-login with required Spotify permissions.'
      });
    }

    const accessToken = await spotifyService.resolveAccessToken(req);
    res.json({
      ok: true,
      data: {
        accessToken,
        expiresAt: req.session.spotify?.expiresAt ?? null
      }
    });
  })
);
