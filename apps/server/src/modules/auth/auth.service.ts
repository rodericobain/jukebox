import crypto from 'node:crypto';
import { z } from 'zod';
import { env } from '../../config/env.js';
import { HttpError } from '../../utils/http-error.js';
import { fetchWithTimeout } from '../../utils/fetch-with-timeout.js';
import type { SessionUser } from '@jukebox/types';

const spotifyTokenResponseSchema = z.object({
  access_token: z.string().min(1),
  token_type: z.string().min(1),
  expires_in: z.number().int().positive(),
  refresh_token: z.string().min(1).optional(),
  scope: z.string().optional()
});

const spotifyUserSchema = z.object({
  id: z.string().min(1),
  display_name: z.string().min(1).default('Spotify User'),
  email: z.string().optional(),
  images: z
    .array(
      z.object({
        url: z.string().url(),
        width: z.number().nullable(),
        height: z.number().nullable()
      })
    )
    .default([])
});

const encodeBasicAuth = () =>
  Buffer.from(`${env.SPOTIFY_CLIENT_ID}:${env.SPOTIFY_CLIENT_SECRET}`).toString('base64');

const parseResponseText = async (response: Response) => {
  const text = await response.text();

  try {
    return JSON.parse(text) as Record<string, unknown>;
  } catch {
    return text;
  }
};

const sanitizeDetails = (details: unknown) => {
  if (typeof details === 'string') {
    return details.slice(0, 500);
  }

  if (details && typeof details === 'object') {
    return details;
  }

  return undefined;
};

const tokenRequest = async (body: URLSearchParams) => {
  return fetchWithTimeout(
    'https://accounts.spotify.com/api/token',
    {
      method: 'POST',
      headers: {
        Authorization: `Basic ${encodeBasicAuth()}`,
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body
    },
    env.SPOTIFY_API_TIMEOUT_MS
  );
};

export class AuthService {
  createState() {
    return crypto.randomBytes(16).toString('hex');
  }

  getAuthorizeUrl(state: string) {
    const url = new URL('https://accounts.spotify.com/authorize');
    url.searchParams.set('response_type', 'code');
    url.searchParams.set('client_id', env.SPOTIFY_CLIENT_ID);
    url.searchParams.set('scope', env.SPOTIFY_SCOPES);
    url.searchParams.set('redirect_uri', env.SPOTIFY_REDIRECT_URI);
    url.searchParams.set('state', state);
    url.searchParams.set('show_dialog', 'false');
    return url.toString();
  }

  async exchangeCodeForToken(code: string) {
    let response: Response;

    try {
      response = await tokenRequest(
        new URLSearchParams({
          grant_type: 'authorization_code',
          code,
          redirect_uri: env.SPOTIFY_REDIRECT_URI
        })
      );
    } catch (error) {
      throw new HttpError(504, {
        code: 'spotify_token_exchange_timeout',
        message: 'Spotify token exchange timed out',
        details: sanitizeDetails(error instanceof Error ? error.message : String(error))
      });
    }

    if (!response.ok) {
      const details = sanitizeDetails(await parseResponseText(response));
      throw new HttpError(400, {
        code: 'spotify_token_exchange_failed',
        message: 'Spotify token exchange failed',
        details
      });
    }

    const parsed = spotifyTokenResponseSchema.safeParse(await response.json());

    if (!parsed.success) {
      throw new HttpError(502, {
        code: 'spotify_token_payload_invalid',
        message: 'Spotify token payload was invalid',
        details: parsed.error.flatten()
      });
    }

    if (!parsed.data.refresh_token) {
      throw new HttpError(400, {
        code: 'spotify_refresh_token_missing',
        message: 'Spotify did not return refresh token. Revoke app access and login again.'
      });
    }

    return {
      accessToken: parsed.data.access_token,
      refreshToken: parsed.data.refresh_token,
      expiresAt: Date.now() + parsed.data.expires_in * 1000,
      scopes: (parsed.data.scope ?? env.SPOTIFY_SCOPES).split(' ').filter(Boolean)
    };
  }

  async refreshAccessToken(refreshToken: string) {
    let response: Response;

    try {
      response = await tokenRequest(
        new URLSearchParams({
          grant_type: 'refresh_token',
          refresh_token: refreshToken
        })
      );
    } catch (error) {
      throw new HttpError(504, {
        code: 'spotify_refresh_timeout',
        message: 'Spotify token refresh timed out',
        details: sanitizeDetails(error instanceof Error ? error.message : String(error))
      });
    }

    if (!response.ok) {
      const details = sanitizeDetails(await parseResponseText(response));
      const serialized = typeof details === 'string' ? details : JSON.stringify(details);
      const isInvalidGrant = response.status === 400 && serialized.includes('invalid_grant');

      throw new HttpError(isInvalidGrant ? 401 : 502, {
        code: isInvalidGrant ? 'spotify_refresh_token_invalid' : 'spotify_refresh_failed',
        message: isInvalidGrant
          ? 'Spotify refresh token is no longer valid. User must login again.'
          : 'Spotify token refresh failed',
        details
      });
    }

    const parsed = spotifyTokenResponseSchema.safeParse(await response.json());

    if (!parsed.success) {
      throw new HttpError(502, {
        code: 'spotify_refresh_payload_invalid',
        message: 'Spotify refresh payload was invalid',
        details: parsed.error.flatten()
      });
    }

    return {
      accessToken: parsed.data.access_token,
      refreshToken: parsed.data.refresh_token ?? refreshToken,
      expiresAt: Date.now() + parsed.data.expires_in * 1000,
      scopes: (parsed.data.scope ?? env.SPOTIFY_SCOPES).split(' ').filter(Boolean)
    };
  }

  async getCurrentUser(accessToken: string): Promise<SessionUser> {
    let response: Response;

    try {
      response = await fetchWithTimeout(
        'https://api.spotify.com/v1/me',
        {
          headers: {
            Authorization: `Bearer ${accessToken}`
          }
        },
        env.SPOTIFY_API_TIMEOUT_MS
      );
    } catch (error) {
      throw new HttpError(504, {
        code: 'spotify_user_profile_timeout',
        message: 'Fetching Spotify user profile timed out',
        details: sanitizeDetails(error instanceof Error ? error.message : String(error))
      });
    }

    if (!response.ok) {
      const details = sanitizeDetails(await parseResponseText(response));
      throw new HttpError(401, {
        code: 'spotify_user_profile_failed',
        message: 'Failed to fetch Spotify user profile',
        details
      });
    }

    const parsed = spotifyUserSchema.safeParse(await response.json());

    if (!parsed.success) {
      throw new HttpError(502, {
        code: 'spotify_user_profile_invalid',
        message: 'Spotify user profile payload was invalid',
        details: parsed.error.flatten()
      });
    }

    return {
      id: parsed.data.id,
      display_name: parsed.data.display_name,
      email: parsed.data.email,
      images: parsed.data.images
    };
  }
}
