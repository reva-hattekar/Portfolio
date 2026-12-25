"use client";

import * as THREE from "three";

export interface PBRTextureSet {
  map: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

const cache = new Map<string, PBRTextureSet>();

/** Deterministic tileable value noise helper */
function hash2i(x: number, y: number, period: number): number {
  const wx = ((x % period) + period) % period;
  const wy = ((y % period) + period) % period;
  const n = Math.sin(wx * 127.1 + wy * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

/** Smooth tileable 2D value noise for seamless organic textures */
function tileNoise(u: number, v: number, freq: number): number {
  const fx = u * freq;
  const fy = v * freq;
  const x0 = Math.floor(fx);
  const y0 = Math.floor(fy);
  const tx = fx - x0;
  const ty = fy - y0;
  const sx = tx * tx * (3 - 2 * tx);
  const sy = ty * ty * (3 - 2 * ty);

  const n00 = hash2i(x0, y0, freq);
  const n10 = hash2i(x0 + 1, y0, freq);
  const n01 = hash2i(x0, y0 + 1, freq);
  const n11 = hash2i(x0 + 1, y0 + 1, freq);

  const nx0 = n00 + (n10 - n00) * sx;
  const nx1 = n01 + (n11 - n01) * sx;
  return nx0 + (nx1 - nx0) * sy;
}

/** Multi-octave tileable fBm noise */
function tileFbm(u: number, v: number, baseFreq: number): number {
  let val = 0;
  let amp = 0.52;
  let freq = baseFreq;
  for (let o = 0; o < 4; o++) {
    val += tileNoise(u, v, freq) * amp;
    freq *= 2;
    amp *= 0.5;
  }
  return val;
}

/** Synthesize a crisp tangent-space normal map from a tileable height buffer */
function buildNormalMapFromHeight(
  height: Float32Array,
  size: number,
  strength: number
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const img = ctx.createImageData(size, size);
  const d = img.data;

  const sample = (x: number, y: number) => {
    const wx = ((x % size) + size) % size;
    const wy = ((y % size) + size) % size;
    return height[wy * size + wx];
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const tl = sample(x - 1, y - 1);
      const t = sample(x, y - 1);
      const tr = sample(x + 1, y - 1);
      const l = sample(x - 1, y);
      const r = sample(x + 1, y);
      const bl = sample(x - 1, y + 1);
      const b = sample(x, y + 1);
      const br = sample(x + 1, y + 1);

      const dx = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength;
      const dy = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength;
      const dz = 1.0;
      const invLen = 1 / Math.sqrt(dx * dx + dy * dy + dz * dz);

      const idx = (y * size + x) * 4;
      d[idx] = Math.round((-dx * invLen * 0.5 + 0.5) * 255);
      d[idx + 1] = Math.round((-dy * invLen * 0.5 + 0.5) * 255);
      d[idx + 2] = Math.round((dz * invLen * 0.5 + 0.5) * 255);
      d[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  repeat: number,
  isColor: boolean
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/**
 * High-resolution 1024x1024 fine-grained photographic beige coastal sand PBR set:
 * ultra-fine individual quartz/feldspar/mineral grains, delicate low-amplitude
 * natural wind ripples, organic grain-density variations, and zero spiral or
 * artificial geometric artifacts.
 */
export function getSandPBR(repeat = 1): PBRTextureSet {
  const key = `sand-photo-v2-${repeat}`;
  if (cache.has(key)) return cache.get(key)!;

  const size = 1024;
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = colorCanvas.height = size;
  const cctx = colorCanvas.getContext("2d")!;
  const cImg = cctx.createImageData(size, size);

  const roughCanvas = document.createElement("canvas");
  roughCanvas.width = roughCanvas.height = size;
  const rctx = roughCanvas.getContext("2d")!;
  const rImg = rctx.createImageData(size, size);

  const height = new Float32Array(size * size);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      // Very gentle broad sunlight/density variation (no bumpy mid-frequency blobs!)
      const broad = tileNoise(u, v, 2) * 0.65 + tileNoise(u + 0.31, v + 0.17, 4) * 0.35;

      // Delicate, natural low-amplitude coastal wind ripples
      const rippleWarp = tileNoise(u + 0.13, v + 0.49, 3) * 0.26;
      const ripplePhase = (v * 6.0 + u * 0.45 + rippleWarp * 2.1) * Math.PI * 2;
      const windRipple = Math.sin(ripplePhase) * 0.5 + 0.5;

      // Fine photographic individual sand grains (sharp 1px quartz + mineral specks)
      const g1 = hash2i(x, y, size);
      const g2 = hash2i(x >> 1, y >> 1, size >> 1);
      const fineGrain = g1 * 0.78 + g2 * 0.22;

      // Height combines crisp mineral grains + natural wind-blown ripple ridges
      const h = fineGrain * 0.62 + windRipple * 0.30 + broad * 0.08;
      height[y * size + x] = h;

      // Natural warm sunlit coastal beige palette with realistic fine quartz/shell/mineral grains
      const mineralSpeck =
        g1 > 0.945
          ? 28 // sunlit quartz grain
          : g1 < 0.06
            ? -42 // tiny dark mineral/shell sand grain
            : (fineGrain - 0.5) * 26;

      const toneShift = (broad - 0.5) * 16 + (windRipple - 0.5) * 12;

      const idx = (y * size + x) * 4;
      cImg.data[idx] = Math.min(255, Math.max(0, Math.round(220 + toneShift + mineralSpeck)));
      cImg.data[idx + 1] = Math.min(255, Math.max(0, Math.round(202 + toneShift * 0.92 + mineralSpeck * 0.92)));
      cImg.data[idx + 2] = Math.min(255, Math.max(0, Math.round(172 + toneShift * 0.84 + mineralSpeck * 0.82)));
      cImg.data[idx + 3] = 255;

      const roughVal = Math.min(
        255,
        Math.max(155, Math.round(234 - (g1 > 0.95 ? 72 : 0) + (0.5 - fineGrain) * 24))
      );
      rImg.data[idx] = rImg.data[idx + 1] = rImg.data[idx + 2] = roughVal;
      rImg.data[idx + 3] = 255;
    }
  }

  cctx.putImageData(cImg, 0, 0);
  rctx.putImageData(rImg, 0, 0);

  const map = finalizeTexture(colorCanvas, repeat, true);
  const roughnessMap = finalizeTexture(roughCanvas, repeat, false);
  const normalMap = buildNormalMapFromHeight(height, size, 1.38);
  normalMap.repeat.set(16, 13);

  const set = { map, normalMap, roughnessMap };
  cache.set(key, set);
  return set;
}

/**
 * 512x512 Weathered Mediterranean travertine limestone ashlar masonry
 * with carved joints, travertine cavities, sea-algae streaks, and age patina.
 */
export function getTravertinePBR(repeat = 3): PBRTextureSet {
  const key = `travertine-hq-${repeat}`;
  if (cache.has(key)) return cache.get(key)!;

  const size = 512;
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = colorCanvas.height = size;
  const cctx = colorCanvas.getContext("2d")!;
  const cImg = cctx.createImageData(size, size);

  const roughCanvas = document.createElement("canvas");
  roughCanvas.width = roughCanvas.height = size;
  const rctx = roughCanvas.getContext("2d")!;
  const rImg = rctx.createImageData(size, size);

  const height = new Float32Array(size * size);
  const rows = 8;
  const cols = 4;

  for (let y = 0; y < size; y++) {
    const v = y / size;
    const row = Math.floor(v * rows);
    const rowLocal = (v * rows) % 1;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const stagger = (row % 2) * 0.5;
      const colF = (u * cols + stagger) % cols;
      const col = Math.floor(colF);
      const colLocal = colF % 1;

      const edgeWear = tileNoise(u, v, 32) * 0.015;
      const isMortar =
        rowLocal < 0.042 + edgeWear ||
        rowLocal > 0.965 - edgeWear ||
        colLocal < 0.028 + edgeWear;

      const blockTone = (hash2i(col * 7, row * 13, 64) - 0.5) * 24;
      const fbm = tileFbm(u, v, 8);
      const pores = tileNoise(u, v, 64);
      const algaeStreak = Math.max(0, tileFbm(u * 1.4, v * 0.6, 4) - 0.56) * 2.2;

      const h = isMortar ? 0.14 : 0.68 + (fbm - 0.5) * 0.34 - (pores < 0.14 ? 0.18 : 0);
      height[y * size + x] = h;

      const idx = (y * size + x) * 4;
      const baseR = isMortar ? 98 : 198 + blockTone - algaeStreak * 58;
      const baseG = isMortar ? 108 : 189 + blockTone - algaeStreak * 20;
      const baseB = isMortar ? 99 : 168 + blockTone - algaeStreak * 28;

      cImg.data[idx] = Math.min(255, Math.max(0, baseR + (fbm - 0.5) * 26));
      cImg.data[idx + 1] = Math.min(255, Math.max(0, baseG + (fbm - 0.5) * 24));
      cImg.data[idx + 2] = Math.min(255, Math.max(0, baseB + (fbm - 0.5) * 22));
      cImg.data[idx + 3] = 255;

      const rv = isMortar ? 248 : Math.round(196 + (1 - fbm) * 48);
      rImg.data[idx] = rImg.data[idx + 1] = rImg.data[idx + 2] = rv;
      rImg.data[idx + 3] = 255;
    }
  }

  cctx.putImageData(cImg, 0, 0);
  rctx.putImageData(rImg, 0, 0);

  const map = finalizeTexture(colorCanvas, repeat, true);
  const roughnessMap = finalizeTexture(roughCanvas, repeat, false);
  const normalMap = buildNormalMapFromHeight(height, size, 2.75);
  normalMap.repeat.set(repeat, repeat);

  const set = { map, normalMap, roughnessMap };
  cache.set(key, set);
  return set;
}

/**
 * 512x512 Sea-worn Aegean glazed ceramic mosaic tile PBR set.
 */
export function getCeramicMosaicPBR(repeat = 4): PBRTextureSet {
  const key = `ceramic-hq-${repeat}`;
  if (cache.has(key)) return cache.get(key)!;

  const size = 512;
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = colorCanvas.height = size;
  const cctx = colorCanvas.getContext("2d")!;
  const cImg = cctx.createImageData(size, size);

  const roughCanvas = document.createElement("canvas");
  roughCanvas.width = roughCanvas.height = size;
  const rctx = roughCanvas.getContext("2d")!;
  const rImg = rctx.createImageData(size, size);

  const height = new Float32Array(size * size);
  const tiles = 16;

  for (let y = 0; y < size; y++) {
    const v = y / size;
    const ty = Math.floor(v * tiles);
    const ly = (v * tiles) % 1;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const tx = Math.floor(u * tiles);
      const lx = (u * tiles) % 1;
      const grout = lx < 0.08 || ly < 0.08;
      const tileSeed = hash2i(tx * 11, ty * 17, 64);
      const patina = tileFbm(u, v, 6);

      height[y * size + x] = grout
        ? 0.18
        : 0.82 + Math.sin(lx * Math.PI) * Math.sin(ly * Math.PI) * 0.18;

      const idx = (y * size + x) * 4;
      if (grout) {
        cImg.data[idx] = 158;
        cImg.data[idx + 1] = 156;
        cImg.data[idx + 2] = 142;
      } else if (tileSeed > 0.85) {
        cImg.data[idx] = Math.round(188 + (patina - 0.5) * 20);
        cImg.data[idx + 1] = Math.round(145 + (patina - 0.5) * 18);
        cImg.data[idx + 2] = Math.round(96 + (patina - 0.5) * 14);
      } else {
        cImg.data[idx] = Math.round(38 + tileSeed * 34 + (patina - 0.5) * 18);
        cImg.data[idx + 1] = Math.round(116 + tileSeed * 46 + (patina - 0.5) * 18);
        cImg.data[idx + 2] = Math.round(134 + tileSeed * 42 + (patina - 0.5) * 16);
      }
      cImg.data[idx + 3] = 255;

      const rv = grout ? 236 : Math.round(74 + patina * 46);
      rImg.data[idx] = rImg.data[idx + 1] = rImg.data[idx + 2] = rv;
      rImg.data[idx + 3] = 255;
    }
  }

  cctx.putImageData(cImg, 0, 0);
  rctx.putImageData(rImg, 0, 0);

  const map = finalizeTexture(colorCanvas, repeat, true);
  const roughnessMap = finalizeTexture(roughCanvas, repeat, false);
  const normalMap = buildNormalMapFromHeight(height, size, 2.4);
  normalMap.repeat.set(repeat, repeat);

  const set = { map, normalMap, roughnessMap };
  cache.set(key, set);
  return set;
}

/**
 * Procedural sea-worn glass roughness/scratch map for the Message in a Bottle:
 * subtle micro-scratches and coastal salt frosting imperfections.
 */
export function getSeaGlassRoughnessMap(): THREE.CanvasTexture {
  const key = "seaglass-scratch";
  if (cache.has(key)) return cache.get(key)!.roughnessMap;

  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#181818"; // glossy base glass roughness (~0.09)
  ctx.fillRect(0, 0, size, size);

  // Fine sea-tumbled micro-scratches
  ctx.strokeStyle = "rgba(140, 140, 140, 0.38)";
  for (let i = 0; i < 95; i++) {
    const x = hash2i(i * 3, i * 7, 256) * size;
    const y = hash2i(i * 11, i * 5, 256) * size;
    const len = 8 + hash2i(i, 19, 256) * 26;
    const ang = hash2i(i * 13, 29, 256) * Math.PI * 2;
    ctx.lineWidth = 0.6 + (i % 2) * 0.5;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    ctx.stroke();
  }

  // Subtle salty frost patches near lower shoulder
  for (let i = 0; i < 24; i++) {
    const x = hash2i(i * 17, 7, 256) * size;
    const y = hash2i(i * 23, 13, 256) * size;
    const grad = ctx.createRadialGradient(x, y, 1, x, y, 18);
    grad.addColorStop(0, "rgba(120,120,120,0.32)");
    grad.addColorStop(1, "rgba(24,24,24,0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, 18, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = finalizeTexture(canvas, 1, false);
  cache.set(key, { map: tex, normalMap: tex, roughnessMap: tex });
  return tex;
}
