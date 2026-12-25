export type BuildingId =
  | "workshop"
  | "innovation"
  | "library"
  | "gallery"
  | "tower";

export type JourneyChapterId =
  | "beach"
  | "shoreline"
  | "submersion"
  | "reef"
  | "city"
  | "plaza";

export interface JourneyChapter {
  id: JourneyChapterId;
  label: string;
  depthLabel: string;
  scrollProgress: number; // 0..1
  subtitle: string;
}

export interface BuildingConfig {
  id: BuildingId;
  name: string;
  district: string;
  tagline: string;
  shortDescription: string;
  position: [number, number, number];
  /** Camera position when gliding up to the building entrance */
  cameraPos: [number, number, number];
  /** Camera lookAt target at the entrance */
  cameraTarget: [number, number, number];
  /** Normalized 2D coordinates on the sunken city minimap (0..100) */
  mapCoords: { x: number; y: number };
  accentColor: string;
  emissiveColor: string;
}

export interface PortfolioProject {
  slug: string;
  building: "workshop" | "innovation" | "gallery";
  title: string;
  subtitle: string;
  category: string;
  year: string;
  isPlaceholder: boolean;
  summary: string;
  description: string[];
  architecture: string;
  specs?: { label: string; value: string }[];
  results?: string[];
  stack: string[];
  githubUrl?: string;
  liveUrl?: string;
  docsUrl?: string;
  /** Optional interactive visual key for Workshop 3D viewer or Innovation demo */
  interactivePreview?: "arm-viewer" | "sensor-viewer" | "vision-kernel" | "kinematics";
  imageAlt: string;
}

export interface LibraryTimelineItem {
  id: string;
  period: string;
  title: string;
  organization: string;
  description: string;
  kind: "education" | "achievement" | "experience";
  isPlaceholder: boolean;
}

export interface SkillCategory {
  id: string;
  title: string;
  items: { name: string; detail: string }[];
}

export interface SocialChannel {
  label: string;
  handle: string;
  href: string;
  kind: "email" | "github" | "linkedin" | "other";
  isPlaceholder: boolean;
}
