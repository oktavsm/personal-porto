import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import { useSceneStore } from "./sceneStore";

export function MapNodes() {
  const nodes = useSceneStore((s) => s.nodes);
  const selectedNodeId = useSceneStore((s) => s.selectedNodeId);
  const hoveredNodeId = useSceneStore((s) => s.hoveredNodeId);
  const setSelectedNodeId = useSceneStore((s) => s.setSelectedNodeId);
  const setHoveredNodeId = useSceneStore((s) => s.setHoveredNodeId);

  const groupRef = useRef<THREE.Group>(null);

  useFrame(() => {
    const S = useSceneStore.getState().current;
    if (groupRef.current) {
      groupRef.current.position.set(S.x, S.y, S.z);
      groupRef.current.scale.setScalar(S.mapOpen * S.scale);
      groupRef.current.visible = S.mapOpen > 0.04;
    }
  });

  if (nodes.length === 0) return null;

  return (
    <group ref={groupRef}>
      {nodes.map((node, idx) => {
        const angle = (idx / nodes.length) * Math.PI * 2;
        const radius = 2.45;
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * (radius * 0.65);
        const z = Math.sin(angle * 2) * 0.45;
        const isActive = selectedNodeId === node.id || hoveredNodeId === node.id;

        return (
          <mesh
            key={node.id}
            position={[x, y, z]}
            scale={isActive ? 1.45 : 1}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHoveredNodeId(node.id);
              document.body.style.cursor = "pointer";
            }}
            onPointerOut={() => {
              setHoveredNodeId(null);
              document.body.style.cursor = "";
            }}
            onClick={(e) => {
              e.stopPropagation();
              setSelectedNodeId(node.id);
            }}
          >
            <sphereGeometry args={[0.13, 18, 18]} />
            <meshBasicMaterial color={isActive ? "#e3a647" : "#f2f0ea"} />
          </mesh>
        );
      })}
    </group>
  );
}
