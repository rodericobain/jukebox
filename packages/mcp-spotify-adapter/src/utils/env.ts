import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config({ path: process.env.MCP_ENV_FILE || '.env' });

const schema = z
  .object({
    MCP_SERVER_NAME: z.string().default('spotify-mcp-adapter'),
    MCP_SERVER_VERSION: z.string().default('1.0.0'),
    MCP_SPOTIFY_API_TIMEOUT_MS: z.coerce.number().positive().default(12_000),
    SPOTIFY_CLIENT_ID: z.string().min(5).optional(),
    SPOTIFY_CLIENT_SECRET: z.string().min(5).optional(),
    MCP_SPOTIFY_ACCESS_TOKEN: z.string().optional(),
    MCP_SPOTIFY_REFRESH_TOKEN: z.string().optional(),
    MCP_SPOTIFY_DEFAULT_DEVICE_ID: z.string().optional(),
    MCP_LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info')
  })
  .superRefine((values, ctx) => {
    if (!values.MCP_SPOTIFY_ACCESS_TOKEN && !values.MCP_SPOTIFY_REFRESH_TOKEN) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['MCP_SPOTIFY_ACCESS_TOKEN'],
        message: 'Set MCP_SPOTIFY_ACCESS_TOKEN or MCP_SPOTIFY_REFRESH_TOKEN'
      });
    }

    if (values.MCP_SPOTIFY_REFRESH_TOKEN && !values.SPOTIFY_CLIENT_ID) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['SPOTIFY_CLIENT_ID'],
        message: 'SPOTIFY_CLIENT_ID is required when using MCP_SPOTIFY_REFRESH_TOKEN'
      });
    }

    if (values.MCP_SPOTIFY_REFRESH_TOKEN && !values.SPOTIFY_CLIENT_SECRET) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['SPOTIFY_CLIENT_SECRET'],
        message: 'SPOTIFY_CLIENT_SECRET is required when using MCP_SPOTIFY_REFRESH_TOKEN'
      });
    }
  });

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  const issues = parsed.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`).join('\n');
  throw new Error(`Invalid MCP adapter env:\n${issues}`);
}

export const mcpEnv = parsed.data;
