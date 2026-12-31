import { SkinId } from './types';

// Major scale frequencies starting at C5 (Do, Re, Mi, Fa, Sol, La, Ti, Do6, Re6, Mi6)
const MAJOR_SCALE_HZ = [523.25, 587.33, 659.25, 698.46, 783.99, 880.0, 987.77, 1046.5, 1174.66, 1318.51];

type SfxKey = 'tap' | 'slide' | 'bonk' | 'powerup' | 'win';

export class SoundManager {
  private ctx: AudioContext | null = null;
  private bgmAudio: HTMLAudioElement | null = null;
  private buffers: Map<SfxKey, AudioBuffer> = new Map();
  private buffersLoading = false;
  private bgmEnabled = true;
  private sfxEnabled = true;
  private unlocked = false;

  public setSettings(bgmEnabled: boolean, sfxEnabled: boolean): void {
    this.bgmEnabled = bgmEnabled;
    this.sfxEnabled = sfxEnabled;
    if (this.bgmAudio) {
      if (bgmEnabled && this.unlocked) {
        this.bgmAudio.play().catch(() => {});
      } else {
        this.bgmAudio.pause();
      }
    }
  }

  public unlock(): void {
    if (!this.ctx) {
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      } catch {
        this.ctx = null;
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    if (!this.buffersLoading && this.ctx) {
      this.buffersLoading = true;
      this.preloadWavs();
    }

    if (!this.bgmAudio) {
      try {
        const audio = new Audio('assets/audio/bgm.mp3');
        audio.loop = true;
        audio.volume = 0.28;
        this.bgmAudio = audio;
      } catch {
        this.bgmAudio = null;
      }
    }

    this.unlocked = true;
    if (this.bgmEnabled && this.bgmAudio) {
      this.bgmAudio.play().catch(() => {});
    }
  }

  private preloadWavs(): void {
    const keys: SfxKey[] = ['tap', 'slide', 'bonk', 'powerup', 'win'];
    keys.forEach((key) => {
      fetch(`assets/audio/${key}.wav`)
        .then((r) => (r.ok ? r.arrayBuffer() : null))
        .then((buf) => (buf && this.ctx ? this.ctx.decodeAudioData(buf) : null))
        .then((decoded) => {
          if (decoded) this.buffers.set(key, decoded);
        })
        .catch(() => {});
    });
  }

  private playBuffer(key: SfxKey, volume = 0.55): boolean {
    if (!this.sfxEnabled || !this.ctx) return false;
    const buf = this.buffers.get(key);
    if (!buf) return false;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const gain = this.ctx.createGain();
    gain.gain.value = volume;
    src.connect(gain);
    gain.connect(this.ctx.destination);
    src.start();
    return true;
  }

  private playTone(
    freq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainPeak = 0.16,
    delay = 0
  ): void {
    if (!this.sfxEnabled || !this.ctx) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playClick(): void {
    if (!this.playBuffer('tap', 0.45)) {
      this.playTone(620, 820, 0.06, 'triangle', 0.11);
    }
  }

  public playSlide(combo: number, skin: SkinId): void {
    this.playBuffer('slide', 0.38);
    const idx = Math.min(MAJOR_SCALE_HZ.length - 1, Math.max(0, combo - 1));
    const note = MAJOR_SCALE_HZ[idx];
    // Rising major-scale chime + sparkle overtone
    this.playTone(note, note * 1.02, 0.22, 'sine', 0.18);
    this.playTone(note * 1.5, note * 2, 0.16, 'triangle', 0.09, 0.04);

    if (skin === 'luckycat') {
      this.playTone(1320, 1580, 0.14, 'sine', 0.08, 0.03);
    } else if (skin === 'neon') {
      this.playTone(440, 1280, 0.13, 'sawtooth', 0.05, 0.02);
    } else if (skin === 'dragon') {
      this.playTone(note * 2, note * 2.5, 0.2, 'triangle', 0.08, 0.05);
    }
  }

  public playBonk(): void {
    if (!this.playBuffer('bonk', 0.58)) {
      this.playTone(210, 95, 0.16, 'sawtooth', 0.14);
      this.playTone(150, 75, 0.18, 'triangle', 0.16, 0.04);
    }
  }

  public playIceCrack(): void {
    this.playTone(1450, 720, 0.12, 'triangle', 0.12);
    this.playTone(1980, 1100, 0.08, 'sine', 0.08, 0.03);
  }

  public playUnlock(): void {
    this.playTone(659.25, 659.25, 0.1, 'triangle', 0.14);
    this.playTone(987.77, 1318.51, 0.18, 'sine', 0.15, 0.08);
  }

  public playUnwrap(): void {
    this.playBuffer('tap', 0.4);
    this.playTone(523.25, 783.99, 0.12, 'triangle', 0.14);
    this.playTone(1046.5, 1318.51, 0.15, 'sine', 0.12, 0.06);
  }

  public playAlarmRing(): void {
    for (let i = 0; i < 4; i++) {
      this.playTone(880, 960, 0.06, 'square', 0.08, i * 0.07);
    }
  }

  public playPowerUp(): void {
    if (!this.playBuffer('powerup', 0.55)) {
      this.playTone(523.25, 659.25, 0.1, 'sine', 0.14, 0);
      this.playTone(659.25, 783.99, 0.1, 'sine', 0.14, 0.07);
      this.playTone(783.99, 1046.5, 0.18, 'triangle', 0.15, 0.14);
    }
  }

  public playWin(): void {
    if (!this.playBuffer('win', 0.6)) {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((f, i) => {
        this.playTone(f, f, 0.22, 'triangle', 0.15, i * 0.09);
      });
    }
  }

  public playFail(): void {
    this.playTone(392, 349.23, 0.18, 'triangle', 0.14, 0);
    this.playTone(329.63, 246.94, 0.32, 'triangle', 0.15, 0.16);
  }
}
