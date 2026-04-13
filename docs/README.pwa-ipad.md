# PWA en iPad (Safari)

## Incluido en este proyecto

- `manifest.webmanifest` vía `app/manifest.ts`.
- `display: standalone`.
- `theme_color` y `background_color`.
- Service worker en `apps/web/public/service-worker.js`.
- `apple-touch-icon` y startup images.
- `viewport-fit=cover` y safe areas.

## Instalar en iPad

1. Abre la app en Safari iPad.
2. Toca `Compartir`.
3. Elige `Añadir a pantalla de inicio`.
4. Abre desde el ícono instalado (modo standalone).

## Consideraciones reales en iPad

1. iOS aplica políticas propias de caché/background.
2. El Web Playback SDK puede estar disponible, pero iOS suele exigir interacción del usuario para iniciar audio tras transfer playback.
3. Si el SDK no queda operativo por estado real, la app usa fallback a dispositivo activo.
4. Para publicación comercial, reemplaza íconos/splash provisionales por assets finales de marca.
