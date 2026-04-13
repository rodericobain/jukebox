import type { Request } from 'express';
import { z } from 'zod';
import { env } from '../../config/env.js';
import { logger } from '../../config/logger.js';
import { fetchWithTimeout } from '../../utils/fetch-with-timeout.js';
import { AuthService } from '../auth/auth.service.js';
import { HttpError } from '../../utils/http-error.js';

const SPOTIFY_API_URL = 'https://api.spotify.com/v1';

const spotifySessionSchema = z.object({
  accessToken: z.string().min(1),
  refreshToken: z.string().min(1),
  expiresAt: z.number().finite(),
  scopes: z.array(z.string()).default([])
});

type RefreshResult = {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
  scopes: string[];
};

const parseDetails = async (response: Response) => {
  const text = await response.text();

  try {
    const parsed = JSON.parse(text) as Record<string, unknown>;
    if (typeof parsed.error === 'object') {
      return parsed.error;
    }
    return parsed;
  } catch {
    return { message: text.slice(0, 500) };
  }
};

export class SpotifyService {
  private readonly authService = new AuthService();
  private readonly refreshInflight = new Map<string, Promise<RefreshResult>>();
  private readonly refreshFailureUntil = new Map<string, number>();

  private destroySession(req: Request) {
    req.session.spotify = undefined;
    req.session.user = undefined;
  }

  private readValidatedSession(req: Request) {
    const parsed = spotifySessionSchema.safeParse(req.session.spotify);

    if (!parsed.success) {
      this.destroySession(req);
      throw new HttpError(401, {
        code: 'session_corrupted',
        message: 'Spotify session is invalid. Login is required again.',
        details: parsed.error.flatten()
      });
    }

    return parsed.data;
  }

  private async saveSession(req: Request, token: RefreshResult) {
    req.session.spotify = token;

    await new Promise<void>((resolve, reject) => {
      req.session.save((error) => {
        if (error) {
          reject(error);
          return;
        }
        resolve();
      });
    });
  }

  private async refreshWithGuards(req: Request, current: z.infer<typeof spotifySessionSchema>) {
    const sessionId = req.sessionID;
    const cooldownUntil = this.refreshFailureUntil.get(sessionId);

    if (cooldownUntil && cooldownUntil > Date.now()) {
      throw new HttpError(429, {
        code: 'spotify_refresh_cooldown',
        message: 'Token refresh temporarily throttled after repeated failures. Retry shortly.',
        details: {
          retryAfterMs: cooldownUntil - Date.now()
        }
      });
    }

    const existing = this.refreshInflight.get(sessionId);
    if (existing) {
      return existing;
    }

    const refreshPromise = this.authService
      .refreshAccessToken(current.refreshToken)
      .then(async (refreshed) => {
        await this.saveSession(req, refreshed);
        this.refreshFailureUntil.delete(sessionId);
        return refreshed;
      })
      .catch((error) => {
        this.refreshFailureUntil.set(sessionId, Date.now() + env.SPOTIFY_REFRESH_COOLDOWN_MS);

        if (error instanceof HttpError && error.payload.code === 'spotify_refresh_token_invalid') {
          this.destroySession(req);
        }

        logger.warn('Spotify token refresh failed', {
          sessionId,
          code: error instanceof HttpError ? error.payload.code : 'unknown_error'
        });

        throw error;
      })
      .finally(() => {
        this.refreshInflight.delete(sessionId);
      });

    this.refreshInflight.set(sessionId, refreshPromise);
    return refreshPromise;
  }

  async resolveAccessToken(req: Request, options?: { forceRefresh?: boolean }) {
    if (!req.session.spotify || !req.session.user) {
      throw new HttpError(401, {
        code: 'unauthenticated',
        message: 'No Spotify session. Login is required.'
      });
    }

    const spotify = this.readValidatedSession(req);
    const skewMs = 30_000;

    if (!options?.forceRefresh && spotify.expiresAt - skewMs > Date.now()) {
      return spotify.accessToken;
    }

    const refreshed = await this.refreshWithGuards(req, spotify);
    return refreshed.accessToken;
  }

  private async executeSpotifyRequest(token: string, endpoint: string, init: RequestInit = {}) {
    try {
      return await fetchWithTimeout(
        `${SPOTIFY_API_URL}${endpoint}`,
        {
          ...init,
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
            ...(init.headers ?? {})
          }
        },
        env.SPOTIFY_API_TIMEOUT_MS
      );
    } catch (error) {
      throw new HttpError(504, {
        code: 'spotify_timeout',
        message: 'Spotify API request timed out',
        details: {
          endpoint,
          reason: error instanceof Error ? error.message : String(error)
        }
      });
    }
  }

  private async callSpotify<T = any>(
    req: Request,
    endpoint: string,
    init: RequestInit = {},
    allowEmptyBody = false
  ): Promise<T> {
    let accessToken = await this.resolveAccessToken(req);
    let response = await this.executeSpotifyRequest(accessToken, endpoint, init);

    if (response.status === 401) {
      accessToken = await this.resolveAccessToken(req, { forceRefresh: true });
      response = await this.executeSpotifyRequest(accessToken, endpoint, init);
    }

    if (!response.ok) {
      const details = await parseDetails(response);
      const message =
        response.status === 404
          ? 'No active Spotify device found'
          : response.status === 403
            ? 'Insufficient Spotify permissions or Premium required'
            : response.status === 429
              ? 'Spotify rate limit reached. Retry shortly.'
              : response.status === 401
                ? 'Spotify authentication expired. Login again.'
                : 'Spotify API request failed';

      throw new HttpError(response.status, {
        code: 'spotify_api_error',
        message,
        details: {
          endpoint,
          status: response.status,
          reason: details
        }
      });
    }

    if (response.status === 204) {
      return {} as T;
    }

    const payloadText = await response.text();
    if (!payloadText.trim()) {
      if (allowEmptyBody) {
        return {} as T;
      }

      throw new HttpError(502, {
        code: 'spotify_payload_empty',
        message: 'Spotify API returned an unexpected empty payload',
        details: { endpoint }
      });
    }

    try {
      return JSON.parse(payloadText) as T;
    } catch {
      throw new HttpError(502, {
        code: 'spotify_payload_invalid',
        message: 'Spotify API returned invalid JSON payload',
        details: { endpoint }
      });
    }
  }

  search(req: Request, query: string, types: string[], limit: number): Promise<any> {
    const params = new URLSearchParams({
      q: query,
      type: types.join(','),
      limit: String(limit)
    });
    return this.callSpotify(req, `/search?${params.toString()}`);
  }

  getCurrentPlayback(req: Request): Promise<any> {
    return this.callSpotify(req, '/me/player', {}, true);
  }

  getDevices(req: Request): Promise<any> {
    return this.callSpotify(req, '/me/player/devices');
  }

  getQueue(req: Request): Promise<any> {
    return this.callSpotify(req, '/me/player/queue');
  }

  getUserPlaylists(req: Request, limit = 20): Promise<any> {
    return this.callSpotify(req, `/me/playlists?limit=${limit}`);
  }

  play(req: Request, payload: { uris?: string[]; context_uri?: string; device_id?: string }): Promise<any> {
    const query = payload.device_id ? `?device_id=${encodeURIComponent(payload.device_id)}` : '';
    const body = JSON.stringify(
      payload.context_uri || payload.uris ? { uris: payload.uris, context_uri: payload.context_uri } : {}
    );
    return this.callSpotify(req, `/me/player/play${query}`, { method: 'PUT', body }, true);
  }

  transferPlayback(req: Request, payload: { device_id: string; play?: boolean }): Promise<any> {
    const body = JSON.stringify({
      device_ids: [payload.device_id],
      play: payload.play ?? false
    });
    return this.callSpotify(req, '/me/player', { method: 'PUT', body }, true);
  }

  pause(req: Request, device_id?: string): Promise<any> {
    const query = device_id ? `?device_id=${encodeURIComponent(device_id)}` : '';
    return this.callSpotify(req, `/me/player/pause${query}`, { method: 'PUT' }, true);
  }

  next(req: Request, device_id?: string): Promise<any> {
    const query = device_id ? `?device_id=${encodeURIComponent(device_id)}` : '';
    return this.callSpotify(req, `/me/player/next${query}`, { method: 'POST' }, true);
  }

  previous(req: Request, device_id?: string): Promise<any> {
    const query = device_id ? `?device_id=${encodeURIComponent(device_id)}` : '';
    return this.callSpotify(req, `/me/player/previous${query}`, { method: 'POST' }, true);
  }

  setVolume(req: Request, volume_percent: number, device_id?: string): Promise<any> {
    const query = new URLSearchParams({ volume_percent: String(volume_percent) });
    if (device_id) {
      query.set('device_id', device_id);
    }

    return this.callSpotify(req, `/me/player/volume?${query.toString()}`, { method: 'PUT' }, true);
  }

  addToQueue(req: Request, uri: string, device_id?: string): Promise<any> {
    const query = new URLSearchParams({ uri });
    if (device_id) {
      query.set('device_id', device_id);
    }

    return this.callSpotify(req, `/me/player/queue?${query.toString()}`, { method: 'POST' }, true);
  }
}
