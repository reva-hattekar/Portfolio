"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { getSandPBR } from "@/lib/textures";
import type { BeachIntroState } from "@/lib/introTimeline";
import { SandWritingSequence } from "@/components/world/SandWritingSequence";
import {
  BeachDecorations,
  getBeachSandHeight,
} from "@/components/world/BeachDecorations";

interface BeachSceneProps {
  reducedMotion: boolean;
  introStateRef: React.MutableRefObject<BeachIntroState>;
  /** Hidden only after opaque ocean completely covers the screen and camera dives underwater */
  hideUnderOceanRef: React.MutableRefObject<boolean>;
}

/**
 * Tactile Sunlit Coastal Beach:
 * - High-density 160x130 geometrically displaced sand plane with raised wind-accumulated
 *   mounds, subtle ripples, depressions, and real oblique sunlight shadows
 * - Triple-scale rotated 1024px fine-grain PBR sand (albedo, normal, roughness)
 * - Dynamic wet sand darkening right ahead of the incoming ocean wave lip
 * - Curated personal keepsakes & natural shell clusters (BeachDecorations)
 * - 1:1 synchronised stick handwriting for "hi, I'm Reva"
 */
export function BeachPlane({
  reducedMotion,
  introStateRef,
  hideUnderOceanRef,
}: BeachSceneProps) {
  const beachGroupRef = useRef<THREE.Group>(null);
  const sandUniformsRef = useRef({
    uWetSandMaxZ: { value: -16.0 },
  });

  const sandPBR = useMemo(() => getSandPBR(1), []);

  // High-density geometrically displaced beach surface with subtle natural mounds & ridges
  const sandGeo = useMemo(() => {
    const geo = new THREE.PlaneGeometry(48, 40, 160, 130);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      pos.setY(i, getBeachSandHeight(x, z));
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  const sandMaterial = useMemo(() => {
    const mat = new THREE.MeshStandardMaterial({
      color: "#ffffff",
      map: sandPBR.map,
      normalMap: sandPBR.normalMap,
      normalScale: new THREE.Vector2(0.46, 0.46),
      roughnessMap: sandPBR.roughnessMap,
      roughness: 0.92,
      metalness: 0.02,
    });

    const uniforms = sandUniformsRef.current;

    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uWetSandMaxZ = uniforms.uWetSandMaxZ;

      shader.vertexShader = shader.vertexShader
        .replace(
          "#include <common>",
          `#include <common>
           varying vec3 vSandWorld;`
        )
        .replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
           vSandWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;`
        );

      shader.fragmentShader = shader.fragmentShader
        .replace(
          "#include <common>",
          `#include <common>
           uniform float uWetSandMaxZ;
           varying vec3 vSandWorld;

           float sHash(vec2 p) {
             return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
           }
           float sNoise(vec2 p) {
             vec2 i = floor(p);
             vec2 f = fract(p);
             f = f * f * (3.0 - 2.0 * f);
             return mix(
               mix(sHash(i), sHash(i + vec2(1.0, 0.0)), f.x),
               mix(sHash(i + vec2(0.0, 1.0)), sHash(i + vec2(1.0, 1.0)), f.x),
               f.y
             );
           }
           float sandWetMask(vec2 wp) {
             vec2 wpOff = wp + vec2(53.7, 41.3);
             float curve = sin(wp.x * 0.24) * 0.85 + cos(wp.x * 0.56) * 0.36 + (sNoise(wpOff * 0.45) - 0.5) * 0.65;
             float edgeZ = uWetSandMaxZ + curve;
             return smoothstep(edgeZ + 0.5, edgeZ - 0.35, wp.y);
           }`
        )
        .replace(
          "#include <map_fragment>",
          `#ifdef USE_MAP
             vec2 wp = vSandWorld.xz;
             vec2 wpOff = wp + vec2(53.7, 41.3);
             mat2 rot37 = mat2(0.7986, -0.6018, 0.6018, 0.7986);
             mat2 rot71 = mat2(0.3256, -0.9455, 0.9455, 0.3256);

             vec4 cA = texture2D(map, wpOff * 0.22);
             vec4 cB = texture2D(map, (rot37 * wpOff) * 0.098 + vec2(0.37, 0.61));
             vec4 cMicro = texture2D(map, (rot71 * wpOff) * 0.85);

             float patchVar = sNoise(wpOff * 0.14) * 0.6 + sNoise(wpOff * 0.34) * 0.4;
             vec4 sandCol = mix(cA, cB, smoothstep(0.22, 0.78, patchVar));
             sandCol.rgb = mix(sandCol.rgb, cMicro.rgb, 0.28);

             // Subtle warm sunlit mound highlights vs cooler soft depression shadows
             float elevShade = clamp(vSandWorld.y * 1.45, -0.14, 0.14);
             sandCol.rgb *= (0.96 + patchVar * 0.09 + elevShade * 0.55);

             // Darken & add soft coastal sheen right as the incoming wave lip wets the sand
             float wet = sandWetMask(wp);
             sandCol.rgb = mix(sandCol.rgb, sandCol.rgb * vec3(0.65, 0.62, 0.57), wet * 0.9);
             diffuseColor *= sandCol;
           #endif`
        )
        .replace(
          "#include <roughnessmap_fragment>",
          `float roughnessFactor = roughness;
           #ifdef USE_ROUGHNESSMAP
             vec2 wpR = vSandWorld.xz + vec2(53.7, 41.3);
             float r1 = texture2D(roughnessMap, wpR * 0.22).g;
             float r2 = texture2D(roughnessMap, wpR * 0.85).g;
             roughnessFactor *= mix(r1, r2, 0.35);
             float wetGloss = sandWetMask(vSandWorld.xz);
             roughnessFactor = mix(roughnessFactor, 0.14, wetGloss * 0.92);
           #endif`
        );
    };

    return mat;
  }, [sandPBR]);

  useEffect(() => {
    return () => {
      sandGeo.dispose();
      sandMaterial.dispose();
    };
  }, [sandGeo, sandMaterial]);

  useFrame(() => {
    const intro = introStateRef.current;
    sandUniformsRef.current.uWetSandMaxZ.value = intro.wetSandMaxZ;

    if (beachGroupRef.current) {
      beachGroupRef.current.visible = !hideUnderOceanRef.current;
    }
  });

  return (
    <group ref={beachGroupRef} position={[0, 0, 0]}>
      {/* Geometrically Displaced Fine-Grained Beach Surface */}
      <mesh geometry={sandGeo} material={sandMaterial} receiveShadow />

      {/* Personal Keepsakes & Natural Embedded Shell Clusters */}
      <BeachDecorations />

      {/* 1:1 Synchronised Stick Handwriting ("hi, I'm Reva") */}
      <SandWritingSequence
        introStateRef={introStateRef}
        reducedMotion={reducedMotion}
      />
    </group>
  );
}
