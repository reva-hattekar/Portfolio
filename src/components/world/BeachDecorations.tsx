"use client";

import { Suspense, useEffect, useMemo } from "react";
import * as THREE from "three";
import { useGLTF } from "@react-three/drei";
import { getSeaGlassRoughnessMap } from "@/lib/textures";

/**
 * Shared exact beach sand surface elevation function so every shell, fragment,
 * instant photo, keychain, and keepsake bottle sits naturally flush or partially
 * embedded into the displaced sand with realistic shadows and zero floating.
 */
export function getBeachSandHeight(x: number, z: number): number {
  // Subtle natural ripples across the center; richer coastal mounds, ridges & depressions around the outer beach
  const distFromCenter = Math.hypot(x / 4.8, (z + 0.08) / 2.0);
  const centerSoften = Math.max(0, 1 - Math.pow(distFromCenter, 2.0));
  const moundMask = 1 - centerSoften * 0.85;

  // Gentle coastal dunes & accumulated sand patches (bounded cleanly within [-0.14, +0.16])
  const broadMounds =
    (Math.sin(x * 0.27 + z * 0.19 + 0.8) * 0.078 +
      Math.cos(x * 0.21 - z * 0.31 - 0.5) * 0.058) *
    moundMask;

  // Natural subtle wind-blown sand ripples catching oblique sunlight across the beach
  const windRidges =
    Math.sin(z * 1.65 + x * 0.28 + Math.sin(x * 0.45) * 0.85) * 0.022 +
    Math.cos(z * 2.85 - x * 0.38) * 0.009;

  // Subtle organic depressions
  const microDepressions =
    Math.sin(x * 0.82 + 1.4) * Math.cos(z * 0.92 - 0.6) * 0.024 * moundMask;

  return broadMounds + windRidges * (0.45 + 0.55 * moundMask) + microDepressions;
}

/** Local sand surface pitch/roll (radians) so keepsakes lie flush with the sloped sand */
export function getBeachSandTilt(x: number, z: number): [number, number] {
  const eps = 0.25;
  const dhdx = (getBeachSandHeight(x + eps, z) - getBeachSandHeight(x - eps, z)) / (2 * eps);
  const dhdz = (getBeachSandHeight(x, z + eps) - getBeachSandHeight(x, z - eps)) / (2 * eps);
  return [Math.atan(dhdz), -Math.atan(dhdx)];
}

/**
 * Small Instant Film Photograph (Polaroid) resting naturally on the beach sand,
 * featuring a serene hand-painted coastal sunset ocean memory & subtle paper curl.
 */
function InstantPhotograph({
  position,
  rotationY,
  tilt,
}: {
  position: [number, number, number];
  rotationY: number;
  tilt: [number, number];
}) {
  const photoTex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 304;
    const ctx = c.getContext("2d")!;

    // Warm slightly aged cream instant-film border
    ctx.fillStyle = "#f7f2e8";
    ctx.fillRect(0, 0, 256, 304);

    // Subtle paper grain around frame
    ctx.strokeStyle = "rgba(180, 165, 140, 0.35)";
    ctx.lineWidth = 2;
    ctx.strokeRect(2, 2, 252, 300);

    // Inner photograph (golden-hour pastel coastal horizon & calm sea)
    const px = 18;
    const py = 18;
    const pw = 220;
    const ph = 216;
    const skyGrad = ctx.createLinearGradient(0, py, 0, py + ph * 0.58);
    skyGrad.addColorStop(0, "#9ab7c9");
    skyGrad.addColorStop(0.55, "#e6c5b8");
    skyGrad.addColorStop(1, "#f2d6b3");
    ctx.fillStyle = skyGrad;
    ctx.fillRect(px, py, pw, ph * 0.58);

    // Soft setting sun
    ctx.fillStyle = "rgba(255, 245, 224, 0.85)";
    ctx.beginPath();
    ctx.arc(px + pw * 0.62, py + ph * 0.46, 18, 0, Math.PI * 2);
    ctx.fill();

    // Calm twilight ocean below horizon
    const seaGrad = ctx.createLinearGradient(0, py + ph * 0.56, 0, py + ph);
    seaGrad.addColorStop(0, "#3b7688");
    seaGrad.addColorStop(0.55, "#1f5368");
    seaGrad.addColorStop(1, "#d7c3a3");
    ctx.fillStyle = seaGrad;
    ctx.fillRect(px, py + ph * 0.56, pw, ph * 0.44);

    // Delicate white shoreline shimmer
    ctx.strokeStyle = "rgba(248, 245, 238, 0.72)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(px, py + ph * 0.84);
    ctx.quadraticCurveTo(px + pw * 0.5, py + ph * 0.80, px + pw, py + ph * 0.86);
    ctx.stroke();

    // Subtle glossy reflection diagonal across photo
    const gloss = ctx.createLinearGradient(px, py, px + pw, py + ph);
    gloss.addColorStop(0, "rgba(255,255,255,0.14)");
    gloss.addColorStop(0.4, "rgba(255,255,255,0)");
    ctx.fillStyle = gloss;
    ctx.fillRect(px, py, pw, ph);

    // Delicate handwritten note on bottom margin
    ctx.fillStyle = "#5c5349";
    ctx.font = "italic 18px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("by the sea", 128, 272);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }, []);

  useEffect(() => {
    return () => photoTex.dispose();
  }, [photoTex]);

  return (
    <group position={position} rotation={[tilt[0], rotationY, tilt[1]]}>
      {/* Slightly curled instant photograph card lying cleanly on the beach sand */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.92, 0.018, 1.1]} />
        <meshStandardMaterial
          map={photoTex}
          roughness={0.34}
          metalness={0.02}
        />
      </mesh>
    </group>
  );
}

/**
 * Cute, understated coastal pearl-and-shell brushed-gold keychain lying softly on the sand.
 */
function CoastalKeychain({
  position,
  rotationY,
  tilt,
}: {
  position: [number, number, number];
  rotationY: number;
  tilt: [number, number];
}) {
  return (
    <group position={position} rotation={[tilt[0], rotationY, tilt[1]]}>
      {/* Brushed warm gold split key ring */}
      <mesh position={[0, 0.025, 0]} rotation={[Math.PI / 2 - 0.08, 0, 0]} castShadow receiveShadow>
        <torusGeometry args={[0.16, 0.018, 12, 28]} />
        <meshStandardMaterial color="#d8b272" roughness={0.28} metalness={0.86} />
      </mesh>
      {/* Small connecting gold jump rings */}
      <mesh position={[0.17, 0.022, 0.06]} rotation={[Math.PI / 2, 0, 0.5]} castShadow>
        <torusGeometry args={[0.045, 0.01, 10, 18]} />
        <meshStandardMaterial color="#d8b272" roughness={0.28} metalness={0.86} />
      </mesh>
      <mesh position={[0.24, 0.022, 0.13]} rotation={[Math.PI / 2, 0, -0.4]} castShadow>
        <torusGeometry args={[0.045, 0.01, 10, 18]} />
        <meshStandardMaterial color="#d8b272" roughness={0.28} metalness={0.86} />
      </mesh>
      {/* Delicate iridescent blush-pearl charm */}
      <mesh position={[0.32, 0.055, 0.21]} castShadow receiveShadow>
        <sphereGeometry args={[0.072, 20, 16]} />
        <meshPhysicalMaterial
          color="#f7e6e1"
          roughness={0.18}
          metalness={0.08}
          clearcoat={0.9}
          clearcoatRoughness={0.14}
        />
      </mesh>
      {/* Tiny brushed-gold starfish/flower pendant charm */}
      <group position={[0.14, 0.026, 0.23]} rotation={[0, 0.4, 0]}>
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh
            key={i}
            rotation={[Math.PI / 2, 0, (i * Math.PI * 2) / 5]}
            position={[
              Math.sin((i * Math.PI * 2) / 5) * 0.048,
              0,
              Math.cos((i * Math.PI * 2) / 5) * 0.048,
            ]}
            castShadow
          >
            <coneGeometry args={[0.024, 0.095, 6]} />
            <meshStandardMaterial color="#dfb978" roughness={0.26} metalness={0.88} />
          </mesh>
        ))}
      </group>
      {/* Soft sage silk ribbon tag */}
      <mesh position={[-0.21, 0.014, -0.06]} rotation={[0, 0.35, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.26, 0.012, 0.085]} />
        <meshStandardMaterial color="#c9a7aa" roughness={0.78} />
      </mesh>
    </group>
  );
}

/**
 * Petite coastal apothecary glass keepsake vial with cork & tiny sea-lavender sprig
 * partially nestled in the sand (distinct from the underwater Resume Bottle).
 */
function KeepsakeGlassVial({
  position,
  rotationY,
}: {
  position: [number, number, number];
  rotationY: number;
}) {
  const { scene } = useGLTF("/models/message-bottle.glb");
  const scratchMap = useMemo(() => getSeaGlassRoughnessMap(), []);

  const vialClone = useMemo(() => {
    const clone = scene.clone(true);
    clone.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        if (child.name === "GlassBottle") {
          child.material = new THREE.MeshPhysicalMaterial({
            color: "#e6f2ef",
            transmission: 0.9,
            transparent: true,
            roughness: 0.14,
            roughnessMap: scratchMap,
            ior: 1.5,
            thickness: 0.3,
            clearcoat: 0.9,
          });
        } else if (child.name === "BottleCork") {
          child.material = new THREE.MeshStandardMaterial({
            color: "#9c7852",
            roughness: 0.92,
          });
        } else if (child.name === "ParchmentScroll") {
          // Delicate dried lavender/pearl tint inside the keepsake vial
          child.material = new THREE.MeshStandardMaterial({
            color: "#b7a9c9",
            roughness: 0.85,
          });
        } else if (child.name === "ScrollTwine") {
          child.material = new THREE.MeshStandardMaterial({
            color: "#d4b074",
            roughness: 0.6,
            metalness: 0.5,
          });
        }
      }
    });
    return clone;
  }, [scene, scratchMap]);

  return (
    <primitive
      object={vialClone}
      position={position}
      rotation={[1.42, rotationY, 0.25]}
      scale={0.34}
    />
  );
}

/**
 * Natural small shell clusters (spiral, scallop, auger) + delicate shell fragments
 * partially embedded into the sand in organic, asymmetric groupings.
 */
function NaturalShellClusters() {
  const spiral = useGLTF("/models/coastal-shell.glb");
  const scallop = useGLTF("/models/scallop-shell.glb");
  const auger = useGLTF("/models/auger-shell.glb");

  const shellSpecs = useMemo(
    () => [
      // Cluster 1 — Top-left near the instant photograph
      { kind: "scallop", x: -4.95, z: -1.15, scale: 0.28, sink: -0.02, rot: [0.18, 0.65, 0.12], color: "#ead9cb" },
      { kind: "auger", x: -3.45, z: -2.55, scale: 0.22, sink: -0.015, rot: [1.45, 0.85, 0.35], color: "#d8c3ab" },
      { kind: "spiral", x: -5.25, z: -1.65, scale: 0.026, sink: -0.02, rot: [0.42, 1.3, 0.18], color: "#e0cfbc" },
      // Cluster 2 — Bottom-left near the pearl keychain
      { kind: "scallop", x: -4.85, z: 2.35, scale: 0.24, sink: -0.02, rot: [-0.12, -1.1, 0.08], color: "#e6cfc5" },
      { kind: "auger", x: -3.25, z: 2.55, scale: 0.2, sink: -0.015, rot: [1.52, -0.6, -0.25], color: "#d5c0a8" },
      // Cluster 3 — Right flank near the petite glass keepsake vial
      { kind: "scallop", x: 4.55, z: -2.05, scale: 0.29, sink: -0.02, rot: [0.15, 2.3, -0.1], color: "#eddcd0" },
      { kind: "spiral", x: 5.15, z: -1.55, scale: 0.028, sink: -0.02, rot: [0.38, -0.7, 0.22], color: "#dcc8b3" },
      { kind: "auger", x: 4.95, z: 1.85, scale: 0.24, sink: -0.018, rot: [1.48, 2.2, 0.15], color: "#d3bea5" },
      { kind: "scallop", x: 4.35, z: 2.25, scale: 0.21, sink: -0.015, rot: [0.22, 0.4, -0.14], color: "#e9d7cc" },
    ],
    []
  );

  // Delicate tiny broken shell fragments nestled around the clusters
  const fragments = useMemo(
    () => [
      { x: -4.6, z: -0.9, s: 0.075, r: 0.4, col: "#efe3d5" },
      { x: -3.85, z: -2.35, s: 0.06, r: 1.8, col: "#e4cfc4" },
      { x: -4.3, z: 2.55, s: 0.07, r: 2.4, col: "#f0e6d9" },
      { x: -3.55, z: 1.85, s: 0.055, r: 0.9, col: "#e2cec0" },
      { x: 4.25, z: -1.7, s: 0.068, r: 1.2, col: "#efe2d4" },
      { x: 5.3, z: -1.2, s: 0.055, r: 2.9, col: "#e7d2c8" },
      { x: 4.65, z: 2.05, s: 0.062, r: 0.5, col: "#ede0d2" },
    ],
    []
  );

  const builtShells = useMemo(() => {
    return shellSpecs.map((sp) => {
      const src =
        sp.kind === "scallop"
          ? scallop.scene
          : sp.kind === "auger"
            ? auger.scene
            : spiral.scene;
      const clone = src.clone(true);
      clone.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.castShadow = true;
          child.receiveShadow = true;
          child.material = new THREE.MeshStandardMaterial({
            color: sp.color,
            roughness: 0.56,
            metalness: 0.04,
          });
        }
      });
      return { ...sp, obj: clone };
    });
  }, [shellSpecs, spiral.scene, scallop.scene, auger.scene]);

  return (
    <group>
      {builtShells.map((sh, i) => {
        const y = getBeachSandHeight(sh.x, sh.z) + sh.sink;
        return (
          <primitive
            key={i}
            object={sh.obj}
            position={[sh.x, y, sh.z]}
            rotation={sh.rot as [number, number, number]}
            scale={sh.scale}
          />
        );
      })}

      {/* Delicate tiny curved shell fragments */}
      {fragments.map((f, idx) => {
        const y = getBeachSandHeight(f.x, f.z) + 0.005;
        return (
          <mesh
            key={idx}
            position={[f.x, y, f.z]}
            rotation={[-Math.PI / 2 + 0.25, f.r, 0.18]}
            castShadow
            receiveShadow
          >
            <ringGeometry args={[f.s * 0.25, f.s, 7, 1, 0, Math.PI * 1.15]} />
            <meshStandardMaterial
              color={f.col}
              roughness={0.58}
              side={THREE.DoubleSide}
            />
          </mesh>
        );
      })}
    </group>
  );
}

/**
 * Curated, understated, subtly feminine beach composition leaving open breathing
 * room around the central "hi, I'm Reva" handwriting.
 */
export function BeachDecorations() {
  const photoY = getBeachSandHeight(-4.15, -1.75) + 0.032;
  const photoTilt = getBeachSandTilt(-4.15, -1.75);
  const keychainY = getBeachSandHeight(-4.1, 2.0) + 0.02;
  const keychainTilt = getBeachSandTilt(-4.1, 2.0);
  const vialY = getBeachSandHeight(4.55, -1.2) + 0.048;

  return (
    <group>
      <InstantPhotograph
        position={[-4.15, photoY, -1.75]}
        rotationY={0.28}
        tilt={photoTilt}
      />
      <CoastalKeychain
        position={[-4.1, keychainY, 2.0]}
        rotationY={-0.45}
        tilt={keychainTilt}
      />
      <Suspense fallback={null}>
        <KeepsakeGlassVial position={[4.55, vialY, -1.2]} rotationY={-0.62} />
        <NaturalShellClusters />
      </Suspense>
    </group>
  );
}
