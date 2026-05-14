import { Spinner } from "@/components/ui/Spinner";
import { ProfileCard } from "@/features/dashboard/components/ProfileCard";
import { ReminderHero } from "@/features/dashboard/components/ReminderHero";
import { ReminderList } from "@/features/reminders/components/ReminderList";
import { useAuthUser } from "@/features/auth/hooks/useAuth";

import styles from "./DashboardPage.module.css";

export function DashboardPage() {
  const user = useAuthUser();

  if (!user) {
    return <Spinner label="사용자 정보를 불러오는 중이에요" />;
  }

  return (
    <div className={styles.root}>
      <div className={styles.hero}>
        <ReminderHero userName={user.name} />
      </div>
      <section>
        <h3 className={styles.sectionTitle}>복약 시간</h3>
        <ReminderList />
      </section>
      <section>
        <h3 className={styles.sectionTitle}>내 정보</h3>
        <ProfileCard user={user} />
      </section>
    </div>
  );
}
