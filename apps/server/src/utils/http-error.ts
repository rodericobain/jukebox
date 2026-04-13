import type { ApiErrorPayload } from '@jukebox/types';

export class HttpError extends Error {
  readonly status: number;
  readonly payload: ApiErrorPayload;

  constructor(status: number, payload: ApiErrorPayload) {
    super(payload.message);
    this.status = status;
    this.payload = payload;
  }
}

export const isHttpError = (error: unknown): error is HttpError => error instanceof HttpError;
