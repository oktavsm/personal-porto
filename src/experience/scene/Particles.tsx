import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { motionAllowed } from "../motion/reducedMotion";
import { qualityConfig } from "./quality";
import { useSceneStore } from "./sceneStore";

const UNITS = 6;
const UNIT_H = 0.34;
const GAP = 0.08;

export function Particles() {
  const quality = useSceneStore((s) => s.quality);
  const count = qualityConfig(quality).particles;
  const pointsRef = useRef<THREE.Points>(null);

  const { geometry, scattered, formed, streamSeeds } = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const scat = new Float32Array(count * 3);
    const form = new Float32Array(count * 3);
    const seeds = new Float32Array(count);

    for (let k = 0; k < count; k++) {
      // Deterministic pseudo-random distribution for repeatable aesthetic
      const s1 = ((Math.sin(k * 12.9898) * 43758.5453) % 1 + 1) % 1;
      const s2 = ((Math.sin(k * 78.233) * 43758.5453) % 1 + 1) % 1;
      const s3 = ((Math.sin(k * 37.719) * 43758.5453) % 1 + 1) % 1;
      const s4 = ((Math.sin(k * 93.17) * 43758.5453) % 1 + 1) % 1;

      const r = 4 + s1 * 5;
      const th = s2 * Math.PI * 2;
      const ph = Math.acos(2 * s3 - 1);
      scat[k * 3] = r * Math.sin(ph) * Math.cos(th);
      scat[k * 3 + 1] = r * Math.cos(ph) * 0.6;
      scat[k * 3 + 2] = r * Math.sin(ph) * Math.sin(th) - 2;

      const u = Math.floor(s4 * UNITS);
      const y = (u - (UNITS - 1) / 2) * (UNIT_H + GAP) + (s1 - 0.5) * UNIT_H;
      if (s2 < 0.5) {
        form[k * 3] = (s3 - 0.5) * 2.6;
        form[k * 3 + 1] = y;
        form[k * 3 + 2] = 0.86;
      } else {
        form[k * 3] = s3 < 0.5 ? -1.3 : 1.3;
        form[k * 3 + 1] = y;
        form[k * 3 + 2] = (s1 - 0.5) * 1.7;
      }

      seeds[k] = s1;
    }

    pos.set(scat);
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return { geometry: geo, scattered: scat, formed: form, streamSeeds: seeds };
  }, [count]);

  const material = useMemo(
    () =>
      new THREE.PointsMaterial({
        color: 0xf2f0ea,
        size: 0.036,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
    [],
  );

  useFrame((state) => {
    if (count === 0) return;
    const S = useSceneStore.getState().current;
    const t = state.clock.getElapsedTime();
    const allowMotion = motionAllowed();
    const attr = geometry.getAttribute("position") as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;
    const a = S.assemble;
    const sc = S.scale;

    for (let k = 0; k < count; k++) {
      const idx = k * 3;
      const drift = allowMotion ? Math.sin(t * 0.6 + k) * 0.06 * (1 - a) : 0;
      const streamFlow = S.stream > 0.05 && allowMotion
        ? (((streamSeeds[k] + t * 0.35) % 1) - 0.5) * 3.8 * S.stream
        : 0;

      arr[idx] = scattered[idx] + (formed[idx] * sc - scattered[idx]) * a + drift;
      arr[idx + 1] = scattered[idx + 1] + (formed[idx + 1] * sc - scattered[idx + 1]) * a + drift + streamFlow;
      arr[idx + 2] = scattered[idx + 2] + (formed[idx + 2] * sc - scattered[idx + 2]) * a;
    }

    attr.needsUpdate = true;
    material.opacity = Math.max(S.scatterOpacity, S.stream * 0.55) * S.vis;
    if (pointsRef.current) {
      pointsRef.current.position.set(S.x, S.y, S.z);
      pointsRef.current.rotation.y = S.rotY * a;
    }
  });

  if (count === 0) return null;

  return <points ref={pointsRef} geometry={geometry} material={material} />;
}
