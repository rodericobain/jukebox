'use client';

import { SectionTitle, VintagePanel } from '@jukebox/ui';
import { useEffect, useState } from 'react';
import { appConfig } from '../lib/config';
import { useJukeboxStore } from '../lib/store/jukebox-store';

type HealthPayload = {
  ok: boolean;
  service: string;
  timestamp: string;
};

const MCP_TOOLS = [
  'search_tracks',
  'search_artists',
  'search_albums',
  'search_playlists',
  'get_current_playback',
  'play',
  'pause',
  'next_track',
  'previous_track',
  'set_volume',
  'add_to_queue',
  'get_user_playlists'
];

export const DevConsole = () => {
  const session = useJukeboxStore((state) => state.session);
  const playback = useJukeboxStore((state) => state.playback);
  const playbackSdk = useJukeboxStore((state) => state.playbackSdk);
  const refreshPlayback = useJukeboxStore((state) => state.refreshPlayback);
  const fetchQueue = useJukeboxStore((state) => state.fetchQueue);
  const play = useJukeboxStore((state) => state.play);
  const pause = useJukeboxStore((state) => state.pause);
  const next = useJukeboxStore((state) => state.next);
  const [health, setHealth] = useState<HealthPayload | null>(null);
  const [logs, setLogs] = useState<string[]>([]);

  const pushLog = (entry: string) =>
    setLogs((current) => [`${new Date().toLocaleTimeString()} - ${entry}`, ...current].slice(0, 24));

  useEffect(() => {
    fetch(`${appConfig.apiBaseUrl}/health`, { cache: 'no-store' })
      .then((response) => response.json())
      .then((payload) => {
        setHealth(payload);
        pushLog('Health check OK');
      })
      .catch(() => {
        setHealth(null);
        pushLog('Health check failed');
      });
  }, []);

  return (
    <main className="mx-auto min-h-screen max-w-6xl space-y-5 px-4 py-6 md:px-8">
      <SectionTitle subtitle="Inspección de backend, playback y tools MCP">Admin / Dev</SectionTitle>

      <div className="grid gap-4 lg:grid-cols-3">
        <VintagePanel className="p-4">
          <h3 className="font-display text-2xl text-amber-100">Estado Spotify</h3>
          <pre className="mt-3 overflow-auto rounded-xl bg-black/40 p-3 text-xs text-amber-100/80">
            {JSON.stringify(session, null, 2)}
          </pre>
        </VintagePanel>

        <VintagePanel className="p-4">
          <h3 className="font-display text-2xl text-amber-100">Playback</h3>
          <pre className="mt-3 overflow-auto rounded-xl bg-black/40 p-3 text-xs text-amber-100/80">
            {JSON.stringify(playback, null, 2)}
          </pre>
        </VintagePanel>

        <VintagePanel className="p-4">
          <h3 className="font-display text-2xl text-amber-100">Health Server</h3>
          <pre className="mt-3 overflow-auto rounded-xl bg-black/40 p-3 text-xs text-amber-100/80">
            {JSON.stringify(health, null, 2)}
          </pre>
        </VintagePanel>
      </div>

      <VintagePanel className="p-4">
        <h3 className="font-display text-2xl text-amber-100">Web Playback SDK</h3>
        <pre className="mt-3 overflow-auto rounded-xl bg-black/40 p-3 text-xs text-amber-100/80">
          {JSON.stringify(playbackSdk, null, 2)}
        </pre>
      </VintagePanel>

      <VintagePanel className="p-5">
        <h3 className="font-display text-2xl text-amber-100">MCP Tools disponibles</h3>
        <ul className="mt-3 grid gap-2 md:grid-cols-2">
          {MCP_TOOLS.map((tool) => (
            <li key={tool} className="rounded-xl border border-amber-100/15 bg-black/25 px-3 py-2 text-sm text-amber-100/85">
              {tool}
            </li>
          ))}
        </ul>
      </VintagePanel>

      <VintagePanel className="p-5">
        <h3 className="font-display text-2xl text-amber-100">Pruebas rápidas</h3>
        <p className="mt-1 text-sm text-amber-100/70">Estos botones disparan acciones reales de playback vía API.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            className="rounded-xl border border-amber-100/20 bg-black/25 px-3 py-2 text-sm text-amber-100"
            onClick={() =>
              refreshPlayback()
                .then(() => pushLog('refreshPlayback ejecutado'))
                .catch(() => pushLog('refreshPlayback con error'))
            }
          >
            refreshPlayback
          </button>
          <button
            className="rounded-xl border border-amber-100/20 bg-black/25 px-3 py-2 text-sm text-amber-100"
            onClick={() =>
              fetchQueue()
                .then(() => pushLog('fetchQueue ejecutado'))
                .catch(() => pushLog('fetchQueue con error'))
            }
          >
            fetchQueue
          </button>
          <button
            className="rounded-xl border border-amber-100/20 bg-black/25 px-3 py-2 text-sm text-amber-100"
            onClick={() => play().then(() => pushLog('play ejecutado')).catch(() => pushLog('play con error'))}
          >
            play
          </button>
          <button
            className="rounded-xl border border-amber-100/20 bg-black/25 px-3 py-2 text-sm text-amber-100"
            onClick={() => pause().then(() => pushLog('pause ejecutado')).catch(() => pushLog('pause con error'))}
          >
            pause
          </button>
          <button
            className="rounded-xl border border-amber-100/20 bg-black/25 px-3 py-2 text-sm text-amber-100"
            onClick={() => next().then(() => pushLog('next ejecutado')).catch(() => pushLog('next con error'))}
          >
            next
          </button>
        </div>
      </VintagePanel>

      <VintagePanel className="p-5">
        <h3 className="font-display text-2xl text-amber-100">Logs</h3>
        <ul className="mt-3 space-y-1 text-xs text-amber-100/85">
          {logs.length ? logs.map((log, index) => <li key={`${log}-${index}`}>{log}</li>) : <li>Sin eventos.</li>}
        </ul>
      </VintagePanel>
    </main>
  );
};
