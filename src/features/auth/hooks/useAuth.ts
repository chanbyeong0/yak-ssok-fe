import { useShallow } from "zustand/react/shallow";

import { useAuthStore } from "@/stores/authStore";

export function useAuth() {
  return useAuthStore(
    useShallow((state) => ({
      status: state.status,
      user: state.user,
      error: state.error,
      login: state.login,
      signup: state.signup,
      logout: state.logout,
    })),
  );
}

export function useAuthStatus() {
  return useAuthStore((state) => state.status);
}

export function useAuthUser() {
  return useAuthStore((state) => state.user);
}
