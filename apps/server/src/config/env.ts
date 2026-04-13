import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  SERVER_PORT: z.coerce.number().default(8787),
  APP_URL: z.string().url().default('http://localhost:8787'),
  WEB_URL: z.string().url().default('http://localhost:3000'),
  WEB_URL_ADDITIONAL: z.string().optional(),
  SESSION_SECRET: z.string().min(16),
  SESSION_COOKIE_NAME: z.string().default('jukebox.sid'),
  SESSION_COOKIE_SECURE: z.coerce.boolean().optional(),
  SESSION_COOKIE_SAME_SITE: z.enum(['lax', 'strict', 'none']).default('lax'),
  SESSION_MAX_AGE_MS: z.coerce.number().positive().default(1000 * 60 * 60 * 24 * 7),
  TRUST_PROXY: z.coerce.number().optional(),
  SPOTIFY_REFRESH_COOLDOWN_MS: z.coerce.number().positive().default(30_000),
  SPOTIFY_OAUTH_STATE_TTL_MS: z.coerce.number().positive().default(10 * 60 * 1000),
  SPOTIFY_API_TIMEOUT_MS: z.coerce.number().positive().default(12_000),
  SPOTIFY_CLIENT_ID: z.string().min(5),
  SPOTIFY_CLIENT_SECRET: z.string().min(5),
  SPOTIFY_REDIRECT_URI: z.string().url(),
  SPOTIFY_SCOPES: z
    .string()
    .default(
      [
        'user-read-private',
        'user-read-email',
        'user-read-playback-state',
        'user-modify-playback-state',
        'user-read-currently-playing',
        'streaming',
        'playlist-read-private',
        'playlist-read-collaborative',
        'user-library-read'
      ].join(' ')
    )
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const issues = parsed.error.issues
    .map((issue) => `${issue.path.join('.') || 'env'}: ${issue.message}`)
    .join('\n');
  throw new Error(`Invalid environment variables:\n${issues}`);
}

export const env = parsed.data;
