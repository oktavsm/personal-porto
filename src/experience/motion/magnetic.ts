import { finePointer } from "./finePointer";
import { gsap } from "./gsap";
import { pointerStore } from "./pointer";
import { motionAllowed } from "./reducedMotion";
import { EASE } from "./tokens";

export type MagneticOptions = {
  radius?: number;
  strength?: number;
  max?: number;
};

const clamp = (min: number, max: number, v: number) => Math.min(max, Math.max(min, v));

export function attachMagnetic(el: HTMLElement, opts: MagneticOptions = {}): () => void {
  if (!finePointer() || !motionAllowed()) {
    return () => undefined;
  }

  const radius = opts.radius ?? 70;
  const strength = opts.strength ?? 0.3;
  const max = opts.max ?? 16;

  const tx = gsap.quickTo(el, "x", { duration: 0.6, ease: EASE.magnetic });
  const ty = gsap.quickTo(el, "y", { duration: 0.6, ease: EASE.magnetic });
  let isActive = false;

  const unsub = pointerStore.subscribe((p) => {
    if (!el.isConnected) return;
    if (!p.inside) {
      if (isActive) {
        isActive = false;
        tx(0);
        ty(0);
      }
      return;
    }

    const rect = el.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) return;

    const currentX = Number(gsap.getProperty(el, "x")) || 0;
    const currentY = Number(gsap.getProperty(el, "y")) || 0;
    const cx = rect.left - currentX + rect.width / 2;
    const cy = rect.top - currentY + rect.height / 2;

    const dx = p.x - cx;
    const dy = p.y - cy;
    const ex = Math.max(0, Math.abs(dx) - rect.width / 2);
    const ey = Math.max(0, Math.abs(dy) - rect.height / 2);
    const near = Math.hypot(ex, ey) < radius;

    if (near) {
      isActive = true;
      tx(clamp(-max, max, dx * strength));
      ty(clamp(-Math.round(max * 0.75), Math.round(max * 0.75), dy * strength));
    } else if (isActive) {
      isActive = false;
      tx(0);
      ty(0);
    }
  });

  return () => {
    unsub();
    gsap.killTweensOf(el);
    gsap.set(el, { clearProps: "x,y" });
  };
}
