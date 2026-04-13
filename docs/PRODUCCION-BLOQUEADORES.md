# PRODUCCION-BLOQUEADORES

## ✔ Lo productivo (software)

1. OAuth Spotify real con sesión backend, refresh robusto y cleanup de sesión corrupta.
2. Endpoints de Spotify endurecidos con manejo explícito de `401/403/404/429/504`.
3. Frontend con estados de `loading/empty/error/reconnect` en rutas críticas.
4. Fallback estable entre Web Playback SDK y control de dispositivo activo.
5. PWA iPad (manifest, service worker, standalone, safe areas) lista para uso real.
6. MCP desacoplado, con tools operativas, logging estructurado y manejo de errores.
7. Build y typecheck del monorepo sin errores críticos.

## ⚠ Dependencias externas (Spotify)

1. Playback embebido y varias acciones requieren Spotify Premium.
2. Muchas acciones de playback remoto dependen de dispositivo activo.
3. Spotify impone límites de API (`429`) y restricciones por mercado/licencia.
4. La API de cola no permite reordenar/eliminar libremente.

## ⚠ Dependencias externas (iPad / navegador)

1. En iOS/iPadOS el audio no inicia automáticamente tras transfer playback: requiere interacción del usuario.
2. Comportamiento final del SDK depende de versión WebKit, cuenta y políticas del navegador.
3. Validación definitiva de UX táctil requiere pruebas en hardware iPad real.

## ⚠ Dependencias externas (cuenta y permisos)

1. Scopes Spotify insuficientes degradan funcionalidades (`403`).
2. Refresh token inválido obliga relogin.
3. Entorno sin credenciales válidas no permite certificación end-to-end real.

## Qué impide llamarlo “producción total” sin matices

1. Falta evidencia cerrada de QA en iPad físico + cuenta Premium/Free bajo condiciones reales repetibles.
2. Falta ejecutar validación operativa final en entorno de despliegue objetivo (dominio/HTTPS real).
3. Observabilidad de producción (métricas, alerting centralizado, runbooks) aún no está integrada en este repo.

## Veredicto de bloqueadores

- Estado técnico del software: **PRODUCCIÓN (SOFTWARE READY)**.
- Estado operativo real: **dependiente de validación externa Spotify/iPad y operación de infraestructura final**.
