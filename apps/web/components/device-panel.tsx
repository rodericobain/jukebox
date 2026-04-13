'use client';

import { LedPill, SectionTitle, VintagePanel } from '@jukebox/ui';
import { RadioTower } from 'lucide-react';
import { useJukeboxStore } from '../lib/store/jukebox-store';

export const DevicePanel = () => {
  const devices = useJukeboxStore((state) => state.devices);
  const activeDeviceId = useJukeboxStore((state) => state.activeDeviceId);
  const setActiveDevice = useJukeboxStore((state) => state.setActiveDevice);
  const playbackSdk = useJukeboxStore((state) => state.playbackSdk);

  return (
    <VintagePanel className="p-5" glow>
      <SectionTitle subtitle="Selecciona el dispositivo Spotify activo">Dispositivos</SectionTitle>

      <div className="mt-4 space-y-2">
        {devices.length === 0 ? (
          <div className="rounded-xl border border-amber-100/15 bg-black/25 p-3 text-sm text-amber-100/70">
            <p>No se detectaron dispositivos activos.</p>
            {playbackSdk.deviceId ? (
              <p className="mt-1 text-xs text-amber-100/60">
                El SDK embebido generó un device ID. Actívalo desde el panel de Spotify Web Playback SDK.
              </p>
            ) : null}
          </div>
        ) : (
          devices.map((device) => (
            <button
              key={device.id ?? device.name}
              className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left transition ${
                activeDeviceId === device.id
                  ? 'border-amber-200/60 bg-amber-300/10'
                  : 'border-amber-100/10 bg-black/20 hover:border-amber-200/30'
              }`}
              onClick={() => setActiveDevice(device.id ?? undefined)}
            >
              <div>
                <p className="text-sm font-semibold text-amber-50">{device.name}</p>
                <p className="text-xs text-amber-100/60">{device.type}</p>
              </div>
              <div className="flex items-center gap-2">
                {device.is_active ? <LedPill label="Activo" active /> : <LedPill label="Inactivo" />}
                <RadioTower className="h-4 w-4 text-amber-100/70" />
              </div>
            </button>
          ))
        )}
      </div>
    </VintagePanel>
  );
};
