'use client';

import { BrassButton, LedPill, SectionTitle, VintagePanel } from '@jukebox/ui';
import { AlertTriangle, CheckCircle2, Music2 } from 'lucide-react';
import { spotifyApi } from '../lib/spotify-api';
import { useJukeboxStore } from '../lib/store/jukebox-store';

const statusLabel: Record<string, string> = {
  idle: 'Inactivo',
  loading: 'Inicializando',
  ready: 'Disponible',
  unsupported: 'No disponible',
  premium_required: 'Premium requerido',
  permission_insufficient: 'Permiso insuficiente',
  autoplay_blocked: 'Autoplay bloqueado',
  no_device: 'Sin dispositivo',
  error: 'Error'
};

export const PlaybackSdkStatusPanel = () => {
  const playbackSdk = useJukeboxStore((state) => state.playbackSdk);
  const activeDeviceId = useJukeboxStore((state) => state.activeDeviceId);
  const refreshPlayback = useJukeboxStore((state) => state.refreshPlayback);
  const fetchDevices = useJukeboxStore((state) => state.fetchDevices);
  const setActiveDevice = useJukeboxStore((state) => state.setActiveDevice);

  const isHealthy = playbackSdk.status === 'ready';
  const canTransfer = playbackSdk.status === 'ready' && playbackSdk.deviceId && playbackSdk.deviceId !== activeDeviceId;

  return (
    <VintagePanel className="p-5" glow>
      <SectionTitle subtitle="Playback embebido (incluye Safari/iPadOS) con fallback a dispositivo activo">
        Spotify Web Playback SDK
      </SectionTitle>

      <div className="mt-4 flex items-center gap-3">
        <LedPill label={statusLabel[playbackSdk.status] ?? playbackSdk.status} active={isHealthy} />
        {isHealthy ? (
          <span className="inline-flex items-center gap-2 text-xs text-emerald-200">
            <CheckCircle2 className="h-4 w-4" /> SDK disponible
          </span>
        ) : (
          <span className="inline-flex items-center gap-2 text-xs text-amber-200/80">
            <AlertTriangle className="h-4 w-4" /> Fallback activo
          </span>
        )}
      </div>

      <p className="mt-3 text-sm text-amber-100/75">{playbackSdk.message}</p>
      <p className="mt-1 text-xs text-amber-100/60">
        Nota: en iOS/Safari el audio puede requerir tap del usuario después de transferir playback.
      </p>

      {playbackSdk.deviceId ? (
        <p className="mt-1 text-xs text-amber-100/55">Embedded device id: {playbackSdk.deviceId}</p>
      ) : null}

      <div className="mt-4 flex flex-wrap gap-2">
        {canTransfer ? (
          <BrassButton
            className="h-11"
            onClick={() => {
              if (!playbackSdk.deviceId) {
                return;
              }

              void spotifyApi.transferPlayback(playbackSdk.deviceId, false).then(() => {
                setActiveDevice(playbackSdk.deviceId);
                void fetchDevices();
                void refreshPlayback();
              });
            }}
          >
            <Music2 className="mr-2 h-4 w-4" /> Activar dispositivo embebido
          </BrassButton>
        ) : null}

        <button
          className="inline-flex h-11 items-center rounded-xl border border-amber-100/20 bg-black/25 px-4 text-sm text-amber-100"
          onClick={() => {
            void fetchDevices();
            void refreshPlayback();
          }}
        >
          Refrescar estado
        </button>
      </div>
    </VintagePanel>
  );
};
