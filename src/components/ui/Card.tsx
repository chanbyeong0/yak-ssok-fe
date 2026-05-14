import type { HTMLAttributes } from "react";

import styles from "./Card.module.css";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  flush?: boolean;
  glass?: boolean;
}

function cx(...classes: Array<string | false | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export function Card({
  flush = false,
  glass = false,
  className,
  ...rest
}: CardProps) {
  return (
    <div
      className={cx(
        styles.root,
        flush && styles.flush,
        glass && styles.glass,
        className,
      )}
      {...rest}
    />
  );
}
