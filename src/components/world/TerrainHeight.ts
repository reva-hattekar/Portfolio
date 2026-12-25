import { CITY_FLOOR_Y } from "@/lib/journeyTimeline";

/**
 * Underwater seabed basin elevation function centered on (0, CITY_FLOOR_Y, 0).
 * Keeps the central Sunken Compass Plaza and all five building pads level at Y ≈ -58.0,
 * rising gently into sculpted submerged limestone cove ridges beyond radius 32.
 */
export function getTerrainHeight(x: number, z: number): number {
  const dist = Math.hypot(x, z);
  const coveRise = Math.min(8.5, Math.max(0, (dist - 30) * 0.16));
  const undulation =
    (Math.sin(x * 0.08 + z * 0.07) * 0.42 +
      Math.cos(x * 0.14 - z * 0.11) * 0.24) *
    Math.min(1, Math.max(0, (dist - 16) / 18));

  return CITY_FLOOR_Y + coveRise + undulation;
}
