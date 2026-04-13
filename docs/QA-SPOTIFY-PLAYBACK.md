# QA Spotify Playback

## Cobertura implementada

### SDK embebido

Componente: `apps/web/components/spotify-web-playback-bridge.tsx`

Estados explícitos implementados:

1. `SDK disponible` (`ready`)
2. `SDK no disponible en este entorno` (`unsupported`)
3. `usuario no Premium` (`premium_required`)
4. `sin dispositivo activo` (`no_device`)
5. `permiso insuficiente` (`permission_insufficient`)
6. `autoplay bloqueado` (`autoplay_blocked`)

Panel visual de estado:

- `apps/web/components/playback-sdk-status-panel.tsx`

Fallback:

- Si el SDK no queda operativo por estado real, el control sigue vía dispositivo activo (`/api/spotify/...`).

### Backend auth/playback hardening

1. Validación de sesión Spotify (detecta sesión corrupta).
2. Refresh de token con guardas anti-loop y cooldown.
3. Retry controlado en `401` de Spotify API.
4. Limpieza de sesión si refresh token es inválido.
5. Timeout de Spotify API configurable (`SPOTIFY_API_TIMEOUT_MS`).
6. Endpoint seguro para SDK token: `GET /auth/web-playback-token`.

## Matriz manual recomendada

1. Cuenta Premium en desktop (Chrome/Edge):
   - confirmar `ready` y device embebido.
2. Cuenta Premium en Safari/iPadOS:
   - confirmar que SDK puede quedar `ready`.
   - transfer playback y validar que audio inicia tras tap del usuario.
3. Cuenta Free:
   - confirmar estado `premium_required`.
4. Scope sin `streaming`:
   - confirmar `permission_insufficient`.
5. Sin dispositivo activo:
   - confirmar `no_device` + fallback.
6. Bloqueo autoplay:
   - confirmar `autoplay_blocked`.

## Restricciones reales (no ocultas)

1. El SDK puede operar en Safari/iPadOS, pero el inicio de audio en iOS suele requerir interacción explícita del usuario.
2. Playback embebido requiere Spotify Premium.
3. Control remoto requiere dispositivo activo en muchos casos.
4. Algunas acciones fallan por licencia/región/scopes.
