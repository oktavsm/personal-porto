import { describe, expect, it } from "vitest";
import { createInitialState, reduce } from "./chapterMachine";
import type { ChapterMeta } from "./types";

const metas: ChapterMeta[] = [
  { id: "c1", label: "One", act: "Now", surface: "ink", steps: 1 },
  { id: "c2", label: "Two", act: "Origin", surface: "graphite", steps: 3 },
  { id: "c3", label: "Three", act: "Building", surface: "ink", steps: 2 },
];

describe("chapterMachine", () => {
  it("walks forward through all 6 positions in order and bumps at the end", () => {
    let state = createInitialState();
    const visited: Array<[number, number]> = [[state.index, state.step]];

    for (let i = 0; i < 5; i++) {
      const res = reduce(state, { type: "next", source: "key" }, metas);
      expect(res.effect.kind).not.toBe("bump");
      state = reduce(res.state, { type: "settled" }, metas).state;
      visited.push([state.index, state.step]);
    }

    expect(visited).toEqual([
      [0, 0],
      [1, 0],
      [1, 1],
      [1, 2],
      [2, 0],
      [2, 1],
    ]);

    const atEnd = reduce(state, { type: "next", source: "key" }, metas);
    expect(atEnd.effect).toEqual({ kind: "bump", dir: 1 });
    expect(atEnd.state.phase).toBe("idle");
  });

  it("walks backward from the end through the exact reversed positions, landing on last step", () => {
    let state = createInitialState(2);
    state = { ...state, step: 1 };
    const visited: Array<[number, number]> = [[state.index, state.step]];

    for (let i = 0; i < 5; i++) {
      const res = reduce(state, { type: "prev", source: "key" }, metas);
      expect(res.effect.kind).not.toBe("bump");
      state = reduce(res.state, { type: "settled" }, metas).state;
      visited.push([state.index, state.step]);
    }

    expect(visited).toEqual([
      [2, 1],
      [2, 0],
      [1, 2],
      [1, 1],
      [1, 0],
      [0, 0],
    ]);

    const atStart = reduce(state, { type: "prev", source: "key" }, metas);
    expect(atStart.effect).toEqual({ kind: "bump", dir: -1 });
  });

  it("handles goTo forward, backward, explicit step, and clamping", () => {
    const start = createInitialState(0);
    const forward = reduce(start, { type: "goTo", index: 1, source: "rail" }, metas);
    expect(forward.state.index).toBe(1);
    expect(forward.state.step).toBe(0);

    const end = reduce(start, { type: "goTo", index: 99, source: "menu" }, metas);
    expect(end.state.index).toBe(2);

    const settledEnd = reduce(end.state, { type: "settled" }, metas).state;
    const backward = reduce(settledEnd, { type: "goTo", index: 1, source: "rail" }, metas);
    expect(backward.state.index).toBe(1);
    expect(backward.state.step).toBe(2);

    const explicitStep = reduce(start, { type: "goTo", index: 1, step: 1, source: "hash" }, metas);
    expect(explicitStep.state.step).toBe(1);

    const clampedNeg = reduce(settledEnd, { type: "goTo", index: -5, source: "hash" }, metas);
    expect(clampedNeg.state.index).toBe(0);
  });

  it("drops wheel during moving, queues latest key intent, and runs it on settled", () => {
    const start = createInitialState(0);
    const moving = reduce(start, { type: "next", source: "key" }, metas);
    expect(moving.state.phase).toBe("moving");
    expect(moving.state.index).toBe(1);

    const wheelDropped = reduce(moving.state, { type: "next", source: "wheel" }, metas);
    expect(wheelDropped.state.queued).toBeNull();

    const key1 = reduce(wheelDropped.state, { type: "prev", source: "key" }, metas);
    expect(key1.state.queued).toEqual({ type: "prev", source: "key" });

    const key2 = reduce(key1.state, { type: "next", source: "key" }, metas);
    expect(key2.state.queued).toEqual({ type: "next", source: "key" });

    const afterSettle = reduce(key2.state, { type: "settled" }, metas);
    expect(afterSettle.state.index).toBe(1);
    expect(afterSettle.state.step).toBe(1);
    expect(afterSettle.effect).toEqual({ kind: "step", index: 1, from: 0, to: 1, dir: 1 });

    // Also queues Home/End jumps during a move
    const jumpDuringMove = reduce(afterSettle.state, { type: "last", source: "key" }, metas);
    expect(jumpDuringMove.state.queued).toEqual({ type: "last", source: "key" });
    const afterJumpSettle = reduce(jumpDuringMove.state, { type: "settled" }, metas);
    expect(afterJumpSettle.state.index).toBe(2);
    expect(afterJumpSettle.state.step).toBe(1);
  });

  it("ignores next/prev in document mode", () => {
    const docState = createInitialState(0, "document");
    const res = reduce(docState, { type: "next", source: "wheel" }, metas);
    expect(res.effect).toEqual({ kind: "none" });
    expect(res.state.index).toBe(0);
  });
});
