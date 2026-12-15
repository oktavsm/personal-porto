import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createPointerStore } from "./pointer";

describe("createPointerStore", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("attaches listeners on first subscribe and detaches when last subscriber leaves", () => {
    const store = createPointerStore(window);
    expect(store.isAttached()).toBe(false);

    const unsub1 = store.subscribe(() => undefined);
    const unsub2 = store.subscribe(() => undefined);
    expect(store.isAttached()).toBe(true);

    unsub1();
    expect(store.isAttached()).toBe(true);

    unsub2();
    expect(store.isAttached()).toBe(false);
  });

  it("tracks normalized pointer position and decays velocity to zero", () => {
    const store = createPointerStore(window);
    const snapshots: Array<{ x: number; y: number; speed: number; inside: boolean }> = [];
    const unsub = store.subscribe((snap) => {
      snapshots.push({ x: snap.x, y: snap.y, speed: snap.speed, inside: snap.inside });
    });

    const moveEvent = new Event("pointermove") as PointerEvent;
    Object.defineProperties(moveEvent, {
      clientX: { value: 300 },
      clientY: { value: 200 },
      pointerType: { value: "mouse" },
    });

    window.dispatchEvent(moveEvent);
    expect(store.getSnapshot().x).toBe(300);
    expect(store.getSnapshot().y).toBe(200);
    expect(store.getSnapshot().inside).toBe(true);

    // Advance enough frames for velocity decay to settle
    vi.advanceTimersByTime(1000);
    expect(store.getSnapshot().speed).toBe(0);

    unsub();
  });
});
