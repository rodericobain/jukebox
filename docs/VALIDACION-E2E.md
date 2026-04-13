# VALIDACION E2E

## Objetivo

Validar comportamiento real de la app sin ocultar restricciones de Spotify, separando:

1. Pruebas automatizadas (Playwright, desktop + iPad emulado).
2. Pruebas manuales obligatorias (iPad real + cuenta Spotify real).

## Suite automatizada

Ubicación:

- `apps/web/playwright.config.ts`
- `apps/web/tests/e2e/public-shell.spec.ts`

Cobertura automatizada:

1. Gate de autenticación visible para usuario no autenticado.
2. Shell autenticado con datos de playback/cola/playlists.
3. Flujo de búsqueda y acciones clave (`play`, `pause`, `next`, `previous`, `add_to_queue`).
4. Ruta `/jukebox` funcional para sesión autenticada.
5. Pantalla de reconexión ante fallo de red de sesión.
6. Exposición de assets PWA (`manifest.webmanifest`, `service-worker.js`).
7. Ejecución cross-browser (Chromium + WebKit/iPad emulado).
8. Registro de Service Worker deshabilitado en E2E (`NEXT_PUBLIC_DISABLE_SW=true`) para evitar falsos positivos/negativos por caché.

Notas:

- Las pruebas automatizadas usan mock de backend Spotify para ser determinísticas.
- OAuth real y playback real se validan en checklist manual.

## Ejecutar pruebas automatizadas

```bash
corepack pnpm install
corepack pnpm test:e2e
```

## Checklist manual E2E obligatorio

Ver archivo:

- `docs/FINAL-QA-CHECKLIST.md`

Incluye:

1. Login OAuth real.
2. Playback real (Premium + dispositivo activo).
3. Validación iPad físico (Safari + Home Screen).
4. Background/foreground y recuperación de sesión.
5. Errores reales de Spotify (`403/404/429`, permisos, autoplay).

## Criterio de aprobación

1. Suite Playwright en verde.
2. Checklist manual cerrado en iPad real + cuenta Spotify real.
3. Sin crashes ni estados en blanco ante errores de red/Spotify.
