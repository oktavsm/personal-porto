import { finePointer } from "./finePointer";
import { gsap } from "./gsap";
import { durationScale, motionAllowed } from "./reducedMotion";

export type TiltOptions = {
  flip?: boolean;
  maxTilt?: number;
  onFlipChange?: (flipped: boolean) => void;
};

export function attachTilt(el: HTMLElement, opts: TiltOptions = {}): () => void {
  const maxTilt = opts.maxTilt ?? 9;
  const allowMotion = motionAllowed();
  const isFine = finePointer();
  let flipped = false;

  gsap.set(el, { transformPerspective: 1100 });

  const onMove = (e: PointerEvent) => {
    if (!isFine || !allowMotion || e.pointerType === "touch") return;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
    const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
    gsap.to(el, {
      rotateX: -ny * maxTilt * 1.6,
      rotateY: (flipped ? 180 : 0) + nx * maxTilt * 1.8,
      duration: 0.45 * durationScale(),
      ease: "power3.out",
      overwrite: "auto",
    });
  };

  const onLeave = () => {
    if (!allowMotion) return;
    gsap.to(el, {
      rotateX: 0,
      rotateY: flipped ? 180 : 0,
      scale: 1,
      duration: 0.95 * durationScale(),
      ease: "elastic.out(1, 0.45)",
      overwrite: "auto",
    });
  };

  const onDown = () => {
    if (!allowMotion) return;
    gsap.to(el, { scale: 0.975, duration: 0.14 * durationScale(), overwrite: "auto" });
  };

  const onClick = () => {
    if (!opts.flip) {
      if (allowMotion) {
        gsap.to(el, { scale: 1, duration: 0.25 * durationScale(), ease: "back.out(2)" });
      }
      return;
    }

    flipped = !flipped;
    el.setAttribute("aria-pressed", String(flipped));
    opts.onFlipChange?.(flipped);

    gsap.to(el, {
      rotateY: flipped ? 180 : 0,
      rotateX: 0,
      scale: 1,
      duration: 0.85 * durationScale(),
      ease: "back.out(1.6)",
      overwrite: "auto",
    });
  };

  el.addEventListener("pointermove", onMove);
  el.addEventListener("pointerleave", onLeave);
  el.addEventListener("pointerdown", onDown);
  el.addEventListener("click", onClick);

  return () => {
    el.removeEventListener("pointermove", onMove);
    el.removeEventListener("pointerleave", onLeave);
    el.removeEventListener("pointerdown", onDown);
    el.removeEventListener("click", onClick);
    gsap.killTweensOf(el);
    gsap.set(el, { clearProps: "transform,rotateX,rotateY,scale" });
  };
}
