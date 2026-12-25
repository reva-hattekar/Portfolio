import * as THREE from "three";

export type UnderwaterStageId =
  | "surface-ocean"
  | "entering-water"
  | "marine-descent"
  | "city-approach"
  | "city-angled";

export interface UnderwaterCameraEvaluation {
  stage: UnderwaterStageId;
  label: string;
  subtitle: string;
  cameraPos: THREE.Vector3;
  cameraTarget: THREE.Vector3;
  submersion: number;
  crossingSurface: boolean;
  cityArrived: boolean;
  depthMeters: number;
  bgColor: THREE.Color;
  fogColor: THREE.Color;
  fogDensity: number;
  sunColor: THREE.Color;
  sunIntensity: number;
  ambientColor: THREE.Color;
  ambientIntensity: number;
}

/**
 * Slightly angled overhead opening camera (~67° downward pitch).
 * Preserves full readability of the beach composition and "hi, I'm Reva",
 * while giving sand ridges, keepsakes, shadows, and the rolling 3D incoming wave
 * genuine spatial depth and volume. Stationary throughout the intro & wave.
 */
export const BEACH_CAMERA_POS = new THREE.Vector3(0, 8.3, 3.55);
export const BEACH_CAMERA_TARGET = new THREE.Vector3(0, 0, -0.35);
export const CAMERA_BEACH_Y = BEACH_CAMERA_POS.y;
export const CITY_FLOOR_Y = -58.0;

/** Default cinematic angled city overview once guided underwater descent completes */
export const CITY_DEFAULT_CAMERA_POS = new THREE.Vector3(0, -38.5, 34.0);
export const CITY_DEFAULT_CAMERA_TARGET = new THREE.Vector3(0, -53.2, -5.0);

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

const COL_BEACH = new THREE.Color("#d9ccb5");
const COL_OCEAN_TOP = new THREE.Color("#0b3a54");
const COL_MID_DEPTH = new THREE.Color("#083047");
const COL_DEEP_CITY = new THREE.Color("#051b2a");

const SUN_BEACH = new THREE.Color("#fff3da");
const SUN_SHALLOW = new THREE.Color("#7adce2");
const SUN_DEEP = new THREE.Color("#4a9db8");

const AMB_BEACH = new THREE.Color("#e8e4d8");
const AMB_DEEP = new THREE.Color("#17556d");

/**
 * Pure deterministic evaluator for the scroll-driven underwater journey (p in [0, 1]).
 * Starts seamlessly from the slightly angled overhead camera (BEACH_CAMERA_POS -> BEACH_CAMERA_TARGET)
 * and remains completely stationary while `oceanEstablished === false`.
 */
export function evaluateUnderwaterJourney(
  rawScrollProgress: number,
  oceanEstablished: boolean,
  tideProgress: number
): UnderwaterCameraEvaluation {
  const p = oceanEstablished ? clamp01(rawScrollProgress) : 0;

  const entryFrac = smoothstep(remap(p, 0.0, 0.26));
  const deepFrac = smoothstep(remap(p, 0.22, 0.92));
  const tiltFrac = smoothstep(remap(p, 0.22, 0.92));

  const camY =
    BEACH_CAMERA_POS.y +
    (-9.5 - BEACH_CAMERA_POS.y) * entryFrac +
    (CITY_DEFAULT_CAMERA_POS.y - -9.5) * deepFrac;

  const camZ =
    BEACH_CAMERA_POS.z +
    (CITY_DEFAULT_CAMERA_POS.z - BEACH_CAMERA_POS.z) * tiltFrac;

  const targetY =
    BEACH_CAMERA_TARGET.y +
    (-22.0 - BEACH_CAMERA_TARGET.y) * entryFrac +
    (CITY_DEFAULT_CAMERA_TARGET.y - -22.0) * deepFrac;

  const targetZ =
    BEACH_CAMERA_TARGET.z +
    (CITY_DEFAULT_CAMERA_TARGET.z - BEACH_CAMERA_TARGET.z) * tiltFrac;

  const cameraPos = new THREE.Vector3(0, camY, camZ);
  const cameraTarget = new THREE.Vector3(0, targetY, targetZ);

  const surfaceTideFactor = smoothstep(remap(tideProgress, 0.45, 0.96));
  const submersion = smoothstep(remap(camY, 1.0, -3.5));
  const depthBlend = smoothstep(remap(camY, -6.0, CITY_DEFAULT_CAMERA_POS.y));

  const bgColor = new THREE.Color()
    .copy(COL_BEACH)
    .lerp(COL_OCEAN_TOP, surfaceTideFactor)
    .lerp(COL_MID_DEPTH, submersion)
    .lerp(COL_DEEP_CITY, depthBlend);

  const fogColor = bgColor.clone();
  const fogDensity =
    0.0004 * (1 - submersion) + (0.0145 - depthBlend * 0.0055) * submersion;

  const sunColor = new THREE.Color()
    .copy(SUN_BEACH)
    .lerp(SUN_SHALLOW, submersion)
    .lerp(SUN_DEEP, depthBlend * 0.72);

  const sunIntensity =
    2.7 * (1 - submersion) + (1.9 - depthBlend * 0.38) * submersion;

  const ambientColor = new THREE.Color()
    .copy(AMB_BEACH)
    .lerp(AMB_DEEP, submersion);

  const ambientIntensity = 0.82 * (1 - submersion) + 0.72 * submersion;

  const crossingSurface = camY < 0.85 && camY > -1.35;
  const cityArrived = oceanEstablished && p >= 0.9;
  const depthMeters = camY > 0.5 ? 0 : Math.round(camY);

  let stage: UnderwaterStageId = "surface-ocean";
  let label = "Open Ocean";
  let subtitle = "Scroll to descend below the surface";

  if (p < 0.06) {
    stage = "surface-ocean";
    label = "Ocean Surface";
    subtitle = "Scroll to dive below the surface";
  } else if (p < 0.26) {
    stage = "entering-water";
    label = "Entering the Water";
    subtitle = "Slipping beneath the waves";
  } else if (p < 0.65) {
    stage = "marine-descent";
    label = "Living Depths";
    subtitle = "Descending through marine life";
  } else if (p < 0.9) {
    stage = "city-approach";
    label = "Sunken Horizon";
    subtitle = "Tilting toward the submerged city";
  } else {
    stage = "city-angled";
    label = "The Sunken City";
    subtitle = "Explore buildings or unlock free 3D camera";
  }

  return {
    stage,
    label,
    subtitle,
    cameraPos,
    cameraTarget,
    submersion,
    crossingSurface,
    cityArrived,
    depthMeters,
    bgColor,
    fogColor,
    fogDensity,
    sunColor,
    sunIntensity,
    ambientColor,
    ambientIntensity,
  };
}
