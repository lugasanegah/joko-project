import type { NpcId } from '../story/types';

export type BgmTrack = 'desa_senja' | 'pasar_bisnis' | 'intrik_politik' | 'epik_istana' | 'tragedi';

const VOICE_PITCH: Record<NpcId | 'joko' | 'narrator', { freq: number; wave: OscillatorType }> = {
  joko: { freq: 310, wave: 'triangle' },
  laras: { freq: 470, wave: 'sine' },
  darmo: { freq: 255, wave: 'triangle' },
  hendra: { freq: 165, wave: 'sawtooth' },
  sari: { freq: 420, wave: 'triangle' },
  retno: { freq: 235, wave: 'sine' },
  ratih: { freq: 340, wave: 'triangle' },
  karto: { freq: 380, wave: 'sine' },
  jago: { freq: 145, wave: 'square' },
  slamet: { freq: 210, wave: 'sawtooth' },
  darmi: { freq: 510, wave: 'triangle' },
  dika: { freq: 560, wave: 'sine' },
  raka: { freq: 340, wave: 'square' },
  netizen: { freq: 620, wave: 'square' },
  trump: { freq: 185, wave: 'sawtooth' },
  xi: { freq: 195, wave: 'triangle' },
  putin: { freq: 140, wave: 'sawtooth' },
  narrator: { freq: 290, wave: 'sine' },
};

// Pentatonic Pelog/Slendro-inspired frequencies + dramatic progressions (100% copyright-free!)
const BGM_PATTERNS: Record<BgmTrack, { tempoMs: number; notes: number[]; bass: number[]; wave: OscillatorType }> = {
  desa_senja: {
    tempoMs: 420,
    // Warm Javanese pentatonic sunset lo-fi melody
    notes: [293.66, 329.63, 392.0, 440.0, 523.25, 440.0, 392.0, 329.63],
    bass: [146.83, 146.83, 196.0, 196.0, 130.81, 130.81, 146.83, 110.0],
    wave: 'triangle',
  },
  pasar_bisnis: {
    tempoMs: 310,
    notes: [329.63, 392.0, 493.88, 392.0, 440.0, 523.25, 493.88, 392.0],
    bass: [164.81, 164.81, 196.0, 196.0, 220.0, 220.0, 196.0, 146.83],
    wave: 'triangle',
  },
  intrik_politik: {
    tempoMs: 360,
    notes: [220.0, 261.63, 246.94, 220.0, 196.0, 220.0, 293.66, 261.63],
    bass: [110.0, 110.0, 98.0, 98.0, 87.31, 87.31, 98.0, 110.0],
    wave: 'sine',
  },
  epik_istana: {
    tempoMs: 340,
    notes: [293.66, 369.99, 440.0, 587.33, 523.25, 440.0, 493.88, 587.33],
    bass: [146.83, 146.83, 110.0, 110.0, 130.81, 130.81, 146.83, 146.83],
    wave: 'triangle',
  },
  tragedi: {
    tempoMs: 520,
    notes: [220.0, 207.65, 196.0, 174.61, 164.81, 174.61, 196.0, 164.81],
    bass: [110.0, 110.0, 98.0, 98.0, 82.41, 82.41, 87.31, 82.41],
    wave: 'sine',
  },
};

export class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private bgmEnabled = true;
  private currentTrack: BgmTrack = 'desa_senja';
  private bgmTimer: number | null = null;
  private stepIdx = 0;

  public unlock(): void {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    if (this.bgmEnabled && this.bgmTimer === null) {
      this.startBgmLoop();
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setBgmEnabled(enabled: boolean): void {
    this.bgmEnabled = enabled;
    if (!enabled) {
      this.stopBgmLoop();
    } else if (this.ctx) {
      this.startBgmLoop();
    }
  }

  public setTrack(track: BgmTrack): void {
    if (this.currentTrack === track && this.bgmTimer !== null) return;
    this.currentTrack = track;
    this.stepIdx = 0;
    if (this.bgmEnabled && this.ctx) {
      this.stopBgmLoop();
      this.startBgmLoop();
    }
  }

  private stopBgmLoop(): void {
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  private startBgmLoop(): void {
    this.stopBgmLoop();
    const pattern = BGM_PATTERNS[this.currentTrack];
    this.bgmTimer = window.setInterval(() => {
      if (this.muted || !this.bgmEnabled || !this.ctx || this.ctx.state !== 'running') return;
      const idx = this.stepIdx % pattern.notes.length;
      this.stepIdx++;
      const note = pattern.notes[idx];
      const bass = pattern.bass[idx];
      this.playTone(note, pattern.wave, 0.045, pattern.tempoMs / 1000 * 0.85, 0.02);
      if (idx % 2 === 0) {
        this.playTone(bass, 'sine', 0.055, pattern.tempoMs / 1000 * 1.6, 0.03);
      }
    }, pattern.tempoMs);
  }

  private playTone(
    freq: number,
    type: OscillatorType,
    volume: number,
    durationSec: number,
    attackSec = 0.01,
    freqEnd?: number,
  ): void {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (freqEnd !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + durationSec);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + attackSec);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  public playVoiceBlip(speaker: NpcId | 'joko' | 'narrator'): void {
    const profile = VOICE_PITCH[speaker] ?? VOICE_PITCH.narrator;
    const jitter = (Math.random() - 0.5) * 28;
    this.playTone(profile.freq + jitter, profile.wave, 0.045, 0.045, 0.004);
  }

  public playVoteTick(side: 'left' | 'right'): void {
    this.playTone(side === 'left' ? 520 : 620, 'triangle', 0.08, 0.08, 0.005, side === 'left' ? 580 : 700);
  }

  public playTimerUrgent(): void {
    this.playTone(880, 'square', 0.05, 0.06, 0.003);
  }

  public playCardSwipe(): void {
    this.playTone(260, 'triangle', 0.09, 0.14, 0.01, 480);
  }

  public playStatDelta(positive: boolean): void {
    if (positive) {
      this.playTone(440, 'triangle', 0.08, 0.12, 0.005, 660);
    } else {
      this.playTone(300, 'sawtooth', 0.06, 0.16, 0.005, 170);
    }
  }

  public playGift(coins: number): void {
    if (coins >= 1000) {
      // Epic Galaxy fanfare chord!
      [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
        window.setTimeout(() => this.playTone(f, 'triangle', 0.14, 0.55, 0.015), idx * 75);
      });
    } else if (coins >= 20) {
      [440, 554.37, 659.25].forEach((f, idx) => {
        window.setTimeout(() => this.playTone(f, 'triangle', 0.11, 0.3, 0.01), idx * 60);
      });
    } else {
      this.playTone(587.33, 'sine', 0.09, 0.16, 0.008, 880);
    }
  }

  public playPlotTwistDung(): void {
    // Dramatic Indonesian cinema "DUNG!!" impact
    this.playTone(95, 'sawtooth', 0.18, 0.9, 0.008, 42);
    this.playTone(142, 'triangle', 0.14, 0.75, 0.01, 65);
  }

  public playNpcNotice(): void {
    this.playTone(392, 'sine', 0.06, 0.15, 0.01, 523.25);
  }

  public playEndingFanfare(isGood: boolean): void {
    const chord = isGood ? [293.66, 369.99, 440, 587.33] : [220, 207.65, 174.61, 146.83];
    chord.forEach((f, idx) => {
      window.setTimeout(() => this.playTone(f, 'triangle', 0.12, 0.7, 0.02), idx * 140);
    });
  }
}
