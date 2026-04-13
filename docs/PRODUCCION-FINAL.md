# PRODUCCION-FINAL

## 1) Levantar sistema completo

1. Copiar `.env.example` a `.env` y completar credenciales reales.
2. Instalar dependencias:

```bash
corepack pnpm install
```

3. Levantar web + server:

```bash
corepack pnpm dev
```

4. (Opcional) Levantar MCP por separado:

```bash
corepack pnpm dev:mcp
```

## Variables obligatorias mínimas

Backend/Web:

- `APP_URL`
- `WEB_URL`
- `NEXT_PUBLIC_API_BASE_URL`
- `SESSION_SECRET`
- `SPOTIFY_CLIENT_ID`
- `SPOTIFY_CLIENT_SECRET`
- `SPOTIFY_REDIRECT_URI`

MCP:

- `MCP_SPOTIFY_ACCESS_TOKEN` o `MCP_SPOTIFY_REFRESH_TOKEN`
- Si usas refresh token: también `SPOTIFY_CLIENT_ID` y `SPOTIFY_CLIENT_SECRET`

## 2) Conectar Spotify

1. Crear app en Spotify Developer Dashboard.
2. Registrar redirect URI exacta (ej: `http://localhost:8787/auth/callback`).
3. Completar en `.env`:
   - `SPOTIFY_CLIENT_ID`
   - `SPOTIFY_CLIENT_SECRET`
   - `SPOTIFY_REDIRECT_URI`
4. Iniciar login desde UI (`Iniciar sesión con Spotify`).

## 3) Instalar en iPad

1. Abrir URL web en Safari iPad.
2. Compartir → `Añadir a pantalla de inicio`.
3. Abrir desde icono Home Screen.
4. Validar modo standalone y safe areas.

## 4) Usar MCP

1. Completar tokens MCP en `.env`:
   - `MCP_SPOTIFY_REFRESH_TOKEN` (recomendado)
   - opcional `MCP_SPOTIFY_ACCESS_TOKEN`
2. Levantar adapter MCP:

```bash
corepack pnpm --filter @jukebox/mcp-spotify-adapter dev
```

3. Ejecutar smoke:

```bash
corepack pnpm smoke:mcp
MCP_SMOKE_MUTATING=true corepack pnpm smoke:mcp
```

## 5) Flujo completo de uso

1. Login Spotify.
2. Buscar track/playlist.
3. Reproducir ahora o agregar a cola.
4. Confirmar now playing + controles.
5. Probar Jukebox Mode.
6. Probar fallback si SDK no queda operativo.

## 6) Validación final recomendada

1. Ejecutar:

```bash
corepack pnpm typecheck
corepack pnpm build
corepack pnpm test:e2e
```

2. Ejecutar checklist manual:

- `docs/FINAL-QA-CHECKLIST.md`

3. Revisar bloqueadores reales:

- `docs/PRODUCCION-BLOQUEADORES.md`
