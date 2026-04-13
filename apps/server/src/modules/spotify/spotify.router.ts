import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../../middleware/async-handler.js';
import { requireAuth } from '../../middleware/require-auth.js';
import { SpotifyService } from './spotify.service.js';

const spotifyService = new SpotifyService();

const searchSchema = z.object({
  q: z.string().min(1),
  type: z
    .string()
    .default('track,artist,album,playlist')
    .transform((value) => value.split(',').map((type) => type.trim())),
  limit: z.coerce.number().min(1).max(50).default(15)
});

const playSchema = z.object({
  uris: z.array(z.string()).optional(),
  context_uri: z.string().optional(),
  device_id: z.string().optional()
});

const deviceSchema = z.object({ device_id: z.string().optional() });
const volumeSchema = z.object({
  volume_percent: z.coerce.number().min(0).max(100),
  device_id: z.string().optional()
});
const queueSchema = z.object({ uri: z.string().min(1), device_id: z.string().optional() });
const transferSchema = z.object({ device_id: z.string().min(1), play: z.boolean().optional() });

export const spotifyRouter = Router();

spotifyRouter.use(requireAuth);

spotifyRouter.get(
  '/search',
  asyncHandler(async (req, res) => {
    const { q, type, limit } = searchSchema.parse(req.query);
    const raw = await spotifyService.search(req, q, type, limit);

    res.json({
      ok: true,
      data: {
        tracks: raw.tracks?.items ?? [],
        artists: raw.artists?.items ?? [],
        albums: raw.albums?.items ?? [],
        playlists: raw.playlists?.items ?? []
      }
    });
  })
);

spotifyRouter.get(
  '/playback/current',
  asyncHandler(async (req, res) => {
    const data = await spotifyService.getCurrentPlayback(req);
    res.json({ ok: true, data });
  })
);

spotifyRouter.get(
  '/playback/devices',
  asyncHandler(async (req, res) => {
    const data = await spotifyService.getDevices(req);
    res.json({ ok: true, data: data.devices ?? [] });
  })
);

spotifyRouter.get(
  '/queue',
  asyncHandler(async (req, res) => {
    const data = await spotifyService.getQueue(req);
    res.json({ ok: true, data });
  })
);

spotifyRouter.get(
  '/playlists',
  asyncHandler(async (req, res) => {
    const limit = z.coerce.number().min(1).max(50).default(20).parse(req.query.limit ?? 20);
    const data = await spotifyService.getUserPlaylists(req, limit);
    res.json({ ok: true, data: data.items ?? [] });
  })
);

spotifyRouter.post(
  '/playback/play',
  asyncHandler(async (req, res) => {
    const payload = playSchema.parse(req.body);
    await spotifyService.play(req, payload);
    res.json({ ok: true });
  })
);

spotifyRouter.post(
  '/playback/transfer',
  asyncHandler(async (req, res) => {
    const payload = transferSchema.parse(req.body);
    await spotifyService.transferPlayback(req, payload);
    res.json({ ok: true });
  })
);

spotifyRouter.post(
  '/playback/pause',
  asyncHandler(async (req, res) => {
    const { device_id } = deviceSchema.parse(req.body ?? {});
    await spotifyService.pause(req, device_id);
    res.json({ ok: true });
  })
);

spotifyRouter.post(
  '/playback/next',
  asyncHandler(async (req, res) => {
    const { device_id } = deviceSchema.parse(req.body ?? {});
    await spotifyService.next(req, device_id);
    res.json({ ok: true });
  })
);

spotifyRouter.post(
  '/playback/previous',
  asyncHandler(async (req, res) => {
    const { device_id } = deviceSchema.parse(req.body ?? {});
    await spotifyService.previous(req, device_id);
    res.json({ ok: true });
  })
);

spotifyRouter.post(
  '/playback/volume',
  asyncHandler(async (req, res) => {
    const payload = volumeSchema.parse(req.body);
    await spotifyService.setVolume(req, payload.volume_percent, payload.device_id);
    res.json({ ok: true });
  })
);

spotifyRouter.post(
  '/queue',
  asyncHandler(async (req, res) => {
    const payload = queueSchema.parse(req.body);
    await spotifyService.addToQueue(req, payload.uri, payload.device_id);
    res.json({ ok: true });
  })
);
