# MCP Spotify Adapter

Paquete: `packages/mcp-spotify-adapter`

## Decisión de arquitectura MCP

Se evaluó usar un servidor MCP de terceros para Spotify, pero para este proyecto se implementó un adaptador propio desacoplado para garantizar:

1. Control total del tipado y manejo de errores.
2. Alineación con la arquitectura del monorepo.
3. Evolución segura para IA/comandos por voz sin acoplar frontend.

Arquitectura interna:

- `tools/definitions.ts`: catálogo de tools MCP.
- `handlers/spotify-handlers.ts`: validación y dispatch.
- `services/spotify-api-service.ts`: cliente Spotify Web API.
- `auth/token-provider.ts`: refresh/access token.
- `utils/logger.ts`: logging estructurado.
- `utils/errors.ts`: errores normalizados.
- `utils/fetch-with-timeout.ts`: timeout defensivo.

## Tools expuestas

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

## Variables necesarias

Obligatorias:

- `SPOTIFY_CLIENT_ID`
- `SPOTIFY_CLIENT_SECRET`

Recomendadas:

- `MCP_SPOTIFY_REFRESH_TOKEN` (principal para uso estable)
- `MCP_SPOTIFY_API_TIMEOUT_MS` (default 12000)

Opcionales:

- `MCP_SPOTIFY_ACCESS_TOKEN`
- `MCP_SPOTIFY_DEFAULT_DEVICE_ID`
- `MCP_LOG_LEVEL`

## Ejecución

```bash
corepack pnpm --filter @jukebox/mcp-spotify-adapter dev
```

Transporte: `stdio`.

Smoke test:

```bash
corepack pnpm smoke:mcp
MCP_SMOKE_MUTATING=true corepack pnpm smoke:mcp
```

## Prueba rápida de conectividad

1. Configura tokens válidos.
2. Inicia el servidor MCP.
3. Llama `search_tracks` con `query`.
4. Llama `get_current_playback`.
5. Prueba `play`/`pause`/`add_to_queue` con dispositivo activo.

## Notas de resiliencia

1. Si Spotify responde `401`, el adaptador invalida access token y reintenta con refresh token.
2. Se manejan explícitamente errores `403/404/429/504`.
3. Errores de payload vacío o JSON inválido se reportan como `spotify_payload_*`.
4. Logging estructurado JSON configurable por `MCP_LOG_LEVEL`.
