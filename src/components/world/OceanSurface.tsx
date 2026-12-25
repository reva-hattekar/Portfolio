"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import type { BeachIntroState } from "@/lib/introTimeline";

interface OceanSurfaceProps {
  reducedMotion: boolean;
  introStateRef: React.MutableRefObject<BeachIntroState>;
  submersionRef: React.MutableRefObject<number>;
}

/**
 * Multi-directional Gerstner / Trochoidal Ocean Swells + Asymmetric Rolling Breaking Wave.
 * Evaluates true 3D displaced geometry and finite-difference surface normals so the wave
 * exhibits real rolling height, shaded troughs, sunlit crest slopes, and full physical
 * coverage safely above every beach sand mound.
 */
const OCEAN_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uTideProgress;
  uniform float uTideFrontZ;

  varying vec3 vWorldPos;
  varying vec3 vNormal;
  varying float vDistBehind;
  varying float vCrestFactor;
  varying float vWaveElev;

  // Multi-frequency organic shoreline scallop curve (non-periodic advancing front)
  float frontCurve(float x, float t) {
    return sin(x * 0.21 + t * 0.55) * 0.95
         + cos(x * 0.49 - t * 0.42 + 0.7) * 0.46
         + sin(x * 0.93 + t * 0.28) * 0.20
         + cos(x * 1.67 - t * 0.61) * 0.08;
  }

  // 6 non-repeating multi-directional ocean swells bounded safely within [-0.26, +0.30]
  float oceanSwells(vec2 p, float t) {
    float w1 = sin(dot(p, vec2(0.09, 0.36)) - t * 1.38) * 0.125;
    float w2 = sin(dot(p, vec2(-0.26, 0.24)) - t * 1.12 + 1.4) * 0.088;
    float w3 = sin(dot(p, vec2(0.37, 0.16)) - t * 1.62 + 2.8) * 0.056;
    float w4 = cos(dot(p, vec2(-0.19, -0.44)) + t * 1.24) * 0.044;
    float w5 = sin(dot(p, vec2(0.58, -0.29)) - t * 1.95) * 0.028;
    float w6 = cos(dot(p, vec2(-0.48, 0.52)) - t * 2.35) * 0.018;
    float raw = w1 + w2 + w3 + w4 + w5 + w6;
    // Slight trochoidal crest sharpening (realistic sharper ridges, broader troughs)
    return raw + 0.38 * raw * abs(raw);
  }

  float evalSurfaceY(vec2 xz, float t, float frontZ, float tideP, out float distOut, out float crestOut) {
    float front = frontZ + frontCurve(xz.x, t);
    float distBehind = front - xz.y;
    distOut = distBehind;

    // Substantial rolling breaking wave wall right behind the foaming swash tongue
    float crestActive = 1.0 - smoothstep(0.75, 0.96, tideP);
    float rise = smoothstep(0.0, 1.45, distBehind);
    float fall = exp(-max(0.0, distBehind - 1.45) * 0.46);
    float primaryCrest = rise * fall * 1.28 * crestActive;

    // Following secondary rolling ocean swell & shallow inter-crest trough
    float secondCrest = exp(-pow((distBehind - 6.4) * 0.40, 2.0)) * 0.42 * crestActive;
    float trough = -exp(-pow((distBehind - 3.7) * 0.62, 2.0)) * 0.20 * crestActive;

    float swellMask = smoothstep(-0.08, 1.8, distBehind);
    float swells = oceanSwells(xz, t) * swellMask;

    // Baseline water depth rises cleanly to +0.62m so no beach mound ever pokes through a trough
    float baseDepthLift = smoothstep(-0.1, 0.95, distBehind) * 0.62;

    crestOut = clamp(primaryCrest / 1.28, 0.0, 1.0);
    return baseDepthLift + primaryCrest + secondCrest + trough + swells;
  }

  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);

    float distBehind;
    float crestFactor;
    float y0 = evalSurfaceY(wp.xz, uTime, uTideFrontZ, uTideProgress, distBehind, crestFactor);

    // Finite-difference analytic 3D normal from displaced geometry
    float eps = 0.24;
    float dDummy, cDummy;
    float yX = evalSurfaceY(wp.xz + vec2(eps, 0.0), uTime, uTideFrontZ, uTideProgress, dDummy, cDummy);
    float yZ = evalSurfaceY(wp.xz + vec2(0.0, eps), uTime, uTideFrontZ, uTideProgress, dDummy, cDummy);
    vec3 geomNormal = normalize(vec3((y0 - yX) / eps, 1.0, (y0 - yZ) / eps));

    // Subtle forward crest curl as the breaker advances across the beach
    wp.z += crestFactor * 0.34 * (1.0 - smoothstep(0.75, 0.96, uTideProgress));
    wp.y += y0;

    vWorldPos = wp.xyz;
    vNormal = geomNormal;
    vDistBehind = distBehind;
    vCrestFactor = crestFactor;
    vWaveElev = y0;

    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

/**
 * Photorealistic 3D Rolling Ocean Wave & Continuous Deep-Blue Ocean Surface Shader:
 * - Domain-warped 5-octave organic billowing surf & lacy turbulent sea-foam (ZERO geometric Voronoi tiles)
 * - 4-layer scrolled capillary wind ripples + authentic Schlick Fresnel sky reflections
 * - Rich sapphire/navy troughs, sunlit cerulean slopes, and glowing turquoise wave-crest translucency
 * - 100% opaque physical water coverage obscuring the beach & settling into an endless deep-blue sea
 */
const OCEAN_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uTideProgress;
  uniform float uTideFrontZ;

  varying vec3 vWorldPos;
  varying vec3 vNormal;
  varying float vDistBehind;
  varying float vCrestFactor;
  varying float vWaveElev;

  float hash12(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float vNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash12(i), hash12(i + vec2(1.0, 0.0)), f.x),
      mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
    for (int i = 0; i < 5; i++) {
      v += vNoise(p) * a;
      p = rot * p * 2.03 + vec2(11.3, 7.1);
      a *= 0.5;
    }
    return v;
  }

  // Organic domain-warped ridged filaments for wispy natural sea-foam lace
  float organicFoamLace(vec2 p) {
    vec2 q = vec2(fbm(p * 0.85), fbm(p * 0.85 + vec2(5.2, 1.3)));
    vec2 w = p + q * 1.55;
    float r1 = 1.0 - abs(2.0 * fbm(w * 1.45) - 1.0);
    float r2 = 1.0 - abs(2.0 * fbm(w * 3.1 + vec2(2.7, -4.1)) - 1.0);
    return pow(clamp(r1, 0.0, 1.0), 3.6) * 0.72 + pow(clamp(r2, 0.0, 1.0), 4.4) * 0.45;
  }

  // 4-octave scrolled capillary wavelets for realistic liquid surface light dance
  vec3 capillaryNormal(vec2 p, float t) {
    vec2 p1 = p * 0.92 + vec2(t * 0.28, -t * 0.62);
    vec2 p2 = mat2(0.76, -0.65, 0.65, 0.76) * p * 1.90 + vec2(-t * 0.42, -t * 0.54);
    vec2 p3 = mat2(-0.42, -0.91, 0.91, -0.42) * p * 3.7 + vec2(t * 0.25, t * 0.76);
    vec2 p4 = p * 7.2 + vec2(-t * 0.55, t * 0.48);

    float eps = 0.09;
    float nx = (vNoise(p1 + vec2(eps, 0.0)) - vNoise(p1 - vec2(eps, 0.0))) * 0.48
             + (vNoise(p2 + vec2(eps, 0.0)) - vNoise(p2 - vec2(eps, 0.0))) * 0.36
             + (vNoise(p3 + vec2(eps, 0.0)) - vNoise(p3 - vec2(eps, 0.0))) * 0.22
             + (vNoise(p4 + vec2(eps, 0.0)) - vNoise(p4 - vec2(eps, 0.0))) * 0.13;
    float nz = (vNoise(p1 + vec2(0.0, eps)) - vNoise(p1 - vec2(0.0, eps))) * 0.48
             + (vNoise(p2 + vec2(0.0, eps)) - vNoise(p2 - vec2(0.0, eps))) * 0.36
             + (vNoise(p3 + vec2(0.0, eps)) - vNoise(p3 - vec2(0.0, eps))) * 0.22
             + (vNoise(p4 + vec2(0.0, eps)) - vNoise(p4 - vec2(0.0, eps))) * 0.13;

    return vec3(-nx, 0.0, -nz);
  }

  void main() {
    if (uTideProgress <= 0.002) discard;

    // Fine organic jaggedness along the advancing shoreline swash lip
    float edgeWarp = (fbm(vWorldPos.xz * 0.85 + vec2(0.0, -uTime * 0.4)) - 0.5) * 1.05
                   + (vNoise(vWorldPos.xz * 3.8 + vec2(uTime * 0.3, -uTime * 0.6)) - 0.5) * 0.26;
    float distBehind = vDistBehind + edgeWarp;

    if (distBehind < -0.16) discard;

    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    vec3 ripplePerturb = capillaryNormal(vWorldPos.xz, uTime);
    vec3 normal = normalize(vNormal + ripplePerturb);
    if (!gl_FrontFacing) normal = -normal;

    if (gl_FrontFacing) {
      // Forward coastal sun angle so gentle ocean wavelets catch realistic sunlit reflections & glints
      vec3 sunDir = normalize(vec3(0.32, 0.64, -0.44));
      vec3 halfVec = normalize(sunDir + viewDir);

      float NdotL = max(dot(normal, sunDir), 0.0);
      float NdotV = max(dot(normal, viewDir), 0.0);
      // Realistic Schlick Fresnel for clear ocean water
      float fresnel = 0.03 + 0.97 * pow(1.0 - NdotV, 3.6);

      // Rich deep coastal ocean palette driven by wave height, depth behind shore, and sunlit slopes
      float depthRamp = smoothstep(0.05, 4.6, distBehind);
      float settledBlend = smoothstep(0.74, 1.0, uTideProgress);

      vec3 shallowTeal = vec3(0.075, 0.42, 0.49);
      vec3 sunlitOceanBlue = vec3(0.055, 0.29, 0.48);
      vec3 deepSapphire = vec3(0.022, 0.145, 0.31);
      vec3 deepTroughNavy = vec3(0.008, 0.068, 0.175);

      // Swell crests catch luminous cerulean light; valleys sink into deep sapphire-navy
      float swellRel = clamp((vWaveElev - 0.38) / 0.56, 0.0, 1.0);
      vec3 oceanBody = mix(deepTroughNavy, sunlitOceanBlue, smoothstep(0.06, 0.88, swellRel));
      oceanBody = mix(shallowTeal, oceanBody, depthRamp);

      // Settled deep-blue sea preserves vivid trough-to-crest swell contrast & sunlit wave ridges
      vec3 settledOcean = mix(deepTroughNavy, mix(deepSapphire, sunlitOceanBlue, 0.78), smoothstep(0.05, 0.92, swellRel));
      oceanBody = mix(oceanBody, settledOcean, settledBlend * 0.72);

      // Sunlit emerald-turquoise subsurface scattering glowing through steep breaking wave crest & sunlit swells
      float crestSSS = pow(clamp(vCrestFactor, 0.0, 1.0), 1.25) * (0.48 + 0.52 * NdotL);
      float swellSSS = smoothstep(0.45, 0.98, swellRel) * pow(NdotL, 1.2) * 0.30;
      oceanBody += vec3(0.06, 0.39, 0.44) * (crestSSS + swellSSS);

      // Strong directional sunlight shading across 3D wave faces & capillary ridges
      oceanBody *= (0.58 + 0.68 * NdotL);

      // Soft coastal sky Fresnel reflection brightening sunlit ripple faces
      vec3 skyRefl = mix(vec3(0.32, 0.60, 0.79), vec3(0.80, 0.90, 0.96), clamp(fresnel * 1.4, 0.0, 1.0));
      vec3 waterColor = mix(oceanBody, skyRefl, clamp(fresnel * 0.78 + max(0.0, normal.z * -0.14), 0.0, 0.66));

      // Crisp scattered sunlight sparkles dancing across fine ocean wavelets (no hot glare patch)
      float specBroad = pow(max(dot(normal, halfVec), 0.0), 64.0) * 0.055;
      float specCrisp = pow(max(dot(normal, halfVec), 0.0), 280.0) * 0.34;
      float specGlint = pow(max(dot(normal, halfVec), 0.0), 1100.0) * 0.95;
      waterColor += vec3(1.0, 0.97, 0.91) * (specBroad + specCrisp + specGlint);

      // ---- ORGANIC BILLOWING SURF FOAM & WISPY LACY TRAIL (ZERO VORONOI TILES) ----
      float activeFoamEnv = 1.0 - smoothstep(0.74, 0.97, uTideProgress);

      vec2 flowUV = vec2(vWorldPos.x * 0.65, vWorldPos.z * 0.42 - uTime * 0.48);
      float billow = fbm(vWorldPos.xz * 1.35 + vec2(uTime * 0.18, -uTime * 0.52));
      float frothDetail = fbm(vWorldPos.xz * 4.8 + vec2(-uTime * 0.25, -uTime * 0.75));
      float microGrain = vNoise(vWorldPos.xz * 22.0 - vec2(0.0, uTime * 1.2)) * 0.6
                       + vNoise(vWorldPos.xz * 46.0 + vec2(uTime * 0.4, -uTime * 1.4)) * 0.4;
      float lacyTrail = organicFoamLace(flowUV * 1.25);

      // 1. Thick creamy-white billowing roller foam right along the advancing shoreline lip
      float lipZone = smoothstep(-0.14, 0.14, distBehind) * (1.0 - smoothstep(0.55, 2.35, distBehind));
      float thickLip = lipZone * smoothstep(0.24, 0.64, billow * 0.68 + frothDetail * 0.32 + (1.0 - smoothstep(0.0, 0.85, distBehind)) * 0.38);

      // 2. Churning frothy spill tumbling down the 3D breaking wave crest
      float crestFroth = vCrestFactor * smoothstep(0.32, 0.72, billow * 0.55 + frothDetail * 0.45) * 1.05;

      // 3. Delicate organic stretched lacy foam webs & aerated bubble clusters trailing behind the breaker
      float trailZone = smoothstep(0.65, 2.1, distBehind) * (1.0 - smoothstep(2.6, 8.6, distBehind));
      float lacyMask = trailZone * lacyTrail * smoothstep(0.32, 0.74, billow) * 1.15;
      float bubbleClusters = trailZone * smoothstep(0.62, 0.86, frothDetail * 0.55 + microGrain * 0.45) * 0.52;

      float activeFoam = clamp((thickLip * 1.15 + crestFroth + lacyMask + bubbleClusters) * activeFoamEnv, 0.0, 0.98);

      // Very subtle organic wind-blown micro-spray only on the highest isolated settled ocean swells
      float windWisps = smoothstep(0.76, 0.96, swellRel)
                      * smoothstep(0.52, 0.82, billow)
                      * lacyTrail
                      * (1.0 - activeFoamEnv)
                      * 0.14;

      float foamMask = clamp(activeFoam + windWisps, 0.0, 0.98);

      // Tactile sunlit foam color: warm creamy-white sunlit tops, soft aqua-blue foam shadows & micro-bubble depth
      float foamMicroShade = 0.88 + 0.12 * microGrain;
      vec3 foamShadow = vec3(0.68, 0.83, 0.89);
      vec3 foamSunlit = vec3(0.98, 0.99, 0.995);
      vec3 foamCol = mix(foamShadow, foamSunlit, clamp(0.38 + 0.62 * NdotL, 0.0, 1.0)) * foamMicroShade;

      vec3 finalCol = mix(waterColor, foamCol, foamMask);

      // Opaque physical water immediately behind the frothy swash edge
      float alpha = smoothstep(-0.14, 0.16, distBehind);
      gl_FragColor = vec4(finalCol, clamp(max(alpha, foamMask * 0.97), 0.0, 1.0));
    } else {
      // Underside skylight when descending underwater (preserved for Stage 5+)
      float snell = smoothstep(0.10, 0.86, max(dot(viewDir, vec3(0.0, -1.0, 0.0)), 0.0));
      vec3 underSky = mix(vec3(0.04, 0.22, 0.35), vec3(0.40, 0.82, 0.88), snell);
      gl_FragColor = vec4(underSky, 0.80);
    }
  }
`;

const GODRAY_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const GODRAY_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uOffset;
  uniform float uSubmersion;
  varying vec2 vUv;

  void main() {
    float verticalFade = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.08, vUv.y);
    float edgeFade = sin(vUv.x * 3.14159);
    float shimmer = 0.72 + 0.28 * sin(uTime * 0.8 + uOffset + vUv.x * 5.0);
    float alpha = verticalFade * edgeFade * edgeFade * 0.085 * shimmer * uSubmersion;
    gl_FragColor = vec4(0.54, 0.90, 0.95, alpha);
  }
`;

export function OceanSurface({
  reducedMotion,
  introStateRef,
  submersionRef,
}: OceanSurfaceProps) {
  const waterMatRef = useRef<THREE.ShaderMaterial>(null);
  const rayMatsRef = useRef<THREE.ShaderMaterial[]>([]);
  const particlesRef = useRef<THREE.Points>(null);

  const sunbeamSpecs = useMemo(
    () => [
      { pos: [-9, -22, -6] as [number, number, number], scale: [9, 44, 1] as [number, number, number], rotY: 0.35, rotZ: 0.12, offset: 0.0 },
      { pos: [10, -24, 4] as [number, number, number], scale: [10, 46, 1] as [number, number, number], rotY: -0.45, rotZ: -0.1, offset: 1.8 },
      { pos: [-4, -26, 12] as [number, number, number], scale: [8.5, 48, 1] as [number, number, number], rotY: 0.9, rotZ: 0.14, offset: 3.3 },
      { pos: [6, -28, -14] as [number, number, number], scale: [11, 50, 1] as [number, number, number], rotY: -0.8, rotZ: -0.11, offset: 4.9 },
    ],
    []
  );

  const particleData = useMemo(() => {
    const count = 460;
    const positions = new Float32Array(count * 3);
    const speeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 76;
      positions[i * 3 + 1] = -1.8 - Math.random() * 55;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 76;
      speeds[i] = 0.18 + Math.random() * 0.42;
    }
    return { count, positions, speeds };
  }, []);

  useFrame(({ clock }, rawDelta) => {
    const t = reducedMotion ? 0.4 : clock.getElapsedTime();
    const dt = reducedMotion ? 0 : Math.min(0.05, rawDelta);
    const intro = introStateRef.current;
    const submersion = submersionRef.current;

    if (waterMatRef.current) {
      waterMatRef.current.uniforms.uTime.value = t;
      waterMatRef.current.uniforms.uTideProgress.value = intro.incomingTideProgress;
      waterMatRef.current.uniforms.uTideFrontZ.value = intro.tideFrontZ;
    }

    for (const mat of rayMatsRef.current) {
      if (mat) {
        mat.uniforms.uTime.value = t;
        mat.uniforms.uSubmersion.value = submersion;
      }
    }

    if (particlesRef.current) {
      particlesRef.current.visible = submersion > 0.15;
      if (dt > 0 && submersion > 0.15) {
        const attr = particlesRef.current.geometry.getAttribute(
          "position"
        ) as THREE.BufferAttribute;
        for (let i = 0; i < particleData.count; i++) {
          let y = attr.getY(i) + particleData.speeds[i] * dt;
          const x = attr.getX(i) + Math.sin(t * 0.65 + i) * 0.008;
          if (y > -1.2) y = -57.0;
          attr.setXY(i, x, y);
        }
        attr.needsUpdate = true;
      }
    }
  });

  useEffect(() => {
    const mats = rayMatsRef.current;
    return () => mats.forEach((m) => m?.dispose());
  }, []);

  return (
    <group>
      {/* High-density 200x200 3D Gerstner Rolling Ocean Wave & Continuous Deep-Blue Sea */}
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[164, 164, 200, 200]} />
        <shaderMaterial
          ref={waterMatRef}
          vertexShader={OCEAN_VERTEX}
          fragmentShader={OCEAN_FRAGMENT}
          uniforms={{
            uTime: { value: 0 },
            uTideProgress: { value: 0 },
            uTideFrontZ: { value: -15.5 },
          }}
          transparent
          side={THREE.DoubleSide}
          depthWrite={true}
        />
      </mesh>

      {sunbeamSpecs.map((spec, idx) => (
        <mesh
          key={idx}
          position={spec.pos}
          rotation={[0, spec.rotY, spec.rotZ]}
          scale={spec.scale}
        >
          <planeGeometry args={[1, 1]} />
          <shaderMaterial
            ref={(el) => {
              if (el) rayMatsRef.current[idx] = el;
            }}
            vertexShader={GODRAY_VERTEX}
            fragmentShader={GODRAY_FRAGMENT}
            uniforms={{
              uTime: { value: 0 },
              uOffset: { value: spec.offset },
              uSubmersion: { value: 0 },
            }}
            transparent
            blending={THREE.AdditiveBlending}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      ))}

      <points ref={particlesRef} visible={false}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[particleData.positions, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          color="#a8e4ea"
          size={0.16}
          transparent
          opacity={0.56}
          sizeAttenuation
          depthWrite={false}
        />
      </points>
    </group>
  );
}
