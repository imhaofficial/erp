const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE ?? "http://localhost:4000/api/v1";

export type ApiEnvelope<T> = {
  success: boolean;
  message?: string;
  data: T;
  errors?: { field: string; message: string }[];
};

export class ApiError extends Error {
  status: number;
  errors: { field: string; message: string }[];
  constructor(
    status: number,
    message: string,
    errors: { field: string; message: string }[] = [],
  ) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

let accessToken: string | null = null;
let refreshPromise: Promise<string | null> | null = null;
let onUnauthenticated: (() => void) | null = null;

export function setAccessToken(token: string | null) {
  accessToken = token;
}
export function getAccessToken() {
  return accessToken;
}
export function setOnUnauthenticated(fn: () => void) {
  onUnauthenticated = fn;
}

async function rawFetch(
  path: string,
  init: RequestInit = {},
): Promise<Response> {
  return fetch(`${API_BASE}${path}`, {
    credentials: "include", // sends Nizam_refresh cookie
    headers: {
      "Content-Type": "application/json",
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      ...(init.headers ?? {}),
    },
    ...init,
  });
}

async function parse<T>(res: Response): Promise<T> {
  const text = await res.text();
  const body = text ? (JSON.parse(text) as ApiEnvelope<T>) : null;
  if (!res.ok || !body?.success) {
    throw new ApiError(
      res.status,
      body?.message ?? `Request failed (${res.status})`,
      body?.errors ?? [],
    );
  }
  return body.data;
}

/** Try to refresh once; returns new access token or null. */
async function tryRefresh(): Promise<string | null> {
  if (refreshPromise) return refreshPromise;
  refreshPromise = (async () => {
    try {
      const res = await fetch(`${API_BASE}/auth/refresh`, {
        method: "POST",
        credentials: "include",
      });
      if (!res.ok) return null;
      const body = (await res.json()) as ApiEnvelope<{ accessToken: string }>;
      if (!body.success) return null;
      setAccessToken(body.data.accessToken);
      return body.data.accessToken;
    } catch {
      return null;
    } finally {
      refreshPromise = null;
    }
  })();
  return refreshPromise;
}

export async function apiFetch<T>(
  path: string,
  init: RequestInit = {},
  opts: { retry?: boolean } = {},
): Promise<T> {
  let res = await rawFetch(path, init);
  if (res.status === 401 && opts.retry !== false) {
    const fresh = await tryRefresh();
    if (!fresh) {
      onUnauthenticated?.();
      throw new ApiError(401, "Session expired");
    }
    res = await rawFetch(path, init);
  }
  return parse<T>(res);
}
