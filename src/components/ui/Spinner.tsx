import styles from "./Spinner.module.css";

interface SpinnerProps {
  label?: string;
}

export function Spinner({ label }: SpinnerProps) {
  return (
    <div className={styles.root} role="status" aria-live="polite">
      <span className={styles.ring} aria-hidden />
      {label ? <span>{label}</span> : <span className="sr-only">로딩 중</span>}
    </div>
  );
}
