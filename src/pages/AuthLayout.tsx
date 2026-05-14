import type { ReactNode } from "react";
import { Link } from "react-router-dom";

import styles from "./AuthLayout.module.css";

interface AuthLayoutProps {
  kicker: string;
  heading: ReactNode;
  lede?: ReactNode;
  children: ReactNode;
}

export function AuthLayout({ kicker, heading, lede, children }: AuthLayoutProps) {
  return (
    <div className={styles.root}>
      <div className={styles.frame}>
        <Link to="/" className={styles.brand} aria-label="약쏙 홈">
          약쏙
          <span className={styles.brandDot} aria-hidden />
        </Link>

        <header className={styles.header}>
          <p className={styles.kicker}>{kicker}</p>
          <h1 className={styles.heading}>{heading}</h1>
          {lede ? <p className={styles.lede}>{lede}</p> : null}
        </header>

        <div className={styles.body}>{children}</div>
      </div>
    </div>
  );
}
