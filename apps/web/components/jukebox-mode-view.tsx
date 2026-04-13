'use client';

import Image from 'next/image';
import { BrassButton, LedPill } from '@jukebox/ui';
import { Pause, Play, SkipBack, SkipForward } from 'lucide-react';
import { pickImage } from '../lib/format';
import { useJukeboxStore } from '../lib/store/jukebox-store';

export const JukeboxModeView = () => {
  const playback = useJukeboxStore((state) => state.playback);
  const queue = useJukeboxStore((state) => state.queue);
  const play = useJukeboxStore((state) => state.play);
  const pause = useJukeboxStore((state) => state.pause);
  const next = useJukeboxStore((state) => state.next);
  const previous = useJukeboxStore((state) => state.previous);

  const track = playback?.item;

  return (
    <main className="relative min-h-screen overflow-hidden px-4 py-6 md:px-8">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(211,134,75,0.26),rgba(9,6,8,0.95)_65%)]" />
      <div className="pointer-events-none absolute -left-20 top-12 h-80 w-80 animate-glow rounded-full bg-amber-300/15 blur-3xl" />
      <div className="pointer-events-none absolute -right-12 bottom-12 h-72 w-72 animate-glow rounded-full bg-rose-400/10 blur-3xl" />

      <div className="relative mx-auto grid max-w-6xl gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <section className="rounded-[2.5rem] border border-amber-100/20 bg-black/35 p-6 shadow-neon backdrop-blur-md md:p-8">
          <div className="flex items-center justify-between">
            <h1 className="font-display text-4xl tracking-[0.08em] text-amber-100 md:text-5xl">Jukebox Mode</h1>
            <LedPill label={playback?.is_playing ? 'Live' : 'Standby'} active={Boolean(playback?.is_playing)} />
          </div>

          <div className="mt-6 grid gap-5 md:grid-cols-[minmax(180px,260px)_1fr]">
            <div className="relative aspect-square overflow-hidden rounded-[1.8rem] border border-amber-100/25">
              <Image
                src={pickImage(track?.album.images)}
                alt={track?.name ?? 'Cover art'}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 70vw, 280px"
              />
              <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0)_50%,rgba(0,0,0,0.45))]" />
            </div>

            <div className="space-y-3">
              <p className="text-xs uppercase tracking-[0.2em] text-amber-200/65">Escenario principal</p>
              <h2 className="font-display text-4xl text-amber-50 md:text-5xl">{track?.name ?? 'Seleccione su canción'}</h2>
              <p className="text-lg text-amber-100/80">{track?.artists.map((artist) => artist.name).join(', ') ?? 'Spotify conectado'}</p>
              <p className="text-sm text-amber-100/65">{track?.album.name ?? 'Listo para reproducir'}</p>

              <div className="pt-4">
                <div className="flex flex-wrap gap-3">
                  <BrassButton className="h-14 w-14 p-0" onClick={previous}>
                    <SkipBack className="h-6 w-6" />
                  </BrassButton>

                  {playback?.is_playing ? (
                    <BrassButton className="h-14 px-7 text-base" onClick={pause}>
                      <Pause className="mr-2 h-5 w-5" /> Pausa
                    </BrassButton>
                  ) : (
                    <BrassButton className="h-14 px-7 text-base" onClick={play}>
                      <Play className="mr-2 h-5 w-5" /> Reproducir
                    </BrassButton>
                  )}

                  <BrassButton className="h-14 w-14 p-0" onClick={next}>
                    <SkipForward className="h-6 w-6" />
                  </BrassButton>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-[2.5rem] border border-amber-100/20 bg-black/35 p-5 backdrop-blur-md md:p-6">
          <h3 className="font-display text-3xl text-amber-100">Próximas en cola</h3>
          <div className="mt-4 space-y-2">
            {queue?.queue?.slice(0, 12).map((queuedTrack, index) => (
              <article
                key={`${queuedTrack.id}-${index}`}
                className="rounded-xl border border-amber-100/10 bg-black/25 px-3 py-2 text-amber-50/85"
              >
                <p className="truncate text-sm">{queuedTrack.name}</p>
                <p className="truncate text-xs text-amber-100/60">
                  {queuedTrack.artists.map((artist) => artist.name).join(', ')}
                </p>
              </article>
            ))}
            {!queue?.queue?.length ? (
              <p className="text-sm text-amber-100/70">La cola está vacía. Agrega canciones desde búsqueda.</p>
            ) : null}
          </div>
        </section>
      </div>
    </main>
  );
};
