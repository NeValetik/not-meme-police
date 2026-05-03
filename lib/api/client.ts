"use client";

export type Role = "ADMIN" | "WRITER" | "VISITOR";
export type Permission = "READ" | "WRITE" | "DELETE";

export interface ApiError extends Error {
  status: number;
  body: unknown;
}

const TOKEN_REFRESH_SAFETY_SECONDS = 10;

interface TokenResponse {
  token: string;
  tokenType: string;
  role: Role;
  permissions: Permission[];
  expiresIn: number;
  expiresAt: number;
}

interface CachedToken {
  token: string;
  expiresAt: number;
  role: Role;
}

let cachedToken: CachedToken | null = null;
let inflight: Promise<CachedToken> | null = null;

const isExpiringSoon = (token: CachedToken) => {
  const now = Math.floor(Date.now() / 1000);
  return token.expiresAt - now <= TOKEN_REFRESH_SAFETY_SECONDS;
};

const fetchToken = async (role: Role): Promise<CachedToken> => {
  const res = await fetch("/api/token", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ role }),
  });
  if (!res.ok) {
    throw await asApiError(res);
  }
  const data = (await res.json()) as TokenResponse;
  return { token: data.token, expiresAt: data.expiresAt, role: data.role };
};

export const getAuthToken = async (
  role: Role = "ADMIN"
): Promise<string> => {
  if (cachedToken && cachedToken.role === role && !isExpiringSoon(cachedToken)) {
    return cachedToken.token;
  }
  if (!inflight) {
    inflight = fetchToken(role).finally(() => {
      inflight = null;
    });
  }
  cachedToken = await inflight;
  return cachedToken.token;
};

export const resetAuthToken = () => {
  cachedToken = null;
  inflight = null;
};

const asApiError = async (response: Response): Promise<ApiError> => {
  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    body = await response.text().catch(() => null);
  }
  const message =
    (body && typeof body === "object" && "message" in body
      ? String((body as { message: unknown }).message)
      : null) ?? response.statusText;
  const err = new Error(message) as ApiError;
  err.status = response.status;
  err.body = body;
  return err;
};

export const apiFetch = async <T>(
  path: string,
  init: RequestInit = {}
): Promise<T> => {
  const token = await getAuthToken();
  const headers = new Headers(init.headers);
  headers.set("authorization", `Bearer ${token}`);
  if (init.body && !headers.has("content-type")) {
    headers.set("content-type", "application/json");
  }

  let response = await fetch(path, { ...init, headers });

  // One retry on 401 in case our cached token expired right at the boundary.
  if (response.status === 401) {
    resetAuthToken();
    const retryToken = await getAuthToken();
    headers.set("authorization", `Bearer ${retryToken}`);
    response = await fetch(path, { ...init, headers });
  }

  if (response.status === 204) return undefined as T;
  if (!response.ok) throw await asApiError(response);
  return (await response.json()) as T;
};
