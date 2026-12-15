import { useEffect, useState } from "react";
import { useStage } from "../engine/StageContext";
import styles from "./Hint.module.css";

export function Hint() {
  const { hasStage, index, step, mode } = useStage();
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (index > 0 || step > 0) {
      setDismissed(true);
    }
  }, [index, step]);

  if (!hasStage || mode === "document") return null;

  return (
    <div className={[styles.hint, dismissed ? styles.hidden : ""].filter(Boolean).join(" ")} aria-hidden="true">
      <span className={styles.wheel} />
      <span>Scroll, swipe or use the arrow keys</span>
    </div>
  );
}
