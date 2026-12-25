"use client";

import { Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { getTerrainHeight } from "@/components/world/TerrainHeight";
import { getSandPBR } from "@/lib/textures";
import { CITY_FLOOR_Y } from "@/lib/journeyTimeline";

interface UnderwaterReefProps {
  reducedMotion: boolean;
}

const CAUSTICS_VERTEX = /* glsl */ `
  varying vec3 vWorld;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorld = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const CAUSTICS_FRAGMENT = /* glsl */ `
  uniform float uTime;
  varying vec3 vWorld;

  float causticPattern(vec2 p, float t) {
    float a = sin(p.x * 0.36 + t * 0.85) * cos(p.y * 0.34 - t * 0.72);
    float b = sin((p.x * 0.28 - p.y * 0.39) + t * 1.05);
    float c = cos((p.x * 0.45 + p.y * 0.25) - t * 0.62);
    float v = abs(a + b * 0.6 + c * 0.4);
    return pow(clamp(1.0 - v * 0.86, 0.0, 1.0), 3.0);
  }

  void main() {
    float c1 = causticPattern(vWorld.xz, uTime);
    float c2 = causticPattern(vWorld.xz * 1.35 + vec2(3.8, -2.2), uTime * 0.82);
    float distFade = 1.0 - smoothstep(26.0, 62.0, length(vWorld.xz));
    float alpha = (c1 + c2 * 0.6) * distFade * 0.28;
    gl_FragColor = vec4(0.55, 0.93, 0.96, alpha);
  }
`;

/**
 * Natural Schools of Reef Fish distributed at two depths along the vertical descent:
 *  - Upper-mid water column (Y ≈ -14) encountered during Stage 5 vertical descent
 *  - Sunken City water layer (Y ≈ -47) swimming gracefully over arches & streets
 */
function BoidFishSchool({ reducedMotion }: { reducedMotion: boolean }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const { camera, pointer } = useThree();
  const count = 86;

  const fishGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0.38, 0);
    shape.quadraticCurveTo(0.18, 0.14, -0.05, 0.11);
    shape.lineTo(-0.19, 0.045);
    shape.lineTo(-0.39, 0.15);
    shape.lineTo(-0.29, 0);
    shape.lineTo(-0.39, -0.15);
    shape.lineTo(-0.19, -0.045);
    shape.lineTo(-0.05, -0.11);
    shape.quadraticCurveTo(0.18, -0.14, 0.38, 0);
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.055,
      bevelEnabled: true,
      bevelThickness: 0.028,
      bevelSize: 0.022,
      bevelSegments: 2,
    });
    geo.center();
    geo.rotateY(-Math.PI / 2);
    return geo;
  }, []);

  const boids = useMemo(() => {
    const palette = ["#8ed8de", "#f0ba76", "#d98d7a", "#9ed5cf", "#e5d59c"];
    return Array.from({ length: count }, (_, i) => {
      const inCity = i >= 44;
      const anchorY = inCity ? -47.5 : -14.5;
      const angle = (i / count) * Math.PI * 2;
      const radius = inCity ? 8 + (i % 8) * 1.8 : 3.2 + (i % 6) * 1.1;
      return {
        school: inCity ? 1 : 0,
        pos: new THREE.Vector3(
          Math.cos(angle) * radius,
          anchorY + ((i % 5) - 2) * 0.9,
          Math.sin(angle) * radius
        ),
        vel: new THREE.Vector3(-Math.sin(angle) * 2.2, 0, Math.cos(angle) * 2.2),
        phase: i * 0.65,
        scale: 0.78 + (i % 4) * 0.16,
        color: new THREE.Color(palette[i % palette.length]),
      };
    });
  }, []);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    boids.forEach((b, i) => mesh.setColorAt(i, b.color));
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    return () => fishGeo.dispose();
  }, [boids, fishGeo]);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const tmpVec = useMemo(() => new THREE.Vector3(), []);
  const targetPoint = useMemo(() => new THREE.Vector3(), []);
  const raycaster = useMemo(() => new THREE.Raycaster(), []);
  const pointerWorld = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ clock }, rawDelta) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const t = clock.getElapsedTime();
    const dt = reducedMotion ? 0 : Math.min(0.04, rawDelta);

    raycaster.setFromCamera(pointer, camera);
    raycaster.ray.at(12, pointerWorld);

    for (let i = 0; i < boids.length; i++) {
      const b = boids[i];

      if (dt > 0) {
        const centerX =
          b.school === 0
            ? Math.sin(t * 0.28) * 5.2
            : Math.cos(t * 0.18) * 14.5;
        const centerY =
          b.school === 0
            ? -14.5 + Math.sin(t * 0.35) * 1.6
            : -47.5 + Math.cos(t * 0.28) * 1.8;
        const centerZ =
          b.school === 0
            ? Math.cos(t * 0.24) * 4.8
            : Math.sin(t * 0.2) * 13.5;

        tmpVec.set(centerX - b.pos.x, centerY - b.pos.y, centerZ - b.pos.z);
        b.vel.addScaledVector(tmpVec, 0.18 * dt);

        for (let k = 1; k <= 4; k++) {
          const other = boids[(i + k * 7) % count];
          if (other.school !== b.school) continue;
          tmpVec.subVectors(b.pos, other.pos);
          const distSq = tmpVec.lengthSq();
          if (distSq > 0.001 && distSq < 2.8) {
            b.vel.addScaledVector(tmpVec.normalize(), 1.9 * dt);
          } else if (distSq < 18) {
            b.vel.addScaledVector(other.vel, 0.09 * dt);
          }
        }

        tmpVec.subVectors(b.pos, pointerWorld);
        const pDist = tmpVec.length();
        if (pDist < 5.5 && pDist > 0.01) {
          b.vel.addScaledVector(tmpVec.normalize(), (5.5 - pDist) * 1.8 * dt);
        }

        const floorY = getTerrainHeight(b.pos.x, b.pos.z) + 2.2;
        if (b.pos.y < floorY) b.vel.y += 2.2 * dt;
        if (b.pos.y > -4.0) b.vel.y -= 2.2 * dt;

        const speed = b.vel.length();
        if (speed > 4.6) b.vel.multiplyScalar(4.6 / speed);
        else if (speed < 1.9 && speed > 0.001) b.vel.multiplyScalar(1.9 / speed);

        b.pos.addScaledVector(b.vel, dt);
      }

      dummy.position.copy(b.pos);
      targetPoint.copy(b.pos).add(b.vel);
      dummy.lookAt(targetPoint);
      dummy.rotateY(Math.sin(t * 9.5 + b.phase) * 0.14);
      dummy.scale.setScalar(b.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }

    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[fishGeo, undefined, count]}>
      <meshStandardMaterial roughness={0.32} metalness={0.32} />
    </instancedMesh>
  );
}

/**
 * Anatomically Articulated GLB Sea Turtles swimming naturally across the vertical descent
 * column (Y ≈ -19) and above the sunken city plaza (Y ≈ -44).
 */
function ArticulatedSeaTurtles({ reducedMotion }: { reducedMotion: boolean }) {
  const { scene } = useGLTF("/models/sea-turtle.glb");
  const t1Ref = useRef<THREE.Group>(null);
  const t2Ref = useRef<THREE.Group>(null);
  const boostRef = useRef({ t1: 0, t2: 0 });

  const rigs = useMemo(() => {
    const buildRig = () => {
      const clone = scene.clone(true);
      const flipL = clone.getObjectByName("FrontFlipperLeft") || null;
      const flipR = clone.getObjectByName("FrontFlipperRight") || null;
      return { clone, flipL, flipR };
    };
    return [buildRig(), buildRig()];
  }, [scene]);

  useFrame(({ clock }, rawDelta) => {
    const t = reducedMotion ? 0 : clock.getElapsedTime();
    const dt = Math.min(0.05, rawDelta);
    boostRef.current.t1 = Math.max(0, boostRef.current.t1 - dt * 0.8);
    boostRef.current.t2 = Math.max(0, boostRef.current.t2 - dt * 0.8);

    const animateTurtle = (
      grp: THREE.Group | null,
      rig: { flipL: THREE.Object3D | null; flipR: THREE.Object3D | null },
      phase: number,
      cy: number,
      rx: number,
      rz: number,
      speed: number,
      boost: number
    ) => {
      if (!grp) return;
      const a = t * (speed + boost * 0.24) + phase;
      const x = Math.cos(a) * rx;
      const z = Math.sin(a) * rz;
      const y = cy + Math.sin(a * 2.0) * 0.9;

      const nx = Math.cos(a + 0.05) * rx;
      const nz = Math.sin(a + 0.05) * rz;
      const ny = cy + Math.sin((a + 0.05) * 2.0) * 0.9;

      grp.position.set(x, y, z);
      grp.lookAt(nx, ny, nz);

      const strokeFreq = 2.0 + boost * 1.4;
      const flap = Math.sin(t * strokeFreq + phase);
      const sweep = Math.cos(t * strokeFreq + phase);
      if (rig.flipL) {
        rig.flipL.rotation.z = flap * 0.38;
        rig.flipL.rotation.y = sweep * 0.22;
        rig.flipL.rotation.x = sweep * 0.16;
      }
      if (rig.flipR) {
        rig.flipR.rotation.z = -flap * 0.38;
        rig.flipR.rotation.y = -sweep * 0.22;
        rig.flipR.rotation.x = sweep * 0.16;
      }
      grp.position.y += -flap * 0.08;
    };

    animateTurtle(t1Ref.current, rigs[0], 0.4, -19.5, 6.2, 5.4, 0.19, boostRef.current.t1);
    animateTurtle(t2Ref.current, rigs[1], 3.1, -44.0, 14.5, 12.5, 0.14, boostRef.current.t2);
  });

  return (
    <group>
      <group
        ref={t1Ref}
        scale={1.45}
        onClick={(e) => {
          e.stopPropagation();
          boostRef.current.t1 = 1.6;
        }}
      >
        <primitive object={rigs[0].clone} />
      </group>
      <group
        ref={t2Ref}
        scale={1.65}
        onClick={(e) => {
          e.stopPropagation();
          boostRef.current.t2 = 1.6;
        }}
      >
        <primitive object={rigs[1].clone} />
      </group>
    </group>
  );
}

/** Pelagic Reef Manta Ray gliding across the mid-deep descent layer (Y ≈ -28) */
function GlidingMantaRay({ reducedMotion }: { reducedMotion: boolean }) {
  const { scene } = useGLTF("/models/manta-ray.glb");
  const mantaRef = useRef<THREE.Group>(null);

  const rig = useMemo(() => {
    const clone = scene.clone(true);
    const wingL = clone.getObjectByName("MantaWingLeft") || null;
    const wingR = clone.getObjectByName("MantaWingRight") || null;
    return { clone, wingL, wingR };
  }, [scene]);

  useFrame(({ clock }) => {
    const grp = mantaRef.current;
    if (!grp) return;
    const t = reducedMotion ? 0 : clock.getElapsedTime();
    const a = t * 0.13 + 1.1;
    const x = Math.sin(a) * 10.5;
    const z = Math.cos(a * 0.85) * 9.5;
    const y = -28.0 + Math.sin(a * 1.5) * 1.1;

    const nx = Math.sin(a + 0.05) * 10.5;
    const nz = Math.cos((a + 0.05) * 0.85) * 9.5;
    const ny = -28.0 + Math.sin((a + 0.05) * 1.5) * 1.1;

    grp.position.set(x, y, z);
    grp.lookAt(nx, ny, nz);

    const wingWave = Math.sin(t * 1.35) * 0.24;
    if (rig.wingL) rig.wingL.rotation.z = wingWave;
    if (rig.wingR) rig.wingR.rotation.z = -wingWave;
  });

  return (
    <group ref={mantaRef} scale={1.7}>
      <primitive object={rig.clone} />
    </group>
  );
}

/** Organic Multi-Branching GLB Corals framing the seabed cove perimeter */
function SeabedCoralRing() {
  const { scene } = useGLTF("/models/coral-cluster.glb");

  const placements = useMemo(() => {
    const items: { x: number; y: number; z: number; scale: number; rotY: number; tint: string }[] = [];
    const tints = ["#cc7566", "#d89c6a", "#b86b7a", "#8e739e", "#7da38c"];
    for (let i = 0; i < 34; i++) {
      const angle = (i / 34) * Math.PI * 2 + 0.25;
      const radius = 29 + (i % 5) * 4.5;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      items.push({
        x,
        y: getTerrainHeight(x, z) - 0.05,
        z,
        scale: 1.05 + (i % 4) * 0.35,
        rotY: i * 1.37,
        tint: tints[i % tints.length],
      });
    }
    return items;
  }, []);

  const clones = useMemo(() => {
    return placements.map((p) => {
      const c = scene.clone(true);
      c.traverse((child) => {
        if (child instanceof THREE.Mesh && child.name === "BranchingCoral") {
          child.material = new THREE.MeshStandardMaterial({
            color: p.tint,
            roughness: 0.84,
            metalness: 0.03,
          });
        }
      });
      return c;
    });
  }, [scene, placements]);

  return (
    <group>
      {placements.map((p, idx) => (
        <primitive
          key={idx}
          object={clones[idx]}
          position={[p.x, p.y, p.z]}
          rotation={[0, p.rotY, 0]}
          scale={p.scale}
        />
      ))}
    </group>
  );
}

/**
 * Vertically Aligned Seabed & Living Marine Column centered beneath (0, 0).
 */
export function UnderwaterReef({ reducedMotion }: UnderwaterReefProps) {
  const causticsMatRef = useRef<THREE.ShaderMaterial>(null);
  const kelpRef = useRef<THREE.InstancedMesh>(null);
  const rocksRef = useRef<THREE.InstancedMesh>(null);
  const sandPBR = useMemo(() => getSandPBR(14), []);

  // Sculpted seabed cove basin at Y ≈ -58
  const seabedGeo = useMemo(() => {
    const geo = new THREE.PlaneGeometry(170, 170, 96, 96);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      pos.setY(i, getTerrainHeight(x, z));
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  const causticsGeo = useMemo(() => {
    const geo = new THREE.PlaneGeometry(120, 120, 56, 56);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      pos.setY(i, getTerrainHeight(x, z) + 0.1);
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  const rockData = useMemo(() => {
    const list: { pos: THREE.Vector3; scale: THREE.Vector3; rot: THREE.Euler; color: THREE.Color }[] = [];
    const tones = ["#2d4a54", "#3d5962", "#4b6266", "#2a454f"];
    for (let i = 0; i < 36; i++) {
      const ang = (i / 36) * Math.PI * 2;
      const rad = 32 + (i % 5) * 5.2;
      const x = Math.cos(ang) * rad;
      const z = Math.sin(ang) * rad;
      const y = getTerrainHeight(x, z);
      const sx = 2.0 + (i % 4) * 1.1;
      const sy = 1.4 + (i % 3) * 1.1;
      list.push({
        pos: new THREE.Vector3(x, y + sy * 0.3, z),
        scale: new THREE.Vector3(sx, sy, sx * 0.85),
        rot: new THREE.Euler(i * 0.2, i * 1.1, i * 0.15),
        color: new THREE.Color(tones[i % tones.length]),
      });
    }
    return list;
  }, []);

  const kelpData = useMemo(() => {
    const items: { x: number; y: number; z: number; h: number; phase: number; rotY: number }[] = [];
    for (let i = 0; i < 90; i++) {
      const ang = (i / 90) * Math.PI * 2 + 0.12;
      const rad = 28 + (i % 6) * 4.2;
      const x = Math.cos(ang) * rad;
      const z = Math.sin(ang) * rad;
      items.push({
        x,
        y: getTerrainHeight(x, z),
        z,
        h: 2.2 + (i % 5) * 0.8,
        phase: i * 0.55,
        rotY: i * 1.1,
      });
    }
    return items;
  }, []);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    if (rocksRef.current) {
      rockData.forEach((r, i) => {
        dummy.position.copy(r.pos);
        dummy.rotation.copy(r.rot);
        dummy.scale.copy(r.scale);
        dummy.updateMatrix();
        rocksRef.current!.setMatrixAt(i, dummy.matrix);
        rocksRef.current!.setColorAt(i, r.color);
      });
      rocksRef.current.instanceMatrix.needsUpdate = true;
      if (rocksRef.current.instanceColor) rocksRef.current.instanceColor.needsUpdate = true;
    }
  }, [rockData]);

  useEffect(() => {
    return () => {
      seabedGeo.dispose();
      causticsGeo.dispose();
    };
  }, [seabedGeo, causticsGeo]);

  const dummyKelp = useMemo(() => new THREE.Object3D(), []);
  useFrame(({ clock }) => {
    const t = reducedMotion ? 0 : clock.getElapsedTime();
    if (causticsMatRef.current) {
      causticsMatRef.current.uniforms.uTime.value = t;
    }
    if (kelpRef.current) {
      for (let i = 0; i < kelpData.length; i++) {
        const k = kelpData[i];
        const swayX = Math.sin(t * 1.15 + k.phase) * 0.22;
        const swayZ = Math.cos(t * 0.9 + k.phase) * 0.16;
        dummyKelp.position.set(k.x, k.y + k.h * 0.45, k.z);
        dummyKelp.rotation.set(swayZ, k.rotY, swayX);
        dummyKelp.scale.set(0.18, k.h, 0.04);
        dummyKelp.updateMatrix();
        kelpRef.current.setMatrixAt(i, dummyKelp.matrix);
      }
      kelpRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group>
      {/* Sculpted Underwater Sandy Seabed Cove Basin at Y ≈ -58 */}
      <mesh geometry={seabedGeo} receiveShadow>
        <meshStandardMaterial
          color="#245364"
          map={sandPBR.map}
          normalMap={sandPBR.normalMap}
          roughnessMap={sandPBR.roughnessMap}
          roughness={0.9}
          metalness={0.04}
        />
      </mesh>

      {/* Shimmering Caustics Web across Seabed & City Approaches */}
      <mesh geometry={causticsGeo}>
        <shaderMaterial
          ref={causticsMatRef}
          vertexShader={CAUSTICS_VERTEX}
          fragmentShader={CAUSTICS_FRAGMENT}
          uniforms={{ uTime: { value: 0 } }}
          transparent
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Perimeter Limestone Cove Rocks */}
      <instancedMesh ref={rocksRef} args={[undefined, undefined, rockData.length]} receiveShadow>
        <icosahedronGeometry args={[1, 2]} />
        <meshStandardMaterial roughness={0.92} metalness={0.04} />
      </instancedMesh>

      {/* Organic Branching GLB Corals around Seabed */}
      <Suspense fallback={null}>
        <SeabedCoralRing />
      </Suspense>

      {/* Swaying Underwater Kelp */}
      <instancedMesh ref={kelpRef} args={[undefined, undefined, kelpData.length]}>
        <planeGeometry args={[1, 1]} />
        <meshStandardMaterial color="#27695e" roughness={0.76} side={THREE.DoubleSide} />
      </instancedMesh>

      {/* Starfish on the sandy seabed */}
      {[
        { x: -12, z: 14, color: "#cf745c" },
        { x: 14, z: 16, color: "#d89c62" },
        { x: -16, z: -2, color: "#c66f77" },
      ].map((sf, idx) => (
        <group
          key={idx}
          position={[sf.x, CITY_FLOOR_Y + 0.08, sf.z]}
          rotation={[0, idx * 1.1, 0]}
        >
          {[0, 1, 2, 3, 4].map((arm) => (
            <mesh
              key={arm}
              rotation={[Math.PI / 2, 0, (arm * Math.PI * 2) / 5]}
              position={[
                Math.sin((arm * Math.PI * 2) / 5) * 0.22,
                0,
                Math.cos((arm * Math.PI * 2) / 5) * 0.22,
              ]}
            >
              <coneGeometry args={[0.09, 0.44, 6]} />
              <meshStandardMaterial color={sf.color} roughness={0.82} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Vertical Marine Life Column: Schooling Fish, Articulated Sea Turtles & Gliding Manta Ray */}
      <BoidFishSchool reducedMotion={reducedMotion} />
      <Suspense fallback={null}>
        <ArticulatedSeaTurtles reducedMotion={reducedMotion} />
        <GlidingMantaRay reducedMotion={reducedMotion} />
      </Suspense>
    </group>
  );
}
