'use client';

import { BrassButton, VintagePanel } from '@jukebox/ui';
import { Music4 } from 'lucide-react';
import { authApi } from '../lib/auth-api';

export const AuthGate = () => {
  return (
    <main className="relative min-h-screen overflow-hidden p-6 md:p-12">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(231,163,84,0.22),rgba(14,10,14,0.96)_68%)]" />
      <div className="relative mx-auto flex min-h-[calc(100vh-3rem)] max-w-5xl items-center justify-center">
        <VintagePanel className="w-full max-w-2xl p-10 text-center" glow>
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-amber-100/20 bg-black/30">
            <Music4 className="h-8 w-8 text-amber-100" />
          </div>
          <h1 className="font-display text-5xl text-amber-100 md:text-6xl">Wurlitzer Spotify Jukebox</h1>
          <p className="mx-auto mt-4 max-w-xl text-base text-amber-100/75">
            Una experiencia premium inspirada en la rockola clásica, optimizada para iPad y conectada realmente a tu cuenta de Spotify.
          </p>
          <div className="mt-8 flex justify-center">
            <BrassButton className="h-14 px-8 text-base" onClick={authApi.redirectToSpotify}>
              Iniciar sesión con Spotify
            </BrassButton>
          </div>
        </VintagePanel>
      </div>
    </main>
  );
};
