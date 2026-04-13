export class SpotifyToolError extends Error {
  readonly code: string;
  readonly status?: number;
  readonly details?: unknown;

  constructor(code: string, message: string, status?: number, details?: unknown) {
    super(message);
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

export const normalizeError = (error: unknown) => {
  if (error instanceof SpotifyToolError) {
    return {
      code: error.code,
      message: error.message,
      status: error.status,
      details: error.details
    };
  }

  if (error instanceof Error) {
    return {
      code: 'unknown_error',
      message: error.message
    };
  }

  return {
    code: 'unknown_error',
    message: 'Unknown error'
  };
};
