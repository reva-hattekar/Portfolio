"use client";

/**
 * Lightweight procedural Web Audio coastal-to-underwater soundscape.
 * Generates soft filtered pink-like wave noise on the beach and smoothly lowers
 * the low-pass cutoff as the visitor submerges beneath the ocean surface.
 * Muted by default until the visitor clicks the Sound button.
 */
export class OceanAmbienceEngine {
  private ctx: AudioContext | null = null;
  private filter: BiquadFilterNode | null = null;
  private gain: GainNode | null = null;
  private running = false;

  start() {
    if (this.running) return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const bufferSize = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    // Soft brown/pink filtered surf noise
    let last = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.03 * white) / 1.03;
      const waveSwell = 0.65 + 0.35 * Math.sin((i / bufferSize) * Math.PI * 2);
      data[i] = last * 3.2 * waveSwell;
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 1100;
    filter.Q.value = 0.7;

    const gain = ctx.createGain();
    gain.gain.value = 0.001;
    gain.gain.linearRampToValueAtTime(0.11, ctx.currentTime + 0.9);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start();

    this.ctx = ctx;
    this.filter = filter;
    this.gain = gain;
    this.running = true;
  }

  /** Smoothly muffles coastal surf into deep underwater rumble as submersion increases (0..1) */
  setSubmersion(submersion: number) {
    if (!this.ctx || !this.filter) return;
    const clamped = Math.max(0, Math.min(1, submersion));
    const targetFreq = 1150 - clamped * 880; // 1150 Hz surf → 270 Hz muffled underwater
    this.filter.frequency.setTargetAtTime(targetFreq, this.ctx.currentTime, 0.18);
  }

  stop() {
    if (!this.running || !this.ctx || !this.gain) return;
    const ctx = this.ctx;
    this.gain.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.35);
    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 420);
    this.ctx = null;
    this.filter = null;
    this.gain = null;
    this.running = false;
  }
}
