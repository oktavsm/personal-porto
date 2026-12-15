import { useEffect, useRef, useState } from "react";
import { useStage } from "../engine/StageContext";
import { gsap } from "../motion/gsap";
import { motionAllowed } from "../motion/reducedMotion";
import { EASE } from "../motion/tokens";
import styles from "./Loader.module.css";

const BOOT_KEY = "xp:booted";

function hasBootedBefore(): boolean {
  try {
    return window.sessionStorage.getItem(BOOT_KEY) === "1";
  } catch {
    return false;
  }
}

export function Loader() {
  const { setLoaderActive } = useStage();
  const [visible, setVisible] = useState(() => motionAllowed() && !hasBootedBefore());
  const rootRef = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLElement>(null);
  const nodeRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!visible) {
      setLoaderActive(false);
      return undefined;
    }

    setLoaderActive(true);
    try {
      window.sessionStorage.setItem(BOOT_KEY, "1");
    } catch {
      // Ignore storage error
    }

    const root = rootRef.current;
    const progress = { v: 0 };
    const tl = gsap.timeline({
      onComplete: () => {
        setVisible(false);
        setLoaderActive(false);
      },
    });

    tl.to(progress, {
      v: 100,
      duration: 1.25,
      ease: "power2.inOut",
      onUpdate: () => {
        const val = Math.round(progress.v);
        if (countRef.current) countRef.current.textContent = String(val).padStart(3, "0");
        if (barRef.current) barRef.current.style.transform = `scaleX(${progress.v / 100})`;
        if (nodeRef.current) nodeRef.current.textContent = `node ${String(Math.round(val / 10)).padStart(2, "0")} / 10`;
      },
    }).to(root, {
      yPercent: -100,
      duration: 0.75,
      ease: EASE.chapter,
    });

    return () => {
      tl.kill();
      setLoaderActive(false);
    };
  }, [visible, setLoaderActive]);

  if (!visible) return null;

  return (
    <div ref={rootRef} className={styles.loader} aria-hidden="true">
      <div className={styles.inner}>
        <div ref={countRef} className={styles.count}>
          000
        </div>
        <div className={styles.bar}>
          <i ref={barRef} />
        </div>
        <div className={styles.text}>
          <span>Bringing the core server online</span>
          <span ref={nodeRef}>node 00 / 10</span>
        </div>
      </div>
    </div>
  );
}
