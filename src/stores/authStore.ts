import { create } from "zustand";

import * as authApi from "@/features/auth/api/auth";
import type {
  AuthStatus,
  LoginPayload,
  SignupPayload,
  User,
} from "@/features/auth/types";
import {
  invalidateSession,
  onSessionInvalidated,
} from "@/lib/api/axios";
import {
  accessTokenStorage,
  refreshTokenStorage,
} from "@/lib/api/tokenStorage";

interface AuthState {
  status: AuthStatus;
  user: User | null;
  error: string | null;
  bootstrap: () => Promise<void>;
  login: (payload: LoginPayload) => Promise<void>;
  signup: (payload: SignupPayload) => Promise<void>;
  logout: () => Promise<void>;
  reset: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  status: "idle",
  user: null,
  error: null,

  async bootstrap() {
    if (get().status !== "idle") return;

    const refreshToken = refreshTokenStorage.get();
    if (!refreshToken) {
      set({ status: "guest", user: null });
      return;
    }

    set({ status: "loading", error: null });
    try {
      const pair = await authApi.refreshTokens(refreshToken);
      accessTokenStorage.set(pair.access_token);
      refreshTokenStorage.set(pair.refresh_token);

      const user = await authApi.me();
      set({ status: "authenticated", user, error: null });
    } catch (error) {
      accessTokenStorage.set(null);
      refreshTokenStorage.clear();
      set({ status: "guest", user: null, error: null });
      void error;
    }
  },

  async login(payload) {
    set({ status: "loading", error: null });
    try {
      const pair = await authApi.login(payload);
      accessTokenStorage.set(pair.access_token);
      refreshTokenStorage.set(pair.refresh_token);
      const user = await authApi.me();
      set({ status: "authenticated", user, error: null });
    } catch (error) {
      set({ status: "guest", user: null, error: extractErrorMessage(error) });
      throw error;
    }
  },

  async signup(payload) {
    set({ error: null });
    try {
      await authApi.signup(payload);
      await get().login({
        phone_number: payload.phone_number,
        password: payload.password,
      });
    } catch (error) {
      set({ error: extractErrorMessage(error) });
      throw error;
    }
  },

  async logout() {
    const refreshToken = refreshTokenStorage.get();
    if (refreshToken) {
      try {
        await authApi.logout(refreshToken);
      } catch {
        // Even if the server call fails we still want to nuke local state.
      }
    }
    invalidateSession("logout");
  },

  reset() {
    set({ status: "guest", user: null, error: null });
  },
}));

// Make sure the store mirrors any forced logout coming from the axios layer.
onSessionInvalidated(() => {
  useAuthStore.setState({ status: "guest", user: null });
});

function extractErrorMessage(error: unknown): string {
  if (typeof error === "object" && error !== null) {
    const maybeAxios = error as {
      response?: { data?: { detail?: unknown } };
      message?: string;
    };
    const detail = maybeAxios.response?.data?.detail;
    if (typeof detail === "string" && detail.length > 0) return detail;
    if (typeof maybeAxios.message === "string") return maybeAxios.message;
  }
  return "알 수 없는 오류가 발생했어요";
}
