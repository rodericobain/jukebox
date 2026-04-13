# FINAL-QA-CHECKLIST

## 1. Desktop (Playwright + manual)

- [ ] `corepack pnpm test:e2e` en verde.
- [ ] Login OAuth real exitoso.
- [ ] Recuperación de sesión al recargar.
- [ ] Búsqueda real (track/artist/album/playlist).
- [ ] Reproducir ahora, pausa, next, previous.
- [ ] Add to queue funcional.
- [ ] Playlists del usuario cargan y reproducen.
- [ ] Jukebox mode sincroniza now playing + cola.

## 2. iPad físico (Safari + Home Screen)

- [ ] App abre en Safari y se instala por `Add to Home Screen`.
- [ ] Abre en modo standalone sin chrome de navegador.
- [ ] Layout correcto en portrait.
- [ ] Layout correcto en landscape.
- [ ] Safe areas correctas (top/bottom/left/right).
- [ ] Botones y controles táctiles cómodos.
- [ ] App vuelve estable tras background/foreground.
- [ ] Rehidrata estado o muestra error claro.

## 3. Spotify playback real

- [ ] Cuenta Premium: SDK puede quedar en `ready`.
- [ ] Transfer playback al dispositivo embebido funciona.
- [ ] En iPad/iOS, audio inicia tras tap del usuario (no autoplay silencioso).
- [ ] Si SDK no queda operativo, fallback a dispositivo activo funciona.
- [ ] Cuenta Free muestra `premium_required` sin romper UI.
- [ ] Scope faltante muestra `permission_insufficient`.
- [ ] Sin dispositivo activo muestra `no_device` + mensaje claro.
- [ ] Errores `429`/timeout muestran mensajes accionables.

## 4. Auth/session resiliente

- [ ] Expiración de token recupera con refresh.
- [ ] Refresh inválido fuerza relogin limpio.
- [ ] Sesión corrupta se limpia sin crash.
- [ ] No hay loops de refresh.

## 5. MCP

- [ ] `search_tracks` responde.
- [ ] `get_current_playback` responde.
- [ ] `play` responde correctamente (con prerequisitos reales).
- [ ] `pause` responde correctamente (con prerequisitos reales).
- [ ] `add_to_queue` responde correctamente (con prerequisitos reales).
- [ ] Errores de token/Spotify son claros y no crashean el proceso.

## 6. Build y release

- [ ] `corepack pnpm typecheck` en verde.
- [ ] `corepack pnpm build` en verde.
- [ ] `.env` validado con variables obligatorias.
- [ ] No hay secretos hardcodeados.
