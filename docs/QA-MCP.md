# QA MCP

## Tools validadas

- `search_tracks`
- `search_artists`
- `search_albums`
- `search_playlists`
- `get_current_playback`
- `play`
- `pause`
- `next_track`
- `previous_track`
- `set_volume`
- `add_to_queue`
- `get_user_playlists`

## Hardening aplicado

1. Refresh de token con control de concurrencia (`refreshInflight`).
2. Retry en `401` cuando hay refresh token.
3. Timeout configurable (`MCP_SPOTIFY_API_TIMEOUT_MS`).
4. Manejo explícito de `401/403/404/429/504`.
5. Normalización de errores con `code/message/status/details`.
6. Logging estructurado JSON (`MCP_LOG_LEVEL`).
7. Protección contra payload vacío o JSON inválido de Spotify.

## Ejecutar smoke MCP

Solo lectura:

```bash
corepack pnpm smoke:mcp
```

Incluyendo acciones mutantes (`play/pause/next/previous/set_volume/add_to_queue`):

```bash
MCP_SMOKE_MUTATING=true corepack pnpm smoke:mcp
```

Con token inválido, el smoke no debe crashear el proceso: reporta `[FAIL] ...` por tool con `401` controlado.

## Prerrequisitos reales

1. `SPOTIFY_CLIENT_ID`
2. `SPOTIFY_CLIENT_SECRET`
3. `MCP_SPOTIFY_REFRESH_TOKEN` recomendado (o access token vigente)
4. Opcional `MCP_SPOTIFY_DEFAULT_DEVICE_ID`
5. Cuenta Spotify con permisos y dispositivo activo
6. Para playback embebido: cuenta Premium

## Ejemplos reales de uso

1. Buscar tracks:
   - tool: `search_tracks`
   - args: `{ "query": "Nina Simone", "limit": 5 }`
2. Playback actual:
   - tool: `get_current_playback`
3. Pausar:
   - tool: `pause`
4. Reproducir:
   - tool: `play`
5. Agregar a cola:
   - tool: `add_to_queue`
   - args: `{ "uri": "spotify:track:..." }`
