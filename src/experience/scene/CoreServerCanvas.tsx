import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useState } from "react";
import { useStage } from "../engine/StageContext";
import { motionAllowed } from "../motion/reducedMotion";
import { CoreServer } from "./CoreServer";
import { MapNodes } from "./MapNodes";
import { Particles } from "./Particles";
import { qualityConfig } from "./quality";
import { RouteTubes } from "./RouteTubes";
import { useSceneStore } from "./sceneStore";

function SceneBridge({ active }: { active: boolean }) {
  const { invalidate } = useThree();
  const setInvalidate = useSceneStore((s) => s.setInvalidate);
  const tweening = useSceneStore((s) => s.tweening);

  useEffect(() => {
    setInvalidate(() => invalidate);
    return () => setInvalidate(null);
  }, [invalidate, setInvalidate]);

  // Keep subtle LED blink & parallax alive while active and visible
  useFrame(() => {
    const S = useSceneStore.getState().current;
    if (!active || document.hidden) return;
    if (tweening || (S.vis > 0.05 && motionAllowed()) || S.stream > 0.05) {
      invalidate();
    }
  });

  return null;
}

function PosterFallback() {
  const preset = useSceneStore((s) => s.preset);
  const { mode } = useStage();
  const isCompact = typeof window !== "undefined" && window.innerWidth < 900;
  if (isCompact || mode === "document") return null;

  const isQuietBg = preset === "quiet" || preset === "standby" || preset === "low-dim" || preset === "side-dim";

  return (
    <div
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 0,
        pointerEvents: "none",
        display: "grid",
        placeItems: "center",
        opacity: isQuietBg ? 0.08 : 0.24,
        transition: "opacity 0.6s ease",
      }}
    >
      <svg width="260" height="280" viewBox="0 0 260 280" fill="none">
        {[0, 1, 2, 3, 4, 5].map((u) => (
          <g key={u} transform={`translate(20, ${24 + u * 38})`}>
            <rect width="220" height="28" rx="4" fill="#12141a" stroke="rgba(242,240,234,0.22)" />
            <circle cx="18" cy="14" r="3" fill="#e3a647" />
            <circle cx="30" cy="14" r="3" fill="#e3a647" opacity="0.6" />
            <rect x="132" y="12" width="70" height="4" rx="2" fill="#3a3d43" />
          </g>
        ))}
      </svg>
    </div>
  );
}

export default function CoreServerCanvas() {
  const { hasStage, mode } = useStage();
  const quality = useSceneStore((s) => s.quality);
  const refreshViewport = useSceneStore((s) => s.refreshViewport);
  const [idleReady, setIdleReady] = useState(false);

  // Lazy-mount WebGL after first paint so LCP hero heading is never delayed
  useEffect(() => {
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof w.requestIdleCallback === "function") {
      const id = w.requestIdleCallback(() => setIdleReady(true), { timeout: 1200 });
      return () => w.cancelIdleCallback?.(id);
    }
    const timer = window.setTimeout(() => setIdleReady(true), 250);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const onResize = () => refreshViewport();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [refreshViewport]);

  if (!hasStage) return null;
  if (quality === "poster") return <PosterFallback />;
  if (!idleReady) return <PosterFallback />;

  const cfg = qualityConfig(quality);
  const isDocPhone = mode === "document" && typeof window !== "undefined" && window.innerWidth < 900;
  if (isDocPhone) return null;

  return (
    <div
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 0,
        pointerEvents: "none",
        opacity: mode === "document" ? 0.32 : 1,
        transition: "opacity 0.5s ease",
      }}
    >
      <Canvas
        frameloop="demand"
        dpr={[1, cfg.dpr]}
        eventSource={typeof document !== "undefined" ? document.body : undefined}
        eventPrefix="client"
        gl={{ antialias: cfg.antialias, powerPreference: "high-performance" }}
        camera={{ position: [0, 0.6, 12], fov: 32, near: 0.1, far: 60 }}
      >
        <color attach="background" args={["#050608"]} />
        <fog attach="fog" args={["#050608", 9, 22]} />
        <SceneBridge active={hasStage} />
        <CoreServer />
        <Particles />
        <RouteTubes />
        <MapNodes />
      </Canvas>
    </div>
  );
}
