"use client";

import { Suspense, useEffect, useMemo } from "react";
import * as THREE from "three";
import { RoundedBox, useGLTF } from "@react-three/drei";

/**
 * Refined Mediterranean-Marine Architectural Kit:
 * Chamfered/beveled ashlar stonework, carved arch keystones, recessed mullioned lantern
 * windows, fluted classical columns, stepped stone staircases, aqueduct bridges, and
 * sculpted branching .glb coral foundation trim.
 */

export function BeveledStoneBlock({
  args,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  radius = 0.12,
  material,
}: {
  args: [number, number, number];
  position?: [number, number, number];
  rotation?: [number, number, number];
  radius?: number;
  material: THREE.Material;
}) {
  return (
    <RoundedBox
      args={args}
      radius={radius}
      smoothness={3}
      position={position}
      rotation={rotation}
      material={material}
      castShadow
      receiveShadow
    />
  );
}

export function StoneArchFacade({
  width = 4.4,
  height = 5.2,
  archWidth = 2.4,
  archSpringY = 2.5,
  depth = 0.75,
  material,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
}: {
  width?: number;
  height?: number;
  archWidth?: number;
  archSpringY?: number;
  depth?: number;
  material: THREE.Material;
  position?: [number, number, number];
  rotation?: [number, number, number];
}) {
  const geo = useMemo(() => {
    const hw = width / 2;
    const ar = archWidth / 2;
    const shape = new THREE.Shape();
    shape.moveTo(-hw, 0);
    shape.lineTo(-ar, 0);
    shape.lineTo(-ar, archSpringY);
    shape.absarc(0, archSpringY, ar, Math.PI, 0, true);
    shape.lineTo(ar, 0);
    shape.lineTo(hw, 0);
    shape.lineTo(hw, height);
    shape.lineTo(-hw, height);
    shape.closePath();

    const extruded = new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: true,
      bevelThickness: 0.11,
      bevelSize: 0.09,
      bevelSegments: 3,
      curveSegments: 24,
    });
    extruded.translate(0, 0, -depth / 2);
    return extruded;
  }, [width, height, archWidth, archSpringY, depth]);

  useEffect(() => {
    return () => geo.dispose();
  }, [geo]);

  const keystoneY = archSpringY + archWidth / 2 + 0.16;

  return (
    <group position={position} rotation={rotation}>
      <mesh geometry={geo} material={material} castShadow receiveShadow />
      {/* Carved projecting keystone & molded top cornice */}
      <BeveledStoneBlock
        args={[0.42, 0.56, depth + 0.24]}
        position={[0, Math.min(height - 0.3, keystoneY), 0]}
        radius={0.06}
        material={material}
      />
      <BeveledStoneBlock
        args={[width + 0.26, 0.24, depth + 0.26]}
        position={[0, height + 0.06, 0]}
        radius={0.05}
        material={material}
      />
    </group>
  );
}

/** Recessed mullioned Mediterranean lantern window with warm interior depth */
export function ArchedLanternWindow({
  position,
  rotation = [0, 0, 0],
  width = 1.4,
  height = 2.4,
  emissiveColor = "#ffd08a",
  intensity = 1.4,
  frameMaterial,
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  width?: number;
  height?: number;
  emissiveColor?: string;
  intensity?: number;
  frameMaterial: THREE.Material;
}) {
  return (
    <group position={position} rotation={rotation}>
      {/* Glowing interior glass pane */}
      <mesh>
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial
          color="#ffe7bc"
          emissive={emissiveColor}
          emissiveIntensity={intensity}
          roughness={0.2}
        />
      </mesh>
      {/* Mullion bronze/stone crossbars */}
      <mesh position={[0, 0, 0.05]} material={frameMaterial}>
        <boxGeometry args={[0.09, height, 0.08]} />
      </mesh>
      <mesh position={[0, height * 0.1, 0.05]} material={frameMaterial}>
        <boxGeometry args={[width, 0.09, 0.08]} />
      </mesh>
      {/* Molded sill */}
      <BeveledStoneBlock
        args={[width + 0.35, 0.18, 0.28]}
        position={[0, -height / 2 - 0.08, 0.08]}
        radius={0.04}
        material={frameMaterial}
      />
    </group>
  );
}

export function ClassicalColumn({
  height = 4.6,
  radius = 0.3,
  position,
  material,
}: {
  height?: number;
  radius?: number;
  position: [number, number, number];
  material: THREE.Material;
}) {
  return (
    <group position={position}>
      <BeveledStoneBlock
        args={[radius * 2.75, 0.34, radius * 2.75]}
        position={[0, 0.17, 0]}
        radius={0.05}
        material={material}
      />
      <mesh position={[0, 0.42, 0]} material={material} receiveShadow>
        <cylinderGeometry args={[radius * 1.12, radius * 1.28, 0.22, 18]} />
      </mesh>
      <mesh
        position={[0, height / 2 + 0.12, 0]}
        material={material}
        castShadow
        receiveShadow
      >
        <cylinderGeometry args={[radius * 0.85, radius, height - 0.72, 16]} />
      </mesh>
      <mesh position={[0, height - 0.28, 0]} material={material} castShadow>
        <cylinderGeometry args={[radius * 1.34, radius * 0.88, 0.26, 18]} />
      </mesh>
      <BeveledStoneBlock
        args={[radius * 2.9, 0.2, radius * 2.9]}
        position={[0, height - 0.08, 0]}
        radius={0.04}
        material={material}
      />
    </group>
  );
}

export function SteppedStaircase({
  steps = 6,
  width = 5.4,
  totalHeight = 1.6,
  totalDepth = 3.2,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  material,
}: {
  steps?: number;
  width?: number;
  totalHeight?: number;
  totalDepth?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  material: THREE.Material;
}) {
  const stepH = totalHeight / steps;
  const stepD = totalDepth / steps;
  return (
    <group position={position} rotation={rotation}>
      {Array.from({ length: steps }, (_, i) => {
        const h = (i + 1) * stepH;
        const z = (steps - 1 - i) * stepD * 0.5;
        return (
          <BeveledStoneBlock
            key={i}
            args={[width + (steps - i) * 0.2, h, stepD + 0.1]}
            position={[0, h / 2, z]}
            radius={0.045}
            material={material}
          />
        );
      })}
    </group>
  );
}

export function StoneBalcony({
  width = 4.2,
  depth = 1.4,
  position,
  rotation = [0, 0, 0],
  material,
}: {
  width?: number;
  depth?: number;
  position: [number, number, number];
  rotation?: [number, number, number];
  material: THREE.Material;
}) {
  const balusters = 7;
  return (
    <group position={position} rotation={rotation}>
      <BeveledStoneBlock
        args={[width, 0.26, depth]}
        radius={0.06}
        material={material}
      />
      <BeveledStoneBlock
        args={[width, 0.15, 0.2]}
        position={[0, 0.96, depth / 2 - 0.12]}
        radius={0.04}
        material={material}
      />
      <BeveledStoneBlock
        args={[0.16, 0.15, depth]}
        position={[-width / 2 + 0.1, 0.96, 0]}
        radius={0.04}
        material={material}
      />
      <BeveledStoneBlock
        args={[0.16, 0.15, depth]}
        position={[width / 2 - 0.1, 0.96, 0]}
        radius={0.04}
        material={material}
      />
      {Array.from({ length: balusters }, (_, i) => {
        const x = -width / 2 + 0.28 + (i / (balusters - 1)) * (width - 0.56);
        return (
          <mesh
            key={i}
            position={[x, 0.52, depth / 2 - 0.12]}
            material={material}
          >
            <cylinderGeometry args={[0.06, 0.085, 0.78, 10]} />
          </mesh>
        );
      })}
    </group>
  );
}

export function AqueductBridge({
  start,
  end,
  archCount = 3,
  material,
}: {
  start: [number, number, number];
  end: [number, number, number];
  archCount?: number;
  material: THREE.Material;
}) {
  const { mid, length, angleY } = useMemo(() => {
    const dx = end[0] - start[0];
    const dz = end[2] - start[2];
    const len = Math.hypot(dx, dz);
    return {
      mid: [
        (start[0] + end[0]) / 2,
        (start[1] + end[1]) / 2,
        (start[2] + end[2]) / 2,
      ] as [number, number, number],
      length: len,
      angleY: Math.atan2(dx, dz),
    };
  }, [start, end]);

  const segLen = length / archCount;

  return (
    <group position={mid} rotation={[0, angleY, 0]}>
      <BeveledStoneBlock
        args={[2.3, 0.38, length]}
        position={[0, 3.6, 0]}
        radius={0.07}
        material={material}
      />
      <BeveledStoneBlock
        args={[0.22, 0.62, length]}
        position={[-1.02, 4.05, 0]}
        radius={0.05}
        material={material}
      />
      <BeveledStoneBlock
        args={[0.22, 0.62, length]}
        position={[1.02, 4.05, 0]}
        radius={0.05}
        material={material}
      />

      {Array.from({ length: archCount }, (_, i) => {
        const z = -length / 2 + segLen * (i + 0.5);
        return (
          <StoneArchFacade
            key={i}
            width={segLen}
            height={3.6}
            archWidth={segLen * 0.68}
            archSpringY={1.9}
            depth={1.85}
            material={material}
            position={[0, 0, z]}
            rotation={[0, Math.PI / 2, 0]}
          />
        );
      })}
    </group>
  );
}

const CORAL_PALETTE = ["#c9776a", "#d99d6e", "#76a28f", "#9276a3", "#c26c79"];

function CoralTrimInner({
  radius = 4.6,
  count = 6,
  seed = 1,
}: {
  radius?: number;
  count?: number;
  seed?: number;
}) {
  const { scene } = useGLTF("/models/coral-cluster.glb");

  const items = useMemo(() => {
    return Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * Math.PI * 2 + seed * 0.4;
      const r = radius + Math.sin(i * 2.1 + seed) * 0.55;
      const s = 0.72 + ((i + seed) % 3) * 0.25;
      const clone = scene.clone(true);
      const tint = CORAL_PALETTE[(i + seed) % CORAL_PALETTE.length];
      clone.traverse((c) => {
        if (c instanceof THREE.Mesh && c.name === "BranchingCoral") {
          c.material = new THREE.MeshStandardMaterial({
            color: tint,
            roughness: 0.84,
          });
        }
      });
      return { clone, x: Math.cos(angle) * r, z: Math.sin(angle) * r, angle, s };
    });
  }, [scene, radius, count, seed]);

  return (
    <group>
      {items.map((it, idx) => (
        <primitive
          key={idx}
          object={it.clone}
          position={[it.x, 0.05, it.z]}
          rotation={[0, it.angle, 0]}
          scale={it.s}
        />
      ))}
    </group>
  );
}

/** Organic .glb branching coral clinging naturally around stone building foundations */
export function CoralFoundationTrim(props: {
  radius?: number;
  count?: number;
  seed?: number;
}) {
  return (
    <Suspense fallback={null}>
      <CoralTrimInner {...props} />
    </Suspense>
  );
}
