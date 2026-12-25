"use client";

import { useEffect, useRef, useState } from "react";
import { RotateCcw, Pause, Play } from "lucide-react";

/**
 * Demo 1: Analytic 2-DOF Planar Inverse Kinematics Arm
 */
export function KinematicsDemo() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [elbowUp, setElbowUp] = useState(true);
  const [telemetry, setTelemetry] = useState({ theta1: 42, theta2: -58, reachable: true });
  const targetRef = useRef({ x: 235, y: 105 });
  const anglesRef = useRef({ t1: -0.7, t2: 1.0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const width = 360;
    const height = 220;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    const baseX = 115;
    const baseY = 176;
    const L1 = 82;
    const L2 = 72;
    let rafId = 0;
    let frameCount = 0;

    const render = () => {
      const dx = targetRef.current.x - baseX;
      const dy = targetRef.current.y - baseY;
      const dist = Math.hypot(dx, dy);
      const maxReach = L1 + L2 - 2;
      const minReach = Math.abs(L1 - L2) + 4;
      const clampedDist = Math.max(minReach, Math.min(maxReach, dist));
      const reachable = dist <= maxReach && dist >= minReach;

      const cosT2 =
        (clampedDist * clampedDist - L1 * L1 - L2 * L2) / (2 * L1 * L2);
      const safeCos = Math.max(-1, Math.min(1, cosT2));
      const desiredT2 = (elbowUp ? -1 : 1) * Math.acos(safeCos);
      const baseAngle = Math.atan2(dy, dx);
      const k1 = L1 + L2 * Math.cos(desiredT2);
      const k2 = L2 * Math.sin(desiredT2);
      const desiredT1 = baseAngle - Math.atan2(k2, k1);

      // Smooth angular damping
      anglesRef.current.t1 += (desiredT1 - anglesRef.current.t1) * 0.16;
      anglesRef.current.t2 += (desiredT2 - anglesRef.current.t2) * 0.16;

      const t1 = anglesRef.current.t1;
      const t2 = anglesRef.current.t2;

      const j1x = baseX + L1 * Math.cos(t1);
      const j1y = baseY + L1 * Math.sin(t1);
      const endX = j1x + L2 * Math.cos(t1 + t2);
      const endY = j1y + L2 * Math.sin(t1 + t2);

      // Background
      ctx.fillStyle = "#FAF6F0";
      ctx.fillRect(0, 0, width, height);

      // Soft dot grid
      ctx.fillStyle = "rgba(110, 139, 116, 0.22)";
      for (let gx = 18; gx < width; gx += 20) {
        for (let gy = 18; gy < height; gy += 20) {
          ctx.beginPath();
          ctx.arc(gx, gy, 1, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Reach workspace circle
      ctx.save();
      ctx.setLineDash([4, 5]);
      ctx.strokeStyle = "rgba(110, 139, 116, 0.35)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(baseX, baseY, L1 + L2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Base pedestal
      ctx.fillStyle = "#EFEAF7";
      ctx.strokeStyle = "#5C4F7A";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(baseX - 24, baseY - 2, 48, 16, 6);
      ctx.fill();
      ctx.stroke();

      // Arm shadow links
      ctx.lineCap = "round";
      ctx.strokeStyle = "rgba(63, 92, 69, 0.18)";
      ctx.lineWidth = 11;
      ctx.beginPath();
      ctx.moveTo(baseX, baseY);
      ctx.lineTo(j1x, j1y);
      ctx.lineTo(endX, endY);
      ctx.stroke();

      // Arm core links
      ctx.strokeStyle = "#3F5C45";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(baseX, baseY);
      ctx.lineTo(j1x, j1y);
      ctx.stroke();

      ctx.strokeStyle = "#635584";
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(j1x, j1y);
      ctx.lineTo(endX, endY);
      ctx.stroke();

      // Joints
      [
        [baseX, baseY, 7],
        [j1x, j1y, 6],
      ].forEach(([x, y, r]) => {
        ctx.fillStyle = "#FFFDF9";
        ctx.strokeStyle = "#3F5C45";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });

      // End effector
      ctx.fillStyle = "#E2BE63";
      ctx.strokeStyle = "#3F5C45";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(endX, endY, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Target blossom
      const tx = targetRef.current.x;
      const ty = targetRef.current.y;
      ctx.fillStyle = reachable ? "#E3B3B8" : "#C8BAA5";
      for (let p = 0; p < 5; p++) {
        const a = (p * Math.PI * 2) / 5;
        ctx.beginPath();
        ctx.arc(tx + Math.cos(a) * 5.5, ty + Math.sin(a) * 5.5, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "#E2BE63";
      ctx.beginPath();
      ctx.arc(tx, ty, 3, 0, Math.PI * 2);
      ctx.fill();

      frameCount++;
      if (frameCount % 6 === 0) {
        setTelemetry({
          theta1: Math.round((-t1 * 180) / Math.PI),
          theta2: Math.round((-t2 * 180) / Math.PI),
          reachable,
        });
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [elbowUp]);

  const updateTarget = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * 360;
    const y = ((clientY - rect.top) / rect.height) * 220;
    targetRef.current = {
      x: Math.max(20, Math.min(340, x)),
      y: Math.max(20, Math.min(198, y)),
    };
  };

  return (
    <div className="space-y-3">
      <div className="overflow-hidden rounded-[var(--radius-soft)] border border-border-subtle bg-cream">
        <canvas
          ref={canvasRef}
          onPointerMove={(e) => {
            if (e.buttons === 1 || e.pointerType === "mouse") {
              updateTarget(e.clientX, e.clientY);
            }
          }}
          onPointerDown={(e) => updateTarget(e.clientX, e.clientY)}
          className="h-[210px] w-full cursor-crosshair touch-none block"
          aria-label="Interactive 2-link robotic arm inverse kinematics canvas. Click or move pointer to reposition the target blossom."
        />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-[family-name:var(--font-mono)] text-ink-secondary">
          θ₁: {telemetry.theta1}° · θ₂: {telemetry.theta2}°{" "}
          <span className="text-ink-muted">
            ({telemetry.reachable ? "in reach" : "clamped"})
          </span>
        </span>
        <button
          type="button"
          onClick={() => setElbowUp((v) => !v)}
          className="rounded-full border border-border-strong bg-paper px-3 py-1 font-[family-name:var(--font-mono)] text-[11px] text-ink transition-colors hover:border-sage hover:text-sage-deep"
        >
          Config: {elbowUp ? "Elbow Up" : "Elbow Down"}
        </button>
      </div>
    </div>
  );
}

/**
 * Demo 2: Real-time 3x3 Image Convolution Kernel Explorer
 */
type KernelKey = "original" | "sobel" | "sharpen" | "blur" | "emboss";

const KERNELS: Record<
  KernelKey,
  { label: string; matrix: number[]; divisor?: number }
> = {
  original: { label: "Original", matrix: [0, 0, 0, 0, 1, 0, 0, 0, 0] },
  sobel: { label: "Edge Detect", matrix: [-1, -1, -1, -1, 8, -1, -1, -1, -1] },
  sharpen: { label: "Sharpen", matrix: [0, -1, 0, -1, 5, -1, 0, -1, 0] },
  blur: { label: "Box Blur", matrix: [1, 1, 1, 1, 1, 1, 1, 1, 1], divisor: 9 },
  emboss: { label: "Emboss", matrix: [-2, -1, 0, -1, 1, 1, 0, 1, 2] },
};

export function VisionKernelDemo() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [kernelKey, setKernelKey] = useState<KernelKey>("sobel");

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    const w = 180;
    const h = 110;
    canvas.width = w;
    canvas.height = h;

    // Paint a procedural botanical specimen onto an offscreen canvas
    const srcCanvas = document.createElement("canvas");
    srcCanvas.width = w;
    srcCanvas.height = h;
    const sctx = srcCanvas.getContext("2d");
    if (!sctx) return;

    sctx.fillStyle = "#F5EFE6";
    sctx.fillRect(0, 0, w, h);

    // Subtle sun disc
    sctx.fillStyle = "#E8D2A6";
    sctx.beginPath();
    sctx.arc(138, 30, 18, 0, Math.PI * 2);
    sctx.fill();

    // Botanical stem & leaves
    sctx.strokeStyle = "#3E5B45";
    sctx.lineWidth = 3;
    sctx.beginPath();
    sctx.moveTo(42, 96);
    sctx.quadraticCurveTo(86, 56, 134, 34);
    sctx.stroke();

    const drawLeaf = (cx: number, cy: number, rx: number, ry: number, rot: number, color: string) => {
      sctx.save();
      sctx.translate(cx, cy);
      sctx.rotate(rot);
      sctx.fillStyle = color;
      sctx.beginPath();
      sctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      sctx.fill();
      sctx.strokeStyle = "#2C4232";
      sctx.lineWidth = 1.2;
      sctx.stroke();
      sctx.restore();
    };

    drawLeaf(68, 60, 22, 10, -0.75, "#6E8B74");
    drawLeaf(98, 68, 20, 9, 0.55, "#87A58C");
    drawLeaf(106, 40, 18, 8, -0.45, "#9486B3");

    // Small wildflower
    sctx.fillStyle = "#C7868C";
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5;
      sctx.beginPath();
      sctx.arc(46 + Math.cos(a) * 8, 42 + Math.sin(a) * 8, 5, 0, Math.PI * 2);
      sctx.fill();
    }
    sctx.fillStyle = "#E2BE63";
    sctx.beginPath();
    sctx.arc(46, 42, 4, 0, Math.PI * 2);
    sctx.fill();

    const srcData = sctx.getImageData(0, 0, w, h);
    if (kernelKey === "original") {
      ctx.putImageData(srcData, 0, 0);
      return;
    }

    const dst = ctx.createImageData(w, h);
    const { matrix, divisor = 1 } = KERNELS[kernelKey];
    const sd = srcData.data;
    const dd = dst.data;

    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        let r = 0;
        let g = 0;
        let b = 0;
        let ki = 0;
        for (let ky = -1; ky <= 1; ky++) {
          for (let kx = -1; kx <= 1; kx++) {
            const idx = ((y + ky) * w + (x + kx)) * 4;
            const weight = matrix[ki++];
            r += sd[idx] * weight;
            g += sd[idx + 1] * weight;
            b += sd[idx + 2] * weight;
          }
        }
        const outIdx = (y * w + x) * 4;
        if (kernelKey === "sobel") {
          const mag = Math.min(255, Math.abs(r + g + b) / 2.2);
          // Warm cream background with sage-ink edges
          dd[outIdx] = Math.round(250 - mag * 0.8);
          dd[outIdx + 1] = Math.round(246 - mag * 0.7);
          dd[outIdx + 2] = Math.round(240 - mag * 0.78);
        } else {
          const offset = kernelKey === "emboss" ? 115 : 0;
          dd[outIdx] = Math.max(0, Math.min(255, r / divisor + offset));
          dd[outIdx + 1] = Math.max(0, Math.min(255, g / divisor + offset));
          dd[outIdx + 2] = Math.max(0, Math.min(255, b / divisor + offset));
        }
        dd[outIdx + 3] = 255;
      }
    }

    ctx.putImageData(dst, 0, 0);
  }, [kernelKey]);

  const active = KERNELS[kernelKey];

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-[1fr_auto] items-center gap-3 rounded-[var(--radius-soft)] border border-border-subtle bg-cream p-3">
        <canvas
          ref={canvasRef}
          className="h-[186px] w-full rounded-lg border border-border-subtle/70 object-contain [image-rendering:pixelated]"
          aria-label={`Botanical specimen processed with the ${active.label} 3 by 3 convolution kernel`}
        />
        <div
          aria-label="Active 3 by 3 convolution matrix"
          className="grid grid-cols-3 gap-1 rounded-lg border border-border-subtle bg-paper p-2 font-[family-name:var(--font-mono)] text-[11px] text-ink-secondary"
        >
          {active.matrix.map((val, i) => (
            <span
              key={i}
              className="flex h-6 w-6 items-center justify-center rounded bg-linen text-center"
            >
              {val}
            </span>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {(Object.keys(KERNELS) as KernelKey[]).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setKernelKey(key)}
            className={`rounded-full px-2.5 py-1 font-[family-name:var(--font-mono)] text-[11px] transition-colors ${
              kernelKey === key
                ? "bg-sage-deep text-paper"
                : "border border-border-subtle bg-paper text-ink-secondary hover:border-sage hover:text-ink"
            }`}
          >
            {KERNELS[key].label}
          </button>
        ))}
      </div>
    </div>
  );
}

/**
 * Demo 3: Terrarium Moss Growth Cellular Automaton
 */
export function MossAutomataDemo() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [paused, setPaused] = useState(false);
  const gridRef = useRef<Uint8Array | null>(null);
  const cols = 45;
  const rows = 26;

  const seedGrid = () => {
    const grid = new Uint8Array(cols * rows);
    const seeds = [
      [11, 13],
      [23, 9],
      [33, 17],
    ];
    for (const [sx, sy] of seeds) {
      grid[sy * cols + sx] = 2;
    }
    gridRef.current = grid;
  };

  useEffect(() => {
    if (!gridRef.current) seedGrid();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const width = 360;
    const height = 208;
    const cellW = width / cols;
    const cellH = height / rows;
    canvas.width = width;
    canvas.height = height;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const palette = [
      "#F5EFE6", // damp stone
      "#D9E6DA", // young moss
      "#A7C2AC", // soft moss
      "#6E8B74", // deep sage moss
      "#4F7057", // velvety cushion
      "#E2BE63", // tiny spore bloom
    ];

    const draw = () => {
      const grid = gridRef.current;
      if (!grid) return;
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const val = grid[y * cols + x];
          ctx.fillStyle = palette[val] || palette[0];
          ctx.fillRect(x * cellW, y * cellH, cellW - 0.8, cellH - 0.8);
        }
      }
    };

    draw();
    if (paused || prefersReduced) return;

    const timer = window.setInterval(() => {
      const grid = gridRef.current;
      if (!grid) return;
      const next = new Uint8Array(grid);

      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const idx = y * cols + x;
          const v = grid[idx];
          if (v === 0) {
            let living = 0;
            for (let dy = -1; dy <= 1; dy++) {
              for (let dx = -1; dx <= 1; dx++) {
                if (dx === 0 && dy === 0) continue;
                const nx = x + dx;
                const ny = y + dy;
                if (nx >= 0 && nx < cols && ny >= 0 && ny < rows) {
                  if (grid[ny * cols + nx] >= 2) living++;
                }
              }
            }
            if (living > 0 && Math.random() < 0.045 * living) {
              next[idx] = 1;
            }
          } else if (v < 4 && Math.random() < 0.06) {
            next[idx] = v + 1;
          } else if (v === 4 && Math.random() < 0.004) {
            next[idx] = 5;
          }
        }
      }

      gridRef.current = next;
      draw();
    }, 180);

    return () => window.clearInterval(timer);
  }, [paused]);

  const plantSpore = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    const grid = gridRef.current;
    if (!canvas || !grid) return;
    const rect = canvas.getBoundingClientRect();
    const gx = Math.floor(((clientX - rect.left) / rect.width) * cols);
    const gy = Math.floor(((clientY - rect.top) / rect.height) * rows);
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const nx = gx + dx;
        const ny = gy + dy;
        if (nx >= 0 && nx < cols && ny >= 0 && ny < rows) {
          if (Math.random() < 0.7) grid[ny * cols + nx] = 2;
        }
      }
    }
  };

  return (
    <div className="space-y-3">
      <div className="overflow-hidden rounded-[var(--radius-soft)] border border-border-subtle bg-cream">
        <canvas
          ref={canvasRef}
          onPointerDown={(e) => plantSpore(e.clientX, e.clientY)}
          onPointerMove={(e) => {
            if (e.buttons === 1) plantSpore(e.clientX, e.clientY);
          }}
          className="h-[210px] w-full cursor-pointer touch-none block"
          aria-label="Interactive moss cellular automata canvas. Click or drag to plant moss spores."
        />
      </div>
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-[family-name:var(--font-mono)] text-ink-muted">
          Click canvas to plant spores
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            className="inline-flex items-center gap-1 rounded-full border border-border-strong bg-paper px-3 py-1 font-[family-name:var(--font-mono)] text-[11px] text-ink hover:border-sage"
          >
            {paused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
            <span>{paused ? "Resume" : "Pause"}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              seedGrid();
              setPaused(false);
            }}
            className="inline-flex items-center gap-1 rounded-full border border-border-subtle bg-paper px-3 py-1 font-[family-name:var(--font-mono)] text-[11px] text-ink-secondary hover:border-sage hover:text-ink"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reseed</span>
          </button>
        </div>
      </div>
    </div>
  );
}
