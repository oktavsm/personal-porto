import type { ChapterMeta, Dir, EngineEffect, EngineState, Intent } from "./types";

export function createInitialState(initialIndex = 0, mode: "chapters" | "document" = "chapters"): EngineState {
  return {
    index: Math.max(0, initialIndex),
    step: 0,
    dir: 1,
    phase: "idle",
    mode,
    queued: null,
  };
}

function clampIndex(index: number, count: number): number {
  if (count <= 0) return 0;
  return Math.max(0, Math.min(count - 1, index));
}

function stepsOf(metas: readonly ChapterMeta[], index: number): number {
  const meta = metas[index];
  return meta ? Math.max(1, meta.steps) : 1;
}

function clampStep(step: number, steps: number): number {
  return Math.max(0, Math.min(steps - 1, step));
}

export function reduce(
  state: EngineState,
  intent: Intent,
  metas: readonly ChapterMeta[],
): { state: EngineState; effect: EngineEffect } {
  const count = metas.length;
  if (count === 0) {
    return { state, effect: { kind: "none" } };
  }

  if (intent.type === "setMode") {
    if (state.mode === intent.mode) {
      return { state, effect: { kind: "none" } };
    }
    return {
      state: { ...state, mode: intent.mode, phase: "idle", queued: null },
      effect: { kind: "none" },
    };
  }

  if (intent.type === "settled") {
    const idleState: EngineState = { ...state, phase: "idle", queued: null };
    if (state.queued != null && state.mode === "chapters") {
      return reduce(idleState, state.queued, metas);
    }
    return { state: idleState, effect: { kind: "none" } };
  }

  if (state.mode === "document") {
    if (intent.type === "goTo") {
      const targetIndex = clampIndex(intent.index, count);
      const targetSteps = stepsOf(metas, targetIndex);
      const targetStep = intent.step != null ? clampStep(intent.step, targetSteps) : 0;
      const dir: Dir = targetIndex >= state.index ? 1 : -1;
      return {
        state: { ...state, index: targetIndex, step: targetStep, dir, phase: "idle", queued: null },
        effect: { kind: "none" },
      };
    }
    return { state, effect: { kind: "none" } };
  }

  // While moving: queue keyboard/UI/rail/menu intents (latest wins); drop wheel/touch
  if (state.phase === "moving") {
    const queueable =
      ((intent.type === "next" || intent.type === "prev") && (intent.source === "key" || intent.source === "ui")) ||
      intent.type === "first" ||
      intent.type === "last" ||
      intent.type === "goTo";
    if (queueable) {
      return { state: { ...state, queued: intent }, effect: { kind: "none" } };
    }
    return { state, effect: { kind: "none" } };
  }

  if (intent.type === "first") {
    return reduce(state, { type: "goTo", index: 0, step: 0, source: "ui" }, metas);
  }

  if (intent.type === "last") {
    const lastIndex = count - 1;
    return reduce(
      state,
      { type: "goTo", index: lastIndex, step: stepsOf(metas, lastIndex) - 1, source: "ui" },
      metas,
    );
  }

  if (intent.type === "goTo") {
    const targetIndex = clampIndex(intent.index, count);
    const targetSteps = stepsOf(metas, targetIndex);
    if (targetIndex === state.index) {
      if (intent.step != null) {
        const targetStep = clampStep(intent.step, targetSteps);
        if (targetStep !== state.step) {
          const dir: Dir = targetStep > state.step ? 1 : -1;
          return {
            state: { ...state, step: targetStep, dir, phase: "moving", queued: null },
            effect: { kind: "step", index: state.index, from: state.step, to: targetStep, dir },
          };
        }
      }
      return { state, effect: { kind: "none" } };
    }

    const dir: Dir = targetIndex > state.index ? 1 : -1;
    const defaultStep = dir > 0 ? 0 : targetSteps - 1;
    const targetStep = intent.step != null ? clampStep(intent.step, targetSteps) : defaultStep;
    return {
      state: { ...state, index: targetIndex, step: targetStep, dir, phase: "moving", queued: null },
      effect: {
        kind: "chapter",
        from: state.index,
        to: targetIndex,
        step: targetStep,
        dir,
        transition: metas[targetIndex]?.transition,
      },
    };
  }

  const currentSteps = stepsOf(metas, state.index);

  if (intent.type === "next") {
    if (state.step < currentSteps - 1) {
      const nextStep = state.step + 1;
      return {
        state: { ...state, step: nextStep, dir: 1, phase: "moving", queued: null },
        effect: { kind: "step", index: state.index, from: state.step, to: nextStep, dir: 1 },
      };
    }

    if (state.index < count - 1) {
      const nextIndex = state.index + 1;
      return {
        state: { ...state, index: nextIndex, step: 0, dir: 1, phase: "moving", queued: null },
        effect: {
          kind: "chapter",
          from: state.index,
          to: nextIndex,
          step: 0,
          dir: 1,
          transition: metas[nextIndex]?.transition,
        },
      };
    }

    return { state, effect: { kind: "bump", dir: 1 } };
  }

  // intent.type === "prev"
  if (state.step > 0) {
    const prevStep = state.step - 1;
    return {
      state: { ...state, step: prevStep, dir: -1, phase: "moving", queued: null },
      effect: { kind: "step", index: state.index, from: state.step, to: prevStep, dir: -1 },
    };
  }

  if (state.index > 0) {
    const prevIndex = state.index - 1;
    const landingStep = stepsOf(metas, prevIndex) - 1;
    return {
      state: { ...state, index: prevIndex, step: landingStep, dir: -1, phase: "moving", queued: null },
      effect: {
        kind: "chapter",
        from: state.index,
        to: prevIndex,
        step: landingStep,
        dir: -1,
        transition: metas[prevIndex]?.transition,
      },
    };
  }

  return { state, effect: { kind: "bump", dir: -1 } };
}
