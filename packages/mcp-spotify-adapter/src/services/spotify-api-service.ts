import { mcpEnv } from '../utils/env.js';
import { SpotifyToolError } from '../utils/errors.js';
import { TokenProvider } from '../auth/token-provider.js';
import { fetchWithTimeout } from '../utils/fetch-with-timeout.js';

export class SpotifyApiService {
  constructor(private readonly tokenProvider: TokenProvider) {}

  private async execute(endpoint: string, init?: RequestInit) {
    try {
      const accessToken = await this.tokenProvider.getAccessToken();
      return await fetchWithTimeout(
        `https://api.spotify.com/v1${endpoint}`,
        {
          ...init,
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
            ...(init?.headers ?? {})
          }
        },
        mcpEnv.MCP_SPOTIFY_API_TIMEOUT_MS
      );
    } catch (error) {
      throw new SpotifyToolError(
        'spotify_timeout',
        `Spotify request timed out or failed before response (${endpoint})`,
        504,
        error instanceof Error ? error.message : String(error)
      );
    }
  }

  private async request<T = any>(endpoint: string, init?: RequestInit, noContent = false): Promise<T> {
    let response = await this.execute(endpoint, init);

    if (response.status === 401 && this.tokenProvider.hasRefreshToken()) {
      this.tokenProvider.invalidateAccessToken();
      response = await this.execute(endpoint, init);
    }

    if (!response.ok) {
      const details = (await response.text()).slice(0, 500);
      const message =
        response.status === 401
          ? 'Spotify authentication failed or token expired'
          : response.status === 403
            ? 'Spotify Premium or missing scopes required'
            : response.status === 404
              ? 'No active Spotify device found'
              : response.status === 429
                ? 'Spotify rate limit reached. Retry shortly.'
                : `Spotify API error at ${endpoint}`;

      throw new SpotifyToolError(
        'spotify_api_error',
        `${message}: ${response.status} ${response.statusText}`,
        response.status,
        details || undefined
      );
    }

    if (response.status === 204) {
      return {} as T;
    }

    const text = await response.text();
    if (!text.trim()) {
      if (noContent) {
        return {} as T;
      }

      throw new SpotifyToolError('spotify_payload_empty', `Spotify returned empty payload at ${endpoint}`, 502);
    }

    try {
      return JSON.parse(text) as T;
    } catch {
      throw new SpotifyToolError('spotify_payload_invalid', `Spotify returned invalid payload at ${endpoint}`, 502);
    }
  }

  search(query: string, type: 'track' | 'artist' | 'album' | 'playlist', limit = 10): Promise<any> {
    const params = new URLSearchParams({ q: query, type, limit: String(limit) });
    return this.request(`/search?${params.toString()}`);
  }

  getCurrentPlayback(): Promise<any> {
    return this.request('/me/player', undefined, true);
  }

  play(payload: { uris?: string[]; context_uri?: string; device_id?: string }): Promise<any> {
    const deviceId = payload.device_id || mcpEnv.MCP_SPOTIFY_DEFAULT_DEVICE_ID;
    const query = deviceId ? `?device_id=${encodeURIComponent(deviceId)}` : '';
    const body = JSON.stringify(
      payload.uris || payload.context_uri ? { uris: payload.uris, context_uri: payload.context_uri } : {}
    );
    return this.request(`/me/player/play${query}`, { method: 'PUT', body }, true);
  }

  pause(deviceId?: string): Promise<any> {
    const id = deviceId || mcpEnv.MCP_SPOTIFY_DEFAULT_DEVICE_ID;
    const query = id ? `?device_id=${encodeURIComponent(id)}` : '';
    return this.request(`/me/player/pause${query}`, { method: 'PUT' }, true);
  }

  nextTrack(deviceId?: string): Promise<any> {
    const id = deviceId || mcpEnv.MCP_SPOTIFY_DEFAULT_DEVICE_ID;
    const query = id ? `?device_id=${encodeURIComponent(id)}` : '';
    return this.request(`/me/player/next${query}`, { method: 'POST' }, true);
  }

  previousTrack(deviceId?: string): Promise<any> {
    const id = deviceId || mcpEnv.MCP_SPOTIFY_DEFAULT_DEVICE_ID;
    const query = id ? `?device_id=${encodeURIComponent(id)}` : '';
    return this.request(`/me/player/previous${query}`, { method: 'POST' }, true);
  }

  setVolume(volume_percent: number, deviceId?: string): Promise<any> {
    const id = deviceId || mcpEnv.MCP_SPOTIFY_DEFAULT_DEVICE_ID;
    const query = new URLSearchParams({ volume_percent: String(volume_percent) });
    if (id) {
      query.set('device_id', id);
    }

    return this.request(`/me/player/volume?${query.toString()}`, { method: 'PUT' }, true);
  }

  addToQueue(uri: string, deviceId?: string): Promise<any> {
    const id = deviceId || mcpEnv.MCP_SPOTIFY_DEFAULT_DEVICE_ID;
    const query = new URLSearchParams({ uri });
    if (id) {
      query.set('device_id', id);
    }

    return this.request(`/me/player/queue?${query.toString()}`, { method: 'POST' }, true);
  }

  getUserPlaylists(limit = 20): Promise<any> {
    return this.request(`/me/playlists?limit=${limit}`);
  }
}
