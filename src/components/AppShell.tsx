import { Link, Outlet, useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/Button";
import { useAuth } from "@/features/auth/hooks/useAuth";

import styles from "./AppShell.module.css";

export function AppShell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/", { replace: true });
  }

  return (
    <div className={styles.root}>
      <header className={styles.header}>
        <Link to="/dashboard" className={styles.brand} aria-label="약쏙 홈">
          약쏙
          <span className={styles.brandDot} aria-hidden />
        </Link>
        <div className={styles.user}>
          {user ? <span className={styles.userName}>{user.name}</span> : null}
          <Button variant="ghost" size="sm" onClick={handleLogout}>
            로그아웃
          </Button>
        </div>
      </header>
      <main className={styles.main}>
        <Outlet />
      </main>
    </div>
  );
}
