import type {
  PlaybackState,
  QueueState,
  SearchResults,
  SpotifyDevice,
  SpotifyPlaylist,
  SpotifyTrack
} from '@jukebox/types';
import { apiFetch } from './http';

type PlayPayload = {
  uris?: string[];
  context_uri?: string;
  device_id?: string;
};

export const spotifyApi = {
  search: (query: string, limit = 15) =>
    apiFetch<SearchResults>(
      `/api/spotify/search?q=${encodeURIComponent(query)}&type=track,artist,album,playlist&limit=${limit}`
    ),
  getCurrentPlayback: () => apiFetch<PlaybackState | null>('/api/spotify/playback/current'),
  getDevices: () => apiFetch<SpotifyDevice[]>('/api/spotify/playback/devices'),
  getQueue: () => apiFetch<QueueState>('/api/spotify/queue'),
  getPlaylists: (limit = 20) => apiFetch<SpotifyPlaylist[]>(`/api/spotify/playlists?limit=${limit}`),
  transferPlayback: (deviceId: string, play = false) =>
    apiFetch('/api/spotify/playback/transfer', {
      method: 'POST',
      body: JSON.stringify({ device_id: deviceId, play })
    }),
  play: (payload: PlayPayload = {}) =>
    apiFetch('/api/spotify/playback/play', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  playTrackNow: (track: SpotifyTrack, deviceId?: string) =>
    apiFetch('/api/spotify/playback/play', {
      method: 'POST',
      body: JSON.stringify({ uris: [track.uri], device_id: deviceId })
    }),
  pause: (deviceId?: string) =>
    apiFetch('/api/spotify/playback/pause', {
      method: 'POST',
      body: JSON.stringify({ device_id: deviceId })
    }),
  next: (deviceId?: string) =>
    apiFetch('/api/spotify/playback/next', {
      method: 'POST',
      body: JSON.stringify({ device_id: deviceId })
    }),
  previous: (deviceId?: string) =>
    apiFetch('/api/spotify/playback/previous', {
      method: 'POST',
      body: JSON.stringify({ device_id: deviceId })
    }),
  setVolume: (volume: number, deviceId?: string) =>
    apiFetch('/api/spotify/playback/volume', {
      method: 'POST',
      body: JSON.stringify({ volume_percent: volume, device_id: deviceId })
    }),
  addToQueue: (uri: string, deviceId?: string) =>
    apiFetch('/api/spotify/queue', {
      method: 'POST',
      body: JSON.stringify({ uri, device_id: deviceId })
    })
};
