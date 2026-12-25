/**
 * Streamlined Automatic Beach Introduction Timeline.
 *
 * Exact sequence (automatic, zero scrolling required):
 *   0.00s -> 0.30s : Sunlit beach composition settles
 *   0.30s -> 3.60s : Wooden stick physically writes "hi, I'm Reva" into the sand
 *   3.60s -> 4.75s : Brief calm pause to read the carved introduction
 *   4.75s -> 9.80s : Large 3D rolling ocean wave automatically advances across the entire beach,
 *                    physically covers the sand & writing, and settles into a continuous deep blue ocean surface
 */

export type IntroPhaseId =
  | "writing-intro"
  | "intro-pause"
  | "incoming-wave"
  | "ocean-ready";

export const INTRO_TOTAL_DURATION = 9.8;

export interface BeachIntroState {
  phase: IntroPhaseId;
  /** 0..1 exact shared progress for "hi, I'm Reva" stroke + wooden stick tip */
  introWriteProgress: number;
  /** True while the stick is actively writing or resting briefly on the sand */
  stickVisible: boolean;
  /** True after writing finishes during the short pause before the wave arrives */
  stickResting: boolean;
  /** 0..1 deterministic blend from active carving pose to laid-down resting pose */
  stickRestBlend: number;
  /** 0..1 overall progress of the large incoming ocean wave */
  incomingTideProgress: number;
  /** World-Z of the advancing breaking wave front (sweeps from -15.5 across beach to +18.0) */
  tideFrontZ: number;
  /** Maximum world-Z wetted by the advancing wave lip so sand darkens ahead of/beneath foam */
  wetSandMaxZ: number;
  /** True once the wave has completely covered the entire beach and settled into continuous ocean */
  oceanEstablished: boolean;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function remap(v: number, a: number, b: number): number {
  return clamp01((v - a) / (b - a));
}

function smoothstep(v: number): number {
  const t = clamp01(v);
  return t * t * (3 - 2 * t);
}

/**
 * Pure deterministic evaluator for the automatic beach sequence at time `t` (seconds).
 * Passing `t >= INTRO_TOTAL_DURATION` yields the settled continuous ocean state cleanly.
 */
export function evaluateBeachIntro(t: number): BeachIntroState {
  const clampedT = Math.max(0, t);

  // 1. Stick physically writes "hi, I'm Reva" (0.30s -> 3.60s)
  const introWriteProgress = remap(clampedT, 0.3, 3.6);

  // 2. Large rolling incoming wave sweeps across entire visible beach (4.75s -> 9.80s)
  const incomingTideProgress = remap(clampedT, 4.75, 9.8);
  // Smooth natural acceleration as swell surges onto shore, then steady advance past camera view
  const surgeCurve = smoothstep(remap(incomingTideProgress, 0.0, 0.78));
  const tideFrontZ = -15.5 + (18.5 - -15.5) * surgeCurve;
  const wetSandMaxZ = tideFrontZ + 0.85;
  const oceanEstablished = incomingTideProgress >= 0.96;

  // Stick stays gently resting on the sand during the brief pause, tucked away before wave hits
  const stickResting = clampedT >= 3.6 && clampedT < 4.95;
  const stickRestBlend = smoothstep(remap(clampedT, 3.6, 4.15));
  const stickVisible = clampedT >= 0.2 && clampedT < 5.15;

  let phase: IntroPhaseId = "writing-intro";
  if (clampedT < 3.6) {
    phase = "writing-intro";
  } else if (clampedT < 4.75) {
    phase = "intro-pause";
  } else if (!oceanEstablished) {
    phase = "incoming-wave";
  } else {
    phase = "ocean-ready";
  }

  return {
    phase,
    introWriteProgress,
    stickVisible,
    stickResting,
    stickRestBlend,
    incomingTideProgress,
    tideFrontZ,
    wetSandMaxZ,
    oceanEstablished,
  };
}
