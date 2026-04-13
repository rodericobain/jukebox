import { z } from 'zod';
import type { ToolName } from '../tools/definitions.js';
import { SpotifyApiService } from '../services/spotify-api-service.js';
import { SpotifyToolError } from '../utils/errors.js';

const searchInput = z.object({
  query: z.string().min(1),
  limit: z.number().min(1).max(50).default(10)
});

const playInput = z.object({
  uris: z.array(z.string()).optional(),
  context_uri: z.string().optional(),
  device_id: z.string().optional()
});

const deviceInput = z.object({ device_id: z.string().optional() });

const volumeInput = z.object({
  volume_percent: z.number().min(0).max(100),
  device_id: z.string().optional()
});

const queueInput = z.object({
  uri: z.string().min(1),
  device_id: z.string().optional()
});

const playlistInput = z.object({
  limit: z.number().min(1).max(50).default(20)
});

export class SpotifyHandlers {
  constructor(private readonly spotifyService: SpotifyApiService) {}

  async run(tool: ToolName, args: unknown) {
    switch (tool) {
      case 'search_tracks': {
        const input = searchInput.parse(args ?? {});
        const response = await this.spotifyService.search(input.query, 'track', input.limit);
        return response.tracks?.items ?? [];
      }

      case 'search_artists': {
        const input = searchInput.parse(args ?? {});
        const response = await this.spotifyService.search(input.query, 'artist', input.limit);
        return response.artists?.items ?? [];
      }

      case 'search_albums': {
        const input = searchInput.parse(args ?? {});
        const response = await this.spotifyService.search(input.query, 'album', input.limit);
        return response.albums?.items ?? [];
      }

      case 'search_playlists': {
        const input = searchInput.parse(args ?? {});
        const response = await this.spotifyService.search(input.query, 'playlist', input.limit);
        return response.playlists?.items ?? [];
      }

      case 'get_current_playback':
        return this.spotifyService.getCurrentPlayback();

      case 'play': {
        const input = playInput.parse(args ?? {});
        await this.spotifyService.play(input);
        return { ok: true };
      }

      case 'pause': {
        const input = deviceInput.parse(args ?? {});
        await this.spotifyService.pause(input.device_id);
        return { ok: true };
      }

      case 'next_track': {
        const input = deviceInput.parse(args ?? {});
        await this.spotifyService.nextTrack(input.device_id);
        return { ok: true };
      }

      case 'previous_track': {
        const input = deviceInput.parse(args ?? {});
        await this.spotifyService.previousTrack(input.device_id);
        return { ok: true };
      }

      case 'set_volume': {
        const input = volumeInput.parse(args ?? {});
        await this.spotifyService.setVolume(input.volume_percent, input.device_id);
        return { ok: true };
      }

      case 'add_to_queue': {
        const input = queueInput.parse(args ?? {});
        await this.spotifyService.addToQueue(input.uri, input.device_id);
        return { ok: true };
      }

      case 'get_user_playlists': {
        const input = playlistInput.parse(args ?? {});
        const response = await this.spotifyService.getUserPlaylists(input.limit);
        return response.items ?? [];
      }

      default:
        throw new SpotifyToolError('unknown_tool', `Unknown tool ${tool}`, 400);
    }
  }
}
