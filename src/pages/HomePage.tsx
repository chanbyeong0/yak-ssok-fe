import { Link, Navigate } from "react-router-dom";

import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";
import { useAuthStatus } from "@/features/auth/hooks/useAuth";

import styles from "./HomePage.module.css";

export function HomePage() {
  const status = useAuthStatus();

  if (status === "authenticated") {
    return <Navigate to="/dashboard" replace />;
  }

  if (status === "idle" || status === "loading") {
    return (
      <div
        style={{
          minHeight: "100dvh",
          display: "grid",
          placeItems: "center",
        }}
      >
        <Spinner label="세션을 확인하고 있어요" />
      </div>
    );
  }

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
          <p className={styles.tagline}>
            잊지 않게,
            <br />
            말로 챙겨드릴게요.
          </p>
        </section>

        <div className={styles.actions}>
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
        </div>
      </div>
    </div>
  );
}
