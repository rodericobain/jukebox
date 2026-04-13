'use client';

import { useEffect } from 'react';
import { BrassButton, VintagePanel } from '@jukebox/ui';
import { AppShell } from './app-shell';
import { AuthGate } from './auth-gate';
import { useJukeboxStore } from '../lib/store/jukebox-store';

export const HomeScreen = () => {
  const session = useJukeboxStore((state) => state.session);
  const error = useJukeboxStore((state) => state.error);
  const fetchSession = useJukeboxStore((state) => state.fetchSession);

  useEffect(() => {
    if (!session) {
      void fetchSession();
    }
  }, [session, fetchSession]);

  if (!session) {
    if (error) {
      return (
        <main className="relative min-h-screen overflow-hidden p-6 md:p-12">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(231,163,84,0.22),rgba(14,10,14,0.96)_68%)]" />
          <div className="relative mx-auto flex min-h-[calc(100vh-3rem)] max-w-2xl items-center justify-center">
            <VintagePanel className="w-full p-8 text-center" glow>
              <h1 className="font-display text-4xl text-amber-100">No se pudo iniciar la jukebox</h1>
              <p className="mt-3 text-sm text-amber-100/80">{error}</p>
              <div className="mt-6 flex justify-center">
                <BrassButton className="h-12 px-6" onClick={() => void fetchSession()}>
                  Reintentar conexión
                </BrassButton>
              </div>
            </VintagePanel>
          </div>
        </main>
      );
    }

    return (
      <main className="flex min-h-screen items-center justify-center">
        <p className="font-display text-3xl text-amber-100">Preparando vitrina musical...</p>
      </main>
    );
  }

  if (!session.isAuthenticated) {
    return <AuthGate />;
  }

  return <AppShell />;
};
