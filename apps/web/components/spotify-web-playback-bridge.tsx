'use client';

import { useEffect, useRef } from 'react';
import { authApi } from '../lib/auth-api';
import { ApiClientError } from '../lib/http';
import { useJukeboxStore } from '../lib/store/jukebox-store';

const SDK_SCRIPT_ID = 'spotify-web-playback-sdk';
const SDK_SRC = 'https://sdk.scdn.co/spotify-player.js';

type PlayerEvent = { message: string };
type ReadyEvent = { device_id: string };
type PlaybackPlayer = {
  connect: () => Promise<boolean>;
  disconnect: () => void;
  activateElement?: () => Promise<void>;
  addListener: (event: string, callback: (payload: unknown) => void) => boolean;
};

const isIOS = () => {
  const userAgent = window.navigator.userAgent;
  return /iphone|ipad|ipod/i.test(userAgent) || (window.navigator.platform === 'MacIntel' && window.navigator.maxTouchPoints > 1);
};
const isSecureContextSupported = () => window.isSecureContext || window.location.hostname === 'localhost';

export const SpotifyWebPlaybackBridge = () => {
  const playerRef = useRef<PlaybackPlayer | null>(null);
  const hasActivatedRef = useRef(false);

  const session = useJukeboxStore((state) => state.session);
  const setPlaybackSdkState = useJukeboxStore((state) => state.setPlaybackSdkState);
  const setActiveDevice = useJukeboxStore((state) => state.setActiveDevice);

  useEffect(() => {
    if (!session?.isAuthenticated) {
      setPlaybackSdkState({
        status: 'idle',
        message: 'Inicia sesión para habilitar playback embebido',
        supported: false,
        deviceId: undefined
      });
      return;
    }

    if (!session.scopes.includes('streaming')) {
      setPlaybackSdkState({
        status: 'permission_insufficient',
        message: 'Falta scope streaming. Cierra sesión y vuelve a autenticar Spotify.',
        supported: false
      });
      return;
    }

    if (!isSecureContextSupported()) {
      setPlaybackSdkState({
        status: 'unsupported',
        message: 'Playback embebido requiere contexto seguro (HTTPS o localhost).',
        supported: false
      });
      return;
    }

    let mounted = true;
    const handleUserGesture = () => {
      void primePlaybackByGesture();
    };

    const primePlaybackByGesture = async () => {
      if (!playerRef.current?.activateElement || hasActivatedRef.current) {
        return;
      }

      try {
        await playerRef.current.activateElement();
        hasActivatedRef.current = true;

        if (isIOS()) {
          setPlaybackSdkState({
            message:
              'Interacción detectada. iOS permite iniciar audio tras transfer playback cuando el usuario toca la interfaz.',
            supported: true
          });
        }
      } catch {
        setPlaybackSdkState({
          status: 'autoplay_blocked',
          message: 'Spotify requiere interacción del usuario para habilitar audio en este navegador.',
          supported: true
        });
      }
    };

    const initPlayer = async () => {
      if (!mounted || !window.Spotify?.Player) {
        return;
      }

      setPlaybackSdkState({ status: 'loading', message: 'Inicializando Spotify Web Playback SDK...', supported: true });

      const player = new window.Spotify.Player({
        name: 'Wurlitzer Embedded Player',
        getOAuthToken: async (cb) => {
          try {
            const token = await authApi.getWebPlaybackToken();
            cb(token.accessToken);
          } catch (error) {
            if (error instanceof ApiClientError) {
              if (error.code === 'spotify_scope_streaming_missing') {
                setPlaybackSdkState({
                  status: 'permission_insufficient',
                  message: 'Permiso streaming insuficiente para SDK embebido.',
                  supported: false
                });
                cb('');
                return;
              }

              if (error.status === 401) {
                setPlaybackSdkState({
                  status: 'permission_insufficient',
                  message: 'Sesión expirada para playback embebido. Reautentica Spotify.',
                  supported: false
                });
                cb('');
                return;
              }
            }

            setPlaybackSdkState({
              status: 'error',
              message: 'No se pudo obtener token para Spotify Web Playback SDK.',
              supported: false
            });
            cb('');
          }
        },
        volume: 0.6
      });

      player.addListener('initialization_error', (payload) => {
        const { message } = payload as PlayerEvent;
        setPlaybackSdkState({ status: 'error', message: `SDK init error: ${message}`, supported: false });
      });

      player.addListener('authentication_error', (payload) => {
        const { message } = payload as PlayerEvent;
        setPlaybackSdkState({
          status: 'permission_insufficient',
          message: `Error de autenticación SDK: ${message}`,
          supported: false
        });
      });

      player.addListener('account_error', (payload) => {
        const { message } = payload as PlayerEvent;
        setPlaybackSdkState({
          status: 'premium_required',
          message: `Spotify Premium requerido para playback embebido: ${message}`,
          supported: false
        });
      });

      player.addListener('autoplay_failed', () => {
        setPlaybackSdkState({
          status: 'autoplay_blocked',
          message:
            'Autoplay bloqueado. En iOS/Safari debes tocar la interfaz para iniciar audio tras transfer playback.',
          supported: true
        });
      });

      player.addListener('playback_error', (payload) => {
        const { message } = payload as PlayerEvent;
        const isAutoplayIssue = message.toLowerCase().includes('not allowed') || message.toLowerCase().includes('autoplay');
        setPlaybackSdkState({
          status: isAutoplayIssue ? 'autoplay_blocked' : 'error',
          message: isAutoplayIssue
            ? 'Playback bloqueado por política del navegador. Toca la pantalla y vuelve a reproducir.'
            : `Playback error del SDK: ${message}`,
          supported: true
        });
      });

      player.addListener('ready', (payload) => {
        const { device_id } = payload as ReadyEvent;
        setActiveDevice(device_id);
        setPlaybackSdkState({
          status: 'ready',
          message: isIOS()
            ? 'SDK disponible en Safari/iPadOS. Nota: iOS requiere interacción del usuario para iniciar audio tras transfer playback.'
            : 'Playback embebido disponible. Puedes activar este dispositivo desde la interfaz.',
          deviceId: device_id,
          supported: true
        });
      });

      player.addListener('not_ready', () => {
        setPlaybackSdkState({
          status: 'no_device',
          message: 'Dispositivo embebido no disponible temporalmente. Fallback a dispositivo activo.',
          supported: true
        });
      });

      const connected = await player.connect();
      if (!connected) {
        setPlaybackSdkState({
          status: 'unsupported',
          message: 'No fue posible conectar Spotify Web Playback SDK en este navegador.',
          supported: false
        });
        return;
      }

      playerRef.current = player;

      window.addEventListener('pointerdown', handleUserGesture);
      window.addEventListener('touchstart', handleUserGesture);
    };

    const ensureScript = () => {
      if (window.Spotify?.Player) {
        void initPlayer();
        return;
      }

      setPlaybackSdkState({ status: 'loading', message: 'Cargando Spotify Web Playback SDK...', supported: true });

      window.onSpotifyWebPlaybackSDKReady = () => {
        void initPlayer();
      };

      if (!document.getElementById(SDK_SCRIPT_ID)) {
        const script = document.createElement('script');
        script.id = SDK_SCRIPT_ID;
        script.src = SDK_SRC;
        script.async = true;
        script.onerror = () => {
          setPlaybackSdkState({
            status: 'unsupported',
            message: 'No se pudo cargar Spotify SDK. Revisa conectividad/red.',
            supported: false
          });
        };
        document.body.appendChild(script);
      }
    };

    ensureScript();

    return () => {
      mounted = false;
      hasActivatedRef.current = false;
      window.removeEventListener('pointerdown', handleUserGesture);
      window.removeEventListener('touchstart', handleUserGesture);
      window.onSpotifyWebPlaybackSDKReady = undefined;
      if (playerRef.current) {
        playerRef.current.disconnect();
        playerRef.current = null;
      }
    };
  }, [session?.isAuthenticated, session?.scopes, setPlaybackSdkState, setActiveDevice]);

  return null;
};
