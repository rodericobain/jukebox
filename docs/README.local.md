# Instalación Local

## Requisitos

1. Node.js 20+
2. pnpm 10+ (o `corepack` habilitado)
3. Una app creada en Spotify Developer Dashboard

## Pasos

1. Instala dependencias:
   ```bash
   corepack pnpm install
   ```
2. Crea `.env` desde `.env.example` y completa valores.
3. En Spotify Dashboard configura Redirect URI:
   - `http://localhost:8787/auth/callback`
4. Si probarás desde iPad en red local, agrega origen web adicional:
   - `WEB_URL_ADDITIONAL=http://<tu-ip-local>:3000`
5. Levanta la app:
   ```bash
   corepack pnpm dev
   ```
6. Abre:
   - Web: `http://localhost:3000`
   - API: `http://localhost:8787`

## Build producción local

```bash
corepack pnpm build
corepack pnpm --filter @jukebox/server start
corepack pnpm --filter @jukebox/web start
```

## Validación rápida

```bash
corepack pnpm typecheck
corepack pnpm test:e2e
```
