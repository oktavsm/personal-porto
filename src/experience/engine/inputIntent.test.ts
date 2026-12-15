import { describe, expect, it, vi } from "vitest";
import { createInputIntent } from "./inputIntent";
import type { Intent } from "./types";

describe("createInputIntent", () => {
  it("prevents trackpad inertia burst from chaining two moves, re-arming after 160ms gap", () => {
    let clock = 1000;
    const intents: Intent[] = [];
    const controller = createInputIntent({
      target: window,
      getStage: () => ({ mode: "chapters", phase: "idle", menuOpen: false, activeScroller: null }),
      onIntent: (intent) => intents.push(intent),
      now: () => clock,
    });

    window.dispatchEvent(new WheelEvent("wheel", { deltaY: 40, cancelable: true }));
    expect(intents).toEqual([{ type: "next", source: "wheel" }]);

    for (let i = 0; i < 40; i++) {
      clock += 16;
      window.dispatchEvent(new WheelEvent("wheel", { deltaY: 40, cancelable: true }));
    }
    expect(intents).toHaveLength(1);

    clock += 200;
    window.dispatchEvent(new WheelEvent("wheel", { deltaY: 40, cancelable: true }));
    expect(intents).toHaveLength(1);

    clock += 16;
    window.dispatchEvent(new WheelEvent("wheel", { deltaY: 40, cancelable: true }));
    expect(intents).toHaveLength(2);

    controller.dispose();
  });

  it("normalizes deltaMode lines and pages", () => {
    const intents: Intent[] = [];
    const controller = createInputIntent({
      target: window,
      getStage: () => ({ mode: "chapters", phase: "idle", menuOpen: false, activeScroller: null }),
      onIntent: (intent) => intents.push(intent),
      now: () => 500,
    });

    window.dispatchEvent(new WheelEvent("wheel", { deltaY: 2, deltaMode: 1, cancelable: true }));
    expect(intents).toEqual([{ type: "next", source: "wheel" }]);
    controller.dispose();
  });

  it("ignores keyboard shortcuts inside inputs and space on buttons", () => {
    const intents: Intent[] = [];
    const controller = createInputIntent({
      target: window,
      getStage: () => ({ mode: "chapters", phase: "idle", menuOpen: false, activeScroller: null }),
      onIntent: (intent) => intents.push(intent),
    });

    const input = document.createElement("input");
    document.body.appendChild(input);
    input.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    expect(intents).toHaveLength(0);

    const button = document.createElement("button");
    document.body.appendChild(button);
    button.dispatchEvent(new KeyboardEvent("keydown", { key: " ", bubbles: true }));
    expect(intents).toHaveLength(0);

    window.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown" }));
    expect(intents).toEqual([{ type: "next", source: "key" }]);

    input.remove();
    button.remove();
    controller.dispose();
  });

  it("respects [data-no-swipe] on touch gestures", () => {
    const intents: Intent[] = [];
    const controller = createInputIntent({
      target: window,
      getStage: () => ({ mode: "chapters", phase: "idle", menuOpen: false, activeScroller: null }),
      onIntent: (intent) => intents.push(intent),
    });

    const carousel = document.createElement("div");
    carousel.setAttribute("data-no-swipe", "");
    document.body.appendChild(carousel);

    const startEvt = new Event("touchstart", { bubbles: true }) as TouchEvent;
    Object.defineProperty(startEvt, "touches", { value: [{ clientX: 100, clientY: 300 }] });
    carousel.dispatchEvent(startEvt);

    const endEvt = new Event("touchend", { bubbles: true }) as TouchEvent;
    Object.defineProperty(endEvt, "changedTouches", { value: [{ clientX: 100, clientY: 100 }] });
    carousel.dispatchEvent(endEvt);

    expect(intents).toHaveLength(0);
    vi.restoreAllMocks();
    carousel.remove();
    controller.dispose();
  });
});
