import { gsap } from "../../motion/gsap";
import { EASE } from "../../motion/tokens";
import type { Dir } from "../types";

export function animateOutgoingContent(from: HTMLElement, dir: Dir, tl: gsap.core.Timeline, D: number) {
  const outTargets = Array.from(from.querySelectorAll<HTMLElement>("[data-in], .kinetic .c"));
  if (outTargets.length === 0) return;

  tl.to(
    outTargets,
    {
      y: -28 * dir,
      opacity: 0,
      duration: 0.42 * D,
      ease: EASE.out,
      stagger: 0.004,
    },
    0,
  );

  tl.add(() => {
    gsap.set(outTargets, { clearProps: "y,opacity" });
  }, 1.05 * D);
}

export function enterDefault(to: HTMLElement, dir: Dir, tl: gsap.core.Timeline, at: number, D: number) {
  const kineticEls = Array.from(to.querySelectorAll<HTMLElement>(".kinetic")).filter(
    (el) => !el.closest(".beat") && !el.closest("[data-pane]"),
  );

  for (const el of kineticEls) {
    const chars = Array.from(el.querySelectorAll<HTMLElement>(".c"));
    if (chars.length === 0) continue;
    tl.fromTo(
      chars,
      { yPercent: dir > 0 ? 100 : -100, rotate: dir > 0 ? 10 : -10, opacity: 0 },
      { yPercent: 0, rotate: 0, opacity: 1, duration: 0.85 * D, ease: EASE.letters, stagger: 0.014 },
      at,
    );
  }

  const inEls = Array.from(to.querySelectorAll<HTMLElement>("[data-in]")).filter(
    (el) => !el.closest(".beat") && !el.closest("[data-pane]"),
  );
  if (inEls.length > 0) {
    tl.fromTo(
      inEls,
      { y: 36 * dir, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.85 * D, ease: EASE.in, stagger: 0.055 },
      at + 0.14 * D,
    );
  }
}
