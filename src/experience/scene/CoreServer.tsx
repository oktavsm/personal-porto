import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { pointerStore } from "../motion/pointer";
import { motionAllowed } from "../motion/reducedMotion";
import { useSceneStore } from "./sceneStore";

const UNITS = 6;
const UNIT_H = 0.34;
const GAP = 0.08;

export function CoreServer() {
  const rootRef = useRef<THREE.Group>(null);
  const serverRef = useRef<THREE.Group>(null);
  const unitRefs = useRef<(THREE.Group | null)[]>([]);
  const ledMatRefs = useRef<THREE.MeshBasicMaterial[][]>(Array.from({ length: UNITS }, () => []));
  const rimLightRef = useRef<THREE.PointLight>(null);
  const mouse = useRef({ x: 0, y: 0 });

  const { boxGeo, edgesGeo, ledGeo, slotGeo, bodyMat, edgeMat, slotMat, unitSeeds } = useMemo(() => {
    const bGeo = new THREE.BoxGeometry(2.6, UNIT_H, 1.7);
    const eGeo = new THREE.EdgesGeometry(bGeo);
    const lGeo = new THREE.BoxGeometry(0.07, 0.07, 0.02);
    const sGeo = new THREE.BoxGeometry(1.2, 0.05, 0.02);
    const bMat = new THREE.MeshStandardMaterial({
      color: 0x1a1d23,
      metalness: 0.55,
      roughness: 0.42,
      transparent: true,
    });
    const eMat = new THREE.LineBasicMaterial({
      color: 0xf2f0ea,
      transparent: true,
      opacity: 0.28,
    });
    const sMat = new THREE.MeshBasicMaterial({
      color: 0x3a3d43,
      transparent: true,
      opacity: 1,
    });
    const seeds = Array.from({ length: UNITS }, (_, u) => ({
      baseY: (u - (UNITS - 1) / 2) * (UNIT_H + GAP),
      phase: ((u * 1.73) % 1) * Math.PI * 2,
      seed: ((u * 0.618033) % 1),
      angle: (u / UNITS) * Math.PI * 2,
    }));
    return { boxGeo: bGeo, edgesGeo: eGeo, ledGeo: lGeo, slotGeo: sGeo, bodyMat: bMat, edgeMat: eMat, slotMat: sMat, unitSeeds: seeds };
  }, []);

  useFrame((state) => {
    const S = useSceneStore.getState().current;
    const t = state.clock.getElapsedTime();
    const allowMotion = motionAllowed();
    const p = pointerStore.getSnapshot();

    if (allowMotion && p.inside) {
      mouse.current.x += (p.nx - mouse.current.x) * 0.05;
      mouse.current.y += (p.ny - mouse.current.y) * 0.05;
    } else {
      mouse.current.x *= 0.94;
      mouse.current.y *= 0.94;
    }

    if (rootRef.current) {
      rootRef.current.position.set(S.x, S.y, S.z);
    }

    if (serverRef.current) {
      serverRef.current.scale.setScalar(S.scale);
      serverRef.current.rotation.y = S.rotY + (allowMotion ? mouse.current.x * 0.32 : 0);
      serverRef.current.rotation.x = allowMotion ? mouse.current.y * 0.1 : 0;
    }

    bodyMat.opacity = S.vis;
    bodyMat.transparent = S.vis < 0.999;
    edgeMat.opacity = 0.28 * S.vis;
    slotMat.opacity = S.vis;

    for (let u = 0; u < UNITS; u++) {
      const g = unitRefs.current[u];
      const info = unitSeeds[u];
      if (!g) continue;

      const explodeSpread = S.explode * (u - (UNITS - 1) / 2) * 0.55;
      const orbitRadius = S.mapOpen * 1.65;
      const orbitX = Math.cos(info.angle) * orbitRadius;
      const orbitZ = Math.sin(info.angle) * orbitRadius * 0.45;

      g.position.y = info.baseY + explodeSpread * (1 - S.mapOpen * 0.4);
      g.position.x = S.explode * (info.seed - 0.5) * 2.1 * (1 - S.mapOpen) + orbitX;
      g.position.z = orbitZ;
      g.rotation.y = S.explode * (info.seed - 0.5) * 1.15;

      const leds = ledMatRefs.current[u];
      for (let l = 0; l < leds.length; l++) {
        const m = leds[l];
        if (!m) continue;
        const blink = allowMotion ? 0.55 + 0.45 * Math.sin(t * (1.5 + l * 0.7) + info.phase + l) : 1;
        m.opacity = S.led * blink * S.vis;
      }
    }

    state.camera.position.y = S.camY + (allowMotion ? mouse.current.y * -0.18 : 0);
    state.camera.position.z = S.camZ;
    state.camera.lookAt(0, 0, 0);

    if (rimLightRef.current) {
      rimLightRef.current.intensity = 2.4 * S.led * S.vis;
    }
  });

  return (
    <>
      <ambientLight intensity={0.45} />
      <directionalLight position={[4, 6, 6]} intensity={1.2} color="#fff4e4" />
      <pointLight ref={rimLightRef} position={[-3, 1.5, -2]} intensity={2.4} distance={14} color="#e3a647" />
      <group ref={rootRef}>
        <group ref={serverRef}>
          {unitSeeds.map((info, u) => (
            <group
              key={u}
              ref={(el) => {
                unitRefs.current[u] = el;
              }}
              position={[0, info.baseY, 0]}
            >
              <mesh geometry={boxGeo} material={bodyMat} />
              <lineSegments geometry={edgesGeo} material={edgeMat} />
              {[0, 1, 2, 3].map((l) => (
                <mesh key={l} geometry={ledGeo} position={[-1.05 + l * 0.14, 0, 0.86]}>
                  <meshBasicMaterial
                    ref={(mat) => {
                      if (mat) ledMatRefs.current[u][l] = mat;
                    }}
                    color="#e3a647"
                    transparent
                    opacity={1}
                  />
                </mesh>
              ))}
              <mesh geometry={slotGeo} material={slotMat} position={[0.55, 0, 0.86]} />
            </group>
          ))}
        </group>
      </group>
    </>
  );
}
