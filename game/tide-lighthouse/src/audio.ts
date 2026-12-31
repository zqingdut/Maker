import Phaser from 'phaser';
import { IslandId, LensType } from './types';

export type BgmKey = 'bgm_shoals' | 'bgm_reefs' | 'bgm_altar' | 'bgm_abyss';
export type AmbientKey = 'amb_shoals' | 'amb_reefs' | 'amb_altar' | 'amb_abyss';

export type SfxKey =
  | 'click_rotate'
  | 'lens_place'
  | 'lens_reflector'
  | 'lens_splitter'
  | 'lens_amplifier'
  | 'lens_frost'
  | 'lens_burst'
  | 'hit_enemy'
  | 'defeat_enemy'
  | 'frost_freeze'
  | 'burst_explode'
  | 'boss_spawn'
  | 'boss_weakpoint'
  | 'boss_defeat'
  | 'crystal_burst'
  | 'tide_surge'
  | 'upgrade_pick'
  | 'lighthouse_hit'
  | 'skill_overdrive'
  | 'skill_pulse'
  | 'skill_shield'
  | 'skill_denied'
  | 'wave_start'
  | 'island_clear';

interface IslandAudioProfile {
  bgmKey: BgmKey;
  ambKey: AmbientKey;
  bgmVolume: number;
  bossBgmVolume: number;
  ambVolume: number;
}

const ISLAND_AUDIO_PROFILES: Record<IslandId, IslandAudioProfile> = {
  shoals: {
    bgmKey: 'bgm_shoals',
    ambKey: 'amb_shoals',
    bgmVolume: 0.34,
    bossBgmVolume: 0.42,
    ambVolume: 0.24,
  },
  reefs: {
    bgmKey: 'bgm_reefs',
    ambKey: 'amb_reefs',
    bgmVolume: 0.35,
    bossBgmVolume: 0.43,
    ambVolume: 0.25,
  },
  altar: {
    bgmKey: 'bgm_altar',
    ambKey: 'amb_altar',
    bgmVolume: 0.35,
    bossBgmVolume: 0.43,
    ambVolume: 0.23,
  },
  abyss: {
    bgmKey: 'bgm_abyss',
    ambKey: 'amb_abyss',
    bgmVolume: 0.36,
    bossBgmVolume: 0.45,
    ambVolume: 0.26,
  },
};

export class AudioManager {
  private scene: Phaser.Scene;
  private muted = false;
  private unlocked = false;
  private currentIsland: IslandId = 'shoals';
  private bossIntensity = false;
  private activeBgm?: Phaser.Sound.BaseSound;
  private activeBgmKey?: BgmKey;
  private activeAmb?: Phaser.Sound.BaseSound;
  private activeAmbKey?: AmbientKey;
  private lastSfxTime: Record<string, number> = {};
  private duckTimer?: Phaser.Time.TimerEvent;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }

  public unlockAndStartBgm(): void {
    const firstUnlock = !this.unlocked;
    this.unlocked = true;
    try {
      const ctx = (this.scene.sound as unknown as { context?: AudioContext }).context;
      if (ctx && ctx.state === 'suspended') {
        void ctx.resume();
      }
      if (firstUnlock || !this.activeBgm || !this.activeAmb) {
        this.applyIslandLayers(this.currentIsland, false);
      }
    } catch {
      // Ignore audio autoplay errors prior to gesture
    }
  }

  public setIsland(islandId: IslandId, isBossWave = false): void {
    const islandChanged = this.currentIsland !== islandId;
    this.currentIsland = islandId;
    this.bossIntensity = isBossWave;
    if (!this.unlocked) return;
    if (islandChanged || !this.activeBgm || !this.activeAmb) {
      this.applyIslandLayers(islandId, true);
    } else {
      this.refreshLoopVolumes(true);
    }
  }

  public setBossIntensity(active: boolean): void {
    if (this.bossIntensity === active) return;
    this.bossIntensity = active;
    if (!this.unlocked) return;
    this.refreshLoopVolumes(true);
  }

  private getTargetBgmVolume(): number {
    if (this.muted) return 0;
    const prof = ISLAND_AUDIO_PROFILES[this.currentIsland];
    return this.bossIntensity ? prof.bossBgmVolume : prof.bgmVolume;
  }

  private getTargetAmbVolume(): number {
    if (this.muted) return 0;
    return ISLAND_AUDIO_PROFILES[this.currentIsland].ambVolume;
  }

  private applyIslandLayers(islandId: IslandId, crossfade: boolean): void {
    const prof = ISLAND_AUDIO_PROFILES[islandId];
    const fadeMs = crossfade ? 550 : 280;

    // 1. Switch BGM
    if (this.activeBgmKey !== prof.bgmKey || !this.activeBgm) {
      const oldBgm = this.activeBgm;
      if (oldBgm) {
        this.fadeOutAndDestroy(oldBgm, fadeMs);
        this.activeBgm = undefined;
      }
      this.activeBgmKey = prof.bgmKey;
      if (this.scene.cache.audio.exists(prof.bgmKey)) {
        try {
          const targetVol = this.getTargetBgmVolume();
          const nextBgm = this.scene.sound.add(prof.bgmKey, {
            loop: true,
            volume: crossfade ? 0 : targetVol,
          });
          nextBgm.play();
          this.activeBgm = nextBgm;
          if (crossfade && !this.muted) {
            this.tweenSoundVolume(nextBgm, targetVol, fadeMs);
          }
        } catch {
          // Ignore playback error
        }
      }
    } else {
      this.refreshLoopVolumes(crossfade);
    }

    // 2. Switch Ambient Soundscape
    if (this.activeAmbKey !== prof.ambKey || !this.activeAmb) {
      const oldAmb = this.activeAmb;
      if (oldAmb) {
        this.fadeOutAndDestroy(oldAmb, fadeMs);
        this.activeAmb = undefined;
      }
      this.activeAmbKey = prof.ambKey;
      if (this.scene.cache.audio.exists(prof.ambKey)) {
        try {
          const targetVol = this.getTargetAmbVolume();
          const nextAmb = this.scene.sound.add(prof.ambKey, {
            loop: true,
            volume: crossfade ? 0 : targetVol,
          });
          nextAmb.play();
          this.activeAmb = nextAmb;
          if (crossfade && !this.muted) {
            this.tweenSoundVolume(nextAmb, targetVol, fadeMs);
          }
        } catch {
          // Ignore playback error
        }
      }
    }
  }

  private refreshLoopVolumes(smooth: boolean): void {
    const bgmVol = this.getTargetBgmVolume();
    const ambVol = this.getTargetAmbVolume();
    if (this.activeBgm) {
      if (smooth) {
        this.tweenSoundVolume(this.activeBgm, bgmVol, 350);
      } else {
        this.setSoundVolume(this.activeBgm, bgmVol);
      }
    }
    if (this.activeAmb) {
      if (smooth) {
        this.tweenSoundVolume(this.activeAmb, ambVol, 350);
      } else {
        this.setSoundVolume(this.activeAmb, ambVol);
      }
    }
  }

  public duckBriefly(durationMs = 460, factor = 0.52): void {
    if (this.muted || !this.unlocked || !this.activeBgm) return;
    const baseVol = this.getTargetBgmVolume();
    this.tweenSoundVolume(this.activeBgm, baseVol * factor, 70);
    if (this.duckTimer) {
      this.duckTimer.remove(false);
    }
    this.duckTimer = this.scene.time.delayedCall(durationMs, () => {
      if (this.activeBgm && !this.muted) {
        this.tweenSoundVolume(this.activeBgm, this.getTargetBgmVolume(), 320);
      }
    });
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    this.scene.sound.mute = this.muted;
    this.refreshLoopVolumes(false);
    return this.muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public getCurrentBgmKey(): BgmKey {
    return ISLAND_AUDIO_PROFILES[this.currentIsland].bgmKey;
  }

  public getCurrentAmbKey(): AmbientKey {
    return ISLAND_AUDIO_PROFILES[this.currentIsland].ambKey;
  }

  public playLensSfx(lensType: LensType, action: 'place' | 'rotate'): void {
    const keyMap: Record<LensType, SfxKey> = {
      reflector: 'lens_reflector',
      splitter: 'lens_splitter',
      amplifier: 'lens_amplifier',
      frost: 'lens_frost',
      burst: 'lens_burst',
    };
    const key = keyMap[lensType] ?? (action === 'place' ? 'lens_place' : 'click_rotate');
    const vol = action === 'place' ? 0.62 : 0.48;
    const detune = action === 'place' ? 90 : Math.round((Math.random() - 0.5) * 80);
    this.play(key, vol, 35, detune);
  }

  public play(key: SfxKey, volume = 0.6, minIntervalMs = 45, detune = 0): void {
    if (this.muted || !this.unlocked) return;
    const now = performance.now();
    const prev = this.lastSfxTime[key] ?? 0;
    if (now - prev < minIntervalMs) return;
    this.lastSfxTime[key] = now;
    try {
      if (this.scene.cache.audio.exists(key)) {
        this.scene.sound.play(key, { volume, detune });
      }
    } catch {
      // Safe fallback
    }
  }

  public stopAll(): void {
    if (this.duckTimer) {
      this.duckTimer.remove(false);
      this.duckTimer = undefined;
    }
    if (this.activeBgm) {
      try {
        this.activeBgm.stop();
        this.activeBgm.destroy();
      } catch {
        // ignore
      }
      this.activeBgm = undefined;
      this.activeBgmKey = undefined;
    }
    if (this.activeAmb) {
      try {
        this.activeAmb.stop();
        this.activeAmb.destroy();
      } catch {
        // ignore
      }
      this.activeAmb = undefined;
      this.activeAmbKey = undefined;
    }
  }

  private setSoundVolume(sound: Phaser.Sound.BaseSound, volume: number): void {
    if ('setVolume' in sound && typeof (sound as Phaser.Sound.WebAudioSound).setVolume === 'function') {
      (sound as Phaser.Sound.WebAudioSound).setVolume(volume);
    }
  }

  private tweenSoundVolume(sound: Phaser.Sound.BaseSound, targetVolume: number, duration: number): void {
    try {
      this.scene.tweens.killTweensOf(sound);
      this.scene.tweens.add({
        targets: sound,
        volume: targetVolume,
        duration,
        ease: 'Sine.easeInOut',
      });
    } catch {
      this.setSoundVolume(sound, targetVolume);
    }
  }

  private fadeOutAndDestroy(sound: Phaser.Sound.BaseSound, duration: number): void {
    try {
      this.scene.tweens.killTweensOf(sound);
      this.scene.tweens.add({
        targets: sound,
        volume: 0,
        duration,
        ease: 'Sine.easeOut',
        onComplete: () => {
          try {
            sound.stop();
            sound.destroy();
          } catch {
            // ignore
          }
        },
      });
    } catch {
      try {
        sound.stop();
        sound.destroy();
      } catch {
        // ignore
      }
    }
  }
}
