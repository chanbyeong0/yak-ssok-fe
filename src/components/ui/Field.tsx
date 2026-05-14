import { useId, type ReactNode } from "react";

import styles from "./Field.module.css";

interface FieldProps {
  label: ReactNode;
  htmlFor?: string;
  helper?: ReactNode;
  error?: ReactNode;
  optional?: boolean;
  children: (ids: { inputId: string; describedBy: string | undefined }) => ReactNode;
}

export function Field({
  label,
  htmlFor,
  helper,
  error,
  optional = false,
  children,
}: FieldProps) {
  const autoId = useId();
  const inputId = htmlFor ?? autoId;
  const messageId = `${inputId}-message`;
  const describedBy = helper || error ? messageId : undefined;

  return (
    <div className={styles.root}>
      <div className={styles.labelRow}>
        <label className={styles.label} htmlFor={inputId}>
          {label}
        </label>
        {optional ? <span className={styles.optional}>선택</span> : null}
      </div>
      {children({ inputId, describedBy })}
      {error ? (
        <p id={messageId} className={styles.error} role="alert">
          {error}
        </p>
      ) : helper ? (
        <p id={messageId} className={styles.helper}>
          {helper}
        </p>
      ) : null}
    </div>
  );
}
