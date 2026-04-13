# Wurlitzer Spotify Jukebox

Aplicación web real tipo jukebox/Wurlitzer premium, optimizada para iPad como PWA, con integración real de Spotify y arquitectura preparada para MCP.

## Qué incluye

- Frontend `Next.js + TypeScript + Tailwind + Zustand`.
- Backend `Node.js + Express + TypeScript` con OAuth real de Spotify.
- Integración real con Spotify Web API (login, búsqueda, playback, cola, playlists).
- Integración de Spotify Web Playback SDK con fallback robusto.
- Vista principal premium + `Jukebox Mode` inmersivo.
- `Ambient / Attract mode` por inactividad.
- PWA instalable en iPad desde Safari.
- Adaptador MCP desacoplado (`packages/mcp-spotify-adapter`).

## Arquitectura

```txt
/apps
  /web                  # Next.js app (UI premium + PWA)
  /server               # API Express para auth/sesión/proxy Spotify
/packages
  /types                # Tipos compartidos
  /ui                   # Componentes UI reutilizables
  /mcp-spotify-adapter  # MCP server Spotify desacoplado
/docs
  README.local.md
  README.pwa-ipad.md
  README.spotify.md
  README.mcp.md
  VALIDACION-E2E.md
  FINAL-QA-CHECKLIST.md
  QA-IPAD-PWA.md
  QA-SPOTIFY-PLAYBACK.md
  QA-MCP.md
  PRODUCCION-FINAL.md
  PRODUCCION-BLOQUEADORES.md
  ESTADO-FINAL.md
  TROUBLESHOOTING.md
```

## Documentación

- Instalación local: `docs/README.local.md`
- PWA/iPad: `docs/README.pwa-ipad.md`
- Spotify: `docs/README.spotify.md`
- MCP: `docs/README.mcp.md`
- QA E2E: `docs/VALIDACION-E2E.md`
- Checklist final QA: `docs/FINAL-QA-CHECKLIST.md`
- Cierre producción: `docs/PRODUCCION-FINAL.md`
- Bloqueadores reales: `docs/PRODUCCION-BLOQUEADORES.md`
- Estado final: `docs/ESTADO-FINAL.md`
- Troubleshooting: `docs/TROUBLESHOOTING.md`

## Variables de entorno

Copiar `.env.example` a `.env` y completar credenciales.

Claves obligatorias principales:

- `SPOTIFY_CLIENT_ID`
- `SPOTIFY_CLIENT_SECRET`
- `SPOTIFY_REDIRECT_URI`
- `SESSION_SECRET`
- `APP_URL`
- `WEB_URL`
- `NEXT_PUBLIC_API_BASE_URL`

## Scripts

Desde raíz:

- `corepack pnpm dev`
- `corepack pnpm dev:web`
- `corepack pnpm dev:server`
- `corepack pnpm dev:mcp`
- `corepack pnpm typecheck`
- `corepack pnpm build`
- `corepack pnpm test:e2e`
- `corepack pnpm smoke:api`
- `corepack pnpm smoke:mcp`

## Restricciones reales (sin ocultar)

1. Muchas acciones de playback requieren Spotify Premium.
2. Playback remoto requiere dispositivo activo.
3. En iOS/iPadOS, tras transfer playback, el audio puede requerir interacción del usuario.
4. La API de cola de Spotify no permite reordenar/eliminar libremente.

## Estado final

- Estado software: `PRODUCCIÓN (SOFTWARE READY)`.
- Estado operativo real: depende de validación externa Spotify/iPad e infraestructura final.
