export type QualityTier = "high" | "medium" | "poster";

export function detectQualityTier(search?: string): QualityTier {
  if (typeof window === "undefined") return "poster";

  const params = new URLSearchParams(search ?? window.location.search);
  const override = params.get("quality");
  if (override === "high" || override === "medium" || override === "poster") {
    return override;
  }

  const nav = window.navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };

  if (nav.connection?.saveData) return "poster";
  if (typeof nav.deviceMemory === "number" && nav.deviceMemory <= 2) return "poster";

  // Probe WebGL2 availability without leaving an active context
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2");
    if (!gl) return "poster";
  } catch {
    return "poster";
  }

  const isPhone = window.innerWidth < 900;
  const cores = nav.hardwareConcurrency ?? 8;
  if (isPhone || cores < 8) {
    return "medium";
  }

  return "high";
}

export function qualityConfig(tier: QualityTier) {
  if (tier === "high") {
    return { dpr: 1.75, particles: 900, antialias: true };
  }
  if (tier === "medium") {
    return { dpr: 1.25, particles: 300, antialias: false };
  }
  return { dpr: 1, particles: 0, antialias: false };
}
