import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { Spinner } from "@/components/ui/Spinner";
import { getReminder } from "@/features/reminders/api/reminders";
import { ReminderForm } from "@/features/reminders/components/ReminderForm";
import type { Reminder } from "@/features/reminders/types";

import styles from "./ReminderNewPage.module.css";

export function ReminderEditPage() {
  const { reminderId } = useParams<{ reminderId: string }>();
  const navigate = useNavigate();
  const [reminder, setReminder] = useState<Reminder | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!reminderId) {
      setError("잘못된 접근이에요");
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const data = await getReminder(reminderId);
        if (!cancelled) {
          setReminder(data);
          setError(null);
        }
      } catch (err) {
        if (cancelled) return;
        const message =
          (err as { response?: { data?: { detail?: string } } })?.response?.data
            ?.detail ?? "복약 시간을 불러오지 못했어요";
        setError(message);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [reminderId]);

  if (error) {
    return (
      <div className={styles.root}>
        <header className={styles.header}>
          <p className={styles.kicker}>복약 시간 수정</p>
          <h1 className={styles.heading}>
            <em>불러올 수 없어요.</em>
          </h1>
          <p className={styles.lede}>{error}</p>
        </header>
        <p className={styles.cancel}>
          <Link to="/dashboard">대시보드로 돌아가기</Link>
        </p>
      </div>
    );
  }

  if (!reminder || !reminderId) {
    return (
      <div className={styles.root}>
        <Spinner label="복약 시간을 불러오는 중이에요" />
      </div>
    );
  }

  return (
    <div className={styles.root}>
      <header className={styles.header}>
        <p className={styles.kicker}>복약 시간 수정</p>
        <h1 className={styles.heading}>
          내용을 <em>다시 알려주세요.</em>
        </h1>
        <p className={styles.lede}>
          약 이름, 시간, 요일을 자유롭게 바꿀 수 있어요. 변경사항은 바로
          저장돼요.
        </p>
      </header>

      <ReminderForm
        reminderId={reminderId}
        defaultMedications={reminder.medications.map((m) => ({
          name: m.name,
          dosage: m.dosage,
        }))}
        defaultTimes={reminder.times.length > 0 ? reminder.times : ["09:00"]}
        defaultDaysOfWeek={reminder.days_of_week}
        defaultMemo={reminder.memo ?? ""}
        onSuccess={() => navigate("/dashboard", { replace: true })}
        secondaryAction={
          <p className={styles.cancel}>
            변경하지 않을게요
            <Link to="/dashboard">대시보드로</Link>
          </p>
        }
      />
    </div>
  );
}
