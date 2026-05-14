const REFRESH_TOKEN_KEY = "yakssok.refreshToken";

function safeLocalStorage(): Storage | null {
  try {
    if (typeof window === "undefined") return null;
    return window.localStorage;
  } catch {
    return null;
  }
}

export const refreshTokenStorage = {
  get(): string | null {
    return safeLocalStorage()?.getItem(REFRESH_TOKEN_KEY) ?? null;
  },
  set(token: string): void {
    safeLocalStorage()?.setItem(REFRESH_TOKEN_KEY, token);
  },
  clear(): void {
    safeLocalStorage()?.removeItem(REFRESH_TOKEN_KEY);
  },
};

/**
 * In-memory access token. We intentionally keep it out of localStorage so it
 * is not directly readable by injected scripts; it lives in the JS heap and
 * the zustand auth store mirrors it for React.
 */
let accessToken: string | null = null;

export const accessTokenStorage = {
  get(): string | null {
    return accessToken;
  },
  set(token: string | null): void {
    accessToken = token;
  },
};
