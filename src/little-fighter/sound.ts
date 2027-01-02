export type SoundEvent =
  | 'hit'
  | 'crit'
  | 'knockdown'
  | 'ko'
  | 'baseHit'
  | 'baseCollapse'
  | 'pickup'
  | 'throw'
  | 'drink'
  | 'heal'
  | 'lifesteal'
  | 'stun'
  | 'root'
  | 'spawn'
  | 'cutin'
  | 'skillWind'
  | 'skillWater'
  | 'skillShield'
  | 'skillQuake'
  | 'skillDrain'
  | 'skillRally'
  | 'skillRoot'
  | 'skillCat'
  | 'skillSlash'
  | 'skillRoar'
  | 'skillDice'
  | 'skillChain';

// Javanese Slendro-inspired 16-bit arcade beat-'em-up pentatonic scale (Hz)
const SLENDRO_LEAD = [
  523.25, 0, 587.33, 659.25, 783.99, 0, 659.25, 587.33,
  523.25, 659.25, 783.99, 880.0, 783.99, 0, 659.25, 0,
  440.0, 0, 523.25, 587.33, 659.25, 0, 587.33, 523.25,
  440.0, 523.25, 587.33, 659.25, 523.25, 0, 392.0, 0,
];
const SLENDRO_BASS = [
  130.81, 0, 130.81, 196.0, 146.83, 0, 146.83, 196.0,
  164.81, 0, 164.81, 220.0, 196.0, 0, 146.83, 130.81,
  110.0, 0, 110.0, 164.81, 130.81, 0, 130.81, 196.0,
  146.83, 0, 196.0, 0, 130.81, 0, 98.0, 0,
];

/**
 * Zero-dependency Web Audio API engine for Little Fighter • Pasar Solo:
 * - Upbeat retro 16-bit Javanese Slendro action BGM loop (auto-ducks during skill cut-ins)
 * - Punchy combat SFX (hits, crits, knockdowns, throws, drinks, heals, lifesteal)
 * - Dramatic signature skill cut-in & activation SFX
 */
export class LittleFighterAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private bgmGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private bgmInterval = 0;
  private stepIdx = 0;
  private lastPlayed = new Map<SoundEvent, number>();
  enabled = true;
  private ducked = false;

  unlock(): void {
    if (typeof window === 'undefined') return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.enabled ? 0.85 : 0;
      this.masterGain.connect(this.ctx.destination);

      this.bgmGain = this.ctx.createGain();
      this.bgmGain.gain.value = 0.22;
      this.bgmGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.55;
      this.sfxGain.connect(this.masterGain);

      this.noiseBuffer = this.buildNoiseBuffer(this.ctx);
      this.startBgmLoop();
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
  }

  setEnabled(on: boolean): void {
    this.enabled = on;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(on ? 0.85 : 0, this.ctx.currentTime, 0.04);
    }
    if (on) this.unlock();
  }

  setDucked(ducked: boolean): void {
    if (this.ducked === ducked) return;
    this.ducked = ducked;
    if (this.bgmGain && this.ctx) {
      this.bgmGain.gain.setTargetAtTime(ducked ? 0.08 : 0.22, this.ctx.currentTime, 0.08);
    }
  }

  stop(): void {
    if (this.bgmInterval) {
      window.clearInterval(this.bgmInterval);
      this.bgmInterval = 0;
    }
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }

  private buildNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const length = ctx.sampleRate * 0.6;
    const buf = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buf;
  }

  private startBgmLoop(): void {
    if (this.bgmInterval) return;
    const stepMs = 155; // ~193 BPM eighth-note arcade brawl tempo!
    this.bgmInterval = window.setInterval(() => {
      if (!this.enabled || !this.ctx || !this.bgmGain || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const i = this.stepIdx % SLENDRO_LEAD.length;
      this.stepIdx++;

      const lead = SLENDRO_LEAD[i];
      if (lead > 0) {
        this.tone(lead, 'triangle', 0.13, 0.24, this.bgmGain, now, lead * 0.996);
        // Subtle metallic gamelan overtone
        this.tone(lead * 2, 'sine', 0.06, 0.07, this.bgmGain, now);
      }

      const bass = SLENDRO_BASS[i];
      if (bass > 0) {
        this.tone(bass, 'square', 0.12, 0.14, this.bgmGain, now);
      }

      // Kendang-style driving rhythm (kick on 0, 4, 8, 12; snappy rim/hi-hat on offbeats)
      if (i % 4 === 0) {
        this.tone(125, 'sine', 0.09, 0.28, this.bgmGain, now, 42);
      } else if (i % 2 === 1) {
        this.noise(0.035, 0.08, 2800, 'highpass', this.bgmGain, now);
      }
    }, stepMs);
  }

  play(ev: SoundEvent): void {
    if (!this.enabled || !this.ctx || !this.sfxGain || this.ctx.state !== 'running') return;
    const nowMs = performance.now();
    const prevMs = this.lastPlayed.get(ev) ?? 0;
    const minGap = ev === 'hit' ? 55 : ev === 'heal' ? 220 : 75;
    if (nowMs - prevMs < minGap) return;
    this.lastPlayed.set(ev, nowMs);

    const t = this.ctx.currentTime;
    const out = this.sfxGain;

    switch (ev) {
      case 'hit':
        this.tone(190, 'triangle', 0.07, 0.32, out, t, 75);
        this.noise(0.045, 0.24, 1400, 'bandpass', out, t);
        break;
      case 'crit':
        this.tone(260, 'sawtooth', 0.12, 0.36, out, t, 68);
        this.tone(880, 'triangle', 0.14, 0.22, out, t, 1320);
        this.noise(0.08, 0.32, 1800, 'bandpass', out, t);
        break;
      case 'knockdown':
        this.tone(150, 'sine', 0.18, 0.42, out, t, 42);
        this.noise(0.11, 0.22, 650, 'lowpass', out, t);
        break;
      case 'ko':
        this.tone(220, 'sawtooth', 0.28, 0.36, out, t, 48);
        this.noise(0.18, 0.28, 900, 'lowpass', out, t);
        break;
      case 'baseCollapse':
        this.tone(105, 'triangle', 0.32, 0.42, out, t, 34);
        this.noise(0.38, 0.32, 540, 'lowpass', out, t);
        for (const delay of [0.04, 0.16, 0.29]) {
          this.noise(0.07, 0.18, 1650, 'bandpass', out, t + delay);
        }
        break;
      case 'baseHit':
        this.tone(115, 'square', 0.14, 0.32, out, t, 48);
        this.noise(0.09, 0.28, 700, 'lowpass', out, t);
        break;
      case 'pickup':
        this.tone(523.25, 'triangle', 0.07, 0.24, out, t);
        this.tone(783.99, 'triangle', 0.1, 0.24, out, t + 0.06);
        break;
      case 'throw':
        this.noise(0.12, 0.22, 1600, 'bandpass', out, t);
        this.tone(420, 'sine', 0.1, 0.16, out, t, 190);
        break;
      case 'drink':
        this.tone(440, 'sine', 0.08, 0.2, out, t, 587);
        this.tone(587, 'sine', 0.08, 0.2, out, t + 0.09, 784);
        this.tone(784, 'sine', 0.12, 0.22, out, t + 0.18, 1046);
        break;
      case 'heal':
        this.tone(587.33, 'sine', 0.11, 0.14, out, t);
        this.tone(880, 'sine', 0.16, 0.14, out, t + 0.07);
        break;
      case 'lifesteal':
        this.tone(240, 'sawtooth', 0.14, 0.22, out, t, 440);
        this.tone(180, 'triangle', 0.16, 0.2, out, t + 0.05, 320);
        break;
      case 'stun':
        this.tone(920, 'sine', 0.1, 0.18, out, t, 760);
        this.tone(1040, 'sine', 0.12, 0.16, out, t + 0.09, 820);
        break;
      case 'root':
        this.tone(140, 'sawtooth', 0.24, 0.26, out, t, 62);
        this.noise(0.18, 0.2, 520, 'lowpass', out, t);
        break;
      case 'spawn':
        this.tone(392, 'triangle', 0.08, 0.22, out, t);
        this.tone(523.25, 'triangle', 0.08, 0.22, out, t + 0.07);
        this.tone(659.25, 'triangle', 0.14, 0.24, out, t + 0.14);
        break;
      case 'cutin':
        // Anime super cut-in SHING! + sub-bass drop
        this.tone(160, 'sine', 0.28, 0.45, out, t, 46);
        this.tone(1180, 'triangle', 0.16, 0.26, out, t, 2360);
        this.noise(0.14, 0.25, 3200, 'highpass', out, t);
        break;
      case 'skillWind':
        this.noise(0.32, 0.34, 1500, 'bandpass', out, t);
        this.tone(620, 'sawtooth', 0.24, 0.24, out, t, 180);
        break;
      case 'skillWater':
        this.tone(523.25, 'sine', 0.16, 0.22, out, t);
        this.tone(659.25, 'sine', 0.18, 0.22, out, t + 0.07);
        this.tone(783.99, 'sine', 0.22, 0.22, out, t + 0.14);
        this.tone(1046.5, 'triangle', 0.28, 0.2, out, t + 0.21);
        break;
      case 'skillShield':
        // Iron-body metallic gong resonance
        this.tone(220, 'triangle', 0.38, 0.34, out, t, 196);
        this.tone(440, 'square', 0.22, 0.14, out, t, 430);
        this.tone(660, 'sine', 0.32, 0.18, out, t + 0.03);
        break;
      case 'skillQuake':
        this.tone(130, 'sawtooth', 0.36, 0.44, out, t, 34);
        this.noise(0.3, 0.36, 520, 'lowpass', out, t);
        break;
      case 'skillDrain':
        this.tone(310, 'sawtooth', 0.14, 0.28, out, t, 140);
        this.tone(380, 'sawtooth', 0.14, 0.28, out, t + 0.11, 170);
        this.tone(480, 'sawtooth', 0.18, 0.3, out, t + 0.22, 120);
        break;
      case 'skillRally':
        // War-drum & Javanese horn fanfare
        this.tone(261.63, 'sawtooth', 0.14, 0.24, out, t);
        this.tone(392.0, 'sawtooth', 0.14, 0.26, out, t + 0.11);
        this.tone(523.25, 'sawtooth', 0.3, 0.28, out, t + 0.22);
        this.tone(110, 'sine', 0.22, 0.38, out, t, 55);
        break;
      case 'skillRoot':
        this.tone(164.81, 'triangle', 0.42, 0.36, out, t, 82.4);
        this.tone(329.63, 'sine', 0.34, 0.2, out, t + 0.06, 220);
        this.noise(0.24, 0.24, 620, 'lowpass', out, t);
        break;
      case 'skillCat':
        // Playful energetic cat meow-chirp + claw zip
        this.tone(760, 'triangle', 0.12, 0.28, out, t, 1180);
        this.tone(1180, 'triangle', 0.16, 0.26, out, t + 0.11, 690);
        this.noise(0.08, 0.2, 2600, 'highpass', out, t + 0.06);
        break;
      case 'skillSlash':
        // Triple rapid blade/fist slash whoosh for Bandit's Tebasan Kilat
        for (const [i, delay] of [0, 0.09, 0.18].entries()) {
          this.noise(0.09, 0.3, 2400 + i * 450, 'bandpass', out, t + delay);
          this.tone(720 + i * 160, 'sawtooth', 0.08, 0.22, out, t + delay, 220);
        }
        break;
      case 'skillRoar':
        // Street-brawler intimidating roar & shockwave for Bandit's Gertak Pasar
        this.tone(185, 'sawtooth', 0.34, 0.36, out, t, 78);
        this.tone(110, 'square', 0.28, 0.22, out, t + 0.04, 58);
        this.noise(0.28, 0.3, 760, 'bandpass', out, t);
        break;
      case 'skillDice':
        // Rattling dice clatter followed by heavy impact slam for Penjudi's Dadu Kematian
        for (const [i, delay] of [0, 0.045, 0.09, 0.135].entries()) {
          this.tone(1180 + (i % 2) * 340, 'triangle', 0.032, 0.24, out, t + delay, 820);
          this.noise(0.025, 0.2, 3400, 'bandpass', out, t + delay);
        }
        this.tone(145, 'sawtooth', 0.26, 0.42, out, t + 0.17, 38);
        this.noise(0.2, 0.3, 620, 'lowpass', out, t + 0.17);
        break;
      case 'skillChain':
        // Metallic clinking chain rattle & lock snap for Penjudi's Jerat Hutang
        for (const [i, delay] of [0, 0.06, 0.12, 0.19].entries()) {
          this.tone(1620 + i * 190, 'square', 0.055, 0.14, out, t + delay, 1100);
          this.noise(0.045, 0.22, 4200, 'highpass', out, t + delay);
        }
        this.tone(190, 'triangle', 0.24, 0.32, out, t + 0.2, 74);
        break;
    }
  }

  private tone(
    freq: number,
    type: OscillatorType,
    duration: number,
    volume: number,
    dest: AudioNode,
    startTime: number,
    endFreq?: number,
  ): void {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), startTime + duration);
    }
    g.gain.setValueAtTime(0.001, startTime);
    g.gain.linearRampToValueAtTime(volume, startTime + Math.min(0.015, duration * 0.25));
    g.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
    osc.connect(g);
    g.connect(dest);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  private noise(
    duration: number,
    volume: number,
    filterFreq: number,
    filterType: BiquadFilterType,
    dest: AudioNode,
    startTime: number,
  ): void {
    if (!this.ctx || !this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(filterFreq, startTime);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(volume, startTime);
    g.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
    src.connect(filter);
    filter.connect(g);
    g.connect(dest);
    src.start(startTime);
    src.stop(startTime + duration + 0.02);
  }
}
