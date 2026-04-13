import { mcpEnv } from './env.js';

type Level = 'debug' | 'info' | 'warn' | 'error';

const levels: Record<Level, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40
};

const minLevel = levels[mcpEnv.MCP_LOG_LEVEL];

const log = (level: Level, message: string, meta?: unknown) => {
  if (levels[level] < minLevel) {
    return;
  }
  console.error(
    JSON.stringify({
      level,
      timestamp: new Date().toISOString(),
      message,
      meta: meta ?? null
    })
  );
};

export const logger = {
  debug: (message: string, meta?: unknown) => log('debug', message, meta),
  info: (message: string, meta?: unknown) => log('info', message, meta),
  warn: (message: string, meta?: unknown) => log('warn', message, meta),
  error: (message: string, meta?: unknown) => log('error', message, meta)
};
