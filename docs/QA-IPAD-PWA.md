# QA iPad PWA

## Configuración cubierta en código

1. Manifest standalone (`apps/web/app/manifest.ts`).
2. Meta Apple Web App + startup images (`apps/web/app/layout.tsx`).
3. Service worker (`apps/web/public/service-worker.js`).
4. Safe areas (`env(safe-area-inset-*)`) en shell principal.
5. UI táctil con targets grandes y navegación simple.

## Checklist iPad real (Safari)

1. Abrir app en Safari.
2. Instalar con `Compartir -> Añadir a pantalla de inicio`.
3. Abrir desde icono instalado.
4. Confirmar modo standalone (sin barra navegador clásica).
5. Verificar layout en portrait.
6. Verificar layout en landscape.
7. Validar scroll, botones y sliders con touch.
8. Enviar app a background y volver.
9. Confirmar recuperación de sesión o mensaje claro de relogin.
10. Validar ambient mode tras inactividad y salida con tap.

## Reglas reales Spotify en iPad

1. El Web Playback SDK puede estar disponible en Safari/iPadOS.
2. Requiere cuenta Spotify Premium y scope `streaming`.
3. En iOS/iPadOS, el audio no inicia automáticamente tras transfer playback: requiere interacción del usuario.
4. Si SDK no queda operativo por estado real, la app debe seguir por fallback de dispositivo activo.

## Criterio QA aprobado

- PWA instalable y usable en Home Screen.
- Sin cortes visuales por safe areas.
- UX táctil consistente en ambas orientaciones.
- Mensajería clara sobre interacción requerida para reproducción en iPad.
