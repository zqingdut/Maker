import { GemColor, SpecialType } from '../types';

const SFX_FILES: Record<string, string> = {
  click: 'assets/audio/sfx_ui_click.wav',
  swap: 'assets/audio/sfx_swap.wav',
  invalid: 'assets/audio/sfx_invalid.wav',
  match1: 'assets/audio/sfx_match_1.wav',
  match2: 'assets/audio/sfx_match_2.wav',
  match3: 'assets/audio/sfx_match_3.wav',
  match4: 'assets/audio/sfx_match_4.wav',
  match5: 'assets/audio/sfx_match_5.wav',
  match6: 'assets/audio/sfx_match_6.wav',
  special_line: 'assets/audio/sfx_special_line.wav',
  special_bomb: 'assets/audio/sfx_special_bomb.wav',
  special_core: 'assets/audio/sfx_special_core.wav',
  bow: 'assets/audio/sfx_bow_shoot.wav',
  hit_fire: 'assets/audio/sfx_hit_fire.wav',
  hit_pierce: 'assets/audio/sfx_hit_pierce.wav',
  hit_frost: 'assets/audio/sfx_hit_frost.wav',
  hit_lightning: 'assets/audio/sfx_hit_lightning.wav',
  ultimate: 'assets/audio/sfx_ultimate.wav',
  enemy_atk: 'assets/audio/sfx_enemy_attack.wav',
  victory: 'assets/audio/sfx_victory.wav',
  defeat: 'assets/audio/sfx_defeat.wav',
  coin: 'assets/audio/sfx_coin.wav',
  troop_upgrade: 'assets/audio/sfx_troop_upgrade.wav',
  crossbow: 'assets/audio/sfx_crossbow.wav',
  spear: 'assets/audio/sfx_spear.wav',
};

export class AudioSystem {
  private ctx: AudioContext | null = null;
  private buffers = new Map<string, AudioBuffer>();
  private bgmBuffer: AudioBuffer | null = null;
  private bgmSource: AudioBufferSourceNode | null = null;
  private bgmGain: GainNode | null = null;
  private muted = false;
  private unlocked = false;
  private loadingStarted = false;

  constructor(initialMuted = false) {
    this.muted = initialMuted;
  }

  public unlock(): void {
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      this.unlocked = true;
      if (!this.loadingStarted) {
        this.loadingStarted = true;
        void this.preloadAll();
      } else if (!this.muted && this.bgmBuffer && !this.bgmSource) {
        this.startBgmLoop();
      }
    } catch {
      // Ignore audio unlock failures in restricted environments
    }
  }

  private async preloadAll(): Promise<void> {
    if (!this.ctx) return;

    try {
      const bgmRes = await fetch('assets/audio/bgm_yunling.mp3');
      if (bgmRes.ok && this.ctx) {
        const arr = await bgmRes.arrayBuffer();
        this.bgmBuffer = await this.ctx.decodeAudioData(arr);
        if (!this.muted && this.unlocked) {
          this.startBgmLoop();
        }
      }
    } catch {
      // ignore
    }

    await Promise.all(
      Object.entries(SFX_FILES).map(async ([key, url]) => {
        try {
          const res = await fetch(url);
          if (!res.ok) return;
          const arr = await res.arrayBuffer();
          if (!this.ctx) return;
          const buf = await this.ctx.decodeAudioData(arr);
          this.buffers.set(key, buf);
        } catch {
          // ignore
        }
      })
    );
  }

  private startBgmLoop(): void {
    if (!this.ctx || !this.bgmBuffer || this.bgmSource) return;
    try {
      const src = this.ctx.createBufferSource();
      src.buffer = this.bgmBuffer;
      src.loop = true;
      const gain = this.ctx.createGain();
      gain.gain.value = this.muted ? 0 : 0.26;
      src.connect(gain);
      gain.connect(this.ctx.destination);
      src.start();
      this.bgmSource = src;
      this.bgmGain = gain;
    } catch {
      // ignore
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(m: boolean): void {
    this.muted = m;
    if (this.bgmGain) {
      this.bgmGain.gain.value = m ? 0 : 0.26;
    } else if (!m && this.unlocked && this.bgmBuffer) {
      this.startBgmLoop();
    }
  }

  private playKey(key: string, vol = 0.6): void {
    if (this.muted || !this.unlocked || !this.ctx) return;
    const buf = this.buffers.get(key);
    if (!buf) return;
    try {
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const gain = this.ctx.createGain();
      gain.gain.value = vol;
      src.connect(gain);
      gain.connect(this.ctx.destination);
      src.start();
    } catch {
      // ignore
    }
  }

  public playClick(): void {
    this.playKey('click', 0.45);
  }

  public playSwap(): void {
    this.playKey('swap', 0.45);
  }

  public playInvalid(): void {
    this.playKey('invalid', 0.5);
  }

  public playMatch(combo: number): void {
    const idx = Math.min(6, Math.max(1, combo));
    this.playKey(`match${idx}`, 0.55);
  }

  public playSpecial(type: SpecialType): void {
    if (type === 'line_h' || type === 'line_v') this.playKey('special_line', 0.65);
    else if (type === 'bomb') this.playKey('special_bomb', 0.7);
    else if (type === 'core') this.playKey('special_core', 0.72);
  }

  public playBowShoot(): void {
    this.playKey('bow', 0.44);
  }

  public playCrossbow(): void {
    this.playKey('crossbow', 0.34);
  }

  public playSpear(): void {
    this.playKey('spear', 0.36);
  }

  public playCoin(): void {
    this.playKey('coin', 0.42);
  }

  public playTroopUpgrade(): void {
    this.playKey('troop_upgrade', 0.65);
  }

  public playElementHit(color: GemColor): void {
    if (color === 'fire') this.playKey('hit_fire', 0.55);
    else if (color === 'pierce') this.playKey('hit_pierce', 0.52);
    else if (color === 'frost') this.playKey('hit_frost', 0.55);
    else if (color === 'lightning') this.playKey('hit_lightning', 0.52);
    else this.playKey('match4', 0.45);
  }

  public playUltimate(): void {
    this.playKey('ultimate', 0.75);
  }

  public playEnemyAttack(): void {
    this.playKey('enemy_atk', 0.55);
  }

  public playVictory(): void {
    this.playKey('victory', 0.65);
  }

  public playDefeat(): void {
    this.playKey('defeat', 0.65);
  }
}
