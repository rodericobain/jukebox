import type { SessionState } from '@jukebox/types';
import { appConfig } from './config';
import { apiFetch } from './http';

export const authApi = {
  getSession: () => apiFetch<SessionState>('/auth/session'),
  getWebPlaybackToken: () => apiFetch<{ accessToken: string; expiresAt: number | null }>('/auth/web-playback-token'),
  logout: () => apiFetch('/auth/logout', { method: 'POST' }),
  redirectToSpotify: () => {
    if (typeof window !== 'undefined') {
      window.location.assign(`${appConfig.apiBaseUrl}/auth/login`);
    }
  }
};
