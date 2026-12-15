import { create } from "zustand";
import type { CoreServerNode } from "../../data/coreServerNodes";
import { gsap } from "../motion/gsap";
import { durationScale } from "../motion/reducedMotion";
import { EASE } from "../motion/tokens";
import { detectQualityTier, type QualityTier } from "./quality";
import { DEFAULT_SCENE_STATE, resolveScenePreset, type ScenePresetName, type SceneState } from "./scenePresets";

type SceneStore = {
  current: SceneState;
  preset: ScenePresetName;
  overrides: Partial<SceneState>;
  quality: QualityTier;
  tweening: boolean;
  canvasVisible: boolean;
  nodes: CoreServerNode[];
  selectedNodeId: string | null;
  hoveredNodeId: string | null;
  invalidateFn: (() => void) | null;
  setInvalidate: (fn: (() => void) | null) => void;
  setQuality: (tier: QualityTier) => void;
  setCanvasVisible: (visible: boolean) => void;
  setNodes: (nodes: CoreServerNode[]) => void;
  setSelectedNodeId: (id: string | null) => void;
  setHoveredNodeId: (id: string | null) => void;
  to: (preset: ScenePresetName, overrides?: Partial<SceneState>, duration?: number) => void;
  refreshViewport: () => void;
};

const mutableState: SceneState = { ...DEFAULT_SCENE_STATE };

export const useSceneStore = create<SceneStore>((set, get) => ({
  current: mutableState,
  preset: "hero",
  overrides: {},
  quality: detectQualityTier(),
  tweening: false,
  canvasVisible: false,
  nodes: [],
  selectedNodeId: null,
  hoveredNodeId: null,
  invalidateFn: null,

  setInvalidate: (fn) => set({ invalidateFn: fn }),
  setQuality: (tier) => set({ quality: tier }),
  setCanvasVisible: (visible) => set({ canvasVisible: visible }),
  setNodes: (nodes) => set((state) => ({
    nodes,
    selectedNodeId: state.selectedNodeId ?? nodes[0]?.id ?? null,
  })),
  setSelectedNodeId: (id) => {
    set({ selectedNodeId: id });
    get().invalidateFn?.();
  },
  setHoveredNodeId: (id) => {
    set({ hoveredNodeId: id });
    get().invalidateFn?.();
  },

  to: (preset, overrides = {}, duration = 1.25) => {
    const target = resolveScenePreset(preset, overrides);
    const dur = duration * durationScale();
    set({ preset, overrides, tweening: true });

    if (dur <= 0.02) {
      Object.assign(mutableState, target);
      set({ tweening: false });
      get().invalidateFn?.();
      return;
    }

    gsap.to(mutableState, {
      ...target,
      duration: dur,
      ease: EASE.chapter,
      overwrite: "auto",
      onUpdate: () => {
        get().invalidateFn?.();
      },
      onComplete: () => {
        set({ tweening: false });
        get().invalidateFn?.();
      },
    });
  },

  refreshViewport: () => {
    const { preset, overrides } = get();
    get().to(preset, overrides, 0.35);
  },
}));
