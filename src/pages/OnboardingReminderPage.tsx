import { Link, useNavigate } from "react-router-dom";

import { useAuthUser } from "@/features/auth/hooks/useAuth";
import { ReminderForm } from "@/features/reminders/components/ReminderForm";

import styles from "./OnboardingReminderPage.module.css";

export function OnboardingReminderPage() {
  const navigate = useNavigate();
  const user = useAuthUser();

  return (
    <div className={styles.root}>
      <div className={styles.frame}>
        <Link to="/dashboard" className={styles.brand} aria-label="약쏙 홈">
          약쏙
          <span className={styles.brandDot} aria-hidden />
        </Link>

        <span className={styles.stepBadge}>1 / 1 · 복약 시간 등록</span>

        <header className={styles.header}>
          <h1 className={styles.heading}>
            {user?.name ? `${user.name}님,` : "이제부터,"}
            <br />
            <em>첫 복약 시간을 알려주세요.</em>
          </h1>
          <p className={styles.lede}>
            약 이름과 시간을 등록하면 약쏙이 그때 말을 걸어드려요. 언제든
            대시보드에서 다시 바꿀 수 있어요.
          </p>
        </header>

        <ReminderForm
          submitLabel="등록 완료"
          onSuccess={() => navigate("/dashboard", { replace: true })}
          secondaryAction={
            <p className={styles.skip}>
              나중에 등록할게요
              <Link to="/dashboard">건너뛰기</Link>
            </p>
          }
        />
      </div>
    </div>
  );
}
