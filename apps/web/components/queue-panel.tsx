'use client';

import { SectionTitle, VintagePanel } from '@jukebox/ui';
import Image from 'next/image';
import { pickImage } from '../lib/format';
import { useJukeboxStore } from '../lib/store/jukebox-store';

export const QueuePanel = () => {
  const queue = useJukeboxStore((state) => state.queue);

  return (
    <VintagePanel className="p-5">
      <SectionTitle subtitle="Spotify no permite reordenar/eliminar cola por API">Cola Actual</SectionTitle>

      <div className="mt-4 space-y-2">
        {queue?.queue?.length ? (
          queue.queue.slice(0, 10).map((track, index) => (
            <article key={`${track.id}-${index}`} className="flex items-center gap-3 rounded-xl border border-amber-100/10 bg-black/20 p-2.5">
              <div className="relative h-10 w-10 overflow-hidden rounded-lg border border-amber-100/20">
                <Image src={pickImage(track.album.images)} alt={track.name} fill sizes="40px" className="object-cover" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm text-amber-50">{track.name}</p>
                <p className="truncate text-xs text-amber-100/65">{track.artists.map((artist) => artist.name).join(', ')}</p>
              </div>
            </article>
          ))
        ) : (
          <p className="text-sm text-amber-100/70">No hay canciones en cola.</p>
        )}
      </div>
    </VintagePanel>
  );
};
