import type { CSSProperties, ReactNode } from "react";
import styles from "./SpotlightCard.module.css";

type SpotlightCardProps = {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  id?: string;
};

export function SpotlightCard({ children, className, style, id }: SpotlightCardProps) {
  return (
    <div id={id} className={[styles.card, className].filter(Boolean).join(" ")} style={style}>
      <div className={styles.inner}>{children}</div>
    </div>
  );
}
