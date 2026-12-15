import { useEffect, useRef, useState, type ReactNode } from "react";
import { attachTilt } from "../motion/tilt";
import styles from "./TiltCard.module.css";

type TiltCardProps = {
  flip?: boolean;
  front?: ReactNode;
  back?: ReactNode;
  children?: ReactNode;
  ariaLabel?: string;
  className?: string;
  maxTilt?: number;
};

export function TiltCard({
  flip = false,
  front,
  back,
  children,
  ariaLabel,
  className,
  maxTilt = 9,
}: TiltCardProps) {
  const cardRef = useRef<HTMLElement>(null);
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return undefined;
    return attachTilt(el, {
      flip,
      maxTilt,
      onFlipChange: setFlipped,
    });
  }, [flip, maxTilt]);

  if (flip) {
    return (
      <div className={[styles.wrap, className].filter(Boolean).join(" ")}>
        <button
          ref={cardRef as never}
          type="button"
          className={styles.card}
          aria-pressed={flipped}
          aria-label={ariaLabel}
          data-cursor="Flip"
        >
          <span className={styles.face}>{front}</span>
          <span className={[styles.face, styles.back].join(" ")}>{back}</span>
        </button>
      </div>
    );
  }

  return (
    <div className={styles.wrap}>
      <div ref={cardRef as never} className={[styles.flatCard, className].filter(Boolean).join(" ")}>
        {children ?? front}
      </div>
    </div>
  );
}
