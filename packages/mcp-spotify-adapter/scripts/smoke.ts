import { TokenProvider } from '../src/auth/token-provider.js';
import { SpotifyHandlers } from '../src/handlers/spotify-handlers.js';
import { SpotifyApiService } from '../src/services/spotify-api-service.js';

const handlers = new SpotifyHandlers(new SpotifyApiService(new TokenProvider()));

const run = async () => {
  const query = process.env.MCP_SMOKE_QUERY || 'Miles Davis';
  const includeMutating = process.env.MCP_SMOKE_MUTATING === 'true';
  let firstTrackUri: string | null = null;

  const checks: Array<{ name: string; args: Record<string, unknown> }> = [
    { name: 'search_tracks', args: { query, limit: 3 } },
    { name: 'search_artists', args: { query, limit: 3 } },
    { name: 'search_albums', args: { query, limit: 3 } },
    { name: 'search_playlists', args: { query, limit: 3 } },
    { name: 'get_current_playback', args: {} },
    { name: 'get_user_playlists', args: { limit: 5 } }
  ];

  try {
    const searchResult = await handlers.run('search_tracks', { query, limit: 3 });
    if (Array.isArray(searchResult) && searchResult.length > 0 && typeof searchResult[0]?.uri === 'string') {
      firstTrackUri = searchResult[0].uri;
    }

    console.log('[INFO] search_tracks seed for smoke');
    console.log(JSON.stringify(searchResult, null, 2));
  } catch (error) {
    console.error('[WARN] seed search_tracks failed');
    console.error(error);
  }

  if (includeMutating) {
    checks.push(
      { name: 'pause', args: {} },
      { name: 'play', args: {} },
      { name: 'next_track', args: {} },
      { name: 'previous_track', args: {} },
      { name: 'set_volume', args: { volume_percent: 30 } }
    );

    if (firstTrackUri) {
      checks.push({ name: 'add_to_queue', args: { uri: firstTrackUri } });
    } else {
      console.log('[WARN] add_to_queue skipped: no track URI available from search_tracks');
    }
  }

  for (const check of checks) {
    try {
      const result = await handlers.run(check.name as any, check.args);
      console.log(`[OK] ${check.name}`);
      console.log(JSON.stringify(result, null, 2));
    } catch (error) {
      console.error(`[FAIL] ${check.name}`);
      console.error(error);
    }
  }
};

void run();
