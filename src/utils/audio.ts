/**
 * Procedural Ambiance Engine for the Garden Cafe
 * Generates natural soundscapes (waterfall, wind, chimes) using Web Audio API synthesis.
 */

class AmbianceSynth {
  private ctx: AudioContext | null = null;
  private isPlaying = false;

  // Nodes for Waterfall
  private waterfallGain: GainNode | null = null;
  private waterfallFilter: BiquadFilterNode | null = null;
  private waterfallSource: AudioBufferSourceNode | null = null;

  // Nodes for Wind
  private windGain: GainNode | null = null;
  private windFilter: BiquadFilterNode | null = null;
  private windSource: AudioBufferSourceNode | null = null;

  // Volumes (0 to 1)
  private vols = {
    waterfall: 0.15,
    wind: 0.1,
    chimes: 0.3,
  };

  // Wind Chime Interval Timer
  private chimeInterval: any = null;

  constructor() {}

  /**
   * Safe initialization of AudioContext on user gesture
   */
  public init() {
    if (!this.ctx) {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioCtxClass();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  /**
   * Helper to generate a 4-second buffer of white noise
   */
  private createNoiseBuffer(): AudioBuffer {
    if (!this.ctx) throw new Error("AudioContext not initialized");
    const bufferSize = this.ctx.sampleRate * 4;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  /**
   * Start the procedural sounds
   */
  public start() {
    this.init();
    if (this.isPlaying) return;
    this.isPlaying = true;

    try {
      const ctx = this.ctx!;
      const noiseBuffer = this.createNoiseBuffer();

      // 1. WATERFALL SYNTHESIS
      // Loop white noise through a Bandpass filter and modulate gain slightly
      this.waterfallSource = ctx.createBufferSource();
      this.waterfallSource.buffer = noiseBuffer;
      this.waterfallSource.loop = true;

      this.waterfallFilter = ctx.createBiquadFilter();
      this.waterfallFilter.type = "bandpass";
      this.waterfallFilter.frequency.value = 1100; // Wet rushing water frequency
      this.waterfallFilter.Q.value = 0.5;

      this.waterfallGain = ctx.createGain();
      this.waterfallGain.gain.setValueAtTime(this.vols.waterfall, ctx.currentTime);

      this.waterfallSource.connect(this.waterfallFilter);
      this.waterfallFilter.connect(this.waterfallGain);
      this.waterfallGain.connect(ctx.destination);
      this.waterfallSource.start(0);

      // Low frequency modulation for waterfall wave motion
      const waterfallLFO = ctx.createOscillator();
      waterfallLFO.type = "sine";
      waterfallLFO.frequency.value = 0.15; // very slow wave
      const waterfallLFOGain = ctx.createGain();
      waterfallLFOGain.gain.value = 0.05; // modulate volume +/- 5%
      
      waterfallLFO.connect(waterfallLFOGain);
      waterfallLFOGain.connect(this.waterfallGain.gain);
      waterfallLFO.start(0);

      // 2. CANOPY WIND SYNTHESIS
      // Loop white noise through a lowpass filter, modulated strongly to imitate wind blowing
      this.windSource = ctx.createBufferSource();
      this.windSource.buffer = noiseBuffer;
      this.windSource.loop = true;

      this.windFilter = ctx.createBiquadFilter();
      this.windFilter.type = "lowpass";
      this.windFilter.frequency.value = 250; // Deep earthy wind

      this.windGain = ctx.createGain();
      this.windGain.gain.setValueAtTime(this.vols.wind, ctx.currentTime);

      this.windSource.connect(this.windFilter);
      this.windFilter.connect(this.windGain);
      this.windGain.connect(ctx.destination);
      this.windSource.start(0);

      // Wind sweep modulator
      const windLFO = ctx.createOscillator();
      windLFO.type = "sine";
      windLFO.frequency.value = 0.08; // extremely slow wind cycle
      const windLFOGain = ctx.createGain();
      windLFOGain.gain.value = 150; // sway filter by 150 Hz

      windLFO.connect(windLFOGain);
      windLFOGain.connect(this.windFilter.frequency);
      windLFO.start(0);

      // 3. FOREST WIND CHIMES
      // Trigger a cozy wind chime sound periodically
      this.scheduleNextChime();
    } catch (err) {
      console.error("Failed to start ambiance sound synthesizer:", err);
    }
  }

  /**
   * Triggers a singular, resonance wind-chime acoustic event
   */
  public triggerChime() {
    if (!this.ctx || this.ctx.state === "suspended") return;

    const ctx = this.ctx;
    const now = ctx.currentTime;

    // Wind chimes have multiple high resonances (pentatonic)
    const pitches = [523.25, 587.33, 659.25, 783.99, 880.00, 1046.50]; // C5, D5, E5, G5, A5, C6
    const randomPitch = pitches[Math.floor(Math.random() * pitches.length)];

    // Play a dual chime (main tone + higher harmonic)
    const playTone = (freq: number, volumeFactor: number, delaySec: number) => {
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + delaySec);

      gainNode.gain.setValueAtTime(0, now + delaySec);
      // Fast attack
      gainNode.gain.linearRampToValueAtTime(this.vols.chimes * volumeFactor, now + delaySec + 0.03);
      // Long beautiful decay
      gainNode.gain.exponentialRampToValueAtTime(0.0001, now + delaySec + 4.5);

      osc.connect(gainNode);
      gainNode.connect(ctx.destination);
      osc.start(now + delaySec);
      osc.stop(now + delaySec + 5.0);
    };

    // Stagger a couple chime rods clashing together slightly
    playTone(randomPitch, 0.7, 0);
    playTone(randomPitch * 1.5, 0.3, 0.04); // pure harmonic interval
    if (Math.random() > 0.4) {
      const offsetPitch = pitches[Math.floor(Math.random() * pitches.length)];
      playTone(offsetPitch, 0.5, 0.15); // subsequent clash
    }
  }

  private scheduleNextChime() {
    if (!this.isPlaying) return;

    // Wind chiming is dynamic, triggers every 6 - 12 seconds
    const delay = 6000 + Math.random() * 8000;
    this.chimeInterval = setTimeout(() => {
      this.triggerChime();
      this.scheduleNextChime();
    }, delay);
  }

  /**
   * Stop the synthesizer sounds
   */
  public stop() {
    this.isPlaying = false;
    if (this.chimeInterval) {
      clearTimeout(this.chimeInterval);
      this.chimeInterval = null;
    }

    try {
      if (this.waterfallSource) {
        this.waterfallSource.stop();
        this.waterfallSource.disconnect();
        this.waterfallSource = null;
      }
      if (this.windSource) {
        this.windSource.stop();
        this.windSource.disconnect();
        this.windSource = null;
      }
    } catch (e) {
      // Ignored if already stopped
    }
  }

  /**
   * Update gain levels dynamically from the client slider
   */
  public updateWaterfallVolume(v: number) {
    this.vols.waterfall = v * 0.3; // scale for comfort max 30%
    if (this.waterfallGain && this.ctx) {
      this.waterfallGain.gain.setTargetAtTime(this.vols.waterfall, this.ctx.currentTime, 0.1);
    }
  }

  public updateWindVolume(v: number) {
    this.vols.wind = v * 0.25; // scale for comfort max 25%
    if (this.windGain && this.ctx) {
      this.windGain.gain.setTargetAtTime(this.vols.wind, this.ctx.currentTime, 0.1);
    }
  }

  public updateChimeVolume(v: number) {
    this.vols.chimes = v * 0.6; // scale for comfort max 60%
  }

  public getPlaybackState(): boolean {
    return this.isPlaying;
  }
}

export const soundscape = new AmbianceSynth();
export default soundscape;
