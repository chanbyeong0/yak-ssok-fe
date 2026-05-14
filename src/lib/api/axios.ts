import axios, {
  AxiosError,
  AxiosHeaders,
  type AxiosInstance,
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig,
} from "axios";

import { env } from "@/lib/env";
import { accessTokenStorage, refreshTokenStorage } from "./tokenStorage";

declare module "axios" {
  // Custom flags carried on individual requests.
  export interface AxiosRequestConfig {
    _retry?: boolean;
    _skipAuthRefresh?: boolean;
  }
  export interface InternalAxiosRequestConfig {
    _retry?: boolean;
    _skipAuthRefresh?: boolean;
  }
}

type SessionListener = (reason: "logout" | "refresh-failed") => void;

const sessionListeners = new Set<SessionListener>();

/**
 * Subscribe to forced session terminations triggered from inside the axios
 * layer (e.g. refresh failure). The auth store wires itself up here so it
 * can reset React state without importing the store from this file.
 */
export function onSessionInvalidated(listener: SessionListener): () => void {
  sessionListeners.add(listener);
  return () => {
    sessionListeners.delete(listener);
  };
}

function invalidateSession(reason: "logout" | "refresh-failed"): void {
  accessTokenStorage.set(null);
  refreshTokenStorage.clear();
  sessionListeners.forEach((fn) => fn(reason));
}

export interface TokenPair {
  access_token: string;
  refresh_token: string;
  token_type?: string;
}

const AUTH_FREE_PATHS = ["/auth/login", "/auth/signup", "/auth/refresh"];

function isAuthFree(url: string | undefined): boolean {
  if (!url) return false;
  return AUTH_FREE_PATHS.some((path) => url.includes(path));
}

export const api: AxiosInstance = axios.create({
  baseURL: env.apiBaseUrl,
  withCredentials: false,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = accessTokenStorage.get();
  if (token && !isAuthFree(config.url)) {
    const headers =
      config.headers instanceof AxiosHeaders
        ? config.headers
        : new AxiosHeaders(config.headers);
    headers.set("Authorization", `Bearer ${token}`);
    config.headers = headers;
  }
  return config;
});

let refreshPromise: Promise<TokenPair> | null = null;

async function performRefresh(): Promise<TokenPair> {
  const refreshToken = refreshTokenStorage.get();
  if (!refreshToken) {
    throw new Error("missing refresh token");
  }

  // Use the bare axios export (not `api`) so this request bypasses our
  // interceptors entirely; otherwise a 401 here could recurse.
  const response = await axios.post<TokenPair>(
    `${env.apiBaseUrl}/auth/refresh`,
    { refresh_token: refreshToken },
    { headers: { "Content-Type": "application/json" } },
  );

  const pair = response.data;
  accessTokenStorage.set(pair.access_token);
  refreshTokenStorage.set(pair.refresh_token);
  return pair;
}

function ensureRefreshInFlight(): Promise<TokenPair> {
  if (!refreshPromise) {
    refreshPromise = performRefresh().finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
}

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config;

    if (
      !originalRequest ||
      originalRequest._skipAuthRefresh ||
      originalRequest._retry ||
      error.response?.status !== 401 ||
      isAuthFree(originalRequest.url)
    ) {
      return Promise.reject(error);
    }

    if (!refreshTokenStorage.get()) {
      invalidateSession("refresh-failed");
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      const pair = await ensureRefreshInFlight();
      const headers =
        originalRequest.headers instanceof AxiosHeaders
          ? originalRequest.headers
          : new AxiosHeaders(originalRequest.headers);
      headers.set("Authorization", `Bearer ${pair.access_token}`);
      originalRequest.headers = headers;
      return api.request(originalRequest);
    } catch (refreshError) {
      invalidateSession("refresh-failed");
      return Promise.reject(refreshError);
    }
  },
);

/**
 * Convenience helper for requests that must not participate in the refresh
 * dance (login/signup/refresh/logout). Returns the response body directly.
 */
export async function requestWithoutAuth<T>(
  config: AxiosRequestConfig,
): Promise<T> {
  const response = await api.request<T>({
    ...config,
    _skipAuthRefresh: true,
  });
  return response.data;
}

export { invalidateSession };
