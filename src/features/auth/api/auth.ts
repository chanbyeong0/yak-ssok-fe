import { api, requestWithoutAuth } from "@/lib/api/axios";
import type {
  LoginPayload,
  SignupPayload,
  TokenPair,
  User,
} from "@/features/auth/types";

export function signup(payload: SignupPayload): Promise<User> {
  return requestWithoutAuth<User>({
    method: "POST",
    url: "/auth/signup",
    data: payload,
  });
}

export function login(payload: LoginPayload): Promise<TokenPair> {
  return requestWithoutAuth<TokenPair>({
    method: "POST",
    url: "/auth/login",
    data: payload,
  });
}

export function refreshTokens(refreshToken: string): Promise<TokenPair> {
  return requestWithoutAuth<TokenPair>({
    method: "POST",
    url: "/auth/refresh",
    data: { refresh_token: refreshToken },
  });
}

export async function logout(refreshToken: string): Promise<void> {
  await requestWithoutAuth<void>({
    method: "POST",
    url: "/auth/logout",
    data: { refresh_token: refreshToken },
  });
}

export async function me(): Promise<User> {
  const response = await api.get<User>("/auth/me");
  return response.data;
}
