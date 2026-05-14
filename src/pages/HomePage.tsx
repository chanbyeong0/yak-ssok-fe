import { Link } from "react-router-dom";

import { Button } from "@/components/ui/Button";
import { useAuthStatus, useAuthUser } from "@/features/auth/hooks/useAuth";

import styles from "./HomePage.module.css";

export function HomePage() {
  const status = useAuthStatus();
  const user = useAuthUser();
  const isAuthenticated = status === "authenticated";

  return (
    <div className={styles.root}>
      <div className={styles.frame}>
        <div className={styles.statusBar}>
          <span className={styles.voiceBadge}>
            <span className={styles.pulse} aria-hidden />
            말로 챙기는 복약 알림
          </span>
        </div>

        <section className={styles.stage}>
          <div className={styles.blob} aria-hidden>
            약
          </div>
          <h1 className={styles.title}>약쏙</h1>
          {isAuthenticated && user?.name ? (
            <p className={styles.greeting}>{user.name}님, 오늘도 잘 챙겨드릴게요.</p>
          ) : (
            <p className={styles.tagline}>
              잊지 않게,
              <br />
              말로 챙겨드릴게요.
            </p>
          )}
        </section>

        <div className={styles.actions}>
          {isAuthenticated ? (
            <Link to="/dashboard" className={styles.fullButton}>
              <Button variant="coral" size="lg" fullWidth>
                내 대시보드 열기
              </Button>
            </Link>
          ) : (
            <>
              <Link to="/signup" className={styles.fullButton}>
                <Button variant="coral" size="lg" fullWidth>
                  시작하기
                </Button>
              </Link>
              <Link to="/login" className={styles.fullButton}>
                <Button
                  variant="outline"
                  size="lg"
                  fullWidth
                  className={styles.secondaryAction}
                >
                  로그인
                </Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
