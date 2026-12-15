import type { ComponentType } from "react";
import type { gsap } from "../motion/gsap";
import type { SceneState } from "../scene/scenePresets";

export type Dir = 1 | -1;
export type Surface = "ink" | "graphite" | "paper";
export type TransitionKind = "sheet-lift" | "split-curtain" | "iris-reveal" | "depth-zoom" | "slide-deck";
export type Act =
  | "Now"
  | "Origin"
  | "Turning point"
  | "Becoming"
  | "Building"
  | "Your turn"
  | "Journey"
  | "Pattern"
  | "Practice";

export type SceneTargetDescriptor = {
  preset: string;
  overrides?: Partial<SceneState>;
};

export interface ChapterMeta {
  id: string;
  label: string;
  act: Act;
  surface: Surface;
  steps: number;
  transition?: TransitionKind;
  anchors?: string[];
}

export interface ChoreoCtx {
  tl: gsap.core.Timeline;
  dir: Dir;
  root: HTMLElement;
  D: number;
  at: number;
}

export interface ChapterRenderProps {
  active: boolean;
  step: number;
}

export interface ChapterModule extends ChapterMeta {
  Component: ComponentType<ChapterRenderProps>;
  enter?(ctx: ChoreoCtx): void;
  leave?(ctx: ChoreoCtx): void;
  step?(ctx: ChoreoCtx & { step: number }): void;
  scene?(step: number): SceneTargetDescriptor;
}

export type EngineState = {
  index: number;
  step: number;
  dir: Dir;
  phase: "idle" | "moving";
  mode: "chapters" | "document";
  queued: Intent | null;
};

export type IntentSource = "wheel" | "touch" | "key" | "ui" | "rail" | "menu" | "hash";

export type Intent =
  | { type: "next"; source: "wheel" | "touch" | "key" | "ui" }
  | { type: "prev"; source: "wheel" | "touch" | "key" | "ui" }
  | { type: "goTo"; index: number; step?: number; source: "rail" | "menu" | "hash" | "ui" }
  | { type: "first"; source?: "key" | "ui" }
  | { type: "last"; source?: "key" | "ui" }
  | { type: "settled" }
  | { type: "setMode"; mode: "chapters" | "document" };

export type EngineEffect =
  | { kind: "none" }
  | { kind: "bump"; dir: Dir }
  | { kind: "step"; index: number; from: number; to: number; dir: Dir }
  | { kind: "chapter"; from: number; to: number; step: number; dir: Dir; transition?: TransitionKind };
