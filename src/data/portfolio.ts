import type {
  BuildingConfig,
  JourneyChapter,
  LibraryTimelineItem,
  PortfolioProject,
  SkillCategory,
  SocialChannel,
} from "@/types/world";

export const REVA_PROFILE = {
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "https://example.com",
  name: "Reva Hattekar",
  firstName: "Reva",
  heroTagline:
    "Exploring creative technology, AI, robotics and building things on the internet.",
  roleTitle: "Creative Technologist · AI, Robotics & Interactive Web",
  location: "[Placeholder: Your City, Country]",
  email: "hello@reva-hattekar.example",
  resumePdfPath: "/resume/reva-hattekar-resume.pdf",
  seo: {
    title: "Reva Hattekar — Below the Surface | Interactive 3D Portfolio",
    description:
      "An immersive 3D coastal-to-underwater portfolio experience by Reva Hattekar exploring creative technology, artificial intelligence, computer vision, robotics, and web engineering.",
    keywords: [
      "Reva Hattekar",
      "Below the Surface",
      "3D portfolio",
      "creative developer",
      "Three.js portfolio",
      "AI ML",
      "computer vision",
      "robotics",
      "Next.js",
    ],
  },
  aboutParagraphs: [
    "[Placeholder Bio 1] Replace with Reva Hattekar's personal introduction—what sparks your curiosity across creative technology, AI, robotics, and interactive software on the web.",
    "[Placeholder Bio 2] Share what you are currently studying, researching, or prototyping, and the kinds of interdisciplinary projects you love bringing to life.",
  ],
};

export const JOURNEY_CHAPTERS: JourneyChapter[] = [
  {
    id: "beach",
    label: "Surface",
    depthLabel: "0m · Ocean Surface",
    scrollProgress: 0.0,
    subtitle: "Top-down over the open ocean",
  },
  {
    id: "submersion",
    label: "Dive",
    depthLabel: "-8m · Entering Water",
    scrollProgress: 0.22,
    subtitle: "Crossing beneath the waves",
  },
  {
    id: "reef",
    label: "Marine Life",
    depthLabel: "-22m · Living Depths",
    scrollProgress: 0.52,
    subtitle: "Descending & tilting toward the city",
  },
  {
    id: "plaza",
    label: "Sunken City",
    depthLabel: "-38m · Angled Vista",
    scrollProgress: 0.95,
    subtitle: "Explore the five portfolio landmarks",
  },
];

/**
 * Five architecturally distinct Mediterranean-marine landmarks arranged around
 * the Sunken Compass Plaza centered directly beneath the vertical descent axis (0, -58, 0).
 */
export const CITY_BUILDINGS: BuildingConfig[] = [
  {
    id: "workshop",
    name: "The Workshop",
    district: "West Foundry Terrace",
    tagline: "Robotics, Hardware & Engineering",
    shortDescription:
      "Octagonal stone-and-bronze foundry housing robotics builds, technical specs, and interactive 3D hardware workbench.",
    position: [-24, -58.0, 5],
    cameraPos: [-12.5, -52.2, 11.5],
    cameraTarget: [-23.5, -53.8, 5.2],
    mapCoords: { x: 18, y: 58 },
    accentColor: "#e6a960",
    emissiveColor: "#f2b866",
  },
  {
    id: "innovation",
    name: "The Innovation Centre",
    district: "Northwest Observatory",
    tagline: "AI, Machine Learning & Computer Vision",
    shortDescription:
      "Tiered glass-and-limestone rotunda showcasing applied AI/ML systems, vision architectures, and live optical demos.",
    position: [-15, -58.0, -17],
    cameraPos: [-8.5, -51.8, -5.0],
    cameraTarget: [-14.8, -53.5, -16.5],
    mapCoords: { x: 32, y: 24 },
    accentColor: "#6fd4d0",
    emissiveColor: "#6ae6df",
  },
  {
    id: "library",
    name: "The Library",
    district: "North Grand Acropolis",
    tagline: "About Reva, Education, Skills & Timeline",
    shortDescription:
      "Colonnaded coastal sanctuary with vaulted arches holding personal notes, education, skills, and achievements.",
    position: [0, -57.6, -24],
    cameraPos: [0, -51.2, -9.5],
    cameraTarget: [0, -52.8, -23.0],
    mapCoords: { x: 50, y: 15 },
    accentColor: "#f2be72",
    emissiveColor: "#ffd08a",
  },
  {
    id: "gallery",
    name: "The Project Gallery",
    district: "Northeast Sea-Glass Pavilion",
    tagline: "Selected Software & Creative Dev Projects",
    shortDescription:
      "Twin-arched mosaic pavilion curating full-stack software, creative coding, and interactive web builds.",
    position: [16, -58.0, -16],
    cameraPos: [9.5, -52.0, -4.5],
    cameraTarget: [15.5, -53.5, -15.5],
    mapCoords: { x: 68, y: 26 },
    accentColor: "#e89284",
    emissiveColor: "#f5a293",
  },
  {
    id: "tower",
    name: "The Communication Tower",
    district: "East Lantern Point",
    tagline: "Contact, Links & Direct Signal",
    shortDescription:
      "Stepped limestone lighthouse with spiral walkway and warm lantern beacon for sending a message or connecting.",
    position: [24, -58.0, 6],
    cameraPos: [13.0, -51.5, 12.5],
    cameraTarget: [23.2, -52.2, 6.2],
    mapCoords: { x: 82, y: 60 },
    accentColor: "#9dc5f0",
    emissiveColor: "#9cd6ff",
  },
];

export const PORTFOLIO_PROJECTS: PortfolioProject[] = [
  // WORKSHOP — Robotics & Hardware
  {
    slug: "placeholder-autonomous-rover-platform",
    building: "workshop",
    title: "[Placeholder Robotics Project 01 — Autonomous Manipulator / Rover]",
    subtitle: "Mechatronic control, kinematics & embedded telemetry prototype",
    category: "Robotics & Hardware",
    year: "[YYYY]",
    isPlaceholder: true,
    summary:
      "Clearly marked placeholder for a robotics or hardware engineering build—complete with technical specs, interactive 3D inspection, and documentation links.",
    description: [
      "[Placeholder Problem & Platform] Describe the physical robot, manipulator, drone, or embedded hardware assembly you designed and what task it performs.",
      "[Placeholder Control & Firmware] Explain your actuator/sensor loop, ROS 2 or microcontroller architecture, kinematics solver, and real-world calibration steps.",
    ],
    architecture:
      "[Placeholder] Document the compute board, microcontroller bridge, sensor buses (I2C/SPI/UART/CAN), and real-time safety interlocks.",
    specs: [
      { label: "Compute", value: "[Placeholder: Jetson / Raspberry Pi / MCU]" },
      { label: "Actuation", value: "[Placeholder: DOF / Motor Type]" },
      { label: "Sensors", value: "[Placeholder: IMU, Depth Cam, Encoders]" },
      { label: "Framework", value: "[Placeholder: ROS 2 / C++ / FreeRTOS]" },
    ],
    stack: ["C++", "ROS 2", "Python", "Embedded C", "CAD"],
    githubUrl: "https://github.com/your-username/placeholder-robotics-01",
    docsUrl: "#documentation-placeholder",
    interactivePreview: "arm-viewer",
    imageAlt: "Interactive 3D robotic manipulator artifact preview inside The Workshop",
  },
  {
    slug: "placeholder-embedded-sensor-pod",
    building: "workshop",
    title: "[Placeholder Hardware Project 02 — Embedded Sensing Node]",
    subtitle: "Low-power sensor fusion enclosure & live diagnostics",
    category: "Embedded Systems",
    year: "[YYYY]",
    isPlaceholder: true,
    summary:
      "Clearly marked placeholder for a custom PCB, microcontroller instrument, or environmental sensing rig.",
    description: [
      "[Placeholder Hardware Design] Outline your sensor array, enclosure design, power budget, and firmware architecture.",
      "[Placeholder Validation] Share how you calibrated measurements and visualized telemetry streams.",
    ],
    architecture:
      "[Placeholder] Summarize sampling frequency, filtering (e.g., complementary/Kalman), and wireless or serial transport.",
    specs: [
      { label: "Controller", value: "[Placeholder: ESP32 / STM32]" },
      { label: "Protocol", value: "[Placeholder: BLE / MQTT / Serial]" },
      { label: "Power", value: "[Placeholder: Battery / Regulation]" },
      { label: "Enclosure", value: "[Placeholder: 3D Printed / Machined]" },
    ],
    stack: ["C / C++", "ESP32", "KiCad", "WebSerial", "TypeScript"],
    githubUrl: "https://github.com/your-username/placeholder-hardware-02",
    interactivePreview: "sensor-viewer",
    imageAlt: "Interactive 3D embedded sensor pod artifact preview inside The Workshop",
  },

  // INNOVATION CENTRE — AI / ML & Computer Vision
  {
    slug: "placeholder-spatial-vision-perception",
    building: "innovation",
    title: "[Placeholder AI/CV Project 01 — Real-Time Spatial Perception]",
    subtitle: "Computer vision detection, segmentation & visual inspection",
    category: "Computer Vision & AI",
    year: "[YYYY]",
    isPlaceholder: true,
    summary:
      "Clearly marked placeholder for a computer vision or deep learning project—paired with an interactive in-browser 3×3 convolution kernel workbench.",
    description: [
      "[Placeholder Motivation] Explain the visual perception challenge, data pipeline, and how the model operates under real lighting or motion conditions.",
      "[Placeholder Model & Pipeline] Detail training/evaluation methodology, post-processing, and inference optimization choices.",
    ],
    architecture:
      "[Placeholder] Frame capture → preprocessing & normalization → backbone/head inference → spatial tracking & UI overlay.",
    results: [
      "[Placeholder Result 1] Replace with real measured evaluation outcomes or qualitative observations.",
      "[Placeholder Result 2] Replace with inference latency, hardware target, or robustness takeaway.",
    ],
    stack: ["Python", "PyTorch", "OpenCV", "ONNX", "TypeScript"],
    githubUrl: "https://github.com/your-username/placeholder-vision-01",
    interactivePreview: "vision-kernel",
    imageAlt: "Computer vision spatial perception pipeline inside The Innovation Centre",
  },
  {
    slug: "placeholder-applied-ml-motion-intelligence",
    building: "innovation",
    title: "[Placeholder AI/ML Project 02 — Motion Planning & Applied ML]",
    subtitle: "Learned policies, inverse kinematics & interpretable visualization",
    category: "Machine Learning",
    year: "[YYYY]",
    isPlaceholder: true,
    summary:
      "Clearly marked placeholder for an AI/ML research or applied intelligence project, accompanied by an interactive 2-DOF planar kinematics demonstration.",
    description: [
      "[Placeholder Research Focus] Describe the learning objective, simulation or dataset environment, and evaluation criteria.",
      "[Placeholder Interpretability] Highlight how visual tools helped debug model behavior and edge cases.",
    ],
    architecture:
      "[Placeholder] State representation → policy/solver module → trajectory smoothing → interactive browser telemetry.",
    results: [
      "[Placeholder Outcome 1] Replace with verified experiment findings.",
      "[Placeholder Outcome 2] Replace with ablation or deployment lessons learned.",
    ],
    stack: ["Python", "PyTorch", "NumPy", "Canvas 2D", "Next.js"],
    githubUrl: "https://github.com/your-username/placeholder-ml-02",
    interactivePreview: "kinematics",
    imageAlt: "Applied machine learning and kinematics sandbox inside The Innovation Centre",
  },

  // PROJECT GALLERY — Software & Creative Dev
  {
    slug: "placeholder-creative-web-experience",
    building: "gallery",
    title: "[Placeholder Software Project 01 — Interactive Web Platform]",
    subtitle: "Creative frontend engineering, custom graphics & design system",
    category: "Creative Development",
    year: "[YYYY]",
    isPlaceholder: true,
    summary:
      "Clearly marked placeholder for a flagship web application or creative coding project showcasing visual polish, accessibility, and frontend architecture.",
    description: [
      "[Placeholder Overview] Share what the application does, who uses it, and what makes its interaction model stand out.",
      "[Placeholder Engineering] Detail component boundaries, rendering performance, state architecture, and accessibility decisions.",
    ],
    architecture:
      "[Placeholder] Next.js App Router + modular TypeScript architecture + custom Canvas/WebGL visuals.",
    stack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Three.js"],
    githubUrl: "https://github.com/your-username/placeholder-web-01",
    liveUrl: "https://example.com",
    imageAlt: "Selected software and creative web project showcase in The Project Gallery",
  },
  {
    slug: "placeholder-developer-tool-and-visualizer",
    building: "gallery",
    title: "[Placeholder Software Project 02 — Full-Stack Tooling & Visualization]",
    subtitle: "Developer workflow tool with real-time data exploration",
    category: "Software Engineering",
    year: "[YYYY]",
    isPlaceholder: true,
    summary:
      "Clearly marked placeholder for a full-stack tool, API platform, or interactive data visualizer built for clarity and speed.",
    description: [
      "[Placeholder Overview] Describe the workflow bottleneck you solved and how users interact with the tool.",
      "[Placeholder Implementation] Summarize backend/API design, persistence, and responsive frontend ergonomics.",
    ],
    architecture:
      "[Placeholder] Typed API layer, structured state management, and fast client rendering.",
    stack: ["TypeScript", "React", "Node.js", "PostgreSQL", "GLSL"],
    githubUrl: "https://github.com/your-username/placeholder-web-02",
    liveUrl: undefined,
    imageAlt: "Full-stack developer tool preview in The Project Gallery",
  },
];

export const LIBRARY_TIMELINE: LibraryTimelineItem[] = [
  {
    id: "edu-1",
    period: "[YYYY – YYYY]",
    title: "[Placeholder: Degree & Major]",
    organization: "[Placeholder: University / Institution]",
    description:
      "[Placeholder] Add your degree focus, relevant coursework in AI, computer vision, robotics, and software engineering, or lab research.",
    kind: "education",
    isPlaceholder: true,
  },
  {
    id: "exp-1",
    period: "[YYYY – Present]",
    title: "[Placeholder: Role / Research / Builder Focus]",
    organization: "[Placeholder: Team, Lab, or Independent Studio]",
    description:
      "[Placeholder] Summarize real responsibilities and systems you built—avoid fabricated stats.",
    kind: "experience",
    isPlaceholder: true,
  },
  {
    id: "ach-1",
    period: "[YYYY]",
    title: "[Placeholder: Achievement, Publication, Hackathon, or Recognition]",
    organization: "[Placeholder: Event / Organization]",
    description:
      "[Placeholder] Add verified awards, talks, open-source milestones, or publications once supplied.",
    kind: "achievement",
    isPlaceholder: true,
  },
];

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    id: "creative-frontend",
    title: "Frontend & Creative Tech",
    items: [
      { name: "TypeScript & React", detail: "Modular UI systems & Next.js App Router" },
      { name: "Three.js & React Three Fiber", detail: "Real-time 3D worlds & shaders" },
      { name: "GSAP & ScrollTrigger", detail: "Choreographed motion & camera rails" },
      { name: "GLSL & HTML5 Canvas", detail: "Custom water, caustics & visualizers" },
      { name: "Tailwind CSS & A11y", detail: "Responsive systems & semantic HTML" },
    ],
  },
  {
    id: "ai-cv",
    title: "AI, ML & Computer Vision",
    items: [
      { name: "Python & PyTorch", detail: "Model development, training & evaluation" },
      { name: "OpenCV & Spatial Geometry", detail: "Image processing & perception pipelines" },
      { name: "NumPy & SciPy", detail: "Numerical modeling & signal filtering" },
      { name: "Edge / Browser Inference", detail: "Interactive ML demos & ONNX workflows" },
    ],
  },
  {
    id: "robotics-hw",
    title: "Robotics & Embedded Systems",
    items: [
      { name: "C++ & Embedded C", detail: "Control loops & real-time firmware" },
      { name: "ROS 2", detail: "Nodes, TF2 frames & simulation bridges" },
      { name: "Kinematics & Sensor Fusion", detail: "FK/IK solvers & state estimation" },
      { name: "Microcontrollers & Linux", detail: "ESP32, Raspberry Pi, Jetson & hardware IO" },
    ],
  },
];

export const SOCIAL_CHANNELS: SocialChannel[] = [
  {
    label: "Email",
    handle: "hello@reva-hattekar.example",
    href: "mailto:hello@reva-hattekar.example",
    kind: "email",
    isPlaceholder: true,
  },
  {
    label: "GitHub",
    handle: "github.com/your-username",
    href: "https://github.com/your-username",
    kind: "github",
    isPlaceholder: true,
  },
  {
    label: "LinkedIn",
    handle: "linkedin.com/in/your-profile",
    href: "https://linkedin.com/in/your-profile",
    kind: "linkedin",
    isPlaceholder: true,
  },
  {
    label: "Creative Lab / Notes",
    handle: "[Placeholder: X / Bluesky / Read.cv]",
    href: "https://example.com",
    kind: "other",
    isPlaceholder: true,
  },
];

export function getProjectBySlug(slug: string): PortfolioProject | undefined {
  return PORTFOLIO_PROJECTS.find((p) => p.slug === slug);
}

export function getBuildingById(id: string): BuildingConfig | undefined {
  return CITY_BUILDINGS.find((b) => b.id === id);
}
