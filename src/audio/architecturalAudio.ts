import { computeJourneySync } from '../scene/cameraJourney';

/**
 * Restrained, zero-asset procedural architectural soundscape (Web Audio API).
 * - Starts muted by default (never autoplays).
 * - Cross-fades smoothly between open exterior breeze, hushed interior architectural room tone,
 *   and a subtle glass-lift air resonance synchronized with scroll progress.
 */
class ArchitecturalSoundscape {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private outdoorGain: GainNode | null = null;
  private outdoorFilter: BiquadFilterNode | null = null;
  private indoorGain: GainNode | null = null;
  private indoorFilter: BiquadFilterNode | null = null;
  private enabled = false;

  private ensureContext(): boolean {
    if (typeof window === 'undefined') return false;
    if (this.ctx) return true;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return false;

    const ctx = new AudioCtx();
    this.ctx = ctx;

    // Create 3-second seamless pink-tinted noise buffer
    const sampleRate = ctx.sampleRate;
    const len = sampleRate * 3;
    const buffer = ctx.createBuffer(1, len, sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0,
      b1 = 0,
      b2 = 0,
      b3 = 0,
      b4 = 0,
      b5 = 0,
      b6 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.045;
      b6 = white * 0.115926;
    }

    const master = ctx.createGain();
    master.gain.value = 0.0;
    master.connect(ctx.destination);
    this.masterGain = master;

    // Layer 1: Exterior elevated breeze & distant urban air
    const outSrc = ctx.createBufferSource();
    outSrc.buffer = buffer;
    outSrc.loop = true;
    const outFilter = ctx.createBiquadFilter();
    outFilter.type = 'bandpass';
    outFilter.frequency.value = 320;
    outFilter.Q.value = 0.85;
    const outGain = ctx.createGain();
    outGain.gain.value = 0.42;
    outSrc.connect(outFilter);
    outFilter.connect(outGain);
    outGain.connect(master);
    outSrc.start();
    this.outdoorFilter = outFilter;
    this.outdoorGain = outGain;

    // Layer 2: Hushed warm architectural interior room tone
    const inSrc = ctx.createBufferSource();
    inSrc.buffer = buffer;
    inSrc.loop = true;
    const inFilter = ctx.createBiquadFilter();
    inFilter.type = 'lowpass';
    inFilter.frequency.value = 145;
    inFilter.Q.value = 1.2;
    const inGain = ctx.createGain();
    inGain.gain.value = 0.0;
    inSrc.connect(inFilter);
    inFilter.connect(inGain);
    inGain.connect(master);
    inSrc.start();
    this.indoorFilter = inFilter;
    this.indoorGain = inGain;

    return true;
  }

  setEnabled(next: boolean, currentProgress: number): void {
    this.enabled = next;
    if (next) {
      if (!this.ensureContext() || !this.ctx || !this.masterGain) return;
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(0.32, now, 0.35);
      this.updateProgress(currentProgress);
    } else if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(0.0, now, 0.2);
    }
  }

  updateProgress(t: number): void {
    if (!this.enabled || !this.ctx || !this.outdoorGain || !this.indoorGain) return;
    const sync = computeJourneySync(t);
    const now = this.ctx.currentTime;

    // Cross-fade outdoors <-> hushed stone/timber hall smoothly through the entrance & terrace portals
    this.outdoorGain.gain.setTargetAtTime(0.08 + sync.outdoorAcoustics * 0.48, now, 0.18);
    this.indoorGain.gain.setTargetAtTime(0.05 + sync.interiorFactor * 0.45, now, 0.18);

    if (this.outdoorFilter) {
      // Slightly airier wind pitch at elevated Sky Terrace & Reveal
      const freq = 260 + t * 190;
      this.outdoorFilter.frequency.setTargetAtTime(freq, now, 0.25);
    }
    if (this.indoorFilter) {
      // Slightly brighter acoustic resonance inside the tall 3-story sunlit atrium
      const atriumBoost = t > 0.52 && t < 0.78 ? 65 : 0;
      this.indoorFilter.frequency.setTargetAtTime(135 + atriumBoost, now, 0.25);
    }
  }

  setPausedForTab(hidden: boolean): void {
    if (!this.ctx || !this.enabled) return;
    if (hidden) {
      void this.ctx.suspend();
    } else {
      void this.ctx.resume();
    }
  }

  dispose(): void {
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}

export const architecturalAudio = new ArchitecturalSoundscape();
