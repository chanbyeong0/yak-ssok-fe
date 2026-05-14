import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { Spinner } from "@/components/ui/Spinner";
import {
  deleteReminder,
  listReminders,
} from "@/features/reminders/api/reminders";
import type { Reminder } from "@/features/reminders/types";

import styles from "./ReminderList.module.css";

const DAY_LABELS = ["일", "월", "화", "수", "목", "금", "토"];

function formatDays(days: number[]): string {
  if (days.length === 0 || days.length === 7) return "매일";
  return days.map((d) => DAY_LABELS[d]).join(" · ");
}

export function ReminderList() {
  const [reminders, setReminders] = useState<Reminder[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const data = await listReminders();
      setReminders(data);
      setError(null);
    } catch (err) {
      const message =
        (err as { response?: { data?: { detail?: string } } })?.response?.data
          ?.detail ?? "복약 시간 목록을 불러오지 못했어요";
      setError(message);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleDelete(reminderId: string) {
    const confirmed = window.confirm("이 복약 시간을 삭제할까요?");
    if (!confirmed) return;
    try {
      await deleteReminder(reminderId);
      setReminders((prev) =>
        prev ? prev.filter((r) => r.id !== reminderId) : prev,
      );
    } catch (err) {
      const message =
        (err as { response?: { data?: { detail?: string } } })?.response?.data
          ?.detail ?? "삭제하지 못했어요";
      setError(message);
    }
  }

  if (error) {
    return <p className={styles.error}>{error}</p>;
  }

  if (reminders === null) {
    return <Spinner label="복약 시간을 불러오는 중이에요" />;
  }

  if (reminders.length === 0) {
    return (
      <p className={styles.empty}>
        아직 등록된 복약 시간이 없어요. 약쏙과 함께 천천히 만들어볼 수 있어요.
      </p>
    );
  }

  return (
    <div className={styles.root}>
      {reminders.map((reminder) => (
        <article key={reminder.id} className={styles.card}>
          <div className={styles.header}>
            <span className={styles.name}>
              {reminder.medications.map((m) => m.name).join(" · ")}
            </span>
            <div className={styles.actions}>
              <Link
                to={`/dashboard/reminders/${reminder.id}/edit`}
                className={styles.editLink}
              >
                수정
              </Link>
              <button
                type="button"
                className={styles.deleteButton}
                onClick={() => handleDelete(reminder.id)}
              >
                삭제
              </button>
            </div>
          </div>
          <ul className={styles.medicationList}>
            {reminder.medications.map((med) => (
              <li key={med.name} className={styles.medicationItem}>
                <span className={styles.medicationName}>{med.name}</span>
                <span className={styles.medicationDosage}>{med.dosage}</span>
              </li>
            ))}
          </ul>
          <div className={styles.timesRow}>
            {reminder.times.map((time) => (
              <span key={time} className={styles.timeChip}>
                {time}
              </span>
            ))}
          </div>
          <p className={styles.daysRow}>{formatDays(reminder.days_of_week)}</p>
          {reminder.memo ? (
            <p className={styles.memo}>{reminder.memo}</p>
          ) : null}
        </article>
      ))}
    </div>
  );
}
