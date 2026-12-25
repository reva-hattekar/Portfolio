"use client";

import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import type { BuildingId } from "@/types/world";
import { getBuildingById } from "@/data/portfolio";
import {
  evaluateBeachIntro,
  INTRO_TOTAL_DURATION,
  type BeachIntroState,
  type IntroPhaseId,
} from "@/lib/introTimeline";
import {
  BEACH_CAMERA_POS,
  BEACH_CAMERA_TARGET,
  CITY_DEFAULT_CAMERA_POS,
  CITY_DEFAULT_CAMERA_TARGET,
  CITY_FLOOR_Y,
  evaluateUnderwaterJourney,
  type UnderwaterStageId,
} from "@/lib/journeyTimeline";
import { getTerrainHeight } from "@/components/world/TerrainHeight";
import { BeachPlane } from "@/components/world/BeachScene";
import { OceanSurface } from "@/components/world/OceanSurface";
import { UnderwaterReef } from "@/components/world/UnderwaterReef";

const LazySunkenCity = lazy(() => import("@/components/world/SunkenCity"));

export interface SceneUIStatus {
  introPhase: IntroPhaseId;
  oceanEstablished: boolean;
  underwaterStage: UnderwaterStageId;
  label: string;
  subtitle: string;
  depthMeters: number;
  crossingSurface: boolean;
  cityArrived: boolean;
}

interface WorldCanvasProps {
  scrollProgressRef: React.MutableRefObject<number>;
  activeBuilding: BuildingId | null;
  onSelectBuilding: (id: BuildingId) => void;
  freeExploreCity: boolean;
  onConsciousUnlockExplore: () => void;
  /** Increment to replay automatic beach intro from t = 0 */
  replayToken: number;
  /** Increment to immediately advance automatic beach intro to completed ocean state */
  skipIntroToken: number;
  reducedMotion: boolean;
  bottleOpening: boolean;
  onOpenBottle: () => void;
  onBottleAnimationReady: () => void;
  onDiscreteStatusChange: (status: SceneUIStatus, submersion: number) => void;
  onSceneReady: () => void;
}

function SceneRig({
  scrollProgressRef,
  activeBuilding,
  onSelectBuilding,
  freeExploreCity,
  replayToken,
  skipIntroToken,
  reducedMotion,
  bottleOpening,
  onOpenBottle,
  onBottleAnimationReady,
  onDiscreteStatusChange,
  onSceneReady,
}: Omit<WorldCanvasProps, "onConsciousUnlockExplore">) {
  const { camera, scene } = useThree();
  const dirLightRef = useRef<THREE.DirectionalLight>(null);
  const ambLightRef = useRef<THREE.AmbientLight>(null);
  const fogRef = useRef<THREE.FogExp2 | null>(null);
  const orbitRef = useRef<OrbitControlsImpl | null>(null);

  const [cityLoaded, setCityLoaded] = useState(false);
  const [showCityLabels, setShowCityLabels] = useState(false);

  // Automatic beach intro clock (seconds) — advances automatically without requiring scrolling
  const previewParams = useMemo(() => {
    if (typeof window === "undefined") return { t: null as number | null, s: null as number | null };
    const sp = new URLSearchParams(window.location.search);
    const tVal = sp.get("previewT");
    const sVal = sp.get("previewScroll");
    return {
      t: tVal !== null && !Number.isNaN(Number(tVal)) ? Number(tVal) : null,
      s: sVal !== null && !Number.isNaN(Number(sVal)) ? Number(sVal) : null,
    };
  }, []);

  const initialIntroT =
    previewParams.t !== null
      ? previewParams.t
      : reducedMotion
        ? INTRO_TOTAL_DURATION
        : 0;
  const introTimeRef = useRef(initialIntroT);
  const introStateRef = useRef<BeachIntroState>(evaluateBeachIntro(initialIntroT));
  const submersionRef = useRef(0);
  const hideUnderOceanRef = useRef(false);

  // Saved camera poses for seamless transitions between guided, OrbitControls, and buildings
  const savedExplorePosRef = useRef<THREE.Vector3 | null>(null);
  const savedExploreTargetRef = useRef<THREE.Vector3 | null>(null);
  const currentLook = useMemo(() => BEACH_CAMERA_TARGET.clone(), []);
  const targetPos = useMemo(() => new THREE.Vector3(), []);
  const targetLook = useMemo(() => new THREE.Vector3(), []);
  const prevBuildingRef = useRef<BuildingId | null>(null);
  const lastStatusSigRef = useRef("");

  // Initial slightly angled overhead camera over sunlit beach
  useEffect(() => {
    camera.position.copy(BEACH_CAMERA_POS);
    camera.lookAt(BEACH_CAMERA_TARGET);

    const fog = new THREE.FogExp2("#d9ccb5", 0.0004);
    scene.fog = fog;
    scene.background = new THREE.Color("#d9ccb5");
    fogRef.current = fog;
    onSceneReady();

    return () => {
      scene.fog = null;
    };
  }, [camera, scene, onSceneReady]);

  // Replay automatic beach intro cleanly from t = 0
  const lastReplayRef = useRef(replayToken);
  useEffect(() => {
    if (replayToken !== lastReplayRef.current) {
      lastReplayRef.current = replayToken;
      introTimeRef.current = 0;
      introStateRef.current = evaluateBeachIntro(0);
      hideUnderOceanRef.current = false;
    }
  }, [replayToken]);

  // Clean skip to completed ocean state (triggered via button, reduced motion, or early scroll)
  const lastSkipRef = useRef(skipIntroToken);
  useEffect(() => {
    if (skipIntroToken !== lastSkipRef.current) {
      lastSkipRef.current = skipIntroToken;
      introTimeRef.current = INTRO_TOTAL_DURATION;
      introStateRef.current = evaluateBeachIntro(INTRO_TOTAL_DURATION);
    }
  }, [skipIntroToken]);

  useEffect(() => {
    if (reducedMotion) {
      introTimeRef.current = INTRO_TOTAL_DURATION;
      introStateRef.current = evaluateBeachIntro(INTRO_TOTAL_DURATION);
    }
  }, [reducedMotion]);

  // Mount Sunken City immediately if user jumps to a building or enters free explore
  useEffect(() => {
    if (activeBuilding || freeExploreCity) {
      introTimeRef.current = INTRO_TOTAL_DURATION;
      introStateRef.current = evaluateBeachIntro(INTRO_TOTAL_DURATION);
      setCityLoaded(true);
      setShowCityLabels(true);
    }
  }, [activeBuilding, freeExploreCity]);

  // Preserve visitor's exact camera pose when entering & closing buildings
  useEffect(() => {
    if (activeBuilding && !prevBuildingRef.current) {
      savedExplorePosRef.current = camera.position.clone();
      savedExploreTargetRef.current = orbitRef.current
        ? orbitRef.current.target.clone()
        : CITY_DEFAULT_CAMERA_TARGET.clone();
      currentLook.copy(savedExploreTargetRef.current);
    } else if (!activeBuilding && prevBuildingRef.current && freeExploreCity) {
      if (savedExplorePosRef.current && savedExploreTargetRef.current) {
        camera.position.copy(savedExplorePosRef.current);
        if (orbitRef.current) {
          orbitRef.current.target.copy(savedExploreTargetRef.current);
          orbitRef.current.update();
        }
      }
    }
    prevBuildingRef.current = activeBuilding;
  }, [activeBuilding, freeExploreCity, camera, currentLook]);

  // Seed OrbitControls smoothly from the exact current angled city vantage (zero snap!)
  useEffect(() => {
    if (freeExploreCity && !activeBuilding && orbitRef.current) {
      if (camera.position.y > -10) {
        camera.position.copy(CITY_DEFAULT_CAMERA_POS);
      }
      orbitRef.current.target.copy(
        savedExploreTargetRef.current || CITY_DEFAULT_CAMERA_TARGET
      );
      orbitRef.current.update();
    }
  }, [freeExploreCity, activeBuilding, camera]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(0.05, rawDelta);
    const rawScroll =
      previewParams.s !== null
        ? Math.max(0, Math.min(1, previewParams.s))
        : Math.max(0, Math.min(1, scrollProgressRef.current));

    // If visitor intentionally scrolls during automatic beach intro, cleanly complete intro to ocean state
    if (previewParams.t !== null) {
      introTimeRef.current = previewParams.t;
    } else if (rawScroll > 0.02 && introTimeRef.current < INTRO_TOTAL_DURATION) {
      introTimeRef.current = INTRO_TOTAL_DURATION;
    } else if (introTimeRef.current < INTRO_TOTAL_DURATION) {
      introTimeRef.current = Math.min(
        INTRO_TOTAL_DURATION,
        introTimeRef.current + dt
      );
    }

    const intro = evaluateBeachIntro(introTimeRef.current);
    introStateRef.current = intro;

    const effectiveScroll = freeExploreCity || activeBuilding ? 1.0 : rawScroll;
    const journey = evaluateUnderwaterJourney(
      effectiveScroll,
      intro.oceanEstablished,
      intro.incomingTideProgress
    );

    submersionRef.current = journey.submersion;
    // Only disable the hidden beach mesh once the opaque ocean covers 100% AND camera begins diving
    hideUnderOceanRef.current =
      intro.oceanEstablished && (camera.position.y < 3.5 || freeExploreCity || Boolean(activeBuilding));

    // Lazy-mount Sunken City as soon as the incoming tide begins so it's ready for underwater scroll
    if (!cityLoaded && (intro.incomingTideProgress > 0.3 || effectiveScroll > 0.05)) {
      setCityLoaded(true);
    }

    const buildingConfig = activeBuilding
      ? getBuildingById(activeBuilding)
      : undefined;

    if (buildingConfig) {
      targetPos.set(...buildingConfig.cameraPos);
      targetLook.set(...buildingConfig.cameraTarget);
      const damping = reducedMotion ? 1 : 1 - Math.exp(-4.8 * dt);
      camera.position.lerp(targetPos, damping);
      currentLook.lerp(targetLook, damping);
      camera.lookAt(currentLook);
    } else if (freeExploreCity && orbitRef.current) {
      const tgt = orbitRef.current.target;
      tgt.x = THREE.MathUtils.clamp(tgt.x, -34, 34);
      tgt.y = THREE.MathUtils.clamp(tgt.y, CITY_FLOOR_Y + 1.5, -24);
      tgt.z = THREE.MathUtils.clamp(tgt.z, -34, 34);

      const floorY = getTerrainHeight(camera.position.x, camera.position.z) + 2.6;
      if (camera.position.y < floorY) camera.position.y = floorY;
      if (camera.position.y > -5.0) camera.position.y = -5.0;

      orbitRef.current.update();
      savedExplorePosRef.current = camera.position.clone();
      savedExploreTargetRef.current = tgt.clone();
    } else {
      // Single coordinated camera trajectory:
      // Stationary top-down during automatic beach sequence -> top-down entry into ocean
      // -> smooth vertical descent + gradual tilt into angled city overview
      const damping =
        reducedMotion || previewParams.s !== null || previewParams.t !== null
          ? 1
          : 1 - Math.exp(-6.2 * dt);
      camera.position.lerp(journey.cameraPos, damping);
      currentLook.lerp(journey.cameraTarget, damping);
      camera.lookAt(currentLook);
    }

    // Continuous atmospheric & depth lighting
    if (scene.background instanceof THREE.Color) {
      scene.background.copy(journey.bgColor);
    }
    if (fogRef.current) {
      fogRef.current.color.copy(journey.fogColor);
      fogRef.current.density = journey.fogDensity;
    }
    if (dirLightRef.current) {
      dirLightRef.current.color.copy(journey.sunColor);
      dirLightRef.current.intensity = journey.sunIntensity;
    }
    if (ambLightRef.current) {
      ambLightRef.current.color.copy(journey.ambientColor);
      ambLightRef.current.intensity = journey.ambientIntensity;
    }

    // Only emit React UI updates on discrete stage/phase/integer-depth changes (zero per-frame React churn!)
    const labelsVisible = journey.cityArrived || freeExploreCity || Boolean(activeBuilding);
    const phaseLabel = intro.oceanEstablished
      ? journey.label
      : intro.phase === "incoming-wave"
        ? "Incoming Wave"
        : "The Shore";

    const phaseSubtitle = intro.oceanEstablished
      ? journey.subtitle
      : intro.phase === "incoming-wave"
        ? "The ocean rolls over the shore"
        : "hi, I'm Reva";

    const statusSig = `${intro.phase}|${journey.stage}|${journey.depthMeters}|${journey.crossingSurface}|${journey.cityArrived}|${labelsVisible}`;
    if (statusSig !== lastStatusSigRef.current) {
      lastStatusSigRef.current = statusSig;
      setShowCityLabels((prev) => (prev === labelsVisible ? prev : labelsVisible));

      onDiscreteStatusChange(
        {
          introPhase: intro.phase,
          oceanEstablished: intro.oceanEstablished,
          underwaterStage: journey.stage,
          label: phaseLabel,
          subtitle: phaseSubtitle,
          depthMeters: journey.depthMeters,
          crossingSurface:
            !freeExploreCity && !activeBuilding && journey.crossingSurface,
          cityArrived: journey.cityArrived || freeExploreCity,
        },
        journey.submersion
      );
    }
  });

  return (
    <>
      <directionalLight
        ref={dirLightRef}
        position={[14, 18, 9]}
        intensity={2.7}
        color="#fff3da"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-camera-near={1}
        shadow-camera-far={95}
        shadow-camera-left={-18}
        shadow-camera-right={18}
        shadow-camera-top={18}
        shadow-camera-bottom={-18}
      />

      <ambientLight ref={ambLightRef} intensity={0.92} color="#f0ebe0" />
      <hemisphereLight args={["#b4ebee", "#0d2e40", 0.54]} />

      {freeExploreCity && !activeBuilding && (
        <OrbitControls
          ref={orbitRef}
          makeDefault
          enableDamping
          dampingFactor={0.06}
          enablePan
          panSpeed={0.9}
          rotateSpeed={0.75}
          zoomSpeed={0.9}
          minDistance={8}
          maxDistance={58}
          minPolarAngle={0.14}
          maxPolarAngle={Math.PI * 0.46}
        />
      )}

      {/* Automatic Beach Intro: Fine Sand, Tiny Shells, Synced Stick Writing & Frothy First Wave */}
      <BeachPlane
        reducedMotion={reducedMotion}
        introStateRef={introStateRef}
        hideUnderOceanRef={hideUnderOceanRef}
      />

      {/* Automatic Opaque Deep-Blue Incoming Tide & Underwater Sunbeams/Particles */}
      <OceanSurface
        reducedMotion={reducedMotion}
        introStateRef={introStateRef}
        submersionRef={submersionRef}
      />

      {/* Underwater Marine Column & Seabed Cove */}
      <UnderwaterReef reducedMotion={reducedMotion} />

      {/* Sunken Mediterranean City & Underwater Resume Bottle */}
      {cityLoaded && (
        <Suspense fallback={null}>
          <LazySunkenCity
            activeBuilding={activeBuilding}
            onSelectBuilding={onSelectBuilding}
            showLabels={showCityLabels && !activeBuilding}
            reducedMotion={reducedMotion}
            bottleOpening={bottleOpening}
            onOpenBottle={onOpenBottle}
            onBottleAnimationReady={onBottleAnimationReady}
          />
        </Suspense>
      )}
    </>
  );
}

export function UnderwaterWorldCanvas(props: WorldCanvasProps) {
  const [isMobile, setIsMobile] = useState(false);
  const pointerDownRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    setIsMobile(window.innerWidth < 768);
  }, []);

  // Dragging once arrived at the city consciously unlocks independent 3D OrbitControls
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (
      !props.freeExploreCity &&
      !props.activeBuilding &&
      props.scrollProgressRef.current >= 0.89
    ) {
      pointerDownRef.current = { x: e.clientX, y: e.clientY };
    } else {
      pointerDownRef.current = null;
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointerDownRef.current) return;
    const dist = Math.hypot(
      e.clientX - pointerDownRef.current.x,
      e.clientY - pointerDownRef.current.y
    );
    if (dist > 8) {
      pointerDownRef.current = null;
      props.onConsciousUnlockExplore();
    }
  };

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={() => {
        pointerDownRef.current = null;
      }}
      className="fixed inset-0 z-0 h-screen w-screen"
    >
      <Canvas
        shadows={!isMobile}
        dpr={isMobile ? [1, 1.25] : [1, 1.75]}
        camera={{
          fov: 44,
          near: 0.2,
          far: 260,
          position: [BEACH_CAMERA_POS.x, BEACH_CAMERA_POS.y, BEACH_CAMERA_POS.z],
        }}
        gl={{
          antialias: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.04,
        }}
      >
        <SceneRig
          scrollProgressRef={props.scrollProgressRef}
          activeBuilding={props.activeBuilding}
          onSelectBuilding={props.onSelectBuilding}
          freeExploreCity={props.freeExploreCity}
          replayToken={props.replayToken}
          skipIntroToken={props.skipIntroToken}
          reducedMotion={props.reducedMotion}
          bottleOpening={props.bottleOpening}
          onOpenBottle={props.onOpenBottle}
          onBottleAnimationReady={props.onBottleAnimationReady}
          onDiscreteStatusChange={props.onDiscreteStatusChange}
          onSceneReady={props.onSceneReady}
        />
      </Canvas>
    </div>
  );
}
