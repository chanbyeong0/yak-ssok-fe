import { Navigate } from "react-router-dom";

import { SignupForm } from "@/features/auth/components/SignupForm";
import { useAuthStatus } from "@/features/auth/hooks/useAuth";

import { AuthLayout } from "./AuthLayout";

export function SignupPage() {
  const status = useAuthStatus();
  if (status === "authenticated") {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <AuthLayout
      kicker="처음 시작해요"
      heading={
        <>
          이제부터 <em>약쏙이 챙길게요.</em>
        </>
      }
      lede={
        <>
          이름과 전화번호만 있으면 시작할 수 있어요.
          <br />
          복약 일정은 다음 단계에서 함께 만들어요.
        </>
      }
    >
      <SignupForm />
    </AuthLayout>
  );
}
