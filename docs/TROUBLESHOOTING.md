# Troubleshooting

## 1) `spotify_token_exchange_failed`

- Verifica `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET`.
- Verifica que `SPOTIFY_REDIRECT_URI` coincide exactamente con Spotify Dashboard.

## 2) `Invalid OAuth state`

- Limpia cookies y vuelve a iniciar login.
- Revisa que frontend/backend usan dominios esperados (`WEB_URL` y `APP_URL`).

## 3) `No active Spotify device found`

- Abre Spotify en iPad/móvil/desktop.
- Inicia reproducción una vez y vuelve a la app.

## 4) `Insufficient Spotify permissions or Premium required`

- Reautoriza la app para refrescar scopes.
- Confirma que cuenta y feature requieren Premium.

## 5) PWA no aparece instalable en iPad

- Usa Safari (no otro navegador).
- Verifica acceso por HTTPs en producción.
- Ejecuta desde URL estable y abre menú compartir.

## 6) MCP falla con `missing_tokens`

- Define `MCP_SPOTIFY_REFRESH_TOKEN` o `MCP_SPOTIFY_ACCESS_TOKEN`.
- Con refresh token también debes definir `SPOTIFY_CLIENT_ID` y `SPOTIFY_CLIENT_SECRET`.

## 7) CORS/session issues

- `WEB_URL` debe coincidir con origen del frontend.
- `NEXT_PUBLIC_API_BASE_URL` debe apuntar al backend correcto.
- En producción con HTTPS, revisar `secure` cookies.

## 8) Spotify Web Playback SDK en iPad/Safari

- Estado posible: `ready`, `autoplay_blocked`, `premium_required`, `permission_insufficient` o fallback.
- En iOS/iPadOS, tras transfer playback, suele requerirse tap del usuario para que el audio inicie.
- Si no queda operativo, usar fallback con dispositivo Spotify activo.

## 9) `spotify_refresh_cooldown`

- El backend activó protección anti-loop tras fallos de refresh.
- Esperar unos segundos y reintentar.
- Si persiste, forzar relogin.
