"use client";

import { useState } from "react";
import {
  BookOpen,
  Compass,
  Eye,
  FastForward,
  FileText,
  MapPin,
  Menu,
  Move3D,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import {
  CITY_BUILDINGS,
  JOURNEY_CHAPTERS,
  REVA_PROFILE,
} from "@/data/portfolio";
import type { BuildingId } from "@/types/world";
import type { SceneUIStatus } from "@/components/world/UnderwaterWorldCanvas";

interface NavigationHUDProps {
  status: SceneUIStatus;
  freeExploreCity: boolean;
  activeBuilding: BuildingId | null;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onJumpToUnderwaterProgress: (progress: number) => void;
  onSelectBuilding: (id: BuildingId) => void;
  onEnterFreeExplore: () => void;
  onReturnToGuided: () => void;
  onReplayIntro: () => void;
  onSkipIntro: () => void;
  onOpenBottle: () => void;
  onOpenReaderMode: () => void;
}

export function NavigationHUD({
  status,
  freeExploreCity,
  activeBuilding,
  soundEnabled,
  onToggleSound,
  onJumpToUnderwaterProgress,
  onSelectBuilding,
  onEnterFreeExplore,
  onReturnToGuided,
  onReplayIntro,
  onSkipIntro,
  onOpenBottle,
  onOpenReaderMode,
}: NavigationHUDProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  const inAutomaticIntro = !status.oceanEstablished && !activeBuilding && !freeExploreCity;
  const waitingForDive =
    status.oceanEstablished &&
    status.underwaterStage === "surface-ocean" &&
    !activeBuilding &&
    !freeExploreCity;

  const formattedDepth =
    status.depthMeters >= 0 ? "Surface" : `${status.depthMeters}m`;

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-4 sm:p-6">
      {/* Top Bar */}
      <header className="flex items-start justify-between gap-3">
        <div className="pointer-events-auto rounded-2xl border border-[#c99b52]/40 bg-[#081f2d]/76 px-4 py-2.5 backdrop-blur-md">
          <div className="flex items-center gap-2.5">
            <span className="font-[family-name:var(--font-serif)] text-lg font-medium tracking-wide text-[#f6efe3]">
              {REVA_PROFILE.name}
            </span>
            <span className="hidden rounded-full border border-seafoam/35 bg-abyss-panel/80 px-2 py-0.5 font-[family-name:var(--font-mono)] text-[10px] text-seafoam sm:inline-block">
              {formattedDepth}
            </span>
          </div>
          <p className="mt-0.5 font-[family-name:var(--font-mono)] text-[10.5px] uppercase tracking-[0.14em] text-mist">
            {freeExploreCity
              ? "Free Exploration · Drag to Orbit, Pan & Zoom"
              : `${status.label} · ${status.subtitle}`}
          </p>
        </div>

        {/* Action Controls */}
        <div className="pointer-events-auto flex flex-wrap items-center justify-end gap-2">
          {inAutomaticIntro && (
            <button
              type="button"
              onClick={onSkipIntro}
              className="inline-flex items-center gap-1.5 rounded-full border border-sand-warm/45 bg-[#081f2d]/78 px-3.5 py-2 font-[family-name:var(--font-mono)] text-[11px] text-sand-light backdrop-blur-md transition-colors hover:border-lantern hover:text-lantern"
            >
              <FastForward className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Skip Intro</span>
            </button>
          )}

          {waitingForDive && (
            <button
              type="button"
              onClick={onReplayIntro}
              className="hidden items-center gap-1.5 rounded-full border border-seafoam/35 bg-[#081f2d]/75 px-3.5 py-2 font-[family-name:var(--font-mono)] text-[11px] text-pearl backdrop-blur-md transition-colors hover:border-lantern hover:text-lantern sm:inline-flex"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Replay Beach Intro</span>
            </button>
          )}

          {status.cityArrived && !activeBuilding && (
            freeExploreCity ? (
              <button
                type="button"
                onClick={onReturnToGuided}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#d6ad66] bg-[#f5ebd6]/95 px-3.5 py-2 font-[family-name:var(--font-mono)] text-[11px] font-medium text-[#1e2d34] shadow-md transition-colors hover:bg-white"
              >
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Return to Guided View</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onEnterFreeExplore}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#d6ad66] bg-[#081f2d]/85 px-3.5 py-2 font-[family-name:var(--font-mono)] text-[11px] font-medium text-[#f5ebd6] backdrop-blur-md transition-colors hover:bg-[#f5ebd6] hover:text-[#1e2d34]"
              >
                <Move3D className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Free 3D Explore</span>
              </button>
            )
          )}

          <button
            type="button"
            onClick={onOpenReaderMode}
            className="inline-flex items-center gap-1.5 rounded-full border border-seafoam/30 bg-[#081f2d]/75 px-3.5 py-2 font-[family-name:var(--font-mono)] text-[11px] text-pearl backdrop-blur-md transition-colors hover:border-lantern hover:text-lantern"
            title="Switch to accessible text & direct reader view"
          >
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Accessible View</span>
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            aria-pressed={soundEnabled}
            aria-label={soundEnabled ? "Mute ocean ambience" : "Enable ocean ambience"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-seafoam/30 bg-[#081f2d]/75 text-pearl backdrop-blur-md transition-colors hover:border-lantern hover:text-lantern"
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4 text-lantern" aria-hidden="true" />
            ) : (
              <VolumeX className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-expanded={menuOpen}
            aria-label="Open quick navigation to buildings and chapters"
            className="inline-flex items-center gap-1.5 rounded-full border border-lantern/60 bg-[#081f2d]/85 px-3.5 py-2 font-[family-name:var(--font-mono)] text-[11px] font-medium text-lantern backdrop-blur-md transition-colors hover:bg-abyss"
          >
            {menuOpen ? <X className="h-3.5 w-3.5" /> : <Menu className="h-3.5 w-3.5" />}
            <span>Navigate</span>
          </button>
        </div>
      </header>

      {/* Quick-Jump Drawer */}
      {menuOpen && (
        <nav
          aria-label="Direct portfolio navigation"
          className="pointer-events-auto ml-auto mt-3 w-full max-w-sm rounded-2xl border border-[#c99b52]/50 bg-[#081f2d]/95 p-5 shadow-2xl backdrop-blur-xl"
        >
          <div className="flex items-center justify-between border-b border-seafoam/20 pb-3">
            <span className="font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-[0.16em] text-lantern">
              Sunken City Landmarks
            </span>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label="Close navigation"
              className="text-mist hover:text-pearl"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <ul className="mt-3 space-y-1.5">
            {CITY_BUILDINGS.map((b) => (
              <li key={b.id}>
                <button
                  type="button"
                  onClick={() => {
                    onSelectBuilding(b.id);
                    setMenuOpen(false);
                  }}
                  className="flex w-full items-center justify-between rounded-xl border border-transparent px-3 py-2 text-left transition-colors hover:border-[#c99b52]/40 hover:bg-abyss-panel/75"
                >
                  <div>
                    <div className="font-[family-name:var(--font-serif)] text-base font-medium text-pearl">
                      {b.name}
                    </div>
                    <div className="text-xs text-mist">{b.tagline}</div>
                  </div>
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: b.accentColor }}
                  />
                </button>
              </li>
            ))}
          </ul>

          <div className="mt-4 border-t border-seafoam/20 pt-3">
            <button
              type="button"
              onClick={() => {
                onOpenBottle();
                setMenuOpen(false);
              }}
              className="mb-3 flex w-full items-center justify-between rounded-xl border border-[#c99b52]/40 bg-[#f5ebd6]/10 px-3 py-2 text-xs text-[#f5ebd6] hover:bg-[#f5ebd6]/20"
            >
              <span>Underwater Resume Bottle (Original PDF)</span>
              <FileText className="h-3.5 w-3.5 text-lantern" />
            </button>

            <span className="font-[family-name:var(--font-mono)] text-[10.5px] uppercase tracking-[0.16em] text-mist">
              Underwater Descent Chapters
            </span>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => {
                  onReplayIntro();
                  setMenuOpen(false);
                }}
                className="rounded-full border border-sand-warm/30 bg-abyss-panel/60 px-2.5 py-1 font-[family-name:var(--font-mono)] text-[10.5px] text-sand-light transition-colors hover:border-lantern hover:text-lantern"
              >
                Beach Intro
              </button>
              {JOURNEY_CHAPTERS.map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => {
                    onJumpToUnderwaterProgress(ch.scrollProgress);
                    setMenuOpen(false);
                  }}
                  className="rounded-full border border-seafoam/25 bg-abyss-panel/60 px-2.5 py-1 font-[family-name:var(--font-mono)] text-[10.5px] text-pearl transition-colors hover:border-lantern hover:text-lantern"
                >
                  {ch.label}
                </button>
              ))}
            </div>
          </div>
        </nav>
      )}

      {/* Bottom Bar */}
      <div className="flex items-end justify-between gap-4">
        {/* Underwater Depth Chapter Pills (shown once ocean is established) */}
        {status.oceanEstablished && (
          <div className="pointer-events-auto hidden items-center gap-1.5 rounded-full border border-seafoam/25 bg-[#081f2d]/74 px-3 py-2 backdrop-blur-md md:flex">
            {JOURNEY_CHAPTERS.map((ch) => (
              <button
                key={ch.id}
                type="button"
                onClick={() => onJumpToUnderwaterProgress(ch.scrollProgress)}
                className="rounded-full px-2.5 py-1 font-[family-name:var(--font-mono)] text-[10px] text-mist transition-colors hover:bg-seafoam/20 hover:text-lantern"
              >
                {ch.label}
              </button>
            ))}
          </div>
        )}

        {/* Contextual Bottom Cue */}
        {waitingForDive && (
          <div className="pointer-events-auto mx-auto rounded-full border border-seafoam/45 bg-[#081f2d]/80 px-5 py-2 text-center backdrop-blur-md">
            <span className="font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-[0.16em] text-pearl">
              Scroll to descend below the surface ↓
            </span>
          </div>
        )}

        {status.cityArrived && !activeBuilding && (
          <div className="pointer-events-auto mx-auto rounded-full border border-[#c99b52]/55 bg-[#081f2d]/84 px-5 py-2 text-center font-[family-name:var(--font-mono)] text-[11px] text-[#f5ebd6] backdrop-blur-md">
            {freeExploreCity
              ? "Drag to orbit · Right-drag / Shift-drag to pan · Scroll to zoom · Click any building"
              : "Click any building to enter — or drag to explore freely."}
          </div>
        )}

        {/* Interactive Sunken City Minimap */}
        {status.cityArrived && !activeBuilding && (
          <aside
            aria-label="Sunken City Navigation Minimap"
            className="pointer-events-auto ml-auto w-56 rounded-2xl border border-[#c99b52]/45 bg-[#081f2d]/86 p-3 shadow-xl backdrop-blur-lg"
          >
            <div className="mb-2 flex items-center justify-between font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.14em] text-lantern">
              <span className="inline-flex items-center gap-1">
                <Compass className="h-3 w-3" aria-hidden="true" />
                City Map
              </span>
              <span className="text-mist">Click to Enter</span>
            </div>

            <div className="relative h-32 w-full rounded-xl border border-[#c99b52]/25 bg-[#0b2738]/95">
              <div
                aria-hidden="true"
                className="absolute top-1/2 left-1/2 h-16 w-16 -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-[#c99b52]/40"
              />
              <span
                aria-hidden="true"
                className="absolute top-[52%] left-1/2 -translate-x-1/2 font-[family-name:var(--font-mono)] text-[8px] uppercase text-mist/75"
              >
                Plaza
              </span>

              <button
                type="button"
                onClick={onOpenBottle}
                title="Message in a Bottle — Resume PDF"
                style={{ left: "62%", top: "63%" }}
                className="group absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer p-1"
              >
                <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full border border-[#f5ebd6] bg-[#7ac7c4] shadow-sm transition-transform group-hover:scale-125" />
                <span className="pointer-events-none absolute top-full left-1/2 mt-0.5 -translate-x-1/2 whitespace-nowrap rounded bg-[#f5ebd6] px-1.5 py-0.5 font-[family-name:var(--font-mono)] text-[8px] font-medium text-[#1e2d34] opacity-0 transition-opacity group-hover:opacity-100">
                  Resume Bottle
                </span>
              </button>

              {CITY_BUILDINGS.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => onSelectBuilding(b.id)}
                  title={`${b.name} — ${b.tagline}`}
                  style={{
                    left: `${b.mapCoords.x}%`,
                    top: `${b.mapCoords.y}%`,
                  }}
                  className="group absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer p-1"
                >
                  <span
                    className="flex h-4 w-4 items-center justify-center rounded-full border border-pearl/80 shadow-sm transition-transform group-hover:scale-125"
                    style={{ backgroundColor: b.accentColor }}
                  >
                    <MapPin className="h-2.5 w-2.5 text-abyss" aria-hidden="true" />
                  </span>
                  <span className="pointer-events-none absolute top-full left-1/2 mt-0.5 -translate-x-1/2 whitespace-nowrap rounded bg-[#f5ebd6] px-1.5 py-0.5 font-[family-name:var(--font-mono)] text-[8.5px] font-medium text-[#1e2d34] opacity-0 transition-opacity group-hover:opacity-100">
                    {b.name.replace("The ", "")}
                  </span>
                </button>
              ))}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
