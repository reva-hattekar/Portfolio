"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Html, useGLTF } from "@react-three/drei";
import { CITY_BUILDINGS } from "@/data/portfolio";
import type { BuildingConfig, BuildingId } from "@/types/world";
import { getCeramicMosaicPBR, getTravertinePBR } from "@/lib/textures";
import { CITY_FLOOR_Y } from "@/lib/journeyTimeline";
import {
  AqueductBridge,
  ArchedLanternWindow,
  BeveledStoneBlock,
  ClassicalColumn,
  CoralFoundationTrim,
  SteppedStaircase,
  StoneArchFacade,
  StoneBalcony,
} from "@/components/world/ArchitecturalElements";
import { MessageBottle } from "@/components/world/MessageBottle";

interface SunkenCityProps {
  activeBuilding: BuildingId | null;
  onSelectBuilding: (id: BuildingId) => void;
  showLabels: boolean;
  reducedMotion: boolean;
  bottleOpening: boolean;
  onOpenBottle: () => void;
  onBottleAnimationReady: () => void;
}

function AncientPlazaRotunda() {
  const { scene } = useGLTF("/models/mediterranean-rotunda.glb");
  const cloned = useMemo(() => scene.clone(), [scene]);
  return (
    <primitive
      object={cloned}
      position={[0, CITY_FLOOR_Y + 0.1, 0]}
      scale={0.82}
    />
  );
}

function BuildingBeacon({
  config,
  hovered,
  isActive,
  showLabels,
  yOffset = 9.5,
  onSelect,
}: {
  config: BuildingConfig;
  hovered: boolean;
  isActive: boolean;
  showLabels: boolean;
  yOffset?: number;
  onSelect: () => void;
}) {
  if (!showLabels) return null;
  return (
    <Html
      position={[0, yOffset, 0]}
      center
      distanceFactor={30}
      zIndexRange={[15, 0]}
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
        className={`group flex flex-col items-center rounded-xl border px-3.5 py-1.5 backdrop-blur-md transition-all duration-200 cursor-pointer whitespace-nowrap ${
          hovered || isActive
            ? "scale-105 border-[#d8b16a] bg-[#f4ead6]/95 text-[#1f2c33] shadow-[0_0_24px_rgba(242,190,114,0.4)]"
            : "border-[#c99b52]/55 bg-[#092231]/78 text-[#f4ead6] hover:border-[#d8b16a] hover:bg-[#f4ead6]/95 hover:text-[#1f2c33]"
        }`}
      >
        <span className="font-[family-name:var(--font-serif)] text-sm font-semibold tracking-wide">
          {config.name}
        </span>
        <span className="font-[family-name:var(--font-mono)] text-[9.5px] uppercase tracking-[0.12em] opacity-80">
          {config.tagline.split(",")[0]} · Enter ↗
        </span>
      </button>
    </Html>
  );
}

/**
 * Sunken Mediterranean-Marine Civilization centered directly beneath the vertical
 * descent shaft at (0, -58, 0), preserving all five distinct architectural landmarks,
 * inlaid compass plaza, arched aqueduct bridges, organic coral overgrowth, and housing
 * the underwater Resume Message in a Bottle on a stone plaza ledge.
 */
export default function SunkenCity({
  activeBuilding,
  onSelectBuilding,
  showLabels,
  reducedMotion,
  bottleOpening,
  onOpenBottle,
  onBottleAnimationReady,
}: SunkenCityProps) {
  const [hoveredId, setHoveredId] = useState<BuildingId | null>(null);
  const astrolabeRef = useRef<THREE.Group>(null);
  const beaconRingsRef = useRef<THREE.Group>(null);

  const travertinePBR = useMemo(() => getTravertinePBR(3), []);
  const ceramicPBR = useMemo(() => getCeramicMosaicPBR(4), []);

  const materials = useMemo(() => {
    const stone = new THREE.MeshStandardMaterial({
      color: "#d4cab6",
      map: travertinePBR.map,
      normalMap: travertinePBR.normalMap,
      normalScale: new THREE.Vector2(1.05, 1.05),
      roughnessMap: travertinePBR.roughnessMap,
      roughness: 0.85,
      metalness: 0.05,
    });

    const darkStone = new THREE.MeshStandardMaterial({
      color: "#969083",
      map: travertinePBR.map,
      normalMap: travertinePBR.normalMap,
      roughness: 0.9,
      metalness: 0.06,
    });

    const ceramic = new THREE.MeshStandardMaterial({
      color: "#77b5ba",
      map: ceramicPBR.map,
      normalMap: ceramicPBR.normalMap,
      roughnessMap: ceramicPBR.roughnessMap,
      roughness: 0.32,
      metalness: 0.16,
    });

    const bronze = new THREE.MeshStandardMaterial({
      color: "#698273",
      roughness: 0.34,
      metalness: 0.78,
    });

    const seaGlass = new THREE.MeshPhysicalMaterial({
      color: "#7ad6da",
      roughness: 0.14,
      metalness: 0.08,
      transmission: 0.52,
      transparent: true,
      opacity: 0.78,
    });

    return { stone, darkStone, ceramic, bronze, seaGlass };
  }, [travertinePBR, ceramicPBR]);

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [materials]);

  useEffect(() => {
    document.body.style.cursor = hoveredId ? "pointer" : "auto";
    return () => {
      document.body.style.cursor = "auto";
    };
  }, [hoveredId]);

  useFrame(({ clock }) => {
    if (reducedMotion) return;
    const t = clock.getElapsedTime();
    if (astrolabeRef.current) {
      astrolabeRef.current.rotation.y = t * 0.25;
      astrolabeRef.current.rotation.x = Math.sin(t * 0.4) * 0.22;
    }
    if (beaconRingsRef.current) {
      const s = 1 + ((t * 0.35) % 1) * 0.9;
      beaconRingsRef.current.scale.set(s, 1, s);
    }
  });

  const byId = (id: BuildingId) => CITY_BUILDINGS.find((b) => b.id === id)!;
  const workshop = byId("workshop");
  const innovation = byId("innovation");
  const library = byId("library");
  const gallery = byId("gallery");
  const tower = byId("tower");

  const bindInteractive = (id: BuildingId) => ({
    onPointerOver: (e: { stopPropagation: () => void }) => {
      e.stopPropagation();
      setHoveredId(id);
    },
    onPointerOut: () => setHoveredId((curr) => (curr === id ? null : curr)),
    onClick: (e: { stopPropagation: () => void }) => {
      e.stopPropagation();
      onSelectBuilding(id);
    },
  });

  return (
    <group>
      {/* SOUTH ENTRANCE GATEWAY ARCHES framing the plaza perimeter */}
      <group position={[0, CITY_FLOOR_Y, 24]}>
        <StoneArchFacade
          width={15}
          height={9.2}
          archWidth={9.2}
          archSpringY={4.4}
          depth={1.6}
          material={materials.stone}
        />
        <ClassicalColumn position={[-6.4, 0, 1.2]} height={7.8} radius={0.44} material={materials.stone} />
        <ClassicalColumn position={[6.4, 0, 1.2]} height={7.8} radius={0.44} material={materials.stone} />
        <CoralFoundationTrim radius={6.8} count={6} seed={11} />
      </group>

      {/* CENTRAL SUNKEN COMPASS PLAZA centered directly at (0, -58, 0) */}
      <group position={[0, CITY_FLOOR_Y, 0]}>
        <mesh receiveShadow>
          <cylinderGeometry args={[17.2, 19.0, 0.72, 48]} />
          <meshStandardMaterial
            map={ceramicPBR.map}
            normalMap={ceramicPBR.normalMap}
            roughness={0.5}
            color="#9ac2c4"
          />
        </mesh>
        <mesh position={[0, 0.39, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <ringGeometry args={[9.2, 11.2, 56]} />
          <meshStandardMaterial color="#dfd3bd" roughness={0.82} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.41, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[14.8, 15.6, 56]} />
          <meshStandardMaterial color="#b38a52" roughness={0.45} metalness={0.62} />
        </mesh>
        {[0, 1, 2, 3, 4].map((ray) => {
          const ang = -Math.PI * 0.8 + ray * (Math.PI * 0.4);
          return (
            <mesh
              key={ray}
              position={[Math.cos(ang) * 13.0, 0.38, Math.sin(ang) * 13.0]}
              rotation={[0, -ang, 0]}
              material={materials.stone}
              receiveShadow
            >
              <boxGeometry args={[8.5, 0.14, 1.6]} />
            </mesh>
          );
        })}
      </group>

      {/* Ancient Submerged Rotunda Shrine (.glb) in the Plaza Heart */}
      <Suspense fallback={null}>
        <AncientPlazaRotunda />
      </Suspense>

      {/* Underwater Resume Message in a Bottle resting on a carved stone plaza ledge */}
      <Suspense fallback={null}>
        <MessageBottle
          isOpening={bottleOpening}
          onTriggerOpen={onOpenBottle}
          onAnimationReady={onBottleAnimationReady}
          showPrompt={showLabels}
          reducedMotion={reducedMotion}
        />
      </Suspense>

      {/* ARCHED STONE AQUEDUCT BRIDGES LINKING DISTRICTS */}
      <AqueductBridge start={[-19, CITY_FLOOR_Y, 1]} end={[-12, CITY_FLOOR_Y, -12]} archCount={2} material={materials.darkStone} />
      <AqueductBridge start={[-10, CITY_FLOOR_Y, -18]} end={[-4, CITY_FLOOR_Y, -22]} archCount={2} material={materials.darkStone} />
      <AqueductBridge start={[4, CITY_FLOOR_Y, -22]} end={[12, CITY_FLOOR_Y, -17]} archCount={2} material={materials.darkStone} />
      <AqueductBridge start={[17, CITY_FLOOR_Y, -11]} end={[21, CITY_FLOOR_Y, 1]} archCount={2} material={materials.darkStone} />

      {/* 1. THE WORKSHOP — Octagonal Bronze-Domed Foundry */}
      <group
        position={workshop.position}
        rotation={[0, 1.35, 0]}
        {...bindInteractive("workshop")}
      >
        <mesh position={[0, 0.6, 0]} material={materials.darkStone} receiveShadow>
          <cylinderGeometry args={[6.4, 7.2, 1.2, 8]} />
        </mesh>
        <SteppedStaircase steps={4} width={3.8} totalHeight={1.2} totalDepth={2.4} position={[0, 0, 6.2]} material={materials.stone} />
        <mesh position={[0, 4.1, 0]} material={materials.stone} castShadow receiveShadow>
          <cylinderGeometry args={[5.1, 5.4, 5.8, 8]} />
        </mesh>
        <StoneArchFacade width={4.6} height={5.6} archWidth={2.5} archSpringY={2.8} depth={1.0} position={[0, 1.2, 4.9]} material={materials.stone} />
        <ArchedLanternWindow
          position={[0, 3.2, 4.7]}
          width={2.3}
          height={3.6}
          emissiveColor={workshop.emissiveColor}
          intensity={hoveredId === "workshop" ? 2.4 : 1.35}
          frameMaterial={materials.bronze}
        />
        <StoneBalcony width={4.2} depth={1.3} position={[0, 6.7, 5.1]} material={materials.stone} />
        <mesh position={[0, 7.0, 0]} material={materials.bronze} castShadow>
          <sphereGeometry args={[4.4, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
        </mesh>
        <group ref={astrolabeRef} position={[0, 12.2, 0]}>
          <mesh material={materials.bronze}>
            <torusGeometry args={[1.45, 0.09, 10, 32]} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0.5, 0]} material={materials.bronze}>
            <torusGeometry args={[1.08, 0.07, 10, 28]} />
          </mesh>
          <mesh>
            <octahedronGeometry args={[0.38]} />
            <meshStandardMaterial color="#ffd694" emissive="#f2b866" emissiveIntensity={1.6} />
          </mesh>
        </group>
        <pointLight position={[0, 3.6, 6.2]} color={workshop.emissiveColor} intensity={hoveredId === "workshop" ? 20 : 12} distance={22} />
        <CoralFoundationTrim radius={6.8} count={6} seed={1} />
        <BuildingBeacon config={workshop} hovered={hoveredId === "workshop"} isActive={activeBuilding === "workshop"} showLabels={showLabels} yOffset={14.5} onSelect={() => onSelectBuilding("workshop")} />
      </group>

      {/* 2. THE INNOVATION CENTRE — Tiered Glass & Limestone Observatory */}
      <group
        position={innovation.position}
        rotation={[0, 0.52, 0]}
        {...bindInteractive("innovation")}
      >
        <mesh position={[0, 0.7, 0]} material={materials.darkStone} receiveShadow>
          <cylinderGeometry args={[6.6, 7.4, 1.4, 28]} />
        </mesh>
        <SteppedStaircase steps={5} width={4.4} totalHeight={1.4} totalDepth={2.8} position={[0, 0, 6.6]} material={materials.stone} />
        {Array.from({ length: 10 }, (_, i) => {
          const a = (i / 10) * Math.PI * 2;
          return (
            <ClassicalColumn key={i} position={[Math.cos(a) * 5.2, 1.4, Math.sin(a) * 5.2]} height={5.4} radius={0.32} material={materials.stone} />
          );
        })}
        <mesh position={[0, 4.1, 0]} material={materials.seaGlass}>
          <cylinderGeometry args={[3.9, 4.1, 5.2, 28]} />
        </mesh>
        <mesh position={[0, 4.2, 0]}>
          <icosahedronGeometry args={[1.9, 1]} />
          <meshStandardMaterial color="#98f2ef" emissive={innovation.emissiveColor} emissiveIntensity={hoveredId === "innovation" ? 2.2 : 1.15} wireframe />
        </mesh>
        <mesh position={[0, 7.05, 0]} material={materials.stone} castShadow>
          <cylinderGeometry args={[5.6, 5.5, 0.7, 28]} />
        </mesh>
        <mesh position={[0, 7.4, 0]} material={materials.seaGlass}>
          <sphereGeometry args={[4.6, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
        </mesh>
        {[0, 1, 2, 3].map((r) => (
          <mesh key={r} position={[0, 7.4, 0]} rotation={[0, (r * Math.PI) / 4, 0]} material={materials.bronze}>
            <torusGeometry args={[4.64, 0.1, 8, 28, Math.PI]} />
          </mesh>
        ))}
        <pointLight position={[0, 4.6, 4.8]} color={innovation.emissiveColor} intensity={hoveredId === "innovation" ? 22 : 12} distance={22} />
        <CoralFoundationTrim radius={7.1} count={6} seed={2} />
        <BuildingBeacon config={innovation} hovered={hoveredId === "innovation"} isActive={activeBuilding === "innovation"} showLabels={showLabels} yOffset={13.5} onSelect={() => onSelectBuilding("innovation")} />
      </group>

      {/* 3. THE LIBRARY — Grand Mediterranean Colonnaded Acropolis */}
      <group position={library.position} {...bindInteractive("library")}>
        <BeveledStoneBlock args={[14.8, 2.0, 10.6]} position={[0, 1.0, 0]} radius={0.14} material={materials.darkStone} />
        <SteppedStaircase steps={6} width={8.4} totalHeight={2.0} totalDepth={4.0} position={[0, 0, 6.2]} material={materials.stone} />
        <StoneArchFacade width={4.6} height={6.8} archWidth={2.9} archSpringY={3.6} depth={0.95} position={[-4.5, 2.0, 4.4]} material={materials.stone} />
        <StoneArchFacade width={4.8} height={7.2} archWidth={3.1} archSpringY={3.9} depth={1.05} position={[0, 2.0, 4.6]} material={materials.stone} />
        <StoneArchFacade width={4.6} height={6.8} archWidth={2.9} archSpringY={3.6} depth={0.95} position={[4.5, 2.0, 4.4]} material={materials.stone} />
        <BeveledStoneBlock args={[13.2, 6.8, 7.6]} position={[0, 5.4, -0.6]} radius={0.16} material={materials.stone} />
        <ArchedLanternWindow position={[-4.4, 4.7, 3.32]} width={2.6} height={3.8} emissiveColor={library.emissiveColor} intensity={hoveredId === "library" ? 2.2 : 1.15} frameMaterial={materials.bronze} />
        <ArchedLanternWindow position={[0, 4.9, 3.36]} width={2.9} height={4.2} emissiveColor={library.emissiveColor} intensity={hoveredId === "library" ? 2.4 : 1.25} frameMaterial={materials.bronze} />
        <ArchedLanternWindow position={[4.4, 4.7, 3.32]} width={2.6} height={3.8} emissiveColor={library.emissiveColor} intensity={hoveredId === "library" ? 2.2 : 1.15} frameMaterial={materials.bronze} />
        <StoneBalcony width={5.8} depth={1.5} position={[0, 8.9, 4.6]} material={materials.stone} />
        <BeveledStoneBlock args={[14.4, 0.78, 9.2]} position={[0, 9.2, -0.4]} radius={0.12} material={materials.stone} />
        <mesh position={[0, 9.5, -0.4]} material={materials.ceramic} castShadow>
          <sphereGeometry args={[4.4, 32, 18, 0, Math.PI * 2, 0, Math.PI * 0.52]} />
        </mesh>
        <mesh position={[0, 14.1, -0.4]} material={materials.bronze}>
          <cylinderGeometry args={[0.08, 0.28, 1.3, 14]} />
        </mesh>
        <pointLight position={[0, 5.5, 6.2]} color={library.emissiveColor} intensity={hoveredId === "library" ? 24 : 14} distance={26} />
        <CoralFoundationTrim radius={8.2} count={7} seed={3} />
        <BuildingBeacon config={library} hovered={hoveredId === "library"} isActive={activeBuilding === "library"} showLabels={showLabels} yOffset={15.6} onSelect={() => onSelectBuilding("library")} />
      </group>

      {/* 4. THE PROJECT GALLERY — Twin-Arched Sea-Glass Pavilion */}
      <group
        position={gallery.position}
        rotation={[0, -0.55, 0]}
        {...bindInteractive("gallery")}
      >
        <BeveledStoneBlock args={[11.4, 1.4, 8.4]} position={[0, 0.7, 0]} radius={0.12} material={materials.darkStone} />
        <SteppedStaircase steps={4} width={5.6} totalHeight={1.4} totalDepth={2.6} position={[0, 0, 4.9]} material={materials.stone} />
        <StoneArchFacade width={5.2} height={6.4} archWidth={3.4} archSpringY={3.2} depth={1.0} position={[-2.6, 1.4, 3.4]} material={materials.stone} />
        <StoneArchFacade width={5.2} height={6.4} archWidth={3.4} archSpringY={3.2} depth={1.0} position={[2.6, 1.4, 3.4]} material={materials.stone} />
        <mesh position={[0, 4.6, -0.2]} material={materials.seaGlass}>
          <boxGeometry args={[9.6, 6.2, 6.2]} />
        </mesh>
        <ArchedLanternWindow position={[-2.6, 4.2, 2.7]} width={3.1} height={3.9} emissiveColor={gallery.emissiveColor} intensity={hoveredId === "gallery" ? 2.2 : 1.15} frameMaterial={materials.bronze} />
        <ArchedLanternWindow position={[2.6, 4.2, 2.7]} width={3.1} height={3.9} emissiveColor={gallery.emissiveColor} intensity={hoveredId === "gallery" ? 2.2 : 1.15} frameMaterial={materials.bronze} />
        <mesh position={[0, 7.8, -0.2]} rotation={[0, 0, Math.PI / 2]} material={materials.ceramic} castShadow>
          <cylinderGeometry args={[3.3, 3.3, 10.6, 24, 1, false, 0, Math.PI]} />
        </mesh>
        <pointLight position={[0, 4.8, 5.2]} color={gallery.emissiveColor} intensity={hoveredId === "gallery" ? 22 : 12} distance={22} />
        <CoralFoundationTrim radius={6.8} count={6} seed={4} />
        <BuildingBeacon config={gallery} hovered={hoveredId === "gallery"} isActive={activeBuilding === "gallery"} showLabels={showLabels} yOffset={12.4} onSelect={() => onSelectBuilding("gallery")} />
      </group>

      {/* 5. THE COMMUNICATION TOWER — Coastal Limestone Lighthouse */}
      <group
        position={tower.position}
        rotation={[0, -1.35, 0]}
        {...bindInteractive("tower")}
      >
        <mesh position={[0, 0.9, 0]} material={materials.darkStone} receiveShadow>
          <cylinderGeometry args={[5.0, 5.8, 1.8, 12]} />
        </mesh>
        <SteppedStaircase steps={5} width={3.2} totalHeight={1.8} totalDepth={2.5} position={[0, 0, 5.4]} material={materials.stone} />
        <mesh position={[0, 6.6, 0]} material={materials.stone} castShadow receiveShadow>
          <cylinderGeometry args={[2.45, 3.45, 9.8, 20]} />
        </mesh>
        {Array.from({ length: 14 }, (_, i) => {
          const a = (i / 14) * Math.PI * 2.2;
          const r = 3.5 - i * 0.06;
          return (
            <BeveledStoneBlock
              key={i}
              args={[1.15, 0.26, 0.65]}
              position={[Math.cos(a) * r, 2.2 + i * 0.65, Math.sin(a) * r]}
              rotation={[0, -a, 0]}
              radius={0.05}
              material={materials.darkStone}
            />
          );
        })}
        <mesh position={[0, 11.7, 0]} material={materials.stone}>
          <cylinderGeometry args={[3.35, 2.65, 0.55, 20]} />
        </mesh>
        {Array.from({ length: 6 }, (_, i) => {
          const a = (i / 6) * Math.PI * 2;
          return (
            <ClassicalColumn key={i} position={[Math.cos(a) * 2.35, 11.9, Math.sin(a) * 2.35]} height={3.0} radius={0.18} material={materials.stone} />
          );
        })}
        <mesh position={[0, 13.4, 0]}>
          <sphereGeometry args={[1.15, 24, 18]} />
          <meshStandardMaterial color="#d2ecff" emissive={tower.emissiveColor} emissiveIntensity={hoveredId === "tower" ? 3.2 : 2.0} />
        </mesh>
        <mesh position={[0, 15.0, 0]} material={materials.ceramic}>
          <coneGeometry args={[2.7, 2.4, 20]} />
        </mesh>
        <mesh position={[0, 17.1, 0]} material={materials.bronze}>
          <cylinderGeometry args={[0.05, 0.18, 2.2, 12]} />
        </mesh>
        <group ref={beaconRingsRef} position={[0, 13.4, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[2.2, 0.05, 8, 36]} />
            <meshBasicMaterial color="#9cd6ff" transparent opacity={0.45} />
          </mesh>
        </group>
        <pointLight position={[0, 13.4, 0]} color={tower.emissiveColor} intensity={hoveredId === "tower" ? 28 : 16} distance={26} />
        <CoralFoundationTrim radius={5.6} count={6} seed={5} />
        <BuildingBeacon config={tower} hovered={hoveredId === "tower"} isActive={activeBuilding === "tower"} showLabels={showLabels} yOffset={18.8} onSelect={() => onSelectBuilding("tower")} />
      </group>
    </group>
  );
}
