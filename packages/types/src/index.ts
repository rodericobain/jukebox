export type SpotifyImage = {
  url: string;
  width: number | null;
  height: number | null;
};

export type SpotifyArtist = {
  id: string;
  name: string;
};

export type SpotifyAlbum = {
  id: string;
  name: string;
  images: SpotifyImage[];
  release_date?: string;
};

export type SpotifyTrack = {
  id: string;
  uri: string;
  name: string;
  duration_ms: number;
  explicit: boolean;
  preview_url: string | null;
  artists: SpotifyArtist[];
  album: SpotifyAlbum;
};

export type SpotifyDevice = {
  id: string | null;
  is_active: boolean;
  is_restricted: boolean;
  name: string;
  type: string;
  volume_percent: number | null;
};

export type PlaybackState = {
  device: SpotifyDevice;
  shuffle_state: boolean;
  repeat_state: 'off' | 'track' | 'context';
  timestamp: number;
  progress_ms: number;
  is_playing: boolean;
  item: SpotifyTrack | null;
  currently_playing_type: string;
};

export type QueueState = {
  currently_playing: SpotifyTrack | null;
  queue: SpotifyTrack[];
};

export type SpotifyPlaylist = {
  id: string;
  uri: string;
  name: string;
  description: string;
  owner: {
    id: string;
    display_name: string;
  };
  images: SpotifyImage[];
  tracks: {
    total: number;
  };
};

export type SearchResults = {
  tracks: SpotifyTrack[];
  artists: SpotifyArtist[];
  albums: SpotifyAlbum[];
  playlists: SpotifyPlaylist[];
};

export type SessionUser = {
  id: string;
  display_name: string;
  email?: string;
  images: SpotifyImage[];
};

export type SessionState = {
  isAuthenticated: boolean;
  user: SessionUser | null;
  scopes: string[];
  expiresAt: number | null;
};

export type ApiErrorPayload = {
  code: string;
  message: string;
  details?: unknown;
};

export type ToolResponse<T = unknown> = {
  ok: boolean;
  data?: T;
  error?: ApiErrorPayload;
};

export type SearchToolInput = {
  query: string;
  limit?: number;
};

export type PlayToolInput = {
  uris?: string[];
  context_uri?: string;
  device_id?: string;
};

export type VolumeToolInput = {
  volume_percent: number;
  device_id?: string;
};

export type AddToQueueInput = {
  uri: string;
  device_id?: string;
};
