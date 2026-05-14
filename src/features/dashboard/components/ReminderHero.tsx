import { useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/Button";

import styles from "./ReminderHero.module.css";

interface ReminderHeroProps {
  userName: string;
}

export function ReminderHero({ userName }: ReminderHeroProps) {
  const navigate = useNavigate();

  return (
    <section className={styles.root}>
      <span className={styles.voiceBadge}>
        <span className={styles.pulse} aria-hidden />
        약쏙이 기다리고 있어요
      </span>
      <p className={styles.kicker}>Today · 복약 알림</p>
      <h2 className={styles.title}>
        {userName}님, 오늘도 <em>잘 챙겨드릴게요.</em>
      </h2>
      <p className={styles.subtitle}>
        복약 시간이 되면 부드럽게 말을 걸어요. 복용 여부도 대화로
        편하게 남길 수 있어요.
      </p>
      <div className={styles.actions}>
        <Button variant="coral" size="md" className={styles.actionButton}>
          약쏙에게 말하기
        </Button>
        <Button
          variant="outline"
          size="md"
          className={`${styles.actionButton} ${styles.secondaryAction}`}
          onClick={() => navigate("/dashboard/reminders/new")}
        >
          복약 시간 등록하기
        </Button>
      </div>
    </section>
  );
}
