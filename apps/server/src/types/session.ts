import 'express-session';
import type { SessionUser } from '@jukebox/types';

declare module 'express-session' {
  interface SessionData {
    spotifyAuthState?: {
      value: string;
      createdAt: number;
    };
    spotify?: {
      accessToken: string;
      refreshToken: string;
      expiresAt: number;
      scopes: string[];
    };
    user?: SessionUser;
  }
}
