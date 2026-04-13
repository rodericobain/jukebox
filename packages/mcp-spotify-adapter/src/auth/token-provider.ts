import { mcpEnv } from '../utils/env.js';
import { SpotifyToolError } from '../utils/errors.js';
import { fetchWithTimeout } from '../utils/fetch-with-timeout.js';

type TokenState = {
  accessToken: string;
  refreshToken?: string;
  expiresAt?: number;
};

export class TokenProvider {
  private state: TokenState;
  private refreshInflight: Promise<void> | null = null;

  constructor() {
    this.state = {
      accessToken: mcpEnv.MCP_SPOTIFY_ACCESS_TOKEN || '',
      refreshToken: mcpEnv.MCP_SPOTIFY_REFRESH_TOKEN
    };
  }

  private async refresh() {
    if (!this.state.refreshToken) {
      throw new SpotifyToolError(
        'missing_refresh_token',
        'No refresh token configured. Set MCP_SPOTIFY_REFRESH_TOKEN or MCP_SPOTIFY_ACCESS_TOKEN.'
      );
    }

    if (!mcpEnv.SPOTIFY_CLIENT_ID || !mcpEnv.SPOTIFY_CLIENT_SECRET) {
      throw new SpotifyToolError(
        'missing_client_credentials',
        'SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET are required to refresh MCP Spotify tokens.'
      );
    }

    const auth = Buffer.from(`${mcpEnv.SPOTIFY_CLIENT_ID}:${mcpEnv.SPOTIFY_CLIENT_SECRET}`).toString('base64');
    let response: Response;
    try {
      response = await fetchWithTimeout(
        'https://accounts.spotify.com/api/token',
        {
          method: 'POST',
          headers: {
            Authorization: `Basic ${auth}`,
            'Content-Type': 'application/x-www-form-urlencoded'
          },
          body: new URLSearchParams({
            grant_type: 'refresh_token',
            refresh_token: this.state.refreshToken
          })
        },
        mcpEnv.MCP_SPOTIFY_API_TIMEOUT_MS
      );
    } catch (error) {
      throw new SpotifyToolError(
        'refresh_timeout',
        'Spotify token refresh timed out',
        504,
        error instanceof Error ? error.message : String(error)
      );
    }

    if (!response.ok) {
      const details = (await response.text()).slice(0, 500);
      throw new SpotifyToolError(
        'refresh_failed',
        `Failed to refresh Spotify token (${response.status})`,
        response.status,
        details || undefined
      );
    }

    const payload = (await response.json()) as {
      access_token: string;
      refresh_token?: string;
      expires_in: number;
    };

    this.state.accessToken = payload.access_token;
    this.state.refreshToken = payload.refresh_token ?? this.state.refreshToken;
    this.state.expiresAt = Date.now() + payload.expires_in * 1000;
  }

  async getAccessToken() {
    if (!this.state.accessToken && !this.state.refreshToken) {
      throw new SpotifyToolError(
        'missing_tokens',
        'Missing Spotify tokens. Configure MCP_SPOTIFY_ACCESS_TOKEN or MCP_SPOTIFY_REFRESH_TOKEN.'
      );
    }

    const skewMs = 20_000;
    if (!this.state.accessToken || (this.state.expiresAt && this.state.expiresAt - skewMs < Date.now())) {
      if (!this.refreshInflight) {
        this.refreshInflight = this.refresh().finally(() => {
          this.refreshInflight = null;
        });
      }
      await this.refreshInflight;
    }

    return this.state.accessToken;
  }

  hasRefreshToken() {
    return Boolean(this.state.refreshToken);
  }

  invalidateAccessToken() {
    this.state.accessToken = '';
    this.state.expiresAt = 0;
  }
}
