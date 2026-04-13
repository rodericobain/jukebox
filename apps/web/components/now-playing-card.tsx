'use client';

import Image from 'next/image';
import { LedPill, SectionTitle, VintagePanel } from '@jukebox/ui';
import { Music2 } from 'lucide-react';
import { formatDuration, pickImage } from '../lib/format';
import { useJukeboxStore } from '../lib/store/jukebox-store';

export const NowPlayingCard = () => {
  const playback = useJukeboxStore((state) => state.playback);
  const track = playback?.item;

  const progressMs = playback?.progress_ms ?? 0;
  const duration = track?.duration_ms ?? 0;
  const progress = duration > 0 ? Math.max(0, Math.min(100, (progressMs / duration) * 100)) : 0;

  return (
    <VintagePanel className="p-6" glow>
      <SectionTitle subtitle="Escenario principal">Now Playing</SectionTitle>

      {track ? (
        <div className="mt-5 grid gap-5 lg:grid-cols-[auto_1fr]">
          <div className="relative h-44 w-44 overflow-hidden rounded-[1.5rem] border border-amber-100/25 bg-black/30 shadow-chrome">
            <Image
              src={pickImage(track.album.images)}
              alt={track.name}
              fill
              sizes="176px"
              className={`object-cover transition duration-700 ${playback?.is_playing ? 'scale-105' : 'scale-100'}`}
            />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_10%,rgba(255,255,255,0.2),rgba(255,255,255,0)_45%)]" />
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-3xl leading-tight text-amber-50">{track.name}</h3>
                <p className="text-base text-amber-100/80">{track.artists.map((artist) => artist.name).join(', ')}</p>
                <p className="text-sm text-amber-100/65">{track.album.name}</p>
              </div>
              <LedPill label={playback?.is_playing ? 'En reproducción' : 'Pausado'} active={Boolean(playback?.is_playing)} />
            </div>

            <div>
              <div className="h-2 overflow-hidden rounded-full bg-black/45">
                <span
                  className="block h-full rounded-full bg-[linear-gradient(90deg,#f5d48c,#f59f66,#d96d51)] transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="mt-1 flex justify-between text-xs text-amber-100/70">
                <span>{formatDuration(progressMs)}</span>
                <span>{formatDuration(duration)}</span>
              </div>
            </div>

            <p className="text-xs uppercase tracking-[0.2em] text-amber-200/60">Wurlitzer Spotify Experience</p>
          </div>
        </div>
      ) : (
        <div className="mt-5 flex min-h-44 items-center justify-center rounded-2xl border border-amber-100/15 bg-black/20 text-center">
          <div className="space-y-2 text-amber-100/75">
            <Music2 className="mx-auto h-8 w-8" />
            <p className="font-display text-2xl">Listo para sonar</p>
            <p className="text-sm">Inicia una canción en un dispositivo Spotify activo.</p>
          </div>
        </div>
      )}
    </VintagePanel>
  );
};
