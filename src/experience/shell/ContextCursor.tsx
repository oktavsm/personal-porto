import { useEffect, useRef, useState } from "react";
import { finePointer } from "../motion/finePointer";
import { pointerStore } from "../motion/pointer";
import { motionAllowed } from "../motion/reducedMotion";
import styles from "./ContextCursor.module.css";

export function ContextCursor() {
  const [enabled] = useState(() => finePointer() && motionAllowed());
  const rootRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!enabled) return undefined;

    const root = rootRef.current;
    const ring = ringRef.current;
    const dot = dotRef.current;
    const labelEl = labelRef.current;
    if (!root || !ring || !dot || !labelEl) return undefined;

    let rx = window.innerWidth / 2;
    let ry = window.innerHeight / 2;
    let tx = rx;
    let ty = ry;
    let inside = false;
    let rafId: number | null = null;

    const handlePointerOver = (event: PointerEvent) => {
      const target = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-cursor]") : null;
      if (target?.dataset.cursor) {
        labelEl.textContent = target.dataset.cursor;
        root.classList.add(styles.hasLabel);
      }
    };

    const handlePointerOut = (event: PointerEvent) => {
      const target = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-cursor]") : null;
      const related = event.relatedTarget instanceof Node ? event.relatedTarget : null;
      if (target && (!related || !target.contains(related))) {
        root.classList.remove(styles.hasLabel);
      }
    };

    const tick = () => {
      rafId = null;
      rx += (tx - rx) * 0.2;
      ry += (ty - ry) * 0.2;
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      dot.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
      if (inside && (Math.abs(tx - rx) > 0.2 || Math.abs(ty - ry) > 0.2)) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const unsub = pointerStore.subscribe((snap) => {
      tx = snap.x;
      ty = snap.y;
      inside = snap.inside;
      root.style.opacity = snap.inside ? "1" : "0";
      if (snap.inside && rafId == null) {
        rafId = window.requestAnimationFrame(tick);
      }
    });

    document.documentElement.classList.add("xp-cursor-none");
    document.addEventListener("pointerover", handlePointerOver);
    document.addEventListener("pointerout", handlePointerOut);

    return () => {
      document.documentElement.classList.remove("xp-cursor-none");
      unsub();
      document.removeEventListener("pointerover", handlePointerOver);
      document.removeEventListener("pointerout", handlePointerOut);
      if (rafId != null) window.cancelAnimationFrame(rafId);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div ref={rootRef} className={styles.cursor} aria-hidden="true">
      <div ref={ringRef} className={styles.ring}>
        <span ref={labelRef} />
      </div>
      <div ref={dotRef} className={styles.dot} />
    </div>
  );
}
