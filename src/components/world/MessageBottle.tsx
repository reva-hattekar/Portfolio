"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { Html, useGLTF } from "@react-three/drei";
import { getSeaGlassRoughnessMap } from "@/lib/textures";

interface MessageBottleProps {
  isOpening: boolean;
  onTriggerOpen: () => void;
  onAnimationReady: () => void;
  showPrompt: boolean;
  reducedMotion: boolean;
}

/**
 * Underwater Resume Message in a Bottle located inside the Sunken City.
 * Rests horizontally on a weathered travertine stone ledge beside the plaza,
 * gently rocking with the underwater current.
 * On click: floats closer to the camera, cork pops out, rolled parchment emerges
 * and opens Reva's original PDF resume viewer.
 */
export function MessageBottle({
  isOpening,
  onTriggerOpen,
  onAnimationReady,
  showPrompt,
  reducedMotion,
}: MessageBottleProps) {
  const { camera } = useThree();
  const { scene } = useGLTF("/models/message-bottle.glb");
  const rootRef = useRef<THREE.Group>(null);
  const animProgressRef = useRef(0);
  const notifiedRef = useRef(false);
  const [hovered, setHovered] = useState(false);

  const seaGlassScratch = useMemo(() => getSeaGlassRoughnessMap(), []);

  // Natural resting coordinates on a carved underwater stone ledge near the plaza & Library
  const restPos = useMemo(() => new THREE.Vector3(7.6, -56.68, 7.2), []);
  const targetApproachPos = useMemo(() => new THREE.Vector3(), []);
  const camForward = useMemo(() => new THREE.Vector3(), []);
  const desiredWorldPos = useMemo(() => new THREE.Vector3(), []);

  const { clonedScene, corkNode, scrollNode, twineNode } = useMemo(() => {
    const clone = scene.clone(true);
    let cork: THREE.Object3D | null = null;
    let scroll: THREE.Object3D | null = null;
    let twine: THREE.Object3D | null = null;

    clone.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        if (child.name === "GlassBottle") {
          child.material = new THREE.MeshPhysicalMaterial({
            color: "#c5ebe6",
            transmission: 0.92,
            opacity: 1,
            transparent: true,
            roughness: 0.14,
            roughnessMap: seaGlassScratch,
            metalness: 0.03,
            ior: 1.52,
            thickness: 0.45,
            clearcoat: 0.9,
            clearcoatRoughness: 0.12,
            attenuationColor: new THREE.Color("#7ac7be"),
            attenuationDistance: 1.5,
          });
        } else if (child.name === "BottleCork") {
          cork = child;
          child.material = new THREE.MeshStandardMaterial({
            color: "#9a744d",
            roughness: 0.94,
          });
        } else if (child.name === "ParchmentScroll") {
          scroll = child;
          child.material = new THREE.MeshStandardMaterial({
            color: "#efe2c6",
            roughness: 0.85,
            emissive: "#f2be72",
            emissiveIntensity: 0.16,
          });
        } else if (child.name === "ScrollTwine") {
          twine = child;
          child.material = new THREE.MeshStandardMaterial({
            color: "#8e4438",
            roughness: 0.84,
          });
        }
      }
    });

    return {
      clonedScene: clone,
      corkNode: cork as THREE.Object3D | null,
      scrollNode: scroll as THREE.Object3D | null,
      twineNode: twine as THREE.Object3D | null,
    };
  }, [scene, seaGlassScratch]);

  useEffect(() => {
    if (!isOpening) {
      notifiedRef.current = false;
    } else if (reducedMotion) {
      animProgressRef.current = 1;
      if (!notifiedRef.current) {
        notifiedRef.current = true;
        onAnimationReady();
      }
    }
  }, [isOpening, reducedMotion, onAnimationReady]);

  useEffect(() => {
    document.body.style.cursor = hovered ? "pointer" : "auto";
    return () => {
      document.body.style.cursor = "auto";
    };
  }, [hovered]);

  useFrame(({ clock }, rawDelta) => {
    const dt = Math.min(0.05, rawDelta);
    const t = reducedMotion ? 0 : clock.getElapsedTime();

    const targetP = isOpening ? 1 : 0;
    const speed = isOpening ? 0.68 : 1.35;
    if (animProgressRef.current < targetP) {
      animProgressRef.current = Math.min(1, animProgressRef.current + dt * speed);
    } else if (animProgressRef.current > targetP) {
      animProgressRef.current = Math.max(0, animProgressRef.current - dt * speed);
    }

    const p = animProgressRef.current;
    if (isOpening && p >= 0.88 && !notifiedRef.current) {
      notifiedRef.current = true;
      onAnimationReady();
    }

    const floatP = THREE.MathUtils.smoothstep(p, 0.0, 0.45);
    const corkP = THREE.MathUtils.smoothstep(p, 0.30, 0.72);
    const scrollP = THREE.MathUtils.smoothstep(p, 0.50, 0.98);

    if (rootRef.current) {
      // Gently float closer to the active camera when clicked
      camera.getWorldDirection(camForward);
      targetApproachPos
        .copy(camera.position)
        .addScaledVector(camForward, 3.6);
      targetApproachPos.y -= 0.45;

      // Subtle underwater current bob while resting horizontally on the stone ledge
      const currentBobY = Math.sin(t * 1.35) * 0.055;
      const currentRock = Math.sin(t * 0.95) * 0.07;

      desiredWorldPos.copy(restPos);
      desiredWorldPos.y += currentBobY + (hovered && !isOpening ? 0.14 : 0);
      desiredWorldPos.lerp(targetApproachPos, floatP);

      rootRef.current.position.copy(desiredWorldPos);
      rootRef.current.rotation.set(
        THREE.MathUtils.lerp(Math.PI * 0.48 + currentRock, 0.18, floatP),
        THREE.MathUtils.lerp(-0.55 + Math.cos(t * 0.7) * 0.05, t * 0.25, floatP),
        THREE.MathUtils.lerp(0.14, 0.0, floatP)
      );
    }

    if (corkNode) {
      corkNode.position.set(corkP * 0.45, corkP * 0.82, corkP * 0.14);
      corkNode.rotation.set(corkP * 0.85, corkP * 1.3, corkP * 0.55);
    }

    if (scrollNode) {
      scrollNode.position.set(0, scrollP * 1.28, 0);
      scrollNode.scale.set(
        1 + scrollP * 0.65,
        1 + scrollP * 0.18,
        1 + scrollP * 0.25
      );
    }

    if (twineNode) {
      twineNode.position.set(0, scrollP * 1.28, 0);
      twineNode.scale.setScalar(Math.max(0.01, 1 - scrollP * 0.95));
    }
  });

  return (
    <group>
      {/* Carved Weathered Stone Ledge resting on the Plaza Edge */}
      <mesh position={[7.6, -57.45, 7.2]} rotation={[0, -0.55, 0]} receiveShadow castShadow>
        <boxGeometry args={[2.5, 0.85, 1.35]} />
        <meshStandardMaterial color="#8f897d" roughness={0.9} metalness={0.05} />
      </mesh>
      {/* Warm underwater lantern highlight catching the glass bottle */}
      <pointLight
        position={[7.6, -55.8, 7.2]}
        color="#a6ebe4"
        intensity={hovered ? 8 : 4.2}
        distance={7.5}
      />

      {/* Realistic-scale underwater sea-glass bottle */}
      <group
        ref={rootRef}
        position={[restPos.x, restPos.y, restPos.z]}
        scale={0.62}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={() => setHovered(false)}
        onClick={(e) => {
          e.stopPropagation();
          onTriggerOpen();
        }}
      >
        <primitive object={clonedScene} />

        {showPrompt && !isOpening && (
          <Html
            position={[0, 1.9, 0]}
            center
            distanceFactor={24}
            zIndexRange={[15, 0]}
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onTriggerOpen();
              }}
              className={`cursor-pointer whitespace-nowrap rounded-lg border px-2.5 py-1 backdrop-blur-md transition-all ${
                hovered
                  ? "scale-105 border-[#d8b16a] bg-[#f4ead6]/95 text-[#1f2c33] shadow-lg"
                  : "border-[#c99b52]/55 bg-[#092231]/80 text-[#f4ead6] hover:bg-[#f4ead6]/95 hover:text-[#1f2c33]"
              }`}
            >
              <span className="font-[family-name:var(--font-serif)] text-xs italic font-semibold">
                Message in a Bottle
              </span>
              <span className="font-[family-name:var(--font-mono)] text-[9.5px] uppercase tracking-wider opacity-80">
                {" "}· Resume
              </span>
            </button>
          </Html>
        )}
      </group>
    </group>
  );
}
