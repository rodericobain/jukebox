'use client';

import type { SpotifyTrack } from '@jukebox/types';
import { BrassButton, SectionTitle, VintagePanel } from '@jukebox/ui';
import { Plus, Search } from 'lucide-react';
import Image from 'next/image';
import { useMemo, useState } from 'react';
import { pickImage } from '../lib/format';
import { useJukeboxStore } from '../lib/store/jukebox-store';

const TrackResult = ({ track, onPlay, onQueue }: { track: SpotifyTrack; onPlay: () => void; onQueue: () => void }) => (
  <article className="rounded-2xl border border-amber-100/15 bg-black/20 p-3">
    <div className="flex gap-3">
      <div className="relative h-14 w-14 overflow-hidden rounded-xl border border-amber-100/20">
        <Image src={pickImage(track.album.images)} alt={track.name} fill className="object-cover" sizes="56px" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-amber-50">{track.name}</p>
        <p className="truncate text-xs text-amber-100/75">{track.artists.map((artist) => artist.name).join(', ')}</p>
        <p className="truncate text-xs text-amber-100/60">{track.album.name}</p>
      </div>
    </div>

    <div className="mt-3 flex gap-2">
      <BrassButton className="h-10 flex-1" onClick={onPlay}>
        Reproducir ahora
      </BrassButton>
      <button
        onClick={onQueue}
        className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-amber-100/20 bg-black/25 text-amber-100 transition hover:border-amber-100/40"
        aria-label="Agregar a cola"
      >
        <Plus className="h-4 w-4" />
      </button>
    </div>
  </article>
);

export const SearchPanel = () => {
  const search = useJukeboxStore((state) => state.search);
  const isSearching = useJukeboxStore((state) => state.isSearching);
  const searchCatalog = useJukeboxStore((state) => state.searchCatalog);
  const playTrackNow = useJukeboxStore((state) => state.playTrackNow);
  const addTrackToQueue = useJukeboxStore((state) => state.addTrackToQueue);

  const [query, setQuery] = useState('');
  const hasAnyResults = Boolean(
    search &&
      (search.tracks.length > 0 || search.artists.length > 0 || search.albums.length > 0 || search.playlists.length > 0)
  );

  const debouncedSearch = useMemo(() => {
    let timeout: ReturnType<typeof setTimeout>;
    return (nextQuery: string) => {
      clearTimeout(timeout);
      timeout = setTimeout(() => searchCatalog(nextQuery), 250);
    };
  }, [searchCatalog]);

  return (
    <VintagePanel className="p-5" glow>
      <SectionTitle subtitle="Tracks, artistas, álbumes y playlists">Buscar</SectionTitle>

      <label className="mt-4 flex items-center gap-2 rounded-2xl border border-amber-100/20 bg-black/35 px-4 py-3">
        <Search className="h-4 w-4 text-amber-100/60" />
        <input
          className="w-full bg-transparent text-sm text-amber-50 outline-none placeholder:text-amber-100/45"
          placeholder="Busca una canción para tu vitrina musical"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            debouncedSearch(event.target.value);
          }}
        />
      </label>

      {isSearching ? (
        <div className="mt-5 grid gap-3 md:grid-cols-2">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="h-24 animate-pulse rounded-2xl border border-amber-100/10 bg-[linear-gradient(90deg,rgba(255,255,255,0.04),rgba(255,255,255,0.08),rgba(255,255,255,0.04))]"
            />
          ))}
        </div>
      ) : search ? (
        <div className="mt-5 space-y-5">
          {hasAnyResults ? (
            <>
              <section>
                <h3 className="mb-3 text-xs uppercase tracking-[0.2em] text-amber-200/70">Tracks</h3>
                <div className="grid gap-3 md:grid-cols-2">
                  {search.tracks.slice(0, 8).map((track) => (
                    <TrackResult
                      key={track.id}
                      track={track}
                      onPlay={() => playTrackNow(track)}
                      onQueue={() => addTrackToQueue(track)}
                    />
                  ))}
                </div>
              </section>

              <section className="grid gap-4 md:grid-cols-3">
                <div className="rounded-2xl border border-amber-100/15 bg-black/20 p-3">
                  <h4 className="text-xs uppercase tracking-[0.18em] text-amber-200/70">Artistas</h4>
                  <ul className="mt-2 space-y-2 text-sm text-amber-100/85">
                    {search.artists.slice(0, 6).map((artist) => (
                      <li key={artist.id} className="truncate">
                        {artist.name}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl border border-amber-100/15 bg-black/20 p-3">
                  <h4 className="text-xs uppercase tracking-[0.18em] text-amber-200/70">Álbumes</h4>
                  <ul className="mt-2 space-y-2 text-sm text-amber-100/85">
                    {search.albums.slice(0, 6).map((album) => (
                      <li key={album.id} className="truncate">
                        {album.name}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl border border-amber-100/15 bg-black/20 p-3">
                  <h4 className="text-xs uppercase tracking-[0.18em] text-amber-200/70">Playlists</h4>
                  <ul className="mt-2 space-y-2 text-sm text-amber-100/85">
                    {search.playlists.slice(0, 6).map((playlist) => (
                      <li key={playlist.id} className="truncate">
                        {playlist.name}
                      </li>
                    ))}
                  </ul>
                </div>
              </section>
            </>
          ) : (
            <p className="rounded-2xl border border-amber-100/15 bg-black/20 p-4 text-sm text-amber-100/70">
              No encontramos resultados para esa búsqueda.
            </p>
          )}
        </div>
      ) : (
        <p className="mt-5 text-sm text-amber-100/70">Escribe al menos 2 caracteres para buscar en Spotify.</p>
      )}
    </VintagePanel>
  );
};
