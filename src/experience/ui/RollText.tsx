import { useRef } from "react";
import { gsap } from "../motion/gsap";
import { durationScale, motionAllowed } from "../motion/reducedMotion";
import { EASE } from "../motion/tokens";
import styles from "./RollText.module.css";

type RollTextProps = {
  text: string;
  active?: boolean;
  className?: string;
};

export function RollText({ text, active, className }: RollTextProps) {
  const rootRef = useRef<HTMLSpanElement>(null);
  const chars = Array.from(text);

  function animate(up: boolean) {
    const root = rootRef.current;
    if (!root || !motionAllowed()) return;
    const nodes = root.querySelectorAll<HTMLElement>(`.${styles.char}`);
    gsap.to(nodes, {
      yPercent: up ? -100 : 0,
      duration: 0.48 * durationScale(),
      ease: EASE.in,
      stagger: 0.016,
      overwrite: true,
    });
  }

  return (
    <span
      ref={rootRef}
      className={[styles.roll, className].filter(Boolean).join(" ")}
      aria-label={text}
      onPointerEnter={() => animate(true)}
      onPointerLeave={() => {
        if (!active) animate(false);
      }}
    >
      <span className={styles.row} aria-hidden="true">
        {chars.map((ch, idx) => (
          <span key={`a-${idx}`} className={styles.char}>
            {ch === " " ? "\u00a0" : ch}
          </span>
        ))}
      </span>
      <span className={[styles.row, styles.rowAlt].join(" ")} aria-hidden="true">
        {chars.map((ch, idx) => (
          <span key={`b-${idx}`} className={styles.char}>
            {ch === " " ? "\u00a0" : ch}
          </span>
        ))}
      </span>
    </span>
  );
}
