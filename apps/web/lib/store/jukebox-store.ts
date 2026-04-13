'use client';

import type {
  PlaybackState,
  QueueState,
  SearchResults,
  SessionState,
  SpotifyDevice,
  SpotifyPlaylist,
  SpotifyTrack
} from '@jukebox/types';
import { create } from 'zustand';
import { authApi } from '../auth-api';
import { ApiClientError } from '../http';
import { spotifyApi } from '../spotify-api';

type JukeboxState = {
  session: SessionState | null;
  playback: PlaybackState | null;
  devices: SpotifyDevice[];
  queue: QueueState | null;
  playlists: SpotifyPlaylist[];
  search: SearchResults | null;
  searchQuery: string;
  activeDeviceId: string | undefined;
  playbackSdk: {
    status:
      | 'idle'
      | 'loading'
      | 'ready'
      | 'unsupported'
      | 'premium_required'
      | 'permission_insufficient'
      | 'autoplay_blocked'
      | 'no_device'
      | 'error';
    message: string;
    deviceId?: string;
    supported: boolean;
  };
  isBusy: boolean;
  isSearching: boolean;
  error: string | null;
  loadBootData: () => Promise<void>;
  refreshPlayback: () => Promise<void>;
  fetchSession: () => Promise<void>;
  fetchQueue: () => Promise<void>;
  fetchPlaylists: () => Promise<void>;
  fetchDevices: () => Promise<void>;
  searchCatalog: (query: string) => Promise<void>;
  setActiveDevice: (deviceId?: string) => void;
  setPlaybackSdkState: (next: Partial<JukeboxState['playbackSdk']>) => void;
  playTrackNow: (track: SpotifyTrack) => Promise<void>;
  playPlaylistNow: (playlist: SpotifyPlaylist) => Promise<void>;
  addTrackToQueue: (track: SpotifyTrack) => Promise<void>;
  play: () => Promise<void>;
  pause: () => Promise<void>;
  next: () => Promise<void>;
  previous: () => Promise<void>;
  setVolume: (value: number) => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
};

const getFriendlyError = (error: unknown) => {
  if (error instanceof ApiClientError) {
    if (error.code === 'network_error' || error.status === 0) {
      return 'No se pudo conectar con el servidor. Verifica red y vuelve a intentar.';
    }

    if (error.code === 'spotify_timeout' || error.status === 504) {
      return 'Spotify no respondió a tiempo. Reintenta en unos segundos.';
    }

    if (error.status === 429) {
      return 'Spotify está limitando solicitudes. Espera unos segundos y reintenta.';
    }

    if (error.code === 'spotify_api_error' && typeof error.message === 'string') {
      return error.message;
    }

    if (error.code === 'session_corrupted') {
      return 'La sesión local estaba corrupta y fue reiniciada. Vuelve a iniciar sesión.';
    }

    if (error.code === 'spotify_refresh_cooldown') {
      return 'Spotify está limitando el refresh de token temporalmente. Intenta de nuevo en unos segundos.';
    }

    if (error.status === 401) {
      return 'Tu sesión de Spotify expiró. Vuelve a iniciar sesión.';
    }
    return error.message;
  }

  return 'Ocurrió un error inesperado.';
};

export const useJukeboxStore = create<JukeboxState>((set, get) => ({
  session: null,
  playback: null,
  devices: [],
  queue: null,
  playlists: [],
  search: null,
  searchQuery: '',
  activeDeviceId: undefined,
  playbackSdk: {
    status: 'idle',
    message: 'Web Playback SDK no inicializado',
    supported: false
  },
  isBusy: false,
  isSearching: false,
  error: null,

  clearError: () => set({ error: null }),

  fetchSession: async () => {
    try {
      const session = await authApi.getSession();
      set({ session, error: null });
    } catch (error) {
      const isAuthError = error instanceof ApiClientError && error.status === 401;
      set({
        session: isAuthError ? { isAuthenticated: false, user: null, scopes: [], expiresAt: null } : null,
        error: getFriendlyError(error)
      });
    }
  },

  fetchDevices: async () => {
    try {
      const rawDevices = await spotifyApi.getDevices();
      const devices = Array.isArray(rawDevices) ? rawDevices : [];
      const active = devices.find((device) => device.is_active)?.id ?? devices[0]?.id;
      set((state) => ({
        devices,
        activeDeviceId: state.activeDeviceId ?? active ?? undefined,
        playbackSdk:
          devices.length === 0 && !['ready', 'loading'].includes(state.playbackSdk.status)
            ? {
                ...state.playbackSdk,
                status: 'no_device',
                message: 'No hay dispositivo activo. Usa Spotify en otro equipo o activa SDK embebido.',
                supported: state.playbackSdk.supported
              }
            : state.playbackSdk
      }));
    } catch (error) {
      set({ error: getFriendlyError(error) });
    }
  },

  refreshPlayback: async () => {
    try {
      const playback = await spotifyApi.getCurrentPlayback();
      set({ playback, error: null });
    } catch (error) {
      set({ error: getFriendlyError(error) });
    }
  },

  fetchQueue: async () => {
    try {
      const queue = await spotifyApi.getQueue();
      set({
        queue:
          queue && Array.isArray((queue as QueueState).queue)
            ? (queue as QueueState)
            : {
                currently_playing: null,
                queue: []
              },
        error: null
      });
    } catch (error) {
      set({ error: getFriendlyError(error) });
    }
  },

  fetchPlaylists: async () => {
    try {
      const playlists = await spotifyApi.getPlaylists(30);
      set({ playlists: Array.isArray(playlists) ? playlists : [], error: null });
    } catch (error) {
      set({ error: getFriendlyError(error) });
    }
  },

  loadBootData: async () => {
    set({ isBusy: true, error: null });
    await get().fetchSession();

    if (!get().session?.isAuthenticated) {
      set({ isBusy: false });
      return;
    }

    await Promise.all([get().fetchDevices(), get().refreshPlayback(), get().fetchQueue(), get().fetchPlaylists()]);
    set({ isBusy: false });
  },

  searchCatalog: async (query: string) => {
    set({ searchQuery: query });
    if (query.trim().length < 2) {
      set({ search: null, isSearching: false });
      return;
    }

    try {
      set({ isSearching: true });
      const search = await spotifyApi.search(query, 18);
      const normalizedSearch =
        search &&
        Array.isArray(search.tracks) &&
        Array.isArray(search.artists) &&
        Array.isArray(search.albums) &&
        Array.isArray(search.playlists)
          ? search
          : {
              tracks: [],
              artists: [],
              albums: [],
              playlists: []
            };
      set({ search: normalizedSearch, error: null, isSearching: false });
    } catch (error) {
      set({ error: getFriendlyError(error), isSearching: false });
    }
  },

  setActiveDevice: (deviceId?: string) => set({ activeDeviceId: deviceId }),

  setPlaybackSdkState: (next) =>
    set((state) => ({
      playbackSdk: {
        ...state.playbackSdk,
        ...next
      }
    })),

  playTrackNow: async (track) => {
    try {
      await spotifyApi.playTrackNow(track, get().activeDeviceId);
      await Promise.all([get().refreshPlayback(), get().fetchQueue()]);
    } catch (error) {
      set({ error: getFriendlyError(error) });
    }
  },

  playPlaylistNow: async (playlist) => {
    try {
      await spotifyApi.play({ context_uri: playlist.uri, device_id: get().activeDeviceId });
      await Promise.all([get().refreshPlayback(), get().fetchQueue()]);
    } catch (error) {
      set({ error: getFriendlyError(error) });
    }
  },

  addTrackToQueue: async (track) => {
    try {
      await spotifyApi.addToQueue(track.uri, get().activeDeviceId);
      await get().fetchQueue();
    } catch (error) {
      set({ error: getFriendlyError(error) });
    }
  },

  play: async () => {
    try {
      await spotifyApi.play({ device_id: get().activeDeviceId });
      await get().refreshPlayback();
    } catch (error) {
      set({ error: getFriendlyError(error) });
    }
  },

  pause: async () => {
    try {
      await spotifyApi.pause(get().activeDeviceId);
      await get().refreshPlayback();
    } catch (error) {
      set({ error: getFriendlyError(error) });
    }
  },

  next: async () => {
    try {
      await spotifyApi.next(get().activeDeviceId);
      await Promise.all([get().refreshPlayback(), get().fetchQueue()]);
    } catch (error) {
      set({ error: getFriendlyError(error) });
    }
  },

  previous: async () => {
    try {
      await spotifyApi.previous(get().activeDeviceId);
      await Promise.all([get().refreshPlayback(), get().fetchQueue()]);
    } catch (error) {
      set({ error: getFriendlyError(error) });
    }
  },

  setVolume: async (value) => {
    try {
      await spotifyApi.setVolume(value, get().activeDeviceId);
      await Promise.all([get().refreshPlayback(), get().fetchDevices()]);
    } catch (error) {
      set({ error: getFriendlyError(error) });
    }
  },

  logout: async () => {
    await authApi.logout();
    set({
      session: { isAuthenticated: false, user: null, scopes: [], expiresAt: null },
      playback: null,
      queue: null,
      playlists: [],
      devices: [],
      search: null,
      searchQuery: '',
      activeDeviceId: undefined,
      isSearching: false,
      playbackSdk: {
        status: 'idle',
        message: 'Web Playback SDK no inicializado',
        supported: false
      }
    });
  }
}));
