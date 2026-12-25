"use client";

import { useEffect, useState } from "react";
import { useProgress } from "@react-three/drei";
import { REVA_PROFILE } from "@/data/portfolio";

interface LoadingCurtainProps {
  sceneReady: boolean;
}

export function LoadingCurtain({ sceneReady }: LoadingCurtainProps) {
  const { progress, active } = useProgress();
  const [dismissed, setDismissed] = useState(false);

  const displayPercent = sceneReady
    ? Math.max(Math.round(progress), active ? 88 : 100)
    : Math.min(82, Math.max(18, Math.round(progress)));

  useEffect(() => {
    if (sceneReady && !active) {
      const timer = window.setTimeout(() => setDismissed(true), 450);
      return () => window.clearTimeout(timer);
    }
    // Safety fallback so curtain never blocks the visitor indefinitely
    const maxTimer = window.setTimeout(() => setDismissed(true), 3200);
    return () => window.clearTimeout(maxTimer);
  }, [sceneReady, active]);

  if (dismissed) return null;

  const stageLabel =
    displayPercent < 40
      ? "Sculpting coastal sand & shoreline currents"
      : displayPercent < 85
        ? "Calibrating ocean caustics & marine life"
        : "Arriving on the shore";

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-abyss px-6 text-center transition-opacity duration-700 ${
        sceneReady && !active ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <p className="font-[family-name:var(--font-mono)] text-xs uppercase tracking-[0.26em] text-seafoam">
        Project · Below the Surface
      </p>
      <h2 className="mt-3 font-[family-name:var(--font-serif)] text-3xl font-light tracking-wide text-pearl sm:text-4xl">
        {REVA_PROFILE.name}
      </h2>

      <div className="mt-8 w-64 max-w-full">
        <div className="h-1 w-full overflow-hidden rounded-full bg-abyss-panel">
          <div
            className="h-full rounded-full bg-gradient-to-r from-seafoam to-lantern transition-all duration-300"
            style={{ width: `${displayPercent}%` }}
          />
        </div>
        <div className="mt-3 flex items-center justify-between font-[family-name:var(--font-mono)] text-[11px] text-mist">
          <span>{stageLabel}</span>
          <span>{displayPercent}%</span>
        </div>
      </div>
    </div>
  );
}
