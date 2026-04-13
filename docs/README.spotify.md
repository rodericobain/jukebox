# Integración Spotify

## OAuth implementado

Flujo: Authorization Code en backend (`apps/server`), con:

- Login: `GET /auth/login`
- Callback: `GET /auth/callback`
- Sesión: `GET /auth/session`
- Token para SDK embebido: `GET /auth/web-playback-token`
- Logout: `POST /auth/logout`

La sesión guarda:

- `accessToken`
- `refreshToken`
- `expiresAt`
- `scopes`
- `user`

## Endpoints Spotify proxy

Base: `/api/spotify`

- `GET /search`
- `GET /playback/current`
- `GET /playback/devices`
- `GET /queue`
- `GET /playlists`
- `POST /playback/play`
- `POST /playback/transfer`
- `POST /playback/pause`
- `POST /playback/next`
- `POST /playback/previous`
- `POST /playback/volume`
- `POST /queue`

## Web Playback SDK (integrado)

Implementación activa en frontend:

- Bridge: `apps/web/components/spotify-web-playback-bridge.tsx`
- Estado visual: `apps/web/components/playback-sdk-status-panel.tsx`
- Token seguro backend: `GET /auth/web-playback-token`

Estados cubiertos:

1. SDK disponible.
2. SDK no disponible en el entorno actual.
3. usuario no Premium.
4. sin dispositivo activo.
5. permiso insuficiente.
6. autoplay bloqueado.

Postura técnica correcta en iPad/Safari:

1. El Web Playback SDK puede estar disponible en Safari/iPadOS.
2. Requiere Spotify Premium y scope `streaming`.
3. En iOS/iPadOS, después de transfer playback, el audio puede requerir tap explícito del usuario.
4. Si el SDK no queda operativo por estado real de cuenta/dispositivo/política del navegador, la app hace fallback a control de dispositivo activo por Web API.

## Restricciones reales de Spotify

1. Reproducción/control suele requerir Spotify Premium.
2. Debe existir un dispositivo activo para playback remoto.
3. `queue` por API no permite reordenar/eliminar libremente.
4. Scopes insuficientes generan `403`.
5. Algunos contenidos pueden no reproducirse por región/licencia.
