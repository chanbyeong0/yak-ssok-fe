import { Navigate } from "react-router-dom";

import { LoginForm } from "@/features/auth/components/LoginForm";
import { useAuthStatus } from "@/features/auth/hooks/useAuth";

import { AuthLayout } from "./AuthLayout";

export function LoginPage() {
  const status = useAuthStatus();
  if (status === "authenticated") {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <AuthLayout
      kicker="다시 만나서 반가워요"
      heading={
        <>
          오늘의 복약을 <em>다시 시작해요.</em>
        </>
      }
      lede="전화번호로 로그인하고 오늘의 복약 알림을 확인해요."
    >
      <LoginForm />
    </AuthLayout>
  );
}
