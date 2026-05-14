import { Card } from "@/components/ui/Card";
import type { User } from "@/features/auth/types";

import styles from "./ProfileCard.module.css";

interface ProfileCardProps {
  user: User;
}

export function ProfileCard({ user }: ProfileCardProps) {
  const createdAt = new Date(user.created_at);
  const createdLabel = Number.isNaN(createdAt.getTime())
    ? "—"
    : createdAt.toLocaleDateString("ko-KR", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });

  return (
    <Card className={styles.root}>
      <div>
        <p className={styles.label}>이름</p>
        <p className={styles.value}>{user.name}</p>
      </div>
      <hr className={styles.divider} />
      <div>
        <p className={styles.label}>전화번호</p>
        <p className={styles.muted}>{user.phone_number}</p>
      </div>
      <hr className={styles.divider} />
      <div>
        <p className={styles.label}>가입일</p>
        <p className={styles.muted}>{createdLabel}</p>
      </div>
    </Card>
  );
}
