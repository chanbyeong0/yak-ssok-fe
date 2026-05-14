import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { useAuthStore } from "@/stores/authStore";
import { formatKoreanPhone } from "@/lib/format/phone";

import styles from "./AuthForm.module.css";

interface LocationState {
  from?: { pathname?: string };
}

export function LoginForm() {
  const login = useAuthStore((state) => state.login);
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo =
    (location.state as LocationState | null)?.from?.pathname ?? "/dashboard";

  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerError(null);
    setSubmitting(true);
    try {
      await login({ phone_number: phone, password });
      navigate(redirectTo, { replace: true });
    } catch (error) {
      const message =
        (error as { response?: { data?: { detail?: string } } })?.response?.data
          ?.detail ?? "전화번호 또는 비밀번호가 올바르지 않아요";
      setServerError(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.fields}>
        <Field label="전화번호" helper="가입 시 사용한 번호를 입력해주세요">
          {({ inputId, describedBy }) => (
            <Input
              id={inputId}
              aria-describedby={describedBy}
              type="tel"
              autoComplete="tel"
              inputMode="tel"
              placeholder="010-1234-5678"
              value={phone}
              onChange={(e) => setPhone(formatKoreanPhone(e.target.value))}
              required
            />
          )}
        </Field>
        <Field label="비밀번호">
          {({ inputId }) => (
            <Input
              id={inputId}
              type="password"
              autoComplete="current-password"
              placeholder="********"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={1}
            />
          )}
        </Field>
      </div>

      {serverError ? <p className={styles.serverError}>{serverError}</p> : null}

      <Button
        type="submit"
        variant="coral"
        size="lg"
        fullWidth
        isLoading={submitting}
      >
        로그인
      </Button>

      <p className={styles.footnote}>
        아직 계정이 없으신가요? <Link to="/signup">회원가입</Link>
      </p>
    </form>
  );
}
