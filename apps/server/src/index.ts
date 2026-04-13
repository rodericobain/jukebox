import express from 'express';
import session from 'express-session';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env.js';
import { logger } from './config/logger.js';
import { healthRouter } from './modules/health/health.router.js';
import { authRouter } from './modules/auth/auth.router.js';
import { spotifyRouter } from './modules/spotify/spotify.router.js';
import { errorHandler } from './middleware/error-handler.js';

const app = express();
const allowedOrigins = new Set([
  env.WEB_URL,
  ...(env.WEB_URL_ADDITIONAL?.split(',').map((origin) => origin.trim()).filter(Boolean) ?? [])
]);

if (env.TRUST_PROXY !== undefined) {
  app.set('trust proxy', env.TRUST_PROXY);
}

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.has(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error(`CORS blocked for origin ${origin}`));
    },
    credentials: true
  })
);
app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json());
app.use(
  session({
    name: env.SESSION_COOKIE_NAME,
    secret: env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: env.SESSION_COOKIE_SAME_SITE,
      secure: env.SESSION_COOKIE_SECURE ?? env.NODE_ENV === 'production',
      maxAge: env.SESSION_MAX_AGE_MS
    }
  })
);

app.get('/', (_req, res) => {
  res.json({
    ok: true,
    service: 'Wurlitzer Spotify Jukebox API',
    docs: {
      health: '/health',
      auth: '/auth',
      spotify: '/api/spotify'
    }
  });
});

app.use('/health', healthRouter);
app.use('/auth', authRouter);
app.use('/api/spotify', spotifyRouter);
app.use((_req, res) => {
  res.status(404).json({
    ok: false,
    error: {
      code: 'not_found',
      message: 'Endpoint not found'
    }
  });
});
app.use(errorHandler);

app.listen(env.SERVER_PORT, () => {
  logger.info(`Server running on ${env.APP_URL}`);
});

process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled promise rejection', reason);
});

process.on('uncaughtException', (error) => {
  logger.error('Uncaught exception', error);
});
