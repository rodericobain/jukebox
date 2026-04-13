'use client';

import { BrassButton, SectionTitle, VintagePanel } from '@jukebox/ui';
import Image from 'next/image';
import { pickImage } from '../lib/format';
import { useJukeboxStore } from '../lib/store/jukebox-store';

export const PlaylistsPanel = () => {
  const playlists = useJukeboxStore((state) => state.playlists);
  const playPlaylistNow = useJukeboxStore((state) => state.playPlaylistNow);

  return (
    <VintagePanel className="p-5">
      <SectionTitle subtitle="Tus playlists como ambientación">Playlists</SectionTitle>

      <div className="mt-4 space-y-3">
        {playlists.length ? (
          playlists.slice(0, 8).map((playlist) => (
            <article
              key={playlist.id}
              className="grid grid-cols-[52px_1fr_auto] items-center gap-3 rounded-xl border border-amber-100/12 bg-black/20 p-2.5"
            >
              <div className="relative h-12 w-12 overflow-hidden rounded-lg border border-amber-100/20">
                <Image src={pickImage(playlist.images)} alt={playlist.name} fill sizes="48px" className="object-cover" />
              </div>

              <div className="min-w-0">
                <p className="truncate text-sm text-amber-50">{playlist.name}</p>
                <p className="truncate text-xs text-amber-100/65">{playlist.tracks.total} tracks</p>
              </div>

              <BrassButton className="h-10 px-3" onClick={() => playPlaylistNow(playlist)}>
                Play
              </BrassButton>
            </article>
          ))
        ) : (
          <p className="text-sm text-amber-100/70">No se encontraron playlists.</p>
        )}
      </div>
    </VintagePanel>
  );
};
