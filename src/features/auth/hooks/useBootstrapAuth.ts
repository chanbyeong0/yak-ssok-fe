import { useEffect } from "react";

import { useAuthStore } from "@/stores/authStore";

/**
 * Mount-once hook used at the App root to attempt session restoration via
 * the stored refresh token. Subsequent calls in re-mounted children are
 * no-ops (the store guards on `status === "idle"`).
 */
export function useBootstrapAuth(): void {
  const bootstrap = useAuthStore((state) => state.bootstrap);

  useEffect(() => {
    void bootstrap();
  }, [bootstrap]);
}
