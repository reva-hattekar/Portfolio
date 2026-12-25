"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import type { BeachIntroState } from "@/lib/introTimeline";
import { getBeachSandHeight } from "@/components/world/BeachDecorations";

interface SandWritingProps {
  introStateRef: React.MutableRefObject<BeachIntroState>;
  reducedMotion: boolean;
}

type Pt = [number, number];

const CANVAS_W = 1400;
const CANVAS_H = 520;
const PATCH_W = 8.4;
const PATCH_H = 3.12;
const PATCH_WORLD_Z = -0.08;

/**
 * Hand-crafted continuous polyline strokes for "hi, I'm Reva" (1400x520).
 * Both the engraved sand furrow and the 3D wooden stick tip share the exact
 * same progress evaluator on every frame with zero lag or mismatch.
 */
const HI_IM_REVA_STROKES: Pt[][] = [
  // h
  [[195, 165], [192, 248], [189, 330]],
  [[191, 270], [216, 246], [244, 246], [258, 270], [258, 330]],
  // i
  [[304, 248], [302, 294], [304, 330]],
  [[304, 202], [307, 210]],
  // ,
  [[346, 320], [350, 338], [336, 362]],
  // I
  [[436, 174], [434, 252], [432, 330]],
  // '
  [[476, 178], [474, 198], [468, 214]],
  // m
  [[516, 248], [514, 330]],
  [[516, 268], [538, 246], [564, 250], [570, 276], [568, 330]],
  [[570, 268], [594, 246], [620, 250], [628, 276], [626, 330]],
  // R
  [[744, 172], [740, 252], [738, 330]],
  [[744, 174], [794, 172], [824, 188], [826, 222], [800, 246], [742, 252]],
  [[772, 250], [804, 290], [834, 330]],
  // e
  [[874, 286], [944, 284], [948, 264], [928, 246], [894, 246], [872, 272], [874, 310], [902, 332], [944, 328]],
  // v (crisp angled apex reaching baseline)
  [[986, 248], [1005, 290], [1024, 330], [1029, 330], [1048, 290], [1066, 248]],
  // a
  [[1172, 262], [1146, 246], [1110, 254], [1096, 286], [1108, 322], [1142, 332], [1172, 310]],
  [[1174, 248], [1172, 298], [1182, 332]],
];

interface SampledStroke {
  points: Pt[];
  segLens: number[];
  totalLen: number;
}

interface StrokeSet {
  strokes: SampledStroke[];
  grandTotal: number;
  travelGap: number;
}

function buildStrokeSet(raw: Pt[][], travelGap = 28): StrokeSet {
  const strokes: SampledStroke[] = [];
  let grandTotal = 0;

  for (const pts of raw) {
    const dense: Pt[] = [];
    if (pts.length <= 2) {
      dense.push(...pts);
    } else {
      dense.push(pts[0]);
      for (let i = 1; i < pts.length - 1; i++) {
        const prev = pts[i - 1];
        const curr = pts[i];
        const next = pts[i + 1];
        const m0x = i === 1 ? prev[0] : (prev[0] + curr[0]) * 0.5;
        const m0y = i === 1 ? prev[1] : (prev[1] + curr[1]) * 0.5;
        const m1x = i === pts.length - 2 ? next[0] : (curr[0] + next[0]) * 0.5;
        const m1y = i === pts.length - 2 ? next[1] : (curr[1] + next[1]) * 0.5;
        for (let s = 1; s <= 6; s++) {
          const u = s / 6;
          const inv = 1 - u;
          dense.push([
            inv * inv * m0x + 2 * inv * u * curr[0] + u * u * m1x,
            inv * inv * m0y + 2 * inv * u * curr[1] + u * u * m1y,
          ]);
        }
      }
    }

    const segLens: number[] = [];
    let totalLen = 0;
    for (let i = 1; i < dense.length; i++) {
      const l = Math.hypot(dense[i][0] - dense[i - 1][0], dense[i][1] - dense[i - 1][1]);
      segLens.push(l);
      totalLen += l;
    }
    grandTotal += totalLen + travelGap;
    strokes.push({ points: dense, segLens, totalLen });
  }
  grandTotal = Math.max(1, grandTotal - travelGap);

  return { strokes, grandTotal, travelGap };
}

function evaluateStrokeSet(set: StrokeSet, progress: number) {
  const p = Math.max(0, Math.min(1, progress));
  const completedPaths: Pt[][] = [];

  const firstPt = set.strokes[0].points[0];
  let tipX = firstPt[0];
  let tipY = firstPt[1];
  let liftHeight = 0.24;
  let dirX = 1;
  let dirY = 0;
  let isCarving = false;

  let budget = p * set.grandTotal;

  for (let sIdx = 0; sIdx < set.strokes.length; sIdx++) {
    const stroke = set.strokes[sIdx];
    if (budget <= 0) break;

    if (budget >= stroke.totalLen) {
      completedPaths.push(stroke.points);
      budget -= stroke.totalLen;
      const lastPt = stroke.points[stroke.points.length - 1];
      tipX = lastPt[0];
      tipY = lastPt[1];

      const nextStroke = set.strokes[sIdx + 1];
      if (!nextStroke) {
        liftHeight = 0;
        isCarving = false;
        break;
      }

      if (budget < set.travelGap) {
        const f = budget / set.travelGap;
        const nextPt = nextStroke.points[0];
        tipX = lastPt[0] + (nextPt[0] - lastPt[0]) * f;
        tipY = lastPt[1] + (nextPt[1] - lastPt[1]) * f;
        dirX = nextPt[0] - lastPt[0];
        dirY = nextPt[1] - lastPt[1];
        liftHeight = Math.sin(f * Math.PI) * 0.22;
        isCarving = false;
        budget = 0;
        break;
      }
      budget -= set.travelGap;
    } else {
      const partial: Pt[] = [stroke.points[0]];
      let rem = budget;
      for (let i = 0; i < stroke.segLens.length; i++) {
        const segL = stroke.segLens[i];
        const p0 = stroke.points[i];
        const p1 = stroke.points[i + 1];
        if (rem >= segL) {
          partial.push(p1);
          rem -= segL;
        } else {
          const f = segL > 0.0001 ? rem / segL : 0;
          const ix = p0[0] + (p1[0] - p0[0]) * f;
          const iy = p0[1] + (p1[1] - p0[1]) * f;
          partial.push([ix, iy]);
          tipX = ix;
          tipY = iy;
          dirX = p1[0] - p0[0];
          dirY = p1[1] - p0[1];
          liftHeight = 0;
          isCarving = true;
          break;
        }
      }
      completedPaths.push(partial);
      budget = 0;
      break;
    }
  }

  return { completedPaths, tipX, tipY, liftHeight, dirX, dirY, isCarving };
}

/**
 * Physically carved "hi, I'm Reva" sand handwriting draped exactly onto the
 * displaced beach sand contours, with 1:1 synchronised weathered driftwood stick tip.
 */
export function SandWritingSequence({
  introStateRef,
  reducedMotion,
}: SandWritingProps) {
  const stickPivotRef = useRef<THREE.Group>(null);
  const grainsRef = useRef<THREE.Points>(null);

  const introSet = useMemo(() => buildStrokeSet(HI_IM_REVA_STROKES, 28), []);
  const lastRenderSigRef = useRef(-1);

  // Contour-conforming 96x36 writing surface draped directly over getBeachSandHeight
  const patchGeo = useMemo(() => {
    const geo = new THREE.PlaneGeometry(PATCH_W, PATCH_H, 96, 36);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const lx = pos.getX(i);
      const ly = pos.getY(i);
      // Group is at [0, 0, PATCH_WORLD_Z] rotated -PI/2 around X -> worldX = lx, worldZ = PATCH_WORLD_Z - ly
      const sandY = getBeachSandHeight(lx, PATCH_WORLD_Z - ly);
      pos.setZ(i, sandY + 0.012);
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  const { colorCanvas, bumpCanvas, colorTex, bumpTex } = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = CANVAS_W;
    c.height = CANVAS_H;
    const b = document.createElement("canvas");
    b.width = CANVAS_W;
    b.height = CANVAS_H;

    const cTex = new THREE.CanvasTexture(c);
    cTex.colorSpace = THREE.SRGBColorSpace;
    cTex.anisotropy = 8;

    const bTex = new THREE.CanvasTexture(b);
    bTex.anisotropy = 8;

    return { colorCanvas: c, bumpCanvas: b, colorTex: cTex, bumpTex: bTex };
  }, []);

  const grainParticles = useMemo(() => {
    const count = 48;
    const positions = new Float32Array(count * 3);
    const velocities = new Float32Array(count * 3);
    const ages = new Float32Array(count).fill(10);
    return { count, positions, velocities, ages };
  }, []);

  // Natural gently curved weathered driftwood stick (~1.42m long)
  const stickGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.11, 0),
      new THREE.Vector3(0.018, 0.45, 0.014),
      new THREE.Vector3(-0.014, 0.88, -0.012),
      new THREE.Vector3(0.025, 1.42, 0.018),
    ]);
    return new THREE.TubeGeometry(curve, 20, 0.032, 10, false);
  }, []);

  useEffect(() => {
    return () => {
      patchGeo.dispose();
      colorTex.dispose();
      bumpTex.dispose();
      stickGeo.dispose();
    };
  }, [patchGeo, colorTex, bumpTex, stickGeo]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(0.05, rawDelta);
    const intro = introStateRef.current;
    const evalRes = evaluateStrokeSet(introSet, intro.introWriteProgress);

    const stepSig = Math.round(intro.introWriteProgress * 360);
    if (stepSig !== lastRenderSigRef.current) {
      lastRenderSigRef.current = stepSig;
      const cctx = colorCanvas.getContext("2d");
      const bctx = bumpCanvas.getContext("2d");
      if (cctx && bctx) {
        cctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
        bctx.fillStyle = "#808080";
        bctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

        if (evalRes.completedPaths.length > 0) {
          const trace = (ctx: CanvasRenderingContext2D, ox: number, oy: number) => {
            ctx.beginPath();
            for (const path of evalRes.completedPaths) {
              if (path.length < 2) continue;
              ctx.moveTo(path[0][0] + ox, path[0][1] + oy);
              for (let i = 1; i < path.length; i++) {
                ctx.lineTo(path[i][0] + ox, path[i][1] + oy);
              }
            }
            ctx.stroke();
          };

          cctx.lineCap = "round";
          cctx.lineJoin = "round";
          bctx.lineCap = "round";
          bctx.lineJoin = "round";

          // 1. Sunlit displaced sand lip pushed up along lower-right edge of the groove
          cctx.strokeStyle = "rgba(248, 238, 219, 0.76)";
          cctx.lineWidth = 22;
          trace(cctx, 4.5, 5.5);

          // 2. Soft recessed outer depression edge
          cctx.strokeStyle = "rgba(136, 112, 82, 0.44)";
          cctx.lineWidth = 20;
          trace(cctx, 0.5, 1.0);

          // 3. Crisp shadowed upper-left groove wall catching oblique coastal sunlight
          cctx.strokeStyle = "rgba(84, 64, 42, 0.88)";
          cctx.lineWidth = 12.5;
          trace(cctx, -2.2, -2.2);

          // 4. Recessed damp inner trough floor
          cctx.strokeStyle = "rgba(122, 98, 68, 0.90)";
          cctx.lineWidth = 9.5;
          trace(cctx, 0.8, 0.9);

          // Matching physical bump relief
          bctx.strokeStyle = "#f2f2f2";
          bctx.lineWidth = 21;
          trace(bctx, 4.0, 5.0);
          bctx.strokeStyle = "#101010";
          bctx.lineWidth = 12.5;
          trace(bctx, 0, 0);
        }

        colorTex.needsUpdate = true;
        bumpTex.needsUpdate = true;
      }
    }

    const localX = (evalRes.tipX / CANVAS_W - 0.5) * PATCH_W;
    const localY = (0.5 - evalRes.tipY / CANVAS_H) * PATCH_H;
    const tipSandY = getBeachSandHeight(localX, PATCH_WORLD_Z - localY);

    const stick = stickPivotRef.current;
    if (stick) {
      if (reducedMotion || !intro.stickVisible) {
        stick.visible = false;
      } else {
        stick.visible = true;
        const tangentYaw = Math.atan2(-evalRes.dirY, evalRes.dirX) * 0.08;
        const activePosX = localX;
        const activePosY = localY;
        const activePosZ = tipSandY + 0.008 + evalRes.liftHeight;
        const activeRotX = 0.96;
        const activeRotY = 0.16;
        const activeRotZ = -0.78 + tangentYaw;

        if (!intro.stickResting) {
          // 1:1 exact contact placement on the active carved stroke pixel (zero lag)
          stick.position.set(activePosX, activePosY, activePosZ);
          stick.rotation.set(activeRotX, activeRotY, activeRotZ);
        } else {
          // Deterministically lay the stick to rest naturally on the sand beside "Reva"
          const b = intro.stickRestBlend;
          const restX = 3.55;
          const restY = -0.78;
          const restZ = getBeachSandHeight(restX, PATCH_WORLD_Z - restY) + 0.036;
          stick.position.set(
            THREE.MathUtils.lerp(activePosX, restX, b),
            THREE.MathUtils.lerp(activePosY, restY, b),
            THREE.MathUtils.lerp(activePosZ, restZ, b)
          );
          stick.rotation.set(
            THREE.MathUtils.lerp(activeRotX, 1.54, b),
            THREE.MathUtils.lerp(activeRotY, 0.12, b),
            THREE.MathUtils.lerp(activeRotZ, -0.58, b)
          );
        }
      }
    }

    const pts = grainsRef.current;
    if (pts) {
      const posAttr = pts.geometry.getAttribute("position") as THREE.BufferAttribute;
      for (let i = 0; i < grainParticles.count; i++) {
        grainParticles.ages[i] += dt;
        if (
          evalRes.isCarving &&
          !reducedMotion &&
          intro.stickVisible &&
          grainParticles.ages[i] > 0.28 &&
          Math.random() < 0.34
        ) {
          grainParticles.ages[i] = 0;
          grainParticles.positions[i * 3] = localX + (Math.random() - 0.5) * 0.055;
          grainParticles.positions[i * 3 + 1] = localY + (Math.random() - 0.5) * 0.055;
          grainParticles.positions[i * 3 + 2] = tipSandY + 0.022;
          grainParticles.velocities[i * 3] = (Math.random() - 0.5) * 0.6;
          grainParticles.velocities[i * 3 + 1] = (Math.random() - 0.5) * 0.6;
          grainParticles.velocities[i * 3 + 2] = 0.4 + Math.random() * 0.42;
        } else if (grainParticles.ages[i] < 0.52) {
          grainParticles.positions[i * 3] += grainParticles.velocities[i * 3] * dt;
          grainParticles.positions[i * 3 + 1] += grainParticles.velocities[i * 3 + 1] * dt;
          grainParticles.positions[i * 3 + 2] += grainParticles.velocities[i * 3 + 2] * dt;
          grainParticles.velocities[i * 3 + 2] -= 2.2 * dt;
          const minZ = tipSandY + 0.012;
          if (grainParticles.positions[i * 3 + 2] < minZ) {
            grainParticles.positions[i * 3 + 2] = minZ;
          }
        } else {
          grainParticles.positions[i * 3 + 2] = -2;
        }
      }
      posAttr.needsUpdate = true;
    }
  });

  return (
    <group position={[0, 0, PATCH_WORLD_Z]} rotation={[-Math.PI / 2, 0, 0]}>
      <mesh geometry={patchGeo} receiveShadow>
        <meshStandardMaterial
          map={colorTex}
          bumpMap={bumpTex}
          bumpScale={0.14}
          transparent
          roughness={0.88}
          metalness={0.02}
          depthWrite={false}
          polygonOffset
          polygonOffsetFactor={-1}
        />
      </mesh>

      {/* Weathered coastal driftwood stick with tapered tip apex precisely at (0, 0, 0) */}
      <group ref={stickPivotRef} visible={false}>
        <mesh position={[0, 0, 0.06]} rotation={[-Math.PI / 2, 0, 0]} castShadow>
          <coneGeometry args={[0.032, 0.12, 10]} />
          <meshStandardMaterial color="#5d4530" roughness={0.93} />
        </mesh>
        <mesh
          geometry={stickGeo}
          rotation={[Math.PI / 2, 0, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color="#9e8061" roughness={0.86} metalness={0.02} />
        </mesh>
      </group>

      <points ref={grainsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[grainParticles.positions, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          color="#e4d6bc"
          size={0.034}
          transparent
          opacity={0.88}
          sizeAttenuation
        />
      </points>
    </group>
  );
}
