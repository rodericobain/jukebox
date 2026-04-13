import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import { TokenProvider } from './auth/token-provider.js';
import { SpotifyHandlers } from './handlers/spotify-handlers.js';
import { SpotifyApiService } from './services/spotify-api-service.js';
import { TOOL_DEFINITIONS, type ToolName } from './tools/definitions.js';
import { mcpEnv } from './utils/env.js';
import { normalizeError } from './utils/errors.js';
import { logger } from './utils/logger.js';

const server = new Server(
  {
    name: mcpEnv.MCP_SERVER_NAME,
    version: mcpEnv.MCP_SERVER_VERSION
  },
  {
    capabilities: {
      tools: {}
    }
  }
);

const tokenProvider = new TokenProvider();
const spotifyService = new SpotifyApiService(tokenProvider);
const handlers = new SpotifyHandlers(spotifyService);

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: TOOL_DEFINITIONS.map((tool) => ({
    name: tool.name,
    description: tool.description,
    inputSchema: tool.inputSchema
  }))
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const toolName = request.params.name as ToolName;
  logger.info('Executing tool', { toolName });

  try {
    const result = await handlers.run(toolName, request.params.arguments);
    logger.info('Tool execution succeeded', { toolName });
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(result, null, 2)
        }
      ]
    };
  } catch (error) {
    const normalized = normalizeError(error);
    logger.error('Tool execution failed', { toolName, normalized });

    return {
      isError: true,
      content: [
        {
          type: 'text',
          text: JSON.stringify(normalized, null, 2)
        }
      ]
    };
  }
});

const transport = new StdioServerTransport();

server
  .connect(transport)
  .then(() => {
    logger.info('Spotify MCP adapter running on stdio transport');
  })
  .catch((error) => {
    logger.error('Failed to start Spotify MCP adapter', error);
    process.exitCode = 1;
  });
