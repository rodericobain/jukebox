import { appConfig } from './config';

export class ApiClientError extends Error {
  readonly status: number;
  readonly code?: string;
  readonly details?: unknown;

  constructor(message: string, status: number, code?: string, details?: unknown) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${appConfig.apiBaseUrl}${path}`, {
      ...init,
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...(init?.headers ?? {})
      },
      cache: 'no-store'
    });
  } catch (error) {
    throw new ApiClientError(
      'No fue posible conectar con el servidor. Revisa tu red e inténtalo de nuevo.',
      0,
      'network_error',
      error instanceof Error ? error.message : String(error)
    );
  }

  const payload = await response.json().catch(() => ({}));

  if (!response.ok || payload?.ok === false) {
    throw new ApiClientError(
      payload?.error?.message ?? 'API request failed',
      response.status,
      payload?.error?.code,
      payload?.error?.details
    );
  }

  return payload.data as T;
}
