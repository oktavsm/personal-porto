import { canScrollInside } from "./edgeHandoff";
import type { Dir, Intent } from "./types";

export type InputStageSnapshot = {
  mode: "chapters" | "document";
  phase: "idle" | "moving";
  menuOpen: boolean;
  activeScroller: HTMLElement | null;
};

type InputIntentOptions = {
  target: Window;
  getStage: () => InputStageSnapshot;
  onIntent: (intent: Intent) => void;
  now?: () => number;
};

const WHEEL_THRESHOLD = 28;
const WHEEL_QUIET_MS = 105;
const TOUCH_THRESHOLD = 44;

export function createInputIntent({
  target,
  getStage,
  onIntent,
  now = () => performance.now(),
}: InputIntentOptions) {
  let armed = true;
  let lastWheelAt = 0;
  let lastDir: Dir | 0 = 0;
  let prevAbsDelta = 0;
  let acc = 0;
  let touchStartX: number | null = null;
  let touchStartY: number | null = null;
  let touchBlocked = false;

  function normalizeDeltaY(event: WheelEvent): number {
    if (event.deltaMode === 1) return event.deltaY * 16;
    if (event.deltaMode === 2) return event.deltaY * (target.innerHeight || 800);
    return event.deltaY;
  }

  function handleWheel(event: WheelEvent) {
    const stage = getStage();
    if (stage.menuOpen || stage.mode === "document") return;

    const delta = normalizeDeltaY(event);
    const dir = Math.sign(delta) as Dir | 0;
    if (!dir) return;

    if (canScrollInside(stage.activeScroller, dir)) return;

    event.preventDefault();

    const t = now();
    const absDelta = Math.abs(delta);
    const quiet = t - lastWheelAt > WHEEL_QUIET_MS;
    const surged = absDelta >= 22 && absDelta > prevAbsDelta * 1.45 && t - lastWheelAt > 60;
    const reversed = lastDir !== 0 && dir !== lastDir;
    lastWheelAt = t;
    prevAbsDelta = absDelta;

    if (stage.phase === "moving") return;

    if (!armed) {
      if (quiet || surged || reversed) {
        armed = true;
        acc = 0;
        lastDir = dir;
      }
      return;
    }

    lastDir = dir;
    acc += delta;
    if (Math.abs(acc) >= WHEEL_THRESHOLD) {
      const moveDir: Dir = acc > 0 ? 1 : -1;
      acc = 0;
      armed = false;
      onIntent({ type: moveDir > 0 ? "next" : "prev", source: "wheel" });
    }
  }

  function handleTouchStart(event: TouchEvent) {
    const touch = event.touches[0];
    if (!touch) return;
    const node = event.target instanceof Element ? event.target : null;
    touchBlocked = Boolean(node?.closest("[data-no-swipe]"));
    touchStartX = touch.clientX;
    touchStartY = touch.clientY;
  }

  function handleTouchEnd(event: TouchEvent) {
    if (touchStartY == null || touchStartX == null) return;
    const startX = touchStartX;
    const startY = touchStartY;
    const blocked = touchBlocked;
    touchStartX = null;
    touchStartY = null;
    touchBlocked = false;

    const stage = getStage();
    if (blocked || stage.menuOpen || stage.mode === "document") return;

    const touch = event.changedTouches[0];
    if (!touch) return;

    const dy = startY - touch.clientY;
    const dx = startX - touch.clientX;

    if (Math.abs(dy) < TOUCH_THRESHOLD || Math.abs(dx) >= Math.abs(dy)) return;

    const dir: Dir = dy > 0 ? 1 : -1;
    if (canScrollInside(stage.activeScroller, dir)) return;

    onIntent({ type: dir > 0 ? "next" : "prev", source: "touch" });
  }

  function handleKeyDown(event: KeyboardEvent) {
    const stage = getStage();
    if (stage.menuOpen || stage.mode === "document") return;

    const el = event.target instanceof Element ? event.target : null;
    if (el?.closest("input, textarea, select, [contenteditable='true'], [contenteditable='']")) {
      return;
    }

    if (event.key === "ArrowDown" || event.key === "PageDown") {
      event.preventDefault();
      onIntent({ type: "next", source: "key" });
      return;
    }

    if (event.key === "ArrowUp" || event.key === "PageUp") {
      event.preventDefault();
      onIntent({ type: "prev", source: "key" });
      return;
    }

    if (event.key === " " && !el?.closest("button, a")) {
      event.preventDefault();
      onIntent({ type: event.shiftKey ? "prev" : "next", source: "key" });
      return;
    }

    if (event.key === "Home") {
      event.preventDefault();
      onIntent({ type: "first", source: "key" });
      return;
    }

    if (event.key === "End") {
      event.preventDefault();
      onIntent({ type: "last", source: "key" });
    }
  }

  target.addEventListener("wheel", handleWheel, { passive: false });
  target.addEventListener("touchstart", handleTouchStart, { passive: true });
  target.addEventListener("touchend", handleTouchEnd, { passive: true });
  target.addEventListener("keydown", handleKeyDown);

  return {
    disarm() {
      armed = false;
      acc = 0;
    },
    dispose() {
      target.removeEventListener("wheel", handleWheel);
      target.removeEventListener("touchstart", handleTouchStart);
      target.removeEventListener("touchend", handleTouchEnd);
      target.removeEventListener("keydown", handleKeyDown);
    },
  };
}
