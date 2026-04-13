'use client';

import Link from 'next/link';
import { BrassButton, LedPill } from '@jukebox/ui';
import { useEffect } from 'react';
import { AlertCircle, Disc3, Wrench } from 'lucide-react';
import { useShallow } from 'zustand/react/shallow';
import { useIdle } from '../lib/hooks/use-idle';
import { useJukeboxStore } from '../lib/store/jukebox-store';
import { AmbientOverlay } from './ambient-overlay';
import { DevicePanel } from './device-panel';
import { NowPlayingCard } from './now-playing-card';
import { PlaybackSdkStatusPanel } from './playback-sdk-status-panel';
import { PlayerControls } from './player-controls';
import { PlaylistsPanel } from './playlists-panel';
import { PwaInstallHint } from './pwa-install-hint';
import { QueuePanel } from './queue-panel';
import { SearchPanel } from './search-panel';
import { SpotifyWebPlaybackBridge } from './spotify-web-playback-bridge';

export const AppShell = () => {
  const {
    session,
    isBusy,
    error,
    loadBootData,
    refreshPlayback,
    fetchQueue,
    logout,
    clearError
  } = useJukeboxStore(
    useShallow((state) => ({
      session: state.session,
      isBusy: state.isBusy,
      error: state.error,
      loadBootData: state.loadBootData,
      refreshPlayback: state.refreshPlayback,
      fetchQueue: state.fetchQueue,
      logout: state.logout,
      clearError: state.clearError
    }))
  );

  const isIdle = useIdle(55_000);

  useEffect(() => {
    void loadBootData();
  }, [loadBootData]);

  useEffect(() => {
    if (!session?.isAuthenticated) {
      return;
    }

    const interval = setInterval(() => {
      void refreshPlayback();
      void fetchQueue();
    }, 8000);

    return () => clearInterval(interval);
  }, [session?.isAuthenticated, refreshPlayback, fetchQueue]);

  if (isBusy && !session) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p className="font-display text-3xl text-amber-100">Inicializando Jukebox...</p>
      </main>
    );
  }

  return (
    <main className="relative min-h-screen overflow-hidden pb-[max(env(safe-area-inset-bottom),1rem)]">
      <SpotifyWebPlaybackBridge />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_16%,rgba(255,173,92,0.24),rgba(12,8,11,0.96)_66%)]" />
      <div className="pointer-events-none absolute -left-20 top-24 h-80 w-80 animate-glow rounded-full bg-amber-400/15 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 bottom-8 h-96 w-96 animate-glow rounded-full bg-rose-500/10 blur-3xl" />

      <div className="relative z-10 mx-auto flex max-w-[1300px] flex-col gap-4 px-4 pb-6 pt-[max(env(safe-area-inset-top),1rem)] md:px-8">
        <header className="rounded-[2rem] border border-amber-100/20 bg-black/25 p-4 backdrop-blur-xl">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="font-display text-4xl tracking-[0.08em] text-amber-100 md:text-5xl">Wurlitzer Spotify Jukebox</h1>
              <p className="text-sm text-amber-100/75">Diseño premium retro-futurista para iPad</p>
            </div>

            <div className="flex items-center gap-2">
              <LedPill label={session?.isAuthenticated ? 'Spotify conectado' : 'Desconectado'} active={Boolean(session?.isAuthenticated)} />
              <PwaInstallHint />
              <Link
                href="/jukebox"
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-amber-100/20 bg-black/30 px-4 text-sm text-amber-100 transition hover:border-amber-100/40"
              >
                <Disc3 className="h-4 w-4" /> Jukebox Mode
              </Link>
              <Link
                href="/dev"
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-amber-100/20 bg-black/30 px-4 text-sm text-amber-100 transition hover:border-amber-100/40"
              >
                <Wrench className="h-4 w-4" /> Dev
              </Link>
              <BrassButton className="h-11 px-4" onClick={() => void logout()}>
                Logout
              </BrassButton>
            </div>
          </div>
        </header>

        {isBusy ? (
          <div className="rounded-2xl border border-amber-100/20 bg-black/20 px-4 py-2 text-xs uppercase tracking-[0.2em] text-amber-100/70">
            Sincronizando estado con Spotify...
          </div>
        ) : null}

        {error ? (
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-rose-200/30 bg-rose-500/15 px-4 py-3 text-sm text-rose-100">
            <span className="inline-flex items-center gap-2">
              <AlertCircle className="h-4 w-4" />
              {error}
            </span>
            <div className="flex items-center gap-3">
              <button
                className="text-xs uppercase tracking-[0.2em] text-rose-100/75"
                onClick={() => void loadBootData()}
              >
                reintentar
              </button>
              <button className="text-xs uppercase tracking-[0.2em] text-rose-100/75" onClick={clearError}>
                cerrar
              </button>
            </div>
          </div>
        ) : null}

        <section className="grid gap-4 xl:grid-cols-[1.15fr_1fr_0.9fr]">
          <div className="space-y-4">
            <NowPlayingCard />
            <PlayerControls />
            <PlaybackSdkStatusPanel />
            <DevicePanel />
          </div>

          <div className="space-y-4">
            <SearchPanel />
          </div>

          <div className="space-y-4">
            <QueuePanel />
            <PlaylistsPanel />
          </div>
        </section>
      </div>

      {isIdle ? <AmbientOverlay /> : null}
    </main>
  );
};
