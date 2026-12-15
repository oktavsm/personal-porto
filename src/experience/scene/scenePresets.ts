export type SceneState = {
  x: number;
  y: number;
  z: number;
  rotY: number;
  scale: number;
  explode: number;
  assemble: number;
  scatterOpacity: number;
  led: number;
  routeA: number;
  routeB: number;
  routeC: number;
  brokenFall: number;
  stream: number;
  mapOpen: number;
  camY: number;
  camZ: number;
  vis: number;
};

export type ScenePresetName =
  | "hero"
  | "standby"
  | "standby-top"
  | "scattered"
  | "scattered-half"
  | "route"
  | "turning"
  | "assemble"
  | "low-dim"
  | "mission"
  | "side-dim"
  | "map"
  | "quiet"
  | "closing"
  | "symbol";

export const DEFAULT_SCENE_STATE: SceneState = {
  x: 2.7,
  y: 0,
  z: 0,
  rotY: -0.55,
  scale: 1,
  explode: 0,
  assemble: 1,
  scatterOpacity: 0,
  led: 1,
  routeA: 0,
  routeB: 0,
  routeC: 0,
  brokenFall: 0,
  stream: 0,
  mapOpen: 0,
  camY: 0.6,
  camZ: 12,
  vis: 1,
};

const PRESET_MAP: Record<ScenePresetName, Partial<SceneState>> = {
  hero: { x: 2.7, y: 0, scale: 1, rotY: -0.55, explode: 0, assemble: 1, scatterOpacity: 0, led: 1, camZ: 12, vis: 1 },
  standby: { x: 5.2, y: -1.4, scale: 0.58, rotY: -1.05, explode: 0, assemble: 1, scatterOpacity: 0, led: 0.7, camZ: 12, vis: 0.35 },
  "standby-top": { x: 3.3, y: 1.5, scale: 0.42, rotY: -0.9, explode: 0, assemble: 1, scatterOpacity: 0, led: 1, camZ: 10, vis: 0.7 },
  scattered: { x: 0, y: 0, scale: 0.8, rotY: 0.4, explode: 1, assemble: 0.18, scatterOpacity: 0.55, led: 0.4, camZ: 13, vis: 0.9 },
  "scattered-half": { x: 0, y: 0, scale: 0.8, rotY: 0.3, explode: 0.55, assemble: 0.6, scatterOpacity: 0.35, led: 0.55, camZ: 12, vis: 0.7 },
  route: { x: 3.5, y: 1.5, scale: 0.46, rotY: -0.8, explode: 0, assemble: 1, scatterOpacity: 0, led: 0.85, routeA: 1, routeB: 0.5, camZ: 11, vis: 0.72 },
  turning: { x: 3.3, y: 1.5, scale: 0.42, rotY: -0.9, explode: 0, assemble: 1, scatterOpacity: 0, led: 1, camZ: 10, vis: 0.72 },
  assemble: { x: 3.4, y: -0.2, scale: 0.78, rotY: -0.35, explode: 0, assemble: 1, scatterOpacity: 0.25, led: 1, camZ: 12, vis: 1 },
  "low-dim": { x: 0, y: -2.8, scale: 0.55, rotY: 0.2, explode: 0.35, assemble: 1, scatterOpacity: 0, led: 1, camZ: 12, vis: 0.2 },
  mission: { x: 0, y: 0, scale: 0.9, rotY: -0.2, explode: 0, assemble: 1, scatterOpacity: 0, led: 1, camZ: 12, vis: 0.35 },
  "side-dim": { x: 5.2, y: -1.4, scale: 0.6, rotY: -1.25, explode: 0.15, assemble: 1, scatterOpacity: 0, led: 1, camZ: 12, vis: 0.2 },
  map: { x: 2.3, y: 0, scale: 0.72, rotY: -0.4, explode: 0.45, assemble: 1, scatterOpacity: 0.15, led: 1, mapOpen: 1, camZ: 12, vis: 1 },
  quiet: { x: 0, y: 0, scale: 0.6, rotY: 0, explode: 0, assemble: 1, scatterOpacity: 0, led: 0.45, camZ: 12, vis: 0.14 },
  closing: { x: 3.0, y: -1.4, scale: 0.82, rotY: -0.4, explode: 0, assemble: 1, scatterOpacity: 0, led: 1, camZ: 11, vis: 1 },
  symbol: { x: 0, y: -0.2, scale: 1.12, rotY: -0.35, explode: 0, assemble: 1, scatterOpacity: 0.15, led: 1, camZ: 11, vis: 1 },
};

const FULL_VIS_ON_PHONE = new Set<ScenePresetName>(["assemble", "symbol", "closing", "map"]);

export function resolveScenePreset(
  preset: ScenePresetName,
  overrides: Partial<SceneState> = {},
  viewportWidth = typeof window !== "undefined" ? window.innerWidth : 1440,
): SceneState {
  const base: SceneState = {
    ...DEFAULT_SCENE_STATE,
    routeA: 0,
    routeB: 0,
    routeC: 0,
    brokenFall: 0,
    stream: 0,
    mapOpen: 0,
    ...PRESET_MAP[preset],
    ...overrides,
  };

  if (viewportWidth < 900) {
    base.x = Math.max(-1.6, Math.min(1.6, base.x));
    base.scale *= 0.72;
    if (!FULL_VIS_ON_PHONE.has(preset)) {
      base.vis *= 0.42;
    }
  }

  return base;
}
