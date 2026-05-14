export interface User {
  id: string;
  phone_number: string;
  name: string;
  is_active: boolean;
  created_at: string;
}

export interface SignupPayload {
  phone_number: string;
  password: string;
  name: string;
}

export interface LoginPayload {
  phone_number: string;
  password: string;
}

export interface TokenPair {
  access_token: string;
  refresh_token: string;
  token_type?: string;
}

export type AuthStatus = "idle" | "loading" | "authenticated" | "guest";
