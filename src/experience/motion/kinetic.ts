import { finePointer } from "./finePointer";
import { pointerStore } from "./pointer";
import { motionAllowed } from "./reducedMotion";

type CharMetrics = {
  el: HTMLElement;
  cx: number;
  cy: number;
  h: number;
  w: number;
};

export function attachKinetic(root: HTMLElement): () => void {
  if (!finePointer() || !motionAllowed()) {
    return () => undefined;
  }

  let chars: CharMetrics[] = [];
  let rafId: number | null = null;
  let dirtyMeasure = true;
  let pointerX = -9999;
  let pointerY = -9999;
  let pointerInside = false;

  const measure = () => {
    dirtyMeasure = false;
    const nodes = Array.from(root.querySelectorAll<HTMLElement>("[data-k-char]"));
    chars = nodes.map((el) => {
      if (!el.dataset.lockedW) {
        const prev = el.style.width;
        el.style.width = "";
        const rect = el.getBoundingClientRect();
        if (rect.width > 0) {
          el.style.width = `${rect.width}px`;
          el.dataset.lockedW = "1";
        } else {
          el.style.width = prev;
        }
      }
      const rect = el.getBoundingClientRect();
      return {
        el,
        cx: rect.left + rect.width / 2,
        cy: rect.top + rect.height / 2,
        h: rect.height || 40,
        w: 0,
      };
    });
  };

  if (typeof document !== "undefined" && document.fonts?.ready) {
    void document.fonts.ready.then(() => {
      dirtyMeasure = true;
    });
  }

  const tick = () => {
    rafId = null;
    if (!root.isConnected) return;
    if (dirtyMeasure) measure();

    let stillAnimating = false;

    for (const k of chars) {
      let target = 0;
      if (pointerInside) {
        const d = Math.hypot(pointerX - k.cx, pointerY - k.cy);
        const reach = Math.max(120, k.h * 1.6);
        const raw = d < reach ? 1 - d / reach : 0;
        target = raw * raw * (3 - 2 * raw);
      }

      k.w += (target - k.w) * 0.16;

      if (Math.abs(k.w) < 0.002 && target === 0) {
        if (k.el.dataset.activeW) {
          delete k.el.dataset.activeW;
          k.el.style.removeProperty("--wght");
          k.el.style.transform = "";
        }
        continue;
      }

      stillAnimating = true;
      k.el.dataset.activeW = "1";
      k.el.style.setProperty("--wght", (600 + 200 * k.w).toFixed(0));
      k.el.style.transform = `translateY(${(-k.w * 0.08).toFixed(3)}em)`;
    }

    if (stillAnimating || pointerInside) {
      rafId = window.requestAnimationFrame(tick);
    }
  };

  const schedule = () => {
    if (rafId == null) {
      rafId = window.requestAnimationFrame(tick);
    }
  };

  const invalidate = () => {
    dirtyMeasure = true;
  };

  const unsub = pointerStore.subscribe((snap) => {
    pointerX = snap.x;
    pointerY = snap.y;
    pointerInside = snap.inside;
    if (snap.inside || chars.some((c) => c.w > 0.002)) {
      schedule();
    }
  });

  window.addEventListener("resize", invalidate);
  window.addEventListener("scroll", invalidate, { passive: true });

  return () => {
    unsub();
    window.removeEventListener("resize", invalidate);
    window.removeEventListener("scroll", invalidate);
    if (rafId != null) window.cancelAnimationFrame(rafId);
    for (const k of chars) {
      k.el.style.removeProperty("--wght");
      k.el.style.transform = "";
    }
  };
}
