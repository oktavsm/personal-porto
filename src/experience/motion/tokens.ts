export const DUR = {
  chapter: 1.05,
  step: 0.85,
  hover: 0.5,
  hoverOut: 0.35,
  scene: 1.3,
  sceneStep: 1.05,
  routeCurtain: 0.8,
} as const;

export const EASE = {
  chapter: "expo.inOut",
  in: "expo.out",
  out: "power2.in",
  letters: "back.out(1.6)",
  magnetic: "elastic.out(1, 0.5)",
} as const;
