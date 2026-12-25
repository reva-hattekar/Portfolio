"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { BuildingId } from "@/types/world";
import { OceanAmbienceEngine } from "@/lib/audioAmbience";
import {
  UnderwaterWorldCanvas,
  type SceneUIStatus,
} from "@/components/world/UnderwaterWorldCanvas";
import { NavigationHUD } from "@/components/ui/NavigationHUD";
import { BuildingOverlay } from "@/components/ui/BuildingOverlay";
import { ResumeParchmentViewer } from "@/components/ui/ResumeParchmentViewer";
import { LoadingCurtain } from "@/components/ui/LoadingCurtain";
import { AccessibleSurfacePortfolio } from "@/components/ui/AccessibleSurfacePortfolio";

gsap.registerPlugin(ScrollTrigger);

function detectWebGLSupport(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    );
  } catch {
    return false;
  }
}

const INITIAL_STATUS: SceneUIStatus = {
  introPhase: "writing-intro",
  oceanEstablished: false,
  underwaterStage: "surface-ocean",
  label: "The Shore",
  subtitle: "hi, I'm Reva",
  depthMeters: 0,
  crossingSurface: false,
  cityArrived: false,
};

export function BelowTheSurfaceExperience() {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const scrollProgressRef = useRef(0);
  const audioRef = useRef<OceanAmbienceEngine | null>(null);

  const [webglAvailable, setWebglAvailable] = useState<boolean>(true);
  const [readerMode, setReaderMode] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);

  const [status, setStatus] = useState<SceneUIStatus>(INITIAL_STATUS);
  const [freeExploreCity, setFreeExploreCity] = useState(false);
  const [activeBuilding, setActiveBuilding] = useState<BuildingId | null>(null);
  const [replayToken, setReplayToken] = useState(0);
  const [skipIntroToken, setSkipIntroToken] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(false);

  const [bottleOpening, setBottleOpening] = useState(false);
  const [resumeViewerOpen, setResumeViewerOpen] = useState(false);

  useEffect(() => {
    setWebglAvailable(detectWebGLSupport());
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  /**
   * Single coordinated GSAP ScrollTrigger controlling ONLY the underwater journey.
   * Writes solely to scrollProgressRef.current (ZERO React state updates per scroll tick!).
   */
  useEffect(() => {
    if (!webglAvailable || readerMode) return;
    const triggerEl = scrollContainerRef.current;
    if (!triggerEl) return;

    const st = ScrollTrigger.create({
      trigger: triggerEl,
      start: "top top",
      end: "bottom bottom",
      scrub: 0.7,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        scrollProgressRef.current = self.progress;
      },
    });

    return () => {
      st.kill();
    };
  }, [webglAvailable, readerMode]);

  useEffect(() => {
    const lockScroll =
      freeExploreCity || Boolean(activeBuilding) || resumeViewerOpen;
    document.body.style.overflow = lockScroll ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [freeExploreCity, activeBuilding, resumeViewerOpen]);

  useEffect(() => {
    return () => {
      audioRef.current?.stop();
    };
  }, []);

  const handleToggleSound = useCallback(() => {
    if (!audioRef.current) {
      audioRef.current = new OceanAmbienceEngine();
    }
    if (soundEnabled) {
      audioRef.current.stop();
      setSoundEnabled(false);
    } else {
      audioRef.current.start();
      setSoundEnabled(true);
    }
  }, [soundEnabled]);

  const handleDiscreteStatusChange = useCallback(
    (nextStatus: SceneUIStatus, submersion: number) => {
      setStatus(nextStatus);
      audioRef.current?.setSubmersion(submersion);
    },
    []
  );

  const handleSceneReady = useCallback(() => {
    setSceneReady(true);
  }, []);

  const handleJumpToUnderwaterProgress = useCallback((targetProgress: number) => {
    setActiveBuilding(null);
    setFreeExploreCity(false);
    setSkipIntroToken((t) => t + 1);
    document.body.style.overflow = "";
    const el = scrollContainerRef.current;
    if (!el) return;
    const maxScroll = el.scrollHeight - window.innerHeight;
    window.scrollTo({
      top: Math.round(maxScroll * targetProgress),
      behavior: "smooth",
    });
  }, []);

  const handleReplayIntro = useCallback(() => {
    setActiveBuilding(null);
    setFreeExploreCity(false);
    document.body.style.overflow = "";
    window.scrollTo({ top: 0, behavior: "instant" });
    scrollProgressRef.current = 0;
    setReplayToken((t) => t + 1);
  }, []);

  const handleSkipIntro = useCallback(() => {
    setSkipIntroToken((t) => t + 1);
  }, []);

  const handleReturnToGuided = useCallback(() => {
    setActiveBuilding(null);
    setFreeExploreCity(false);
    document.body.style.overflow = "";
    const el = scrollContainerRef.current;
    if (!el) return;
    const maxScroll = el.scrollHeight - window.innerHeight;
    window.scrollTo({
      top: Math.round(maxScroll * 0.94),
      behavior: "smooth",
    });
    scrollProgressRef.current = 0.94;
  }, []);

  const handleSelectBuilding = useCallback((id: BuildingId) => {
    setSkipIntroToken((t) => t + 1);
    const el = scrollContainerRef.current;
    if (el && scrollProgressRef.current < 0.9) {
      document.body.style.overflow = "";
      const maxScroll = el.scrollHeight - window.innerHeight;
      window.scrollTo({
        top: Math.round(maxScroll * 0.95),
        behavior: "instant",
      });
      scrollProgressRef.current = 0.95;
    }
    setFreeExploreCity(true);
    setActiveBuilding(id);
  }, []);

  const handleOpenBottle = useCallback(() => {
    setActiveBuilding(null);
    setSkipIntroToken((t) => t + 1);
    const el = scrollContainerRef.current;
    if (el && scrollProgressRef.current < 0.9) {
      document.body.style.overflow = "";
      const maxScroll = el.scrollHeight - window.innerHeight;
      window.scrollTo({
        top: Math.round(maxScroll * 0.95),
        behavior: "instant",
      });
      scrollProgressRef.current = 0.95;
    }
    setFreeExploreCity(true);
    setBottleOpening(true);
  }, []);

  const handleCloseResume = useCallback(() => {
    setResumeViewerOpen(false);
    setBottleOpening(false);
  }, []);

  if (!webglAvailable || readerMode) {
    return (
      <AccessibleSurfacePortfolio
        onReturnTo3D={webglAvailable ? () => setReaderMode(false) : undefined}
        reasonNote={
          !webglAvailable
            ? "WebGL is unavailable on this device—displaying the lightweight accessible portfolio."
            : "Accessible Surface Reading Mode — return to the 3D ocean journey anytime."
        }
      />
    );
  }

  return (
    <div className="relative">
      <LoadingCurtain sceneReady={sceneReady} />

      <UnderwaterWorldCanvas
        scrollProgressRef={scrollProgressRef}
        activeBuilding={activeBuilding}
        onSelectBuilding={handleSelectBuilding}
        freeExploreCity={freeExploreCity}
        onConsciousUnlockExplore={() => setFreeExploreCity(true)}
        replayToken={replayToken}
        skipIntroToken={skipIntroToken}
        reducedMotion={reducedMotion}
        bottleOpening={bottleOpening}
        onOpenBottle={handleOpenBottle}
        onBottleAnimationReady={() => setResumeViewerOpen(true)}
        onDiscreteStatusChange={handleDiscreteStatusChange}
        onSceneReady={handleSceneReady}
      />

      {/* Subtle Waterline Refraction Veil as underwater descent crosses Y = 0 */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-10 bg-gradient-to-b from-seafoam/30 via-turquoise/25 to-cerulean/35 backdrop-blur-[2px] transition-opacity duration-500 ${
          status.crossingSurface ? "opacity-100" : "opacity-0"
        }`}
      />

      <NavigationHUD
        status={status}
        freeExploreCity={freeExploreCity}
        activeBuilding={activeBuilding}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        onJumpToUnderwaterProgress={handleJumpToUnderwaterProgress}
        onSelectBuilding={handleSelectBuilding}
        onEnterFreeExplore={() => setFreeExploreCity(true)}
        onReturnToGuided={handleReturnToGuided}
        onReplayIntro={handleReplayIntro}
        onSkipIntro={handleSkipIntro}
        onOpenBottle={handleOpenBottle}
        onOpenReaderMode={() => setReaderMode(true)}
      />

      {activeBuilding && (
        <BuildingOverlay
          buildingId={activeBuilding}
          onClose={() => setActiveBuilding(null)}
          onSwitchBuilding={(id) => setActiveBuilding(id)}
        />
      )}

      {resumeViewerOpen && (
        <ResumeParchmentViewer onClose={handleCloseResume} />
      )}

      {/* Underwater Journey Scroll Track (520vh for smooth descent + gradual tilt) */}
      <div
        ref={scrollContainerRef}
        className="pointer-events-none relative z-10"
        style={{ height: "520vh" }}
        aria-hidden="true"
      />
    </div>
  );
}
