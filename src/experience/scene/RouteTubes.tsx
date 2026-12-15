import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useSceneStore } from "./sceneStore";

export function RouteTubes() {
  const matBRef = useRef<THREE.MeshBasicMaterial>(null);
  const meshBRef = useRef<THREE.Mesh>(null);

  const { geoA, geoB, geoC, countA, countB, countC } = useMemo(() => {
    const curveA = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-7, -1.6, 2),
      new THREE.Vector3(-3, -1.4, 0),
      new THREE.Vector3(0, -1.5, -1),
      new THREE.Vector3(2.2, -1.5, -1.5),
    ]);
    const curveB = new THREE.CatmullRomCurve3([
      new THREE.Vector3(2.2, -1.5, -1.5),
      new THREE.Vector3(4, -1.5, -2),
      new THREE.Vector3(7, -1.5, -3),
    ]);
    const curveC = new THREE.CatmullRomCurve3([
      new THREE.Vector3(2.2, -1.5, -1.5),
      new THREE.Vector3(3.4, -0.6, -1.2),
      new THREE.Vector3(4.6, 1.2, -1.6),
      new THREE.Vector3(7, 2.6, -2.5),
    ]);

    const gA = new THREE.TubeGeometry(curveA, 120, 0.025, 6, false);
    const gB = new THREE.TubeGeometry(curveB, 80, 0.025, 6, false);
    const gC = new THREE.TubeGeometry(curveC, 90, 0.025, 6, false);

    gA.setDrawRange(0, 0);
    gB.setDrawRange(0, 0);
    gC.setDrawRange(0, 0);

    return {
      geoA: gA,
      geoB: gB,
      geoC: gC,
      countA: gA.index?.count ?? 0,
      countB: gB.index?.count ?? 0,
      countC: gC.index?.count ?? 0,
    };
  }, []);

  useFrame(() => {
    const S = useSceneStore.getState().current;
    geoA.setDrawRange(0, Math.floor((countA * S.routeA) / 3) * 3);
    geoB.setDrawRange(0, Math.floor((countB * S.routeB) / 3) * 3);
    geoC.setDrawRange(0, Math.floor((countC * S.routeC) / 3) * 3);

    if (meshBRef.current) {
      meshBRef.current.position.y = -S.brokenFall * 1.4;
      meshBRef.current.rotation.z = -S.brokenFall * 0.12;
    }
    if (matBRef.current) {
      matBRef.current.color.setHex(S.brokenFall > 0.5 ? 0x3a3d43 : 0xe3a647);
    }
  });

  return (
    <group position={[0, -1.4, 1.5]}>
      <mesh geometry={geoA}>
        <meshBasicMaterial color="#e3a647" transparent opacity={0.95} />
      </mesh>
      <mesh ref={meshBRef} geometry={geoB}>
        <meshBasicMaterial ref={matBRef} color="#e3a647" transparent opacity={0.95} />
      </mesh>
      <mesh geometry={geoC}>
        <meshBasicMaterial color="#e3a647" transparent opacity={0.95} />
      </mesh>
    </group>
  );
}
