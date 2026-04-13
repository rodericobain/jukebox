export const TOOL_DEFINITIONS = [
  {
    name: 'search_tracks',
    description: 'Search tracks on Spotify',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', minLength: 1 },
        limit: { type: 'number', minimum: 1, maximum: 50, default: 10 }
      },
      required: ['query'],
      additionalProperties: false
    }
  },
  {
    name: 'search_artists',
    description: 'Search artists on Spotify',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', minLength: 1 },
        limit: { type: 'number', minimum: 1, maximum: 50, default: 10 }
      },
      required: ['query'],
      additionalProperties: false
    }
  },
  {
    name: 'search_albums',
    description: 'Search albums on Spotify',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', minLength: 1 },
        limit: { type: 'number', minimum: 1, maximum: 50, default: 10 }
      },
      required: ['query'],
      additionalProperties: false
    }
  },
  {
    name: 'search_playlists',
    description: 'Search playlists on Spotify',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', minLength: 1 },
        limit: { type: 'number', minimum: 1, maximum: 50, default: 10 }
      },
      required: ['query'],
      additionalProperties: false
    }
  },
  {
    name: 'get_current_playback',
    description: 'Get current Spotify playback state',
    inputSchema: {
      type: 'object',
      properties: {},
      additionalProperties: false
    }
  },
  {
    name: 'play',
    description: 'Start playback by URI list or context URI',
    inputSchema: {
      type: 'object',
      properties: {
        uris: { type: 'array', items: { type: 'string' } },
        context_uri: { type: 'string' },
        device_id: { type: 'string' }
      },
      additionalProperties: false
    }
  },
  {
    name: 'pause',
    description: 'Pause current playback',
    inputSchema: {
      type: 'object',
      properties: {
        device_id: { type: 'string' }
      },
      additionalProperties: false
    }
  },
  {
    name: 'next_track',
    description: 'Skip to next track',
    inputSchema: {
      type: 'object',
      properties: {
        device_id: { type: 'string' }
      },
      additionalProperties: false
    }
  },
  {
    name: 'previous_track',
    description: 'Go to previous track',
    inputSchema: {
      type: 'object',
      properties: {
        device_id: { type: 'string' }
      },
      additionalProperties: false
    }
  },
  {
    name: 'set_volume',
    description: 'Set playback volume 0-100',
    inputSchema: {
      type: 'object',
      properties: {
        volume_percent: { type: 'number', minimum: 0, maximum: 100 },
        device_id: { type: 'string' }
      },
      required: ['volume_percent'],
      additionalProperties: false
    }
  },
  {
    name: 'add_to_queue',
    description: 'Add a Spotify URI to queue',
    inputSchema: {
      type: 'object',
      properties: {
        uri: { type: 'string', minLength: 1 },
        device_id: { type: 'string' }
      },
      required: ['uri'],
      additionalProperties: false
    }
  },
  {
    name: 'get_user_playlists',
    description: 'Get current user playlists',
    inputSchema: {
      type: 'object',
      properties: {
        limit: { type: 'number', minimum: 1, maximum: 50, default: 20 }
      },
      additionalProperties: false
    }
  }
] as const;

export type ToolName = (typeof TOOL_DEFINITIONS)[number]['name'];
