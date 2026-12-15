export type PointerSnapshot = {
  x: number;
  y: number;
  nx: number;
  ny: number;
  vx: number;
  vy: number;
  speed: number;
  inside: boolean;
  type: string;
};

type PointerSubscriber = (snapshot: PointerSnapshot) => void;

const VELOCITY_DECAY = 0.82;
const VELOCITY_SMOOTHING = 0.35;
const STOP_EPSILON = 0.05;

export function createPointerStore(win: Window | undefined = typeof window !== "undefined" ? window : undefined) {
  const subscribers = new Set<PointerSubscriber>();
  let rafId: number | null = null;
  let attached = false;
  let lastMoveTime = 0;

  const state: PointerSnapshot = {
    x: win ? win.innerWidth / 2 : 0,
    y: win ? win.innerHeight / 2 : 0,
    nx: 0,
    ny: 0,
    vx: 0,
    vy: 0,
    speed: 0,
    inside: false,
    type: "mouse",
  };

  let rawVx = 0;
  let rawVy = 0;

  function notify() {
    for (const cb of subscribers) {
      cb(state);
    }
  }

  function step() {
    rafId = null;
    if (subscribers.size === 0) return;

    state.vx = state.vx + (rawVx - state.vx) * VELOCITY_SMOOTHING;
    state.vy = state.vy + (rawVy - state.vy) * VELOCITY_SMOOTHING;
    rawVx *= VELOCITY_DECAY;
    rawVy *= VELOCITY_DECAY;
    state.speed = Math.hypot(state.vx, state.vy);

    notify();

    const moving = Math.abs(state.vx) > STOP_EPSILON || Math.abs(state.vy) > STOP_EPSILON || Math.abs(rawVx) > STOP_EPSILON || Math.abs(rawVy) > STOP_EPSILON;
    if (moving && (!win?.document?.hidden)) {
      rafId = win?.requestAnimationFrame(step) ?? null;
    } else {
      state.vx = 0;
      state.vy = 0;
      state.speed = 0;
      rawVx = 0;
      rawVy = 0;
    }
  }

  function ensureTicker() {
    if (rafId == null && win && subscribers.size > 0 && !win.document?.hidden) {
      rafId = win.requestAnimationFrame(step);
    }
  }

  function handlePointerMove(event: PointerEvent) {
    if (!win) return;
    const now = performance.now();
    const dt = Math.max(1, now - (lastMoveTime || now - 16));
    lastMoveTime = now;

    const dx = event.clientX - state.x;
    const dy = event.clientY - state.y;

    rawVx = (dx / dt) * 16;
    rawVy = (dy / dt) * 16;

    state.x = event.clientX;
    state.y = event.clientY;
    const w = Math.max(1, win.innerWidth);
    const h = Math.max(1, win.innerHeight);
    state.nx = (event.clientX / w) * 2 - 1;
    state.ny = (event.clientY / h) * 2 - 1;
    state.type = event.pointerType || "mouse";
    state.inside = event.pointerType !== "touch";

    ensureTicker();
    notify();
  }

  function handlePointerLeave() {
    state.inside = false;
    rawVx = 0;
    rawVy = 0;
    notify();
  }

  function handleVisibilityChange() {
    if (win?.document?.hidden && rafId != null) {
      win.cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function attach() {
    if (attached || !win) return;
    attached = true;
    win.addEventListener("pointermove", handlePointerMove, { passive: true });
    win.document?.documentElement?.addEventListener("pointerleave", handlePointerLeave);
    win.document?.addEventListener("visibilitychange", handleVisibilityChange);
  }

  function detach() {
    if (!attached || !win) return;
    attached = false;
    win.removeEventListener("pointermove", handlePointerMove);
    win.document?.documentElement?.removeEventListener("pointerleave", handlePointerLeave);
    win.document?.removeEventListener("visibilitychange", handleVisibilityChange);
    if (rafId != null) {
      win.cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  return {
    subscribe(cb: PointerSubscriber): () => void {
      subscribers.add(cb);
      attach();
      cb(state);
      return () => {
        subscribers.delete(cb);
        if (subscribers.size === 0) {
          detach();
        }
      };
    },
    getSnapshot(): PointerSnapshot {
      return state;
    },
    isAttached(): boolean {
      return attached;
    },
  };
}

export const pointerStore = createPointerStore();
