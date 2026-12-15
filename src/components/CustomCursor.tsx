import { useEffect, useRef } from "react";

export function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = cursorRef.current;
    if (!el) return;

    let rafId = 0;
    let x = -100;
    let y = -100;

    const flush = () => {
      rafId = 0;
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    };

    const move = (event: PointerEvent) => {
      x = event.clientX;
      y = event.clientY;
      if (!rafId) {
        rafId = window.requestAnimationFrame(flush);
      }
    };

    const over = (event: PointerEvent) => {
      const target = event.target as Element | null;
      const isInteractive = Boolean(target?.closest("a, button, .btn, .card, .track-button"));
      el.classList.toggle("custom-cursor-active", isInteractive);
    };

    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerover", over, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerover", over);
    };
  }, []);

  return (
    <div
      ref={cursorRef}
      className="custom-cursor"
      style={{ transform: "translate3d(-100px, -100px, 0)" }}
      aria-hidden="true"
    />
  );
}
