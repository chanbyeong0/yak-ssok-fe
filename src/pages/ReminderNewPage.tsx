import { Link, useNavigate } from "react-router-dom";

import { ReminderForm } from "@/features/reminders/components/ReminderForm";

import styles from "./ReminderNewPage.module.css";

export function ReminderNewPage() {
  const navigate = useNavigate();

  return (
    <div className={styles.root}>
      <header className={styles.header}>
        <p className={styles.kicker}>새 복약 시간</p>
        <h1 className={styles.heading}>
          언제 <em>약쏙이 말을 걸까요?</em>
        </h1>
        <p className={styles.lede}>
          약 이름과 시간을 알려주세요. 등록 후 대시보드에서 다시 확인할 수
          있어요.
        </p>
      </header>

      <ReminderForm
        onSuccess={() => navigate("/dashboard", { replace: true })}
        secondaryAction={
          <p className={styles.cancel}>
            나중에 등록할게요
            <Link to="/dashboard">대시보드로</Link>
          </p>
        }
      />
    </div>
  );
}
