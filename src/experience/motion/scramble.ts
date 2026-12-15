import { gsap } from "./gsap";
import { durationScale, motionAllowed } from "./reducedMotion";

const SCRAMBLE_CHARS = "ABCDEFGHJKLMNPRSTUVWXYZ0123456789";

export function scrambleText(el: HTMLElement | null, targetText: string, duration = 0.6) {
  if (!el) return;
  if (!motionAllowed()) {
    el.textContent = targetText;
    return;
  }

  gsap.to(el, {
    duration: duration * durationScale(),
    scrambleText: {
      text: targetText,
      chars: SCRAMBLE_CHARS,
      revealDelay: 0.1,
      speed: 0.45,
    },
    ease: "none",
    overwrite: true,
  });
}
