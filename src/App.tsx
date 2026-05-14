import { RouterProvider } from "react-router-dom";

import { useBootstrapAuth } from "@/features/auth/hooks/useBootstrapAuth";
import { router } from "@/router";

export function App() {
  useBootstrapAuth();
  return <RouterProvider router={router} />;
}
