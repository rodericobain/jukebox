'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { AuthGate } from './auth-gate';
import { JukeboxModeView } from './jukebox-mode-view';
import { useJukeboxStore } from '../lib/store/jukebox-store';

export const JukeboxPageClient = () => {
  const session = useJukeboxStore((state) => state.session);
  const loadBootData = useJukeboxStore((state) => state.loadBootData);

  useEffect(() => {
    void loadBootData();
  }, [loadBootData]);

  if (!session) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p className="font-display text-3xl text-amber-100">Cargando Jukebox Mode...</p>
      </main>
    );
  }

  if (!session.isAuthenticated) {
    return <AuthGate />;
  }

  return (
    <>
      <div className="fixed left-4 top-[max(env(safe-area-inset-top),1rem)] z-20">
        <Link
          href="/"
          className="inline-flex h-10 items-center rounded-xl border border-amber-100/30 bg-black/35 px-4 text-sm text-amber-100 backdrop-blur"
        >
          ← Volver
        </Link>
      </div>
      <JukeboxModeView />
    </>
  );
};
