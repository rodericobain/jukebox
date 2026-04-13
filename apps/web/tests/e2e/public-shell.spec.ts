import { expect, test, type Page, type Route } from '@playwright/test';

const API_BASE = 'http://127.0.0.1:8787';
const WEB_ORIGIN = 'http://127.0.0.1:3100';
const CORS_HEADERS = {
  'access-control-allow-origin': WEB_ORIGIN,
  'access-control-allow-credentials': 'true',
  'access-control-allow-methods': 'GET,POST,OPTIONS',
  'access-control-allow-headers': 'Content-Type'
};

const fulfillJson = async (route: Route, payload: unknown, status = 200) => {
  await route.fulfill({
    status,
    contentType: 'application/json',
    headers: CORS_HEADERS,
    body: JSON.stringify(payload)
  });
};

const fulfillPreflight = async (route: Route) => {
  await route.fulfill({
    status: 204,
    headers: CORS_HEADERS
  });
};

const sessionAuthenticated = {
  isAuthenticated: true,
  user: {
    id: 'u1',
    display_name: 'QA Listener',
    email: 'qa@example.com',
    images: []
  },
  scopes: ['streaming', 'user-read-playback-state', 'user-modify-playback-state'],
  expiresAt: Date.now() + 60_000
};

const sampleTrack = {
  id: 'track-1',
  uri: 'spotify:track:track-1',
  name: 'Midnight City',
  duration_ms: 240000,
  artists: [{ id: 'artist-1', name: 'M83', uri: 'spotify:artist:artist-1' }],
  album: {
    id: 'album-1',
    name: 'Hurry Up, We Are Dreaming',
    uri: 'spotify:album:album-1',
    images: [{ url: '/icons/icon-192.png', width: 640, height: 640 }]
  }
};

const sampleQueueTrack = {
  ...sampleTrack,
  id: 'track-2',
  uri: 'spotify:track:track-2',
  name: 'Outro'
};

const mockAnonymous = async (page: Page) => {
  await page.route(`${API_BASE}/auth/session`, async (route) => {
    if (route.request().method() === 'OPTIONS') {
      await fulfillPreflight(route);
      return;
    }

    await fulfillJson(route, {
      ok: true,
      data: { isAuthenticated: false, user: null, scopes: [], expiresAt: null }
    });
  });
};

const mockAuthenticatedShell = async (page: Page) => {
  let playback = {
    device: {
      id: 'device-1',
      is_active: true,
      is_private_session: false,
      is_restricted: false,
      name: 'QA Device',
      supports_volume: true,
      type: 'computer',
      volume_percent: 55
    },
    is_playing: true,
    progress_ms: 45000,
    item: sampleTrack
  };

  let queue = [sampleQueueTrack];
  const called: string[] = [];

  await page.route(`${API_BASE}/**`, async (route) => {
    const request = route.request();
    const method = request.method();
    const url = new URL(request.url());
    const pathname = url.pathname;

    if (method === 'OPTIONS') {
      await fulfillPreflight(route);
      return;
    }

    if (pathname.startsWith('/auth/session') && method === 'GET') {
      await fulfillJson(route, { ok: true, data: sessionAuthenticated });
      return;
    }

    if (pathname.startsWith('/auth/web-playback-token') && method === 'GET') {
      await fulfillJson(route, {
        ok: true,
        data: { accessToken: 'sdk-token', expiresAt: Date.now() + 30_000 }
      });
      return;
    }

    if (pathname.startsWith('/api/spotify/playback/current') && method === 'GET') {
      await fulfillJson(route, { ok: true, data: playback });
      return;
    }

    if (pathname.startsWith('/api/spotify/playback/devices') && method === 'GET') {
      await fulfillJson(route, {
        ok: true,
        data: [
          {
            id: 'device-1',
            is_active: true,
            is_private_session: false,
            is_restricted: false,
            name: 'QA Device',
            supports_volume: true,
            type: 'computer',
            volume_percent: 55
          }
        ]
      });
      return;
    }

    if (pathname.startsWith('/api/spotify/queue') && method === 'GET') {
      await fulfillJson(route, {
        ok: true,
        data: {
          currently_playing: playback.item,
          queue
        }
      });
      return;
    }

    if (pathname.startsWith('/api/spotify/playlists') && method === 'GET') {
      await fulfillJson(route, {
        ok: true,
        data: [
          {
            id: 'playlist-1',
            name: 'Late Night Lounge',
            uri: 'spotify:playlist:playlist-1',
            images: [{ url: '/icons/icon-192.png' }],
            tracks: { total: 24 }
          }
        ]
      });
      return;
    }

    if (pathname.startsWith('/api/spotify/search') && method === 'GET') {
      await fulfillJson(route, {
        ok: true,
        data: {
          tracks: [sampleTrack, sampleQueueTrack],
          artists: [{ id: 'artist-1', name: 'M83' }],
          albums: [{ id: 'album-1', name: 'Hurry Up, We Are Dreaming' }],
          playlists: [{ id: 'playlist-1', name: 'Late Night Lounge' }]
        }
      });
      return;
    }

    if (pathname.startsWith('/api/spotify/playback/play') && method === 'POST') {
      called.push('play');
      playback = { ...playback, is_playing: true };
      await fulfillJson(route, { ok: true });
      return;
    }

    if (pathname.startsWith('/api/spotify/playback/pause') && method === 'POST') {
      called.push('pause');
      playback = { ...playback, is_playing: false };
      await fulfillJson(route, { ok: true });
      return;
    }

    if (pathname.startsWith('/api/spotify/playback/next') && method === 'POST') {
      called.push('next');
      playback = { ...playback, item: sampleQueueTrack, is_playing: true };
      queue = [];
      await fulfillJson(route, { ok: true });
      return;
    }

    if (pathname.startsWith('/api/spotify/playback/previous') && method === 'POST') {
      called.push('previous');
      playback = { ...playback, item: sampleTrack, is_playing: true };
      await fulfillJson(route, { ok: true });
      return;
    }

    if (pathname.startsWith('/api/spotify/queue') && method === 'POST') {
      called.push('add_to_queue');
      queue = [...queue, sampleTrack];
      await fulfillJson(route, { ok: true });
      return;
    }

    if (pathname.startsWith('/auth/logout') && method === 'POST') {
      called.push('logout');
      await fulfillJson(route, { ok: true, data: {} });
      return;
    }

    await fulfillJson(route, { ok: true, data: {} });
  });

  return {
    getCalled: () => called
  };
};

test('usuario no autenticado ve gate de Spotify', async ({ page }) => {
  await mockAnonymous(page);
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('button', { name: 'Iniciar sesión con Spotify' })).toBeVisible({ timeout: 20_000 });
});

test('shell autenticado carga now playing, cola y playlists', async ({ page }) => {
  await mockAuthenticatedShell(page);

  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { name: 'Now Playing' })).toBeVisible({ timeout: 20_000 });
  await expect(page.getByRole('heading', { name: 'Cola Actual' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Playlists' })).toBeVisible();
});

test('busqueda y acciones de reproduccion/cola invocan endpoints correctos', async ({ page }) => {
  const mock = await mockAuthenticatedShell(page);

  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { name: 'Buscar' })).toBeVisible({ timeout: 20_000 });

  const searchResponse = page.waitForResponse(
    (response) => response.url().includes('/api/spotify/search') && response.request().method() === 'GET'
  );
  await page.getByPlaceholder('Busca una canción para tu vitrina musical').fill('m83');
  await searchResponse;
  await expect(page.getByRole('heading', { name: 'Tracks' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Reproducir ahora' }).first()).toBeVisible();

  await page.getByRole('button', { name: 'Agregar a cola' }).first().click();
  await page.getByRole('button', { name: 'Reproducir ahora' }).first().click();

  await page.getByRole('button', { name: 'Pausar' }).click();
  await page.getByRole('button', { name: /^Reproducir$/ }).click();
  await page.getByRole('button', { name: 'Siguiente' }).click();
  await page.getByRole('button', { name: 'Anterior' }).click();

  const called = mock.getCalled();
  expect(called).toContain('add_to_queue');
  expect(called).toContain('play');
  expect(called).toContain('pause');
  expect(called).toContain('next');
  expect(called).toContain('previous');
});

test('ruta jukebox renderiza modo inmersivo para usuario autenticado', async ({ page }) => {
  await mockAuthenticatedShell(page);
  await page.goto('/jukebox', { waitUntil: 'domcontentloaded' });

  await expect(page.getByRole('heading', { name: 'Jukebox Mode' })).toBeVisible({ timeout: 20_000 });
  await expect(page.getByText('Próximas en cola')).toBeVisible();
});

test('fallo de red en session muestra pantalla de reconexion', async ({ page }) => {
  await page.route(`${API_BASE}/auth/session`, async (route) => {
    await route.abort('failed');
  });

  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.getByText('No se pudo iniciar la jukebox')).toBeVisible({ timeout: 20_000 });
  await expect(page.getByRole('button', { name: 'Reintentar conexión' })).toBeVisible();
});

test('manifest y service worker siguen expuestos', async ({ request }) => {
  const manifest = await request.get('/manifest.webmanifest');
  expect(manifest.ok()).toBeTruthy();

  const sw = await request.get('/service-worker.js');
  expect(sw.ok()).toBeTruthy();

  const manifestPayload = await manifest.json();
  expect(manifestPayload.display).toBe('standalone');
  expect(Array.isArray(manifestPayload.icons)).toBeTruthy();
});
