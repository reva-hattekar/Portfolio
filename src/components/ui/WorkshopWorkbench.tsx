"use client";

import { Suspense, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { Html, OrbitControls, RoundedBox, useGLTF } from "@react-three/drei";
import type { PortfolioProject } from "@/types/world";

interface WorkshopWorkbenchProps {
  projects: PortfolioProject[];
  selectedSlug: string;
  onSelectProject: (slug: string) => void;
}

function WorkbenchArtifacts({
  projects,
  selectedSlug,
  onSelectProject,
}: WorkshopWorkbenchProps) {
  const { scene } = useGLTF("/models/robotics-artifact.glb");
  const armClone = useMemo(() => scene.clone(true), [scene]);
  const armRef = useRef<THREE.Group>(null);
  const sensorRef = useRef<THREE.Group>(null);
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);

  const first = projects[0];
  const second = projects[1];

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (armRef.current) {
      armRef.current.rotation.y = Math.sin(t * 0.65) * 0.45 + 0.35;
    }
    if (sensorRef.current) {
      sensorRef.current.rotation.y = t * 0.45;
    }
  });

  return (
    <group position={[0, -0.55, 0]}>
      {/* Heavy Weathered Limestone & Oxidized Timber Foundry Workbench */}
      <RoundedBox
        args={[5.6, 0.28, 2.5]}
        radius={0.06}
        position={[0, 0, 0]}
        receiveShadow
      >
        <meshStandardMaterial color="#8f7a60" roughness={0.84} metalness={0.08} />
      </RoundedBox>
      {/* Brass drafting border trim */}
      <mesh position={[0, 0.145, 1.18]}>
        <boxGeometry args={[5.45, 0.04, 0.08]} />
        <meshStandardMaterial color="#c49a52" roughness={0.34} metalness={0.82} />
      </mesh>
      {/* Stone table pedestals */}
      <RoundedBox args={[0.46, 1.35, 1.85]} radius={0.05} position={[-2.2, -0.8, 0]}>
        <meshStandardMaterial color="#736c61" roughness={0.9} />
      </RoundedBox>
      <RoundedBox args={[0.46, 1.35, 1.85]} radius={0.05} position={[2.2, -0.8, 0]}>
        <meshStandardMaterial color="#736c61" roughness={0.9} />
      </RoundedBox>

      {/* Artifact 1 — Robotic Manipulator on Left Brass Plinth */}
      {first && (
        <group
          position={[-1.35, 0.15, 0]}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHoveredSlug(first.slug);
          }}
          onPointerOut={() => setHoveredSlug(null)}
          onClick={(e) => {
            e.stopPropagation();
            onSelectProject(first.slug);
          }}
        >
          {/* Brass exhibition plinth */}
          <mesh position={[0, 0.08, 0]} receiveShadow>
            <cylinderGeometry args={[0.92, 1.0, 0.16, 28]} />
            <meshStandardMaterial
              color={selectedSlug === first.slug ? "#d6a85c" : "#6c7a74"}
              roughness={0.36}
              metalness={0.76}
            />
          </mesh>
          <group ref={armRef} position={[-0.18, 0.16, 0]} scale={0.76}>
            <primitive object={armClone} />
          </group>
          <Html position={[0, 1.92, 0]} center distanceFactor={6}>
            <button
              type="button"
              onClick={() => onSelectProject(first.slug)}
              className={`cursor-pointer whitespace-nowrap rounded-md border px-2.5 py-1 font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider shadow transition-all ${
                selectedSlug === first.slug || hoveredSlug === first.slug
                  ? "border-[#b58642] bg-[#f5ebd6] text-[#1e2d34]"
                  : "border-[#c99b52]/60 bg-[#122a38]/85 text-[#f5ebd6]"
              }`}
            >
              Exhibit I · Manipulator
            </button>
          </Html>
        </group>
      )}

      {/* Artifact 2 — Embedded Sensing Node on Right Brass Plinth */}
      {second && (
        <group
          position={[1.35, 0.15, 0]}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHoveredSlug(second.slug);
          }}
          onPointerOut={() => setHoveredSlug(null)}
          onClick={(e) => {
            e.stopPropagation();
            onSelectProject(second.slug);
          }}
        >
          <mesh position={[0, 0.08, 0]} receiveShadow>
            <cylinderGeometry args={[0.92, 1.0, 0.16, 28]} />
            <meshStandardMaterial
              color={selectedSlug === second.slug ? "#d6a85c" : "#6c7a74"}
              roughness={0.36}
              metalness={0.76}
            />
          </mesh>
          <group ref={sensorRef} position={[0, 0.56, 0]} scale={0.78}>
            <mesh castShadow>
              <cylinderGeometry args={[0.78, 0.86, 0.56, 8]} />
              <meshStandardMaterial color="#2f4d57" roughness={0.32} metalness={0.75} />
            </mesh>
            <mesh position={[0, 0.36, 0]}>
              <sphereGeometry args={[0.48, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
              <meshPhysicalMaterial
                color="#7be0de"
                roughness={0.12}
                metalness={0.1}
                transparent
                opacity={0.78}
              />
            </mesh>
            <mesh position={[0, 0.42, 0]}>
              <octahedronGeometry args={[0.2]} />
              <meshStandardMaterial
                color="#f2be72"
                emissive="#f2be72"
                emissiveIntensity={1.5}
              />
            </mesh>
            {[0, 1, 2, 3].map((i) => {
              const a = (i * Math.PI) / 2 + Math.PI / 4;
              return (
                <mesh key={i} position={[Math.cos(a) * 0.85, 0, Math.sin(a) * 0.85]}>
                  <cylinderGeometry args={[0.08, 0.08, 0.34, 10]} />
                  <meshStandardMaterial color="#cfa058" roughness={0.28} metalness={0.85} />
                </mesh>
              );
            })}
          </group>
          <Html position={[0, 1.72, 0]} center distanceFactor={6}>
            <button
              type="button"
              onClick={() => onSelectProject(second.slug)}
              className={`cursor-pointer whitespace-nowrap rounded-md border px-2.5 py-1 font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider shadow transition-all ${
                selectedSlug === second.slug || hoveredSlug === second.slug
                  ? "border-[#b58642] bg-[#f5ebd6] text-[#1e2d34]"
                  : "border-[#c99b52]/60 bg-[#122a38]/85 text-[#f5ebd6]"
              }`}
            >
              Exhibit II · Sensor Pod
            </button>
          </Html>
        </group>
      )}
    </group>
  );
}

/**
 * Physical 3D Foundry Workbench inside The Workshop.
 * Visitors can orbit the workbench and click any 3D hardware prototype
 * to open its parchment engineering dossier beside it.
 */
export function WorkshopWorkbench(props: WorkshopWorkbenchProps) {
  return (
    <div className="relative h-72 w-full overflow-hidden rounded-xl border-2 border-[#a88248]/50 bg-gradient-to-b from-[#0d2a3a] to-[#081c28] shadow-inner sm:h-80">
      <Canvas shadows dpr={[1, 1.5]} camera={{ position: [0, 1.85, 4.8], fov: 40 }}>
        <ambientLight intensity={0.68} color="#d6eef2" />
        <spotLight
          position={[0, 5.5, 3.2]}
          angle={0.7}
          penumbra={0.65}
          intensity={34}
          color="#ffe3b5"
          castShadow
        />
        <pointLight position={[-3.2, 2.2, -1.8]} intensity={10} color="#6fd4d0" />
        <pointLight position={[3.2, 2.2, -1.8]} intensity={10} color="#e6a960" />
        <Suspense fallback={null}>
          <WorkbenchArtifacts {...props} />
        </Suspense>
        <OrbitControls
          enablePan={false}
          minDistance={3.2}
          maxDistance={7.0}
          minPolarAngle={0.45}
          maxPolarAngle={Math.PI * 0.48}
        />
      </Canvas>
      <div className="pointer-events-none absolute right-3 bottom-2.5 left-3 flex flex-wrap items-center justify-between gap-2 font-[family-name:var(--font-mono)] text-[10px] text-[#e8d9bd]">
        <span className="rounded bg-[#0a212e]/85 px-2.5 py-1 border border-[#c99b52]/35">
          Click any 3D model on the workbench to inspect its dossier
        </span>
        <span className="rounded bg-[#0a212e]/85 px-2.5 py-1 border border-[#c99b52]/35">
          Drag to orbit · Scroll to zoom
        </span>
      </div>
    </div>
  );
}
