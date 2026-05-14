import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { formatKoreanPhone } from "@/lib/format/phone";
import { useAuthStore } from "@/stores/authStore";

import styles from "./AuthForm.module.css";

export function SignupForm() {
  const signup = useAuthStore((state) => state.signup);
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const passwordTooShort = password.length > 0 && password.length < 8;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerError(null);
    if (passwordTooShort) return;

    setSubmitting(true);
    try {
      await signup({ name, phone_number: phone, password });
      navigate("/onboarding/reminder", { replace: true });
    } catch (error) {
      const message =
        (error as { response?: { data?: { detail?: string } } })?.response?.data
          ?.detail ?? "회원가입 중 문제가 발생했어요";
      setServerError(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.fields}>
        <Field label="이름" helper="실명 또는 호칭을 입력해주세요">
          {({ inputId, describedBy }) => (
            <Input
              id={inputId}
              aria-describedby={describedBy}
              autoComplete="name"
              placeholder="홍길동"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              maxLength={50}
            />
          )}
        </Field>
        <Field label="전화번호" helper="복약 알림을 받을 번호입니다">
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
        <Field
          label="비밀번호"
          helper="8자 이상으로 만들어주세요"
          error={passwordTooShort ? "비밀번호는 8자 이상이어야 해요" : undefined}
        >
          {({ inputId, describedBy }) => (
            <Input
              id={inputId}
              aria-describedby={describedBy}
              type="password"
              autoComplete="new-password"
              placeholder="********"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={8}
              invalid={passwordTooShort}
            />
          )}
        </Field>
      </div>

      {serverError ? <p className={styles.serverError}>{serverError}</p> : null}

      <Button
        type="submit"
        variant="primary"
        size="lg"
        fullWidth
        isLoading={submitting}
        disabled={passwordTooShort}
      >
        계정 만들기
      </Button>

      <p className={styles.footnote}>
        이미 계정이 있으신가요? <Link to="/login">로그인</Link>
      </p>
    </form>
  );
}
