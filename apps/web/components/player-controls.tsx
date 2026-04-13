'use client';

import { BrassButton, SectionTitle, VintagePanel } from '@jukebox/ui';
import { Pause, Play, SkipBack, SkipForward, Volume2 } from 'lucide-react';
import { useJukeboxStore } from '../lib/store/jukebox-store';

export const PlayerControls = () => {
  const playback = useJukeboxStore((state) => state.playback);
  const play = useJukeboxStore((state) => state.play);
  const pause = useJukeboxStore((state) => state.pause);
  const next = useJukeboxStore((state) => state.next);
  const previous = useJukeboxStore((state) => state.previous);
  const setVolume = useJukeboxStore((state) => state.setVolume);

  const currentVolume = playback?.device?.volume_percent ?? 50;

  return (
    <VintagePanel className="p-5" glow>
      <SectionTitle subtitle="Control táctil premium">Controles</SectionTitle>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <BrassButton aria-label="Anterior" onClick={previous} className="h-12 w-12 p-0">
          <SkipBack className="h-5 w-5" />
        </BrassButton>

        {playback?.is_playing ? (
          <BrassButton aria-label="Pausar" onClick={pause} className="h-12 w-24 gap-2">
            <Pause className="h-5 w-5" /> Pause
          </BrassButton>
        ) : (
          <BrassButton aria-label="Reproducir" onClick={play} className="h-12 w-24 gap-2">
            <Play className="h-5 w-5" /> Play
          </BrassButton>
        )}

        <BrassButton aria-label="Siguiente" onClick={next} className="h-12 w-12 p-0">
          <SkipForward className="h-5 w-5" />
        </BrassButton>
      </div>

      <div className="mt-5 space-y-2">
        <label className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-amber-100/70">
          <Volume2 className="h-4 w-4" /> Volumen
        </label>
        <input
          type="range"
          min={0}
          max={100}
          value={currentVolume}
          onChange={(event) => setVolume(Number(event.target.value))}
          className="w-full accent-amber-300"
        />
      </div>
    </VintagePanel>
  );
};
