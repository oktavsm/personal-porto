import Lenis from "lenis";
import { useEffect, useRef, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { useStage } from "../engine/StageContext";
import { finePointer } from "../motion/finePointer";
import { Flip, gsap } from "../motion/gsap";
import { durationScale, motionAllowed } from "../motion/reducedMotion";
import { EASE } from "../motion/tokens";

type FlipStateSnapshot = ReturnType<typeof Flip.getState>;

let pendingFlip: { id: string; state: FlipStateSnapshot; expiresAt: number } | null = null;

export function captureFlipSource(id: string, element: HTMLElement | null) {
  if (!element || !motionAllowed()) return;
  try {
    pendingFlip = {
      id,
      state: Flip.getState(element),
      expiresAt: performance.now() + 2000,
    };
  } catch {
    pendingFlip = null;
  }
}

export function consumeFlipTarget(id: string, target: HTMLElement | null): boolean {
  if (!pendingFlip || !target || pendingFlip.id !== id || performance.now() > pendingFlip.expiresAt) {
    return false;
  }
  const saved = pendingFlip.state;
  pendingFlip = null;
  try {
    Flip.from(saved, {
      targets: target,
      duration: 0.78 * durationScale(),
      ease: EASE.chapter,
      absolute: true,
    });
    return true;
  } catch {
    return false;
  }
}

export function RouteTransition({ children }: { children: ReactNode }) {
  const { pathname, hash } = useLocation();
  const { hasStage } = useStage();
  const layerARef = useRef<HTMLDivElement>(null);
  const layerBRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const prevPathRef = useRef(pathname);

  // Smooth native scroll with Lenis on non-stage pages
  useEffect(() => {
    if (hasStage || !motionAllowed() || !finePointer()) return undefined;
    const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    let rafId = 0;

    const raf = (time: number) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    return () => {
      window.cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, [hasStage, pathname]);

  // Curtain transition on pathname change
  useEffect(() => {
    if (prevPathRef.current === pathname) return;
    prevPathRef.current = pathname;

    if (!hash) {
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    } else {
      window.setTimeout(() => {
        document.querySelector(hash)?.scrollIntoView({ behavior: motionAllowed() ? "smooth" : "auto" });
      }, 120);
    }

    const a = layerARef.current;
    const b = layerBRef.current;
    const content = contentRef.current;

    if (!motionAllowed()) {
      if (content) {
        gsap.fromTo(content, { opacity: 0.5 }, { opacity: 1, duration: 0.15 });
      }
      return;
    }

    if (!a || !b) return;
    const D = durationScale();
    gsap
      .timeline()
      .set([a, b], { yPercent: 102, display: "block" })
      .to([a, b], { yPercent: 0, duration: 0.36 * D, ease: EASE.chapter, stagger: 0.06 * D })
      .to([a, b], { yPercent: -102, duration: 0.42 * D, ease: EASE.chapter, stagger: 0.06 * D })
      .set([a, b], { display: "none" });
  }, [pathname, hash]);

  return (
    <>
      <div
        ref={layerARef}
        aria-hidden="true"
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 65,
          background: "var(--c-ink-850)",
          display: "none",
          pointerEvents: "none",
        }}
      />
      <div
        ref={layerBRef}
        aria-hidden="true"
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 66,
          background: "var(--c-ink-950)",
          display: "none",
          pointerEvents: "none",
        }}
      />
      <div ref={contentRef}>{children}</div>
    </>
  );
}
