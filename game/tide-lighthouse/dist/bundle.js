(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // ../tmp/pf-build-phaser-shim-evLzem/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-evLzem/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/TidelightScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var ISLAND_AUDIO_PROFILES = {
    shoals: {
      bgmKey: "bgm_shoals",
      ambKey: "amb_shoals",
      bgmVolume: 0.34,
      bossBgmVolume: 0.42,
      ambVolume: 0.24
    },
    reefs: {
      bgmKey: "bgm_reefs",
      ambKey: "amb_reefs",
      bgmVolume: 0.35,
      bossBgmVolume: 0.43,
      ambVolume: 0.25
    },
    altar: {
      bgmKey: "bgm_altar",
      ambKey: "amb_altar",
      bgmVolume: 0.35,
      bossBgmVolume: 0.43,
      ambVolume: 0.23
    },
    abyss: {
      bgmKey: "bgm_abyss",
      ambKey: "amb_abyss",
      bgmVolume: 0.36,
      bossBgmVolume: 0.45,
      ambVolume: 0.26
    }
  };
  var AudioManager = class {
    scene;
    muted = false;
    unlocked = false;
    currentIsland = "shoals";
    bossIntensity = false;
    activeBgm;
    activeBgmKey;
    activeAmb;
    activeAmbKey;
    lastSfxTime = {};
    duckTimer;
    constructor(scene) {
      this.scene = scene;
    }
    unlockAndStartBgm() {
      const firstUnlock = !this.unlocked;
      this.unlocked = true;
      try {
        const ctx = this.scene.sound.context;
        if (ctx && ctx.state === "suspended") {
          void ctx.resume();
        }
        if (firstUnlock || !this.activeBgm || !this.activeAmb) {
          this.applyIslandLayers(this.currentIsland, false);
        }
      } catch {
      }
    }
    setIsland(islandId, isBossWave = false) {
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
    setBossIntensity(active) {
      if (this.bossIntensity === active) return;
      this.bossIntensity = active;
      if (!this.unlocked) return;
      this.refreshLoopVolumes(true);
    }
    getTargetBgmVolume() {
      if (this.muted) return 0;
      const prof = ISLAND_AUDIO_PROFILES[this.currentIsland];
      return this.bossIntensity ? prof.bossBgmVolume : prof.bgmVolume;
    }
    getTargetAmbVolume() {
      if (this.muted) return 0;
      return ISLAND_AUDIO_PROFILES[this.currentIsland].ambVolume;
    }
    applyIslandLayers(islandId, crossfade) {
      const prof = ISLAND_AUDIO_PROFILES[islandId];
      const fadeMs = crossfade ? 550 : 280;
      if (this.activeBgmKey !== prof.bgmKey || !this.activeBgm) {
        const oldBgm = this.activeBgm;
        if (oldBgm) {
          this.fadeOutAndDestroy(oldBgm, fadeMs);
          this.activeBgm = void 0;
        }
        this.activeBgmKey = prof.bgmKey;
        if (this.scene.cache.audio.exists(prof.bgmKey)) {
          try {
            const targetVol = this.getTargetBgmVolume();
            const nextBgm = this.scene.sound.add(prof.bgmKey, {
              loop: true,
              volume: crossfade ? 0 : targetVol
            });
            nextBgm.play();
            this.activeBgm = nextBgm;
            if (crossfade && !this.muted) {
              this.tweenSoundVolume(nextBgm, targetVol, fadeMs);
            }
          } catch {
          }
        }
      } else {
        this.refreshLoopVolumes(crossfade);
      }
      if (this.activeAmbKey !== prof.ambKey || !this.activeAmb) {
        const oldAmb = this.activeAmb;
        if (oldAmb) {
          this.fadeOutAndDestroy(oldAmb, fadeMs);
          this.activeAmb = void 0;
        }
        this.activeAmbKey = prof.ambKey;
        if (this.scene.cache.audio.exists(prof.ambKey)) {
          try {
            const targetVol = this.getTargetAmbVolume();
            const nextAmb = this.scene.sound.add(prof.ambKey, {
              loop: true,
              volume: crossfade ? 0 : targetVol
            });
            nextAmb.play();
            this.activeAmb = nextAmb;
            if (crossfade && !this.muted) {
              this.tweenSoundVolume(nextAmb, targetVol, fadeMs);
            }
          } catch {
          }
        }
      }
    }
    refreshLoopVolumes(smooth) {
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
    duckBriefly(durationMs = 460, factor = 0.52) {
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
    toggleMute() {
      this.muted = !this.muted;
      this.scene.sound.mute = this.muted;
      this.refreshLoopVolumes(false);
      return this.muted;
    }
    isMuted() {
      return this.muted;
    }
    getCurrentBgmKey() {
      return ISLAND_AUDIO_PROFILES[this.currentIsland].bgmKey;
    }
    getCurrentAmbKey() {
      return ISLAND_AUDIO_PROFILES[this.currentIsland].ambKey;
    }
    playLensSfx(lensType, action) {
      const keyMap = {
        reflector: "lens_reflector",
        splitter: "lens_splitter",
        amplifier: "lens_amplifier",
        frost: "lens_frost",
        burst: "lens_burst"
      };
      const key = keyMap[lensType] ?? (action === "place" ? "lens_place" : "click_rotate");
      const vol = action === "place" ? 0.62 : 0.48;
      const detune = action === "place" ? 90 : Math.round((Math.random() - 0.5) * 80);
      this.play(key, vol, 35, detune);
    }
    play(key, volume = 0.6, minIntervalMs = 45, detune = 0) {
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
      }
    }
    stopAll() {
      if (this.duckTimer) {
        this.duckTimer.remove(false);
        this.duckTimer = void 0;
      }
      if (this.activeBgm) {
        try {
          this.activeBgm.stop();
          this.activeBgm.destroy();
        } catch {
        }
        this.activeBgm = void 0;
        this.activeBgmKey = void 0;
      }
      if (this.activeAmb) {
        try {
          this.activeAmb.stop();
          this.activeAmb.destroy();
        } catch {
        }
        this.activeAmb = void 0;
        this.activeAmbKey = void 0;
      }
    }
    setSoundVolume(sound, volume) {
      if ("setVolume" in sound && typeof sound.setVolume === "function") {
        sound.setVolume(volume);
      }
    }
    tweenSoundVolume(sound, targetVolume, duration) {
      try {
        this.scene.tweens.killTweensOf(sound);
        this.scene.tweens.add({
          targets: sound,
          volume: targetVolume,
          duration,
          ease: "Sine.easeInOut"
        });
      } catch {
        this.setSoundVolume(sound, targetVolume);
      }
    }
    fadeOutAndDestroy(sound, duration) {
      try {
        this.scene.tweens.killTweensOf(sound);
        this.scene.tweens.add({
          targets: sound,
          volume: 0,
          duration,
          ease: "Sine.easeOut",
          onComplete: () => {
            try {
              sound.stop();
              sound.destroy();
            } catch {
            }
          }
        });
      } catch {
        try {
          sound.stop();
          sound.destroy();
        } catch {
        }
      }
    }
  };

  // src/islands.ts
  var LENS_META = {
    reflector: {
      name: "\u53CD\u5C04\u955C",
      frame: 0,
      color: 16765545,
      hex: "#ffd269",
      shortDesc: "\u6539\u53D8\u5149\u675F\u65B9\u5411",
      iconImg: "assets/icons/lens_reflector.png"
    },
    splitter: {
      name: "\u5206\u5149\u955C",
      frame: 1,
      color: 16771230,
      hex: "#ffe89e",
      shortDesc: "\u4E00\u5206\u4E3A\u4E09\u6247\u5F62",
      iconImg: "assets/icons/lens_splitter.png"
    },
    amplifier: {
      name: "\u589E\u5E45\u955C",
      frame: 2,
      color: 16754491,
      hex: "#ffa73b",
      shortDesc: "\u5149\u675F\u5A01\u529B\u5927\u5E45\u63D0\u5347",
      iconImg: "assets/icons/lens_amplifier.png"
    },
    frost: {
      name: "\u5BD2\u51B0\u955C",
      frame: 3,
      color: 7268351,
      hex: "#6ee7ff",
      shortDesc: "\u51CF\u901F\u5E76\u51B0\u51BB\u5F71\u517D",
      iconImg: "assets/icons/lens_frost.png"
    },
    burst: {
      name: "\u7206\u88C2\u955C",
      frame: 4,
      color: 16739924,
      hex: "#ff6e54",
      shortDesc: "\u547D\u4E2D\u5F15\u53D1\u8303\u56F4\u7206\u70B8",
      iconImg: "assets/icons/lens_burst.png"
    }
  };
  var ISLANDS = [
    {
      id: "shoals",
      index: 0,
      name: "\u6C89\u7720\u6D45\u6EE9",
      englishName: "SLUMBERING SHOALS",
      subtitle: "\u7B2C\u4E00\u5C9B \xB7 \u6D77\u5CB8\u6696\u9633",
      desc: "\u9002\u5408\u719F\u6089\u6298\u5C04\u5149\u8DEF\u7684\u5B89\u5168\u6D45\u6EE9\uFF0C\u5B66\u4E60\u65CB\u8F6C\u955C\u7247\u3001\u5171\u9E23\u6676\u7891\u4E0E\u51FB\u9000\u521D\u73B0\u7684\u6D45\u6EE9\u5F71\u517D\u3002",
      difficultyStars: 1,
      bgKey: "bg_shoals",
      bgThumb: "assets/backgrounds/island_sea_bg.png",
      bossIcon: "assets/sprites/tide_crab.png",
      bossDisplayName: "\u6D45\u6EE9\u5DE8\u87AF\u738B",
      lighthousePos: { col: 0, row: 3 },
      initialLighthouseDir: 0,
      enemyPath: [
        { col: 6, row: 1 },
        { col: 5, row: 1 },
        { col: 4, row: 1 },
        { col: 4, row: 2 },
        { col: 4, row: 3 },
        { col: 4, row: 4 },
        { col: 4, row: 5 },
        { col: 3, row: 5 },
        { col: 2, row: 5 },
        { col: 2, row: 4 },
        { col: 2, row: 3 },
        { col: 1, row: 3 },
        { col: 0, row: 3 }
      ],
      starterLenses: [{ type: "reflector", col: 3, row: 3, dir: 6 }],
      starterTray: [],
      tideCandidates: [
        { col: 5, row: 2 },
        { col: 5, row: 3 },
        { col: 5, row: 4 },
        { col: 4, row: 2 },
        { col: 4, row: 4 },
        { col: 3, row: 2 },
        { col: 3, row: 4 },
        { col: 2, row: 4 },
        { col: 1, row: 2 },
        { col: 1, row: 4 }
      ],
      palette: {
        frameMat: 858672,
        frameAccent: 15776860,
        recessFill: 462880,
        pathBase: 3024955,
        pathFace: 4932440,
        pathBorder: 9536171,
        tileShadow: 1187894,
        tileFace: 2373973,
        tileBorder: 6454952,
        tileHighlight: 14675196,
        lhFace: 2966376,
        lhRim: 16766318,
        chevronColor: 15912060,
        tideFog: 1445174,
        tideRing: 8080895
      },
      waves: [
        {
          wave: 1,
          title: "\u7B2C\u4E00\u6CE2 \xB7 \u6D77\u5CB8\u70ED\u8EAB",
          subtitle: "\u70B9\u51FB\u3010\u53CD\u5C04\u955C\u3011\u65CB\u8F6C 45\xB0\uFF0C\u5C06\u5149\u675F\u5F15\u5BFC\u81F3\u53F3\u4E0B\u65B9\u3010\u5524\u9192\u6676\u7891\u3011",
          isWarmup: true,
          crystals: [{ col: 5, row: 5 }],
          spawns: []
        },
        {
          wave: 2,
          title: "\u7B2C\u4E8C\u6CE2 \xB7 \u6D45\u6EE9\u5F71\u88AD",
          subtitle: "\u566C\u5149\u517D\u6CBF\u7901\u77F3\u6B65\u9053\u903C\u8FD1\uFF0C\u62D6\u62FD\u6216\u65CB\u8F6C\u955C\u7247\u62E6\u622A\u5149\u8DEF\uFF01",
          crystals: [{ col: 3, row: 1 }],
          spawns: [
            { kind: "shadow_beast", delay: 0.6, hp: 56, speed: 0.55, reward: 40 },
            { kind: "shadow_beast", delay: 2.3, hp: 58, speed: 0.57, reward: 40 },
            { kind: "shadow_beast", delay: 4.1, hp: 64, speed: 0.58, reward: 45 },
            { kind: "tide_crab", delay: 6.2, hp: 118, speed: 0.38, reward: 70 },
            { kind: "shadow_beast", delay: 8.2, hp: 66, speed: 0.6, reward: 45 }
          ]
        },
        {
          wave: 3,
          title: "\u7B2C\u4E09\u6CE2 \xB7 \u6F6E\u6C50\u6D8C\u52A8",
          subtitle: "\u9ED1\u6697\u6F6E\u6C50\u79FB\u52A8\u5F71\u96FE\uFF0C\u654C\u7FA4\u5BC6\u96C6\u6D8C\u6765\uFF0C\u5584\u7528\u3010\u6298\u5C04\u8109\u51B2\u3011\u9A71\u6563\u5F71\u96FE\uFF01",
          hasTideEvent: true,
          tideIntervalSec: 11,
          crystals: [
            { col: 5, row: 3 },
            { col: 1, row: 5 }
          ],
          spawns: [
            { kind: "shadow_beast", delay: 0.4, hp: 70, speed: 0.6, reward: 40 },
            { kind: "shadow_beast", delay: 1.5, hp: 72, speed: 0.62, reward: 40 },
            { kind: "tide_crab", delay: 2.6, hp: 132, speed: 0.4, reward: 70 },
            { kind: "shadow_beast", delay: 3.7, hp: 74, speed: 0.63, reward: 45 },
            { kind: "shadow_beast", delay: 4.7, hp: 76, speed: 0.64, reward: 45 },
            { kind: "shadow_beast", delay: 5.7, hp: 78, speed: 0.65, reward: 45 },
            { kind: "tide_crab", delay: 6.9, hp: 142, speed: 0.42, reward: 75 },
            { kind: "shadow_beast", delay: 7.9, hp: 80, speed: 0.66, reward: 45 },
            { kind: "shadow_beast", delay: 8.9, hp: 82, speed: 0.66, reward: 45 },
            { kind: "tide_crab", delay: 10.1, hp: 148, speed: 0.42, reward: 80 },
            { kind: "shadow_beast", delay: 11.2, hp: 84, speed: 0.67, reward: 50 }
          ]
        },
        {
          wave: 4,
          title: "\u7B2C\u56DB\u6CE2 \xB7 \u6D45\u6EE9\u5DE8\u87AF\u738B",
          subtitle: "\u91CD\u7532\u7CBE\u82F1\u3010\u6D45\u6EE9\u5DE8\u87AF\u738B\u3011\u7387\u9886\u5F71\u517D\u6F6E\u73B0\u8EAB\uFF01\u96C6\u706B\u5F31\u70B9\u6838\u5FC3\u51FB\u7834\u62A4\u7532\uFF01",
          isBoss: true,
          bossKind: "tide_crab_king",
          bossName: "\u6D45\u6EE9\u5DE8\u87AF\u738B",
          bossHp: 780,
          hasTideEvent: true,
          tideIntervalSec: 11.5,
          crystals: [
            { col: 3, row: 1 },
            { col: 5, row: 5 }
          ],
          spawns: [
            { kind: "shadow_beast", delay: 1.2, hp: 76, speed: 0.62, reward: 45 },
            { kind: "shadow_beast", delay: 2.3, hp: 78, speed: 0.64, reward: 45 },
            { kind: "tide_crab", delay: 3.6, hp: 140, speed: 0.4, reward: 70 },
            { kind: "shadow_beast", delay: 5, hp: 80, speed: 0.64, reward: 45 },
            { kind: "shadow_beast", delay: 6.2, hp: 82, speed: 0.65, reward: 45 },
            { kind: "tide_crab", delay: 7.6, hp: 148, speed: 0.42, reward: 75 },
            { kind: "shadow_beast", delay: 9, hp: 84, speed: 0.66, reward: 50 },
            { kind: "shadow_beast", delay: 10.2, hp: 86, speed: 0.66, reward: 50 }
          ]
        }
      ]
    },
    {
      id: "reefs",
      index: 1,
      name: "\u5E7D\u5F71\u7901\u7FA4",
      englishName: "SHADOW REEFS",
      subtitle: "\u7B2C\u4E8C\u5C9B \xB7 \u8FF7\u96FE\u7901\u6E7E",
      desc: "\u6697\u84DD\u73CA\u745A\u7901\u7FA4\u73AF\u7ED5\u53CC\u6298\u6D77\u9053\uFF0C\u6F6E\u6C50\u7F29\u5708\u4ECE\u8FB9\u7F18\u903C\u8FD1\uFF0C\u9547\u5B88\u7901\u6E7E\u7684\u662F\u3010\u5E7D\u5F71\u7901\u9B54\u3011\u3002",
      difficultyStars: 2,
      bgKey: "bg_reefs",
      bgThumb: "assets/backgrounds/island_reef_bg.png",
      bossIcon: "assets/sprites/reef_fiend.png",
      bossDisplayName: "\u5E7D\u5F71\u7901\u9B54",
      lighthousePos: { col: 0, row: 3 },
      initialLighthouseDir: 0,
      enemyPath: [
        { col: 6, row: 0 },
        { col: 5, row: 0 },
        { col: 4, row: 0 },
        { col: 4, row: 1 },
        { col: 4, row: 2 },
        { col: 5, row: 2 },
        { col: 5, row: 3 },
        { col: 5, row: 4 },
        { col: 3, row: 4 },
        { col: 3, row: 5 },
        { col: 2, row: 5 },
        { col: 2, row: 4 },
        { col: 2, row: 3 },
        { col: 1, row: 3 },
        { col: 0, row: 3 }
      ],
      starterLenses: [
        { type: "reflector", col: 3, row: 3, dir: 6 },
        { type: "reflector", col: 3, row: 1, dir: 0 }
      ],
      starterTray: ["splitter"],
      tideCandidates: [
        { col: 6, row: 2 },
        { col: 6, row: 3 },
        { col: 5, row: 1 },
        { col: 4, row: 3 },
        { col: 4, row: 5 },
        { col: 3, row: 2 },
        { col: 2, row: 1 },
        { col: 1, row: 2 },
        { col: 1, row: 4 },
        { col: 1, row: 5 }
      ],
      palette: {
        frameMat: 661545,
        frameAccent: 6284266,
        recessFill: 397341,
        pathBase: 1780540,
        pathFace: 3032412,
        pathBorder: 6469577,
        tileShadow: 859437,
        tileFace: 1717577,
        tileBorder: 4953e3,
        tileHighlight: 12515071,
        lhFace: 2114140,
        lhRim: 7793407,
        chevronColor: 8843519,
        tideFog: 1248056,
        tideRing: 6258175
      },
      waves: [
        {
          wave: 1,
          title: "\u7B2C\u4E00\u6CE2 \xB7 \u7901\u6E7E\u521D\u63A2",
          subtitle: "\u5C06\u5206\u5149\u955C\u62D6\u81F3\u4E2D\u592E\u7901\u77F3\uFF0C\u540C\u65F6\u5C01\u9501\u4E0A\u4E0B\u6298\u8FD4\u6C34\u9053\uFF01",
          crystals: [{ col: 6, row: 4 }],
          spawns: [
            { kind: "shadow_beast", delay: 1, hp: 75, speed: 0.6, reward: 45 },
            { kind: "shadow_beast", delay: 2.8, hp: 78, speed: 0.62, reward: 45 },
            { kind: "tide_crab", delay: 5, hp: 145, speed: 0.4, reward: 75 },
            { kind: "shadow_beast", delay: 7.2, hp: 82, speed: 0.64, reward: 50 }
          ]
        },
        {
          wave: 2,
          title: "\u7B2C\u4E8C\u6CE2 \xB7 \u6697\u6F6E\u56F4\u6D8C",
          subtitle: "\u6697\u5F71\u6F6E\u96FE\u5468\u671F\u8F6C\u79FB\uFF0C\u89E6\u53D1\u53CC\u6676\u7891\u5F15\u53D1\u5927\u8303\u56F4\u8F89\u5149\u9707\u8361\uFF01",
          hasTideEvent: true,
          tideIntervalSec: 9.5,
          crystals: [
            { col: 2, row: 1 },
            { col: 5, row: 5 }
          ],
          spawns: [
            { kind: "tide_crab", delay: 0.6, hp: 155, speed: 0.42, reward: 80 },
            { kind: "shadow_beast", delay: 2, hp: 88, speed: 0.66, reward: 50 },
            { kind: "shadow_beast", delay: 3.4, hp: 88, speed: 0.68, reward: 50 },
            { kind: "tide_crab", delay: 5.4, hp: 165, speed: 0.43, reward: 85 },
            { kind: "shadow_beast", delay: 7.2, hp: 94, speed: 0.68, reward: 55 }
          ]
        },
        {
          wave: 3,
          title: "\u7B2C\u4E09\u6CE2 \xB7 \u7901\u6E0A\u7F29\u5708",
          subtitle: "\u8FB9\u7F18\u6697\u5F71\u5411\u5C9B\u5FC3\u6536\u7F29\uFF0C\u5F71\u517D\u96C6\u7FA4\u52A0\u901F\u6D8C\u51FA\uFF01\u7528\u3010\u6298\u5C04\u8109\u51B2\u3011\u51C0\u5316\u5168\u57DF\uFF01",
          hasTideEvent: true,
          tideIntervalSec: 9,
          shrinkSafeZone: true,
          crystals: [
            { col: 3, row: 2 },
            { col: 4, row: 5 }
          ],
          spawns: [
            { kind: "shadow_beast", delay: 0.4, hp: 92, speed: 0.68, reward: 50 },
            { kind: "shadow_beast", delay: 1.4, hp: 94, speed: 0.7, reward: 50 },
            { kind: "tide_crab", delay: 2.5, hp: 180, speed: 0.44, reward: 85 },
            { kind: "shadow_beast", delay: 3.5, hp: 96, speed: 0.7, reward: 55 },
            { kind: "shadow_beast", delay: 4.4, hp: 98, speed: 0.71, reward: 55 },
            { kind: "shadow_beast", delay: 5.3, hp: 100, speed: 0.72, reward: 55 },
            { kind: "tide_crab", delay: 6.4, hp: 190, speed: 0.45, reward: 90 },
            { kind: "shadow_beast", delay: 7.4, hp: 102, speed: 0.72, reward: 55 },
            { kind: "shadow_beast", delay: 8.3, hp: 105, speed: 0.73, reward: 60 },
            { kind: "tide_crab", delay: 9.4, hp: 198, speed: 0.45, reward: 95 },
            { kind: "shadow_beast", delay: 10.4, hp: 108, speed: 0.74, reward: 60 }
          ]
        },
        {
          wave: 4,
          title: "\u7B2C\u56DB\u6CE2 \xB7 \u6012\u6D9B\u94B3\u5F71",
          subtitle: "\u91CD\u7532\u6F6E\u87F9\u4E0E\u6697\u517D\u5927\u6F6E\u5BC6\u96C6\u88AD\u6765\uFF0C\u51C6\u5907\u8FCE\u6218\u7901\u7FA4\u9738\u4E3B\uFF01",
          hasTideEvent: true,
          tideIntervalSec: 8.5,
          shrinkSafeZone: true,
          crystals: [
            { col: 1, row: 1 },
            { col: 6, row: 5 }
          ],
          spawns: [
            { kind: "tide_crab", delay: 0.4, hp: 195, speed: 0.44, reward: 90 },
            { kind: "shadow_beast", delay: 1.2, hp: 108, speed: 0.72, reward: 55 },
            { kind: "shadow_beast", delay: 2, hp: 110, speed: 0.73, reward: 55 },
            { kind: "tide_crab", delay: 2.9, hp: 205, speed: 0.45, reward: 90 },
            { kind: "shadow_beast", delay: 3.8, hp: 112, speed: 0.74, reward: 60 },
            { kind: "shadow_beast", delay: 4.6, hp: 114, speed: 0.74, reward: 60 },
            { kind: "shadow_beast", delay: 5.4, hp: 116, speed: 0.75, reward: 60 },
            { kind: "tide_crab", delay: 6.3, hp: 215, speed: 0.46, reward: 95 },
            { kind: "shadow_beast", delay: 7.2, hp: 118, speed: 0.75, reward: 60 },
            { kind: "shadow_beast", delay: 8, hp: 120, speed: 0.76, reward: 65 },
            { kind: "tide_crab", delay: 9, hp: 222, speed: 0.46, reward: 100 },
            { kind: "shadow_beast", delay: 9.8, hp: 122, speed: 0.76, reward: 65 },
            { kind: "shadow_beast", delay: 10.6, hp: 124, speed: 0.77, reward: 65 },
            { kind: "tide_crab", delay: 11.6, hp: 228, speed: 0.47, reward: 105 }
          ]
        },
        {
          wave: 5,
          title: "\u5C9B\u5C7F\u51B3\u6218 \xB7 \u5E7D\u5F71\u7901\u9B54",
          subtitle: "\u3010\u5E7D\u5F71\u7901\u9B54\u3011\u7387\u9886\u7901\u6E7E\u6697\u6F6E\u7834\u6D6A\u800C\u6765\uFF01\u8F70\u51FB\u8367\u5149\u5F31\u70B9\u89E6\u53D1\u987F\u5E27\u7834\u9632\uFF01",
          isBoss: true,
          bossKind: "reef_fiend",
          bossName: "\u5E7D\u5F71\u7901\u9B54",
          bossHp: 1220,
          hasTideEvent: true,
          tideIntervalSec: 9.5,
          shrinkSafeZone: true,
          crystals: [
            { col: 3, row: 2 },
            { col: 4, row: 5 }
          ],
          spawns: [
            { kind: "shadow_beast", delay: 1.2, hp: 104, speed: 0.68, reward: 50 },
            { kind: "shadow_beast", delay: 2.3, hp: 106, speed: 0.7, reward: 50 },
            { kind: "tide_crab", delay: 3.6, hp: 180, speed: 0.44, reward: 80 },
            { kind: "shadow_beast", delay: 4.9, hp: 108, speed: 0.71, reward: 55 },
            { kind: "shadow_beast", delay: 6, hp: 110, speed: 0.72, reward: 55 },
            { kind: "tide_crab", delay: 7.4, hp: 190, speed: 0.45, reward: 85 },
            { kind: "shadow_beast", delay: 8.8, hp: 112, speed: 0.72, reward: 55 },
            { kind: "shadow_beast", delay: 9.9, hp: 115, speed: 0.73, reward: 60 },
            { kind: "tide_crab", delay: 11.3, hp: 198, speed: 0.45, reward: 90 },
            { kind: "shadow_beast", delay: 12.6, hp: 118, speed: 0.74, reward: 60 }
          ]
        }
      ]
    },
    {
      id: "altar",
      index: 2,
      name: "\u661F\u8F89\u796D\u575B",
      englishName: "STARLIGHT ALTAR",
      subtitle: "\u7B2C\u4E09\u5C9B \xB7 \u73AF\u661F\u5723\u6BBF",
      desc: "\u706F\u5854\u5C79\u7ACB\u4E8E\u796D\u575B\u4E2D\u592E\uFF0C\u654C\u7FA4\u6CBF\u661F\u8F68\u73AF\u9053\u8FC2\u56DE\u903C\u8FD1\uFF0C\u9700\u4EE5\u591A\u5411\u5206\u5149\u7F51\u6784\u7B51\u5168\u5411\u9632\u7EBF\u3002",
      difficultyStars: 3,
      bgKey: "bg_altar",
      bgThumb: "assets/backgrounds/island_altar_bg.png",
      bossIcon: "assets/sprites/eclipse_wraith.png",
      bossDisplayName: "\u8680\u5149\u661F\u7075",
      lighthousePos: { col: 3, row: 3 },
      initialLighthouseDir: 0,
      enemyPath: [
        { col: 6, row: 3 },
        { col: 6, row: 2 },
        { col: 6, row: 1 },
        { col: 5, row: 1 },
        { col: 4, row: 1 },
        { col: 3, row: 1 },
        { col: 2, row: 1 },
        { col: 1, row: 1 },
        { col: 1, row: 2 },
        { col: 1, row: 3 },
        { col: 1, row: 4 },
        { col: 1, row: 5 },
        { col: 2, row: 5 },
        { col: 3, row: 5 },
        { col: 4, row: 5 },
        { col: 4, row: 4 },
        { col: 4, row: 3 },
        { col: 3, row: 3 }
      ],
      starterLenses: [
        { type: "splitter", col: 5, row: 3, dir: 6 },
        { type: "reflector", col: 2, row: 3, dir: 2 }
      ],
      starterTray: ["reflector", "amplifier"],
      tideCandidates: [
        { col: 5, row: 2 },
        { col: 5, row: 4 },
        { col: 3, row: 2 },
        { col: 2, row: 2 },
        { col: 2, row: 4 },
        { col: 3, row: 4 },
        { col: 0, row: 2 },
        { col: 0, row: 4 },
        { col: 5, row: 0 },
        { col: 2, row: 6 }
      ],
      palette: {
        frameMat: 1514294,
        frameAccent: 16373897,
        recessFill: 856100,
        pathBase: 2894664,
        pathFace: 4934256,
        pathBorder: 12036064,
        tileShadow: 1448499,
        tileFace: 3028313,
        tileBorder: 9017812,
        tileHighlight: 16774619,
        lhFace: 3883120,
        lhRim: 16770190,
        chevronColor: 16769681,
        tideFog: 1838397,
        tideRing: 10643199
      },
      waves: [
        {
          wave: 1,
          title: "\u7B2C\u4E00\u6CE2 \xB7 \u661F\u76D8\u521D\u542F",
          subtitle: "\u4E2D\u592E\u706F\u5854\u53EF\u5411\u56DB\u5468\u653E\u5C04\u5149\u675F\uFF01\u5584\u7528\u5185\u73AF\u70B9\u4F4D\u6784\u7B51\u5168\u5411\u5149\u9635",
          crystals: [
            { col: 2, row: 2 },
            { col: 5, row: 5 }
          ],
          spawns: [
            { kind: "shadow_beast", delay: 1, hp: 92, speed: 0.66, reward: 50 },
            { kind: "shadow_beast", delay: 2.8, hp: 96, speed: 0.68, reward: 50 },
            { kind: "tide_crab", delay: 4.8, hp: 185, speed: 0.44, reward: 85 },
            { kind: "shadow_beast", delay: 6.8, hp: 102, speed: 0.7, reward: 55 }
          ]
        },
        {
          wave: 2,
          title: "\u7B2C\u4E8C\u6CE2 \xB7 \u9668\u661F\u6697\u6D41",
          subtitle: "\u796D\u575B\u661F\u8F68\u5F00\u59CB\u5F15\u52A8\u6F6E\u6C50\uFF0C\u70B9\u51FB\u706F\u5854\u81EA\u8EAB\u4EA6\u53EF\u65CB\u8F6C\u521D\u59CB\u5149\u675F\uFF01",
          hasTideEvent: true,
          tideIntervalSec: 9,
          crystals: [
            { col: 3, row: 2 },
            { col: 3, row: 4 }
          ],
          spawns: [
            { kind: "tide_crab", delay: 0.6, hp: 195, speed: 0.45, reward: 90 },
            { kind: "shadow_beast", delay: 1.8, hp: 108, speed: 0.72, reward: 55 },
            { kind: "shadow_beast", delay: 3.1, hp: 112, speed: 0.74, reward: 60 },
            { kind: "tide_crab", delay: 4.9, hp: 205, speed: 0.46, reward: 95 },
            { kind: "shadow_beast", delay: 6.8, hp: 118, speed: 0.74, reward: 60 },
            { kind: "shadow_beast", delay: 8.2, hp: 120, speed: 0.76, reward: 60 }
          ]
        },
        {
          wave: 3,
          title: "\u7B2C\u4E09\u6CE2 \xB7 \u661F\u8680\u7F29\u5F71",
          subtitle: "\u5916\u5708\u661F\u57DF\u88AB\u8680\u5F71\u541E\u6CA1\uFF0C\u654C\u6F6E\u52A0\u500D\u903C\u8FD1\uFF01\u6FC0\u6D3B\u3010\u5149\u675F\u8FC7\u8F7D\u3011\u5FEB\u901F\u6E05\u573A\uFF01",
          hasTideEvent: true,
          tideIntervalSec: 8.5,
          shrinkSafeZone: true,
          crystals: [
            { col: 2, row: 4 },
            { col: 5, row: 2 }
          ],
          spawns: [
            { kind: "shadow_beast", delay: 0.4, hp: 118, speed: 0.74, reward: 55 },
            { kind: "shadow_beast", delay: 1.2, hp: 120, speed: 0.75, reward: 55 },
            { kind: "tide_crab", delay: 2.1, hp: 215, speed: 0.46, reward: 90 },
            { kind: "shadow_beast", delay: 3, hp: 124, speed: 0.76, reward: 60 },
            { kind: "shadow_beast", delay: 3.8, hp: 126, speed: 0.76, reward: 60 },
            { kind: "shadow_beast", delay: 4.6, hp: 128, speed: 0.77, reward: 60 },
            { kind: "tide_crab", delay: 5.6, hp: 225, speed: 0.47, reward: 95 },
            { kind: "shadow_beast", delay: 6.5, hp: 130, speed: 0.77, reward: 60 },
            { kind: "shadow_beast", delay: 7.3, hp: 132, speed: 0.78, reward: 65 },
            { kind: "tide_crab", delay: 8.3, hp: 235, speed: 0.48, reward: 100 },
            { kind: "shadow_beast", delay: 9.2, hp: 134, speed: 0.78, reward: 65 },
            { kind: "shadow_beast", delay: 10, hp: 136, speed: 0.79, reward: 65 }
          ]
        },
        {
          wave: 4,
          title: "\u7B2C\u56DB\u6CE2 \xB7 \u53CC\u661F\u5171\u632F",
          subtitle: "\u9AD8\u5BC6\u5EA6\u5F71\u517D\u519B\u56E2\u731B\u653B\u796D\u575B\u5185\u73AF\uFF0C\u3010\u5723\u5149\u62A4\u76FE\u3011\u53EF\u5B88\u62A4\u706F\u5854\uFF01",
          hasTideEvent: true,
          tideIntervalSec: 8,
          shrinkSafeZone: true,
          crystals: [
            { col: 3, row: 2 },
            { col: 2, row: 4 },
            { col: 5, row: 4 }
          ],
          spawns: [
            { kind: "tide_crab", delay: 0.4, hp: 235, speed: 0.47, reward: 100 },
            { kind: "shadow_beast", delay: 1.1, hp: 132, speed: 0.78, reward: 60 },
            { kind: "shadow_beast", delay: 1.8, hp: 134, speed: 0.79, reward: 60 },
            { kind: "shadow_beast", delay: 2.5, hp: 136, speed: 0.8, reward: 65 },
            { kind: "tide_crab", delay: 3.3, hp: 245, speed: 0.48, reward: 105 },
            { kind: "shadow_beast", delay: 4.1, hp: 138, speed: 0.8, reward: 65 },
            { kind: "shadow_beast", delay: 4.8, hp: 140, speed: 0.8, reward: 65 },
            { kind: "tide_crab", delay: 5.6, hp: 252, speed: 0.48, reward: 105 },
            { kind: "shadow_beast", delay: 6.4, hp: 142, speed: 0.81, reward: 65 },
            { kind: "shadow_beast", delay: 7.1, hp: 144, speed: 0.81, reward: 70 },
            { kind: "shadow_beast", delay: 7.8, hp: 146, speed: 0.82, reward: 70 },
            { kind: "tide_crab", delay: 8.7, hp: 260, speed: 0.49, reward: 110 },
            { kind: "shadow_beast", delay: 9.5, hp: 148, speed: 0.82, reward: 70 },
            { kind: "shadow_beast", delay: 10.2, hp: 150, speed: 0.82, reward: 70 },
            { kind: "tide_crab", delay: 11.1, hp: 268, speed: 0.49, reward: 115 },
            { kind: "shadow_beast", delay: 11.9, hp: 152, speed: 0.83, reward: 75 }
          ]
        },
        {
          wave: 5,
          title: "\u661F\u575B\u51B3\u6218 \xB7 \u8680\u5149\u661F\u7075",
          subtitle: "\u3010\u8680\u5149\u661F\u7075\u3011\u7387\u661F\u8680\u5927\u519B\u51CC\u7A7A\u5DE1\u5F0B\uFF01\u591A\u9053\u6298\u5C04\u5149\u675F\u540C\u65F6\u51FB\u7834\u661F\u6838\u5F31\u70B9\uFF01",
          isBoss: true,
          bossKind: "eclipse_wraith",
          bossName: "\u8680\u5149\u661F\u7075",
          bossHp: 1520,
          hasTideEvent: true,
          tideIntervalSec: 8.5,
          shrinkSafeZone: true,
          crystals: [
            { col: 2, row: 2 },
            { col: 5, row: 4 }
          ],
          spawns: [
            { kind: "shadow_beast", delay: 1, hp: 126, speed: 0.75, reward: 60 },
            { kind: "shadow_beast", delay: 1.9, hp: 128, speed: 0.76, reward: 60 },
            { kind: "tide_crab", delay: 3, hp: 220, speed: 0.46, reward: 90 },
            { kind: "shadow_beast", delay: 4.1, hp: 130, speed: 0.77, reward: 60 },
            { kind: "shadow_beast", delay: 5, hp: 132, speed: 0.78, reward: 65 },
            { kind: "tide_crab", delay: 6.2, hp: 228, speed: 0.47, reward: 95 },
            { kind: "shadow_beast", delay: 7.3, hp: 134, speed: 0.78, reward: 65 },
            { kind: "shadow_beast", delay: 8.2, hp: 136, speed: 0.79, reward: 65 },
            { kind: "tide_crab", delay: 9.4, hp: 236, speed: 0.48, reward: 100 },
            { kind: "shadow_beast", delay: 10.5, hp: 138, speed: 0.79, reward: 65 },
            { kind: "shadow_beast", delay: 11.5, hp: 140, speed: 0.8, reward: 70 },
            { kind: "tide_crab", delay: 12.8, hp: 242, speed: 0.48, reward: 100 }
          ]
        }
      ]
    },
    {
      id: "abyss",
      index: 3,
      name: "\u6DF1\u6E0A\u706F\u6D77",
      englishName: "ABYSSAL LANTERN SEA",
      subtitle: "\u7B2C\u56DB\u5C9B \xB7 \u7EC8\u7109\u6DF1\u6E0A",
      desc: "\u7384\u9ED1\u706B\u5C71\u5CA9\u76D8\u4E0E\u5E7D\u5149\u6D6E\u706F\u4EA4\u7EC7\u7684\u7EC8\u6781\u6D77\u57DF\uFF0C\u8FCE\u63A5\u6700\u731B\u70C8\u7684\u6697\u6F6E\u7F29\u5708\u4E0E\u3010\u6DF1\u6E0A\u6F6E\u7075\u3011\u672C\u5C0A\uFF01",
      difficultyStars: 4,
      bgKey: "bg_abyss",
      bgThumb: "assets/backgrounds/island_abyss_bg.png",
      bossIcon: "assets/sprites/abyssal_leviathan.png",
      bossDisplayName: "\u6DF1\u6E0A\u6F6E\u7075\xB7\u5229\u7EF4\u5766",
      lighthousePos: { col: 0, row: 3 },
      initialLighthouseDir: 0,
      enemyPath: [
        { col: 6, row: 5 },
        { col: 6, row: 4 },
        { col: 6, row: 3 },
        { col: 6, row: 2 },
        { col: 6, row: 1 },
        { col: 5, row: 1 },
        { col: 4, row: 1 },
        { col: 4, row: 2 },
        { col: 4, row: 3 },
        { col: 4, row: 4 },
        { col: 4, row: 5 },
        { col: 3, row: 5 },
        { col: 2, row: 5 },
        { col: 2, row: 4 },
        { col: 2, row: 3 },
        { col: 2, row: 2 },
        { col: 2, row: 1 },
        { col: 1, row: 1 },
        { col: 1, row: 2 },
        { col: 1, row: 3 },
        { col: 0, row: 3 }
      ],
      starterLenses: [
        { type: "reflector", col: 3, row: 3, dir: 6 },
        { type: "splitter", col: 5, row: 3, dir: 0 }
      ],
      starterTray: ["amplifier", "frost"],
      tideCandidates: [
        { col: 5, row: 2 },
        { col: 5, row: 4 },
        { col: 3, row: 2 },
        { col: 3, row: 4 },
        { col: 1, row: 4 },
        { col: 1, row: 5 },
        { col: 3, row: 1 },
        { col: 5, row: 5 },
        { col: 0, row: 1 },
        { col: 0, row: 5 }
      ],
      palette: {
        frameMat: 921376,
        frameAccent: 16754283,
        recessFill: 460820,
        pathBase: 2366771,
        pathFace: 3879250,
        pathBorder: 10055881,
        tileShadow: 1052447,
        tileFace: 2105917,
        tileBorder: 7301278,
        tileHighlight: 16245759,
        lhFace: 3090516,
        lhRim: 16758891,
        chevronColor: 16762493,
        tideFog: 1574702,
        tideRing: 13716991
      },
      waves: [
        {
          wave: 1,
          title: "\u7B2C\u4E00\u6CE2 \xB7 \u6DF1\u6E0A\u5E8F\u5E55",
          subtitle: "\u5229\u7528\u86C7\u5F62\u6DF1\u6D77\u901A\u9053\u5E03\u7F6E\u5BD2\u51B0\u4E0E\u589E\u5E45\u5149\u675F\uFF0C\u84C4\u79EF\u963F\u6F88\u5149\u80FD\uFF01",
          crystals: [
            { col: 3, row: 1 },
            { col: 5, row: 5 }
          ],
          spawns: [
            { kind: "shadow_beast", delay: 0.8, hp: 112, speed: 0.7, reward: 55 },
            { kind: "shadow_beast", delay: 2.3, hp: 116, speed: 0.72, reward: 55 },
            { kind: "tide_crab", delay: 4.1, hp: 220, speed: 0.45, reward: 95 },
            { kind: "shadow_beast", delay: 6, hp: 120, speed: 0.74, reward: 60 }
          ]
        },
        {
          wave: 2,
          title: "\u7B2C\u4E8C\u6CE2 \xB7 \u6697\u706F\u5DE1\u6E38",
          subtitle: "\u6DF1\u6E0A\u5F71\u96FE\u541E\u566C\u5149\u8DEF\uFF01\u7ED3\u5408\u5149\u6676\u5171\u9E23\u4E0E\u6298\u5C04\u8109\u51B2\u7A81\u7834\u5C01\u9501",
          hasTideEvent: true,
          tideIntervalSec: 8.5,
          crystals: [
            { col: 3, row: 4 },
            { col: 5, row: 2 }
          ],
          spawns: [
            { kind: "tide_crab", delay: 0.5, hp: 235, speed: 0.46, reward: 100 },
            { kind: "shadow_beast", delay: 1.7, hp: 128, speed: 0.76, reward: 60 },
            { kind: "shadow_beast", delay: 2.9, hp: 132, speed: 0.78, reward: 65 },
            { kind: "tide_crab", delay: 4.5, hp: 245, speed: 0.47, reward: 105 },
            { kind: "shadow_beast", delay: 6.2, hp: 136, speed: 0.78, reward: 65 },
            { kind: "shadow_beast", delay: 7.6, hp: 140, speed: 0.8, reward: 70 }
          ]
        },
        {
          wave: 3,
          title: "\u7B2C\u4E09\u6CE2 \xB7 \u9ED1\u6F6E\u7F29\u5708",
          subtitle: "\u6DF1\u6E0A\u9ED1\u6F6E\u4ECE\u56DB\u9762\u6536\u7F29\u5B89\u5168\u533A\uFF01\u5B88\u4F4F\u4E2D\u5FC3\u6298\u5C04\u8282\u70B9",
          hasTideEvent: true,
          tideIntervalSec: 8,
          shrinkSafeZone: true,
          crystals: [
            { col: 1, row: 5 },
            { col: 5, row: 4 }
          ],
          spawns: [
            { kind: "shadow_beast", delay: 0.5, hp: 142, speed: 0.78, reward: 70 },
            { kind: "tide_crab", delay: 1.8, hp: 260, speed: 0.48, reward: 110 },
            { kind: "shadow_beast", delay: 3.1, hp: 146, speed: 0.8, reward: 70 },
            { kind: "tide_crab", delay: 4.8, hp: 270, speed: 0.48, reward: 115 },
            { kind: "shadow_beast", delay: 6.3, hp: 150, speed: 0.82, reward: 75 },
            { kind: "shadow_beast", delay: 7.7, hp: 154, speed: 0.82, reward: 75 }
          ]
        },
        {
          wave: 4,
          title: "\u7B2C\u56DB\u6CE2 \xB7 \u72C2\u6F9C\u7A81\u88AD",
          subtitle: "\u53CC\u500D\u91CD\u7532\u6F6E\u87F9\u4E0E\u6697\u517D\u72C2\u6F6E\u538B\u5883\uFF0C\u786E\u4FDD\u5BD2\u51B0\u955C\u4E0E\u7206\u88C2\u955C\u8FDE\u9501\u751F\u6548\uFF01",
          hasTideEvent: true,
          tideIntervalSec: 7.5,
          shrinkSafeZone: true,
          crystals: [
            { col: 3, row: 2 },
            { col: 3, row: 4 }
          ],
          spawns: [
            { kind: "tide_crab", delay: 0.4, hp: 270, speed: 0.48, reward: 110 },
            { kind: "shadow_beast", delay: 1.1, hp: 152, speed: 0.82, reward: 70 },
            { kind: "shadow_beast", delay: 1.8, hp: 154, speed: 0.82, reward: 70 },
            { kind: "tide_crab", delay: 2.6, hp: 278, speed: 0.49, reward: 115 },
            { kind: "shadow_beast", delay: 3.3, hp: 158, speed: 0.83, reward: 75 },
            { kind: "shadow_beast", delay: 4, hp: 160, speed: 0.84, reward: 75 },
            { kind: "shadow_beast", delay: 4.7, hp: 162, speed: 0.84, reward: 75 },
            { kind: "tide_crab", delay: 5.5, hp: 285, speed: 0.49, reward: 120 },
            { kind: "shadow_beast", delay: 6.3, hp: 164, speed: 0.84, reward: 80 },
            { kind: "shadow_beast", delay: 7, hp: 166, speed: 0.85, reward: 80 },
            { kind: "tide_crab", delay: 7.9, hp: 292, speed: 0.5, reward: 120 },
            { kind: "shadow_beast", delay: 8.6, hp: 168, speed: 0.85, reward: 80 },
            { kind: "shadow_beast", delay: 9.3, hp: 170, speed: 0.85, reward: 85 },
            { kind: "tide_crab", delay: 10.2, hp: 298, speed: 0.5, reward: 125 },
            { kind: "shadow_beast", delay: 11, hp: 174, speed: 0.86, reward: 85 }
          ]
        },
        {
          wave: 5,
          title: "\u7B2C\u4E94\u6CE2 \xB7 \u9ECE\u660E\u524D\u591C",
          subtitle: "\u6DF1\u6E0A\u603B\u653B\u524D\u591C\uFF01\u94FA\u5929\u76D6\u5730\u7684\u6697\u517D\u72C2\u6F6E\u6765\u88AD\uFF0C\u5168\u5F00\u79D8\u6CD5\u8FCE\u6218\uFF01",
          hasTideEvent: true,
          tideIntervalSec: 7.5,
          shrinkSafeZone: true,
          crystals: [
            { col: 3, row: 1 },
            { col: 1, row: 5 },
            { col: 5, row: 4 }
          ],
          spawns: [
            { kind: "shadow_beast", delay: 0.35, hp: 170, speed: 0.84, reward: 80 },
            { kind: "shadow_beast", delay: 0.95, hp: 172, speed: 0.85, reward: 80 },
            { kind: "tide_crab", delay: 1.65, hp: 295, speed: 0.5, reward: 120 },
            { kind: "shadow_beast", delay: 2.3, hp: 174, speed: 0.85, reward: 80 },
            { kind: "shadow_beast", delay: 2.9, hp: 176, speed: 0.86, reward: 85 },
            { kind: "shadow_beast", delay: 3.5, hp: 178, speed: 0.86, reward: 85 },
            { kind: "tide_crab", delay: 4.2, hp: 305, speed: 0.5, reward: 125 },
            { kind: "shadow_beast", delay: 4.85, hp: 180, speed: 0.86, reward: 85 },
            { kind: "shadow_beast", delay: 5.45, hp: 182, speed: 0.87, reward: 85 },
            { kind: "tide_crab", delay: 6.2, hp: 312, speed: 0.51, reward: 130 },
            { kind: "shadow_beast", delay: 6.85, hp: 184, speed: 0.87, reward: 90 },
            { kind: "shadow_beast", delay: 7.45, hp: 186, speed: 0.87, reward: 90 },
            { kind: "shadow_beast", delay: 8.05, hp: 188, speed: 0.88, reward: 90 },
            { kind: "tide_crab", delay: 8.8, hp: 320, speed: 0.51, reward: 130 },
            { kind: "shadow_beast", delay: 9.45, hp: 190, speed: 0.88, reward: 90 },
            { kind: "shadow_beast", delay: 10.05, hp: 192, speed: 0.88, reward: 95 },
            { kind: "tide_crab", delay: 10.8, hp: 326, speed: 0.52, reward: 135 },
            { kind: "shadow_beast", delay: 11.45, hp: 194, speed: 0.89, reward: 95 },
            { kind: "shadow_beast", delay: 12.1, hp: 196, speed: 0.89, reward: 95 }
          ]
        },
        {
          wave: 6,
          title: "\u6700\u7EC8\u51B3\u6218 \xB7 \u6DF1\u6E0A\u6F6E\u7075",
          subtitle: "\u3010\u6DF1\u6E0A\u6F6E\u7075\xB7\u5229\u7EF4\u5766\u3011\u7EDF\u5FA1\u6697\u6D77\u5927\u519B\u82CF\u9192\uFF01\u51FB\u7834\u4E09\u5927\u5F31\u70B9\u6838\u5FC3\uFF0C\u91CD\u71C3\u706F\u6D77\u9ECE\u660E\uFF01",
          isBoss: true,
          bossKind: "abyssal_leviathan",
          bossName: "\u6DF1\u6E0A\u6F6E\u7075\xB7\u5229\u7EF4\u5766",
          bossHp: 1950,
          hasTideEvent: true,
          tideIntervalSec: 8,
          shrinkSafeZone: true,
          crystals: [
            { col: 3, row: 2 },
            { col: 5, row: 4 }
          ],
          spawns: [
            { kind: "shadow_beast", delay: 0.9, hp: 162, speed: 0.82, reward: 75 },
            { kind: "shadow_beast", delay: 1.7, hp: 165, speed: 0.83, reward: 75 },
            { kind: "tide_crab", delay: 2.7, hp: 275, speed: 0.49, reward: 110 },
            { kind: "shadow_beast", delay: 3.6, hp: 168, speed: 0.83, reward: 80 },
            { kind: "shadow_beast", delay: 4.4, hp: 170, speed: 0.84, reward: 80 },
            { kind: "tide_crab", delay: 5.5, hp: 282, speed: 0.5, reward: 115 },
            { kind: "shadow_beast", delay: 6.4, hp: 172, speed: 0.84, reward: 80 },
            { kind: "shadow_beast", delay: 7.2, hp: 174, speed: 0.85, reward: 85 },
            { kind: "shadow_beast", delay: 8, hp: 176, speed: 0.85, reward: 85 },
            { kind: "tide_crab", delay: 9.1, hp: 290, speed: 0.5, reward: 120 },
            { kind: "shadow_beast", delay: 10, hp: 178, speed: 0.85, reward: 85 },
            { kind: "shadow_beast", delay: 10.8, hp: 180, speed: 0.86, reward: 85 },
            { kind: "tide_crab", delay: 11.9, hp: 298, speed: 0.51, reward: 125 },
            { kind: "shadow_beast", delay: 12.8, hp: 182, speed: 0.86, reward: 90 },
            { kind: "shadow_beast", delay: 13.7, hp: 184, speed: 0.86, reward: 90 },
            { kind: "tide_crab", delay: 14.8, hp: 305, speed: 0.51, reward: 125 }
          ]
        }
      ]
    }
  ];
  function getIslandById(id) {
    return ISLANDS.find((isl) => isl.id === id) ?? ISLANDS[0];
  }

  // src/optics.ts
  var GRID_SIZE = 7;
  var DIR_VECTORS = [
    { dc: 1, dr: 0, angleRad: 0, label: "\u4E1C" },
    { dc: 1, dr: 1, angleRad: Math.PI * 0.25, label: "\u4E1C\u5357" },
    { dc: 0, dr: 1, angleRad: Math.PI * 0.5, label: "\u5357" },
    { dc: -1, dr: 1, angleRad: Math.PI * 0.75, label: "\u897F\u5357" },
    { dc: -1, dr: 0, angleRad: Math.PI, label: "\u897F" },
    { dc: -1, dr: -1, angleRad: -Math.PI * 0.75, label: "\u897F\u5317" },
    { dc: 0, dr: -1, angleRad: -Math.PI * 0.5, label: "\u5317" },
    { dc: 1, dr: -1, angleRad: -Math.PI * 0.25, label: "\u4E1C\u5317" }
  ];
  function tileKey(col, row) {
    return `${col},${row}`;
  }
  function traceLightBeams(params) {
    const segments = [];
    const lensMap = /* @__PURE__ */ new Map();
    for (const lens of params.lenses) {
      lensMap.set(tileKey(lens.col, lens.row), lens);
    }
    const queue = [
      {
        col: params.lighthousePos.col,
        row: params.lighthousePos.row,
        dir: (params.lighthouseDir % 8 + 8) % 8,
        energyLeft: params.maxEnergy,
        damageMultiplier: params.baseDamageMultiplier,
        hasFrost: false,
        hasBurst: false,
        isSplitChild: false
      }
    ];
    const visitedOutRays = /* @__PURE__ */ new Set();
    const maxSegments = 48;
    while (queue.length > 0 && segments.length < maxSegments) {
      const ray = queue.shift();
      const outStateKey = `${ray.col},${ray.row},${ray.dir}`;
      if (visitedOutRays.has(outStateKey)) continue;
      visitedOutRays.add(outStateKey);
      const vec = DIR_VECTORS[ray.dir];
      let c = ray.col;
      let r = ray.row;
      let currentMult = ray.damageMultiplier;
      let hitStop = false;
      while (true) {
        const nc = c + vec.dc;
        const nr = r + vec.dr;
        if (nc < 0 || nc >= GRID_SIZE || nr < 0 || nr >= GRID_SIZE) {
          segments.push({
            fromCol: ray.col,
            fromRow: ray.row,
            toCol: c + vec.dc * 0.48,
            toRow: r + vec.dr * 0.48,
            dir: ray.dir,
            damageMultiplier: currentMult,
            hasFrost: ray.hasFrost,
            hasBurst: ray.hasBurst,
            energyLeft: ray.energyLeft,
            isSplitChild: ray.isSplitChild
          });
          hitStop = true;
          break;
        }
        c = nc;
        r = nr;
        const key = tileKey(c, r);
        if (params.shadowTiles.has(key) && !params.pierceShadowTiles) {
          currentMult = Math.max(0.45, currentMult * 0.62);
        }
        if (c === params.lighthousePos.col && r === params.lighthousePos.row) {
          segments.push({
            fromCol: ray.col,
            fromRow: ray.row,
            toCol: c,
            toRow: r,
            dir: ray.dir,
            damageMultiplier: currentMult,
            hasFrost: ray.hasFrost,
            hasBurst: ray.hasBurst,
            energyLeft: ray.energyLeft,
            isSplitChild: ray.isSplitChild
          });
          hitStop = true;
          break;
        }
        const lens = lensMap.get(key);
        if (lens) {
          segments.push({
            fromCol: ray.col,
            fromRow: ray.row,
            toCol: c,
            toRow: r,
            dir: ray.dir,
            damageMultiplier: currentMult,
            hasFrost: ray.hasFrost,
            hasBurst: ray.hasBurst,
            energyLeft: ray.energyLeft,
            isSplitChild: ray.isSplitChild
          });
          if (ray.energyLeft > 0) {
            const nextEnergy = ray.energyLeft - 1;
            const baseDir = (lens.dir % 8 + 8) % 8;
            if (lens.type === "reflector") {
              queue.push({
                col: c,
                row: r,
                dir: baseDir,
                energyLeft: nextEnergy,
                damageMultiplier: currentMult,
                hasFrost: ray.hasFrost,
                hasBurst: ray.hasBurst,
                isSplitChild: ray.isSplitChild
              });
            } else if (lens.type === "splitter") {
              const dirs = params.splitterExtraBranches ? [(baseDir + 6) % 8, (baseDir + 7) % 8, baseDir, (baseDir + 1) % 8, (baseDir + 2) % 8] : [(baseDir + 7) % 8, baseDir, (baseDir + 1) % 8];
              for (const d of dirs) {
                queue.push({
                  col: c,
                  row: r,
                  dir: d,
                  energyLeft: nextEnergy,
                  damageMultiplier: currentMult * params.splitterRetention,
                  hasFrost: ray.hasFrost,
                  hasBurst: ray.hasBurst,
                  isSplitChild: true
                });
              }
            } else if (lens.type === "amplifier") {
              queue.push({
                col: c,
                row: r,
                dir: baseDir,
                energyLeft: nextEnergy,
                damageMultiplier: currentMult * params.amplifierBoost,
                hasFrost: ray.hasFrost,
                hasBurst: ray.hasBurst,
                isSplitChild: ray.isSplitChild
              });
            } else if (lens.type === "frost") {
              queue.push({
                col: c,
                row: r,
                dir: baseDir,
                energyLeft: nextEnergy,
                damageMultiplier: currentMult * 1.15,
                hasFrost: true,
                hasBurst: ray.hasBurst,
                isSplitChild: ray.isSplitChild
              });
            } else if (lens.type === "burst") {
              queue.push({
                col: c,
                row: r,
                dir: baseDir,
                energyLeft: nextEnergy,
                damageMultiplier: currentMult * 1.25,
                hasFrost: ray.hasFrost,
                hasBurst: true,
                isSplitChild: ray.isSplitChild
              });
            }
          }
          hitStop = true;
          break;
        }
      }
      if (!hitStop) {
        segments.push({
          fromCol: ray.col,
          fromRow: ray.row,
          toCol: c,
          toRow: r,
          dir: ray.dir,
          damageMultiplier: currentMult,
          hasFrost: ray.hasFrost,
          hasBurst: ray.hasBurst,
          energyLeft: ray.energyLeft,
          isSplitChild: ray.isSplitChild
        });
      }
    }
    return segments;
  }
  function pointToSegmentDistSq(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    if (lenSq <= 1e-6) {
      const ex = px - x1;
      const ey = py - y1;
      return ex * ex + ey * ey;
    }
    const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
    const projX = x1 + t * dx;
    const projY = y1 + t * dy;
    const rx = px - projX;
    const ry = py - projY;
    return rx * rx + ry * ry;
  }

  // src/platform.ts
  var SAVE_KEY = "tidelight_records_v2";
  var DEFAULT_RECORD = {
    schemaVersion: 2,
    bestScore: 0,
    bestWave: 0,
    victories: 0,
    clearedIslands: [],
    islandBestScores: {}
  };
  var VALID_ISLANDS = /* @__PURE__ */ new Set(["shoals", "reefs", "altar", "abyss"]);
  var memoryFallback = /* @__PURE__ */ new Map();
  function readLocalFallback(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch {
      return memoryFallback.has(key) ? memoryFallback.get(key) : fallback;
    }
  }
  function writeLocalFallback(key, value) {
    memoryFallback.set(key, value);
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
    }
  }
  function sanitizeRecord(raw) {
    if (!raw || typeof raw !== "object") {
      return { ...DEFAULT_RECORD, clearedIslands: [], islandBestScores: {} };
    }
    const clearedIslands = Array.isArray(raw.clearedIslands) ? raw.clearedIslands.filter((id) => VALID_ISLANDS.has(id)) : [];
    const islandBestScores = {};
    if (raw.islandBestScores && typeof raw.islandBestScores === "object") {
      for (const [k, v] of Object.entries(raw.islandBestScores)) {
        if (VALID_ISLANDS.has(k) && Number.isFinite(v)) {
          islandBestScores[k] = Math.max(0, Math.floor(Number(v)));
        }
      }
    }
    return {
      schemaVersion: 2,
      bestScore: Number.isFinite(raw.bestScore) ? Math.max(0, Math.floor(Number(raw.bestScore))) : 0,
      bestWave: Number.isFinite(raw.bestWave) ? Math.max(0, Math.floor(Number(raw.bestWave))) : 0,
      victories: Number.isFinite(raw.victories) ? Math.max(0, Math.floor(Number(raw.victories))) : 0,
      clearedIslands: Array.from(new Set(clearedIslands)),
      islandBestScores
    };
  }
  async function loadRecords() {
    try {
      const storage = window.pillowfort?.storage;
      const raw = storage ? await Promise.race([
        storage.get(SAVE_KEY, null),
        new Promise((resolve) => setTimeout(() => resolve(null), 500))
      ]) : readLocalFallback(SAVE_KEY, null);
      return sanitizeRecord(raw);
    } catch {
      return sanitizeRecord(null);
    }
  }
  async function saveRecords(record) {
    const clean = sanitizeRecord(record);
    try {
      const storage = window.pillowfort?.storage;
      if (storage) {
        await storage.set(SAVE_KEY, clean);
      } else {
        writeLocalFallback(SAVE_KEY, clean);
      }
    } catch {
      writeLocalFallback(SAVE_KEY, clean);
    }
  }
  function hideTouchGamepad() {
    try {
      window.pillowfort?.gamepad?.setControls(null);
    } catch {
    }
  }

  // src/skills.ts
  var AYDAN_SKILLS = [
    {
      id: "overdrive",
      hotkey: "1",
      name: "\u5149\u675F\u8FC7\u8F7D",
      shortName: "\u8FC7\u8F7D",
      cost: 30,
      cooldownSec: 12,
      durationSec: 5,
      color: 16766308,
      hex: "#ffd564",
      iconImg: "assets/icons/skill_overdrive.png",
      desc: "5\u79D2\u5185\u5168\u5149\u675F\u5316\u4F5C\u70BD\u91D1\u5723\u5149\uFF0C\u4F24\u5BB3\u63D0\u5347\u81F3 220% \u5E76\u707C\u70E7\u8DEF\u5F84\u5F71\u517D"
    },
    {
      id: "pulse",
      hotkey: "2",
      name: "\u6298\u5C04\u8109\u51B2",
      shortName: "\u8109\u51B2",
      cost: 40,
      cooldownSec: 14,
      durationSec: 0,
      color: 7268351,
      hex: "#6ee7ff",
      iconImg: "assets/icons/skill_pulse.png",
      desc: "\u4ECE\u706F\u5854\u4E0E\u6240\u6709\u70B9\u4EAE\u955C\u7247\u91CA\u653E\u51B2\u51FB\u6CE2\uFF0C\u51C0\u5316\u6697\u5F71\u6F6E\u96FE 8 \u79D2\u5E76\u91CD\u521B\u9644\u8FD1\u654C\u4EBA"
    },
    {
      id: "shield",
      hotkey: "3",
      name: "\u5723\u5149\u62A4\u76FE",
      shortName: "\u62A4\u76FE",
      cost: 45,
      cooldownSec: 16,
      durationSec: 8,
      color: 10942392,
      hex: "#a6f7b8",
      iconImg: "assets/icons/skill_shield.png",
      desc: "\u6062\u590D 1 \u70B9\u706F\u5854\u8010\u4E45\uFF08\u6EE1\u8840\u5F97\u62A4\u76FE\uFF09\uFF0C\u5E76\u5C55\u5F00 8 \u79D2\u91D1\u8F89\u7ED3\u754C\u51BB\u7ED3\u8FD1\u8EAB\u5F71\u517D"
    }
  ];

  // src/upgrades.ts
  function buildUpgradePool(state) {
    const pool = [
      {
        id: "add_splitter",
        title: "\u4E09\u91CD\u5206\u5149\u955C",
        desc: "\u83B7\u5F97 1 \u679A\u3010\u5206\u5149\u955C\u3011\uFF0C\u5C06\u4E00\u675F\u5149\u4E00\u5206\u4E3A\u4E09\uFF0C\u8986\u76D6\u591A\u6761\u6697\u6F6E\u822A\u9053\u3002",
        tag: "\u65B0\u589E\u955C\u7247",
        tagClass: "tag-lens",
        rarity: "rare",
        rarityLabel: "\u7A00\u6709",
        statBadge: "\u955C\u7247 +1 \xB7 \u4E09\u5411\u5206\u5149",
        iconImg: "assets/icons/lens_splitter.png",
        apply: () => state.addLensToTray("splitter")
      },
      {
        id: "add_amplifier",
        title: "\u70BD\u91D1\u589E\u5E45\u955C",
        desc: "\u83B7\u5F97 1 \u679A\u3010\u589E\u5E45\u955C\u3011\uFF0C\u7A7F\u8FC7\u6B64\u955C\u7684\u5149\u675F\u4F24\u5BB3\u76F4\u63A5\u8DC3\u5347\u81F3 185%\uFF01",
        tag: "\u65B0\u589E\u955C\u7247",
        tagClass: "tag-lens",
        rarity: "rare",
        rarityLabel: "\u7A00\u6709",
        statBadge: "\u955C\u7247 +1 \xB7 \u4F24\u5BB3 185%",
        iconImg: "assets/icons/lens_amplifier.png",
        apply: () => state.addLensToTray("amplifier")
      },
      {
        id: "add_frost",
        title: "\u6F6E\u6C50\u5BD2\u51B0\u955C",
        desc: "\u83B7\u5F97 1 \u679A\u3010\u5BD2\u51B0\u955C\u3011\uFF0C\u6298\u5C04\u5BD2\u51B0\u5149\u675F\uFF0C\u51CF\u901F\u5F71\u517D 55% \u5E76\u6301\u7EED\u51BB\u7ED3\uFF01",
        tag: "\u51B0\u971C\u6D41\u6D3E",
        tagClass: "tag-frost",
        rarity: "rare",
        rarityLabel: "\u7A00\u6709",
        statBadge: "\u955C\u7247 +1 \xB7 \u51BB\u7ED3\u63A7\u573A",
        iconImg: "assets/icons/lens_frost.png",
        apply: () => state.addLensToTray("frost")
      },
      {
        id: "add_burst",
        title: "\u8F89\u5149\u7206\u88C2\u955C",
        desc: "\u83B7\u5F97 1 \u679A\u3010\u7206\u88C2\u955C\u3011\uFF0C\u5149\u675F\u547D\u4E2D\u654C\u4EBA\u65F6\u5F15\u53D1\u8303\u56F4\u5149\u7206\uFF0C\u9020\u6210\u7FA4\u4F24\uFF01",
        tag: "\u7206\u88C2\u6D41\u6D3E",
        tagClass: "tag-burst",
        rarity: "rare",
        rarityLabel: "\u7A00\u6709",
        statBadge: "\u955C\u7247 +1 \xB7 \u8303\u56F4\u5149\u7206",
        iconImg: "assets/icons/lens_burst.png",
        apply: () => state.addLensToTray("burst")
      },
      {
        id: "add_reflector",
        title: "\u53CC\u751F\u53CD\u5C04\u955C",
        desc: "\u83B7\u5F97 1 \u679A\u3010\u53CD\u5C04\u955C\u3011\u4E14\u5149\u8DEF\u6298\u5C04\u4E0A\u9650 +1\uFF0C\u6784\u7B51\u66F4\u957F\u8FDE\u9501\u5149\u7F51\u3002",
        tag: "\u5149\u8DEF\u5EF6\u4F38",
        tagClass: "tag-lens",
        rarity: "common",
        rarityLabel: "\u5E38\u89C4",
        statBadge: "\u955C\u7247 +1 \xB7 \u6298\u5C04 +1",
        iconImg: "assets/icons/upg_twin_mirror.png",
        apply: () => {
          state.addLensToTray("reflector");
          state.maxEnergy += 1;
        }
      },
      {
        id: "beacon_overcharge",
        title: "\u706F\u82AF\u70BD\u71C3",
        desc: "\u706F\u5854\u57FA\u7840\u5149\u675F\u4F24\u5BB3 +28%\uFF0C\u540C\u65F6\u4FEE\u590D 2 \u70B9\u706F\u5854\u8010\u4E45\u3002",
        tag: "\u706F\u5854\u5F3A\u5316",
        tagClass: "tag-beacon",
        rarity: "common",
        rarityLabel: "\u5E38\u89C4",
        statBadge: "\u5149\u675F +28% \xB7 \u8010\u4E45 +2",
        iconImg: "assets/icons/upg_flame.png",
        apply: () => {
          state.beamBaseDps *= 1.28;
          state.healLighthouse(2);
        }
      },
      {
        id: "prism_fivefold",
        title: "\u4E94\u8292\u5206\u5149\u68F1\u955C",
        desc: "\u3010\u5206\u5149\u955C\u3011\u989D\u5916\u589E\u52A0 2 \u9053\u4FA7\u7FFC\u5206\u652F\uFF08\u4E00\u5206\u4E3A\u4E94\uFF09\uFF0C\u5E76\u83B7\u5F97 1 \u679A\u5206\u5149\u955C\uFF01",
        tag: "\u5206\u5149\u8FDB\u9636",
        tagClass: "tag-lens",
        rarity: "epic",
        rarityLabel: "\u79D8\u5B9D",
        statBadge: "\u4E94\u5411\u5206\u5149 \xB7 \u6298\u5C04 +1",
        iconImg: "assets/icons/upg_fivefold.png",
        apply: () => {
          state.splitterExtraBranches = true;
          state.maxEnergy += 1;
          state.addLensToTray("splitter");
        }
      },
      {
        id: "node_scorch_aura",
        title: "\u70BD\u7130\u6298\u5C04\u8282\u70B9",
        desc: "\u6240\u6709\u88AB\u5149\u675F\u6FC0\u6D3B\u7684\u955C\u7247\u8282\u70B9\u91CA\u653E\u707C\u70E7\u5149\u73AF\uFF0C\u6301\u7EED\u7099\u70E4\u5468\u56F4 1.2 \u683C\u5185\u5F71\u517D\uFF01",
        tag: "\u707C\u70E7\u6D41\u6D3E",
        tagClass: "tag-burst",
        rarity: "rare",
        rarityLabel: "\u7A00\u6709",
        statBadge: "\u8282\u70B9\u5149\u73AF \xB7 +28 DPS",
        iconImg: "assets/icons/upg_scorch.png",
        apply: () => {
          state.nodeScorchDps += 28;
        }
      },
      {
        id: "node_frost_field",
        title: "\u971C\u7EB9\u6298\u5C04\u5149\u73AF",
        desc: "\u6FC0\u6D3B\u7684\u955C\u7247\u6298\u5C04\u8282\u70B9\u81EA\u5E26\u5BD2\u971C\u529B\u573A\uFF0C\u4F7F\u5468\u56F4 1.3 \u683C\u5185\u5F71\u517D\u51CF\u901F\u5E76\u52A0\u901F\u51BB\u7ED3\uFF01",
        tag: "\u51B0\u971C\u6D41\u6D3E",
        tagClass: "tag-frost",
        rarity: "rare",
        rarityLabel: "\u7A00\u6709",
        statBadge: "\u8282\u70B9\u5BD2\u573A \xB7 \u51B0\u51BB +0.7s",
        iconImg: "assets/icons/upg_frost.png",
        apply: () => {
          state.nodeFrostAura = true;
          state.frostDuration += 0.7;
        }
      },
      {
        id: "crystal_harmony",
        title: "\u6676\u7891\u5171\u9E23\u6269\u57DF",
        desc: "\u73AF\u5883\u5149\u6676\u5145\u80FD\u52A0\u5FEB 45%\u3001\u51B7\u5374\u7F29\u77ED 35%\uFF0C\u5171\u9E23\u7206\u88C2\u8303\u56F4\u6269\u5927\u81F3 3.1 \u683C\uFF01",
        tag: "\u5171\u9E23\u6D41\u6D3E",
        tagClass: "tag-beacon",
        rarity: "epic",
        rarityLabel: "\u79D8\u5B9D",
        statBadge: "\u5145\u80FD +45% \xB7 \u8303\u56F4 3.1\u683C",
        iconImg: "assets/icons/upg_crystal.png",
        apply: () => {
          state.crystalChargeRateMult *= 1.45;
          state.crystalCooldownMult *= 0.65;
          state.crystalRadiusCells = Math.max(state.crystalRadiusCells, 3.1);
          state.crystalShockwaveBonus += 0.35;
        }
      },
      {
        id: "beacon_rapid_cycle",
        title: "\u706F\u5854\u6781\u901F\u51B7\u5374",
        desc: "\u5149\u675F\u4F24\u5BB3 +22%\uFF0C\u5149\u7206\u4E0E\u5149\u6676\u51B7\u5374\u52A0\u5FEB 30%\uFF0C\u9996\u9886\u5F31\u70B9\u5145\u80FD\u901F\u5EA6 +35%\uFF01",
        tag: "\u706F\u5854\u5F3A\u5316",
        tagClass: "tag-beacon",
        rarity: "common",
        rarityLabel: "\u5E38\u89C4",
        statBadge: "\u4F24\u5BB3 +22% \xB7 \u51B7\u5374 -30%",
        iconImg: "assets/icons/upg_hourglass.png",
        apply: () => {
          state.beamBaseDps *= 1.22;
          state.burstCooldownMult *= 0.7;
          state.crystalCooldownMult *= 0.72;
          state.weakPointChargeMult *= 1.35;
        }
      },
      {
        id: "prism_resonance",
        title: "\u65E0\u635F\u68F1\u955C",
        desc: "\u5149\u8DEF\u6298\u5C04\u6B21\u6570\u4E0A\u9650 +2\uFF0C\u3010\u5206\u5149\u955C\u3011\u6240\u6709\u5B50\u5149\u675F\u4F24\u5BB3\u4FDD\u7559\u7387\u63D0\u5347\u81F3 100%\u3002",
        tag: "\u8FDE\u9501\u589E\u76CA",
        tagClass: "tag-lens",
        rarity: "epic",
        rarityLabel: "\u79D8\u5B9D",
        statBadge: "\u6298\u5C04 +2 \xB7 100% \u4FDD\u7559",
        iconImg: "assets/icons/upg_orb.png",
        apply: () => {
          state.maxEnergy += 2;
          state.splitterRetention = 1;
        }
      },
      {
        id: "sunfire_pierce",
        title: "\u7834\u96FE\u5723\u5149",
        desc: "\u5149\u675F\u7A7F\u900F\u3010\u9ED1\u6697\u6F6E\u6C50\u5F71\u96FE\u3011\u4E0D\u518D\u8870\u51CF\uFF0C\u4E14\u3010\u73AF\u5883\u5149\u6676\u3011\u7206\u88C2\u4F24\u5BB3 +60%\u3002",
        tag: "\u6F6E\u6C50\u514B\u5236",
        tagClass: "tag-beacon",
        rarity: "epic",
        rarityLabel: "\u79D8\u5B9D",
        statBadge: "\u7A7F\u900F\u5F71\u96FE \xB7 \u6676\u7206 +60%",
        iconImg: "assets/icons/upg_sun_spear.png",
        apply: () => {
          state.pierceShadowTiles = true;
          state.crystalShockwaveBonus += 0.6;
        }
      },
      {
        id: "overload_amp",
        title: "\u8D85\u8F7D\u805A\u80FD",
        desc: "\u3010\u589E\u5E45\u955C\u3011\u500D\u7387\u989D\u5916 +45%\uFF0C\u3010\u7206\u88C2\u955C\u3011\u7206\u70B8\u8303\u56F4\u6269\u5927\u81F3 1.9 \u683C\u3002",
        tag: "\u7206\u88C2\u589E\u5E45",
        tagClass: "tag-burst",
        rarity: "rare",
        rarityLabel: "\u7A00\u6709",
        statBadge: "\u589E\u5E45 +45% \xB7 \u7206\u57DF 1.9\u683C",
        iconImg: "assets/icons/upg_overload.png",
        apply: () => {
          state.amplifierBoost += 0.45;
          state.burstRadiusCells = 1.9;
          state.burstDamage += 16;
        }
      },
      {
        id: "messenger_aegis",
        title: "\u4FE1\u4F7F\u63D0\u706F\u5E87\u62A4",
        desc: "\u963F\u6F88\u4E3B\u52A8\u6280\u80FD\u51B7\u5374\u7F29\u77ED 22%\uFF0C\u5149\u80FD\u56DE\u590D\u6548\u7387 +35%\uFF0C\u5E76\u7ACB\u5373\u6062\u590D 35 \u5149\u80FD\uFF01",
        tag: "\u4EBA\u7269\u6280\u80FD",
        tagClass: "tag-skill",
        rarity: "rare",
        rarityLabel: "\u7A00\u6709",
        statBadge: "\u6280\u80FD\u51B7\u5374 -22% \xB7 +35\u26A1",
        iconImg: "assets/icons/upg_lantern_shield.png",
        apply: () => {
          state.skillCooldownMult *= 0.78;
          state.lightEnergyGainMult *= 1.35;
          state.grantLightEnergy(35);
        }
      },
      {
        id: "star_compass_synergy",
        title: "\u661F\u8F68\u5171\u9E23\u4EEA",
        desc: "\u88AB\u52A8\u3010\u706F\u706B\u5171\u9E23\u3011\u6BCF\u679A\u955C\u7247\u589E\u4F24\u63D0\u5347\u81F3 +10%\uFF0C\u5149\u80FD\u4E0A\u9650 +25 \u4E14\u3010\u5149\u675F\u8FC7\u8F7D\u3011\u5EF6\u957F 2 \u79D2\uFF01",
        tag: "\u4EBA\u7269\u6280\u80FD",
        tagClass: "tag-skill",
        rarity: "epic",
        rarityLabel: "\u79D8\u5B9D",
        statBadge: "\u6BCF\u955C +10% \xB7 \u8FC7\u8F7D +2s",
        iconImg: "assets/icons/upg_compass.png",
        apply: () => {
          state.passivePerLensBonus = Math.max(state.passivePerLensBonus, 0.1);
          state.maxLightEnergy += 25;
          state.overdriveBonusDuration += 2;
          state.grantLightEnergy(25);
        }
      }
    ];
    const oneTimeIds = /* @__PURE__ */ new Set([
      "prism_resonance",
      "sunfire_pierce",
      "overload_amp",
      "prism_fivefold",
      "node_frost_field",
      "crystal_harmony",
      "star_compass_synergy"
    ]);
    const available = pool.filter((opt) => !oneTimeIds.has(opt.id) || !state.takenIds.has(opt.id));
    const shuffled = [...available].sort(() => Math.random() - 0.5);
    const wave1MustHaves = ["add_splitter", "add_frost", "add_burst", "add_amplifier"];
    if (state.takenIds.size === 0) {
      const lensChoices = shuffled.filter((o) => wave1MustHaves.includes(o.id)).slice(0, 2);
      const usedClasses = new Set(lensChoices.map((c) => c.tagClass));
      const third = shuffled.find((o) => !lensChoices.includes(o) && !usedClasses.has(o.tagClass)) ?? shuffled.find((o) => !lensChoices.includes(o));
      return [...lensChoices, ...third ? [third] : []].slice(0, 3);
    }
    const picks = [];
    const usedTags = /* @__PURE__ */ new Set();
    for (const opt of shuffled) {
      if (picks.length >= 3) break;
      if (!usedTags.has(opt.tagClass)) {
        picks.push(opt);
        usedTags.add(opt.tagClass);
      }
    }
    for (const opt of shuffled) {
      if (picks.length >= 3) break;
      if (!picks.includes(opt)) {
        picks.push(opt);
      }
    }
    return picks;
  }

  // src/vfx.ts
  function getBeamPalette(seg, overdrive = false) {
    if (overdrive) {
      return {
        aura: 16762429,
        mid: 16771461,
        core: 16777215,
        spark: 16775382
      };
    }
    if (seg.hasFrost && seg.hasBurst) {
      return {
        aura: 12741631,
        mid: 14916863,
        core: 16777215,
        spark: 16045823
      };
    }
    if (seg.hasFrost) {
      return {
        aura: 3127536,
        mid: 7268351,
        core: 15465727,
        spark: 11990527
      };
    }
    if (seg.hasBurst) {
      return {
        aura: 15223349,
        mid: 16743252,
        core: 16773332,
        spark: 16760456
      };
    }
    if (seg.damageMultiplier >= 1.5) {
      return {
        aura: 16754217,
        mid: 16766300,
        core: 16777215,
        spark: 16774072
      };
    }
    if (seg.isSplitChild) {
      return {
        aura: 15902008,
        mid: 16768125,
        core: 16775388,
        spark: 16771494
      };
    }
    return {
      aura: 15768619,
      mid: 16763993,
      core: 16774870,
      spark: 16771230
    };
  }
  function getLensGlowColor(type) {
    switch (type) {
      case "frost":
        return 7268351;
      case "burst":
        return 16740434;
      case "amplifier":
        return 16757560;
      case "splitter":
        return 16771222;
      case "reflector":
      default:
        return 16765806;
    }
  }
  function drawStarburst(g, cx, cy, outerR, innerR, points, rotation, color, alpha) {
    if (alpha <= 0.01 || outerR <= 0.5) return;
    const total = points * 2;
    g.fillStyle(color, alpha);
    g.beginPath();
    for (let i = 0; i < total; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = rotation + i * Math.PI / points;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (i === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.closePath();
    g.fillPath();
  }
  var LightParticleSystem = class {
    particles = [];
    maxParticles = 110;
    moteAccum = 0;
    nodeAccum = 0;
    crystalAccum = 0;
    setCompactMode(compact) {
      this.maxParticles = compact ? 72 : 115;
      if (this.particles.length > this.maxParticles) {
        this.particles.length = this.maxParticles;
      }
    }
    clear() {
      this.particles = [];
      this.moteAccum = 0;
      this.nodeAccum = 0;
      this.crystalAccum = 0;
    }
    count() {
      return this.particles.length;
    }
    push(p) {
      if (this.particles.length >= this.maxParticles) {
        let replaceIdx = 0;
        let minRatio = 2;
        for (let i = 0; i < this.particles.length; i++) {
          const ratio = this.particles[i].life / this.particles[i].maxLife;
          if (ratio < minRatio) {
            minRatio = ratio;
            replaceIdx = i;
          }
        }
        this.particles[replaceIdx] = p;
        return;
      }
      this.particles.push(p);
    }
    /**
     * Emit flowing luminous motes along active light beam segments.
     */
    emitBeamMotes(dt, segments) {
      if (segments.length === 0) return;
      const rate = Math.min(28, 7 + segments.length * 3.6);
      this.moteAccum += dt * rate;
      while (this.moteAccum >= 1) {
        this.moteAccum -= 1;
        const seg = segments[Math.floor(Math.random() * segments.length)];
        const dx = seg.x2 - seg.x1;
        const dy = seg.y2 - seg.y1;
        const len = Math.hypot(dx, dy);
        if (len < 6) continue;
        const ux = dx / len;
        const uy = dy / len;
        const nx = -uy;
        const ny = ux;
        const t = Math.random() * 0.88;
        const lateral = (Math.random() - 0.5) * 9;
        const speed = (28 + Math.random() * 34) * Math.min(1.4, 0.85 + seg.power * 0.25);
        this.push({
          kind: "mote",
          x: seg.x1 + dx * t + nx * lateral,
          y: seg.y1 + dy * t + ny * lateral,
          vx: ux * speed + nx * (Math.random() - 0.5) * 10,
          vy: uy * speed + ny * (Math.random() - 0.5) * 10,
          drag: 0.985,
          color: seg.palette.mid,
          coreColor: seg.palette.core,
          size: 1.8 + Math.random() * 2.1,
          life: 0.45 + Math.random() * 0.45,
          maxLife: 0.9,
          rot: Math.atan2(dy, dx),
          vRot: 0,
          phase: Math.random() * Math.PI * 2
        });
      }
    }
    /**
     * Emit subtle continuous refraction dust, bokeh, and twinkle stars at active lens nodes.
     */
    emitRefractionAmbient(dt, nodes) {
      if (nodes.length === 0) return;
      const rate = Math.min(22, nodes.length * 4.5);
      this.nodeAccum += dt * rate;
      while (this.nodeAccum >= 1) {
        this.nodeAccum -= 1;
        const node = nodes[Math.floor(Math.random() * nodes.length)];
        const roll = Math.random();
        const ang = Math.random() * Math.PI * 2;
        if (roll < 0.42) {
          const spd = (18 + Math.random() * 32) * node.intensity;
          const maxLife = 0.38 + Math.random() * 0.34;
          this.push({
            kind: "dust",
            x: node.x + Math.cos(ang) * 4,
            y: node.y + Math.sin(ang) * 4,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            drag: 0.92,
            color: node.color,
            coreColor: 16775920,
            size: 2.2 + Math.random() * 2,
            life: maxLife,
            maxLife,
            rot: ang,
            vRot: (Math.random() - 0.5) * 5,
            phase: Math.random() * Math.PI * 2
          });
        } else if (roll < 0.74) {
          const spd = 8 + Math.random() * 14;
          const maxLife = 0.75 + Math.random() * 0.55;
          this.push({
            kind: "bokeh",
            x: node.x + (Math.random() - 0.5) * 14,
            y: node.y + (Math.random() - 0.5) * 14,
            vx: Math.cos(ang) * spd * 0.7,
            vy: -8 - Math.random() * 12,
            drag: 0.96,
            color: node.color,
            coreColor: 16774614,
            size: 4.5 + Math.random() * 4.5,
            life: maxLife,
            maxLife,
            rot: 0,
            vRot: 0,
            phase: Math.random() * Math.PI * 2
          });
        } else {
          const r = 6 + Math.random() * 14;
          const maxLife = 0.42 + Math.random() * 0.35;
          this.push({
            kind: "star",
            x: node.x + Math.cos(ang) * r,
            y: node.y + Math.sin(ang) * r,
            vx: Math.cos(ang) * 6,
            vy: Math.sin(ang) * 6 - 5,
            drag: 0.94,
            color: node.color,
            coreColor: 16777215,
            size: (node.isSplitter ? 5.8 : 4.6) + Math.random() * 2.5,
            life: maxLife,
            maxLife,
            rot: Math.random() * Math.PI * 0.5,
            vRot: (Math.random() - 0.5) * 2.4,
            phase: Math.random() * Math.PI * 2
          });
        }
      }
    }
    /**
     * Emit warm resonance sparkles when a light beam strikes an ambient crystal.
     */
    emitCrystalResonance(dt, crystals) {
      if (crystals.length === 0) return;
      this.crystalAccum += dt * (8 + crystals.length * 5);
      while (this.crystalAccum >= 1) {
        this.crystalAccum -= 1;
        const c = crystals[Math.floor(Math.random() * crystals.length)];
        const ang = Math.random() * Math.PI * 2;
        const isStar = Math.random() < 0.45;
        const spd = 16 + Math.random() * 28 + c.charge * 18;
        const maxLife = 0.45 + Math.random() * 0.45;
        this.push({
          kind: isStar ? "star" : "dust",
          x: c.x + Math.cos(ang) * 6,
          y: c.y + Math.sin(ang) * 6,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 6,
          drag: 0.93,
          color: 16767344,
          coreColor: 16777215,
          size: isStar ? 5.2 + c.charge * 2.5 : 2.4 + Math.random() * 2.2,
          life: maxLife,
          maxLife,
          rot: ang,
          vRot: (Math.random() - 0.5) * 4,
          phase: Math.random() * Math.PI * 2
        });
      }
    }
    /**
     * One-shot burst of crystal dust & starbursts on lens rotation, placement, or crystal shockwave.
     */
    spawnRefractionBurst(x, y, color, count = 10) {
      for (let i = 0; i < count; i++) {
        const ang = i / count * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
        const isBokeh = i % 4 === 0;
        const isStar = i % 3 === 1;
        const spd = isBokeh ? 14 + Math.random() * 18 : 28 + Math.random() * 48;
        const maxLife = isBokeh ? 0.55 + Math.random() * 0.35 : 0.32 + Math.random() * 0.28;
        this.push({
          kind: isBokeh ? "bokeh" : isStar ? "star" : "dust",
          x: x + Math.cos(ang) * 3,
          y: y + Math.sin(ang) * 3,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          drag: isBokeh ? 0.94 : 0.9,
          color,
          coreColor: 16777215,
          size: isBokeh ? 5.5 + Math.random() * 3.5 : isStar ? 5.5 + Math.random() * 2.5 : 2.5 + Math.random() * 2.2,
          life: maxLife,
          maxLife,
          rot: ang,
          vRot: (Math.random() - 0.5) * 6,
          phase: Math.random() * Math.PI * 2
        });
      }
    }
    updateAndRender(dt, elapsedTime, g) {
      g.clear();
      const dragPow = dt * 60;
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life -= dt;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
          continue;
        }
        const damp = Math.pow(p.drag, dragPow);
        p.vx *= damp;
        p.vy *= damp;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vRot * dt;
        const t = 1 - p.life / p.maxLife;
        const fadeIn = Math.min(1, t / 0.18);
        const fadeOut = Math.min(1, (1 - t) / 0.55);
        const alpha = fadeIn * fadeOut;
        if (p.kind === "mote") {
          const wobble = Math.sin(elapsedTime * 8 + p.phase) * 0.25 + 0.85;
          const r = p.size * wobble;
          g.fillStyle(p.color, alpha * 0.32);
          g.fillCircle(p.x, p.y, r * 2.1);
          g.fillStyle(p.coreColor, alpha * 0.88);
          g.fillCircle(p.x, p.y, r * 0.72);
        } else if (p.kind === "dust") {
          const s = p.size * (1 - t * 0.35);
          const ca = Math.cos(p.rot);
          const sa = Math.sin(p.rot);
          const lx = ca * s * 1.45;
          const ly = sa * s * 1.45;
          const wx = -sa * s * 0.65;
          const wy = ca * s * 0.65;
          g.fillStyle(p.color, alpha * 0.42);
          g.fillCircle(p.x, p.y, s * 1.5);
          g.fillStyle(p.coreColor, alpha * 0.92);
          g.beginPath();
          g.moveTo(p.x + lx, p.y + ly);
          g.lineTo(p.x + wx, p.y + wy);
          g.lineTo(p.x - lx, p.y - ly);
          g.lineTo(p.x - wx, p.y - wy);
          g.closePath();
          g.fillPath();
        } else if (p.kind === "bokeh") {
          const r = p.size * (0.75 + t * 0.45);
          g.fillStyle(p.color, alpha * 0.14);
          g.fillCircle(p.x, p.y, r);
          g.lineStyle(1, p.coreColor, alpha * 0.26);
          g.strokeCircle(p.x, p.y, r * 0.82);
          g.fillStyle(p.coreColor, alpha * 0.22);
          g.fillCircle(p.x - r * 0.2, p.y - r * 0.2, r * 0.32);
        } else if (p.kind === "star") {
          const scale = Math.sin(t * Math.PI);
          const outerR = p.size * (0.55 + scale * 0.75);
          const innerR = outerR * 0.22;
          g.fillStyle(p.color, alpha * 0.25);
          g.fillCircle(p.x, p.y, outerR * 0.65);
          drawStarburst(g, p.x, p.y, outerR, innerR, 4, p.rot, p.coreColor, alpha * 0.9);
        }
      }
    }
  };

  // src/scenes/TidelightScene.ts
  var TidelightScene = class extends import_phaser.default.Scene {
    audio;
    saveRecord = {
      schemaVersion: 2,
      bestScore: 0,
      bestWave: 0,
      victories: 0,
      clearedIslands: [],
      islandBestScores: {}
    };
    // Layout geometry
    viewW = 1280;
    viewH = 720;
    boardX = 0;
    boardY = 0;
    boardSize = 490;
    cellSize = 70;
    topReserve = 64;
    bottomReserve = 92;
    // Game State
    screen = "title";
    paused = false;
    islandIndex = 0;
    island = ISLANDS[0];
    pathSet = /* @__PURE__ */ new Set();
    waveIndex = 0;
    score = 0;
    lives = 5;
    maxLives = 5;
    shieldCharges = 0;
    kills = 0;
    hitstopRemaining = 0;
    elapsedTime = 0;
    // Aydan Light Energy & Skills
    lightEnergy = 50;
    maxLightEnergy = 100;
    skillStates = {
      overdrive: { id: "overdrive", cooldownRemaining: 0, activeRemaining: 0 },
      pulse: { id: "pulse", cooldownRemaining: 0, activeRemaining: 0 },
      shield: { id: "shield", cooldownRemaining: 0, activeRemaining: 0 }
    };
    tidePurifiedTimer = 0;
    safeZoneInset = 0;
    // Optics & Upgrades
    lighthouseDir = 0;
    lenses = [];
    trayLenses = [];
    selectedTrayIndex = null;
    selectedLensId = null;
    nextLensSeq = 1;
    upgrades;
    currentBeams = [];
    // Wave & Tide State
    waveTimer = 0;
    spawnIndex = 0;
    enemies = [];
    nextEnemyId = 1;
    boss = null;
    crystals = [];
    shadowTiles = /* @__PURE__ */ new Set();
    safeZoneTiles = /* @__PURE__ */ new Set();
    tideCountdown = 0;
    tideWaveCount = 0;
    waveClearDelay = -1;
    // Visual Layers
    bgImage;
    boardGraphics;
    tideGraphics;
    ambientGlowPool = [];
    entityBaseGraphics;
    beamGraphics;
    particleGraphics;
    vfxGraphics;
    lighthouseSprite;
    lighthouseArrow;
    aydanSprite;
    lensSprites = /* @__PURE__ */ new Map();
    warmupHintRing;
    warmupHintText;
    titleStartZone;
    // In-canvas HUD & Bottom Dock
    hudContainer;
    hudTopBg;
    hudBottomBg;
    hudWaveText;
    hudLivesText;
    hudScoreText;
    hudEnergyText;
    hudObjectiveText;
    hudTideText;
    hudMapBtn;
    hudMuteBtn;
    hudBossBarBg;
    hudBossBarFill;
    hudBossLabel;
    // Skill Dock UI inside HUD
    skillDockGroup;
    passiveBadgeIcon;
    passiveBonusText;
    energyBarBg;
    energyBarFill;
    energyBarLabel;
    skillSlots = [];
    skillDivider;
    // Tray slots inside HUD
    traySlotContainers = [];
    trayHintText;
    // VFX pools & active optic node tracking
    popups = [];
    burstRings = [];
    lightParticles = new LightParticleSystem();
    litLensIds = /* @__PURE__ */ new Set();
    activeCrystalCoords = /* @__PURE__ */ new Set();
    // Drag state
    dragState = null;
    // DOM Overlays
    titlePanel;
    islandPanel;
    islandGrid;
    upgradePanel;
    upgradeGrid;
    endPanel;
    resizeHandler;
    assetsReady = false;
    loadingPanel;
    constructor() {
      super({ key: "TidelightScene" });
    }
    setLoadingUi(pct, statusText) {
      const clamped = Math.max(0, Math.min(100, Math.round(pct)));
      const fill = document.getElementById("loading-bar-fill");
      const pctEl = document.getElementById("loading-pct");
      const statusEl = document.getElementById("loading-status");
      const track = fill?.parentElement;
      if (fill) fill.style.width = `${Math.max(4, clamped)}%`;
      if (pctEl) pctEl.textContent = `${clamped}%`;
      if (statusEl) statusEl.textContent = statusText;
      if (track) track.setAttribute("aria-valuenow", String(clamped));
    }
    preload() {
      this.assetsReady = false;
      this.setLoadingUi(6, "\u6B63\u5728\u52A0\u8F7D\u56DB\u5EA7\u7FA4\u5C9B\u753B\u5377\u4E0E\u7CBE\u7075...");
      this.load.on("progress", (val) => {
        const pct = 6 + val * 84;
        let msg = "\u6B63\u5728\u52A0\u8F7D\u56DB\u5EA7\u7FA4\u5C9B\u753B\u5377\u4E0E\u7CBE\u7075...";
        if (val > 0.45 && val <= 0.78) {
          msg = "\u6B63\u5728\u52A0\u8F7D\u9996\u9886\u52A8\u753B\u4E0E\u6298\u5149\u955C\u7247...";
        } else if (val > 0.78) {
          msg = "\u6B63\u5728\u52A0\u8F7D\u6D77\u57DF\u4E13\u5C5E\u914D\u4E50\u4E0E\u73AF\u5883\u97F3\u6548...";
        }
        this.setLoadingUi(pct, msg);
      });
      this.load.on("loaderror", (file) => {
        console.warn("[Tidelight] Asset load failed:", file?.key, file?.src);
      });
      this.load.image("bg_shoals", "assets/backgrounds/island_sea_bg.png");
      this.load.image("bg_reefs", "assets/backgrounds/island_reef_bg.png");
      this.load.image("bg_altar", "assets/backgrounds/island_altar_bg.png");
      this.load.image("bg_abyss", "assets/backgrounds/island_abyss_bg.png");
      this.load.image("lighthouse", "assets/sprites/lighthouse.png");
      this.load.image("aydan", "assets/sprites/aydan.png");
      this.load.image("light_crystal", "assets/sprites/light_crystal.png");
      this.load.image("shadow_beast", "assets/sprites/shadow_beast.png");
      this.load.image("tide_crab", "assets/sprites/tide_crab.png");
      this.load.image("reef_fiend", "assets/sprites/reef_fiend.png");
      this.load.image("eclipse_wraith", "assets/sprites/eclipse_wraith.png");
      this.load.image("abyssal_leviathan", "assets/sprites/abyssal_leviathan.png");
      this.load.image("icon_skill_overdrive", "assets/icons/skill_overdrive.png");
      this.load.image("icon_skill_pulse", "assets/icons/skill_pulse.png");
      this.load.image("icon_skill_shield", "assets/icons/skill_shield.png");
      this.load.image("icon_skill_passive", "assets/icons/skill_passive.png");
      this.load.spritesheet("lenses_sheet", "assets/sprites/lenses_sheet_8x1.png", {
        frameWidth: 256,
        frameHeight: 256
      });
      this.load.spritesheet("shadow_beast_move", "assets/sprites/shadow_beast_move_8x4.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("tide_crab_move", "assets/sprites/tide_crab_move_8x4.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("reef_fiend_move", "assets/sprites/reef_fiend_move_8x4.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("eclipse_wraith_move", "assets/sprites/eclipse_wraith_move_8x4.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("boss_move", "assets/sprites/abyssal_leviathan_move_8x4.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.audio("bgm_shoals", "assets/audio/bgm_shoals.mp3");
      this.load.audio("bgm_reefs", "assets/audio/bgm_reefs.mp3");
      this.load.audio("bgm_altar", "assets/audio/bgm_altar.mp3");
      this.load.audio("bgm_abyss", "assets/audio/bgm_abyss.mp3");
      this.load.audio("amb_shoals", "assets/audio/amb_shoals.mp3");
      this.load.audio("amb_reefs", "assets/audio/amb_reefs.mp3");
      this.load.audio("amb_altar", "assets/audio/amb_altar.mp3");
      this.load.audio("amb_abyss", "assets/audio/amb_abyss.mp3");
      this.load.audio("click_rotate", "assets/audio/click_rotate.wav");
      this.load.audio("lens_place", "assets/audio/lens_place.wav");
      this.load.audio("lens_reflector", "assets/audio/lens_reflector.wav");
      this.load.audio("lens_splitter", "assets/audio/lens_splitter.wav");
      this.load.audio("lens_amplifier", "assets/audio/lens_amplifier.wav");
      this.load.audio("lens_frost", "assets/audio/lens_frost.wav");
      this.load.audio("lens_burst", "assets/audio/lens_burst.wav");
      this.load.audio("hit_enemy", "assets/audio/hit_enemy.wav");
      this.load.audio("defeat_enemy", "assets/audio/defeat_enemy.wav");
      this.load.audio("frost_freeze", "assets/audio/frost_freeze.wav");
      this.load.audio("burst_explode", "assets/audio/burst_explode.wav");
      this.load.audio("boss_spawn", "assets/audio/boss_spawn.wav");
      this.load.audio("boss_weakpoint", "assets/audio/boss_weakpoint.wav");
      this.load.audio("boss_defeat", "assets/audio/boss_defeat.wav");
      this.load.audio("crystal_burst", "assets/audio/crystal_burst.wav");
      this.load.audio("tide_surge", "assets/audio/tide_surge.wav");
      this.load.audio("upgrade_pick", "assets/audio/upgrade_pick.wav");
      this.load.audio("lighthouse_hit", "assets/audio/lighthouse_hit.wav");
      this.load.audio("skill_overdrive", "assets/audio/skill_overdrive.wav");
      this.load.audio("skill_pulse", "assets/audio/skill_pulse.wav");
      this.load.audio("skill_shield", "assets/audio/skill_shield.wav");
      this.load.audio("skill_denied", "assets/audio/skill_denied.wav");
      this.load.audio("wave_start", "assets/audio/wave_start.wav");
      this.load.audio("island_clear", "assets/audio/island_clear.wav");
    }
    init() {
      this.screen = "title";
      this.paused = false;
      this.islandIndex = 0;
      this.island = ISLANDS[0];
      this.rebuildPathSet();
      this.waveIndex = 0;
      this.score = 0;
      this.lives = 5;
      this.maxLives = 5;
      this.shieldCharges = 0;
      this.kills = 0;
      this.hitstopRemaining = 0;
      this.elapsedTime = 0;
      this.lightEnergy = 50;
      this.maxLightEnergy = 100;
      this.tidePurifiedTimer = 0;
      this.safeZoneInset = 0;
      this.lighthouseDir = 0;
      this.lenses = [];
      this.trayLenses = [];
      this.selectedTrayIndex = null;
      this.selectedLensId = null;
      this.nextLensSeq = 1;
      this.enemies = [];
      this.boss = null;
      this.crystals = [];
      this.shadowTiles.clear();
      this.safeZoneTiles.clear();
      this.popups = [];
      this.burstRings = [];
      this.ambientGlowPool = [];
      this.lightParticles.clear();
      this.litLensIds.clear();
      this.activeCrystalCoords.clear();
      this.lensSprites.clear();
      this.dragState = null;
      this.waveClearDelay = -1;
    }
    rebuildPathSet() {
      this.pathSet = new Set(this.island.enemyPath.map((p) => tileKey(p.col, p.row)));
    }
    create() {
      hideTouchGamepad();
      this.audio = new AudioManager(this);
      this.createAnimations();
      this.createSoftGlowTexture();
      this.bgImage = this.add.image(0, 0, this.island.bgKey).setDepth(0);
      this.boardGraphics = this.add.graphics().setDepth(2);
      this.tideGraphics = this.add.graphics().setDepth(4);
      this.ambientGlowPool = [];
      for (let i = 0; i < 24; i++) {
        const img = this.add.image(0, 0, "glow_soft").setDepth(5.5).setBlendMode(import_phaser.default.BlendModes.ADD).setVisible(false);
        this.ambientGlowPool.push(img);
      }
      this.entityBaseGraphics = this.add.graphics().setDepth(6.5);
      this.beamGraphics = this.add.graphics().setDepth(12).setBlendMode(import_phaser.default.BlendModes.ADD);
      this.particleGraphics = this.add.graphics().setDepth(13).setBlendMode(import_phaser.default.BlendModes.ADD);
      this.vfxGraphics = this.add.graphics().setDepth(18);
      this.lighthouseSprite = this.add.sprite(0, 0, "lighthouse").setDepth(10);
      this.lighthouseArrow = this.add.triangle(0, 0, 0, -10, 18, 0, 0, 10, 16770180, 0.95).setDepth(13.5);
      this.aydanSprite = this.add.sprite(0, 0, "aydan").setDepth(11);
      this.createHud();
      this.bindDomOverlays();
      this.setupInitialTitleScene(false);
      this.computeLayout();
      this.resizeHandler = () => {
        this.scale.resize(window.innerWidth, window.innerHeight);
        this.computeLayout();
      };
      window.addEventListener("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          window.removeEventListener("resize", this.resizeHandler);
        }
        this.audio?.stopAll();
        this.clearDynamicEntities();
      });
      this.bindInput();
      this.bindKeyboard();
      this.registerWindowGameHandle();
      void loadRecords().then((rec) => {
        this.saveRecord = rec;
        this.refreshBestRecordBadge();
      });
      void this.finishPreloadAndRevealTitle();
    }
    async finishPreloadAndRevealTitle() {
      this.setLoadingUi(92, "\u6B63\u5728\u9884\u70ED\u6D77\u56FE\u4E0E\u79D8\u6CD5\u56FE\u6807...");
      const domUrls = [
        "assets/sprites/aydan.png",
        ...ISLANDS.map((isl) => isl.bgThumb),
        ...ISLANDS.map((isl) => isl.bossIcon),
        ...Object.values(LENS_META).map((m) => m.iconImg),
        "assets/icons/upg_compass.png",
        "assets/icons/upg_crystal.png",
        "assets/icons/upg_fivefold.png",
        "assets/icons/upg_flame.png",
        "assets/icons/upg_frost.png",
        "assets/icons/upg_hourglass.png",
        "assets/icons/upg_lantern_shield.png",
        "assets/icons/upg_orb.png",
        "assets/icons/upg_overload.png",
        "assets/icons/upg_scorch.png",
        "assets/icons/upg_sun_spear.png",
        "assets/icons/upg_twin_mirror.png"
      ];
      const uniqueUrls = Array.from(new Set(domUrls));
      let done = 0;
      const total = uniqueUrls.length;
      const loadOne = (url) => new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
          done++;
          this.setLoadingUi(92 + done / total * 8, "\u6B63\u5728\u9884\u70ED\u6D77\u56FE\u4E0E\u79D8\u6CD5\u56FE\u6807...");
          resolve();
        };
        img.onerror = () => {
          done++;
          resolve();
        };
        img.src = url;
      });
      await Promise.race([
        Promise.all(uniqueUrls.map(loadOne)),
        new Promise((resolve) => setTimeout(resolve, 2500))
      ]);
      this.assetsReady = true;
      this.setLoadingUi(100, "\u706F\u5854\u661F\u5149\u5DF2\u5C31\u7EEA\uFF01");
      if (this.loadingPanel) {
        this.loadingPanel.classList.add("hidden");
      }
      if (this.screen === "title" && this.titlePanel) {
        this.titlePanel.classList.remove("hidden");
        this.syncTitleStartZone();
      }
    }
    createAnimations() {
      if (!this.anims.exists("shadow_beast_swim")) {
        this.anims.create({
          key: "shadow_beast_swim",
          frames: this.anims.generateFrameNumbers("shadow_beast_move", { start: 0, end: 22 }),
          frameRate: 10,
          repeat: -1
        });
      }
      if (!this.anims.exists("tide_crab_walk")) {
        this.anims.create({
          key: "tide_crab_walk",
          frames: this.anims.generateFrameNumbers("tide_crab_move", { start: 0, end: 23 }),
          frameRate: 10,
          repeat: -1
        });
      }
      if (!this.anims.exists("reef_fiend_swim")) {
        this.anims.create({
          key: "reef_fiend_swim",
          frames: this.anims.generateFrameNumbers("reef_fiend_move", { start: 0, end: 26 }),
          frameRate: 10,
          repeat: -1
        });
      }
      if (!this.anims.exists("eclipse_wraith_swim")) {
        this.anims.create({
          key: "eclipse_wraith_swim",
          frames: this.anims.generateFrameNumbers("eclipse_wraith_move", { start: 0, end: 27 }),
          frameRate: 10,
          repeat: -1
        });
      }
      if (!this.anims.exists("boss_swim")) {
        this.anims.create({
          key: "boss_swim",
          frames: this.anims.generateFrameNumbers("boss_move", { start: 0, end: 23 }),
          frameRate: 10,
          repeat: -1
        });
      }
    }
    createSoftGlowTexture() {
      if (this.textures.exists("glow_soft")) return;
      const canvasTex = this.textures.createCanvas("glow_soft", 128, 128);
      if (!canvasTex) return;
      const ctx = canvasTex.getContext();
      const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
      grad.addColorStop(0, "rgba(255, 255, 255, 1)");
      grad.addColorStop(0.28, "rgba(255, 255, 255, 0.58)");
      grad.addColorStop(0.62, "rgba(255, 255, 255, 0.16)");
      grad.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 128, 128);
      canvasTex.refresh();
    }
    createHud() {
      const fontFamily = "'SpectralTitle', 'WenQuanYi Zen Hei', 'PingFang SC', 'Microsoft YaHei', sans-serif";
      const bodyFont = "'SpectralBody', 'WenQuanYi Zen Hei', 'PingFang SC', 'Microsoft YaHei', sans-serif";
      this.hudContainer = this.add.container(0, 0).setDepth(30);
      this.hudTopBg = this.add.graphics();
      this.hudBottomBg = this.add.graphics();
      this.hudWaveText = this.add.text(0, 0, "\u6C89\u7720\u6D45\u6EE9 \xB7 1/4", {
        fontFamily,
        fontSize: "17px",
        fontStyle: "bold",
        color: "#ffd97a",
        stroke: "#081020",
        strokeThickness: 4
      });
      this.hudLivesText = this.add.text(0, 0, "\u2764 5/5", {
        fontFamily,
        fontSize: "16px",
        fontStyle: "bold",
        color: "#ff968a",
        stroke: "#081020",
        strokeThickness: 4
      });
      this.hudScoreText = this.add.text(0, 0, "\u79EF\u5206 0", {
        fontFamily,
        fontSize: "15px",
        color: "#f5ebd1",
        stroke: "#081020",
        strokeThickness: 4
      });
      this.hudEnergyText = this.add.text(0, 0, "\u26A1\u6298\u5C04 6", {
        fontFamily,
        fontSize: "14px",
        color: "#8ce6ff",
        stroke: "#081020",
        strokeThickness: 3
      });
      this.hudObjectiveText = this.add.text(0, 0, "", {
        fontFamily: bodyFont,
        fontSize: "14px",
        fontStyle: "bold",
        color: "#fff1c9",
        stroke: "#081020",
        strokeThickness: 4,
        align: "center"
      }).setOrigin(0.5, 0.5);
      this.hudTideText = this.add.text(0, 0, "", {
        fontFamily: bodyFont,
        fontSize: "13px",
        fontStyle: "bold",
        color: "#9fd8ff",
        stroke: "#071124",
        strokeThickness: 3
      }).setOrigin(0.5, 0.5);
      this.hudMapBtn = this.add.text(0, 0, "\u{1F5FA}\uFE0F \u6D77\u56FE", {
        fontFamily: bodyFont,
        fontSize: "13px",
        color: "#ffe8a8",
        backgroundColor: "#17294b",
        padding: { x: 9, y: 5 }
      }).setOrigin(1, 0.5);
      this.hudMapBtn.on("pointerdown", () => {
        if (this.screen !== "playing") return;
        this.audio.unlockAndStartBgm();
        this.audio.play("click_rotate", 0.55);
        this.openIslandSelect(true);
      });
      this.hudMuteBtn = this.add.text(0, 0, "\u{1F50A} \u97F3\u6548", {
        fontFamily: bodyFont,
        fontSize: "13px",
        color: "#f7eed6",
        backgroundColor: "#152544",
        padding: { x: 9, y: 5 }
      }).setOrigin(1, 0.5);
      this.hudMuteBtn.on("pointerdown", () => {
        this.audio.unlockAndStartBgm();
        const muted = this.audio.toggleMute();
        this.hudMuteBtn.setText(muted ? "\u{1F507} \u9759\u97F3" : "\u{1F50A} \u97F3\u6548");
      });
      this.hudBossBarBg = this.add.rectangle(0, 0, 280, 14, 725540, 0.92).setStrokeStyle(1.5, 14247679, 0.8).setVisible(false);
      this.hudBossBarFill = this.add.rectangle(0, 0, 276, 10, 15226313, 1).setOrigin(0, 0.5).setVisible(false);
      this.hudBossLabel = this.add.text(0, 0, "\u6DF1\u6E0A\u6F6E\u7075", {
        fontFamily,
        fontSize: "13px",
        fontStyle: "bold",
        color: "#ffd0ff",
        stroke: "#081020",
        strokeThickness: 3
      }).setOrigin(0.5, 1).setVisible(false);
      this.skillDockGroup = this.add.container(0, 0);
      this.passiveBadgeIcon = this.add.image(0, 0, "icon_skill_passive").setDisplaySize(34, 34);
      this.passiveBonusText = this.add.text(0, 0, "\u5171\u9E23 +6%", {
        fontFamily: bodyFont,
        fontSize: "11px",
        fontStyle: "bold",
        color: "#ffe38e",
        stroke: "#070d1b",
        strokeThickness: 3
      }).setOrigin(0.5, 0.5);
      this.energyBarBg = this.add.rectangle(0, 0, 108, 12, 660262, 0.95).setStrokeStyle(1.4, 15776860, 0.7);
      this.energyBarFill = this.add.rectangle(0, 0, 54, 8, 16765527, 1).setOrigin(0, 0.5);
      this.energyBarLabel = this.add.text(0, 0, "\u26A1 50/100", {
        fontFamily,
        fontSize: "11px",
        fontStyle: "bold",
        color: "#fff5d4",
        stroke: "#070d1b",
        strokeThickness: 3
      }).setOrigin(0.5, 0.5);
      this.skillDockGroup.add([
        this.passiveBadgeIcon,
        this.passiveBonusText,
        this.energyBarBg,
        this.energyBarFill,
        this.energyBarLabel
      ]);
      this.skillSlots = [];
      for (const cfg of AYDAN_SKILLS) {
        const container = this.add.container(0, 0);
        const bg = this.add.rectangle(0, 0, 54, 64, 1451590, 0.96).setStrokeStyle(1.8, cfg.color, 0.85);
        const iconKey = `icon_skill_${cfg.id}`;
        const icon = this.add.image(0, -6, iconKey).setDisplaySize(38, 38);
        const cdMask = this.add.rectangle(0, -6, 38, 38, 330262, 0.72).setVisible(false);
        const cdText = this.add.text(0, -6, "", {
          fontFamily,
          fontSize: "14px",
          fontStyle: "bold",
          color: "#ffffff",
          stroke: "#050a16",
          strokeThickness: 4
        }).setOrigin(0.5, 0.5).setVisible(false);
        const keyBadge = this.add.text(-23, -29, cfg.hotkey, {
          fontFamily,
          fontSize: "10px",
          fontStyle: "bold",
          color: "#1b1104",
          backgroundColor: "#ffd97a",
          padding: { x: 4, y: 1 }
        }).setOrigin(0, 0);
        const costText = this.add.text(23, -29, `${cfg.cost}\u26A1`, {
          fontFamily,
          fontSize: "10px",
          fontStyle: "bold",
          color: "#ffe99c",
          stroke: "#070d1b",
          strokeThickness: 3
        }).setOrigin(1, 0);
        const nameText = this.add.text(0, 22, cfg.shortName, {
          fontFamily: bodyFont,
          fontSize: "11.5px",
          fontStyle: "bold",
          color: "#f5ebd1",
          stroke: "#070d1b",
          strokeThickness: 3
        }).setOrigin(0.5, 0.5);
        bg.setInteractive({ useHandCursor: true });
        bg.on("pointerdown", () => {
          if (this.screen !== "playing") return;
          this.audio.unlockAndStartBgm();
          this.activateSkill(cfg.id);
        });
        container.add([bg, icon, cdMask, cdText, keyBadge, costText, nameText]);
        this.skillDockGroup.add(container);
        this.skillSlots.push({ cfg, container, bg, icon, cdMask, cdText, costText, nameText, keyBadge });
      }
      this.skillDivider = this.add.rectangle(0, 0, 2, 54, 15776860, 0.35);
      this.trayHintText = this.add.text(0, 0, "\u955C\u7247\u5E93\uFF1A\u62D6\u62FD\uFF08\u6216\u70B9\u9009\u7A7A\u5730\uFF09\u90E8\u7F72", {
        fontFamily: bodyFont,
        fontSize: "12px",
        color: "#c8d7ee",
        stroke: "#070e1c",
        strokeThickness: 3
      }).setOrigin(0.5, 0.5);
      this.hudContainer.add([
        this.hudTopBg,
        this.hudBottomBg,
        this.hudWaveText,
        this.hudLivesText,
        this.hudScoreText,
        this.hudEnergyText,
        this.hudObjectiveText,
        this.hudTideText,
        this.hudMapBtn,
        this.hudMuteBtn,
        this.hudBossBarBg,
        this.hudBossBarFill,
        this.hudBossLabel,
        this.skillDockGroup,
        this.skillDivider,
        this.trayHintText
      ]);
      this.hudContainer.setScrollFactor(0, 0, true);
    }
    bindDomOverlays() {
      this.loadingPanel = document.getElementById("loading-panel");
      this.titlePanel = document.getElementById("title-panel");
      this.islandPanel = document.getElementById("island-panel");
      this.islandGrid = document.getElementById("island-grid");
      this.upgradePanel = document.getElementById("upgrade-panel");
      this.upgradeGrid = document.getElementById("upgrade-grid");
      this.endPanel = document.getElementById("end-panel");
      const startBtn = document.getElementById("start-btn");
      startBtn.onclick = () => {
        this.audio.unlockAndStartBgm();
        this.audio.play("upgrade_pick", 0.65);
        this.startNewRun(0, false);
      };
      const selectIslandBtn = document.getElementById("select-island-btn");
      selectIslandBtn.onclick = () => {
        this.audio.unlockAndStartBgm();
        this.audio.play("click_rotate", 0.6);
        this.openIslandSelect(false);
      };
      const islandBackBtn = document.getElementById("island-back-btn");
      islandBackBtn.onclick = () => {
        this.audio.play("click_rotate", 0.55);
        this.islandPanel.classList.add("hidden");
        if (this.screen === "island_select") {
          if (this.lenses.length > 0 && this.waveTimer > 0 && this.lives > 0) {
            this.screen = "playing";
            this.hudContainer.setVisible(true);
          } else {
            this.screen = "title";
            this.titlePanel.classList.remove("hidden");
            this.syncTitleStartZone();
          }
        }
      };
      const nextIslandBtn = document.getElementById("next-island-btn");
      nextIslandBtn.onclick = () => {
        this.audio.unlockAndStartBgm();
        this.audio.play("upgrade_pick", 0.7);
        const nextIdx = Math.min(ISLANDS.length - 1, this.islandIndex + 1);
        this.startNewRun(nextIdx, true);
      };
      const restartBtn = document.getElementById("restart-btn");
      restartBtn.onclick = () => {
        this.audio.unlockAndStartBgm();
        this.audio.play("upgrade_pick", 0.65);
        this.startNewRun(this.islandIndex, false);
      };
      const endMapBtn = document.getElementById("end-map-btn");
      endMapBtn.onclick = () => {
        this.audio.play("click_rotate", 0.6);
        this.endPanel.classList.add("hidden");
        this.openIslandSelect(false);
      };
    }
    openIslandSelect(fromPlaying) {
      this.screen = "island_select";
      this.titlePanel.classList.add("hidden");
      this.upgradePanel.classList.add("hidden");
      this.endPanel.classList.add("hidden");
      if (this.titleStartZone) {
        this.titleStartZone.destroy();
        this.titleStartZone = void 0;
      }
      this.islandPanel.classList.remove("hidden");
      const backBtn = document.getElementById("island-back-btn");
      backBtn.textContent = fromPlaying ? "\u8FD4\u56DE\u5B88\u536B" : "\u8FD4\u56DE\u5C01\u9762";
      this.islandGrid.innerHTML = "";
      for (const isl of ISLANDS) {
        const card = document.createElement("button");
        card.type = "button";
        card.className = "island-card";
        const stars = "\u2605".repeat(isl.difficultyStars) + "\u2606".repeat(4 - isl.difficultyStars);
        const isCleared = this.saveRecord.clearedIslands.includes(isl.id);
        const best = this.saveRecord.islandBestScores[isl.id] ?? 0;
        card.innerHTML = `
        <div class="island-thumb-wrap">
          <img class="island-thumb" src="${isl.bgThumb}" alt="${isl.name}">
          <img class="island-boss-badge" src="${isl.bossIcon}" alt="${isl.bossDisplayName}">
        </div>
        <div class="island-info">
          <div class="island-top-row">
            <h3 class="island-name">${isl.name}</h3>
            <span class="island-stars">${stars}</span>
          </div>
          <div class="island-sub">${isl.subtitle} \xB7 ${isl.waves.length}\u6CE2 \xB7 \u9996\u9886\u3010${isl.bossDisplayName}\u3011</div>
          <p class="island-desc">${isl.desc}</p>
          <div class="island-meta-row">
            <span class="island-pill">${isl.lighthousePos.col === 3 ? "\u4E2D\u592E\u661F\u575B\u706F\u5854" : "\u897F\u5CB8\u5B88\u671B\u706F\u5854"}</span>
            ${isCleared ? '<span class="island-pill cleared">\u2713 \u5DF2\u91CD\u71C3</span>' : '<span class="island-pill">\u672A\u70B9\u4EAE</span>'}
            ${best > 0 ? `<span class="island-pill">\u6700\u9AD8 ${best} \u5206</span>` : ""}
          </div>
        </div>
      `;
        card.onclick = () => {
          this.audio.unlockAndStartBgm();
          this.audio.play("upgrade_pick", 0.7);
          this.islandPanel.classList.add("hidden");
          this.startNewRun(isl.index, false);
        };
        this.islandGrid.appendChild(card);
      }
    }
    refreshBestRecordBadge() {
      const el = document.getElementById("best-record");
      if (!el) return;
      const clearedCount = this.saveRecord.clearedIslands.length;
      if (this.saveRecord.bestScore > 0 || clearedCount > 0) {
        el.textContent = `\u6700\u9AD8\u79EF\u5206 ${this.saveRecord.bestScore} \xB7 \u5DF2\u91CD\u71C3\u5C9B\u5C7F ${clearedCount}/${ISLANDS.length}`;
      } else {
        el.textContent = "";
      }
    }
    setupInitialTitleScene(revealNow = true) {
      this.islandIndex = 0;
      this.island = ISLANDS[0];
      this.rebuildPathSet();
      this.resetRunState(false);
      this.screen = "title";
      this.lighthouseSprite.removeInteractive();
      this.hudMuteBtn.removeInteractive();
      this.hudMapBtn.removeInteractive();
      if (revealNow) {
        this.loadingPanel?.classList.add("hidden");
        this.titlePanel.classList.remove("hidden");
      } else {
        this.titlePanel.classList.add("hidden");
      }
      this.islandPanel.classList.add("hidden");
      this.upgradePanel.classList.add("hidden");
      this.endPanel.classList.add("hidden");
      this.hudContainer.setVisible(false);
      this.audio.setIsland(this.island.id, false);
      this.syncTitleStartZone();
      this.setupWave(0, true);
    }
    syncTitleStartZone() {
      if (this.screen !== "title") {
        if (this.titleStartZone) {
          this.titleStartZone.destroy();
          this.titleStartZone = void 0;
        }
        return;
      }
      const btn = document.getElementById("start-btn");
      if (!btn) return;
      const rect = btn.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.5;
      if (!this.titleStartZone) {
        this.titleStartZone = this.add.zone(cx, cy, rect.width, rect.height).setInteractive({ useHandCursor: true }).setDepth(1);
        this.titleStartZone.on("pointerdown", () => {
          if (this.screen === "title") {
            this.audio.unlockAndStartBgm();
            this.audio.play("upgrade_pick", 0.65);
            this.startNewRun(0, false);
          }
        });
      } else {
        this.titleStartZone.setPosition(cx, cy).setSize(rect.width, rect.height);
      }
    }
    resetRunState(carryCampaignScore) {
      this.clearDynamicEntities();
      if (!carryCampaignScore) {
        this.score = 0;
        this.kills = 0;
      }
      this.lives = 5;
      this.maxLives = 5;
      this.shieldCharges = 0;
      this.waveIndex = 0;
      this.lighthouseDir = this.island.initialLighthouseDir;
      this.hitstopRemaining = 0;
      this.selectedTrayIndex = null;
      this.selectedLensId = null;
      this.trayLenses = [...this.island.starterTray];
      this.shadowTiles.clear();
      this.safeZoneTiles.clear();
      this.safeZoneInset = 0;
      this.waveClearDelay = -1;
      this.tidePurifiedTimer = 0;
      this.maxLightEnergy = 100;
      this.lightEnergy = 55;
      this.skillStates = {
        overdrive: { id: "overdrive", cooldownRemaining: 0, activeRemaining: 0 },
        pulse: { id: "pulse", cooldownRemaining: 0, activeRemaining: 0 },
        shield: { id: "shield", cooldownRemaining: 0, activeRemaining: 0 }
      };
      this.upgrades = {
        beamBaseDps: 46 + this.islandIndex * 4,
        maxEnergy: 6 + (this.islandIndex >= 2 ? 1 : 0),
        splitterRetention: 0.78,
        splitterExtraBranches: false,
        amplifierBoost: 1.85,
        frostDuration: 2.3,
        burstRadiusCells: 1.45,
        burstDamage: 34,
        burstCooldownMult: 1,
        pierceShadowTiles: false,
        crystalShockwaveBonus: 1,
        crystalRadiusCells: 2.25,
        crystalChargeRateMult: 1,
        crystalCooldownMult: 1,
        nodeScorchDps: 0,
        nodeFrostAura: false,
        weakPointChargeMult: 1,
        maxLightEnergy: 100,
        lightEnergyGainMult: 1,
        skillCooldownMult: 1,
        passivePerLensBonus: 0.06,
        overdriveBonusDuration: 0,
        takenIds: /* @__PURE__ */ new Set(),
        takenTitles: [],
        addLensToTray: (type) => {
          this.trayLenses.push(type);
          this.rebuildTraySlots();
        },
        healLighthouse: (amount) => {
          this.lives = Math.min(this.maxLives, this.lives + amount);
        },
        grantLightEnergy: (amount) => {
          this.maxLightEnergy = this.upgrades.maxLightEnergy;
          this.lightEnergy = Math.min(this.maxLightEnergy, this.lightEnergy + amount);
        }
      };
      this.lightParticles.clear();
      this.lenses = this.island.starterLenses.map((spec) => ({
        id: `lens_${this.nextLensSeq++}`,
        type: spec.type,
        col: spec.col,
        row: spec.row,
        dir: spec.dir
      }));
      if (this.bgImage) {
        this.bgImage.setTexture(this.island.bgKey);
      }
      this.syncLensSprites();
      this.rebuildTraySlots();
    }
    startNewRun(islandIdx = 0, carryCampaignScore = false) {
      this.islandIndex = Math.max(0, Math.min(ISLANDS.length - 1, islandIdx));
      this.island = ISLANDS[this.islandIndex];
      this.rebuildPathSet();
      this.loadingPanel?.classList.add("hidden");
      this.titlePanel.classList.add("hidden");
      this.islandPanel.classList.add("hidden");
      this.upgradePanel.classList.add("hidden");
      this.endPanel.classList.add("hidden");
      this.hudContainer.setVisible(true);
      if (this.titleStartZone) {
        this.titleStartZone.destroy();
        this.titleStartZone = void 0;
      }
      this.lighthouseSprite.setInteractive({ useHandCursor: true });
      this.hudMuteBtn.setInteractive({ useHandCursor: true });
      this.hudMapBtn.setInteractive({ useHandCursor: true });
      this.resetRunState(carryCampaignScore);
      this.screen = "playing";
      this.audio.setIsland(this.island.id, false);
      this.setupWave(0, false);
      this.computeLayout();
    }
    clearDynamicEntities() {
      for (const e of this.enemies) {
        e.sprite.destroy();
        e.hpBarBg.destroy();
        e.hpBarFill.destroy();
      }
      this.enemies = [];
      if (this.boss) {
        this.boss.sprite.destroy();
        for (const wp of this.boss.weakPoints) {
          wp.ring.destroy();
          wp.core.destroy();
        }
        this.boss = null;
      }
      for (const c of this.crystals) {
        c.sprite.destroy();
        c.ring.destroy();
      }
      this.crystals = [];
      for (const sp of this.lensSprites.values()) {
        sp.destroy();
      }
      this.lensSprites.clear();
      for (const p of this.popups) {
        p.text.destroy();
      }
      this.popups = [];
      if (this.warmupHintRing) {
        this.warmupHintRing.destroy();
        this.warmupHintRing = void 0;
      }
      if (this.warmupHintText) {
        this.warmupHintText.destroy();
        this.warmupHintText = void 0;
      }
    }
    setupWave(idx, previewOnly) {
      this.waveIndex = idx;
      const cfg = this.island.waves[idx];
      this.waveTimer = 0;
      this.spawnIndex = 0;
      this.waveClearDelay = -1;
      this.shadowTiles.clear();
      this.safeZoneTiles.clear();
      this.safeZoneInset = 0;
      this.tideCountdown = cfg.hasTideEvent ? cfg.tideIntervalSec ?? 10 : 0;
      this.tideWaveCount = 0;
      for (const e of this.enemies) {
        e.sprite.destroy();
        e.hpBarBg.destroy();
        e.hpBarFill.destroy();
      }
      this.enemies = [];
      if (this.boss) {
        this.boss.sprite.destroy();
        for (const wp of this.boss.weakPoints) {
          wp.ring.destroy();
          wp.core.destroy();
        }
        this.boss = null;
      }
      for (const c of this.crystals) {
        c.sprite.destroy();
        c.ring.destroy();
      }
      this.crystals = [];
      if (this.warmupHintRing) {
        this.warmupHintRing.destroy();
        this.warmupHintRing = void 0;
      }
      if (this.warmupHintText) {
        this.warmupHintText.destroy();
        this.warmupHintText = void 0;
      }
      for (const pos of cfg.crystals) {
        const sprite = this.add.sprite(0, 0, "light_crystal").setDepth(8);
        const ring = this.add.circle(0, 0, 26, 16765545, 0.14).setStrokeStyle(2, 16770184, 0.75).setDepth(7);
        this.crystals.push({
          col: pos.col,
          row: pos.row,
          sprite,
          ring,
          charge: 0,
          cooldown: 0,
          isWarmupTarget: Boolean(cfg.isWarmup)
        });
      }
      if (cfg.isWarmup && !previewOnly) {
        this.warmupHintRing = this.add.circle(0, 0, 32, 16769149, 0.1).setStrokeStyle(3, 16769658, 0.95).setDepth(15);
        this.warmupHintText = this.add.text(0, 0, "\u70B9\u51FB\u65CB\u8F6C 3 \u6B21 \u2192 \u7784\u51C6\u53F3\u4E0B\u65B9\u6676\u7891", {
          fontFamily: "'SpectralBody', 'WenQuanYi Zen Hei', 'PingFang SC', sans-serif",
          fontSize: "13px",
          fontStyle: "bold",
          color: "#fff4cf",
          backgroundColor: "#132445",
          padding: { x: 8, y: 4 }
        }).setOrigin(0.5, 1).setDepth(22);
      }
      if (cfg.isBoss && !previewOnly) {
        this.spawnBoss(cfg);
        this.audio.setBossIntensity(true);
        this.audio.duckBriefly(600, 0.55);
        this.audio.play("boss_spawn", 0.8);
      } else if (!previewOnly) {
        this.audio.setBossIntensity(false);
        if (!cfg.isWarmup) {
          this.audio.play("wave_start", 0.45);
        }
      }
      if (this.islandIndex === 0 && idx === 1 && !previewOnly && this.lenses.length === 1 && this.trayLenses.length === 0) {
        this.trayLenses.push("reflector");
        this.rebuildTraySlots();
      }
      this.recomputeBeams();
      if (!previewOnly && this.boardSize > 0) {
        this.computeLayout();
      } else {
        this.positionBoardEntities();
      }
      this.updateHudTexts();
    }
    spawnBoss(cfg) {
      const kind = cfg.bossKind ?? "abyssal_leviathan";
      const bossName = cfg.bossName ?? "\u6DF1\u6E0A\u6F6E\u7075";
      const bossHp = cfg.bossHp ?? 1200;
      let spriteKey = "abyssal_leviathan";
      let animKey = "boss_swim";
      if (kind === "tide_crab_king") {
        spriteKey = "tide_crab";
        animKey = "tide_crab_walk";
      } else if (kind === "reef_fiend") {
        spriteKey = "reef_fiend";
        animKey = "reef_fiend_swim";
      } else if (kind === "eclipse_wraith") {
        spriteKey = "eclipse_wraith";
        animKey = "eclipse_wraith_swim";
      }
      const sprite = this.add.sprite(0, 0, spriteKey).setDepth(11);
      sprite.play(animKey);
      const wpDefs = kind === "tide_crab_king" ? [
        { offsetCol: -0.35, offsetRow: -0.38, rRing: 15, rCore: 6.5 },
        { offsetCol: -0.35, offsetRow: 0.38, rRing: 15, rCore: 6.5 }
      ] : [
        { offsetCol: -0.45, offsetRow: 0, rRing: 16, rCore: 7 },
        { offsetCol: 0.1, offsetRow: -0.72, rRing: 14, rCore: 6 },
        { offsetCol: 0.1, offsetRow: 0.72, rRing: 14, rCore: 6 }
      ];
      const weakPoints = wpDefs.map((w, idx) => ({
        id: idx,
        offsetCol: w.offsetCol,
        offsetRow: w.offsetRow,
        charge: 0,
        cooldown: 0,
        ring: this.add.circle(0, 0, w.rRing, 16763972, 0.2).setStrokeStyle(2.5, 16770170, 0.95).setDepth(14),
        core: this.add.circle(0, 0, w.rCore, 16738016, 1).setDepth(15)
      }));
      this.boss = {
        kind,
        name: bossName,
        sprite,
        col: 5.5,
        row: 3,
        dirY: 1,
        hp: bossHp,
        maxHp: bossHp,
        weakPoints,
        hitFlashTimer: 0,
        dmgPopupTimer: 0,
        dmgPopupAccum: 0
      };
    }
    spawnEnemy(kind, hp, speed, reward) {
      const tex = kind === "shadow_beast" ? "shadow_beast" : "tide_crab";
      const anim = kind === "shadow_beast" ? "shadow_beast_swim" : "tide_crab_walk";
      const sprite = this.add.sprite(0, 0, tex).setDepth(10);
      sprite.play(anim);
      const hpBarBg = this.add.rectangle(0, 0, 36, 5, 659228, 0.9).setDepth(16);
      const hpBarFill = this.add.rectangle(0, 0, 34, 3, 16740220, 1).setOrigin(0, 0.5).setDepth(17);
      const entity = {
        id: this.nextEnemyId++,
        kind,
        sprite,
        hpBarBg,
        hpBarFill,
        pathIndex: 0,
        hp,
        maxHp: hp,
        baseSpeed: speed,
        reward,
        frostTimer: 0,
        frostAccum: 0,
        frozenTimer: 0,
        burstCooldown: 0,
        hitFlashTimer: 0,
        dmgPopupTimer: 0,
        dmgPopupAccum: 0
      };
      this.enemies.push(entity);
      this.updateEnemyVisualTransform(entity);
    }
    syncLensSprites() {
      const activeIds = new Set(this.lenses.map((l) => l.id));
      for (const [id, sp] of this.lensSprites.entries()) {
        if (!activeIds.has(id)) {
          sp.destroy();
          this.lensSprites.delete(id);
        }
      }
      for (const lens of this.lenses) {
        let sp = this.lensSprites.get(lens.id);
        const frame = LENS_META[lens.type].frame;
        if (!sp) {
          sp = this.add.sprite(0, 0, "lenses_sheet", frame).setDepth(9);
          this.lensSprites.set(lens.id, sp);
        } else {
          sp.setFrame(frame);
        }
        const pos = this.gridToWorld(lens.col, lens.row);
        sp.setPosition(pos.x, pos.y);
        const scale = this.cellSize * 0.84 / 256;
        sp.setScale(scale);
        sp.setRotation(DIR_VECTORS[lens.dir].angleRad + Math.PI * 0.5);
      }
    }
    rebuildTraySlots() {
      for (const c of this.traySlotContainers) {
        c.destroy();
      }
      this.traySlotContainers = [];
      const fontBody = "'SpectralBody', 'WenQuanYi Zen Hei', 'PingFang SC', sans-serif";
      this.trayLenses.forEach((lensType, idx) => {
        const meta = LENS_META[lensType];
        const container = this.add.container(0, 0).setDepth(32);
        const selected = this.selectedTrayIndex === idx;
        const bg = this.add.rectangle(0, 0, 54, 62, 1385796, 0.96).setStrokeStyle(2, selected ? 16769656 : meta.color, selected ? 1 : 0.72);
        const icon = this.add.sprite(0, -6, "lenses_sheet", meta.frame).setScale(38 / 256);
        const label = this.add.text(0, 21, meta.name, {
          fontFamily: fontBody,
          fontSize: "11px",
          fontStyle: "bold",
          color: "#f5ebd1",
          stroke: "#070d1b",
          strokeThickness: 3
        }).setOrigin(0.5, 0.5);
        bg.setInteractive({ useHandCursor: true });
        bg.on("pointerdown", (pointer) => {
          if (this.screen !== "playing") return;
          this.audio.unlockAndStartBgm();
          this.selectedTrayIndex = this.selectedTrayIndex === idx ? null : idx;
          this.dragState = {
            active: true,
            moved: false,
            source: "tray",
            trayIdx: idx,
            lensType,
            origCol: -1,
            origRow: -1,
            startX: pointer.x,
            startY: pointer.y
          };
          this.rebuildTraySlots();
          this.drawBoard();
        });
        container.add([bg, icon, label]);
        container.setScrollFactor(0, 0, true);
        this.traySlotContainers.push(container);
      });
      if (this.boardSize > 0) {
        this.layoutBottomDock();
      }
    }
    gainLightEnergy(rawAmount) {
      const mult = this.upgrades?.lightEnergyGainMult ?? 1;
      this.maxLightEnergy = this.upgrades?.maxLightEnergy ?? 100;
      this.lightEnergy = Math.min(this.maxLightEnergy, this.lightEnergy + rawAmount * mult);
    }
    activateSkill(skillId) {
      if (this.screen !== "playing") return false;
      const cfg = AYDAN_SKILLS.find((s) => s.id === skillId);
      const st = this.skillStates[skillId];
      if (!cfg || !st) return false;
      if (st.cooldownRemaining > 0.05) {
        this.audio.play("skill_denied", 0.45, 120);
        this.spawnFloatingPopup(this.aydanSprite.x, this.aydanSprite.y - 26, `${cfg.name}\u51B7\u5374\u4E2D`, "#9eb7d8");
        return false;
      }
      if (this.lightEnergy < cfg.cost) {
        this.audio.play("skill_denied", 0.45, 120);
        this.spawnFloatingPopup(this.aydanSprite.x, this.aydanSprite.y - 26, "\u5149\u80FD\u4E0D\u8DB3!", "#ff968a");
        return false;
      }
      this.lightEnergy -= cfg.cost;
      st.cooldownRemaining = cfg.cooldownSec * (this.upgrades?.skillCooldownMult ?? 1);
      this.tweens.add({
        targets: this.aydanSprite,
        scaleX: this.aydanSprite.scaleX * 1.18,
        scaleY: this.aydanSprite.scaleY * 1.18,
        duration: 110,
        yoyo: true
      });
      this.lightParticles.spawnRefractionBurst(
        this.aydanSprite.x - this.cellSize * 0.14,
        this.aydanSprite.y + this.cellSize * 0.1,
        cfg.color,
        12
      );
      if (skillId === "overdrive") {
        st.activeRemaining = cfg.durationSec + (this.upgrades?.overdriveBonusDuration ?? 0);
        this.audio.duckBriefly(520, 0.5);
        this.audio.play("skill_overdrive", 0.82);
        this.burstRings.push({
          x: this.aydanSprite.x,
          y: this.aydanSprite.y,
          radius: 10,
          maxRadius: this.cellSize * 1.8,
          color: 16766308,
          life: 0.45,
          maxLife: 0.45
        });
        this.spawnFloatingPopup(this.boardX + this.boardSize * 0.5, this.boardY + 26, "\u2726 \u963F\u6F88\u65BD\u653E\uFF1A\u5149\u675F\u8FC7\u8F7D\uFF01", "#ffe680");
      } else if (skillId === "pulse") {
        this.audio.duckBriefly(520, 0.48);
        this.audio.play("skill_pulse", 0.84);
        this.shadowTiles.clear();
        this.safeZoneTiles.clear();
        this.safeZoneInset = 0;
        this.tidePurifiedTimer = 8;
        const emitters = [
          this.gridToWorld(this.island.lighthousePos.col, this.island.lighthousePos.row)
        ];
        for (const l of this.lenses) {
          if (this.litLensIds.has(l.id)) {
            emitters.push(this.gridToWorld(l.col, l.row));
          }
        }
        const pulseRad = this.cellSize * 1.85;
        const pulseRadSq = pulseRad * pulseRad;
        const hitEnemyIds = /* @__PURE__ */ new Set();
        for (const em of emitters) {
          this.burstRings.push({
            x: em.x,
            y: em.y,
            radius: 8,
            maxRadius: pulseRad,
            color: 7268351,
            life: 0.44,
            maxLife: 0.44
          });
          this.lightParticles.spawnRefractionBurst(em.x, em.y, 8122111, 12);
          for (const e of this.enemies) {
            if (hitEnemyIds.has(e.id)) continue;
            const dx = e.sprite.x - em.x;
            const dy = e.sprite.y - em.y;
            if (dx * dx + dy * dy <= pulseRadSq) {
              hitEnemyIds.add(e.id);
              e.hp -= 105;
              e.frostTimer = Math.max(e.frostTimer, 2.5);
              e.pathIndex = Math.max(0, e.pathIndex - 0.35);
              e.hitFlashTimer = 0.1;
              e.sprite.setTint(10220799).setTintMode(import_phaser.default.TintModes.FILL);
            }
          }
        }
        for (let i = this.enemies.length - 1; i >= 0; i--) {
          if (this.enemies[i].hp <= 0) {
            const e = this.enemies[i];
            this.score += e.reward;
            this.kills += 1;
            this.gainLightEnergy(6);
            this.lightParticles.spawnRefractionBurst(e.sprite.x, e.sprite.y, 16769154, 8);
            this.destroyEnemy(i, true);
          }
        }
        if (this.boss) {
          this.boss.hp -= 130;
          this.boss.hitFlashTimer = 0.1;
          this.boss.sprite.setTint(10220799).setTintMode(import_phaser.default.TintModes.FILL);
        }
        this.recomputeBeams();
        this.spawnFloatingPopup(this.boardX + this.boardSize * 0.5, this.boardY + 26, "\u2726 \u6298\u5C04\u8109\u51B2\uFF1A\u6697\u5F71\u5DF2\u51C0\u5316\uFF01", "#8ef4ff");
      } else if (skillId === "shield") {
        st.activeRemaining = cfg.durationSec;
        this.audio.duckBriefly(480, 0.52);
        this.audio.play("skill_shield", 0.82);
        if (this.lives < this.maxLives) {
          this.lives = Math.min(this.maxLives, this.lives + 1);
        } else {
          this.shieldCharges = Math.min(3, this.shieldCharges + 1);
        }
        const lh = this.gridToWorld(this.island.lighthousePos.col, this.island.lighthousePos.row);
        this.burstRings.push({
          x: lh.x,
          y: lh.y,
          radius: 12,
          maxRadius: this.cellSize * 2.5,
          color: 10942392,
          life: 0.52,
          maxLife: 0.52
        });
        this.lightParticles.spawnRefractionBurst(lh.x, lh.y, 10942392, 16);
        this.spawnFloatingPopup(lh.x, lh.y - 28, "\u2726 \u5723\u5149\u62A4\u76FE\u5DF2\u5C55\u5F00\uFF01", "#a6f7b8");
      }
      this.updateSkillDockUi();
      return true;
    }
    updateSkillDockUi() {
      const activeLensCount = this.litLensIds.size;
      const bonusPct = Math.round(activeLensCount * (this.upgrades?.passivePerLensBonus ?? 0.06) * 100);
      this.passiveBonusText.setText(`\u5171\u9E23 +${bonusPct}%`);
      const ratio = Math.max(0, Math.min(1, this.lightEnergy / Math.max(1, this.maxLightEnergy)));
      const barInnerW = Math.max(2, Math.round((this.energyBarBg.width - 4) * ratio));
      this.energyBarFill.setSize(barInnerW, 8);
      this.energyBarLabel.setText(`\u26A1 ${Math.floor(this.lightEnergy)}/${this.maxLightEnergy}`);
      for (const slot of this.skillSlots) {
        const st = this.skillStates[slot.cfg.id];
        const onCd = st.cooldownRemaining > 0.05;
        const isActive = st.activeRemaining > 0.05;
        const canAfford = this.lightEnergy >= slot.cfg.cost;
        slot.cdMask.setVisible(onCd);
        slot.cdText.setVisible(onCd || isActive);
        if (onCd) {
          slot.cdText.setText(`${Math.ceil(st.cooldownRemaining)}s`).setColor("#ffffff");
        } else if (isActive) {
          slot.cdText.setText(`${st.activeRemaining.toFixed(1)}s`).setColor("#ffe67a");
        }
        if (isActive) {
          slot.bg.setStrokeStyle(2.5, 16773273, 1).setFillStyle(2571880, 0.98);
        } else if (!onCd && canAfford) {
          slot.bg.setStrokeStyle(2, slot.cfg.color, 0.92).setFillStyle(1583951, 0.96);
        } else {
          slot.bg.setStrokeStyle(1.4, 4939650, 0.65).setFillStyle(1055796, 0.92);
        }
        slot.icon.setAlpha(!onCd && canAfford ? 1 : 0.55);
        slot.costText.setColor(canAfford ? "#ffe99c" : "#ff8e80");
      }
    }
    layoutBottomDock() {
      const compact = this.viewW < 880 || this.viewH < 520;
      const dockW = Math.min(this.viewW - 16, 760);
      const dockH = compact ? 82 : 88;
      const dockX = (this.viewW - dockW) * 0.5;
      const dockY = this.viewH - dockH - 6;
      const centerY = dockY + dockH * 0.5;
      this.hudBottomBg.clear();
      this.hudBottomBg.fillStyle(594726, 0.88);
      this.hudBottomBg.fillRoundedRect(dockX, dockY, dockW, dockH, 12);
      this.hudBottomBg.lineStyle(1.5, 15776860, 0.45);
      this.hudBottomBg.strokeRoundedRect(dockX, dockY, dockW, dockH, 12);
      const skillSlotScale = compact ? 0.78 : 0.84;
      const skillSpacing = compact ? 52 : 60;
      const pX = dockX + (compact ? 32 : 40);
      this.passiveBadgeIcon.setPosition(pX, centerY - 12).setDisplaySize(compact ? 28 : 32, compact ? 28 : 32);
      this.passiveBonusText.setPosition(pX, centerY + 16).setFontSize(compact ? "10px" : "11px");
      const skillsCenterX = dockX + (compact ? 168 : 206);
      const barW = compact ? 150 : 178;
      this.energyBarBg.setPosition(skillsCenterX, dockY + 12).setSize(barW, 13);
      this.energyBarFill.setPosition(skillsCenterX - barW * 0.5 + 2, dockY + 12);
      this.energyBarLabel.setPosition(skillsCenterX, dockY + 12).setFontSize("10px");
      this.skillSlots.forEach((slot, idx) => {
        const sx = skillsCenterX + (idx - 1) * skillSpacing;
        const sy = dockY + 53;
        slot.container.setPosition(sx, sy).setScale(skillSlotScale);
      });
      const dividerX = dockX + (compact ? 260 : 318);
      this.skillDivider.setPosition(dividerX, centerY).setSize(2, dockH - 18);
      const trayAreaLeft = dividerX + 12;
      const trayAreaRight = dockX + dockW - 10;
      const trayCenterX = (trayAreaLeft + trayAreaRight) * 0.5;
      const slotCount = this.traySlotContainers.length;
      const traySpacing = compact ? 54 : 62;
      const totalTrayW = Math.max(0, (slotCount - 1) * traySpacing);
      const trayStartX = trayCenterX - totalTrayW * 0.5;
      this.traySlotContainers.forEach((c, idx) => {
        c.setPosition(trayStartX + idx * traySpacing, dockY + 53).setScale(compact ? 0.82 : 0.9);
      });
      if (slotCount === 0) {
        this.trayHintText.setPosition(trayCenterX, centerY).setFontSize(compact ? "11px" : "12px").setWordWrapWidth(Math.max(120, trayAreaRight - trayAreaLeft - 12)).setText(
          this.islandIndex === 0 && this.waveIndex === 0 ? "\u70B9\u51FB\u68CB\u76D8\u3010\u53CD\u5C04\u955C\u3011\u65CB\u8F6C\u5149\u675F\uFF0C\u51FB\u4E2D\u6676\u7891\u5373\u53EF\u8FC7\u5173" : "\u955C\u7247\u5E93\u6682\u7A7A \xB7 \u8FC7\u6CE2\u4E09\u9009\u4E00\u53EF\u5F97\u65B0\u955C\u7247\uFF0C\u6216\u62D6\u62FD\u573A\u4E0A\u955C\u7247"
        );
      } else {
        this.trayHintText.setPosition(trayCenterX, dockY + 12).setFontSize("10.5px").setWordWrapWidth(0).setText("\u955C\u7247\u5E93\uFF1A\u62D6\u62FD\u6216\u70B9\u9009\u7A7A\u5730\u90E8\u7F72");
      }
      const ratio = Math.max(0, Math.min(1, this.lightEnergy / Math.max(1, this.maxLightEnergy)));
      this.energyBarFill.setSize(Math.max(2, Math.round((barW - 4) * ratio)), 9);
    }
    bindInput() {
      this.lighthouseSprite.on("pointerdown", () => {
        if (this.screen !== "playing") return;
        this.audio.unlockAndStartBgm();
        this.lighthouseDir = (this.lighthouseDir + 1) % 8;
        this.audio.play("click_rotate", 0.55);
        const lhPos = this.gridToWorld(this.island.lighthousePos.col, this.island.lighthousePos.row);
        this.lightParticles.spawnRefractionBurst(lhPos.x, lhPos.y, 16769154, 10);
        this.recomputeBeams();
        this.positionBoardEntities();
      });
      this.input.on("pointerdown", (pointer) => {
        if (this.screen !== "playing") return;
        this.audio.unlockAndStartBgm();
        if (pointer.y < this.topReserve || pointer.y > this.viewH - this.bottomReserve) return;
        const cell = this.worldToGrid(pointer.x, pointer.y);
        if (!cell) return;
        const existing = this.lenses.find((l) => l.col === cell.col && l.row === cell.row);
        if (existing) {
          this.selectedLensId = existing.id;
          this.selectedTrayIndex = null;
          this.dragState = {
            active: true,
            moved: false,
            source: "grid",
            lensId: existing.id,
            lensType: existing.type,
            origCol: existing.col,
            origRow: existing.row,
            startX: pointer.x,
            startY: pointer.y
          };
          return;
        }
        if (this.selectedTrayIndex !== null && this.isCellPlaceable(cell.col, cell.row)) {
          const type = this.trayLenses.splice(this.selectedTrayIndex, 1)[0];
          this.selectedTrayIndex = null;
          const newLens = {
            id: `lens_${this.nextLensSeq++}`,
            type,
            col: cell.col,
            row: cell.row,
            dir: 0
          };
          this.lenses.push(newLens);
          this.selectedLensId = newLens.id;
          this.audio.playLensSfx(type, "place");
          const wp = this.gridToWorld(cell.col, cell.row);
          this.lightParticles.spawnRefractionBurst(wp.x, wp.y, getLensGlowColor(type), 12);
          this.syncLensSprites();
          this.rebuildTraySlots();
          this.recomputeBeams();
          this.drawBoard();
        }
      });
      this.input.on("pointermove", (pointer) => {
        if (!this.dragState || !this.dragState.active) return;
        const dist = Math.hypot(pointer.x - this.dragState.startX, pointer.y - this.dragState.startY);
        if (!this.dragState.moved && dist > 12) {
          this.dragState.moved = true;
          const frame = LENS_META[this.dragState.lensType].frame;
          this.dragState.ghost = this.add.sprite(pointer.x, pointer.y, "lenses_sheet", frame).setScale(this.cellSize * 0.86 / 256).setAlpha(0.85).setDepth(28);
          this.drawBoard();
        }
        if (this.dragState.moved && this.dragState.ghost) {
          this.dragState.ghost.setPosition(pointer.x, pointer.y);
        }
      });
      this.input.on("pointerup", (pointer) => {
        if (!this.dragState || !this.dragState.active) return;
        const ds = this.dragState;
        this.dragState = null;
        if (ds.ghost) {
          ds.ghost.destroy();
        }
        if (!ds.moved) {
          if (ds.source === "grid" && ds.lensId) {
            const lens = this.lenses.find((l) => l.id === ds.lensId);
            if (lens) {
              lens.dir = (lens.dir + 1) % 8;
              this.audio.playLensSfx(lens.type, "rotate");
              this.syncLensSprites();
              const sp = this.lensSprites.get(lens.id);
              if (sp) {
                this.tweens.add({
                  targets: sp,
                  scaleX: sp.scaleX * 1.15,
                  scaleY: sp.scaleY * 1.15,
                  duration: 75,
                  yoyo: true
                });
                this.lightParticles.spawnRefractionBurst(sp.x, sp.y, getLensGlowColor(lens.type), 10);
              }
              this.recomputeBeams();
              this.drawBoard();
            }
          }
          return;
        }
        const target = this.worldToGrid(pointer.x, pointer.y);
        if (ds.source === "tray" && ds.trayIdx !== void 0) {
          if (target && this.isCellPlaceable(target.col, target.row)) {
            const type = this.trayLenses.splice(ds.trayIdx, 1)[0];
            this.selectedTrayIndex = null;
            const newLens = {
              id: `lens_${this.nextLensSeq++}`,
              type,
              col: target.col,
              row: target.row,
              dir: 0
            };
            this.lenses.push(newLens);
            this.selectedLensId = newLens.id;
            this.audio.playLensSfx(type, "place");
            const wp = this.gridToWorld(target.col, target.row);
            this.lightParticles.spawnRefractionBurst(wp.x, wp.y, getLensGlowColor(type), 12);
            this.syncLensSprites();
            this.rebuildTraySlots();
            this.recomputeBeams();
          }
        } else if (ds.source === "grid" && ds.lensId) {
          const lens = this.lenses.find((l) => l.id === ds.lensId);
          if (lens && target) {
            const occupant = this.lenses.find((l) => l.col === target.col && l.row === target.row && l.id !== lens.id);
            if (occupant) {
              occupant.col = lens.col;
              occupant.row = lens.row;
              lens.col = target.col;
              lens.row = target.row;
              this.audio.playLensSfx(lens.type, "place");
              const wp = this.gridToWorld(target.col, target.row);
              this.lightParticles.spawnRefractionBurst(wp.x, wp.y, getLensGlowColor(lens.type), 10);
              this.syncLensSprites();
              this.recomputeBeams();
            } else if (this.isCellPlaceable(target.col, target.row)) {
              lens.col = target.col;
              lens.row = target.row;
              this.audio.playLensSfx(lens.type, "place");
              const wp = this.gridToWorld(target.col, target.row);
              this.lightParticles.spawnRefractionBurst(wp.x, wp.y, getLensGlowColor(lens.type), 10);
              this.syncLensSprites();
              this.recomputeBeams();
            }
          }
        }
        this.drawBoard();
      });
    }
    bindKeyboard() {
      this.input.keyboard?.on("keydown-R", () => {
        if (this.screen !== "playing") return;
        this.rotateSelectedOrFirstLens();
      });
      this.input.keyboard?.on("keydown-SPACE", () => {
        if (this.screen !== "playing") return;
        this.rotateSelectedOrFirstLens();
      });
      this.input.keyboard?.on("keydown-ONE", () => {
        if (this.screen !== "playing") return;
        this.audio.unlockAndStartBgm();
        this.activateSkill("overdrive");
      });
      this.input.keyboard?.on("keydown-TWO", () => {
        if (this.screen !== "playing") return;
        this.audio.unlockAndStartBgm();
        this.activateSkill("pulse");
      });
      this.input.keyboard?.on("keydown-THREE", () => {
        if (this.screen !== "playing") return;
        this.audio.unlockAndStartBgm();
        this.activateSkill("shield");
      });
      this.input.keyboard?.on("keydown-M", () => {
        this.audio.unlockAndStartBgm();
        const muted = this.audio.toggleMute();
        this.hudMuteBtn.setText(muted ? "\u{1F507} \u9759\u97F3" : "\u{1F50A} \u97F3\u6548");
      });
    }
    rotateSelectedOrFirstLens() {
      const lens = this.lenses.find((l) => l.id === this.selectedLensId) ?? this.lenses[0];
      if (lens) {
        lens.dir = (lens.dir + 1) % 8;
        this.audio.playLensSfx(lens.type, "rotate");
        this.syncLensSprites();
        const wp = this.gridToWorld(lens.col, lens.row);
        this.lightParticles.spawnRefractionBurst(wp.x, wp.y, getLensGlowColor(lens.type), 10);
        this.recomputeBeams();
      }
    }
    isCellPlaceable(col, row) {
      if (col < 0 || col >= GRID_SIZE || row < 0 || row >= GRID_SIZE) return false;
      if (col === this.island.lighthousePos.col && row === this.island.lighthousePos.row) return false;
      if (this.pathSet.has(tileKey(col, row))) return false;
      if (this.crystals.some((c) => c.col === col && c.row === row)) return false;
      if (this.lenses.some((l) => l.col === col && l.row === row)) return false;
      return true;
    }
    gridToWorld(col, row) {
      return {
        x: this.boardX + (col + 0.5) * this.cellSize,
        y: this.boardY + (row + 0.5) * this.cellSize
      };
    }
    worldToGrid(x, y) {
      const col = Math.floor((x - this.boardX) / this.cellSize);
      const row = Math.floor((y - this.boardY) / this.cellSize);
      if (col < 0 || col >= GRID_SIZE || row < 0 || row >= GRID_SIZE) return null;
      return { col, row };
    }
    computeLayout() {
      this.viewW = window.innerWidth || 1280;
      this.viewH = window.innerHeight || 720;
      const compact = this.viewW < 880 || this.viewH < 520;
      this.lightParticles.setCompactMode(compact);
      this.topReserve = compact ? 64 : 62;
      this.bottomReserve = compact ? 92 : 98;
      const bossHeaderReserve = this.boss ? 38 : 0;
      const sidePad = 18;
      const availW = Math.max(240, this.viewW - sidePad * 2);
      const availH = Math.max(220, this.viewH - this.topReserve - bossHeaderReserve - this.bottomReserve);
      this.boardSize = Math.floor(Math.min(availW, availH, 600));
      this.cellSize = this.boardSize / GRID_SIZE;
      this.boardX = Math.floor((this.viewW - this.boardSize) * 0.5);
      this.boardY = Math.floor(this.topReserve + bossHeaderReserve + (availH - this.boardSize) * 0.5);
      const bgScale = Math.max(this.viewW / 2048, this.viewH / 1024) * 1.05;
      this.bgImage.setPosition(this.viewW * 0.5, this.viewH * 0.5).setScale(bgScale);
      this.hudTopBg.clear();
      this.hudTopBg.fillStyle(594726, 0.88);
      this.hudTopBg.fillRoundedRect(10, 6, this.viewW - 20, this.topReserve - 10, 12);
      this.hudTopBg.lineStyle(1.5, this.island.palette.frameAccent, 0.48);
      this.hudTopBg.strokeRoundedRect(10, 6, this.viewW - 20, this.topReserve - 10, 12);
      const row1Y = compact ? 10 : 12;
      this.hudWaveText.setFontSize(compact ? "13px" : "16px").setPosition(20, row1Y);
      this.hudLivesText.setFontSize(compact ? "13px" : "15px").setPosition(compact ? 142 : 178, row1Y + 1);
      this.hudScoreText.setFontSize(compact ? "12.5px" : "14.5px").setPosition(compact ? 236 : 284, row1Y + 2);
      this.hudEnergyText.setFontSize(compact ? "12.5px" : "14px").setPosition(compact ? 316 : 378, row1Y + 2);
      this.hudMuteBtn.setFontSize(compact ? "12px" : "13px").setPosition(this.viewW - 18, compact ? 21 : 28);
      this.hudMapBtn.setFontSize(compact ? "12px" : "13px").setPosition(this.viewW - (compact ? 92 : 104), compact ? 21 : 28);
      if (this.viewW >= 960) {
        this.hudObjectiveText.setFontSize("13.5px").setPosition(this.viewW * 0.57, 38);
        this.hudTideText.setFontSize("13px").setPosition(this.viewW * 0.57, 17);
      } else {
        this.hudObjectiveText.setFontSize("11.5px").setPosition(this.viewW * 0.46, 44);
        this.hudTideText.setFontSize("11.5px").setPosition(this.viewW - 220, 21);
      }
      const bossBarY = this.topReserve + 20;
      this.hudBossBarBg.setPosition(this.viewW * 0.5, bossBarY);
      this.hudBossBarFill.setPosition(this.viewW * 0.5 - 138, bossBarY);
      this.hudBossLabel.setPosition(this.viewW * 0.5, bossBarY - 8);
      this.drawBoard();
      this.positionBoardEntities();
      this.syncLensSprites();
      this.layoutBottomDock();
      this.syncTitleStartZone();
    }
    drawBoard() {
      const g = this.boardGraphics;
      const pal = this.island.palette;
      g.clear();
      g.fillStyle(198418, 0.28);
      g.fillRoundedRect(this.boardX - 10, this.boardY - 6, this.boardSize + 28, this.boardSize + 28, 20);
      g.fillStyle(264470, 0.42);
      g.fillRoundedRect(this.boardX - 8, this.boardY - 6, this.boardSize + 22, this.boardSize + 22, 18);
      g.fillStyle(396572, 0.62);
      g.fillRoundedRect(this.boardX - 9, this.boardY - 8, this.boardSize + 18, this.boardSize + 18, 16);
      g.fillStyle(pal.frameMat, 0.88);
      g.fillRoundedRect(this.boardX - 6, this.boardY - 6, this.boardSize + 12, this.boardSize + 12, 15);
      g.lineStyle(1.6, pal.tileHighlight, 0.34);
      g.beginPath();
      g.moveTo(this.boardX - 5, this.boardY + this.boardSize - 8);
      g.lineTo(this.boardX - 5, this.boardY + 6);
      g.lineTo(this.boardX + 6, this.boardY - 5);
      g.lineTo(this.boardX + this.boardSize - 8, this.boardY - 5);
      g.strokePath();
      g.fillStyle(pal.recessFill, 0.62);
      g.fillRoundedRect(this.boardX - 2, this.boardY - 2, this.boardSize + 4, this.boardSize + 4, 12);
      g.lineStyle(2.2, pal.frameAccent, 0.56);
      g.strokeRoundedRect(this.boardX - 5, this.boardY - 5, this.boardSize + 10, this.boardSize + 10, 14);
      const pad = 3.5;
      const dragging = Boolean(this.dragState?.moved);
      const lhPos = this.island.lighthousePos;
      for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE; c++) {
          const x = this.boardX + c * this.cellSize + pad;
          const y = this.boardY + r * this.cellSize + pad;
          const w = this.cellSize - pad * 2;
          const key = tileKey(c, r);
          const isPath = this.pathSet.has(key);
          const isLighthouse = c === lhPos.col && r === lhPos.row;
          if (isLighthouse) {
            g.fillStyle(198418, 0.38);
            g.fillRoundedRect(x + 3, y + 4.5, w, w, 11);
            g.fillStyle(8147736, 0.78);
            g.fillRoundedRect(x + 1, y + 2, w, w, 10);
            g.fillStyle(pal.lhFace, 0.96);
            g.fillRoundedRect(x, y, w, w, 10);
            g.lineStyle(1.4, 16774092, 0.42);
            g.strokeRoundedRect(x + 3, y + 3, w - 6, w - 6, 8);
            g.lineStyle(2.2, pal.lhRim, 0.92);
            g.strokeRoundedRect(x, y, w, w, 10);
          } else if (isPath) {
            g.fillStyle(pal.pathBase, 0.88);
            g.fillRoundedRect(x, y, w, w, 8);
            g.fillStyle(1314594, 0.44);
            g.fillRoundedRect(x + 1, y + 1, w - 2, w - 2, 7);
            g.fillStyle(pal.pathFace, 0.88);
            g.fillRoundedRect(x + 2.2, y + 2.4, w - 3.2, w - 3.4, 7);
            g.lineStyle(1.2, 14205850, 0.32);
            g.beginPath();
            g.moveTo(x + 7, y + w - 1);
            g.lineTo(x + w - 5, y + w - 1);
            g.lineTo(x + w - 1, y + w - 5);
            g.lineTo(x + w - 1, y + 7);
            g.strokePath();
            g.lineStyle(1.2, pal.pathBorder, 0.52);
            g.strokeRoundedRect(x + 0.5, y + 0.5, w - 1, w - 1, 8);
          } else {
            g.fillStyle(198418, 0.28);
            g.fillRoundedRect(x + 3.2, y + 4.8, w, w, 10);
            g.fillStyle(330520, 0.34);
            g.fillRoundedRect(x + 1.6, y + 2.6, w, w, 9);
            g.fillStyle(pal.tileShadow, 0.92);
            g.fillRoundedRect(x + 0.8, y + 1.8, w, w, 9);
            g.fillStyle(pal.tileFace, 0.88);
            g.fillRoundedRect(x, y, w, w, 9);
            g.lineStyle(1, pal.tileHighlight, 0.16);
            g.strokeRoundedRect(x + 3.2, y + 3.2, w - 6.4, w - 6.4, 7);
            g.lineStyle(1.4, pal.tileHighlight, 0.32);
            g.beginPath();
            g.moveTo(x + 2, y + w - 8);
            g.lineTo(x + 2, y + 7);
            g.lineTo(x + 7, y + 2);
            g.lineTo(x + w - 8, y + 2);
            g.strokePath();
            g.lineStyle(1.2, 660260, 0.45);
            g.beginPath();
            g.moveTo(x + 8, y + w - 1);
            g.lineTo(x + w - 6, y + w - 1);
            g.lineTo(x + w - 1, y + w - 6);
            g.lineTo(x + w - 1, y + 8);
            g.strokePath();
            g.lineStyle(1.1, pal.tileBorder, 0.44);
            g.strokeRoundedRect(x, y, w, w, 9);
            if ((dragging || this.selectedTrayIndex !== null) && this.isCellPlaceable(c, r)) {
              g.fillStyle(16770180, 0.09);
              g.fillRoundedRect(x + 2, y + 2, w - 4, w - 4, 8);
              g.lineStyle(2, 16770180, 0.92);
              g.strokeRoundedRect(x + 2, y + 2, w - 4, w - 4, 8);
            }
          }
        }
      }
      const path = this.island.enemyPath;
      for (let i = 0; i < path.length - 1; i++) {
        const a = this.gridToWorld(path[i].col, path[i].row);
        const b = this.gridToWorld(path[i + 1].col, path[i + 1].row);
        const mx = (a.x + b.x) * 0.5;
        const my = (a.y + b.y) * 0.5;
        const ang = Math.atan2(b.y - a.y, b.x - a.x);
        const s = Math.max(5, this.cellSize * 0.11);
        g.lineStyle(2.6, 1183007, 0.55);
        g.beginPath();
        g.moveTo(mx - Math.cos(ang - 0.65) * s + 1, my - Math.sin(ang - 0.65) * s + 1.5);
        g.lineTo(mx + Math.cos(ang) * (s * 0.5) + 1, my + Math.sin(ang) * (s * 0.5) + 1.5);
        g.lineTo(mx - Math.cos(ang + 0.65) * s + 1, my - Math.sin(ang + 0.65) * s + 1.5);
        g.strokePath();
        g.lineStyle(2.2, pal.chevronColor, 0.58);
        g.beginPath();
        g.moveTo(mx - Math.cos(ang - 0.65) * s, my - Math.sin(ang - 0.65) * s);
        g.lineTo(mx + Math.cos(ang) * (s * 0.5), my + Math.sin(ang) * (s * 0.5));
        g.lineTo(mx - Math.cos(ang + 0.65) * s, my - Math.sin(ang + 0.65) * s);
        g.strokePath();
      }
    }
    positionBoardEntities() {
      const lhGrid = this.island.lighthousePos;
      const lhPos = this.gridToWorld(lhGrid.col, lhGrid.row);
      const lhScale = this.cellSize * 0.94 / 256;
      this.lighthouseSprite.setPosition(lhPos.x, lhPos.y).setScale(lhScale);
      const lhVec = DIR_VECTORS[this.lighthouseDir];
      this.lighthouseArrow.setPosition(lhPos.x + Math.cos(lhVec.angleRad) * this.cellSize * 0.36, lhPos.y + Math.sin(lhVec.angleRad) * this.cellSize * 0.36).setRotation(lhVec.angleRad);
      const aydanOffsetY = lhGrid.row === 0 ? this.cellSize * 0.92 : -this.cellSize * 1.02;
      this.aydanSprite.setPosition(lhPos.x - this.cellSize * 0.04, lhPos.y + aydanOffsetY).setScale(this.cellSize * 0.84 / 256);
      for (const c of this.crystals) {
        const pos = this.gridToWorld(c.col, c.row);
        c.sprite.setPosition(pos.x, pos.y).setScale(this.cellSize * 0.8 / 256);
        c.ring.setPosition(pos.x, pos.y).setRadius(this.cellSize * 0.42);
      }
      if (this.warmupHintRing && this.warmupHintText && this.lenses[0]) {
        const p = this.gridToWorld(this.lenses[0].col, this.lenses[0].row);
        this.warmupHintRing.setPosition(p.x, p.y).setRadius(this.cellSize * 0.46);
        this.warmupHintText.setPosition(p.x, p.y - this.cellSize * 0.52);
      }
      for (const e of this.enemies) {
        this.updateEnemyVisualTransform(e);
      }
      this.updateBossVisualTransform();
    }
    recomputeBeams() {
      const combinedShadow = new Set(this.shadowTiles);
      for (const k of this.safeZoneTiles) combinedShadow.add(k);
      this.currentBeams = traceLightBeams({
        lighthousePos: this.island.lighthousePos,
        lighthouseDir: this.lighthouseDir,
        lenses: this.lenses,
        shadowTiles: combinedShadow,
        maxEnergy: this.upgrades.maxEnergy,
        baseDamageMultiplier: 1,
        splitterRetention: this.upgrades.splitterRetention,
        splitterExtraBranches: this.upgrades.splitterExtraBranches,
        amplifierBoost: this.upgrades.amplifierBoost,
        pierceShadowTiles: this.upgrades.pierceShadowTiles || this.skillStates.overdrive.activeRemaining > 0
      });
      this.litLensIds.clear();
      const lensByTile = /* @__PURE__ */ new Map();
      for (const lens of this.lenses) {
        lensByTile.set(tileKey(lens.col, lens.row), lens);
      }
      for (const seg of this.currentBeams) {
        const endLens = lensByTile.get(tileKey(seg.toCol, seg.toRow));
        if (endLens) this.litLensIds.add(endLens.id);
        const startLens = lensByTile.get(tileKey(seg.fromCol, seg.fromRow));
        if (startLens) this.litLensIds.add(startLens.id);
      }
    }
    update(_time, deltaMs) {
      const dt = Math.min(0.05, deltaMs / 1e3);
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      this.elapsedTime += dt;
      if (this.screen === "title" || this.screen === "island_select") {
        this.renderBeamsAndVfx(dt);
        return;
      }
      if (this.screen !== "playing" || this.paused) {
        this.renderBeamsAndVfx(dt);
        return;
      }
      if (this.hitstopRemaining > 0) {
        this.hitstopRemaining = Math.max(0, this.hitstopRemaining - dt);
        this.renderBeamsAndVfx(dt);
        return;
      }
      const cfg = this.island.waves[this.waveIndex];
      this.waveTimer += dt;
      let overdriveJustEnded = false;
      for (const sid of ["overdrive", "pulse", "shield"]) {
        const st = this.skillStates[sid];
        if (st.cooldownRemaining > 0) {
          st.cooldownRemaining = Math.max(0, st.cooldownRemaining - dt);
        }
        if (st.activeRemaining > 0) {
          const wasActive = st.activeRemaining > 0;
          st.activeRemaining = Math.max(0, st.activeRemaining - dt);
          if (wasActive && st.activeRemaining <= 0 && sid === "overdrive") {
            overdriveJustEnded = true;
          }
        }
      }
      if (overdriveJustEnded) {
        this.recomputeBeams();
      }
      if (!cfg.isWarmup) {
        this.gainLightEnergy(4.5 * dt);
      }
      if (this.tidePurifiedTimer > 0) {
        this.tidePurifiedTimer = Math.max(0, this.tidePurifiedTimer - dt);
      }
      if (this.warmupHintRing) {
        const pulse = 1 + Math.sin(this.elapsedTime * 5) * 0.08;
        this.warmupHintRing.setScale(pulse);
      }
      while (this.spawnIndex < cfg.spawns.length && this.waveTimer >= cfg.spawns[this.spawnIndex].delay) {
        const sp = cfg.spawns[this.spawnIndex++];
        this.spawnEnemy(sp.kind, sp.hp, sp.speed, sp.reward);
      }
      if (cfg.hasTideEvent && this.tidePurifiedTimer <= 0) {
        this.tideCountdown -= dt;
        if (this.tideCountdown <= 0) {
          this.triggerTideSurge(cfg);
          this.tideCountdown = cfg.tideIntervalSec ?? 10;
        }
      }
      if (this.skillStates.shield.activeRemaining > 0) {
        const lh = this.gridToWorld(this.island.lighthousePos.col, this.island.lighthousePos.row);
        const auraRadSq = (this.cellSize * 2.4) ** 2;
        for (const e of this.enemies) {
          const dSq = (e.sprite.x - lh.x) ** 2 + (e.sprite.y - lh.y) ** 2;
          if (dSq <= auraRadSq) {
            e.frostTimer = Math.max(e.frostTimer, 0.8);
            e.hp -= 28 * dt;
          }
        }
      }
      const path = this.island.enemyPath;
      for (let i = this.enemies.length - 1; i >= 0; i--) {
        const e = this.enemies[i];
        if (e.burstCooldown > 0) e.burstCooldown -= dt;
        if (e.hitFlashTimer > 0) {
          e.hitFlashTimer -= dt;
          if (e.hitFlashTimer <= 0) this.restoreEnemyTint(e);
        }
        if (e.frostTimer > 0) {
          e.frostTimer -= dt;
          if (e.frostTimer <= 0) this.restoreEnemyTint(e);
        }
        let speedMult = 1;
        if (e.frozenTimer > 0) {
          e.frozenTimer -= dt;
          speedMult = 0.05;
        } else if (e.frostTimer > 0) {
          speedMult = 0.45;
        }
        const currNode = path[Math.min(path.length - 1, Math.round(e.pathIndex))];
        const currKey = tileKey(currNode.col, currNode.row);
        if (this.shadowTiles.has(currKey) || this.safeZoneTiles.has(currKey)) {
          speedMult *= 1.25;
        }
        e.pathIndex += e.baseSpeed * speedMult * dt;
        if (e.pathIndex >= path.length - 1) {
          this.damageLighthouse(1);
          this.destroyEnemy(i, false);
          continue;
        }
        this.updateEnemyVisualTransform(e);
      }
      if (this.boss) {
        const b = this.boss;
        b.row += b.dirY * 0.44 * dt;
        if (b.row >= 4.5) {
          b.row = 4.5;
          b.dirY = -1;
        } else if (b.row <= 1.5) {
          b.row = 1.5;
          b.dirY = 1;
        }
        b.col = Math.max(3.9, b.col - 0.025 * dt);
        if (b.hitFlashTimer > 0) {
          b.hitFlashTimer -= dt;
          if (b.hitFlashTimer <= 0) {
            b.sprite.clearTint().setTintMode(import_phaser.default.TintModes.MULTIPLY);
          }
        }
        for (const wp of b.weakPoints) {
          if (wp.cooldown > 0) {
            wp.cooldown = Math.max(0, wp.cooldown - dt);
          } else {
            wp.charge = Math.max(0, wp.charge - 0.18 * dt);
          }
        }
        this.updateBossVisualTransform();
      }
      this.processBeamInteractions(dt);
      this.checkWaveCompletion(cfg, dt);
      this.renderBeamsAndVfx(dt);
      this.updateHudTexts();
      this.updateSkillDockUi();
    }
    triggerTideSurge(cfg) {
      this.shadowTiles.clear();
      this.tideWaveCount++;
      const candidates = [...this.island.tideCandidates];
      const count = 3;
      for (let i = 0; i < count; i++) {
        const idx = (this.tideWaveCount * 3 + this.waveIndex * 2 + i * 3) % candidates.length;
        const t = candidates[idx];
        if (t.col === this.island.lighthousePos.col && t.row === this.island.lighthousePos.row) continue;
        this.shadowTiles.add(tileKey(t.col, t.row));
      }
      if (cfg.shrinkSafeZone && this.tideWaveCount >= 2) {
        this.safeZoneInset = 1;
        const lh = this.island.lighthousePos;
        const borderCandidates = [
          { col: 6, row: 1 },
          { col: 6, row: 5 },
          { col: 5, row: 0 },
          { col: 5, row: 6 },
          { col: 1, row: 0 },
          { col: 1, row: 6 },
          { col: 0, row: 1 },
          { col: 0, row: 5 }
        ];
        for (const bc of borderCandidates) {
          if (bc.col === lh.col && bc.row === lh.row) continue;
          if (this.crystals.some((c) => c.col === bc.col && c.row === bc.row)) continue;
          this.safeZoneTiles.add(tileKey(bc.col, bc.row));
        }
      }
      this.audio.play("tide_surge", 0.55);
      this.recomputeBeams();
      this.spawnFloatingPopup(
        this.boardX + this.boardSize * 0.5,
        this.boardY + 24,
        cfg.shrinkSafeZone && this.tideWaveCount >= 2 ? "\u6697\u6F6E\u7F29\u5708 \xB7 \u5916\u7F18\u5F71\u5316\uFF01" : "\u6F6E\u6C50\u6D8C\u52A8 \xB7 \u5F71\u96FE\u8F6C\u79FB\uFF01",
        "#8fd6ff"
      );
    }
    processBeamInteractions(dt) {
      const hitRadius = this.cellSize * 0.44;
      const hitRadiusSq = hitRadius * hitRadius;
      const scorchRadSq = (this.cellSize * 1.2) ** 2;
      const frostAuraRadSq = (this.cellSize * 1.3) ** 2;
      const passiveBonus = 1 + this.litLensIds.size * this.upgrades.passivePerLensBonus;
      const overdriveBonus = this.skillStates.overdrive.activeRemaining > 0 ? 2.2 : 1;
      const globalDamageMult = passiveBonus * overdriveBonus;
      const activeLensWorldPos = [];
      if (this.upgrades.nodeScorchDps > 0 || this.upgrades.nodeFrostAura) {
        for (const lens of this.lenses) {
          if (this.litLensIds.has(lens.id)) {
            activeLensWorldPos.push(this.gridToWorld(lens.col, lens.row));
          }
        }
      }
      for (let i = this.enemies.length - 1; i >= 0; i--) {
        const e = this.enemies[i];
        let bestMult = 0;
        let hitFrost = false;
        let hitBurst = false;
        let scorchDmg = 0;
        for (const seg of this.currentBeams) {
          const p1 = this.gridToWorld(seg.fromCol, seg.fromRow);
          const p2 = this.gridToWorld(seg.toCol, seg.toRow);
          const dSq = pointToSegmentDistSq(e.sprite.x, e.sprite.y, p1.x, p1.y, p2.x, p2.y);
          if (dSq <= hitRadiusSq) {
            bestMult = Math.max(bestMult, seg.damageMultiplier);
            if (seg.hasFrost) hitFrost = true;
            if (seg.hasBurst) hitBurst = true;
          }
        }
        for (const np of activeLensWorldPos) {
          const dSq = (e.sprite.x - np.x) ** 2 + (e.sprite.y - np.y) ** 2;
          if (this.upgrades.nodeScorchDps > 0 && dSq <= scorchRadSq) {
            scorchDmg = Math.max(scorchDmg, this.upgrades.nodeScorchDps * dt);
          }
          if (this.upgrades.nodeFrostAura && dSq <= frostAuraRadSq) {
            hitFrost = true;
          }
        }
        if (bestMult > 0 || scorchDmg > 0 || hitFrost) {
          const dmg = (bestMult > 0 ? this.upgrades.beamBaseDps * bestMult * globalDamageMult * dt : 0) + scorchDmg;
          if (dmg > 0) {
            e.hp -= dmg;
            e.dmgPopupAccum += dmg;
            e.dmgPopupTimer -= dt;
            if (e.dmgPopupTimer <= 0) {
              e.dmgPopupTimer = 0.36;
              if (e.dmgPopupAccum >= 3) {
                this.spawnFloatingPopup(
                  e.sprite.x,
                  e.sprite.y - 18,
                  `-${Math.round(e.dmgPopupAccum)}`,
                  overdriveBonus > 1 ? "#fff2a6" : hitBurst || scorchDmg > 0 ? "#ff9f78" : "#ffe484"
                );
                e.dmgPopupAccum = 0;
              }
              e.hitFlashTimer = 0.07;
              e.sprite.setTint(16777215).setTintMode(import_phaser.default.TintModes.FILL);
              this.audio.play("hit_enemy", 0.24, 110, Math.round((Math.random() - 0.5) * 140));
            }
          }
          if (hitFrost) {
            e.frostTimer = this.upgrades.frostDuration;
            e.frostAccum += dt;
            if (e.frostAccum >= 0.9) {
              e.frostAccum = 0;
              e.frozenTimer = 0.75;
              this.audio.play("frost_freeze", 0.48, 90, Math.round((Math.random() - 0.5) * 90));
              this.spawnFloatingPopup(e.sprite.x, e.sprite.y - 30, "\u51B0\u51BB!", "#7ef0ff");
            }
          }
          if (hitBurst && e.burstCooldown <= 0) {
            e.burstCooldown = 0.72 * this.upgrades.burstCooldownMult;
            this.triggerBurstExplosion(e.sprite.x, e.sprite.y, this.upgrades.burstDamage * bestMult * globalDamageMult);
          }
          if (e.hp <= 0) {
            this.score += e.reward;
            this.kills += 1;
            this.gainLightEnergy(6);
            this.audio.play("defeat_enemy", 0.55);
            this.burstRings.push({
              x: e.sprite.x,
              y: e.sprite.y,
              radius: 6,
              maxRadius: this.cellSize * 0.65,
              color: 16765545,
              life: 0.3,
              maxLife: 0.3
            });
            this.lightParticles.spawnRefractionBurst(e.sprite.x, e.sprite.y, 16769154, 8);
            this.destroyEnemy(i, true);
          }
        }
      }
      this.activeCrystalCoords.clear();
      for (const c of this.crystals) {
        if (c.cooldown > 0) {
          c.cooldown = Math.max(0, c.cooldown - dt);
          continue;
        }
        const cp = this.gridToWorld(c.col, c.row);
        let hitMult = 0;
        for (const seg of this.currentBeams) {
          const p1 = this.gridToWorld(seg.fromCol, seg.fromRow);
          const p2 = this.gridToWorld(seg.toCol, seg.toRow);
          if (pointToSegmentDistSq(cp.x, cp.y, p1.x, p1.y, p2.x, p2.y) <= (this.cellSize * 0.38) ** 2) {
            hitMult = Math.max(hitMult, seg.damageMultiplier);
          }
        }
        if (hitMult > 0) {
          this.activeCrystalCoords.add(tileKey(c.col, c.row));
          c.charge += (c.isWarmupTarget ? 1.15 : 0.78 * hitMult * this.upgrades.crystalChargeRateMult) * dt;
          if (c.charge >= 1) {
            c.charge = 1;
            if (!c.isWarmupTarget) {
              c.charge = 0;
              c.cooldown = 6.5 * this.upgrades.crystalCooldownMult;
              this.gainLightEnergy(12);
              this.audio.play("crystal_burst", 0.7);
              this.triggerCrystalShockwave(cp.x, cp.y);
            }
          }
        } else if (!c.isWarmupTarget) {
          c.charge = Math.max(0, c.charge - 0.35 * dt);
        }
      }
      if (this.boss) {
        const b = this.boss;
        let bodyMult = 0;
        for (const seg of this.currentBeams) {
          const p1 = this.gridToWorld(seg.fromCol, seg.fromRow);
          const p2 = this.gridToWorld(seg.toCol, seg.toRow);
          if (pointToSegmentDistSq(b.sprite.x, b.sprite.y, p1.x, p1.y, p2.x, p2.y) <= (this.cellSize * 0.75) ** 2) {
            bodyMult = Math.max(bodyMult, seg.damageMultiplier);
          }
        }
        if (bodyMult > 0) {
          const dmg = this.upgrades.beamBaseDps * 0.65 * bodyMult * globalDamageMult * dt;
          b.hp -= dmg;
          b.dmgPopupAccum += dmg;
        }
        for (const wp of b.weakPoints) {
          if (wp.cooldown > 0) continue;
          let wpMult = 0;
          let wpBurst = false;
          for (const seg of this.currentBeams) {
            const p1 = this.gridToWorld(seg.fromCol, seg.fromRow);
            const p2 = this.gridToWorld(seg.toCol, seg.toRow);
            if (pointToSegmentDistSq(wp.core.x, wp.core.y, p1.x, p1.y, p2.x, p2.y) <= (this.cellSize * 0.34) ** 2) {
              wpMult = Math.max(wpMult, seg.damageMultiplier);
              if (seg.hasBurst) wpBurst = true;
            }
          }
          if (wpMult > 0) {
            const extraDmg = this.upgrades.beamBaseDps * 1.45 * wpMult * globalDamageMult * dt;
            b.hp -= extraDmg;
            b.dmgPopupAccum += extraDmg;
            wp.charge += (0.85 * wpMult + (wpBurst ? 0.35 : 0)) * this.upgrades.weakPointChargeMult * (overdriveBonus > 1 ? 1.35 : 1) * dt;
            if (wp.charge >= 1) {
              wp.charge = 0;
              wp.cooldown = 4.5;
              const breakDmg = Math.round(175 * Math.max(1, wpMult * 0.85) * (overdriveBonus > 1 ? 1.3 : 1));
              b.hp -= breakDmg;
              this.score += 140;
              this.gainLightEnergy(15);
              this.hitstopRemaining = 0.1;
              b.hitFlashTimer = 0.12;
              b.sprite.setTint(16777215).setTintMode(import_phaser.default.TintModes.FILL);
              this.cameras.main.shake(120, 8e-3);
              this.audio.duckBriefly(420, 0.48);
              this.audio.play("boss_weakpoint", 0.88);
              this.lightParticles.spawnRefractionBurst(wp.core.x, wp.core.y, 16770688, 16);
              this.burstRings.push({
                x: wp.core.x,
                y: wp.core.y,
                radius: 10,
                maxRadius: this.cellSize * 1.5,
                color: 16770688,
                life: 0.42,
                maxLife: 0.42
              });
              this.spawnFloatingPopup(wp.core.x, wp.core.y - 24, `\u5F31\u70B9\u7834\u9632 -${breakDmg}!`, "#fff099");
            }
          }
        }
        if (b.dmgPopupAccum >= 8) {
          b.dmgPopupTimer -= dt;
          if (b.dmgPopupTimer <= 0) {
            b.dmgPopupTimer = 0.32;
            this.spawnFloatingPopup(b.sprite.x, b.sprite.y - 34, `-${Math.round(b.dmgPopupAccum)}`, "#ffd2ff");
            b.dmgPopupAccum = 0;
          }
        }
        if (b.hp <= 0) {
          b.hp = 0;
          this.score += 500 + this.islandIndex * 150;
          this.kills += 1;
          this.audio.duckBriefly(750, 0.45);
          this.audio.play("boss_defeat", 0.9);
          this.audio.setBossIntensity(false);
          this.lightParticles.spawnRefractionBurst(b.sprite.x, b.sprite.y, 16765545, 24);
          this.burstRings.push({
            x: b.sprite.x,
            y: b.sprite.y,
            radius: 16,
            maxRadius: this.cellSize * 2.6,
            color: 16765545,
            life: 0.6,
            maxLife: 0.6
          });
          b.sprite.destroy();
          for (const wp of b.weakPoints) {
            wp.ring.destroy();
            wp.core.destroy();
          }
          this.boss = null;
        }
      }
    }
    triggerBurstExplosion(wx, wy, damage) {
      const rad = this.upgrades.burstRadiusCells * this.cellSize;
      const radSq = rad * rad;
      this.burstRings.push({
        x: wx,
        y: wy,
        radius: 8,
        maxRadius: rad,
        color: 16739924,
        life: 0.28,
        maxLife: 0.28
      });
      this.lightParticles.spawnRefractionBurst(wx, wy, 16743252, 12);
      this.audio.play("burst_explode", 0.5, 130, Math.round((Math.random() - 0.5) * 100));
      for (const e of this.enemies) {
        const dx = e.sprite.x - wx;
        const dy = e.sprite.y - wy;
        if (dx * dx + dy * dy <= radSq) {
          e.hp -= damage;
          e.hitFlashTimer = 0.07;
          e.sprite.setTint(16755336).setTintMode(import_phaser.default.TintModes.FILL);
        }
      }
    }
    triggerCrystalShockwave(wx, wy) {
      const rad = this.upgrades.crystalRadiusCells * this.cellSize;
      const radSq = rad * rad;
      const dmg = 95 * this.upgrades.crystalShockwaveBonus;
      this.burstRings.push({
        x: wx,
        y: wy,
        radius: 10,
        maxRadius: rad,
        color: 16768885,
        life: 0.45,
        maxLife: 0.45
      });
      this.lightParticles.spawnRefractionBurst(wx, wy, 16770180, 18);
      this.spawnFloatingPopup(wx, wy - 20, "\u5149\u6676\u5171\u9E23\u7206\u53D1!", "#ffe588");
      for (const e of this.enemies) {
        const dx = e.sprite.x - wx;
        const dy = e.sprite.y - wy;
        if (dx * dx + dy * dy <= radSq) {
          e.hp -= dmg;
          e.hitFlashTimer = 0.09;
          e.sprite.setTint(16777215).setTintMode(import_phaser.default.TintModes.FILL);
        }
      }
      if (this.boss) {
        const dx = this.boss.sprite.x - wx;
        const dy = this.boss.sprite.y - wy;
        if (dx * dx + dy * dy <= radSq * 1.3) {
          this.boss.hp -= dmg * 1.1;
          this.spawnFloatingPopup(this.boss.sprite.x, this.boss.sprite.y - 24, `\u5171\u9E23 -${Math.round(dmg)}`, "#ffe588");
        }
      }
    }
    checkWaveCompletion(cfg, dt) {
      let cleared = false;
      if (cfg.isWarmup) {
        const target = this.crystals.find((c) => c.isWarmupTarget);
        if (target && target.charge >= 1) cleared = true;
      } else if (cfg.isBoss) {
        if (!this.boss && this.spawnIndex >= cfg.spawns.length && this.enemies.length === 0) cleared = true;
      } else {
        if (this.spawnIndex >= cfg.spawns.length && this.enemies.length === 0) cleared = true;
      }
      if (!cleared) return;
      if (this.waveClearDelay < 0) {
        this.waveClearDelay = 0.55;
        if (cfg.isWarmup) {
          this.score += 100;
          const t = this.crystals[0];
          if (t) {
            const p = this.gridToWorld(t.col, t.row);
            this.burstRings.push({ x: p.x, y: p.y, radius: 10, maxRadius: this.cellSize * 1.6, color: 16770180, life: 0.45, maxLife: 0.45 });
            this.lightParticles.spawnRefractionBurst(p.x, p.y, 16770180, 18);
            this.spawnFloatingPopup(p.x, p.y - 24, "\u706F\u7891\u5524\u9192! +100", "#ffe88a");
            this.audio.play("crystal_burst", 0.75);
          }
        }
        return;
      }
      this.waveClearDelay -= dt;
      if (this.waveClearDelay > 0) return;
      if (this.waveIndex >= this.island.waves.length - 1) {
        this.triggerEndScreen(true);
      } else {
        this.showUpgradeModal();
      }
    }
    showUpgradeModal() {
      this.screen = "upgrade";
      this.upgradePanel.classList.remove("hidden");
      this.upgradeGrid.innerHTML = "";
      const waves = this.island.waves;
      const clearedWave = waves[this.waveIndex];
      const nextWave = waves[this.waveIndex + 1];
      const headerEl = document.getElementById("upgrade-header");
      const subEl = document.getElementById("upgrade-sub");
      const buildBarEl = document.getElementById("upgrade-build-bar");
      if (headerEl) {
        headerEl.textContent = `${this.island.name} \xB7 \u7B2C ${clearedWave.wave} \u6CE2\u5B8C\u6210`;
      }
      if (subEl) {
        if (nextWave?.isBoss) {
          subEl.textContent = `\u4E0B\u4E00\u6CE2\u5C06\u8FCE\u6218\u5C9B\u5C7F\u9996\u9886\u3010${nextWave.bossName ?? this.island.bossDisplayName}\u3011\uFF01\u6311\u9009\u5F3A\u5316\u79D8\u6CD5\u8FCE\u6218`;
        } else if (clearedWave.isWarmup) {
          subEl.textContent = "\u6D77\u5CB8\u70ED\u8EAB\u5B8C\u6210\uFF01\u6311\u9009\u7B2C\u4E00\u679A\u6838\u5FC3\u955C\u7247\u6216\u79D8\u6CD5\uFF0C\u51C6\u5907\u8FCE\u51FB\u5F71\u517D";
        } else {
          subEl.textContent = `\u6697\u6F6E\u6682\u9000\uFF01\u6311\u9009\u4E00\u9879\u5F3A\u5316\u8FCE\u6218\u3010${nextWave?.title ?? "\u4E0B\u4E00\u6CE2"}\u3011`;
        }
      }
      if (buildBarEl) {
        buildBarEl.innerHTML = "";
        for (let i = 0; i < this.upgrades.takenTitles.length; i++) {
          const t = this.upgrades.takenTitles[i];
          const chip = document.createElement("span");
          chip.className = "build-chip";
          chip.textContent = `\u2726 ${t}`;
          buildBarEl.appendChild(chip);
        }
      }
      const options = buildUpgradePool(this.upgrades);
      for (const opt of options) {
        const card = document.createElement("button");
        card.type = "button";
        const cardTheme = `card-${opt.tagClass.replace("tag-", "")}`;
        card.className = `upgrade-card ${cardTheme} rarity-${opt.rarity}`;
        card.innerHTML = `
        <span class="upgrade-rarity rarity-badge-${opt.rarity}">${opt.rarityLabel}</span>
        <div class="upgrade-icon"><img src="${opt.iconImg}" alt="${opt.title}"></div>
        <div class="upgrade-card-body">
          <div class="upgrade-tag-row">
            <span class="upgrade-tag ${opt.tagClass}">${opt.tag}</span>
            <span class="upgrade-stat-pill">${opt.statBadge}</span>
          </div>
          <h3 class="upgrade-title">${opt.title}</h3>
          <p class="upgrade-desc">${opt.desc}</p>
        </div>
        <span class="upgrade-cta">\u70B9\u51FB\u542F\u7528 \u2726</span>
      `;
        card.onclick = () => {
          this.audio.play("upgrade_pick", 0.7);
          this.upgrades.takenIds.add(opt.id);
          this.upgrades.takenTitles.push(opt.title);
          opt.apply();
          this.upgradePanel.classList.add("hidden");
          this.screen = "playing";
          const lhPos = this.gridToWorld(this.island.lighthousePos.col, this.island.lighthousePos.row);
          this.lightParticles.spawnRefractionBurst(lhPos.x, lhPos.y, 16770180, 16);
          this.spawnFloatingPopup(this.boardX + this.boardSize * 0.5, this.boardY + 26, `\u5DF2\u6FC0\u6D3B\u5F3A\u5316\uFF1A${opt.title}`, "#ffe588");
          this.setupWave(this.waveIndex + 1, false);
          this.computeLayout();
        };
        this.upgradeGrid.appendChild(card);
      }
    }
    damageLighthouse(amount) {
      const lh = this.gridToWorld(this.island.lighthousePos.col, this.island.lighthousePos.row);
      if (this.shieldCharges > 0) {
        this.shieldCharges -= 1;
        this.audio.play("skill_shield", 0.65);
        this.burstRings.push({ x: lh.x, y: lh.y, radius: 12, maxRadius: this.cellSize * 1.4, color: 10942392, life: 0.4, maxLife: 0.4 });
        this.spawnFloatingPopup(lh.x, lh.y - 26, "\u5723\u5149\u62A4\u76FE\u62B5\u6321\uFF01", "#a6f7b8");
        return;
      }
      this.lives = Math.max(0, this.lives - amount);
      this.audio.play("lighthouse_hit", 0.7);
      this.cameras.main.shake(150, 0.01);
      this.spawnFloatingPopup(lh.x, lh.y - 26, `\u706F\u5854\u53D7\u88AD -${amount}`, "#ff7878");
      if (this.lives <= 0) {
        this.triggerEndScreen(false);
      }
    }
    triggerEndScreen(victory) {
      this.screen = victory ? "victory" : "gameover";
      this.endPanel.classList.remove("hidden");
      const badge = document.getElementById("end-badge");
      const title = document.getElementById("end-title");
      const desc = document.getElementById("end-desc");
      const statWave = document.getElementById("stat-wave");
      const statKills = document.getElementById("stat-kills");
      const statScore = document.getElementById("stat-score");
      const nextBtn = document.getElementById("next-island-btn");
      const restartBtn = document.getElementById("restart-btn");
      const hasNextIsland = this.islandIndex < ISLANDS.length - 1;
      if (victory) {
        badge.textContent = `${this.island.name} \xB7 \u706F\u5854\u91CD\u71C3`;
        title.textContent = hasNextIsland ? "\u5C9B\u5C7F\u82CF\u9192" : "\u7FA4\u5C9B\u9ECE\u660E";
        desc.textContent = hasNextIsland ? `\u4F60\u6210\u529F\u51FB\u9000\u3010${this.island.bossDisplayName}\u3011\uFF0C\u70B9\u4EAE\u4E86${this.island.name}\u7684\u6C38\u6052\u706F\u5854\uFF01\u4E0B\u4E00\u5EA7\u5931\u843D\u5C9B\u5C7F\u6B63\u5F85\u4F60\u524D\u5F80\u3002` : "\u4F60\u5DF2\u5F81\u670D\u5168\u90E8\u56DB\u5EA7\u7FA4\u5C9B\u5E76\u51FB\u8D25\u6DF1\u6E0A\u6F6E\u7075\xB7\u5229\u7EF4\u5766\uFF0C\u6574\u7247\u6D77\u57DF\u91CD\u8FCE\u66D9\u5149\uFF01";
        this.audio.play("island_clear", 0.85);
        nextBtn.classList.toggle("hidden", !hasNextIsland);
        restartBtn.textContent = "\u91CD\u6E29\u672C\u5C9B";
      } else {
        badge.textContent = `${this.island.name} \xB7 \u6697\u6F6E\u541E\u6CA1`;
        title.textContent = "\u706F\u706B\u6682\u7184";
        desc.textContent = "\u566C\u5149\u517D\u7A81\u7834\u4E86\u5149\u8DEF\u9632\u7EBF\u3002\u5584\u7528\u963F\u6F88\u6280\u80FD\u4E0E\u955C\u7247\u6298\u5C04\u7EC4\u5408\uFF0C\u518D\u6B21\u70B9\u71C3\u706F\u5854\u5427\uFF01";
        nextBtn.classList.add("hidden");
        restartBtn.textContent = "\u518D\u6B21\u5B88\u536B";
      }
      statWave.textContent = `${this.waveIndex + 1} / ${this.island.waves.length}`;
      statKills.textContent = `${this.kills}`;
      statScore.textContent = `${this.score}`;
      const clearedSet = new Set(this.saveRecord.clearedIslands);
      if (victory) clearedSet.add(this.island.id);
      const prevIslandBest = this.saveRecord.islandBestScores[this.island.id] ?? 0;
      this.saveRecord = {
        schemaVersion: 2,
        bestScore: Math.max(this.saveRecord.bestScore, this.score),
        bestWave: Math.max(this.saveRecord.bestWave, this.waveIndex + 1),
        victories: this.saveRecord.victories + (victory ? 1 : 0),
        clearedIslands: Array.from(clearedSet),
        islandBestScores: {
          ...this.saveRecord.islandBestScores,
          [this.island.id]: Math.max(prevIslandBest, this.score)
        }
      };
      this.refreshBestRecordBadge();
      void saveRecords(this.saveRecord);
    }
    destroyEnemy(idx, _killed) {
      const e = this.enemies[idx];
      e.sprite.destroy();
      e.hpBarBg.destroy();
      e.hpBarFill.destroy();
      this.enemies.splice(idx, 1);
    }
    restoreEnemyTint(e) {
      if (e.frozenTimer > 0 || e.frostTimer > 0) {
        e.sprite.setTint(8120831).setTintMode(import_phaser.default.TintModes.MULTIPLY);
      } else {
        e.sprite.clearTint().setTintMode(import_phaser.default.TintModes.MULTIPLY);
      }
    }
    updateEnemyVisualTransform(e) {
      const path = this.island.enemyPath;
      const maxIdx = path.length - 1;
      const clamped = Math.max(0, Math.min(maxIdx, e.pathIndex));
      const i0 = Math.floor(clamped);
      const i1 = Math.min(maxIdx, i0 + 1);
      const frac = clamped - i0;
      const p0 = path[i0];
      const p1 = path[i1];
      const col = p0.col + (p1.col - p0.col) * frac;
      const row = p0.row + (p1.row - p0.row) * frac;
      const wp = this.gridToWorld(col, row);
      e.sprite.setPosition(wp.x, wp.y);
      const scale = this.cellSize * 1.28 / 512;
      e.sprite.setScale(scale);
      if (i1 !== i0) {
        const ang = Math.atan2(p1.row - p0.row, p1.col - p0.col);
        e.sprite.setRotation(ang + Math.PI * 0.5);
      }
      const barW = Math.max(28, this.cellSize * 0.52);
      e.hpBarBg.setPosition(wp.x, wp.y - this.cellSize * 0.4).setSize(barW, 5);
      const ratio = Math.max(0, e.hp / e.maxHp);
      e.hpBarFill.setPosition(wp.x - barW * 0.5 + 1, wp.y - this.cellSize * 0.4).setSize((barW - 2) * ratio, 3);
    }
    updateBossVisualTransform() {
      if (!this.boss) return;
      const b = this.boss;
      const wp = this.gridToWorld(b.col, b.row);
      b.sprite.setPosition(wp.x, wp.y);
      let scaleFactor = 2.25;
      let baseRot = 0;
      if (b.kind === "tide_crab_king") {
        scaleFactor = 1.9;
        baseRot = -Math.PI * 0.5;
      } else if (b.kind === "reef_fiend") {
        scaleFactor = 2.05;
      } else if (b.kind === "eclipse_wraith") {
        scaleFactor = 2.95;
      }
      b.sprite.setScale(this.cellSize * scaleFactor / 512);
      b.sprite.setRotation(baseRot + Math.sin(this.elapsedTime * 2) * 0.06);
      for (const pt of b.weakPoints) {
        const px = wp.x + pt.offsetCol * this.cellSize;
        const py = wp.y + pt.offsetRow * this.cellSize;
        pt.ring.setPosition(px, py);
        pt.core.setPosition(px, py);
        const active = pt.cooldown <= 0;
        pt.ring.setVisible(active);
        pt.core.setVisible(active);
        if (active) {
          const pulse = 1 + Math.sin(this.elapsedTime * 7 + pt.id) * 0.14 + pt.charge * 0.25;
          pt.ring.setScale(pulse);
          pt.core.setFillStyle(pt.charge > 0.5 ? 16777215 : 16738016, 1);
        }
      }
    }
    spawnFloatingPopup(x, y, label, color) {
      const text = this.add.text(x, y, label, {
        fontFamily: "'SpectralTitle', 'WenQuanYi Zen Hei', 'PingFang SC', sans-serif",
        fontSize: "14px",
        fontStyle: "bold",
        color,
        stroke: "#070d1b",
        strokeThickness: 4
      }).setOrigin(0.5, 0.5).setDepth(26);
      this.popups.push({ text, vy: -34, life: 0.72, maxLife: 0.72 });
    }
    renderBeamsAndVfx(dt) {
      const t = this.elapsedTime;
      const pal = this.island.palette;
      const overdrive = this.skillStates.overdrive.activeRemaining > 0;
      const shieldActive = this.skillStates.shield.activeRemaining > 0;
      const tg = this.tideGraphics;
      tg.clear();
      const renderShadowSet = /* @__PURE__ */ new Set([...this.shadowTiles, ...this.safeZoneTiles]);
      for (const key of renderShadowSet) {
        const [cs, rs] = key.split(",").map(Number);
        const x = this.boardX + cs * this.cellSize + 4;
        const y = this.boardY + rs * this.cellSize + 4;
        const w = this.cellSize - 8;
        const isShrink = this.safeZoneTiles.has(key);
        const alpha = (isShrink ? 0.54 : 0.44) + Math.sin(t * 3.5 + cs + rs) * 0.1;
        tg.fillStyle(328210, 0.45);
        tg.fillRoundedRect(x + 2, y + 3, w, w, 10);
        tg.fillStyle(isShrink ? 1967920 : pal.tideFog, alpha);
        tg.fillRoundedRect(x, y, w, w, 10);
        tg.lineStyle(1.4, isShrink ? 14247679 : 10188287, 0.4);
        tg.strokeCircle(x + w * 0.5, y + w * 0.5, w * (0.28 + Math.sin(t * 2.6 + cs) * 0.04));
        tg.lineStyle(2, isShrink ? 12598783 : pal.tideRing, 0.72);
        tg.strokeRoundedRect(x, y, w, w, 10);
      }
      let glowIdx = 0;
      const placeGlow = (x, y, radiusPx, tint, alpha) => {
        if (glowIdx >= this.ambientGlowPool.length) return;
        const img = this.ambientGlowPool[glowIdx++];
        img.setPosition(x, y).setDisplaySize(radiusPx * 2, radiusPx * 2).setTint(tint).setAlpha(alpha).setVisible(true);
      };
      const lhPos = this.gridToWorld(this.island.lighthousePos.col, this.island.lighthousePos.row);
      const lhBreath = 1 + Math.sin(t * 2.4) * 0.06;
      placeGlow(lhPos.x, lhPos.y, this.cellSize * (overdrive ? 1.85 : 1.45) * lhBreath, overdrive ? 16770170 : 16760663, overdrive ? 0.46 : 0.34);
      if (overdrive) {
        placeGlow(this.aydanSprite.x, this.aydanSprite.y, this.cellSize * 1.15, 16770682, 0.42);
      }
      const beamRenderList = [];
      for (const seg of this.currentBeams) {
        const p1 = this.gridToWorld(seg.fromCol, seg.fromRow);
        const p2 = this.gridToWorld(seg.toCol, seg.toRow);
        const palette = getBeamPalette(seg, overdrive);
        const power = seg.damageMultiplier * (overdrive ? 1.6 : 1);
        beamRenderList.push({ x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y, seg, palette, power });
        const segLen = Math.hypot(p2.x - p1.x, p2.y - p1.y);
        const steps = Math.max(1, Math.min(3, Math.round(segLen / (this.cellSize * 1.65))));
        for (let s = 1; s <= steps; s++) {
          const frac = s / (steps + 0.5);
          placeGlow(p1.x + (p2.x - p1.x) * frac, p1.y + (p2.y - p1.y) * frac, this.cellSize * 0.92, palette.aura, 0.2);
        }
      }
      const eg = this.entityBaseGraphics;
      eg.clear();
      eg.fillStyle(264212, 0.42);
      eg.fillEllipse(this.aydanSprite.x + 2, this.aydanSprite.y + this.cellSize * 0.32, this.cellSize * 0.48, this.cellSize * 0.18);
      const lhR = this.cellSize * 0.43;
      eg.fillStyle(198418, 0.36);
      eg.fillCircle(lhPos.x + 3.5, lhPos.y + 5, lhR * 1.04);
      eg.fillStyle(396572, 0.45);
      eg.fillCircle(lhPos.x + 1.8, lhPos.y + 2.8, lhR);
      eg.fillStyle(1781066, 0.94);
      eg.fillCircle(lhPos.x, lhPos.y, lhR);
      eg.lineStyle(1.8, 16766835, 0.72);
      eg.strokeCircle(lhPos.x, lhPos.y, lhR);
      eg.lineStyle(1.3, 16774614, 0.48);
      eg.beginPath();
      eg.arc(lhPos.x, lhPos.y, lhR - 1.5, Math.PI * 0.9, Math.PI * 1.65, false);
      eg.strokePath();
      if (shieldActive) {
        const domeR = this.cellSize * 2.4 * (0.98 + Math.sin(t * 4) * 0.02);
        eg.fillStyle(10942392, 0.08);
        eg.fillCircle(lhPos.x, lhPos.y, domeR);
        eg.lineStyle(2.2, 10942392, 0.58 + Math.sin(t * 6) * 0.15);
        eg.strokeCircle(lhPos.x, lhPos.y, domeR);
      }
      const activeRefractionNodes = [];
      const lensR = this.cellSize * 0.38;
      for (const lens of this.lenses) {
        const lp = this.gridToWorld(lens.col, lens.row);
        const isLit = this.litLensIds.has(lens.id);
        const lensColor = getLensGlowColor(lens.type);
        eg.fillStyle(198418, 0.34);
        eg.fillCircle(lp.x + 3.5, lp.y + 5, lensR * 1.05);
        eg.fillStyle(330520, 0.42);
        eg.fillCircle(lp.x + 1.8, lp.y + 2.8, lensR * 1.01);
        eg.fillStyle(isLit ? 2242652 : 1583170, 0.95);
        eg.fillCircle(lp.x, lp.y, lensR);
        eg.lineStyle(2, 462364, 0.58);
        eg.beginPath();
        eg.arc(lp.x, lp.y, lensR, 0.05, Math.PI * 0.85, false);
        eg.strokePath();
        eg.lineStyle(1.5, 16774619, isLit ? 0.62 : 0.38);
        eg.beginPath();
        eg.arc(lp.x, lp.y, lensR - 1, Math.PI * 0.95, Math.PI * 1.72, false);
        eg.strokePath();
        eg.lineStyle(isLit ? 1.8 : 1.2, lensColor, isLit ? 0.78 : 0.38);
        eg.strokeCircle(lp.x, lp.y, lensR * 0.88);
        if (isLit) {
          const intensity = lens.type === "amplifier" ? 1.35 : lens.type === "splitter" ? 1.2 : 1;
          activeRefractionNodes.push({
            x: lp.x,
            y: lp.y,
            color: lensColor,
            intensity,
            isSplitter: lens.type === "splitter",
            type: lens.type
          });
          const nodePulse = 1 + Math.sin(t * 5.2 + lens.col + lens.row) * 0.08;
          placeGlow(lp.x, lp.y, this.cellSize * 1.18 * nodePulse, lensColor, 0.36);
          if (this.upgrades.nodeScorchDps > 0) {
            eg.lineStyle(1.8, 16743245, 0.38 + Math.sin(t * 6) * 0.1);
            eg.strokeCircle(lp.x, lp.y, this.cellSize * 1.18);
          }
          if (this.upgrades.nodeFrostAura) {
            eg.lineStyle(1.8, 7400703, 0.38 + Math.cos(t * 5) * 0.1);
            eg.strokeCircle(lp.x, lp.y, this.cellSize * 1.28);
          }
        }
      }
      const activeResonatingCrystals = [];
      const crysR = this.cellSize * 0.39;
      for (const c of this.crystals) {
        c.sprite.rotation += dt * 0.45;
        const glowAlpha = c.cooldown > 0 ? 0.07 : 0.2 + c.charge * 0.52;
        c.ring.setFillStyle(16765545, glowAlpha);
        const cp = this.gridToWorld(c.col, c.row);
        const isHit = this.activeCrystalCoords.has(tileKey(c.col, c.row));
        eg.fillStyle(198418, 0.35);
        eg.fillCircle(cp.x + 3.2, cp.y + 4.8, crysR * 1.04);
        eg.fillStyle(1714758, 0.92);
        eg.fillCircle(cp.x, cp.y, crysR);
        eg.lineStyle(1.4, 16773316, isHit ? 0.65 : 0.34);
        eg.beginPath();
        eg.arc(cp.x, cp.y, crysR - 1, Math.PI * 0.95, Math.PI * 1.72, false);
        eg.strokePath();
        eg.lineStyle(1.4, 16766318, 0.45 + c.charge * 0.45);
        eg.strokeCircle(cp.x, cp.y, crysR);
        if (c.cooldown <= 0 && (isHit || c.charge > 0.08)) {
          const crysPulse = 1 + Math.sin(t * 6.5) * 0.08;
          placeGlow(cp.x, cp.y, this.cellSize * (1.05 + c.charge * 0.45) * crysPulse, 16764772, 0.26 + c.charge * 0.26);
          if (isHit) {
            activeResonatingCrystals.push({ x: cp.x, y: cp.y, charge: c.charge });
          }
        }
      }
      for (let i = glowIdx; i < this.ambientGlowPool.length; i++) {
        this.ambientGlowPool[i].setVisible(false);
      }
      const bg = this.beamGraphics;
      bg.clear();
      for (let idx = 0; idx < beamRenderList.length; idx++) {
        const { x1, y1, x2, y2, seg, palette, power } = beamRenderList[idx];
        const dx = x2 - x1;
        const dy = y2 - y1;
        const len = Math.hypot(dx, dy);
        if (len < 2) continue;
        const splitScale = seg.isSplitChild ? 0.84 : 1;
        const thicknessBoost = Math.min(2, 0.9 + power * 0.35) * splitScale * (overdrive ? 1.28 : 1);
        const slowPulse = 1 + Math.sin(t * 4.2 + idx * 0.7) * 0.09;
        const fastPulse = 1 + Math.sin(t * 9.5 + idx * 1.1) * 0.06;
        bg.lineStyle(22 * thicknessBoost * slowPulse, palette.aura, 0.12);
        bg.lineBetween(x1, y1, x2, y2);
        bg.lineStyle(12.5 * thicknessBoost * fastPulse, palette.mid, 0.25);
        bg.lineBetween(x1, y1, x2, y2);
        bg.lineStyle(5.6 * thicknessBoost, palette.mid, 0.56);
        bg.lineBetween(x1, y1, x2, y2);
        bg.lineStyle(2.2 * thicknessBoost, palette.core, 0.94);
        bg.lineBetween(x1, y1, x2, y2);
        const ux = dx / len;
        const uy = dy / len;
        const nx = -uy;
        const ny = ux;
        const waveSteps = 7;
        const waveAmp = 2.4 * thicknessBoost;
        bg.lineStyle(1.35 * thicknessBoost, palette.spark, 0.45);
        bg.beginPath();
        for (let s = 0; s <= waveSteps; s++) {
          const frac = s / waveSteps;
          const env = Math.sin(frac * Math.PI);
          const off = Math.sin(frac * 9.5 - t * 11 + idx * 1.7) * waveAmp * env;
          const wx = x1 + dx * frac + nx * off;
          const wy = y1 + dy * frac + ny * off;
          if (s === 0) bg.moveTo(wx, wy);
          else bg.lineTo(wx, wy);
        }
        bg.strokePath();
        const pulseCount = len > this.cellSize * 2.2 ? 3 : 2;
        const speed = 1.15 + Math.min(0.65, power * 0.22);
        for (let p = 0; p < pulseCount; p++) {
          const phase = (t * speed + p / pulseCount + idx * 0.19) % 1;
          const px = x1 + dx * phase;
          const py = y1 + dy * phase;
          const tailLen = Math.min(18, len * 0.12) * thicknessBoost;
          const pAlpha = Math.sin(phase * Math.PI);
          if (pAlpha > 0.05) {
            bg.lineStyle(3.4 * thicknessBoost, palette.core, pAlpha * 0.75);
            bg.lineBetween(px - ux * tailLen, py - uy * tailLen, px + ux * (tailLen * 0.35), py + uy * (tailLen * 0.35));
            bg.fillStyle(palette.core, pAlpha * 0.92);
            bg.fillCircle(px, py, 2.8 * thicknessBoost);
          }
        }
      }
      const emitterPulse = 1 + Math.sin(t * 5.2) * 0.1;
      bg.fillStyle(16765545, 0.22);
      bg.fillCircle(lhPos.x, lhPos.y, 16 * emitterPulse);
      drawStarburst(bg, lhPos.x, lhPos.y, 16 * emitterPulse, 3.6, 8, t * 0.45, 16774612, 0.72);
      bg.fillStyle(16777215, 0.9);
      bg.fillCircle(lhPos.x, lhPos.y, 4.2);
      for (let i = 0; i < activeRefractionNodes.length; i++) {
        const node = activeRefractionNodes[i];
        const nPulse = 1 + Math.sin(t * 6.4 + i * 1.3) * 0.12;
        const starR = (node.isSplitter ? 15.5 : node.type === "amplifier" ? 17 : 13.5) * nPulse;
        bg.fillStyle(node.color, 0.22);
        bg.fillCircle(node.x, node.y, starR * 0.85);
        drawStarburst(bg, node.x, node.y, starR, starR * 0.22, node.isSplitter ? 6 : 4, t * 0.9 + i, 16777215, 0.82);
        drawStarburst(bg, node.x, node.y, starR * 0.72, starR * 0.18, 4, -t * 0.65 + Math.PI * 0.25 + i, node.color, 0.65);
        bg.fillStyle(16777215, 0.94);
        bg.fillCircle(node.x, node.y, 3.5);
      }
      for (let i = 0; i < activeResonatingCrystals.length; i++) {
        const rc = activeResonatingCrystals[i];
        const rPulse = 1 + Math.sin(t * 8 + i) * 0.14;
        const starR = (11 + rc.charge * 9) * rPulse;
        drawStarburst(bg, rc.x, rc.y, starR, starR * 0.24, 4, t * 1.1 + i, 16775121, 0.78);
        drawStarburst(bg, rc.x, rc.y, starR * 0.65, starR * 0.18, 4, -t * 0.8 + Math.PI * 0.25, 16765545, 0.6);
      }
      this.lightParticles.emitBeamMotes(dt, beamRenderList);
      this.lightParticles.emitRefractionAmbient(dt, activeRefractionNodes);
      this.lightParticles.emitCrystalResonance(dt, activeResonatingCrystals);
      this.lightParticles.updateAndRender(dt, t, this.particleGraphics);
      const vg = this.vfxGraphics;
      vg.clear();
      for (let i = this.burstRings.length - 1; i >= 0; i--) {
        const r = this.burstRings[i];
        r.life -= dt;
        if (r.life <= 0) {
          this.burstRings.splice(i, 1);
          continue;
        }
        const p = 1 - r.life / r.maxLife;
        const curR = r.radius + (r.maxRadius - r.radius) * p;
        vg.lineStyle(4 * (1 - p), r.color, (1 - p) * 0.9);
        vg.strokeCircle(r.x, r.y, curR);
        vg.fillStyle(r.color, (1 - p) * 0.18);
        vg.fillCircle(r.x, r.y, curR);
      }
      for (let i = this.popups.length - 1; i >= 0; i--) {
        const pop = this.popups[i];
        pop.life -= dt;
        if (pop.life <= 0) {
          pop.text.destroy();
          this.popups.splice(i, 1);
          continue;
        }
        pop.text.y += pop.vy * dt;
        pop.text.setAlpha(Math.min(1, pop.life / (pop.maxLife * 0.45)));
      }
    }
    updateHudTexts() {
      const cfg = this.island.waves[this.waveIndex];
      this.hudWaveText.setText(`${this.island.name} \xB7 ${cfg.wave}/${this.island.waves.length}`);
      this.hudLivesText.setText(
        this.shieldCharges > 0 ? `\u2764 ${this.lives}/${this.maxLives} \u{1F6E1}${this.shieldCharges}` : `\u2764 ${this.lives}/${this.maxLives}`
      );
      this.hudScoreText.setText(`\u79EF\u5206 ${this.score}`);
      this.hudEnergyText.setText(`\u26A1\u6298\u5C04 ${this.upgrades.maxEnergy}`);
      if (cfg.isWarmup) {
        const pct = Math.round((this.crystals[0]?.charge ?? 0) * 100);
        this.hudObjectiveText.setText(`${cfg.subtitle} (${pct}%)`);
      } else {
        this.hudObjectiveText.setText(cfg.subtitle);
      }
      if (this.tidePurifiedTimer > 0) {
        this.hudTideText.setText(`\u2728 \u6697\u5F71\u51C0\u5316: ${Math.ceil(this.tidePurifiedTimer)}s`).setColor("#a8f8ba").setVisible(true);
      } else if (cfg.hasTideEvent) {
        const label = cfg.shrinkSafeZone ? "\u{1F30A} \u7F29\u5708\u6F6E\u6C50" : "\u{1F30A} \u6F6E\u6C50\u53D8\u5316";
        this.hudTideText.setText(`${label}: ${Math.ceil(this.tideCountdown)}s`).setColor("#9fd8ff").setVisible(true);
      } else {
        this.hudTideText.setVisible(false);
      }
      if (this.boss) {
        this.hudBossBarBg.setVisible(true);
        this.hudBossBarFill.setVisible(true);
        this.hudBossLabel.setVisible(true);
        this.hudBossLabel.setText(`${this.boss.name} ${Math.ceil(this.boss.hp)}/${this.boss.maxHp}`);
        this.hudBossBarFill.setSize(276 * Math.max(0, this.boss.hp / this.boss.maxHp), 10);
      } else {
        this.hudBossBarBg.setVisible(false);
        this.hudBossBarFill.setVisible(false);
        this.hudBossLabel.setVisible(false);
      }
    }
    registerWindowGameHandle() {
      const self = this;
      window.game = {
        get state() {
          return {
            screen: self.screen,
            islandId: self.island.id,
            islandName: self.island.name,
            islandIndex: self.islandIndex,
            maxIslands: ISLANDS.length,
            wave: self.waveIndex + 1,
            maxWaves: self.island.waves.length,
            score: self.score,
            lives: self.lives,
            maxLives: self.maxLives,
            shieldCharges: self.shieldCharges,
            kills: self.kills,
            beamEnergyCap: self.upgrades.maxEnergy,
            tideActive: self.shadowTiles.size > 0 || self.safeZoneTiles.size > 0,
            safeZoneInset: self.safeZoneInset,
            lightEnergy: Math.round(self.lightEnergy),
            maxLightEnergy: self.maxLightEnergy,
            overdriveActive: self.skillStates.overdrive.activeRemaining > 0,
            player: {
              x: self.lighthouseSprite?.x ?? 0,
              y: self.lighthouseSprite?.y ?? 0,
              lighthouseDir: self.lighthouseDir,
              lensesPlaced: self.lenses.length,
              inventoryCount: self.trayLenses.length
            },
            skills: {
              overdrive: {
                cooldown: Number(self.skillStates.overdrive.cooldownRemaining.toFixed(2)),
                active: Number(self.skillStates.overdrive.activeRemaining.toFixed(2)),
                ready: self.skillStates.overdrive.cooldownRemaining <= 0.05 && self.lightEnergy >= 30
              },
              pulse: {
                cooldown: Number(self.skillStates.pulse.cooldownRemaining.toFixed(2)),
                active: 0,
                ready: self.skillStates.pulse.cooldownRemaining <= 0.05 && self.lightEnergy >= 40
              },
              shield: {
                cooldown: Number(self.skillStates.shield.cooldownRemaining.toFixed(2)),
                active: Number(self.skillStates.shield.activeRemaining.toFixed(2)),
                ready: self.skillStates.shield.cooldownRemaining <= 0.05 && self.lightEnergy >= 45
              }
            },
            enemiesAlive: self.enemies.length,
            bossHp: self.boss?.hp ?? 0,
            bossMaxHp: self.boss?.maxHp ?? 0,
            hitstopRemaining: self.hitstopRemaining,
            assetsReady: self.assetsReady,
            bgmKey: self.audio?.getCurrentBgmKey(),
            ambientKey: self.audio?.getCurrentAmbKey()
          };
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds / 0.016));
          const stepDt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.stepSimulation(stepDt);
          }
        },
        pause() {
          self.paused = true;
        },
        resume() {
          self.paused = false;
        },
        rotateLighthouse() {
          self.lighthouseDir = (self.lighthouseDir + 1) % 8;
          self.recomputeBeams();
          self.positionBoardEntities();
        },
        jumpToWave(waveNum) {
          const idx = Math.max(0, Math.min(self.island.waves.length - 1, waveNum - 1));
          self.upgradePanel.classList.add("hidden");
          self.endPanel.classList.add("hidden");
          self.islandPanel.classList.add("hidden");
          self.screen = "playing";
          self.setupWave(idx, false);
          self.computeLayout();
        },
        selectIsland(islandId) {
          const isl = getIslandById(islandId);
          self.startNewRun(isl.index, false);
        },
        useSkill(skillId) {
          return self.activateSkill(skillId);
        }
      };
    }
  };

  // src/main.ts
  async function boot() {
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 1200))
      ]);
    } catch {
    }
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-root",
      width: window.innerWidth || 1280,
      height: window.innerHeight || 720,
      backgroundColor: "#070d1c",
      render: {
        mipmapFilter: "LINEAR_MIPMAP_LINEAR",
        antialias: true
      },
      scale: {
        mode: import_phaser2.default.Scale.NONE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      scene: [TidelightScene]
    };
    new import_phaser2.default.Game(config);
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWV2THplbS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvVGlkZWxpZ2h0U2NlbmUudHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9pc2xhbmRzLnRzIiwgIi4uL3NyYy9vcHRpY3MudHMiLCAiLi4vc3JjL3BsYXRmb3JtLnRzIiwgIi4uL3NyYy9za2lsbHMudHMiLCAiLi4vc3JjL3VwZ3JhZGVzLnRzIiwgIi4uL3NyYy92ZngudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgVGlkZWxpZ2h0U2NlbmUgfSBmcm9tICcuL3NjZW5lcy9UaWRlbGlnaHRTY2VuZSc7XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gIHRyeSB7XG4gICAgYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgIGRvY3VtZW50LmZvbnRzLnJlYWR5LFxuICAgICAgbmV3IFByb21pc2U8dm9pZD4oKHJlc29sdmUpID0+IHNldFRpbWVvdXQocmVzb2x2ZSwgMTIwMCkpLFxuICAgIF0pO1xuICB9IGNhdGNoIHtcbiAgICAvLyBQcm9jZWVkIGNsZWFubHkgaWYgZm9udCBBUEkgdW5hdmFpbGFibGVcbiAgfVxuXG4gIGNvbnN0IGNvbmZpZzogUGhhc2VyLlR5cGVzLkNvcmUuR2FtZUNvbmZpZyA9IHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLXJvb3QnLFxuICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCB8fCAxMjgwLFxuICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0IHx8IDcyMCxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMDcwZDFjJyxcbiAgICByZW5kZXI6IHtcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICB9LFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuTk9ORSxcbiAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgfSxcbiAgICBzY2VuZTogW1RpZGVsaWdodFNjZW5lXSxcbiAgfTtcblxuICBuZXcgUGhhc2VyLkdhbWUoY29uZmlnKTtcbn1cblxudm9pZCBib290KCk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHsgZ2V0SXNsYW5kQnlJZCwgSVNMQU5EUywgSXNsYW5kQ29uZmlnLCBMRU5TX01FVEEsIFdhdmVDb25maWcgfSBmcm9tICcuLi9pc2xhbmRzJztcbmltcG9ydCB7IERJUl9WRUNUT1JTLCBHUklEX1NJWkUsIHBvaW50VG9TZWdtZW50RGlzdFNxLCB0aWxlS2V5LCB0cmFjZUxpZ2h0QmVhbXMgfSBmcm9tICcuLi9vcHRpY3MnO1xuaW1wb3J0IHsgaGlkZVRvdWNoR2FtZXBhZCwgbG9hZFJlY29yZHMsIHNhdmVSZWNvcmRzIH0gZnJvbSAnLi4vcGxhdGZvcm0nO1xuaW1wb3J0IHsgQVlEQU5fUEFTU0lWRSwgQVlEQU5fU0tJTExTLCBBY3RpdmVTa2lsbENvbmZpZyB9IGZyb20gJy4uL3NraWxscyc7XG5pbXBvcnQge1xuICBCZWFtU2VnbWVudCxcbiAgQm9zc0tpbmQsXG4gIEdhbWVTY3JlZW4sXG4gIEdyaWRDb29yZCxcbiAgSXNsYW5kSWQsXG4gIExlbnNJdGVtLFxuICBMZW5zVHlwZSxcbiAgU2F2ZVJlY29yZCxcbiAgU2tpbGxJZCxcbiAgU2tpbGxSdW50aW1lU3RhdGUsXG4gIFVwZ3JhZGVPcHRpb24sXG59IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7IGJ1aWxkVXBncmFkZVBvb2wsIFJ1blVwZ3JhZGVzU3RhdGUgfSBmcm9tICcuLi91cGdyYWRlcyc7XG5pbXBvcnQgeyBkcmF3U3RhcmJ1cnN0LCBnZXRCZWFtUGFsZXR0ZSwgZ2V0TGVuc0dsb3dDb2xvciwgTGlnaHRQYXJ0aWNsZVN5c3RlbSB9IGZyb20gJy4uL3ZmeCc7XG5cbmludGVyZmFjZSBFbmVteUVudGl0eSB7XG4gIGlkOiBudW1iZXI7XG4gIGtpbmQ6ICdzaGFkb3dfYmVhc3QnIHwgJ3RpZGVfY3JhYic7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLlNwcml0ZTtcbiAgaHBCYXJCZzogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgaHBCYXJGaWxsOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwYXRoSW5kZXg6IG51bWJlcjsgLy8gZmxvYXQgcHJvZ3Jlc3MgYWxvbmcgaXNsYW5kLmVuZW15UGF0aFxuICBocDogbnVtYmVyO1xuICBtYXhIcDogbnVtYmVyO1xuICBiYXNlU3BlZWQ6IG51bWJlcjtcbiAgcmV3YXJkOiBudW1iZXI7XG4gIGZyb3N0VGltZXI6IG51bWJlcjtcbiAgZnJvc3RBY2N1bTogbnVtYmVyO1xuICBmcm96ZW5UaW1lcjogbnVtYmVyO1xuICBidXJzdENvb2xkb3duOiBudW1iZXI7XG4gIGhpdEZsYXNoVGltZXI6IG51bWJlcjtcbiAgZG1nUG9wdXBUaW1lcjogbnVtYmVyO1xuICBkbWdQb3B1cEFjY3VtOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBCb3NzV2Vha1BvaW50IHtcbiAgaWQ6IG51bWJlcjtcbiAgb2Zmc2V0Q29sOiBudW1iZXI7XG4gIG9mZnNldFJvdzogbnVtYmVyO1xuICBjaGFyZ2U6IG51bWJlcjtcbiAgY29vbGRvd246IG51bWJlcjsgLy8gPjAgbWVhbnMgc2hhdHRlcmVkICYgcmVnZW5lcmF0aW5nXG4gIHJpbmc6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7XG4gIGNvcmU6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7XG59XG5cbmludGVyZmFjZSBCb3NzRW50aXR5IHtcbiAga2luZDogQm9zc0tpbmQ7XG4gIG5hbWU6IHN0cmluZztcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xuICBjb2w6IG51bWJlcjtcbiAgcm93OiBudW1iZXI7XG4gIGRpclk6IG51bWJlcjtcbiAgaHA6IG51bWJlcjtcbiAgbWF4SHA6IG51bWJlcjtcbiAgd2Vha1BvaW50czogQm9zc1dlYWtQb2ludFtdO1xuICBoaXRGbGFzaFRpbWVyOiBudW1iZXI7XG4gIGRtZ1BvcHVwVGltZXI6IG51bWJlcjtcbiAgZG1nUG9wdXBBY2N1bTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgQ3J5c3RhbE5vZGUge1xuICBjb2w6IG51bWJlcjtcbiAgcm93OiBudW1iZXI7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLlNwcml0ZTtcbiAgcmluZzogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbiAgY2hhcmdlOiBudW1iZXI7XG4gIGNvb2xkb3duOiBudW1iZXI7XG4gIGlzV2FybXVwVGFyZ2V0OiBib29sZWFuO1xufVxuXG5pbnRlcmZhY2UgRmxvYXRpbmdQb3B1cCB7XG4gIHRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIEJ1cnN0UmluZ1ZmeCB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICByYWRpdXM6IG51bWJlcjtcbiAgbWF4UmFkaXVzOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgU2tpbGxTbG90VWkge1xuICBjZmc6IEFjdGl2ZVNraWxsQ29uZmlnO1xuICBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIGJnOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBpY29uOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIGNkTWFzazogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgY2RUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgY29zdFRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBuYW1lVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIGtleUJhZGdlOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbn1cblxuZXhwb3J0IGNsYXNzIFRpZGVsaWdodFNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBhdWRpbyE6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBzYXZlUmVjb3JkOiBTYXZlUmVjb3JkID0ge1xuICAgIHNjaGVtYVZlcnNpb246IDIsXG4gICAgYmVzdFNjb3JlOiAwLFxuICAgIGJlc3RXYXZlOiAwLFxuICAgIHZpY3RvcmllczogMCxcbiAgICBjbGVhcmVkSXNsYW5kczogW10sXG4gICAgaXNsYW5kQmVzdFNjb3Jlczoge30sXG4gIH07XG5cbiAgLy8gTGF5b3V0IGdlb21ldHJ5XG4gIHByaXZhdGUgdmlld1cgPSAxMjgwO1xuICBwcml2YXRlIHZpZXdIID0gNzIwO1xuICBwcml2YXRlIGJvYXJkWCA9IDA7XG4gIHByaXZhdGUgYm9hcmRZID0gMDtcbiAgcHJpdmF0ZSBib2FyZFNpemUgPSA0OTA7XG4gIHByaXZhdGUgY2VsbFNpemUgPSA3MDtcbiAgcHJpdmF0ZSB0b3BSZXNlcnZlID0gNjQ7XG4gIHByaXZhdGUgYm90dG9tUmVzZXJ2ZSA9IDkyO1xuXG4gIC8vIEdhbWUgU3RhdGVcbiAgcHJpdmF0ZSBzY3JlZW46IEdhbWVTY3JlZW4gPSAndGl0bGUnO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIGlzbGFuZEluZGV4ID0gMDtcbiAgcHJpdmF0ZSBpc2xhbmQ6IElzbGFuZENvbmZpZyA9IElTTEFORFNbMF07XG4gIHByaXZhdGUgcGF0aFNldCA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBwcml2YXRlIHdhdmVJbmRleCA9IDA7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIGxpdmVzID0gNTtcbiAgcHJpdmF0ZSBtYXhMaXZlcyA9IDU7XG4gIHByaXZhdGUgc2hpZWxkQ2hhcmdlcyA9IDA7XG4gIHByaXZhdGUga2lsbHMgPSAwO1xuICBwcml2YXRlIGhpdHN0b3BSZW1haW5pbmcgPSAwO1xuICBwcml2YXRlIGVsYXBzZWRUaW1lID0gMDtcblxuICAvLyBBeWRhbiBMaWdodCBFbmVyZ3kgJiBTa2lsbHNcbiAgcHJpdmF0ZSBsaWdodEVuZXJneSA9IDUwO1xuICBwcml2YXRlIG1heExpZ2h0RW5lcmd5ID0gMTAwO1xuICBwcml2YXRlIHNraWxsU3RhdGVzOiBSZWNvcmQ8U2tpbGxJZCwgU2tpbGxSdW50aW1lU3RhdGU+ID0ge1xuICAgIG92ZXJkcml2ZTogeyBpZDogJ292ZXJkcml2ZScsIGNvb2xkb3duUmVtYWluaW5nOiAwLCBhY3RpdmVSZW1haW5pbmc6IDAgfSxcbiAgICBwdWxzZTogeyBpZDogJ3B1bHNlJywgY29vbGRvd25SZW1haW5pbmc6IDAsIGFjdGl2ZVJlbWFpbmluZzogMCB9LFxuICAgIHNoaWVsZDogeyBpZDogJ3NoaWVsZCcsIGNvb2xkb3duUmVtYWluaW5nOiAwLCBhY3RpdmVSZW1haW5pbmc6IDAgfSxcbiAgfTtcbiAgcHJpdmF0ZSB0aWRlUHVyaWZpZWRUaW1lciA9IDA7XG4gIHByaXZhdGUgc2FmZVpvbmVJbnNldCA9IDA7XG5cbiAgLy8gT3B0aWNzICYgVXBncmFkZXNcbiAgcHJpdmF0ZSBsaWdodGhvdXNlRGlyID0gMDtcbiAgcHJpdmF0ZSBsZW5zZXM6IExlbnNJdGVtW10gPSBbXTtcbiAgcHJpdmF0ZSB0cmF5TGVuc2VzOiBMZW5zVHlwZVtdID0gW107XG4gIHByaXZhdGUgc2VsZWN0ZWRUcmF5SW5kZXg6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHNlbGVjdGVkTGVuc0lkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBuZXh0TGVuc1NlcSA9IDE7XG4gIHByaXZhdGUgdXBncmFkZXMhOiBSdW5VcGdyYWRlc1N0YXRlO1xuICBwcml2YXRlIGN1cnJlbnRCZWFtczogQmVhbVNlZ21lbnRbXSA9IFtdO1xuXG4gIC8vIFdhdmUgJiBUaWRlIFN0YXRlXG4gIHByaXZhdGUgd2F2ZVRpbWVyID0gMDtcbiAgcHJpdmF0ZSBzcGF3bkluZGV4ID0gMDtcbiAgcHJpdmF0ZSBlbmVtaWVzOiBFbmVteUVudGl0eVtdID0gW107XG4gIHByaXZhdGUgbmV4dEVuZW15SWQgPSAxO1xuICBwcml2YXRlIGJvc3M6IEJvc3NFbnRpdHkgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBjcnlzdGFsczogQ3J5c3RhbE5vZGVbXSA9IFtdO1xuICBwcml2YXRlIHNoYWRvd1RpbGVzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIHByaXZhdGUgc2FmZVpvbmVUaWxlcyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBwcml2YXRlIHRpZGVDb3VudGRvd24gPSAwO1xuICBwcml2YXRlIHRpZGVXYXZlQ291bnQgPSAwO1xuICBwcml2YXRlIHdhdmVDbGVhckRlbGF5ID0gLTE7XG5cbiAgLy8gVmlzdWFsIExheWVyc1xuICBwcml2YXRlIGJnSW1hZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgYm9hcmRHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB0aWRlR3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgYW1iaWVudEdsb3dQb29sOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2VbXSA9IFtdO1xuICBwcml2YXRlIGVudGl0eUJhc2VHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBiZWFtR3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgcGFydGljbGVHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB2ZnhHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBsaWdodGhvdXNlU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLlNwcml0ZTtcbiAgcHJpdmF0ZSBsaWdodGhvdXNlQXJyb3chOiBQaGFzZXIuR2FtZU9iamVjdHMuVHJpYW5nbGU7XG4gIHByaXZhdGUgYXlkYW5TcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xuICBwcml2YXRlIGxlbnNTcHJpdGVzID0gbmV3IE1hcDxzdHJpbmcsIFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU+KCk7XG4gIHByaXZhdGUgd2FybXVwSGludFJpbmc/OiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICBwcml2YXRlIHdhcm11cEhpbnRUZXh0PzogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgdGl0bGVTdGFydFpvbmU/OiBQaGFzZXIuR2FtZU9iamVjdHMuWm9uZTtcblxuICAvLyBJbi1jYW52YXMgSFVEICYgQm90dG9tIERvY2tcbiAgcHJpdmF0ZSBodWRDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGh1ZFRvcEJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGh1ZEJvdHRvbUJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGh1ZFdhdmVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgaHVkTGl2ZXNUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgaHVkU2NvcmVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgaHVkRW5lcmd5VGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGh1ZE9iamVjdGl2ZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBodWRUaWRlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGh1ZE1hcEJ0biE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGh1ZE11dGVCdG4hOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBodWRCb3NzQmFyQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIGh1ZEJvc3NCYXJGaWxsITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSBodWRCb3NzTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICAvLyBTa2lsbCBEb2NrIFVJIGluc2lkZSBIVURcbiAgcHJpdmF0ZSBza2lsbERvY2tHcm91cCE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgcGFzc2l2ZUJhZGdlSWNvbiE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBwYXNzaXZlQm9udXNUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgZW5lcmd5QmFyQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIGVuZXJneUJhckZpbGwhOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIGVuZXJneUJhckxhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc2tpbGxTbG90czogU2tpbGxTbG90VWlbXSA9IFtdO1xuICBwcml2YXRlIHNraWxsRGl2aWRlciE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG5cbiAgLy8gVHJheSBzbG90cyBpbnNpZGUgSFVEXG4gIHByaXZhdGUgdHJheVNsb3RDb250YWluZXJzOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyW10gPSBbXTtcbiAgcHJpdmF0ZSB0cmF5SGludFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICAvLyBWRlggcG9vbHMgJiBhY3RpdmUgb3B0aWMgbm9kZSB0cmFja2luZ1xuICBwcml2YXRlIHBvcHVwczogRmxvYXRpbmdQb3B1cFtdID0gW107XG4gIHByaXZhdGUgYnVyc3RSaW5nczogQnVyc3RSaW5nVmZ4W10gPSBbXTtcbiAgcHJpdmF0ZSBsaWdodFBhcnRpY2xlcyA9IG5ldyBMaWdodFBhcnRpY2xlU3lzdGVtKCk7XG4gIHByaXZhdGUgbGl0TGVuc0lkcyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBwcml2YXRlIGFjdGl2ZUNyeXN0YWxDb29yZHMgPSBuZXcgU2V0PHN0cmluZz4oKTtcblxuICAvLyBEcmFnIHN0YXRlXG4gIHByaXZhdGUgZHJhZ1N0YXRlOiB7XG4gICAgYWN0aXZlOiBib29sZWFuO1xuICAgIG1vdmVkOiBib29sZWFuO1xuICAgIHNvdXJjZTogJ2dyaWQnIHwgJ3RyYXknO1xuICAgIGxlbnNJZD86IHN0cmluZztcbiAgICB0cmF5SWR4PzogbnVtYmVyO1xuICAgIGxlbnNUeXBlOiBMZW5zVHlwZTtcbiAgICBvcmlnQ29sOiBudW1iZXI7XG4gICAgb3JpZ1JvdzogbnVtYmVyO1xuICAgIHN0YXJ0WDogbnVtYmVyO1xuICAgIHN0YXJ0WTogbnVtYmVyO1xuICAgIGdob3N0PzogUGhhc2VyLkdhbWVPYmplY3RzLlNwcml0ZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuXG4gIC8vIERPTSBPdmVybGF5c1xuICBwcml2YXRlIHRpdGxlUGFuZWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBpc2xhbmRQYW5lbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGlzbGFuZEdyaWQhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB1cGdyYWRlUGFuZWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB1cGdyYWRlR3JpZCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVuZFBhbmVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVzaXplSGFuZGxlcj86ICgpID0+IHZvaWQ7XG5cbiAgcHJpdmF0ZSBhc3NldHNSZWFkeSA9IGZhbHNlO1xuICBwcml2YXRlIGxvYWRpbmdQYW5lbCE6IEhUTUxFbGVtZW50O1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnVGlkZWxpZ2h0U2NlbmUnIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXRMb2FkaW5nVWkocGN0OiBudW1iZXIsIHN0YXR1c1RleHQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IGNsYW1wZWQgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIE1hdGgucm91bmQocGN0KSkpO1xuICAgIGNvbnN0IGZpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbG9hZGluZy1iYXItZmlsbCcpO1xuICAgIGNvbnN0IHBjdEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xvYWRpbmctcGN0Jyk7XG4gICAgY29uc3Qgc3RhdHVzRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbG9hZGluZy1zdGF0dXMnKTtcbiAgICBjb25zdCB0cmFjayA9IGZpbGw/LnBhcmVudEVsZW1lbnQ7XG4gICAgaWYgKGZpbGwpIGZpbGwuc3R5bGUud2lkdGggPSBgJHtNYXRoLm1heCg0LCBjbGFtcGVkKX0lYDtcbiAgICBpZiAocGN0RWwpIHBjdEVsLnRleHRDb250ZW50ID0gYCR7Y2xhbXBlZH0lYDtcbiAgICBpZiAoc3RhdHVzRWwpIHN0YXR1c0VsLnRleHRDb250ZW50ID0gc3RhdHVzVGV4dDtcbiAgICBpZiAodHJhY2spIHRyYWNrLnNldEF0dHJpYnV0ZSgnYXJpYS12YWx1ZW5vdycsIFN0cmluZyhjbGFtcGVkKSk7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmFzc2V0c1JlYWR5ID0gZmFsc2U7XG4gICAgdGhpcy5zZXRMb2FkaW5nVWkoNiwgJ1x1NkI2M1x1NTcyOFx1NTJBMFx1OEY3RFx1NTZEQlx1NUVBN1x1N0ZBNFx1NUM5Qlx1NzUzQlx1NTM3N1x1NEUwRVx1N0NCRVx1NzA3NS4uLicpO1xuXG4gICAgdGhpcy5sb2FkLm9uKCdwcm9ncmVzcycsICh2YWw6IG51bWJlcikgPT4ge1xuICAgICAgY29uc3QgcGN0ID0gNiArIHZhbCAqIDg0O1xuICAgICAgbGV0IG1zZyA9ICdcdTZCNjNcdTU3MjhcdTUyQTBcdThGN0RcdTU2REJcdTVFQTdcdTdGQTRcdTVDOUJcdTc1M0JcdTUzNzdcdTRFMEVcdTdDQkVcdTcwNzUuLi4nO1xuICAgICAgaWYgKHZhbCA+IDAuNDUgJiYgdmFsIDw9IDAuNzgpIHtcbiAgICAgICAgbXNnID0gJ1x1NkI2M1x1NTcyOFx1NTJBMFx1OEY3RFx1OTk5Nlx1OTg4Nlx1NTJBOFx1NzUzQlx1NEUwRVx1NjI5OFx1NTE0OVx1OTU1Q1x1NzI0Ny4uLic7XG4gICAgICB9IGVsc2UgaWYgKHZhbCA+IDAuNzgpIHtcbiAgICAgICAgbXNnID0gJ1x1NkI2M1x1NTcyOFx1NTJBMFx1OEY3RFx1NkQ3N1x1NTdERlx1NEUxM1x1NUM1RVx1OTE0RFx1NEU1MFx1NEUwRVx1NzNBRlx1NTg4M1x1OTdGM1x1NjU0OC4uLic7XG4gICAgICB9XG4gICAgICB0aGlzLnNldExvYWRpbmdVaShwY3QsIG1zZyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmxvYWQub24oJ2xvYWRlcnJvcicsIChmaWxlOiBQaGFzZXIuTG9hZGVyLkZpbGUpID0+IHtcbiAgICAgIGNvbnNvbGUud2FybignW1RpZGVsaWdodF0gQXNzZXQgbG9hZCBmYWlsZWQ6JywgZmlsZT8ua2V5LCBmaWxlPy5zcmMpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5sb2FkLmltYWdlKCdiZ19zaG9hbHMnLCAnYXNzZXRzL2JhY2tncm91bmRzL2lzbGFuZF9zZWFfYmcucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdiZ19yZWVmcycsICdhc3NldHMvYmFja2dyb3VuZHMvaXNsYW5kX3JlZWZfYmcucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdiZ19hbHRhcicsICdhc3NldHMvYmFja2dyb3VuZHMvaXNsYW5kX2FsdGFyX2JnLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYmdfYWJ5c3MnLCAnYXNzZXRzL2JhY2tncm91bmRzL2lzbGFuZF9hYnlzc19iZy5wbmcnKTtcblxuICAgIHRoaXMubG9hZC5pbWFnZSgnbGlnaHRob3VzZScsICdhc3NldHMvc3ByaXRlcy9saWdodGhvdXNlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYXlkYW4nLCAnYXNzZXRzL3Nwcml0ZXMvYXlkYW4ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdsaWdodF9jcnlzdGFsJywgJ2Fzc2V0cy9zcHJpdGVzL2xpZ2h0X2NyeXN0YWwucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzaGFkb3dfYmVhc3QnLCAnYXNzZXRzL3Nwcml0ZXMvc2hhZG93X2JlYXN0LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndGlkZV9jcmFiJywgJ2Fzc2V0cy9zcHJpdGVzL3RpZGVfY3JhYi5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3JlZWZfZmllbmQnLCAnYXNzZXRzL3Nwcml0ZXMvcmVlZl9maWVuZC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2VjbGlwc2Vfd3JhaXRoJywgJ2Fzc2V0cy9zcHJpdGVzL2VjbGlwc2Vfd3JhaXRoLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYWJ5c3NhbF9sZXZpYXRoYW4nLCAnYXNzZXRzL3Nwcml0ZXMvYWJ5c3NhbF9sZXZpYXRoYW4ucG5nJyk7XG5cbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2ljb25fc2tpbGxfb3ZlcmRyaXZlJywgJ2Fzc2V0cy9pY29ucy9za2lsbF9vdmVyZHJpdmUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdpY29uX3NraWxsX3B1bHNlJywgJ2Fzc2V0cy9pY29ucy9za2lsbF9wdWxzZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2ljb25fc2tpbGxfc2hpZWxkJywgJ2Fzc2V0cy9pY29ucy9za2lsbF9zaGllbGQucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdpY29uX3NraWxsX3Bhc3NpdmUnLCAnYXNzZXRzL2ljb25zL3NraWxsX3Bhc3NpdmUucG5nJyk7XG5cbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ2xlbnNlc19zaGVldCcsICdhc3NldHMvc3ByaXRlcy9sZW5zZXNfc2hlZXRfOHgxLnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDI1NixcbiAgICAgIGZyYW1lSGVpZ2h0OiAyNTYsXG4gICAgfSk7XG4gICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KCdzaGFkb3dfYmVhc3RfbW92ZScsICdhc3NldHMvc3ByaXRlcy9zaGFkb3dfYmVhc3RfbW92ZV84eDQucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogNTEyLFxuICAgICAgZnJhbWVIZWlnaHQ6IDUxMixcbiAgICB9KTtcbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ3RpZGVfY3JhYl9tb3ZlJywgJ2Fzc2V0cy9zcHJpdGVzL3RpZGVfY3JhYl9tb3ZlXzh4NC5wbmcnLCB7XG4gICAgICBmcmFtZVdpZHRoOiA1MTIsXG4gICAgICBmcmFtZUhlaWdodDogNTEyLFxuICAgIH0pO1xuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgncmVlZl9maWVuZF9tb3ZlJywgJ2Fzc2V0cy9zcHJpdGVzL3JlZWZfZmllbmRfbW92ZV84eDQucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogNTEyLFxuICAgICAgZnJhbWVIZWlnaHQ6IDUxMixcbiAgICB9KTtcbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ2VjbGlwc2Vfd3JhaXRoX21vdmUnLCAnYXNzZXRzL3Nwcml0ZXMvZWNsaXBzZV93cmFpdGhfbW92ZV84eDQucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogNTEyLFxuICAgICAgZnJhbWVIZWlnaHQ6IDUxMixcbiAgICB9KTtcbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ2Jvc3NfbW92ZScsICdhc3NldHMvc3ByaXRlcy9hYnlzc2FsX2xldmlhdGhhbl9tb3ZlXzh4NC5wbmcnLCB7XG4gICAgICBmcmFtZVdpZHRoOiA1MTIsXG4gICAgICBmcmFtZUhlaWdodDogNTEyLFxuICAgIH0pO1xuXG4gICAgLy8gSXNsYW5kLXNwZWNpZmljIEJHTSAmIEFtYmllbnQgc291bmRzY2FwZXNcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ2JnbV9zaG9hbHMnLCAnYXNzZXRzL2F1ZGlvL2JnbV9zaG9hbHMubXAzJyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdiZ21fcmVlZnMnLCAnYXNzZXRzL2F1ZGlvL2JnbV9yZWVmcy5tcDMnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ2JnbV9hbHRhcicsICdhc3NldHMvYXVkaW8vYmdtX2FsdGFyLm1wMycpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnYmdtX2FieXNzJywgJ2Fzc2V0cy9hdWRpby9iZ21fYWJ5c3MubXAzJyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdhbWJfc2hvYWxzJywgJ2Fzc2V0cy9hdWRpby9hbWJfc2hvYWxzLm1wMycpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnYW1iX3JlZWZzJywgJ2Fzc2V0cy9hdWRpby9hbWJfcmVlZnMubXAzJyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdhbWJfYWx0YXInLCAnYXNzZXRzL2F1ZGlvL2FtYl9hbHRhci5tcDMnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ2FtYl9hYnlzcycsICdhc3NldHMvYXVkaW8vYW1iX2FieXNzLm1wMycpO1xuXG4gICAgLy8gQ29tYmF0LCBMZW5zICYgU2tpbGwgU0ZYXG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdjbGlja19yb3RhdGUnLCAnYXNzZXRzL2F1ZGlvL2NsaWNrX3JvdGF0ZS53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ2xlbnNfcGxhY2UnLCAnYXNzZXRzL2F1ZGlvL2xlbnNfcGxhY2Uud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdsZW5zX3JlZmxlY3RvcicsICdhc3NldHMvYXVkaW8vbGVuc19yZWZsZWN0b3Iud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdsZW5zX3NwbGl0dGVyJywgJ2Fzc2V0cy9hdWRpby9sZW5zX3NwbGl0dGVyLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnbGVuc19hbXBsaWZpZXInLCAnYXNzZXRzL2F1ZGlvL2xlbnNfYW1wbGlmaWVyLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnbGVuc19mcm9zdCcsICdhc3NldHMvYXVkaW8vbGVuc19mcm9zdC53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ2xlbnNfYnVyc3QnLCAnYXNzZXRzL2F1ZGlvL2xlbnNfYnVyc3Qud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdoaXRfZW5lbXknLCAnYXNzZXRzL2F1ZGlvL2hpdF9lbmVteS53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ2RlZmVhdF9lbmVteScsICdhc3NldHMvYXVkaW8vZGVmZWF0X2VuZW15LndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnZnJvc3RfZnJlZXplJywgJ2Fzc2V0cy9hdWRpby9mcm9zdF9mcmVlemUud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdidXJzdF9leHBsb2RlJywgJ2Fzc2V0cy9hdWRpby9idXJzdF9leHBsb2RlLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnYm9zc19zcGF3bicsICdhc3NldHMvYXVkaW8vYm9zc19zcGF3bi53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ2Jvc3Nfd2Vha3BvaW50JywgJ2Fzc2V0cy9hdWRpby9ib3NzX3dlYWtwb2ludC53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ2Jvc3NfZGVmZWF0JywgJ2Fzc2V0cy9hdWRpby9ib3NzX2RlZmVhdC53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ2NyeXN0YWxfYnVyc3QnLCAnYXNzZXRzL2F1ZGlvL2NyeXN0YWxfYnVyc3Qud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCd0aWRlX3N1cmdlJywgJ2Fzc2V0cy9hdWRpby90aWRlX3N1cmdlLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygndXBncmFkZV9waWNrJywgJ2Fzc2V0cy9hdWRpby91cGdyYWRlX3BpY2sud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdsaWdodGhvdXNlX2hpdCcsICdhc3NldHMvYXVkaW8vbGlnaHRob3VzZV9oaXQud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdza2lsbF9vdmVyZHJpdmUnLCAnYXNzZXRzL2F1ZGlvL3NraWxsX292ZXJkcml2ZS53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NraWxsX3B1bHNlJywgJ2Fzc2V0cy9hdWRpby9za2lsbF9wdWxzZS53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NraWxsX3NoaWVsZCcsICdhc3NldHMvYXVkaW8vc2tpbGxfc2hpZWxkLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2tpbGxfZGVuaWVkJywgJ2Fzc2V0cy9hdWRpby9za2lsbF9kZW5pZWQud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCd3YXZlX3N0YXJ0JywgJ2Fzc2V0cy9hdWRpby93YXZlX3N0YXJ0LndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnaXNsYW5kX2NsZWFyJywgJ2Fzc2V0cy9hdWRpby9pc2xhbmRfY2xlYXIud2F2Jyk7XG4gIH1cblxuICBwdWJsaWMgaW5pdCgpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICd0aXRsZSc7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLmlzbGFuZEluZGV4ID0gMDtcbiAgICB0aGlzLmlzbGFuZCA9IElTTEFORFNbMF07XG4gICAgdGhpcy5yZWJ1aWxkUGF0aFNldCgpO1xuICAgIHRoaXMud2F2ZUluZGV4ID0gMDtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLmxpdmVzID0gNTtcbiAgICB0aGlzLm1heExpdmVzID0gNTtcbiAgICB0aGlzLnNoaWVsZENoYXJnZXMgPSAwO1xuICAgIHRoaXMua2lsbHMgPSAwO1xuICAgIHRoaXMuaGl0c3RvcFJlbWFpbmluZyA9IDA7XG4gICAgdGhpcy5lbGFwc2VkVGltZSA9IDA7XG4gICAgdGhpcy5saWdodEVuZXJneSA9IDUwO1xuICAgIHRoaXMubWF4TGlnaHRFbmVyZ3kgPSAxMDA7XG4gICAgdGhpcy50aWRlUHVyaWZpZWRUaW1lciA9IDA7XG4gICAgdGhpcy5zYWZlWm9uZUluc2V0ID0gMDtcbiAgICB0aGlzLmxpZ2h0aG91c2VEaXIgPSAwO1xuICAgIHRoaXMubGVuc2VzID0gW107XG4gICAgdGhpcy50cmF5TGVuc2VzID0gW107XG4gICAgdGhpcy5zZWxlY3RlZFRyYXlJbmRleCA9IG51bGw7XG4gICAgdGhpcy5zZWxlY3RlZExlbnNJZCA9IG51bGw7XG4gICAgdGhpcy5uZXh0TGVuc1NlcSA9IDE7XG4gICAgdGhpcy5lbmVtaWVzID0gW107XG4gICAgdGhpcy5ib3NzID0gbnVsbDtcbiAgICB0aGlzLmNyeXN0YWxzID0gW107XG4gICAgdGhpcy5zaGFkb3dUaWxlcy5jbGVhcigpO1xuICAgIHRoaXMuc2FmZVpvbmVUaWxlcy5jbGVhcigpO1xuICAgIHRoaXMucG9wdXBzID0gW107XG4gICAgdGhpcy5idXJzdFJpbmdzID0gW107XG4gICAgdGhpcy5hbWJpZW50R2xvd1Bvb2wgPSBbXTtcbiAgICB0aGlzLmxpZ2h0UGFydGljbGVzLmNsZWFyKCk7XG4gICAgdGhpcy5saXRMZW5zSWRzLmNsZWFyKCk7XG4gICAgdGhpcy5hY3RpdmVDcnlzdGFsQ29vcmRzLmNsZWFyKCk7XG4gICAgdGhpcy5sZW5zU3ByaXRlcy5jbGVhcigpO1xuICAgIHRoaXMuZHJhZ1N0YXRlID0gbnVsbDtcbiAgICB0aGlzLndhdmVDbGVhckRlbGF5ID0gLTE7XG4gIH1cblxuICBwcml2YXRlIHJlYnVpbGRQYXRoU2V0KCk6IHZvaWQge1xuICAgIHRoaXMucGF0aFNldCA9IG5ldyBTZXQ8c3RyaW5nPih0aGlzLmlzbGFuZC5lbmVteVBhdGgubWFwKChwKSA9PiB0aWxlS2V5KHAuY29sLCBwLnJvdykpKTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgaGlkZVRvdWNoR2FtZXBhZCgpO1xuICAgIHRoaXMuYXVkaW8gPSBuZXcgQXVkaW9NYW5hZ2VyKHRoaXMpO1xuICAgIHRoaXMuY3JlYXRlQW5pbWF0aW9ucygpO1xuICAgIHRoaXMuY3JlYXRlU29mdEdsb3dUZXh0dXJlKCk7XG5cbiAgICB0aGlzLmJnSW1hZ2UgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCB0aGlzLmlzbGFuZC5iZ0tleSkuc2V0RGVwdGgoMCk7XG4gICAgdGhpcy5ib2FyZEdyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyKTtcbiAgICB0aGlzLnRpZGVHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNCk7XG5cbiAgICAvLyBGZWF0aGVyZWQgcmFkaWFsIGFtYmllbnQgZ2xvdyBzcHJpdGUgcG9vbCAoZGVwdGggNS41LCBBREQgYmxlbmQpXG4gICAgdGhpcy5hbWJpZW50R2xvd1Bvb2wgPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDI0OyBpKyspIHtcbiAgICAgIGNvbnN0IGltZyA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZSgwLCAwLCAnZ2xvd19zb2Z0JylcbiAgICAgICAgLnNldERlcHRoKDUuNSlcbiAgICAgICAgLnNldEJsZW5kTW9kZShQaGFzZXIuQmxlbmRNb2Rlcy5BREQpXG4gICAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHRoaXMuYW1iaWVudEdsb3dQb29sLnB1c2goaW1nKTtcbiAgICB9XG5cbiAgICB0aGlzLmVudGl0eUJhc2VHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNi41KTtcbiAgICB0aGlzLmJlYW1HcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTIpLnNldEJsZW5kTW9kZShQaGFzZXIuQmxlbmRNb2Rlcy5BREQpO1xuICAgIHRoaXMucGFydGljbGVHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTMpLnNldEJsZW5kTW9kZShQaGFzZXIuQmxlbmRNb2Rlcy5BREQpO1xuICAgIHRoaXMudmZ4R3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDE4KTtcblxuICAgIHRoaXMubGlnaHRob3VzZVNwcml0ZSA9IHRoaXMuYWRkLnNwcml0ZSgwLCAwLCAnbGlnaHRob3VzZScpLnNldERlcHRoKDEwKTtcbiAgICB0aGlzLmxpZ2h0aG91c2VBcnJvdyA9IHRoaXMuYWRkLnRyaWFuZ2xlKDAsIDAsIDAsIC0xMCwgMTgsIDAsIDAsIDEwLCAweGZmZTQ4NCwgMC45NSkuc2V0RGVwdGgoMTMuNSk7XG4gICAgdGhpcy5heWRhblNwcml0ZSA9IHRoaXMuYWRkLnNwcml0ZSgwLCAwLCAnYXlkYW4nKS5zZXREZXB0aCgxMSk7XG5cbiAgICB0aGlzLmNyZWF0ZUh1ZCgpO1xuICAgIHRoaXMuYmluZERvbU92ZXJsYXlzKCk7XG4gICAgdGhpcy5zZXR1cEluaXRpYWxUaXRsZVNjZW5lKGZhbHNlKTtcblxuICAgIHRoaXMuY29tcHV0ZUxheW91dCgpO1xuICAgIHRoaXMucmVzaXplSGFuZGxlciA9ICgpID0+IHtcbiAgICAgIHRoaXMuc2NhbGUucmVzaXplKHdpbmRvdy5pbm5lcldpZHRoLCB3aW5kb3cuaW5uZXJIZWlnaHQpO1xuICAgICAgdGhpcy5jb21wdXRlTGF5b3V0KCk7XG4gICAgfTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnJlc2l6ZUhhbmRsZXIpIHtcbiAgICAgICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgICB9XG4gICAgICB0aGlzLmF1ZGlvPy5zdG9wQWxsKCk7XG4gICAgICB0aGlzLmNsZWFyRHluYW1pY0VudGl0aWVzKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJpbmRJbnB1dCgpO1xuICAgIHRoaXMuYmluZEtleWJvYXJkKCk7XG4gICAgdGhpcy5yZWdpc3RlcldpbmRvd0dhbWVIYW5kbGUoKTtcblxuICAgIHZvaWQgbG9hZFJlY29yZHMoKS50aGVuKChyZWMpID0+IHtcbiAgICAgIHRoaXMuc2F2ZVJlY29yZCA9IHJlYztcbiAgICAgIHRoaXMucmVmcmVzaEJlc3RSZWNvcmRCYWRnZSgpO1xuICAgIH0pO1xuXG4gICAgdm9pZCB0aGlzLmZpbmlzaFByZWxvYWRBbmRSZXZlYWxUaXRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyBmaW5pc2hQcmVsb2FkQW5kUmV2ZWFsVGl0bGUoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgdGhpcy5zZXRMb2FkaW5nVWkoOTIsICdcdTZCNjNcdTU3MjhcdTk4ODRcdTcwRURcdTZENzdcdTU2RkVcdTRFMEVcdTc5RDhcdTZDRDVcdTU2RkVcdTY4MDcuLi4nKTtcbiAgICBjb25zdCBkb21VcmxzOiBzdHJpbmdbXSA9IFtcbiAgICAgICdhc3NldHMvc3ByaXRlcy9heWRhbi5wbmcnLFxuICAgICAgLi4uSVNMQU5EUy5tYXAoKGlzbCkgPT4gaXNsLmJnVGh1bWIpLFxuICAgICAgLi4uSVNMQU5EUy5tYXAoKGlzbCkgPT4gaXNsLmJvc3NJY29uKSxcbiAgICAgIC4uLk9iamVjdC52YWx1ZXMoTEVOU19NRVRBKS5tYXAoKG0pID0+IG0uaWNvbkltZyksXG4gICAgICAnYXNzZXRzL2ljb25zL3VwZ19jb21wYXNzLnBuZycsXG4gICAgICAnYXNzZXRzL2ljb25zL3VwZ19jcnlzdGFsLnBuZycsXG4gICAgICAnYXNzZXRzL2ljb25zL3VwZ19maXZlZm9sZC5wbmcnLFxuICAgICAgJ2Fzc2V0cy9pY29ucy91cGdfZmxhbWUucG5nJyxcbiAgICAgICdhc3NldHMvaWNvbnMvdXBnX2Zyb3N0LnBuZycsXG4gICAgICAnYXNzZXRzL2ljb25zL3VwZ19ob3VyZ2xhc3MucG5nJyxcbiAgICAgICdhc3NldHMvaWNvbnMvdXBnX2xhbnRlcm5fc2hpZWxkLnBuZycsXG4gICAgICAnYXNzZXRzL2ljb25zL3VwZ19vcmIucG5nJyxcbiAgICAgICdhc3NldHMvaWNvbnMvdXBnX292ZXJsb2FkLnBuZycsXG4gICAgICAnYXNzZXRzL2ljb25zL3VwZ19zY29yY2gucG5nJyxcbiAgICAgICdhc3NldHMvaWNvbnMvdXBnX3N1bl9zcGVhci5wbmcnLFxuICAgICAgJ2Fzc2V0cy9pY29ucy91cGdfdHdpbl9taXJyb3IucG5nJyxcbiAgICBdO1xuICAgIGNvbnN0IHVuaXF1ZVVybHMgPSBBcnJheS5mcm9tKG5ldyBTZXQoZG9tVXJscykpO1xuICAgIGxldCBkb25lID0gMDtcbiAgICBjb25zdCB0b3RhbCA9IHVuaXF1ZVVybHMubGVuZ3RoO1xuICAgIGNvbnN0IGxvYWRPbmUgPSAodXJsOiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+ID0+XG4gICAgICBuZXcgUHJvbWlzZTx2b2lkPigocmVzb2x2ZSkgPT4ge1xuICAgICAgICBjb25zdCBpbWcgPSBuZXcgSW1hZ2UoKTtcbiAgICAgICAgaW1nLm9ubG9hZCA9ICgpID0+IHtcbiAgICAgICAgICBkb25lKys7XG4gICAgICAgICAgdGhpcy5zZXRMb2FkaW5nVWkoOTIgKyAoZG9uZSAvIHRvdGFsKSAqIDgsICdcdTZCNjNcdTU3MjhcdTk4ODRcdTcwRURcdTZENzdcdTU2RkVcdTRFMEVcdTc5RDhcdTZDRDVcdTU2RkVcdTY4MDcuLi4nKTtcbiAgICAgICAgICByZXNvbHZlKCk7XG4gICAgICAgIH07XG4gICAgICAgIGltZy5vbmVycm9yID0gKCkgPT4ge1xuICAgICAgICAgIGRvbmUrKztcbiAgICAgICAgICByZXNvbHZlKCk7XG4gICAgICAgIH07XG4gICAgICAgIGltZy5zcmMgPSB1cmw7XG4gICAgICB9KTtcblxuICAgIGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICBQcm9taXNlLmFsbCh1bmlxdWVVcmxzLm1hcChsb2FkT25lKSksXG4gICAgICBuZXcgUHJvbWlzZTx2b2lkPigocmVzb2x2ZSkgPT4gc2V0VGltZW91dChyZXNvbHZlLCAyNTAwKSksXG4gICAgXSk7XG5cbiAgICB0aGlzLmFzc2V0c1JlYWR5ID0gdHJ1ZTtcbiAgICB0aGlzLnNldExvYWRpbmdVaSgxMDAsICdcdTcwNkZcdTU4NTRcdTY2MUZcdTUxNDlcdTVERjJcdTVDMzFcdTdFRUFcdUZGMDEnKTtcbiAgICBpZiAodGhpcy5sb2FkaW5nUGFuZWwpIHtcbiAgICAgIHRoaXMubG9hZGluZ1BhbmVsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScgJiYgdGhpcy50aXRsZVBhbmVsKSB7XG4gICAgICB0aGlzLnRpdGxlUGFuZWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnN5bmNUaXRsZVN0YXJ0Wm9uZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlQW5pbWF0aW9ucygpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuYW5pbXMuZXhpc3RzKCdzaGFkb3dfYmVhc3Rfc3dpbScpKSB7XG4gICAgICB0aGlzLmFuaW1zLmNyZWF0ZSh7XG4gICAgICAgIGtleTogJ3NoYWRvd19iZWFzdF9zd2ltJyxcbiAgICAgICAgZnJhbWVzOiB0aGlzLmFuaW1zLmdlbmVyYXRlRnJhbWVOdW1iZXJzKCdzaGFkb3dfYmVhc3RfbW92ZScsIHsgc3RhcnQ6IDAsIGVuZDogMjIgfSksXG4gICAgICAgIGZyYW1lUmF0ZTogMTAsXG4gICAgICAgIHJlcGVhdDogLTEsXG4gICAgICB9KTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLmFuaW1zLmV4aXN0cygndGlkZV9jcmFiX3dhbGsnKSkge1xuICAgICAgdGhpcy5hbmltcy5jcmVhdGUoe1xuICAgICAgICBrZXk6ICd0aWRlX2NyYWJfd2FsaycsXG4gICAgICAgIGZyYW1lczogdGhpcy5hbmltcy5nZW5lcmF0ZUZyYW1lTnVtYmVycygndGlkZV9jcmFiX21vdmUnLCB7IHN0YXJ0OiAwLCBlbmQ6IDIzIH0pLFxuICAgICAgICBmcmFtZVJhdGU6IDEwLFxuICAgICAgICByZXBlYXQ6IC0xLFxuICAgICAgfSk7XG4gICAgfVxuICAgIGlmICghdGhpcy5hbmltcy5leGlzdHMoJ3JlZWZfZmllbmRfc3dpbScpKSB7XG4gICAgICB0aGlzLmFuaW1zLmNyZWF0ZSh7XG4gICAgICAgIGtleTogJ3JlZWZfZmllbmRfc3dpbScsXG4gICAgICAgIGZyYW1lczogdGhpcy5hbmltcy5nZW5lcmF0ZUZyYW1lTnVtYmVycygncmVlZl9maWVuZF9tb3ZlJywgeyBzdGFydDogMCwgZW5kOiAyNiB9KSxcbiAgICAgICAgZnJhbWVSYXRlOiAxMCxcbiAgICAgICAgcmVwZWF0OiAtMSxcbiAgICAgIH0pO1xuICAgIH1cbiAgICBpZiAoIXRoaXMuYW5pbXMuZXhpc3RzKCdlY2xpcHNlX3dyYWl0aF9zd2ltJykpIHtcbiAgICAgIHRoaXMuYW5pbXMuY3JlYXRlKHtcbiAgICAgICAga2V5OiAnZWNsaXBzZV93cmFpdGhfc3dpbScsXG4gICAgICAgIGZyYW1lczogdGhpcy5hbmltcy5nZW5lcmF0ZUZyYW1lTnVtYmVycygnZWNsaXBzZV93cmFpdGhfbW92ZScsIHsgc3RhcnQ6IDAsIGVuZDogMjcgfSksXG4gICAgICAgIGZyYW1lUmF0ZTogMTAsXG4gICAgICAgIHJlcGVhdDogLTEsXG4gICAgICB9KTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLmFuaW1zLmV4aXN0cygnYm9zc19zd2ltJykpIHtcbiAgICAgIHRoaXMuYW5pbXMuY3JlYXRlKHtcbiAgICAgICAga2V5OiAnYm9zc19zd2ltJyxcbiAgICAgICAgZnJhbWVzOiB0aGlzLmFuaW1zLmdlbmVyYXRlRnJhbWVOdW1iZXJzKCdib3NzX21vdmUnLCB7IHN0YXJ0OiAwLCBlbmQ6IDIzIH0pLFxuICAgICAgICBmcmFtZVJhdGU6IDEwLFxuICAgICAgICByZXBlYXQ6IC0xLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVTb2Z0R2xvd1RleHR1cmUoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudGV4dHVyZXMuZXhpc3RzKCdnbG93X3NvZnQnKSkgcmV0dXJuO1xuICAgIGNvbnN0IGNhbnZhc1RleCA9IHRoaXMudGV4dHVyZXMuY3JlYXRlQ2FudmFzKCdnbG93X3NvZnQnLCAxMjgsIDEyOCk7XG4gICAgaWYgKCFjYW52YXNUZXgpIHJldHVybjtcbiAgICBjb25zdCBjdHggPSBjYW52YXNUZXguZ2V0Q29udGV4dCgpO1xuICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoNjQsIDY0LCAyLCA2NCwgNjQsIDYyKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSgyNTUsIDI1NSwgMjU1LCAxKScpO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuMjgsICdyZ2JhKDI1NSwgMjU1LCAyNTUsIDAuNTgpJyk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMC42MiwgJ3JnYmEoMjU1LCAyNTUsIDI1NSwgMC4xNiknKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgyNTUsIDI1NSwgMjU1LCAwKScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCAxMjgsIDEyOCk7XG4gICAgY2FudmFzVGV4LnJlZnJlc2goKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlSHVkKCk6IHZvaWQge1xuICAgIGNvbnN0IGZvbnRGYW1pbHkgPSBcIidTcGVjdHJhbFRpdGxlJywgJ1dlblF1YW5ZaSBaZW4gSGVpJywgJ1BpbmdGYW5nIFNDJywgJ01pY3Jvc29mdCBZYUhlaScsIHNhbnMtc2VyaWZcIjtcbiAgICBjb25zdCBib2R5Rm9udCA9IFwiJ1NwZWN0cmFsQm9keScsICdXZW5RdWFuWWkgWmVuIEhlaScsICdQaW5nRmFuZyBTQycsICdNaWNyb3NvZnQgWWFIZWknLCBzYW5zLXNlcmlmXCI7XG5cbiAgICB0aGlzLmh1ZENvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgzMCk7XG4gICAgdGhpcy5odWRUb3BCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5odWRCb3R0b21CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG5cbiAgICB0aGlzLmh1ZFdhdmVUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnXHU2Qzg5XHU3NzIwXHU2RDQ1XHU2RUU5IFx1MDBCNyAxLzQnLCB7XG4gICAgICBmb250RmFtaWx5LFxuICAgICAgZm9udFNpemU6ICcxN3B4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6ICcjZmZkOTdhJyxcbiAgICAgIHN0cm9rZTogJyMwODEwMjAnLFxuICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgIH0pO1xuICAgIHRoaXMuaHVkTGl2ZXNUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnXHUyNzY0IDUvNScsIHtcbiAgICAgIGZvbnRGYW1pbHksXG4gICAgICBmb250U2l6ZTogJzE2cHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogJyNmZjk2OGEnLFxuICAgICAgc3Ryb2tlOiAnIzA4MTAyMCcsXG4gICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgfSk7XG4gICAgdGhpcy5odWRTY29yZVRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdcdTc5RUZcdTUyMDYgMCcsIHtcbiAgICAgIGZvbnRGYW1pbHksXG4gICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgY29sb3I6ICcjZjVlYmQxJyxcbiAgICAgIHN0cm9rZTogJyMwODEwMjAnLFxuICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgIH0pO1xuICAgIHRoaXMuaHVkRW5lcmd5VGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ1x1MjZBMVx1NjI5OFx1NUMwNCA2Jywge1xuICAgICAgZm9udEZhbWlseSxcbiAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICBjb2xvcjogJyM4Y2U2ZmYnLFxuICAgICAgc3Ryb2tlOiAnIzA4MTAyMCcsXG4gICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgfSk7XG4gICAgdGhpcy5odWRPYmplY3RpdmVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IGJvZHlGb250LFxuICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZmMWM5JyxcbiAgICAgICAgc3Ryb2tlOiAnIzA4MTAyMCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgdGhpcy5odWRUaWRlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiBib2R5Rm9udCxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzlmZDhmZicsXG4gICAgICAgIHN0cm9rZTogJyMwNzExMjQnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICB0aGlzLmh1ZE1hcEJ0biA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnXHVEODNEXHVEREZBXHVGRTBGIFx1NkQ3N1x1NTZGRScsIHtcbiAgICAgICAgZm9udEZhbWlseTogYm9keUZvbnQsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZThhOCcsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJyMxNzI5NGInLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDksIHk6IDUgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDEsIDAuNSk7XG4gICAgdGhpcy5odWRNYXBCdG4ub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2tfcm90YXRlJywgMC41NSk7XG4gICAgICB0aGlzLm9wZW5Jc2xhbmRTZWxlY3QodHJ1ZSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmh1ZE11dGVCdG4gPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1x1RDgzRFx1REQwQSBcdTk3RjNcdTY1NDgnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IGJvZHlGb250LFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBjb2xvcjogJyNmN2VlZDYnLFxuICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMTUyNTQ0JyxcbiAgICAgICAgcGFkZGluZzogeyB4OiA5LCB5OiA1IH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigxLCAwLjUpO1xuICAgIHRoaXMuaHVkTXV0ZUJ0bi5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5odWRNdXRlQnRuLnNldFRleHQobXV0ZWQgPyAnXHVEODNEXHVERDA3IFx1OTc1OVx1OTdGMycgOiAnXHVEODNEXHVERDBBIFx1OTdGM1x1NjU0OCcpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5odWRCb3NzQmFyQmcgPSB0aGlzLmFkZC5yZWN0YW5nbGUoMCwgMCwgMjgwLCAxNCwgMHgwYjEyMjQsIDAuOTIpLnNldFN0cm9rZVN0eWxlKDEuNSwgMHhkOTY2ZmYsIDAuOCkuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5odWRCb3NzQmFyRmlsbCA9IHRoaXMuYWRkLnJlY3RhbmdsZSgwLCAwLCAyNzYsIDEwLCAweGU4NTVjOSwgMSkuc2V0T3JpZ2luKDAsIDAuNSkuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5odWRCb3NzTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1x1NkRGMVx1NkUwQVx1NkY2RVx1NzA3NScsIHtcbiAgICAgICAgZm9udEZhbWlseSxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZDBmZicsXG4gICAgICAgIHN0cm9rZTogJyMwODEwMjAnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDEpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAvLyBCb3R0b20gRG9jazogQXlkYW4gUGFzc2l2ZSArIExpZ2h0IEVuZXJneSArIDMgQWN0aXZlIFNraWxsIFNsb3RzXG4gICAgdGhpcy5za2lsbERvY2tHcm91cCA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcblxuICAgIHRoaXMucGFzc2l2ZUJhZGdlSWNvbiA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdpY29uX3NraWxsX3Bhc3NpdmUnKS5zZXREaXNwbGF5U2l6ZSgzNCwgMzQpO1xuICAgIHRoaXMucGFzc2l2ZUJvbnVzVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnXHU1MTcxXHU5RTIzICs2JScsIHtcbiAgICAgICAgZm9udEZhbWlseTogYm9keUZvbnQsXG4gICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZmUzOGUnLFxuICAgICAgICBzdHJva2U6ICcjMDcwZDFiJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgdGhpcy5lbmVyZ3lCYXJCZyA9IHRoaXMuYWRkLnJlY3RhbmdsZSgwLCAwLCAxMDgsIDEyLCAweDBhMTMyNiwgMC45NSkuc2V0U3Ryb2tlU3R5bGUoMS40LCAweGYwYmM1YywgMC43KTtcbiAgICB0aGlzLmVuZXJneUJhckZpbGwgPSB0aGlzLmFkZC5yZWN0YW5nbGUoMCwgMCwgNTQsIDgsIDB4ZmZkMjU3LCAxKS5zZXRPcmlnaW4oMCwgMC41KTtcbiAgICB0aGlzLmVuZXJneUJhckxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdcdTI2QTEgNTAvMTAwJywge1xuICAgICAgICBmb250RmFtaWx5LFxuICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZmNWQ0JyxcbiAgICAgICAgc3Ryb2tlOiAnIzA3MGQxYicsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIHRoaXMuc2tpbGxEb2NrR3JvdXAuYWRkKFtcbiAgICAgIHRoaXMucGFzc2l2ZUJhZGdlSWNvbixcbiAgICAgIHRoaXMucGFzc2l2ZUJvbnVzVGV4dCxcbiAgICAgIHRoaXMuZW5lcmd5QmFyQmcsXG4gICAgICB0aGlzLmVuZXJneUJhckZpbGwsXG4gICAgICB0aGlzLmVuZXJneUJhckxhYmVsLFxuICAgIF0pO1xuXG4gICAgdGhpcy5za2lsbFNsb3RzID0gW107XG4gICAgZm9yIChjb25zdCBjZmcgb2YgQVlEQU5fU0tJTExTKSB7XG4gICAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgICBjb25zdCBiZyA9IHRoaXMuYWRkLnJlY3RhbmdsZSgwLCAwLCA1NCwgNjQsIDB4MTYyNjQ2LCAwLjk2KS5zZXRTdHJva2VTdHlsZSgxLjgsIGNmZy5jb2xvciwgMC44NSk7XG4gICAgICBjb25zdCBpY29uS2V5ID0gYGljb25fc2tpbGxfJHtjZmcuaWR9YDtcbiAgICAgIGNvbnN0IGljb24gPSB0aGlzLmFkZC5pbWFnZSgwLCAtNiwgaWNvbktleSkuc2V0RGlzcGxheVNpemUoMzgsIDM4KTtcbiAgICAgIGNvbnN0IGNkTWFzayA9IHRoaXMuYWRkLnJlY3RhbmdsZSgwLCAtNiwgMzgsIDM4LCAweDA1MGExNiwgMC43Mikuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICBjb25zdCBjZFRleHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAtNiwgJycsIHtcbiAgICAgICAgICBmb250RmFtaWx5LFxuICAgICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgICAgICBzdHJva2U6ICcjMDUwYTE2JyxcbiAgICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgICAgY29uc3Qga2V5QmFkZ2UgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgtMjMsIC0yOSwgY2ZnLmhvdGtleSwge1xuICAgICAgICAgIGZvbnRGYW1pbHksXG4gICAgICAgICAgZm9udFNpemU6ICcxMHB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogJyMxYjExMDQnLFxuICAgICAgICAgIGJhY2tncm91bmRDb2xvcjogJyNmZmQ5N2EnLFxuICAgICAgICAgIHBhZGRpbmc6IHsgeDogNCwgeTogMSB9LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAsIDApO1xuXG4gICAgICBjb25zdCBjb3N0VGV4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDIzLCAtMjksIGAke2NmZy5jb3N0fVx1MjZBMWAsIHtcbiAgICAgICAgICBmb250RmFtaWx5LFxuICAgICAgICAgIGZvbnRTaXplOiAnMTBweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjZmZlOTljJyxcbiAgICAgICAgICBzdHJva2U6ICcjMDcwZDFiJyxcbiAgICAgICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMSwgMCk7XG5cbiAgICAgIGNvbnN0IG5hbWVUZXh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMjIsIGNmZy5zaG9ydE5hbWUsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiBib2R5Rm9udCxcbiAgICAgICAgICBmb250U2l6ZTogJzExLjVweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjZjVlYmQxJyxcbiAgICAgICAgICBzdHJva2U6ICcjMDcwZDFiJyxcbiAgICAgICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgICBiZy5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgICBiZy5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5hY3RpdmF0ZVNraWxsKGNmZy5pZCk7XG4gICAgICB9KTtcblxuICAgICAgY29udGFpbmVyLmFkZChbYmcsIGljb24sIGNkTWFzaywgY2RUZXh0LCBrZXlCYWRnZSwgY29zdFRleHQsIG5hbWVUZXh0XSk7XG4gICAgICB0aGlzLnNraWxsRG9ja0dyb3VwLmFkZChjb250YWluZXIpO1xuICAgICAgdGhpcy5za2lsbFNsb3RzLnB1c2goeyBjZmcsIGNvbnRhaW5lciwgYmcsIGljb24sIGNkTWFzaywgY2RUZXh0LCBjb3N0VGV4dCwgbmFtZVRleHQsIGtleUJhZGdlIH0pO1xuICAgIH1cblxuICAgIHRoaXMuc2tpbGxEaXZpZGVyID0gdGhpcy5hZGQucmVjdGFuZ2xlKDAsIDAsIDIsIDU0LCAweGYwYmM1YywgMC4zNSk7XG5cbiAgICB0aGlzLnRyYXlIaW50VGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnXHU5NTVDXHU3MjQ3XHU1RTkzXHVGRjFBXHU2MkQ2XHU2MkZEXHVGRjA4XHU2MjE2XHU3MEI5XHU5MDA5XHU3QTdBXHU1NzMwXHVGRjA5XHU5MEU4XHU3RjcyJywge1xuICAgICAgICBmb250RmFtaWx5OiBib2R5Rm9udCxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgY29sb3I6ICcjYzhkN2VlJyxcbiAgICAgICAgc3Ryb2tlOiAnIzA3MGUxYycsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIHRoaXMuaHVkQ29udGFpbmVyLmFkZChbXG4gICAgICB0aGlzLmh1ZFRvcEJnLFxuICAgICAgdGhpcy5odWRCb3R0b21CZyxcbiAgICAgIHRoaXMuaHVkV2F2ZVRleHQsXG4gICAgICB0aGlzLmh1ZExpdmVzVGV4dCxcbiAgICAgIHRoaXMuaHVkU2NvcmVUZXh0LFxuICAgICAgdGhpcy5odWRFbmVyZ3lUZXh0LFxuICAgICAgdGhpcy5odWRPYmplY3RpdmVUZXh0LFxuICAgICAgdGhpcy5odWRUaWRlVGV4dCxcbiAgICAgIHRoaXMuaHVkTWFwQnRuLFxuICAgICAgdGhpcy5odWRNdXRlQnRuLFxuICAgICAgdGhpcy5odWRCb3NzQmFyQmcsXG4gICAgICB0aGlzLmh1ZEJvc3NCYXJGaWxsLFxuICAgICAgdGhpcy5odWRCb3NzTGFiZWwsXG4gICAgICB0aGlzLnNraWxsRG9ja0dyb3VwLFxuICAgICAgdGhpcy5za2lsbERpdmlkZXIsXG4gICAgICB0aGlzLnRyYXlIaW50VGV4dCxcbiAgICBdKTtcbiAgICB0aGlzLmh1ZENvbnRhaW5lci5zZXRTY3JvbGxGYWN0b3IoMCwgMCwgdHJ1ZSk7XG4gIH1cblxuICBwcml2YXRlIGJpbmREb21PdmVybGF5cygpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWRpbmdQYW5lbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsb2FkaW5nLXBhbmVsJykhO1xuICAgIHRoaXMudGl0bGVQYW5lbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1wYW5lbCcpITtcbiAgICB0aGlzLmlzbGFuZFBhbmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2lzbGFuZC1wYW5lbCcpITtcbiAgICB0aGlzLmlzbGFuZEdyaWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaXNsYW5kLWdyaWQnKSE7XG4gICAgdGhpcy51cGdyYWRlUGFuZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndXBncmFkZS1wYW5lbCcpITtcbiAgICB0aGlzLnVwZ3JhZGVHcmlkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3VwZ3JhZGUtZ3JpZCcpITtcbiAgICB0aGlzLmVuZFBhbmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC1wYW5lbCcpITtcblxuICAgIGNvbnN0IHN0YXJ0QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXJ0LWJ0bicpITtcbiAgICBzdGFydEJ0bi5vbmNsaWNrID0gKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCd1cGdyYWRlX3BpY2snLCAwLjY1KTtcbiAgICAgIHRoaXMuc3RhcnROZXdSdW4oMCwgZmFsc2UpO1xuICAgIH07XG5cbiAgICBjb25zdCBzZWxlY3RJc2xhbmRCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2VsZWN0LWlzbGFuZC1idG4nKSE7XG4gICAgc2VsZWN0SXNsYW5kQnRuLm9uY2xpY2sgPSAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrX3JvdGF0ZScsIDAuNik7XG4gICAgICB0aGlzLm9wZW5Jc2xhbmRTZWxlY3QoZmFsc2UpO1xuICAgIH07XG5cbiAgICBjb25zdCBpc2xhbmRCYWNrQnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2lzbGFuZC1iYWNrLWJ0bicpITtcbiAgICBpc2xhbmRCYWNrQnRuLm9uY2xpY2sgPSAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrX3JvdGF0ZScsIDAuNTUpO1xuICAgICAgdGhpcy5pc2xhbmRQYW5lbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ2lzbGFuZF9zZWxlY3QnKSB7XG4gICAgICAgIGlmICh0aGlzLmxlbnNlcy5sZW5ndGggPiAwICYmIHRoaXMud2F2ZVRpbWVyID4gMCAmJiB0aGlzLmxpdmVzID4gMCkge1xuICAgICAgICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgICAgICAgIHRoaXMuaHVkQ29udGFpbmVyLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5zY3JlZW4gPSAndGl0bGUnO1xuICAgICAgICAgIHRoaXMudGl0bGVQYW5lbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgICAgICB0aGlzLnN5bmNUaXRsZVN0YXJ0Wm9uZSgpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfTtcblxuICAgIGNvbnN0IG5leHRJc2xhbmRCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbmV4dC1pc2xhbmQtYnRuJykhO1xuICAgIG5leHRJc2xhbmRCdG4ub25jbGljayA9ICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgndXBncmFkZV9waWNrJywgMC43KTtcbiAgICAgIGNvbnN0IG5leHRJZHggPSBNYXRoLm1pbihJU0xBTkRTLmxlbmd0aCAtIDEsIHRoaXMuaXNsYW5kSW5kZXggKyAxKTtcbiAgICAgIHRoaXMuc3RhcnROZXdSdW4obmV4dElkeCwgdHJ1ZSk7XG4gICAgfTtcblxuICAgIGNvbnN0IHJlc3RhcnRCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzdGFydC1idG4nKSE7XG4gICAgcmVzdGFydEJ0bi5vbmNsaWNrID0gKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCd1cGdyYWRlX3BpY2snLCAwLjY1KTtcbiAgICAgIHRoaXMuc3RhcnROZXdSdW4odGhpcy5pc2xhbmRJbmRleCwgZmFsc2UpO1xuICAgIH07XG5cbiAgICBjb25zdCBlbmRNYXBCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLW1hcC1idG4nKSE7XG4gICAgZW5kTWFwQnRuLm9uY2xpY2sgPSAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrX3JvdGF0ZScsIDAuNik7XG4gICAgICB0aGlzLmVuZFBhbmVsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5vcGVuSXNsYW5kU2VsZWN0KGZhbHNlKTtcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBvcGVuSXNsYW5kU2VsZWN0KGZyb21QbGF5aW5nOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAnaXNsYW5kX3NlbGVjdCc7XG4gICAgdGhpcy50aXRsZVBhbmVsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMudXBncmFkZVBhbmVsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuZW5kUGFuZWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgaWYgKHRoaXMudGl0bGVTdGFydFpvbmUpIHtcbiAgICAgIHRoaXMudGl0bGVTdGFydFpvbmUuZGVzdHJveSgpO1xuICAgICAgdGhpcy50aXRsZVN0YXJ0Wm9uZSA9IHVuZGVmaW5lZDtcbiAgICB9XG4gICAgdGhpcy5pc2xhbmRQYW5lbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcblxuICAgIGNvbnN0IGJhY2tCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaXNsYW5kLWJhY2stYnRuJykhO1xuICAgIGJhY2tCdG4udGV4dENvbnRlbnQgPSBmcm9tUGxheWluZyA/ICdcdThGRDRcdTU2REVcdTVCODhcdTUzNkInIDogJ1x1OEZENFx1NTZERVx1NUMwMVx1OTc2Mic7XG5cbiAgICB0aGlzLmlzbGFuZEdyaWQuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBpc2wgb2YgSVNMQU5EUykge1xuICAgICAgY29uc3QgY2FyZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgY2FyZC50eXBlID0gJ2J1dHRvbic7XG4gICAgICBjYXJkLmNsYXNzTmFtZSA9ICdpc2xhbmQtY2FyZCc7XG4gICAgICBjb25zdCBzdGFycyA9ICdcdTI2MDUnLnJlcGVhdChpc2wuZGlmZmljdWx0eVN0YXJzKSArICdcdTI2MDYnLnJlcGVhdCg0IC0gaXNsLmRpZmZpY3VsdHlTdGFycyk7XG4gICAgICBjb25zdCBpc0NsZWFyZWQgPSB0aGlzLnNhdmVSZWNvcmQuY2xlYXJlZElzbGFuZHMuaW5jbHVkZXMoaXNsLmlkKTtcbiAgICAgIGNvbnN0IGJlc3QgPSB0aGlzLnNhdmVSZWNvcmQuaXNsYW5kQmVzdFNjb3Jlc1tpc2wuaWRdID8/IDA7XG5cbiAgICAgIGNhcmQuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwiaXNsYW5kLXRodW1iLXdyYXBcIj5cbiAgICAgICAgICA8aW1nIGNsYXNzPVwiaXNsYW5kLXRodW1iXCIgc3JjPVwiJHtpc2wuYmdUaHVtYn1cIiBhbHQ9XCIke2lzbC5uYW1lfVwiPlxuICAgICAgICAgIDxpbWcgY2xhc3M9XCJpc2xhbmQtYm9zcy1iYWRnZVwiIHNyYz1cIiR7aXNsLmJvc3NJY29ufVwiIGFsdD1cIiR7aXNsLmJvc3NEaXNwbGF5TmFtZX1cIj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJpc2xhbmQtaW5mb1wiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJpc2xhbmQtdG9wLXJvd1wiPlxuICAgICAgICAgICAgPGgzIGNsYXNzPVwiaXNsYW5kLW5hbWVcIj4ke2lzbC5uYW1lfTwvaDM+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cImlzbGFuZC1zdGFyc1wiPiR7c3RhcnN9PC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJpc2xhbmQtc3ViXCI+JHtpc2wuc3VidGl0bGV9IFx1MDBCNyAke2lzbC53YXZlcy5sZW5ndGh9XHU2Q0UyIFx1MDBCNyBcdTk5OTZcdTk4ODZcdTMwMTAke2lzbC5ib3NzRGlzcGxheU5hbWV9XHUzMDExPC9kaXY+XG4gICAgICAgICAgPHAgY2xhc3M9XCJpc2xhbmQtZGVzY1wiPiR7aXNsLmRlc2N9PC9wPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJpc2xhbmQtbWV0YS1yb3dcIj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiaXNsYW5kLXBpbGxcIj4ke2lzbC5saWdodGhvdXNlUG9zLmNvbCA9PT0gMyA/ICdcdTRFMkRcdTU5MkVcdTY2MUZcdTU3NUJcdTcwNkZcdTU4NTQnIDogJ1x1ODk3Rlx1NUNCOFx1NUI4OFx1NjcxQlx1NzA2Rlx1NTg1NCd9PC9zcGFuPlxuICAgICAgICAgICAgJHtpc0NsZWFyZWQgPyAnPHNwYW4gY2xhc3M9XCJpc2xhbmQtcGlsbCBjbGVhcmVkXCI+XHUyNzEzIFx1NURGMlx1OTFDRFx1NzFDMzwvc3Bhbj4nIDogJzxzcGFuIGNsYXNzPVwiaXNsYW5kLXBpbGxcIj5cdTY3MkFcdTcwQjlcdTRFQUU8L3NwYW4+J31cbiAgICAgICAgICAgICR7YmVzdCA+IDAgPyBgPHNwYW4gY2xhc3M9XCJpc2xhbmQtcGlsbFwiPlx1NjcwMFx1OUFEOCAke2Jlc3R9IFx1NTIwNjwvc3Bhbj5gIDogJyd9XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgYDtcbiAgICAgIGNhcmQub25jbGljayA9ICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3VwZ3JhZGVfcGljaycsIDAuNyk7XG4gICAgICAgIHRoaXMuaXNsYW5kUGFuZWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICAgIHRoaXMuc3RhcnROZXdSdW4oaXNsLmluZGV4LCBmYWxzZSk7XG4gICAgICB9O1xuICAgICAgdGhpcy5pc2xhbmRHcmlkLmFwcGVuZENoaWxkKGNhcmQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVmcmVzaEJlc3RSZWNvcmRCYWRnZSgpOiB2b2lkIHtcbiAgICBjb25zdCBlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiZXN0LXJlY29yZCcpO1xuICAgIGlmICghZWwpIHJldHVybjtcbiAgICBjb25zdCBjbGVhcmVkQ291bnQgPSB0aGlzLnNhdmVSZWNvcmQuY2xlYXJlZElzbGFuZHMubGVuZ3RoO1xuICAgIGlmICh0aGlzLnNhdmVSZWNvcmQuYmVzdFNjb3JlID4gMCB8fCBjbGVhcmVkQ291bnQgPiAwKSB7XG4gICAgICBlbC50ZXh0Q29udGVudCA9IGBcdTY3MDBcdTlBRDhcdTc5RUZcdTUyMDYgJHt0aGlzLnNhdmVSZWNvcmQuYmVzdFNjb3JlfSBcdTAwQjcgXHU1REYyXHU5MUNEXHU3MUMzXHU1QzlCXHU1QzdGICR7Y2xlYXJlZENvdW50fS8ke0lTTEFORFMubGVuZ3RofWA7XG4gICAgfSBlbHNlIHtcbiAgICAgIGVsLnRleHRDb250ZW50ID0gJyc7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzZXR1cEluaXRpYWxUaXRsZVNjZW5lKHJldmVhbE5vdyA9IHRydWUpOiB2b2lkIHtcbiAgICB0aGlzLmlzbGFuZEluZGV4ID0gMDtcbiAgICB0aGlzLmlzbGFuZCA9IElTTEFORFNbMF07XG4gICAgdGhpcy5yZWJ1aWxkUGF0aFNldCgpO1xuICAgIHRoaXMucmVzZXRSdW5TdGF0ZShmYWxzZSk7XG4gICAgdGhpcy5zY3JlZW4gPSAndGl0bGUnO1xuICAgIHRoaXMubGlnaHRob3VzZVNwcml0ZS5yZW1vdmVJbnRlcmFjdGl2ZSgpO1xuICAgIHRoaXMuaHVkTXV0ZUJ0bi5yZW1vdmVJbnRlcmFjdGl2ZSgpO1xuICAgIHRoaXMuaHVkTWFwQnRuLnJlbW92ZUludGVyYWN0aXZlKCk7XG4gICAgaWYgKHJldmVhbE5vdykge1xuICAgICAgdGhpcy5sb2FkaW5nUGFuZWw/LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy50aXRsZVBhbmVsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnRpdGxlUGFuZWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuICAgIHRoaXMuaXNsYW5kUGFuZWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy51cGdyYWRlUGFuZWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5lbmRQYW5lbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmh1ZENvbnRhaW5lci5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIHRoaXMuYXVkaW8uc2V0SXNsYW5kKHRoaXMuaXNsYW5kLmlkLCBmYWxzZSk7XG4gICAgdGhpcy5zeW5jVGl0bGVTdGFydFpvbmUoKTtcbiAgICB0aGlzLnNldHVwV2F2ZSgwLCB0cnVlKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1RpdGxlU3RhcnRab25lKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3RpdGxlJykge1xuICAgICAgaWYgKHRoaXMudGl0bGVTdGFydFpvbmUpIHtcbiAgICAgICAgdGhpcy50aXRsZVN0YXJ0Wm9uZS5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMudGl0bGVTdGFydFpvbmUgPSB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGFydC1idG4nKTtcbiAgICBpZiAoIWJ0bikgcmV0dXJuO1xuICAgIGNvbnN0IHJlY3QgPSBidG4uZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgaWYgKHJlY3Qud2lkdGggPD0gMCB8fCByZWN0LmhlaWdodCA8PSAwKSByZXR1cm47XG4gICAgY29uc3QgY3ggPSByZWN0LmxlZnQgKyByZWN0LndpZHRoICogMC41O1xuICAgIGNvbnN0IGN5ID0gcmVjdC50b3AgKyByZWN0LmhlaWdodCAqIDAuNTtcbiAgICBpZiAoIXRoaXMudGl0bGVTdGFydFpvbmUpIHtcbiAgICAgIHRoaXMudGl0bGVTdGFydFpvbmUgPSB0aGlzLmFkZFxuICAgICAgICAuem9uZShjeCwgY3ksIHJlY3Qud2lkdGgsIHJlY3QuaGVpZ2h0KVxuICAgICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pXG4gICAgICAgIC5zZXREZXB0aCgxKTtcbiAgICAgIHRoaXMudGl0bGVTdGFydFpvbmUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5KCd1cGdyYWRlX3BpY2snLCAwLjY1KTtcbiAgICAgICAgICB0aGlzLnN0YXJ0TmV3UnVuKDAsIGZhbHNlKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudGl0bGVTdGFydFpvbmUuc2V0UG9zaXRpb24oY3gsIGN5KS5zZXRTaXplKHJlY3Qud2lkdGgsIHJlY3QuaGVpZ2h0KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlc2V0UnVuU3RhdGUoY2FycnlDYW1wYWlnblNjb3JlOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5jbGVhckR5bmFtaWNFbnRpdGllcygpO1xuICAgIGlmICghY2FycnlDYW1wYWlnblNjb3JlKSB7XG4gICAgICB0aGlzLnNjb3JlID0gMDtcbiAgICAgIHRoaXMua2lsbHMgPSAwO1xuICAgIH1cbiAgICB0aGlzLmxpdmVzID0gNTtcbiAgICB0aGlzLm1heExpdmVzID0gNTtcbiAgICB0aGlzLnNoaWVsZENoYXJnZXMgPSAwO1xuICAgIHRoaXMud2F2ZUluZGV4ID0gMDtcbiAgICB0aGlzLmxpZ2h0aG91c2VEaXIgPSB0aGlzLmlzbGFuZC5pbml0aWFsTGlnaHRob3VzZURpcjtcbiAgICB0aGlzLmhpdHN0b3BSZW1haW5pbmcgPSAwO1xuICAgIHRoaXMuc2VsZWN0ZWRUcmF5SW5kZXggPSBudWxsO1xuICAgIHRoaXMuc2VsZWN0ZWRMZW5zSWQgPSBudWxsO1xuICAgIHRoaXMudHJheUxlbnNlcyA9IFsuLi50aGlzLmlzbGFuZC5zdGFydGVyVHJheV07XG4gICAgdGhpcy5zaGFkb3dUaWxlcy5jbGVhcigpO1xuICAgIHRoaXMuc2FmZVpvbmVUaWxlcy5jbGVhcigpO1xuICAgIHRoaXMuc2FmZVpvbmVJbnNldCA9IDA7XG4gICAgdGhpcy53YXZlQ2xlYXJEZWxheSA9IC0xO1xuICAgIHRoaXMudGlkZVB1cmlmaWVkVGltZXIgPSAwO1xuXG4gICAgdGhpcy5tYXhMaWdodEVuZXJneSA9IDEwMDtcbiAgICB0aGlzLmxpZ2h0RW5lcmd5ID0gNTU7XG4gICAgdGhpcy5za2lsbFN0YXRlcyA9IHtcbiAgICAgIG92ZXJkcml2ZTogeyBpZDogJ292ZXJkcml2ZScsIGNvb2xkb3duUmVtYWluaW5nOiAwLCBhY3RpdmVSZW1haW5pbmc6IDAgfSxcbiAgICAgIHB1bHNlOiB7IGlkOiAncHVsc2UnLCBjb29sZG93blJlbWFpbmluZzogMCwgYWN0aXZlUmVtYWluaW5nOiAwIH0sXG4gICAgICBzaGllbGQ6IHsgaWQ6ICdzaGllbGQnLCBjb29sZG93blJlbWFpbmluZzogMCwgYWN0aXZlUmVtYWluaW5nOiAwIH0sXG4gICAgfTtcblxuICAgIHRoaXMudXBncmFkZXMgPSB7XG4gICAgICBiZWFtQmFzZURwczogNDYgKyB0aGlzLmlzbGFuZEluZGV4ICogNCxcbiAgICAgIG1heEVuZXJneTogNiArICh0aGlzLmlzbGFuZEluZGV4ID49IDIgPyAxIDogMCksXG4gICAgICBzcGxpdHRlclJldGVudGlvbjogMC43OCxcbiAgICAgIHNwbGl0dGVyRXh0cmFCcmFuY2hlczogZmFsc2UsXG4gICAgICBhbXBsaWZpZXJCb29zdDogMS44NSxcbiAgICAgIGZyb3N0RHVyYXRpb246IDIuMyxcbiAgICAgIGJ1cnN0UmFkaXVzQ2VsbHM6IDEuNDUsXG4gICAgICBidXJzdERhbWFnZTogMzQsXG4gICAgICBidXJzdENvb2xkb3duTXVsdDogMS4wLFxuICAgICAgcGllcmNlU2hhZG93VGlsZXM6IGZhbHNlLFxuICAgICAgY3J5c3RhbFNob2Nrd2F2ZUJvbnVzOiAxLjAsXG4gICAgICBjcnlzdGFsUmFkaXVzQ2VsbHM6IDIuMjUsXG4gICAgICBjcnlzdGFsQ2hhcmdlUmF0ZU11bHQ6IDEuMCxcbiAgICAgIGNyeXN0YWxDb29sZG93bk11bHQ6IDEuMCxcbiAgICAgIG5vZGVTY29yY2hEcHM6IDAsXG4gICAgICBub2RlRnJvc3RBdXJhOiBmYWxzZSxcbiAgICAgIHdlYWtQb2ludENoYXJnZU11bHQ6IDEuMCxcbiAgICAgIG1heExpZ2h0RW5lcmd5OiAxMDAsXG4gICAgICBsaWdodEVuZXJneUdhaW5NdWx0OiAxLjAsXG4gICAgICBza2lsbENvb2xkb3duTXVsdDogMS4wLFxuICAgICAgcGFzc2l2ZVBlckxlbnNCb251czogMC4wNixcbiAgICAgIG92ZXJkcml2ZUJvbnVzRHVyYXRpb246IDAsXG4gICAgICB0YWtlbklkczogbmV3IFNldDxzdHJpbmc+KCksXG4gICAgICB0YWtlblRpdGxlczogW10sXG4gICAgICBhZGRMZW5zVG9UcmF5OiAodHlwZTogTGVuc1R5cGUpID0+IHtcbiAgICAgICAgdGhpcy50cmF5TGVuc2VzLnB1c2godHlwZSk7XG4gICAgICAgIHRoaXMucmVidWlsZFRyYXlTbG90cygpO1xuICAgICAgfSxcbiAgICAgIGhlYWxMaWdodGhvdXNlOiAoYW1vdW50OiBudW1iZXIpID0+IHtcbiAgICAgICAgdGhpcy5saXZlcyA9IE1hdGgubWluKHRoaXMubWF4TGl2ZXMsIHRoaXMubGl2ZXMgKyBhbW91bnQpO1xuICAgICAgfSxcbiAgICAgIGdyYW50TGlnaHRFbmVyZ3k6IChhbW91bnQ6IG51bWJlcikgPT4ge1xuICAgICAgICB0aGlzLm1heExpZ2h0RW5lcmd5ID0gdGhpcy51cGdyYWRlcy5tYXhMaWdodEVuZXJneTtcbiAgICAgICAgdGhpcy5saWdodEVuZXJneSA9IE1hdGgubWluKHRoaXMubWF4TGlnaHRFbmVyZ3ksIHRoaXMubGlnaHRFbmVyZ3kgKyBhbW91bnQpO1xuICAgICAgfSxcbiAgICB9O1xuICAgIHRoaXMubGlnaHRQYXJ0aWNsZXMuY2xlYXIoKTtcblxuICAgIHRoaXMubGVuc2VzID0gdGhpcy5pc2xhbmQuc3RhcnRlckxlbnNlcy5tYXAoKHNwZWMpID0+ICh7XG4gICAgICBpZDogYGxlbnNfJHt0aGlzLm5leHRMZW5zU2VxKyt9YCxcbiAgICAgIHR5cGU6IHNwZWMudHlwZSxcbiAgICAgIGNvbDogc3BlYy5jb2wsXG4gICAgICByb3c6IHNwZWMucm93LFxuICAgICAgZGlyOiBzcGVjLmRpcixcbiAgICB9KSk7XG5cbiAgICBpZiAodGhpcy5iZ0ltYWdlKSB7XG4gICAgICB0aGlzLmJnSW1hZ2Uuc2V0VGV4dHVyZSh0aGlzLmlzbGFuZC5iZ0tleSk7XG4gICAgfVxuXG4gICAgdGhpcy5zeW5jTGVuc1Nwcml0ZXMoKTtcbiAgICB0aGlzLnJlYnVpbGRUcmF5U2xvdHMoKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydE5ld1J1bihpc2xhbmRJZHggPSAwLCBjYXJyeUNhbXBhaWduU2NvcmUgPSBmYWxzZSk6IHZvaWQge1xuICAgIHRoaXMuaXNsYW5kSW5kZXggPSBNYXRoLm1heCgwLCBNYXRoLm1pbihJU0xBTkRTLmxlbmd0aCAtIDEsIGlzbGFuZElkeCkpO1xuICAgIHRoaXMuaXNsYW5kID0gSVNMQU5EU1t0aGlzLmlzbGFuZEluZGV4XTtcbiAgICB0aGlzLnJlYnVpbGRQYXRoU2V0KCk7XG5cbiAgICB0aGlzLmxvYWRpbmdQYW5lbD8uY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy50aXRsZVBhbmVsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuaXNsYW5kUGFuZWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy51cGdyYWRlUGFuZWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5lbmRQYW5lbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmh1ZENvbnRhaW5lci5zZXRWaXNpYmxlKHRydWUpO1xuICAgIGlmICh0aGlzLnRpdGxlU3RhcnRab25lKSB7XG4gICAgICB0aGlzLnRpdGxlU3RhcnRab25lLmRlc3Ryb3koKTtcbiAgICAgIHRoaXMudGl0bGVTdGFydFpvbmUgPSB1bmRlZmluZWQ7XG4gICAgfVxuICAgIHRoaXMubGlnaHRob3VzZVNwcml0ZS5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgdGhpcy5odWRNdXRlQnRuLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICB0aGlzLmh1ZE1hcEJ0bi5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICB0aGlzLnJlc2V0UnVuU3RhdGUoY2FycnlDYW1wYWlnblNjb3JlKTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLmF1ZGlvLnNldElzbGFuZCh0aGlzLmlzbGFuZC5pZCwgZmFsc2UpO1xuICAgIHRoaXMuc2V0dXBXYXZlKDAsIGZhbHNlKTtcbiAgICB0aGlzLmNvbXB1dGVMYXlvdXQoKTtcbiAgfVxuXG4gIHByaXZhdGUgY2xlYXJEeW5hbWljRW50aXRpZXMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBlIG9mIHRoaXMuZW5lbWllcykge1xuICAgICAgZS5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgZS5ocEJhckJnLmRlc3Ryb3koKTtcbiAgICAgIGUuaHBCYXJGaWxsLmRlc3Ryb3koKTtcbiAgICB9XG4gICAgdGhpcy5lbmVtaWVzID0gW107XG5cbiAgICBpZiAodGhpcy5ib3NzKSB7XG4gICAgICB0aGlzLmJvc3Muc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgIGZvciAoY29uc3Qgd3Agb2YgdGhpcy5ib3NzLndlYWtQb2ludHMpIHtcbiAgICAgICAgd3AucmluZy5kZXN0cm95KCk7XG4gICAgICAgIHdwLmNvcmUuZGVzdHJveSgpO1xuICAgICAgfVxuICAgICAgdGhpcy5ib3NzID0gbnVsbDtcbiAgICB9XG5cbiAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5jcnlzdGFscykge1xuICAgICAgYy5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgYy5yaW5nLmRlc3Ryb3koKTtcbiAgICB9XG4gICAgdGhpcy5jcnlzdGFscyA9IFtdO1xuXG4gICAgZm9yIChjb25zdCBzcCBvZiB0aGlzLmxlbnNTcHJpdGVzLnZhbHVlcygpKSB7XG4gICAgICBzcC5kZXN0cm95KCk7XG4gICAgfVxuICAgIHRoaXMubGVuc1Nwcml0ZXMuY2xlYXIoKTtcblxuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnBvcHVwcykge1xuICAgICAgcC50ZXh0LmRlc3Ryb3koKTtcbiAgICB9XG4gICAgdGhpcy5wb3B1cHMgPSBbXTtcblxuICAgIGlmICh0aGlzLndhcm11cEhpbnRSaW5nKSB7XG4gICAgICB0aGlzLndhcm11cEhpbnRSaW5nLmRlc3Ryb3koKTtcbiAgICAgIHRoaXMud2FybXVwSGludFJpbmcgPSB1bmRlZmluZWQ7XG4gICAgfVxuICAgIGlmICh0aGlzLndhcm11cEhpbnRUZXh0KSB7XG4gICAgICB0aGlzLndhcm11cEhpbnRUZXh0LmRlc3Ryb3koKTtcbiAgICAgIHRoaXMud2FybXVwSGludFRleHQgPSB1bmRlZmluZWQ7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzZXR1cFdhdmUoaWR4OiBudW1iZXIsIHByZXZpZXdPbmx5OiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy53YXZlSW5kZXggPSBpZHg7XG4gICAgY29uc3QgY2ZnOiBXYXZlQ29uZmlnID0gdGhpcy5pc2xhbmQud2F2ZXNbaWR4XTtcbiAgICB0aGlzLndhdmVUaW1lciA9IDA7XG4gICAgdGhpcy5zcGF3bkluZGV4ID0gMDtcbiAgICB0aGlzLndhdmVDbGVhckRlbGF5ID0gLTE7XG4gICAgdGhpcy5zaGFkb3dUaWxlcy5jbGVhcigpO1xuICAgIHRoaXMuc2FmZVpvbmVUaWxlcy5jbGVhcigpO1xuICAgIHRoaXMuc2FmZVpvbmVJbnNldCA9IDA7XG4gICAgdGhpcy50aWRlQ291bnRkb3duID0gY2ZnLmhhc1RpZGVFdmVudCA/IChjZmcudGlkZUludGVydmFsU2VjID8/IDEwKSA6IDA7XG4gICAgdGhpcy50aWRlV2F2ZUNvdW50ID0gMDtcblxuICAgIGZvciAoY29uc3QgZSBvZiB0aGlzLmVuZW1pZXMpIHtcbiAgICAgIGUuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgIGUuaHBCYXJCZy5kZXN0cm95KCk7XG4gICAgICBlLmhwQmFyRmlsbC5kZXN0cm95KCk7XG4gICAgfVxuICAgIHRoaXMuZW5lbWllcyA9IFtdO1xuICAgIGlmICh0aGlzLmJvc3MpIHtcbiAgICAgIHRoaXMuYm9zcy5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgZm9yIChjb25zdCB3cCBvZiB0aGlzLmJvc3Mud2Vha1BvaW50cykge1xuICAgICAgICB3cC5yaW5nLmRlc3Ryb3koKTtcbiAgICAgICAgd3AuY29yZS5kZXN0cm95KCk7XG4gICAgICB9XG4gICAgICB0aGlzLmJvc3MgPSBudWxsO1xuICAgIH1cbiAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5jcnlzdGFscykge1xuICAgICAgYy5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgYy5yaW5nLmRlc3Ryb3koKTtcbiAgICB9XG4gICAgdGhpcy5jcnlzdGFscyA9IFtdO1xuICAgIGlmICh0aGlzLndhcm11cEhpbnRSaW5nKSB7XG4gICAgICB0aGlzLndhcm11cEhpbnRSaW5nLmRlc3Ryb3koKTtcbiAgICAgIHRoaXMud2FybXVwSGludFJpbmcgPSB1bmRlZmluZWQ7XG4gICAgfVxuICAgIGlmICh0aGlzLndhcm11cEhpbnRUZXh0KSB7XG4gICAgICB0aGlzLndhcm11cEhpbnRUZXh0LmRlc3Ryb3koKTtcbiAgICAgIHRoaXMud2FybXVwSGludFRleHQgPSB1bmRlZmluZWQ7XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBwb3Mgb2YgY2ZnLmNyeXN0YWxzKSB7XG4gICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZC5zcHJpdGUoMCwgMCwgJ2xpZ2h0X2NyeXN0YWwnKS5zZXREZXB0aCg4KTtcbiAgICAgIGNvbnN0IHJpbmcgPSB0aGlzLmFkZC5jaXJjbGUoMCwgMCwgMjYsIDB4ZmZkMjY5LCAwLjE0KS5zZXRTdHJva2VTdHlsZSgyLCAweGZmZTQ4OCwgMC43NSkuc2V0RGVwdGgoNyk7XG4gICAgICB0aGlzLmNyeXN0YWxzLnB1c2goe1xuICAgICAgICBjb2w6IHBvcy5jb2wsXG4gICAgICAgIHJvdzogcG9zLnJvdyxcbiAgICAgICAgc3ByaXRlLFxuICAgICAgICByaW5nLFxuICAgICAgICBjaGFyZ2U6IDAsXG4gICAgICAgIGNvb2xkb3duOiAwLFxuICAgICAgICBpc1dhcm11cFRhcmdldDogQm9vbGVhbihjZmcuaXNXYXJtdXApLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgaWYgKGNmZy5pc1dhcm11cCAmJiAhcHJldmlld09ubHkpIHtcbiAgICAgIHRoaXMud2FybXVwSGludFJpbmcgPSB0aGlzLmFkZC5jaXJjbGUoMCwgMCwgMzIsIDB4ZmZlMDdkLCAwLjEpLnNldFN0cm9rZVN0eWxlKDMsIDB4ZmZlMjdhLCAwLjk1KS5zZXREZXB0aCgxNSk7XG4gICAgICB0aGlzLndhcm11cEhpbnRUZXh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgJ1x1NzBCOVx1NTFGQlx1NjVDQlx1OEY2QyAzIFx1NkIyMSBcdTIxOTIgXHU3Nzg0XHU1MUM2XHU1M0YzXHU0RTBCXHU2NUI5XHU2Njc2XHU3ODkxJywge1xuICAgICAgICAgIGZvbnRGYW1pbHk6IFwiJ1NwZWN0cmFsQm9keScsICdXZW5RdWFuWWkgWmVuIEhlaScsICdQaW5nRmFuZyBTQycsIHNhbnMtc2VyaWZcIixcbiAgICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZmZjRjZicsXG4gICAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzEzMjQ0NScsXG4gICAgICAgICAgcGFkZGluZzogeyB4OiA4LCB5OiA0IH0sXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAxKVxuICAgICAgICAuc2V0RGVwdGgoMjIpO1xuICAgIH1cblxuICAgIGlmIChjZmcuaXNCb3NzICYmICFwcmV2aWV3T25seSkge1xuICAgICAgdGhpcy5zcGF3bkJvc3MoY2ZnKTtcbiAgICAgIHRoaXMuYXVkaW8uc2V0Qm9zc0ludGVuc2l0eSh0cnVlKTtcbiAgICAgIHRoaXMuYXVkaW8uZHVja0JyaWVmbHkoNjAwLCAwLjU1KTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnYm9zc19zcGF3bicsIDAuOCk7XG4gICAgfSBlbHNlIGlmICghcHJldmlld09ubHkpIHtcbiAgICAgIHRoaXMuYXVkaW8uc2V0Qm9zc0ludGVuc2l0eShmYWxzZSk7XG4gICAgICBpZiAoIWNmZy5pc1dhcm11cCkge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3dhdmVfc3RhcnQnLCAwLjQ1KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBFbnN1cmUgSXNsYW5kIDEgV2F2ZSAyIGFsd2F5cyBnaXZlcyBhIHNwYXJlIHJlZmxlY3RvciBpZiBwbGF5ZXIgb25seSBoYXMgMSBsZW5zXG4gICAgaWYgKHRoaXMuaXNsYW5kSW5kZXggPT09IDAgJiYgaWR4ID09PSAxICYmICFwcmV2aWV3T25seSAmJiB0aGlzLmxlbnNlcy5sZW5ndGggPT09IDEgJiYgdGhpcy50cmF5TGVuc2VzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgdGhpcy50cmF5TGVuc2VzLnB1c2goJ3JlZmxlY3RvcicpO1xuICAgICAgdGhpcy5yZWJ1aWxkVHJheVNsb3RzKCk7XG4gICAgfVxuXG4gICAgdGhpcy5yZWNvbXB1dGVCZWFtcygpO1xuICAgIGlmICghcHJldmlld09ubHkgJiYgdGhpcy5ib2FyZFNpemUgPiAwKSB7XG4gICAgICB0aGlzLmNvbXB1dGVMYXlvdXQoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5wb3NpdGlvbkJvYXJkRW50aXRpZXMoKTtcbiAgICB9XG4gICAgdGhpcy51cGRhdGVIdWRUZXh0cygpO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkJvc3MoY2ZnOiBXYXZlQ29uZmlnKTogdm9pZCB7XG4gICAgY29uc3Qga2luZDogQm9zc0tpbmQgPSBjZmcuYm9zc0tpbmQgPz8gJ2FieXNzYWxfbGV2aWF0aGFuJztcbiAgICBjb25zdCBib3NzTmFtZSA9IGNmZy5ib3NzTmFtZSA/PyAnXHU2REYxXHU2RTBBXHU2RjZFXHU3MDc1JztcbiAgICBjb25zdCBib3NzSHAgPSBjZmcuYm9zc0hwID8/IDEyMDA7XG5cbiAgICBsZXQgc3ByaXRlS2V5ID0gJ2FieXNzYWxfbGV2aWF0aGFuJztcbiAgICBsZXQgYW5pbUtleSA9ICdib3NzX3N3aW0nO1xuICAgIGlmIChraW5kID09PSAndGlkZV9jcmFiX2tpbmcnKSB7XG4gICAgICBzcHJpdGVLZXkgPSAndGlkZV9jcmFiJztcbiAgICAgIGFuaW1LZXkgPSAndGlkZV9jcmFiX3dhbGsnO1xuICAgIH0gZWxzZSBpZiAoa2luZCA9PT0gJ3JlZWZfZmllbmQnKSB7XG4gICAgICBzcHJpdGVLZXkgPSAncmVlZl9maWVuZCc7XG4gICAgICBhbmltS2V5ID0gJ3JlZWZfZmllbmRfc3dpbSc7XG4gICAgfSBlbHNlIGlmIChraW5kID09PSAnZWNsaXBzZV93cmFpdGgnKSB7XG4gICAgICBzcHJpdGVLZXkgPSAnZWNsaXBzZV93cmFpdGgnO1xuICAgICAgYW5pbUtleSA9ICdlY2xpcHNlX3dyYWl0aF9zd2ltJztcbiAgICB9XG5cbiAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZC5zcHJpdGUoMCwgMCwgc3ByaXRlS2V5KS5zZXREZXB0aCgxMSk7XG4gICAgc3ByaXRlLnBsYXkoYW5pbUtleSk7XG5cbiAgICBjb25zdCB3cERlZnM6IEFycmF5PHsgb2Zmc2V0Q29sOiBudW1iZXI7IG9mZnNldFJvdzogbnVtYmVyOyByUmluZzogbnVtYmVyOyByQ29yZTogbnVtYmVyIH0+ID1cbiAgICAgIGtpbmQgPT09ICd0aWRlX2NyYWJfa2luZydcbiAgICAgICAgPyBbXG4gICAgICAgICAgICB7IG9mZnNldENvbDogLTAuMzUsIG9mZnNldFJvdzogLTAuMzgsIHJSaW5nOiAxNSwgckNvcmU6IDYuNSB9LFxuICAgICAgICAgICAgeyBvZmZzZXRDb2w6IC0wLjM1LCBvZmZzZXRSb3c6IDAuMzgsIHJSaW5nOiAxNSwgckNvcmU6IDYuNSB9LFxuICAgICAgICAgIF1cbiAgICAgICAgOiBbXG4gICAgICAgICAgICB7IG9mZnNldENvbDogLTAuNDUsIG9mZnNldFJvdzogMCwgclJpbmc6IDE2LCByQ29yZTogNyB9LFxuICAgICAgICAgICAgeyBvZmZzZXRDb2w6IDAuMSwgb2Zmc2V0Um93OiAtMC43MiwgclJpbmc6IDE0LCByQ29yZTogNiB9LFxuICAgICAgICAgICAgeyBvZmZzZXRDb2w6IDAuMSwgb2Zmc2V0Um93OiAwLjcyLCByUmluZzogMTQsIHJDb3JlOiA2IH0sXG4gICAgICAgICAgXTtcblxuICAgIGNvbnN0IHdlYWtQb2ludHM6IEJvc3NXZWFrUG9pbnRbXSA9IHdwRGVmcy5tYXAoKHcsIGlkeCkgPT4gKHtcbiAgICAgIGlkOiBpZHgsXG4gICAgICBvZmZzZXRDb2w6IHcub2Zmc2V0Q29sLFxuICAgICAgb2Zmc2V0Um93OiB3Lm9mZnNldFJvdyxcbiAgICAgIGNoYXJnZTogMCxcbiAgICAgIGNvb2xkb3duOiAwLFxuICAgICAgcmluZzogdGhpcy5hZGQuY2lyY2xlKDAsIDAsIHcuclJpbmcsIDB4ZmZjYzQ0LCAwLjIpLnNldFN0cm9rZVN0eWxlKDIuNSwgMHhmZmU0N2EsIDAuOTUpLnNldERlcHRoKDE0KSxcbiAgICAgIGNvcmU6IHRoaXMuYWRkLmNpcmNsZSgwLCAwLCB3LnJDb3JlLCAweGZmNjZlMCwgMSkuc2V0RGVwdGgoMTUpLFxuICAgIH0pKTtcblxuICAgIHRoaXMuYm9zcyA9IHtcbiAgICAgIGtpbmQsXG4gICAgICBuYW1lOiBib3NzTmFtZSxcbiAgICAgIHNwcml0ZSxcbiAgICAgIGNvbDogNS41LFxuICAgICAgcm93OiAzLjAsXG4gICAgICBkaXJZOiAxLFxuICAgICAgaHA6IGJvc3NIcCxcbiAgICAgIG1heEhwOiBib3NzSHAsXG4gICAgICB3ZWFrUG9pbnRzLFxuICAgICAgaGl0Rmxhc2hUaW1lcjogMCxcbiAgICAgIGRtZ1BvcHVwVGltZXI6IDAsXG4gICAgICBkbWdQb3B1cEFjY3VtOiAwLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHNwYXduRW5lbXkoa2luZDogJ3NoYWRvd19iZWFzdCcgfCAndGlkZV9jcmFiJywgaHA6IG51bWJlciwgc3BlZWQ6IG51bWJlciwgcmV3YXJkOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCB0ZXggPSBraW5kID09PSAnc2hhZG93X2JlYXN0JyA/ICdzaGFkb3dfYmVhc3QnIDogJ3RpZGVfY3JhYic7XG4gICAgY29uc3QgYW5pbSA9IGtpbmQgPT09ICdzaGFkb3dfYmVhc3QnID8gJ3NoYWRvd19iZWFzdF9zd2ltJyA6ICd0aWRlX2NyYWJfd2Fsayc7XG4gICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGQuc3ByaXRlKDAsIDAsIHRleCkuc2V0RGVwdGgoMTApO1xuICAgIHNwcml0ZS5wbGF5KGFuaW0pO1xuXG4gICAgY29uc3QgaHBCYXJCZyA9IHRoaXMuYWRkLnJlY3RhbmdsZSgwLCAwLCAzNiwgNSwgMHgwYTBmMWMsIDAuOSkuc2V0RGVwdGgoMTYpO1xuICAgIGNvbnN0IGhwQmFyRmlsbCA9IHRoaXMuYWRkLnJlY3RhbmdsZSgwLCAwLCAzNCwgMywgMHhmZjZmN2MsIDEpLnNldE9yaWdpbigwLCAwLjUpLnNldERlcHRoKDE3KTtcblxuICAgIGNvbnN0IGVudGl0eTogRW5lbXlFbnRpdHkgPSB7XG4gICAgICBpZDogdGhpcy5uZXh0RW5lbXlJZCsrLFxuICAgICAga2luZCxcbiAgICAgIHNwcml0ZSxcbiAgICAgIGhwQmFyQmcsXG4gICAgICBocEJhckZpbGwsXG4gICAgICBwYXRoSW5kZXg6IDAsXG4gICAgICBocCxcbiAgICAgIG1heEhwOiBocCxcbiAgICAgIGJhc2VTcGVlZDogc3BlZWQsXG4gICAgICByZXdhcmQsXG4gICAgICBmcm9zdFRpbWVyOiAwLFxuICAgICAgZnJvc3RBY2N1bTogMCxcbiAgICAgIGZyb3plblRpbWVyOiAwLFxuICAgICAgYnVyc3RDb29sZG93bjogMCxcbiAgICAgIGhpdEZsYXNoVGltZXI6IDAsXG4gICAgICBkbWdQb3B1cFRpbWVyOiAwLFxuICAgICAgZG1nUG9wdXBBY2N1bTogMCxcbiAgICB9O1xuICAgIHRoaXMuZW5lbWllcy5wdXNoKGVudGl0eSk7XG4gICAgdGhpcy51cGRhdGVFbmVteVZpc3VhbFRyYW5zZm9ybShlbnRpdHkpO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jTGVuc1Nwcml0ZXMoKTogdm9pZCB7XG4gICAgY29uc3QgYWN0aXZlSWRzID0gbmV3IFNldCh0aGlzLmxlbnNlcy5tYXAoKGwpID0+IGwuaWQpKTtcbiAgICBmb3IgKGNvbnN0IFtpZCwgc3BdIG9mIHRoaXMubGVuc1Nwcml0ZXMuZW50cmllcygpKSB7XG4gICAgICBpZiAoIWFjdGl2ZUlkcy5oYXMoaWQpKSB7XG4gICAgICAgIHNwLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5sZW5zU3ByaXRlcy5kZWxldGUoaWQpO1xuICAgICAgfVxuICAgIH1cbiAgICBmb3IgKGNvbnN0IGxlbnMgb2YgdGhpcy5sZW5zZXMpIHtcbiAgICAgIGxldCBzcCA9IHRoaXMubGVuc1Nwcml0ZXMuZ2V0KGxlbnMuaWQpO1xuICAgICAgY29uc3QgZnJhbWUgPSBMRU5TX01FVEFbbGVucy50eXBlXS5mcmFtZTtcbiAgICAgIGlmICghc3ApIHtcbiAgICAgICAgc3AgPSB0aGlzLmFkZC5zcHJpdGUoMCwgMCwgJ2xlbnNlc19zaGVldCcsIGZyYW1lKS5zZXREZXB0aCg5KTtcbiAgICAgICAgdGhpcy5sZW5zU3ByaXRlcy5zZXQobGVucy5pZCwgc3ApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc3Auc2V0RnJhbWUoZnJhbWUpO1xuICAgICAgfVxuICAgICAgY29uc3QgcG9zID0gdGhpcy5ncmlkVG9Xb3JsZChsZW5zLmNvbCwgbGVucy5yb3cpO1xuICAgICAgc3Auc2V0UG9zaXRpb24ocG9zLngsIHBvcy55KTtcbiAgICAgIGNvbnN0IHNjYWxlID0gKHRoaXMuY2VsbFNpemUgKiAwLjg0KSAvIDI1NjtcbiAgICAgIHNwLnNldFNjYWxlKHNjYWxlKTtcbiAgICAgIHNwLnNldFJvdGF0aW9uKERJUl9WRUNUT1JTW2xlbnMuZGlyXS5hbmdsZVJhZCArIE1hdGguUEkgKiAwLjUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVidWlsZFRyYXlTbG90cygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy50cmF5U2xvdENvbnRhaW5lcnMpIHtcbiAgICAgIGMuZGVzdHJveSgpO1xuICAgIH1cbiAgICB0aGlzLnRyYXlTbG90Q29udGFpbmVycyA9IFtdO1xuXG4gICAgY29uc3QgZm9udEJvZHkgPSBcIidTcGVjdHJhbEJvZHknLCAnV2VuUXVhbllpIFplbiBIZWknLCAnUGluZ0ZhbmcgU0MnLCBzYW5zLXNlcmlmXCI7XG4gICAgdGhpcy50cmF5TGVuc2VzLmZvckVhY2goKGxlbnNUeXBlLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IG1ldGEgPSBMRU5TX01FVEFbbGVuc1R5cGVdO1xuICAgICAgY29uc3QgY29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDMyKTtcblxuICAgICAgY29uc3Qgc2VsZWN0ZWQgPSB0aGlzLnNlbGVjdGVkVHJheUluZGV4ID09PSBpZHg7XG4gICAgICBjb25zdCBiZyA9IHRoaXMuYWRkXG4gICAgICAgIC5yZWN0YW5nbGUoMCwgMCwgNTQsIDYyLCAweDE1MjU0NCwgMC45NilcbiAgICAgICAgLnNldFN0cm9rZVN0eWxlKDIsIHNlbGVjdGVkID8gMHhmZmUyNzggOiBtZXRhLmNvbG9yLCBzZWxlY3RlZCA/IDEgOiAwLjcyKTtcbiAgICAgIGNvbnN0IGljb24gPSB0aGlzLmFkZC5zcHJpdGUoMCwgLTYsICdsZW5zZXNfc2hlZXQnLCBtZXRhLmZyYW1lKS5zZXRTY2FsZSgzOCAvIDI1Nik7XG4gICAgICBjb25zdCBsYWJlbCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDIxLCBtZXRhLm5hbWUsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiBmb250Qm9keSxcbiAgICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnI2Y1ZWJkMScsXG4gICAgICAgICAgc3Ryb2tlOiAnIzA3MGQxYicsXG4gICAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgICAgYmcuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgICAgYmcub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5zZWxlY3RlZFRyYXlJbmRleCA9IHRoaXMuc2VsZWN0ZWRUcmF5SW5kZXggPT09IGlkeCA/IG51bGwgOiBpZHg7XG4gICAgICAgIHRoaXMuZHJhZ1N0YXRlID0ge1xuICAgICAgICAgIGFjdGl2ZTogdHJ1ZSxcbiAgICAgICAgICBtb3ZlZDogZmFsc2UsXG4gICAgICAgICAgc291cmNlOiAndHJheScsXG4gICAgICAgICAgdHJheUlkeDogaWR4LFxuICAgICAgICAgIGxlbnNUeXBlLFxuICAgICAgICAgIG9yaWdDb2w6IC0xLFxuICAgICAgICAgIG9yaWdSb3c6IC0xLFxuICAgICAgICAgIHN0YXJ0WDogcG9pbnRlci54LFxuICAgICAgICAgIHN0YXJ0WTogcG9pbnRlci55LFxuICAgICAgICB9O1xuICAgICAgICB0aGlzLnJlYnVpbGRUcmF5U2xvdHMoKTtcbiAgICAgICAgdGhpcy5kcmF3Qm9hcmQoKTtcbiAgICAgIH0pO1xuXG4gICAgICBjb250YWluZXIuYWRkKFtiZywgaWNvbiwgbGFiZWxdKTtcbiAgICAgIGNvbnRhaW5lci5zZXRTY3JvbGxGYWN0b3IoMCwgMCwgdHJ1ZSk7XG4gICAgICB0aGlzLnRyYXlTbG90Q29udGFpbmVycy5wdXNoKGNvbnRhaW5lcik7XG4gICAgfSk7XG5cbiAgICBpZiAodGhpcy5ib2FyZFNpemUgPiAwKSB7XG4gICAgICB0aGlzLmxheW91dEJvdHRvbURvY2soKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGdhaW5MaWdodEVuZXJneShyYXdBbW91bnQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IG11bHQgPSB0aGlzLnVwZ3JhZGVzPy5saWdodEVuZXJneUdhaW5NdWx0ID8/IDE7XG4gICAgdGhpcy5tYXhMaWdodEVuZXJneSA9IHRoaXMudXBncmFkZXM/Lm1heExpZ2h0RW5lcmd5ID8/IDEwMDtcbiAgICB0aGlzLmxpZ2h0RW5lcmd5ID0gTWF0aC5taW4odGhpcy5tYXhMaWdodEVuZXJneSwgdGhpcy5saWdodEVuZXJneSArIHJhd0Ftb3VudCAqIG11bHQpO1xuICB9XG5cbiAgcHVibGljIGFjdGl2YXRlU2tpbGwoc2tpbGxJZDogU2tpbGxJZCk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgY2ZnID0gQVlEQU5fU0tJTExTLmZpbmQoKHMpID0+IHMuaWQgPT09IHNraWxsSWQpO1xuICAgIGNvbnN0IHN0ID0gdGhpcy5za2lsbFN0YXRlc1tza2lsbElkXTtcbiAgICBpZiAoIWNmZyB8fCAhc3QpIHJldHVybiBmYWxzZTtcblxuICAgIGlmIChzdC5jb29sZG93blJlbWFpbmluZyA+IDAuMDUpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnc2tpbGxfZGVuaWVkJywgMC40NSwgMTIwKTtcbiAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1BvcHVwKHRoaXMuYXlkYW5TcHJpdGUueCwgdGhpcy5heWRhblNwcml0ZS55IC0gMjYsIGAke2NmZy5uYW1lfVx1NTFCN1x1NTM3NFx1NEUyRGAsICcjOWViN2Q4Jyk7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuICAgIGlmICh0aGlzLmxpZ2h0RW5lcmd5IDwgY2ZnLmNvc3QpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnc2tpbGxfZGVuaWVkJywgMC40NSwgMTIwKTtcbiAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1BvcHVwKHRoaXMuYXlkYW5TcHJpdGUueCwgdGhpcy5heWRhblNwcml0ZS55IC0gMjYsICdcdTUxNDlcdTgwRkRcdTRFMERcdThEQjMhJywgJyNmZjk2OGEnKTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG5cbiAgICB0aGlzLmxpZ2h0RW5lcmd5IC09IGNmZy5jb3N0O1xuICAgIHN0LmNvb2xkb3duUmVtYWluaW5nID0gY2ZnLmNvb2xkb3duU2VjICogKHRoaXMudXBncmFkZXM/LnNraWxsQ29vbGRvd25NdWx0ID8/IDEpO1xuXG4gICAgLy8gQXlkYW4gY2FzdCBib3VuY2UgJiBnb2xkZW4gcGFydGljbGVzXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMuYXlkYW5TcHJpdGUsXG4gICAgICBzY2FsZVg6IHRoaXMuYXlkYW5TcHJpdGUuc2NhbGVYICogMS4xOCxcbiAgICAgIHNjYWxlWTogdGhpcy5heWRhblNwcml0ZS5zY2FsZVkgKiAxLjE4LFxuICAgICAgZHVyYXRpb246IDExMCxcbiAgICAgIHlveW86IHRydWUsXG4gICAgfSk7XG4gICAgdGhpcy5saWdodFBhcnRpY2xlcy5zcGF3blJlZnJhY3Rpb25CdXJzdChcbiAgICAgIHRoaXMuYXlkYW5TcHJpdGUueCAtIHRoaXMuY2VsbFNpemUgKiAwLjE0LFxuICAgICAgdGhpcy5heWRhblNwcml0ZS55ICsgdGhpcy5jZWxsU2l6ZSAqIDAuMSxcbiAgICAgIGNmZy5jb2xvcixcbiAgICAgIDEyXG4gICAgKTtcblxuICAgIGlmIChza2lsbElkID09PSAnb3ZlcmRyaXZlJykge1xuICAgICAgc3QuYWN0aXZlUmVtYWluaW5nID0gY2ZnLmR1cmF0aW9uU2VjICsgKHRoaXMudXBncmFkZXM/Lm92ZXJkcml2ZUJvbnVzRHVyYXRpb24gPz8gMCk7XG4gICAgICB0aGlzLmF1ZGlvLmR1Y2tCcmllZmx5KDUyMCwgMC41KTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnc2tpbGxfb3ZlcmRyaXZlJywgMC44Mik7XG4gICAgICB0aGlzLmJ1cnN0UmluZ3MucHVzaCh7XG4gICAgICAgIHg6IHRoaXMuYXlkYW5TcHJpdGUueCxcbiAgICAgICAgeTogdGhpcy5heWRhblNwcml0ZS55LFxuICAgICAgICByYWRpdXM6IDEwLFxuICAgICAgICBtYXhSYWRpdXM6IHRoaXMuY2VsbFNpemUgKiAxLjgsXG4gICAgICAgIGNvbG9yOiAweGZmZDU2NCxcbiAgICAgICAgbGlmZTogMC40NSxcbiAgICAgICAgbWF4TGlmZTogMC40NSxcbiAgICAgIH0pO1xuICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nUG9wdXAodGhpcy5ib2FyZFggKyB0aGlzLmJvYXJkU2l6ZSAqIDAuNSwgdGhpcy5ib2FyZFkgKyAyNiwgJ1x1MjcyNiBcdTk2M0ZcdTZGODhcdTY1QkRcdTY1M0VcdUZGMUFcdTUxNDlcdTY3NUZcdThGQzdcdThGN0RcdUZGMDEnLCAnI2ZmZTY4MCcpO1xuICAgIH0gZWxzZSBpZiAoc2tpbGxJZCA9PT0gJ3B1bHNlJykge1xuICAgICAgdGhpcy5hdWRpby5kdWNrQnJpZWZseSg1MjAsIDAuNDgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdza2lsbF9wdWxzZScsIDAuODQpO1xuICAgICAgdGhpcy5zaGFkb3dUaWxlcy5jbGVhcigpO1xuICAgICAgdGhpcy5zYWZlWm9uZVRpbGVzLmNsZWFyKCk7XG4gICAgICB0aGlzLnNhZmVab25lSW5zZXQgPSAwO1xuICAgICAgdGhpcy50aWRlUHVyaWZpZWRUaW1lciA9IDguMDtcblxuICAgICAgY29uc3QgZW1pdHRlcnM6IEFycmF5PHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfT4gPSBbXG4gICAgICAgIHRoaXMuZ3JpZFRvV29ybGQodGhpcy5pc2xhbmQubGlnaHRob3VzZVBvcy5jb2wsIHRoaXMuaXNsYW5kLmxpZ2h0aG91c2VQb3Mucm93KSxcbiAgICAgIF07XG4gICAgICBmb3IgKGNvbnN0IGwgb2YgdGhpcy5sZW5zZXMpIHtcbiAgICAgICAgaWYgKHRoaXMubGl0TGVuc0lkcy5oYXMobC5pZCkpIHtcbiAgICAgICAgICBlbWl0dGVycy5wdXNoKHRoaXMuZ3JpZFRvV29ybGQobC5jb2wsIGwucm93KSk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgY29uc3QgcHVsc2VSYWQgPSB0aGlzLmNlbGxTaXplICogMS44NTtcbiAgICAgIGNvbnN0IHB1bHNlUmFkU3EgPSBwdWxzZVJhZCAqIHB1bHNlUmFkO1xuICAgICAgY29uc3QgaGl0RW5lbXlJZHMgPSBuZXcgU2V0PG51bWJlcj4oKTtcblxuICAgICAgZm9yIChjb25zdCBlbSBvZiBlbWl0dGVycykge1xuICAgICAgICB0aGlzLmJ1cnN0UmluZ3MucHVzaCh7XG4gICAgICAgICAgeDogZW0ueCxcbiAgICAgICAgICB5OiBlbS55LFxuICAgICAgICAgIHJhZGl1czogOCxcbiAgICAgICAgICBtYXhSYWRpdXM6IHB1bHNlUmFkLFxuICAgICAgICAgIGNvbG9yOiAweDZlZTdmZixcbiAgICAgICAgICBsaWZlOiAwLjQ0LFxuICAgICAgICAgIG1heExpZmU6IDAuNDQsXG4gICAgICAgIH0pO1xuICAgICAgICB0aGlzLmxpZ2h0UGFydGljbGVzLnNwYXduUmVmcmFjdGlvbkJ1cnN0KGVtLngsIGVtLnksIDB4N2JlZWZmLCAxMik7XG5cbiAgICAgICAgZm9yIChjb25zdCBlIG9mIHRoaXMuZW5lbWllcykge1xuICAgICAgICAgIGlmIChoaXRFbmVteUlkcy5oYXMoZS5pZCkpIGNvbnRpbnVlO1xuICAgICAgICAgIGNvbnN0IGR4ID0gZS5zcHJpdGUueCAtIGVtLng7XG4gICAgICAgICAgY29uc3QgZHkgPSBlLnNwcml0ZS55IC0gZW0ueTtcbiAgICAgICAgICBpZiAoZHggKiBkeCArIGR5ICogZHkgPD0gcHVsc2VSYWRTcSkge1xuICAgICAgICAgICAgaGl0RW5lbXlJZHMuYWRkKGUuaWQpO1xuICAgICAgICAgICAgZS5ocCAtPSAxMDU7XG4gICAgICAgICAgICBlLmZyb3N0VGltZXIgPSBNYXRoLm1heChlLmZyb3N0VGltZXIsIDIuNSk7XG4gICAgICAgICAgICBlLnBhdGhJbmRleCA9IE1hdGgubWF4KDAsIGUucGF0aEluZGV4IC0gMC4zNSk7XG4gICAgICAgICAgICBlLmhpdEZsYXNoVGltZXIgPSAwLjE7XG4gICAgICAgICAgICBlLnNwcml0ZS5zZXRUaW50KDB4OWJmNGZmKS5zZXRUaW50TW9kZShQaGFzZXIuVGludE1vZGVzLkZJTEwpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBBbHNvIGNsZWFuIHVwIGFueSBlbmVtaWVzIGRlZmVhdGVkIGJ5IHB1bHNlXG4gICAgICBmb3IgKGxldCBpID0gdGhpcy5lbmVtaWVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICAgIGlmICh0aGlzLmVuZW1pZXNbaV0uaHAgPD0gMCkge1xuICAgICAgICAgIGNvbnN0IGUgPSB0aGlzLmVuZW1pZXNbaV07XG4gICAgICAgICAgdGhpcy5zY29yZSArPSBlLnJld2FyZDtcbiAgICAgICAgICB0aGlzLmtpbGxzICs9IDE7XG4gICAgICAgICAgdGhpcy5nYWluTGlnaHRFbmVyZ3koNik7XG4gICAgICAgICAgdGhpcy5saWdodFBhcnRpY2xlcy5zcGF3blJlZnJhY3Rpb25CdXJzdChlLnNwcml0ZS54LCBlLnNwcml0ZS55LCAweGZmZTA4MiwgOCk7XG4gICAgICAgICAgdGhpcy5kZXN0cm95RW5lbXkoaSwgdHJ1ZSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLmJvc3MpIHtcbiAgICAgICAgdGhpcy5ib3NzLmhwIC09IDEzMDtcbiAgICAgICAgdGhpcy5ib3NzLmhpdEZsYXNoVGltZXIgPSAwLjE7XG4gICAgICAgIHRoaXMuYm9zcy5zcHJpdGUuc2V0VGludCgweDliZjRmZikuc2V0VGludE1vZGUoUGhhc2VyLlRpbnRNb2Rlcy5GSUxMKTtcbiAgICAgIH1cblxuICAgICAgdGhpcy5yZWNvbXB1dGVCZWFtcygpO1xuICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nUG9wdXAodGhpcy5ib2FyZFggKyB0aGlzLmJvYXJkU2l6ZSAqIDAuNSwgdGhpcy5ib2FyZFkgKyAyNiwgJ1x1MjcyNiBcdTYyOThcdTVDMDRcdTgxMDlcdTUxQjJcdUZGMUFcdTY2OTdcdTVGNzFcdTVERjJcdTUxQzBcdTUzMTZcdUZGMDEnLCAnIzhlZjRmZicpO1xuICAgIH0gZWxzZSBpZiAoc2tpbGxJZCA9PT0gJ3NoaWVsZCcpIHtcbiAgICAgIHN0LmFjdGl2ZVJlbWFpbmluZyA9IGNmZy5kdXJhdGlvblNlYztcbiAgICAgIHRoaXMuYXVkaW8uZHVja0JyaWVmbHkoNDgwLCAwLjUyKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnc2tpbGxfc2hpZWxkJywgMC44Mik7XG4gICAgICBpZiAodGhpcy5saXZlcyA8IHRoaXMubWF4TGl2ZXMpIHtcbiAgICAgICAgdGhpcy5saXZlcyA9IE1hdGgubWluKHRoaXMubWF4TGl2ZXMsIHRoaXMubGl2ZXMgKyAxKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuc2hpZWxkQ2hhcmdlcyA9IE1hdGgubWluKDMsIHRoaXMuc2hpZWxkQ2hhcmdlcyArIDEpO1xuICAgICAgfVxuICAgICAgY29uc3QgbGggPSB0aGlzLmdyaWRUb1dvcmxkKHRoaXMuaXNsYW5kLmxpZ2h0aG91c2VQb3MuY29sLCB0aGlzLmlzbGFuZC5saWdodGhvdXNlUG9zLnJvdyk7XG4gICAgICB0aGlzLmJ1cnN0UmluZ3MucHVzaCh7XG4gICAgICAgIHg6IGxoLngsXG4gICAgICAgIHk6IGxoLnksXG4gICAgICAgIHJhZGl1czogMTIsXG4gICAgICAgIG1heFJhZGl1czogdGhpcy5jZWxsU2l6ZSAqIDIuNSxcbiAgICAgICAgY29sb3I6IDB4YTZmN2I4LFxuICAgICAgICBsaWZlOiAwLjUyLFxuICAgICAgICBtYXhMaWZlOiAwLjUyLFxuICAgICAgfSk7XG4gICAgICB0aGlzLmxpZ2h0UGFydGljbGVzLnNwYXduUmVmcmFjdGlvbkJ1cnN0KGxoLngsIGxoLnksIDB4YTZmN2I4LCAxNik7XG4gICAgICB0aGlzLnNwYXduRmxvYXRpbmdQb3B1cChsaC54LCBsaC55IC0gMjgsICdcdTI3MjYgXHU1NzIzXHU1MTQ5XHU2MkE0XHU3NkZFXHU1REYyXHU1QzU1XHU1RjAwXHVGRjAxJywgJyNhNmY3YjgnKTtcbiAgICB9XG5cbiAgICB0aGlzLnVwZGF0ZVNraWxsRG9ja1VpKCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVNraWxsRG9ja1VpKCk6IHZvaWQge1xuICAgIGNvbnN0IGFjdGl2ZUxlbnNDb3VudCA9IHRoaXMubGl0TGVuc0lkcy5zaXplO1xuICAgIGNvbnN0IGJvbnVzUGN0ID0gTWF0aC5yb3VuZChhY3RpdmVMZW5zQ291bnQgKiAodGhpcy51cGdyYWRlcz8ucGFzc2l2ZVBlckxlbnNCb251cyA/PyAwLjA2KSAqIDEwMCk7XG4gICAgdGhpcy5wYXNzaXZlQm9udXNUZXh0LnNldFRleHQoYFx1NTE3MVx1OUUyMyArJHtib251c1BjdH0lYCk7XG5cbiAgICBjb25zdCByYXRpbyA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsIHRoaXMubGlnaHRFbmVyZ3kgLyBNYXRoLm1heCgxLCB0aGlzLm1heExpZ2h0RW5lcmd5KSkpO1xuICAgIGNvbnN0IGJhcklubmVyVyA9IE1hdGgubWF4KDIsIE1hdGgucm91bmQoKHRoaXMuZW5lcmd5QmFyQmcud2lkdGggLSA0KSAqIHJhdGlvKSk7XG4gICAgdGhpcy5lbmVyZ3lCYXJGaWxsLnNldFNpemUoYmFySW5uZXJXLCA4KTtcbiAgICB0aGlzLmVuZXJneUJhckxhYmVsLnNldFRleHQoYFx1MjZBMSAke01hdGguZmxvb3IodGhpcy5saWdodEVuZXJneSl9LyR7dGhpcy5tYXhMaWdodEVuZXJneX1gKTtcblxuICAgIGZvciAoY29uc3Qgc2xvdCBvZiB0aGlzLnNraWxsU2xvdHMpIHtcbiAgICAgIGNvbnN0IHN0ID0gdGhpcy5za2lsbFN0YXRlc1tzbG90LmNmZy5pZF07XG4gICAgICBjb25zdCBvbkNkID0gc3QuY29vbGRvd25SZW1haW5pbmcgPiAwLjA1O1xuICAgICAgY29uc3QgaXNBY3RpdmUgPSBzdC5hY3RpdmVSZW1haW5pbmcgPiAwLjA1O1xuICAgICAgY29uc3QgY2FuQWZmb3JkID0gdGhpcy5saWdodEVuZXJneSA+PSBzbG90LmNmZy5jb3N0O1xuXG4gICAgICBzbG90LmNkTWFzay5zZXRWaXNpYmxlKG9uQ2QpO1xuICAgICAgc2xvdC5jZFRleHQuc2V0VmlzaWJsZShvbkNkIHx8IGlzQWN0aXZlKTtcbiAgICAgIGlmIChvbkNkKSB7XG4gICAgICAgIHNsb3QuY2RUZXh0LnNldFRleHQoYCR7TWF0aC5jZWlsKHN0LmNvb2xkb3duUmVtYWluaW5nKX1zYCkuc2V0Q29sb3IoJyNmZmZmZmYnKTtcbiAgICAgIH0gZWxzZSBpZiAoaXNBY3RpdmUpIHtcbiAgICAgICAgc2xvdC5jZFRleHQuc2V0VGV4dChgJHtzdC5hY3RpdmVSZW1haW5pbmcudG9GaXhlZCgxKX1zYCkuc2V0Q29sb3IoJyNmZmU2N2EnKTtcbiAgICAgIH1cblxuICAgICAgaWYgKGlzQWN0aXZlKSB7XG4gICAgICAgIHNsb3QuYmcuc2V0U3Ryb2tlU3R5bGUoMi41LCAweGZmZjA5OSwgMSkuc2V0RmlsbFN0eWxlKDB4MjczZTY4LCAwLjk4KTtcbiAgICAgIH0gZWxzZSBpZiAoIW9uQ2QgJiYgY2FuQWZmb3JkKSB7XG4gICAgICAgIHNsb3QuYmcuc2V0U3Ryb2tlU3R5bGUoMiwgc2xvdC5jZmcuY29sb3IsIDAuOTIpLnNldEZpbGxTdHlsZSgweDE4MmI0ZiwgMC45Nik7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzbG90LmJnLnNldFN0cm9rZVN0eWxlKDEuNCwgMHg0YjVmODIsIDAuNjUpLnNldEZpbGxTdHlsZSgweDEwMWMzNCwgMC45Mik7XG4gICAgICB9XG5cbiAgICAgIHNsb3QuaWNvbi5zZXRBbHBoYSghb25DZCAmJiBjYW5BZmZvcmQgPyAxIDogMC41NSk7XG4gICAgICBzbG90LmNvc3RUZXh0LnNldENvbG9yKGNhbkFmZm9yZCA/ICcjZmZlOTljJyA6ICcjZmY4ZTgwJyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRCb3R0b21Eb2NrKCk6IHZvaWQge1xuICAgIGNvbnN0IGNvbXBhY3QgPSB0aGlzLnZpZXdXIDwgODgwIHx8IHRoaXMudmlld0ggPCA1MjA7XG4gICAgY29uc3QgZG9ja1cgPSBNYXRoLm1pbih0aGlzLnZpZXdXIC0gMTYsIDc2MCk7XG4gICAgY29uc3QgZG9ja0ggPSBjb21wYWN0ID8gODIgOiA4ODtcbiAgICBjb25zdCBkb2NrWCA9ICh0aGlzLnZpZXdXIC0gZG9ja1cpICogMC41O1xuICAgIGNvbnN0IGRvY2tZID0gdGhpcy52aWV3SCAtIGRvY2tIIC0gNjtcbiAgICBjb25zdCBjZW50ZXJZID0gZG9ja1kgKyBkb2NrSCAqIDAuNTtcblxuICAgIHRoaXMuaHVkQm90dG9tQmcuY2xlYXIoKTtcbiAgICB0aGlzLmh1ZEJvdHRvbUJnLmZpbGxTdHlsZSgweDA5MTMyNiwgMC44OCk7XG4gICAgdGhpcy5odWRCb3R0b21CZy5maWxsUm91bmRlZFJlY3QoZG9ja1gsIGRvY2tZLCBkb2NrVywgZG9ja0gsIDEyKTtcbiAgICB0aGlzLmh1ZEJvdHRvbUJnLmxpbmVTdHlsZSgxLjUsIDB4ZjBiYzVjLCAwLjQ1KTtcbiAgICB0aGlzLmh1ZEJvdHRvbUJnLnN0cm9rZVJvdW5kZWRSZWN0KGRvY2tYLCBkb2NrWSwgZG9ja1csIGRvY2tILCAxMik7XG5cbiAgICAvLyBMZWZ0IHpvbmUgaW5zaWRlIGRvY2s6IFBhc3NpdmUgKyBFbmVyZ3kgQmFyICsgMyBTa2lsbCBTbG90cyAoemVybyBvdmVybGFwISlcbiAgICBjb25zdCBza2lsbFNsb3RTY2FsZSA9IGNvbXBhY3QgPyAwLjc4IDogMC44NDtcbiAgICBjb25zdCBza2lsbFNwYWNpbmcgPSBjb21wYWN0ID8gNTIgOiA2MDtcblxuICAgIGNvbnN0IHBYID0gZG9ja1ggKyAoY29tcGFjdCA/IDMyIDogNDApO1xuICAgIHRoaXMucGFzc2l2ZUJhZGdlSWNvbi5zZXRQb3NpdGlvbihwWCwgY2VudGVyWSAtIDEyKS5zZXREaXNwbGF5U2l6ZShjb21wYWN0ID8gMjggOiAzMiwgY29tcGFjdCA/IDI4IDogMzIpO1xuICAgIHRoaXMucGFzc2l2ZUJvbnVzVGV4dC5zZXRQb3NpdGlvbihwWCwgY2VudGVyWSArIDE2KS5zZXRGb250U2l6ZShjb21wYWN0ID8gJzEwcHgnIDogJzExcHgnKTtcblxuICAgIGNvbnN0IHNraWxsc0NlbnRlclggPSBkb2NrWCArIChjb21wYWN0ID8gMTY4IDogMjA2KTtcbiAgICBjb25zdCBiYXJXID0gY29tcGFjdCA/IDE1MCA6IDE3ODtcbiAgICB0aGlzLmVuZXJneUJhckJnLnNldFBvc2l0aW9uKHNraWxsc0NlbnRlclgsIGRvY2tZICsgMTIpLnNldFNpemUoYmFyVywgMTMpO1xuICAgIHRoaXMuZW5lcmd5QmFyRmlsbC5zZXRQb3NpdGlvbihza2lsbHNDZW50ZXJYIC0gYmFyVyAqIDAuNSArIDIsIGRvY2tZICsgMTIpO1xuICAgIHRoaXMuZW5lcmd5QmFyTGFiZWwuc2V0UG9zaXRpb24oc2tpbGxzQ2VudGVyWCwgZG9ja1kgKyAxMikuc2V0Rm9udFNpemUoJzEwcHgnKTtcblxuICAgIHRoaXMuc2tpbGxTbG90cy5mb3JFYWNoKChzbG90LCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IHN4ID0gc2tpbGxzQ2VudGVyWCArIChpZHggLSAxKSAqIHNraWxsU3BhY2luZztcbiAgICAgIGNvbnN0IHN5ID0gZG9ja1kgKyA1MztcbiAgICAgIHNsb3QuY29udGFpbmVyLnNldFBvc2l0aW9uKHN4LCBzeSkuc2V0U2NhbGUoc2tpbGxTbG90U2NhbGUpO1xuICAgIH0pO1xuXG4gICAgY29uc3QgZGl2aWRlclggPSBkb2NrWCArIChjb21wYWN0ID8gMjYwIDogMzE4KTtcbiAgICB0aGlzLnNraWxsRGl2aWRlci5zZXRQb3NpdGlvbihkaXZpZGVyWCwgY2VudGVyWSkuc2V0U2l6ZSgyLCBkb2NrSCAtIDE4KTtcblxuICAgIC8vIFJpZ2h0IHpvbmUgaW5zaWRlIGRvY2s6IExlbnMgVHJheSBTbG90c1xuICAgIGNvbnN0IHRyYXlBcmVhTGVmdCA9IGRpdmlkZXJYICsgMTI7XG4gICAgY29uc3QgdHJheUFyZWFSaWdodCA9IGRvY2tYICsgZG9ja1cgLSAxMDtcbiAgICBjb25zdCB0cmF5Q2VudGVyWCA9ICh0cmF5QXJlYUxlZnQgKyB0cmF5QXJlYVJpZ2h0KSAqIDAuNTtcbiAgICBjb25zdCBzbG90Q291bnQgPSB0aGlzLnRyYXlTbG90Q29udGFpbmVycy5sZW5ndGg7XG4gICAgY29uc3QgdHJheVNwYWNpbmcgPSBjb21wYWN0ID8gNTQgOiA2MjtcbiAgICBjb25zdCB0b3RhbFRyYXlXID0gTWF0aC5tYXgoMCwgKHNsb3RDb3VudCAtIDEpICogdHJheVNwYWNpbmcpO1xuICAgIGNvbnN0IHRyYXlTdGFydFggPSB0cmF5Q2VudGVyWCAtIHRvdGFsVHJheVcgKiAwLjU7XG5cbiAgICB0aGlzLnRyYXlTbG90Q29udGFpbmVycy5mb3JFYWNoKChjLCBpZHgpID0+IHtcbiAgICAgIGMuc2V0UG9zaXRpb24odHJheVN0YXJ0WCArIGlkeCAqIHRyYXlTcGFjaW5nLCBkb2NrWSArIDUzKS5zZXRTY2FsZShjb21wYWN0ID8gMC44MiA6IDAuOSk7XG4gICAgfSk7XG5cbiAgICBpZiAoc2xvdENvdW50ID09PSAwKSB7XG4gICAgICB0aGlzLnRyYXlIaW50VGV4dFxuICAgICAgICAuc2V0UG9zaXRpb24odHJheUNlbnRlclgsIGNlbnRlclkpXG4gICAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzExcHgnIDogJzEycHgnKVxuICAgICAgICAuc2V0V29yZFdyYXBXaWR0aChNYXRoLm1heCgxMjAsIHRyYXlBcmVhUmlnaHQgLSB0cmF5QXJlYUxlZnQgLSAxMikpXG4gICAgICAgIC5zZXRUZXh0KFxuICAgICAgICAgIHRoaXMuaXNsYW5kSW5kZXggPT09IDAgJiYgdGhpcy53YXZlSW5kZXggPT09IDBcbiAgICAgICAgICAgID8gJ1x1NzBCOVx1NTFGQlx1NjhDQlx1NzZEOFx1MzAxMFx1NTNDRFx1NUMwNFx1OTU1Q1x1MzAxMVx1NjVDQlx1OEY2Q1x1NTE0OVx1Njc1Rlx1RkYwQ1x1NTFGQlx1NEUyRFx1NjY3Nlx1Nzg5MVx1NTM3M1x1NTNFRlx1OEZDN1x1NTE3MydcbiAgICAgICAgICAgIDogJ1x1OTU1Q1x1NzI0N1x1NUU5M1x1NjY4Mlx1N0E3QSBcdTAwQjcgXHU4RkM3XHU2Q0UyXHU0RTA5XHU5MDA5XHU0RTAwXHU1M0VGXHU1Rjk3XHU2NUIwXHU5NTVDXHU3MjQ3XHVGRjBDXHU2MjE2XHU2MkQ2XHU2MkZEXHU1NzNBXHU0RTBBXHU5NTVDXHU3MjQ3J1xuICAgICAgICApO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnRyYXlIaW50VGV4dFxuICAgICAgICAuc2V0UG9zaXRpb24odHJheUNlbnRlclgsIGRvY2tZICsgMTIpXG4gICAgICAgIC5zZXRGb250U2l6ZSgnMTAuNXB4JylcbiAgICAgICAgLnNldFdvcmRXcmFwV2lkdGgoMClcbiAgICAgICAgLnNldFRleHQoJ1x1OTU1Q1x1NzI0N1x1NUU5M1x1RkYxQVx1NjJENlx1NjJGRFx1NjIxNlx1NzBCOVx1OTAwOVx1N0E3QVx1NTczMFx1OTBFOFx1N0Y3MicpO1xuICAgIH1cblxuICAgIGNvbnN0IHJhdGlvID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgdGhpcy5saWdodEVuZXJneSAvIE1hdGgubWF4KDEsIHRoaXMubWF4TGlnaHRFbmVyZ3kpKSk7XG4gICAgdGhpcy5lbmVyZ3lCYXJGaWxsLnNldFNpemUoTWF0aC5tYXgoMiwgTWF0aC5yb3VuZCgoYmFyVyAtIDQpICogcmF0aW8pKSwgOSk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRJbnB1dCgpOiB2b2lkIHtcbiAgICB0aGlzLmxpZ2h0aG91c2VTcHJpdGUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMubGlnaHRob3VzZURpciA9ICh0aGlzLmxpZ2h0aG91c2VEaXIgKyAxKSAlIDg7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrX3JvdGF0ZScsIDAuNTUpO1xuICAgICAgY29uc3QgbGhQb3MgPSB0aGlzLmdyaWRUb1dvcmxkKHRoaXMuaXNsYW5kLmxpZ2h0aG91c2VQb3MuY29sLCB0aGlzLmlzbGFuZC5saWdodGhvdXNlUG9zLnJvdyk7XG4gICAgICB0aGlzLmxpZ2h0UGFydGljbGVzLnNwYXduUmVmcmFjdGlvbkJ1cnN0KGxoUG9zLngsIGxoUG9zLnksIDB4ZmZlMDgyLCAxMCk7XG4gICAgICB0aGlzLnJlY29tcHV0ZUJlYW1zKCk7XG4gICAgICB0aGlzLnBvc2l0aW9uQm9hcmRFbnRpdGllcygpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG5cbiAgICAgIGlmIChwb2ludGVyLnkgPCB0aGlzLnRvcFJlc2VydmUgfHwgcG9pbnRlci55ID4gdGhpcy52aWV3SCAtIHRoaXMuYm90dG9tUmVzZXJ2ZSkgcmV0dXJuO1xuXG4gICAgICBjb25zdCBjZWxsID0gdGhpcy53b3JsZFRvR3JpZChwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgICBpZiAoIWNlbGwpIHJldHVybjtcblxuICAgICAgY29uc3QgZXhpc3RpbmcgPSB0aGlzLmxlbnNlcy5maW5kKChsKSA9PiBsLmNvbCA9PT0gY2VsbC5jb2wgJiYgbC5yb3cgPT09IGNlbGwucm93KTtcbiAgICAgIGlmIChleGlzdGluZykge1xuICAgICAgICB0aGlzLnNlbGVjdGVkTGVuc0lkID0gZXhpc3RpbmcuaWQ7XG4gICAgICAgIHRoaXMuc2VsZWN0ZWRUcmF5SW5kZXggPSBudWxsO1xuICAgICAgICB0aGlzLmRyYWdTdGF0ZSA9IHtcbiAgICAgICAgICBhY3RpdmU6IHRydWUsXG4gICAgICAgICAgbW92ZWQ6IGZhbHNlLFxuICAgICAgICAgIHNvdXJjZTogJ2dyaWQnLFxuICAgICAgICAgIGxlbnNJZDogZXhpc3RpbmcuaWQsXG4gICAgICAgICAgbGVuc1R5cGU6IGV4aXN0aW5nLnR5cGUsXG4gICAgICAgICAgb3JpZ0NvbDogZXhpc3RpbmcuY29sLFxuICAgICAgICAgIG9yaWdSb3c6IGV4aXN0aW5nLnJvdyxcbiAgICAgICAgICBzdGFydFg6IHBvaW50ZXIueCxcbiAgICAgICAgICBzdGFydFk6IHBvaW50ZXIueSxcbiAgICAgICAgfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy5zZWxlY3RlZFRyYXlJbmRleCAhPT0gbnVsbCAmJiB0aGlzLmlzQ2VsbFBsYWNlYWJsZShjZWxsLmNvbCwgY2VsbC5yb3cpKSB7XG4gICAgICAgIGNvbnN0IHR5cGUgPSB0aGlzLnRyYXlMZW5zZXMuc3BsaWNlKHRoaXMuc2VsZWN0ZWRUcmF5SW5kZXgsIDEpWzBdO1xuICAgICAgICB0aGlzLnNlbGVjdGVkVHJheUluZGV4ID0gbnVsbDtcbiAgICAgICAgY29uc3QgbmV3TGVuczogTGVuc0l0ZW0gPSB7XG4gICAgICAgICAgaWQ6IGBsZW5zXyR7dGhpcy5uZXh0TGVuc1NlcSsrfWAsXG4gICAgICAgICAgdHlwZSxcbiAgICAgICAgICBjb2w6IGNlbGwuY29sLFxuICAgICAgICAgIHJvdzogY2VsbC5yb3csXG4gICAgICAgICAgZGlyOiAwLFxuICAgICAgICB9O1xuICAgICAgICB0aGlzLmxlbnNlcy5wdXNoKG5ld0xlbnMpO1xuICAgICAgICB0aGlzLnNlbGVjdGVkTGVuc0lkID0gbmV3TGVucy5pZDtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5TGVuc1NmeCh0eXBlLCAncGxhY2UnKTtcbiAgICAgICAgY29uc3Qgd3AgPSB0aGlzLmdyaWRUb1dvcmxkKGNlbGwuY29sLCBjZWxsLnJvdyk7XG4gICAgICAgIHRoaXMubGlnaHRQYXJ0aWNsZXMuc3Bhd25SZWZyYWN0aW9uQnVyc3Qod3AueCwgd3AueSwgZ2V0TGVuc0dsb3dDb2xvcih0eXBlKSwgMTIpO1xuICAgICAgICB0aGlzLnN5bmNMZW5zU3ByaXRlcygpO1xuICAgICAgICB0aGlzLnJlYnVpbGRUcmF5U2xvdHMoKTtcbiAgICAgICAgdGhpcy5yZWNvbXB1dGVCZWFtcygpO1xuICAgICAgICB0aGlzLmRyYXdCb2FyZCgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcm1vdmUnLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICghdGhpcy5kcmFnU3RhdGUgfHwgIXRoaXMuZHJhZ1N0YXRlLmFjdGl2ZSkgcmV0dXJuO1xuICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QocG9pbnRlci54IC0gdGhpcy5kcmFnU3RhdGUuc3RhcnRYLCBwb2ludGVyLnkgLSB0aGlzLmRyYWdTdGF0ZS5zdGFydFkpO1xuICAgICAgaWYgKCF0aGlzLmRyYWdTdGF0ZS5tb3ZlZCAmJiBkaXN0ID4gMTIpIHtcbiAgICAgICAgdGhpcy5kcmFnU3RhdGUubW92ZWQgPSB0cnVlO1xuICAgICAgICBjb25zdCBmcmFtZSA9IExFTlNfTUVUQVt0aGlzLmRyYWdTdGF0ZS5sZW5zVHlwZV0uZnJhbWU7XG4gICAgICAgIHRoaXMuZHJhZ1N0YXRlLmdob3N0ID0gdGhpcy5hZGRcbiAgICAgICAgICAuc3ByaXRlKHBvaW50ZXIueCwgcG9pbnRlci55LCAnbGVuc2VzX3NoZWV0JywgZnJhbWUpXG4gICAgICAgICAgLnNldFNjYWxlKCh0aGlzLmNlbGxTaXplICogMC44NikgLyAyNTYpXG4gICAgICAgICAgLnNldEFscGhhKDAuODUpXG4gICAgICAgICAgLnNldERlcHRoKDI4KTtcbiAgICAgICAgdGhpcy5kcmF3Qm9hcmQoKTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLmRyYWdTdGF0ZS5tb3ZlZCAmJiB0aGlzLmRyYWdTdGF0ZS5naG9zdCkge1xuICAgICAgICB0aGlzLmRyYWdTdGF0ZS5naG9zdC5zZXRQb3NpdGlvbihwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVydXAnLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICghdGhpcy5kcmFnU3RhdGUgfHwgIXRoaXMuZHJhZ1N0YXRlLmFjdGl2ZSkgcmV0dXJuO1xuICAgICAgY29uc3QgZHMgPSB0aGlzLmRyYWdTdGF0ZTtcbiAgICAgIHRoaXMuZHJhZ1N0YXRlID0gbnVsbDtcblxuICAgICAgaWYgKGRzLmdob3N0KSB7XG4gICAgICAgIGRzLmdob3N0LmRlc3Ryb3koKTtcbiAgICAgIH1cblxuICAgICAgaWYgKCFkcy5tb3ZlZCkge1xuICAgICAgICBpZiAoZHMuc291cmNlID09PSAnZ3JpZCcgJiYgZHMubGVuc0lkKSB7XG4gICAgICAgICAgY29uc3QgbGVucyA9IHRoaXMubGVuc2VzLmZpbmQoKGwpID0+IGwuaWQgPT09IGRzLmxlbnNJZCk7XG4gICAgICAgICAgaWYgKGxlbnMpIHtcbiAgICAgICAgICAgIGxlbnMuZGlyID0gKGxlbnMuZGlyICsgMSkgJSA4O1xuICAgICAgICAgICAgdGhpcy5hdWRpby5wbGF5TGVuc1NmeChsZW5zLnR5cGUsICdyb3RhdGUnKTtcbiAgICAgICAgICAgIHRoaXMuc3luY0xlbnNTcHJpdGVzKCk7XG4gICAgICAgICAgICBjb25zdCBzcCA9IHRoaXMubGVuc1Nwcml0ZXMuZ2V0KGxlbnMuaWQpO1xuICAgICAgICAgICAgaWYgKHNwKSB7XG4gICAgICAgICAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgICAgICAgICAgdGFyZ2V0czogc3AsXG4gICAgICAgICAgICAgICAgc2NhbGVYOiBzcC5zY2FsZVggKiAxLjE1LFxuICAgICAgICAgICAgICAgIHNjYWxlWTogc3Auc2NhbGVZICogMS4xNSxcbiAgICAgICAgICAgICAgICBkdXJhdGlvbjogNzUsXG4gICAgICAgICAgICAgICAgeW95bzogdHJ1ZSxcbiAgICAgICAgICAgICAgfSk7XG4gICAgICAgICAgICAgIHRoaXMubGlnaHRQYXJ0aWNsZXMuc3Bhd25SZWZyYWN0aW9uQnVyc3Qoc3AueCwgc3AueSwgZ2V0TGVuc0dsb3dDb2xvcihsZW5zLnR5cGUpLCAxMCk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICB0aGlzLnJlY29tcHV0ZUJlYW1zKCk7XG4gICAgICAgICAgICB0aGlzLmRyYXdCb2FyZCgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IHRhcmdldCA9IHRoaXMud29ybGRUb0dyaWQocG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgICAgaWYgKGRzLnNvdXJjZSA9PT0gJ3RyYXknICYmIGRzLnRyYXlJZHggIT09IHVuZGVmaW5lZCkge1xuICAgICAgICBpZiAodGFyZ2V0ICYmIHRoaXMuaXNDZWxsUGxhY2VhYmxlKHRhcmdldC5jb2wsIHRhcmdldC5yb3cpKSB7XG4gICAgICAgICAgY29uc3QgdHlwZSA9IHRoaXMudHJheUxlbnNlcy5zcGxpY2UoZHMudHJheUlkeCwgMSlbMF07XG4gICAgICAgICAgdGhpcy5zZWxlY3RlZFRyYXlJbmRleCA9IG51bGw7XG4gICAgICAgICAgY29uc3QgbmV3TGVuczogTGVuc0l0ZW0gPSB7XG4gICAgICAgICAgICBpZDogYGxlbnNfJHt0aGlzLm5leHRMZW5zU2VxKyt9YCxcbiAgICAgICAgICAgIHR5cGUsXG4gICAgICAgICAgICBjb2w6IHRhcmdldC5jb2wsXG4gICAgICAgICAgICByb3c6IHRhcmdldC5yb3csXG4gICAgICAgICAgICBkaXI6IDAsXG4gICAgICAgICAgfTtcbiAgICAgICAgICB0aGlzLmxlbnNlcy5wdXNoKG5ld0xlbnMpO1xuICAgICAgICAgIHRoaXMuc2VsZWN0ZWRMZW5zSWQgPSBuZXdMZW5zLmlkO1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheUxlbnNTZngodHlwZSwgJ3BsYWNlJyk7XG4gICAgICAgICAgY29uc3Qgd3AgPSB0aGlzLmdyaWRUb1dvcmxkKHRhcmdldC5jb2wsIHRhcmdldC5yb3cpO1xuICAgICAgICAgIHRoaXMubGlnaHRQYXJ0aWNsZXMuc3Bhd25SZWZyYWN0aW9uQnVyc3Qod3AueCwgd3AueSwgZ2V0TGVuc0dsb3dDb2xvcih0eXBlKSwgMTIpO1xuICAgICAgICAgIHRoaXMuc3luY0xlbnNTcHJpdGVzKCk7XG4gICAgICAgICAgdGhpcy5yZWJ1aWxkVHJheVNsb3RzKCk7XG4gICAgICAgICAgdGhpcy5yZWNvbXB1dGVCZWFtcygpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGRzLnNvdXJjZSA9PT0gJ2dyaWQnICYmIGRzLmxlbnNJZCkge1xuICAgICAgICBjb25zdCBsZW5zID0gdGhpcy5sZW5zZXMuZmluZCgobCkgPT4gbC5pZCA9PT0gZHMubGVuc0lkKTtcbiAgICAgICAgaWYgKGxlbnMgJiYgdGFyZ2V0KSB7XG4gICAgICAgICAgY29uc3Qgb2NjdXBhbnQgPSB0aGlzLmxlbnNlcy5maW5kKChsKSA9PiBsLmNvbCA9PT0gdGFyZ2V0LmNvbCAmJiBsLnJvdyA9PT0gdGFyZ2V0LnJvdyAmJiBsLmlkICE9PSBsZW5zLmlkKTtcbiAgICAgICAgICBpZiAob2NjdXBhbnQpIHtcbiAgICAgICAgICAgIG9jY3VwYW50LmNvbCA9IGxlbnMuY29sO1xuICAgICAgICAgICAgb2NjdXBhbnQucm93ID0gbGVucy5yb3c7XG4gICAgICAgICAgICBsZW5zLmNvbCA9IHRhcmdldC5jb2w7XG4gICAgICAgICAgICBsZW5zLnJvdyA9IHRhcmdldC5yb3c7XG4gICAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlMZW5zU2Z4KGxlbnMudHlwZSwgJ3BsYWNlJyk7XG4gICAgICAgICAgICBjb25zdCB3cCA9IHRoaXMuZ3JpZFRvV29ybGQodGFyZ2V0LmNvbCwgdGFyZ2V0LnJvdyk7XG4gICAgICAgICAgICB0aGlzLmxpZ2h0UGFydGljbGVzLnNwYXduUmVmcmFjdGlvbkJ1cnN0KHdwLngsIHdwLnksIGdldExlbnNHbG93Q29sb3IobGVucy50eXBlKSwgMTApO1xuICAgICAgICAgICAgdGhpcy5zeW5jTGVuc1Nwcml0ZXMoKTtcbiAgICAgICAgICAgIHRoaXMucmVjb21wdXRlQmVhbXMoKTtcbiAgICAgICAgICB9IGVsc2UgaWYgKHRoaXMuaXNDZWxsUGxhY2VhYmxlKHRhcmdldC5jb2wsIHRhcmdldC5yb3cpKSB7XG4gICAgICAgICAgICBsZW5zLmNvbCA9IHRhcmdldC5jb2w7XG4gICAgICAgICAgICBsZW5zLnJvdyA9IHRhcmdldC5yb3c7XG4gICAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlMZW5zU2Z4KGxlbnMudHlwZSwgJ3BsYWNlJyk7XG4gICAgICAgICAgICBjb25zdCB3cCA9IHRoaXMuZ3JpZFRvV29ybGQodGFyZ2V0LmNvbCwgdGFyZ2V0LnJvdyk7XG4gICAgICAgICAgICB0aGlzLmxpZ2h0UGFydGljbGVzLnNwYXduUmVmcmFjdGlvbkJ1cnN0KHdwLngsIHdwLnksIGdldExlbnNHbG93Q29sb3IobGVucy50eXBlKSwgMTApO1xuICAgICAgICAgICAgdGhpcy5zeW5jTGVuc1Nwcml0ZXMoKTtcbiAgICAgICAgICAgIHRoaXMucmVjb21wdXRlQmVhbXMoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIHRoaXMuZHJhd0JvYXJkKCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRLZXlib2FyZCgpOiB2b2lkIHtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1SJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIHRoaXMucm90YXRlU2VsZWN0ZWRPckZpcnN0TGVucygpO1xuICAgIH0pO1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLVNQQUNFJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIHRoaXMucm90YXRlU2VsZWN0ZWRPckZpcnN0TGVucygpO1xuICAgIH0pO1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLU9ORScsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmFjdGl2YXRlU2tpbGwoJ292ZXJkcml2ZScpO1xuICAgIH0pO1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLVRXTycsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmFjdGl2YXRlU2tpbGwoJ3B1bHNlJyk7XG4gICAgfSk7XG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tVEhSRUUnLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hY3RpdmF0ZVNraWxsKCdzaGllbGQnKTtcbiAgICB9KTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1NJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMuaHVkTXV0ZUJ0bi5zZXRUZXh0KG11dGVkID8gJ1x1RDgzRFx1REQwNyBcdTk3NTlcdTk3RjMnIDogJ1x1RDgzRFx1REQwQSBcdTk3RjNcdTY1NDgnKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcm90YXRlU2VsZWN0ZWRPckZpcnN0TGVucygpOiB2b2lkIHtcbiAgICBjb25zdCBsZW5zID0gdGhpcy5sZW5zZXMuZmluZCgobCkgPT4gbC5pZCA9PT0gdGhpcy5zZWxlY3RlZExlbnNJZCkgPz8gdGhpcy5sZW5zZXNbMF07XG4gICAgaWYgKGxlbnMpIHtcbiAgICAgIGxlbnMuZGlyID0gKGxlbnMuZGlyICsgMSkgJSA4O1xuICAgICAgdGhpcy5hdWRpby5wbGF5TGVuc1NmeChsZW5zLnR5cGUsICdyb3RhdGUnKTtcbiAgICAgIHRoaXMuc3luY0xlbnNTcHJpdGVzKCk7XG4gICAgICBjb25zdCB3cCA9IHRoaXMuZ3JpZFRvV29ybGQobGVucy5jb2wsIGxlbnMucm93KTtcbiAgICAgIHRoaXMubGlnaHRQYXJ0aWNsZXMuc3Bhd25SZWZyYWN0aW9uQnVyc3Qod3AueCwgd3AueSwgZ2V0TGVuc0dsb3dDb2xvcihsZW5zLnR5cGUpLCAxMCk7XG4gICAgICB0aGlzLnJlY29tcHV0ZUJlYW1zKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBpc0NlbGxQbGFjZWFibGUoY29sOiBudW1iZXIsIHJvdzogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgaWYgKGNvbCA8IDAgfHwgY29sID49IEdSSURfU0laRSB8fCByb3cgPCAwIHx8IHJvdyA+PSBHUklEX1NJWkUpIHJldHVybiBmYWxzZTtcbiAgICBpZiAoY29sID09PSB0aGlzLmlzbGFuZC5saWdodGhvdXNlUG9zLmNvbCAmJiByb3cgPT09IHRoaXMuaXNsYW5kLmxpZ2h0aG91c2VQb3Mucm93KSByZXR1cm4gZmFsc2U7XG4gICAgaWYgKHRoaXMucGF0aFNldC5oYXModGlsZUtleShjb2wsIHJvdykpKSByZXR1cm4gZmFsc2U7XG4gICAgaWYgKHRoaXMuY3J5c3RhbHMuc29tZSgoYykgPT4gYy5jb2wgPT09IGNvbCAmJiBjLnJvdyA9PT0gcm93KSkgcmV0dXJuIGZhbHNlO1xuICAgIGlmICh0aGlzLmxlbnNlcy5zb21lKChsKSA9PiBsLmNvbCA9PT0gY29sICYmIGwucm93ID09PSByb3cpKSByZXR1cm4gZmFsc2U7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwcml2YXRlIGdyaWRUb1dvcmxkKGNvbDogbnVtYmVyLCByb3c6IG51bWJlcik6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHg6IHRoaXMuYm9hcmRYICsgKGNvbCArIDAuNSkgKiB0aGlzLmNlbGxTaXplLFxuICAgICAgeTogdGhpcy5ib2FyZFkgKyAocm93ICsgMC41KSAqIHRoaXMuY2VsbFNpemUsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgd29ybGRUb0dyaWQoeDogbnVtYmVyLCB5OiBudW1iZXIpOiBHcmlkQ29vcmQgfCBudWxsIHtcbiAgICBjb25zdCBjb2wgPSBNYXRoLmZsb29yKCh4IC0gdGhpcy5ib2FyZFgpIC8gdGhpcy5jZWxsU2l6ZSk7XG4gICAgY29uc3Qgcm93ID0gTWF0aC5mbG9vcigoeSAtIHRoaXMuYm9hcmRZKSAvIHRoaXMuY2VsbFNpemUpO1xuICAgIGlmIChjb2wgPCAwIHx8IGNvbCA+PSBHUklEX1NJWkUgfHwgcm93IDwgMCB8fCByb3cgPj0gR1JJRF9TSVpFKSByZXR1cm4gbnVsbDtcbiAgICByZXR1cm4geyBjb2wsIHJvdyB9O1xuICB9XG5cbiAgcHJpdmF0ZSBjb21wdXRlTGF5b3V0KCk6IHZvaWQge1xuICAgIHRoaXMudmlld1cgPSB3aW5kb3cuaW5uZXJXaWR0aCB8fCAxMjgwO1xuICAgIHRoaXMudmlld0ggPSB3aW5kb3cuaW5uZXJIZWlnaHQgfHwgNzIwO1xuXG4gICAgY29uc3QgY29tcGFjdCA9IHRoaXMudmlld1cgPCA4ODAgfHwgdGhpcy52aWV3SCA8IDUyMDtcbiAgICB0aGlzLmxpZ2h0UGFydGljbGVzLnNldENvbXBhY3RNb2RlKGNvbXBhY3QpO1xuICAgIHRoaXMudG9wUmVzZXJ2ZSA9IGNvbXBhY3QgPyA2NCA6IDYyO1xuICAgIHRoaXMuYm90dG9tUmVzZXJ2ZSA9IGNvbXBhY3QgPyA5MiA6IDk4O1xuICAgIGNvbnN0IGJvc3NIZWFkZXJSZXNlcnZlID0gdGhpcy5ib3NzID8gMzggOiAwO1xuXG4gICAgY29uc3Qgc2lkZVBhZCA9IDE4O1xuICAgIGNvbnN0IGF2YWlsVyA9IE1hdGgubWF4KDI0MCwgdGhpcy52aWV3VyAtIHNpZGVQYWQgKiAyKTtcbiAgICBjb25zdCBhdmFpbEggPSBNYXRoLm1heCgyMjAsIHRoaXMudmlld0ggLSB0aGlzLnRvcFJlc2VydmUgLSBib3NzSGVhZGVyUmVzZXJ2ZSAtIHRoaXMuYm90dG9tUmVzZXJ2ZSk7XG4gICAgdGhpcy5ib2FyZFNpemUgPSBNYXRoLmZsb29yKE1hdGgubWluKGF2YWlsVywgYXZhaWxILCA2MDApKTtcbiAgICB0aGlzLmNlbGxTaXplID0gdGhpcy5ib2FyZFNpemUgLyBHUklEX1NJWkU7XG4gICAgdGhpcy5ib2FyZFggPSBNYXRoLmZsb29yKCh0aGlzLnZpZXdXIC0gdGhpcy5ib2FyZFNpemUpICogMC41KTtcbiAgICB0aGlzLmJvYXJkWSA9IE1hdGguZmxvb3IodGhpcy50b3BSZXNlcnZlICsgYm9zc0hlYWRlclJlc2VydmUgKyAoYXZhaWxIIC0gdGhpcy5ib2FyZFNpemUpICogMC41KTtcblxuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heCh0aGlzLnZpZXdXIC8gMjA0OCwgdGhpcy52aWV3SCAvIDEwMjQpICogMS4wNTtcbiAgICB0aGlzLmJnSW1hZ2Uuc2V0UG9zaXRpb24odGhpcy52aWV3VyAqIDAuNSwgdGhpcy52aWV3SCAqIDAuNSkuc2V0U2NhbGUoYmdTY2FsZSk7XG5cbiAgICAvLyBUb3AgSFVEXG4gICAgdGhpcy5odWRUb3BCZy5jbGVhcigpO1xuICAgIHRoaXMuaHVkVG9wQmcuZmlsbFN0eWxlKDB4MDkxMzI2LCAwLjg4KTtcbiAgICB0aGlzLmh1ZFRvcEJnLmZpbGxSb3VuZGVkUmVjdCgxMCwgNiwgdGhpcy52aWV3VyAtIDIwLCB0aGlzLnRvcFJlc2VydmUgLSAxMCwgMTIpO1xuICAgIHRoaXMuaHVkVG9wQmcubGluZVN0eWxlKDEuNSwgdGhpcy5pc2xhbmQucGFsZXR0ZS5mcmFtZUFjY2VudCwgMC40OCk7XG4gICAgdGhpcy5odWRUb3BCZy5zdHJva2VSb3VuZGVkUmVjdCgxMCwgNiwgdGhpcy52aWV3VyAtIDIwLCB0aGlzLnRvcFJlc2VydmUgLSAxMCwgMTIpO1xuXG4gICAgY29uc3Qgcm93MVkgPSBjb21wYWN0ID8gMTAgOiAxMjtcbiAgICB0aGlzLmh1ZFdhdmVUZXh0LnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTNweCcgOiAnMTZweCcpLnNldFBvc2l0aW9uKDIwLCByb3cxWSk7XG4gICAgdGhpcy5odWRMaXZlc1RleHQuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxM3B4JyA6ICcxNXB4Jykuc2V0UG9zaXRpb24oY29tcGFjdCA/IDE0MiA6IDE3OCwgcm93MVkgKyAxKTtcbiAgICB0aGlzLmh1ZFNjb3JlVGV4dC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzEyLjVweCcgOiAnMTQuNXB4Jykuc2V0UG9zaXRpb24oY29tcGFjdCA/IDIzNiA6IDI4NCwgcm93MVkgKyAyKTtcbiAgICB0aGlzLmh1ZEVuZXJneVRleHQuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMi41cHgnIDogJzE0cHgnKS5zZXRQb3NpdGlvbihjb21wYWN0ID8gMzE2IDogMzc4LCByb3cxWSArIDIpO1xuXG4gICAgdGhpcy5odWRNdXRlQnRuLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTJweCcgOiAnMTNweCcpLnNldFBvc2l0aW9uKHRoaXMudmlld1cgLSAxOCwgY29tcGFjdCA/IDIxIDogMjgpO1xuICAgIHRoaXMuaHVkTWFwQnRuLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTJweCcgOiAnMTNweCcpLnNldFBvc2l0aW9uKHRoaXMudmlld1cgLSAoY29tcGFjdCA/IDkyIDogMTA0KSwgY29tcGFjdCA/IDIxIDogMjgpO1xuXG4gICAgaWYgKHRoaXMudmlld1cgPj0gOTYwKSB7XG4gICAgICB0aGlzLmh1ZE9iamVjdGl2ZVRleHQuc2V0Rm9udFNpemUoJzEzLjVweCcpLnNldFBvc2l0aW9uKHRoaXMudmlld1cgKiAwLjU3LCAzOCk7XG4gICAgICB0aGlzLmh1ZFRpZGVUZXh0LnNldEZvbnRTaXplKCcxM3B4Jykuc2V0UG9zaXRpb24odGhpcy52aWV3VyAqIDAuNTcsIDE3KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5odWRPYmplY3RpdmVUZXh0LnNldEZvbnRTaXplKCcxMS41cHgnKS5zZXRQb3NpdGlvbih0aGlzLnZpZXdXICogMC40NiwgNDQpO1xuICAgICAgdGhpcy5odWRUaWRlVGV4dC5zZXRGb250U2l6ZSgnMTEuNXB4Jykuc2V0UG9zaXRpb24odGhpcy52aWV3VyAtIDIyMCwgMjEpO1xuICAgIH1cblxuICAgIGNvbnN0IGJvc3NCYXJZID0gdGhpcy50b3BSZXNlcnZlICsgMjA7XG4gICAgdGhpcy5odWRCb3NzQmFyQmcuc2V0UG9zaXRpb24odGhpcy52aWV3VyAqIDAuNSwgYm9zc0JhclkpO1xuICAgIHRoaXMuaHVkQm9zc0JhckZpbGwuc2V0UG9zaXRpb24odGhpcy52aWV3VyAqIDAuNSAtIDEzOCwgYm9zc0JhclkpO1xuICAgIHRoaXMuaHVkQm9zc0xhYmVsLnNldFBvc2l0aW9uKHRoaXMudmlld1cgKiAwLjUsIGJvc3NCYXJZIC0gOCk7XG5cbiAgICB0aGlzLmRyYXdCb2FyZCgpO1xuICAgIHRoaXMucG9zaXRpb25Cb2FyZEVudGl0aWVzKCk7XG4gICAgdGhpcy5zeW5jTGVuc1Nwcml0ZXMoKTtcbiAgICB0aGlzLmxheW91dEJvdHRvbURvY2soKTtcbiAgICB0aGlzLnN5bmNUaXRsZVN0YXJ0Wm9uZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Qm9hcmQoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuYm9hcmRHcmFwaGljcztcbiAgICBjb25zdCBwYWwgPSB0aGlzLmlzbGFuZC5wYWxldHRlO1xuICAgIGcuY2xlYXIoKTtcblxuICAgIC8vIDEuIE11bHRpLWxheWVyZWQgMkQgcGFwZXItY3V0IGRpb3JhbWEgb3V0ZXIgc2hhZG93Ym94IGZyYW1lXG4gICAgZy5maWxsU3R5bGUoMHgwMzA3MTIsIDAuMjgpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KHRoaXMuYm9hcmRYIC0gMTAsIHRoaXMuYm9hcmRZIC0gNiwgdGhpcy5ib2FyZFNpemUgKyAyOCwgdGhpcy5ib2FyZFNpemUgKyAyOCwgMjApO1xuICAgIGcuZmlsbFN0eWxlKDB4MDQwOTE2LCAwLjQyKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdCh0aGlzLmJvYXJkWCAtIDgsIHRoaXMuYm9hcmRZIC0gNiwgdGhpcy5ib2FyZFNpemUgKyAyMiwgdGhpcy5ib2FyZFNpemUgKyAyMiwgMTgpO1xuICAgIGcuZmlsbFN0eWxlKDB4MDYwZDFjLCAwLjYyKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdCh0aGlzLmJvYXJkWCAtIDksIHRoaXMuYm9hcmRZIC0gOCwgdGhpcy5ib2FyZFNpemUgKyAxOCwgdGhpcy5ib2FyZFNpemUgKyAxOCwgMTYpO1xuXG4gICAgZy5maWxsU3R5bGUocGFsLmZyYW1lTWF0LCAwLjg4KTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdCh0aGlzLmJvYXJkWCAtIDYsIHRoaXMuYm9hcmRZIC0gNiwgdGhpcy5ib2FyZFNpemUgKyAxMiwgdGhpcy5ib2FyZFNpemUgKyAxMiwgMTUpO1xuICAgIGcubGluZVN0eWxlKDEuNiwgcGFsLnRpbGVIaWdobGlnaHQsIDAuMzQpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5tb3ZlVG8odGhpcy5ib2FyZFggLSA1LCB0aGlzLmJvYXJkWSArIHRoaXMuYm9hcmRTaXplIC0gOCk7XG4gICAgZy5saW5lVG8odGhpcy5ib2FyZFggLSA1LCB0aGlzLmJvYXJkWSArIDYpO1xuICAgIGcubGluZVRvKHRoaXMuYm9hcmRYICsgNiwgdGhpcy5ib2FyZFkgLSA1KTtcbiAgICBnLmxpbmVUbyh0aGlzLmJvYXJkWCArIHRoaXMuYm9hcmRTaXplIC0gOCwgdGhpcy5ib2FyZFkgLSA1KTtcbiAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgIGcuZmlsbFN0eWxlKHBhbC5yZWNlc3NGaWxsLCAwLjYyKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdCh0aGlzLmJvYXJkWCAtIDIsIHRoaXMuYm9hcmRZIC0gMiwgdGhpcy5ib2FyZFNpemUgKyA0LCB0aGlzLmJvYXJkU2l6ZSArIDQsIDEyKTtcbiAgICBnLmxpbmVTdHlsZSgyLjIsIHBhbC5mcmFtZUFjY2VudCwgMC41Nik7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdCh0aGlzLmJvYXJkWCAtIDUsIHRoaXMuYm9hcmRZIC0gNSwgdGhpcy5ib2FyZFNpemUgKyAxMCwgdGhpcy5ib2FyZFNpemUgKyAxMCwgMTQpO1xuXG4gICAgY29uc3QgcGFkID0gMy41O1xuICAgIGNvbnN0IGRyYWdnaW5nID0gQm9vbGVhbih0aGlzLmRyYWdTdGF0ZT8ubW92ZWQpO1xuICAgIGNvbnN0IGxoUG9zID0gdGhpcy5pc2xhbmQubGlnaHRob3VzZVBvcztcblxuICAgIGZvciAobGV0IHIgPSAwOyByIDwgR1JJRF9TSVpFOyByKyspIHtcbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgR1JJRF9TSVpFOyBjKyspIHtcbiAgICAgICAgY29uc3QgeCA9IHRoaXMuYm9hcmRYICsgYyAqIHRoaXMuY2VsbFNpemUgKyBwYWQ7XG4gICAgICAgIGNvbnN0IHkgPSB0aGlzLmJvYXJkWSArIHIgKiB0aGlzLmNlbGxTaXplICsgcGFkO1xuICAgICAgICBjb25zdCB3ID0gdGhpcy5jZWxsU2l6ZSAtIHBhZCAqIDI7XG4gICAgICAgIGNvbnN0IGtleSA9IHRpbGVLZXkoYywgcik7XG4gICAgICAgIGNvbnN0IGlzUGF0aCA9IHRoaXMucGF0aFNldC5oYXMoa2V5KTtcbiAgICAgICAgY29uc3QgaXNMaWdodGhvdXNlID0gYyA9PT0gbGhQb3MuY29sICYmIHIgPT09IGxoUG9zLnJvdztcblxuICAgICAgICBpZiAoaXNMaWdodGhvdXNlKSB7XG4gICAgICAgICAgZy5maWxsU3R5bGUoMHgwMzA3MTIsIDAuMzgpO1xuICAgICAgICAgIGcuZmlsbFJvdW5kZWRSZWN0KHggKyAzLCB5ICsgNC41LCB3LCB3LCAxMSk7XG4gICAgICAgICAgZy5maWxsU3R5bGUoMHg3YzUzMTgsIDAuNzgpO1xuICAgICAgICAgIGcuZmlsbFJvdW5kZWRSZWN0KHggKyAxLCB5ICsgMiwgdywgdywgMTApO1xuICAgICAgICAgIGcuZmlsbFN0eWxlKHBhbC5saEZhY2UsIDAuOTYpO1xuICAgICAgICAgIGcuZmlsbFJvdW5kZWRSZWN0KHgsIHksIHcsIHcsIDEwKTtcbiAgICAgICAgICBnLmxpbmVTdHlsZSgxLjQsIDB4ZmZmM2NjLCAwLjQyKTtcbiAgICAgICAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KHggKyAzLCB5ICsgMywgdyAtIDYsIHcgLSA2LCA4KTtcbiAgICAgICAgICBnLmxpbmVTdHlsZSgyLjIsIHBhbC5saFJpbSwgMC45Mik7XG4gICAgICAgICAgZy5zdHJva2VSb3VuZGVkUmVjdCh4LCB5LCB3LCB3LCAxMCk7XG4gICAgICAgIH0gZWxzZSBpZiAoaXNQYXRoKSB7XG4gICAgICAgICAgZy5maWxsU3R5bGUocGFsLnBhdGhCYXNlLCAwLjg4KTtcbiAgICAgICAgICBnLmZpbGxSb3VuZGVkUmVjdCh4LCB5LCB3LCB3LCA4KTtcbiAgICAgICAgICBnLmZpbGxTdHlsZSgweDE0MGYyMiwgMC40NCk7XG4gICAgICAgICAgZy5maWxsUm91bmRlZFJlY3QoeCArIDEsIHkgKyAxLCB3IC0gMiwgdyAtIDIsIDcpO1xuICAgICAgICAgIGcuZmlsbFN0eWxlKHBhbC5wYXRoRmFjZSwgMC44OCk7XG4gICAgICAgICAgZy5maWxsUm91bmRlZFJlY3QoeCArIDIuMiwgeSArIDIuNCwgdyAtIDMuMiwgdyAtIDMuNCwgNyk7XG4gICAgICAgICAgZy5saW5lU3R5bGUoMS4yLCAweGQ4YzM5YSwgMC4zMik7XG4gICAgICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgICAgICBnLm1vdmVUbyh4ICsgNywgeSArIHcgLSAxKTtcbiAgICAgICAgICBnLmxpbmVUbyh4ICsgdyAtIDUsIHkgKyB3IC0gMSk7XG4gICAgICAgICAgZy5saW5lVG8oeCArIHcgLSAxLCB5ICsgdyAtIDUpO1xuICAgICAgICAgIGcubGluZVRvKHggKyB3IC0gMSwgeSArIDcpO1xuICAgICAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgICAgICAgIGcubGluZVN0eWxlKDEuMiwgcGFsLnBhdGhCb3JkZXIsIDAuNTIpO1xuICAgICAgICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoeCArIDAuNSwgeSArIDAuNSwgdyAtIDEsIHcgLSAxLCA4KTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBnLmZpbGxTdHlsZSgweDAzMDcxMiwgMC4yOCk7XG4gICAgICAgICAgZy5maWxsUm91bmRlZFJlY3QoeCArIDMuMiwgeSArIDQuOCwgdywgdywgMTApO1xuICAgICAgICAgIGcuZmlsbFN0eWxlKDB4MDUwYjE4LCAwLjM0KTtcbiAgICAgICAgICBnLmZpbGxSb3VuZGVkUmVjdCh4ICsgMS42LCB5ICsgMi42LCB3LCB3LCA5KTtcbiAgICAgICAgICBnLmZpbGxTdHlsZShwYWwudGlsZVNoYWRvdywgMC45Mik7XG4gICAgICAgICAgZy5maWxsUm91bmRlZFJlY3QoeCArIDAuOCwgeSArIDEuOCwgdywgdywgOSk7XG4gICAgICAgICAgZy5maWxsU3R5bGUocGFsLnRpbGVGYWNlLCAwLjg4KTtcbiAgICAgICAgICBnLmZpbGxSb3VuZGVkUmVjdCh4LCB5LCB3LCB3LCA5KTtcbiAgICAgICAgICBnLmxpbmVTdHlsZSgxLCBwYWwudGlsZUhpZ2hsaWdodCwgMC4xNik7XG4gICAgICAgICAgZy5zdHJva2VSb3VuZGVkUmVjdCh4ICsgMy4yLCB5ICsgMy4yLCB3IC0gNi40LCB3IC0gNi40LCA3KTtcbiAgICAgICAgICBnLmxpbmVTdHlsZSgxLjQsIHBhbC50aWxlSGlnaGxpZ2h0LCAwLjMyKTtcbiAgICAgICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgICAgIGcubW92ZVRvKHggKyAyLCB5ICsgdyAtIDgpO1xuICAgICAgICAgIGcubGluZVRvKHggKyAyLCB5ICsgNyk7XG4gICAgICAgICAgZy5saW5lVG8oeCArIDcsIHkgKyAyKTtcbiAgICAgICAgICBnLmxpbmVUbyh4ICsgdyAtIDgsIHkgKyAyKTtcbiAgICAgICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICAgICAgICBnLmxpbmVTdHlsZSgxLjIsIDB4MGExMzI0LCAwLjQ1KTtcbiAgICAgICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgICAgIGcubW92ZVRvKHggKyA4LCB5ICsgdyAtIDEpO1xuICAgICAgICAgIGcubGluZVRvKHggKyB3IC0gNiwgeSArIHcgLSAxKTtcbiAgICAgICAgICBnLmxpbmVUbyh4ICsgdyAtIDEsIHkgKyB3IC0gNik7XG4gICAgICAgICAgZy5saW5lVG8oeCArIHcgLSAxLCB5ICsgOCk7XG4gICAgICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgICAgICAgZy5saW5lU3R5bGUoMS4xLCBwYWwudGlsZUJvcmRlciwgMC40NCk7XG4gICAgICAgICAgZy5zdHJva2VSb3VuZGVkUmVjdCh4LCB5LCB3LCB3LCA5KTtcblxuICAgICAgICAgIGlmICgoZHJhZ2dpbmcgfHwgdGhpcy5zZWxlY3RlZFRyYXlJbmRleCAhPT0gbnVsbCkgJiYgdGhpcy5pc0NlbGxQbGFjZWFibGUoYywgcikpIHtcbiAgICAgICAgICAgIGcuZmlsbFN0eWxlKDB4ZmZlNDg0LCAwLjA5KTtcbiAgICAgICAgICAgIGcuZmlsbFJvdW5kZWRSZWN0KHggKyAyLCB5ICsgMiwgdyAtIDQsIHcgLSA0LCA4KTtcbiAgICAgICAgICAgIGcubGluZVN0eWxlKDIsIDB4ZmZlNDg0LCAwLjkyKTtcbiAgICAgICAgICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoeCArIDIsIHkgKyAyLCB3IC0gNCwgdyAtIDQsIDgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IHBhdGggPSB0aGlzLmlzbGFuZC5lbmVteVBhdGg7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBwYXRoLmxlbmd0aCAtIDE7IGkrKykge1xuICAgICAgY29uc3QgYSA9IHRoaXMuZ3JpZFRvV29ybGQocGF0aFtpXS5jb2wsIHBhdGhbaV0ucm93KTtcbiAgICAgIGNvbnN0IGIgPSB0aGlzLmdyaWRUb1dvcmxkKHBhdGhbaSArIDFdLmNvbCwgcGF0aFtpICsgMV0ucm93KTtcbiAgICAgIGNvbnN0IG14ID0gKGEueCArIGIueCkgKiAwLjU7XG4gICAgICBjb25zdCBteSA9IChhLnkgKyBiLnkpICogMC41O1xuICAgICAgY29uc3QgYW5nID0gTWF0aC5hdGFuMihiLnkgLSBhLnksIGIueCAtIGEueCk7XG4gICAgICBjb25zdCBzID0gTWF0aC5tYXgoNSwgdGhpcy5jZWxsU2l6ZSAqIDAuMTEpO1xuXG4gICAgICBnLmxpbmVTdHlsZSgyLjYsIDB4MTIwZDFmLCAwLjU1KTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbyhteCAtIE1hdGguY29zKGFuZyAtIDAuNjUpICogcyArIDEsIG15IC0gTWF0aC5zaW4oYW5nIC0gMC42NSkgKiBzICsgMS41KTtcbiAgICAgIGcubGluZVRvKG14ICsgTWF0aC5jb3MoYW5nKSAqIChzICogMC41KSArIDEsIG15ICsgTWF0aC5zaW4oYW5nKSAqIChzICogMC41KSArIDEuNSk7XG4gICAgICBnLmxpbmVUbyhteCAtIE1hdGguY29zKGFuZyArIDAuNjUpICogcyArIDEsIG15IC0gTWF0aC5zaW4oYW5nICsgMC42NSkgKiBzICsgMS41KTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgICBnLmxpbmVTdHlsZSgyLjIsIHBhbC5jaGV2cm9uQ29sb3IsIDAuNTgpO1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcubW92ZVRvKG14IC0gTWF0aC5jb3MoYW5nIC0gMC42NSkgKiBzLCBteSAtIE1hdGguc2luKGFuZyAtIDAuNjUpICogcyk7XG4gICAgICBnLmxpbmVUbyhteCArIE1hdGguY29zKGFuZykgKiAocyAqIDAuNSksIG15ICsgTWF0aC5zaW4oYW5nKSAqIChzICogMC41KSk7XG4gICAgICBnLmxpbmVUbyhteCAtIE1hdGguY29zKGFuZyArIDAuNjUpICogcywgbXkgLSBNYXRoLnNpbihhbmcgKyAwLjY1KSAqIHMpO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwb3NpdGlvbkJvYXJkRW50aXRpZXMoKTogdm9pZCB7XG4gICAgY29uc3QgbGhHcmlkID0gdGhpcy5pc2xhbmQubGlnaHRob3VzZVBvcztcbiAgICBjb25zdCBsaFBvcyA9IHRoaXMuZ3JpZFRvV29ybGQobGhHcmlkLmNvbCwgbGhHcmlkLnJvdyk7XG4gICAgY29uc3QgbGhTY2FsZSA9ICh0aGlzLmNlbGxTaXplICogMC45NCkgLyAyNTY7XG4gICAgdGhpcy5saWdodGhvdXNlU3ByaXRlLnNldFBvc2l0aW9uKGxoUG9zLngsIGxoUG9zLnkpLnNldFNjYWxlKGxoU2NhbGUpO1xuXG4gICAgY29uc3QgbGhWZWMgPSBESVJfVkVDVE9SU1t0aGlzLmxpZ2h0aG91c2VEaXJdO1xuICAgIHRoaXMubGlnaHRob3VzZUFycm93XG4gICAgICAuc2V0UG9zaXRpb24obGhQb3MueCArIE1hdGguY29zKGxoVmVjLmFuZ2xlUmFkKSAqIHRoaXMuY2VsbFNpemUgKiAwLjM2LCBsaFBvcy55ICsgTWF0aC5zaW4obGhWZWMuYW5nbGVSYWQpICogdGhpcy5jZWxsU2l6ZSAqIDAuMzYpXG4gICAgICAuc2V0Um90YXRpb24obGhWZWMuYW5nbGVSYWQpO1xuXG4gICAgLy8gUG9zaXRpb24gQXlkYW4gZXhwbG9yZXIgYmVzaWRlIGxpZ2h0aG91c2UgKGFib3ZlIHVubGVzcyBsaWdodGhvdXNlIGlzIHJvdyAwKVxuICAgIGNvbnN0IGF5ZGFuT2Zmc2V0WSA9IGxoR3JpZC5yb3cgPT09IDAgPyB0aGlzLmNlbGxTaXplICogMC45MiA6IC10aGlzLmNlbGxTaXplICogMS4wMjtcbiAgICB0aGlzLmF5ZGFuU3ByaXRlXG4gICAgICAuc2V0UG9zaXRpb24obGhQb3MueCAtIHRoaXMuY2VsbFNpemUgKiAwLjA0LCBsaFBvcy55ICsgYXlkYW5PZmZzZXRZKVxuICAgICAgLnNldFNjYWxlKCh0aGlzLmNlbGxTaXplICogMC44NCkgLyAyNTYpO1xuXG4gICAgZm9yIChjb25zdCBjIG9mIHRoaXMuY3J5c3RhbHMpIHtcbiAgICAgIGNvbnN0IHBvcyA9IHRoaXMuZ3JpZFRvV29ybGQoYy5jb2wsIGMucm93KTtcbiAgICAgIGMuc3ByaXRlLnNldFBvc2l0aW9uKHBvcy54LCBwb3MueSkuc2V0U2NhbGUoKHRoaXMuY2VsbFNpemUgKiAwLjgpIC8gMjU2KTtcbiAgICAgIGMucmluZy5zZXRQb3NpdGlvbihwb3MueCwgcG9zLnkpLnNldFJhZGl1cyh0aGlzLmNlbGxTaXplICogMC40Mik7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMud2FybXVwSGludFJpbmcgJiYgdGhpcy53YXJtdXBIaW50VGV4dCAmJiB0aGlzLmxlbnNlc1swXSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMuZ3JpZFRvV29ybGQodGhpcy5sZW5zZXNbMF0uY29sLCB0aGlzLmxlbnNlc1swXS5yb3cpO1xuICAgICAgdGhpcy53YXJtdXBIaW50UmluZy5zZXRQb3NpdGlvbihwLngsIHAueSkuc2V0UmFkaXVzKHRoaXMuY2VsbFNpemUgKiAwLjQ2KTtcbiAgICAgIHRoaXMud2FybXVwSGludFRleHQuc2V0UG9zaXRpb24ocC54LCBwLnkgLSB0aGlzLmNlbGxTaXplICogMC41Mik7XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBlIG9mIHRoaXMuZW5lbWllcykge1xuICAgICAgdGhpcy51cGRhdGVFbmVteVZpc3VhbFRyYW5zZm9ybShlKTtcbiAgICB9XG4gICAgdGhpcy51cGRhdGVCb3NzVmlzdWFsVHJhbnNmb3JtKCk7XG4gIH1cblxuICBwcml2YXRlIHJlY29tcHV0ZUJlYW1zKCk6IHZvaWQge1xuICAgIGNvbnN0IGNvbWJpbmVkU2hhZG93ID0gbmV3IFNldDxzdHJpbmc+KHRoaXMuc2hhZG93VGlsZXMpO1xuICAgIGZvciAoY29uc3QgayBvZiB0aGlzLnNhZmVab25lVGlsZXMpIGNvbWJpbmVkU2hhZG93LmFkZChrKTtcblxuICAgIHRoaXMuY3VycmVudEJlYW1zID0gdHJhY2VMaWdodEJlYW1zKHtcbiAgICAgIGxpZ2h0aG91c2VQb3M6IHRoaXMuaXNsYW5kLmxpZ2h0aG91c2VQb3MsXG4gICAgICBsaWdodGhvdXNlRGlyOiB0aGlzLmxpZ2h0aG91c2VEaXIsXG4gICAgICBsZW5zZXM6IHRoaXMubGVuc2VzLFxuICAgICAgc2hhZG93VGlsZXM6IGNvbWJpbmVkU2hhZG93LFxuICAgICAgbWF4RW5lcmd5OiB0aGlzLnVwZ3JhZGVzLm1heEVuZXJneSxcbiAgICAgIGJhc2VEYW1hZ2VNdWx0aXBsaWVyOiAxLjAsXG4gICAgICBzcGxpdHRlclJldGVudGlvbjogdGhpcy51cGdyYWRlcy5zcGxpdHRlclJldGVudGlvbixcbiAgICAgIHNwbGl0dGVyRXh0cmFCcmFuY2hlczogdGhpcy51cGdyYWRlcy5zcGxpdHRlckV4dHJhQnJhbmNoZXMsXG4gICAgICBhbXBsaWZpZXJCb29zdDogdGhpcy51cGdyYWRlcy5hbXBsaWZpZXJCb29zdCxcbiAgICAgIHBpZXJjZVNoYWRvd1RpbGVzOiB0aGlzLnVwZ3JhZGVzLnBpZXJjZVNoYWRvd1RpbGVzIHx8IHRoaXMuc2tpbGxTdGF0ZXMub3ZlcmRyaXZlLmFjdGl2ZVJlbWFpbmluZyA+IDAsXG4gICAgfSk7XG5cbiAgICB0aGlzLmxpdExlbnNJZHMuY2xlYXIoKTtcbiAgICBjb25zdCBsZW5zQnlUaWxlID0gbmV3IE1hcDxzdHJpbmcsIExlbnNJdGVtPigpO1xuICAgIGZvciAoY29uc3QgbGVucyBvZiB0aGlzLmxlbnNlcykge1xuICAgICAgbGVuc0J5VGlsZS5zZXQodGlsZUtleShsZW5zLmNvbCwgbGVucy5yb3cpLCBsZW5zKTtcbiAgICB9XG4gICAgZm9yIChjb25zdCBzZWcgb2YgdGhpcy5jdXJyZW50QmVhbXMpIHtcbiAgICAgIGNvbnN0IGVuZExlbnMgPSBsZW5zQnlUaWxlLmdldCh0aWxlS2V5KHNlZy50b0NvbCwgc2VnLnRvUm93KSk7XG4gICAgICBpZiAoZW5kTGVucykgdGhpcy5saXRMZW5zSWRzLmFkZChlbmRMZW5zLmlkKTtcbiAgICAgIGNvbnN0IHN0YXJ0TGVucyA9IGxlbnNCeVRpbGUuZ2V0KHRpbGVLZXkoc2VnLmZyb21Db2wsIHNlZy5mcm9tUm93KSk7XG4gICAgICBpZiAoc3RhcnRMZW5zKSB0aGlzLmxpdExlbnNJZHMuYWRkKHN0YXJ0TGVucy5pZCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YU1zOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDUsIGRlbHRhTXMgLyAxMDAwKTtcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5lbGFwc2VkVGltZSArPSBkdDtcblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyB8fCB0aGlzLnNjcmVlbiA9PT0gJ2lzbGFuZF9zZWxlY3QnKSB7XG4gICAgICB0aGlzLnJlbmRlckJlYW1zQW5kVmZ4KGR0KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWQpIHtcbiAgICAgIHRoaXMucmVuZGVyQmVhbXNBbmRWZngoZHQpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLmhpdHN0b3BSZW1haW5pbmcgPiAwKSB7XG4gICAgICB0aGlzLmhpdHN0b3BSZW1haW5pbmcgPSBNYXRoLm1heCgwLCB0aGlzLmhpdHN0b3BSZW1haW5pbmcgLSBkdCk7XG4gICAgICB0aGlzLnJlbmRlckJlYW1zQW5kVmZ4KGR0KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBjZmcgPSB0aGlzLmlzbGFuZC53YXZlc1t0aGlzLndhdmVJbmRleF07XG4gICAgdGhpcy53YXZlVGltZXIgKz0gZHQ7XG5cbiAgICAvLyBVcGRhdGUgQXlkYW4gc2tpbGwgY29vbGRvd25zLCBhY3RpdmUgZHVyYXRpb25zICYgcGFzc2l2ZSBsaWdodCBlbmVyZ3kgcmVnZW5cbiAgICBsZXQgb3ZlcmRyaXZlSnVzdEVuZGVkID0gZmFsc2U7XG4gICAgZm9yIChjb25zdCBzaWQgb2YgWydvdmVyZHJpdmUnLCAncHVsc2UnLCAnc2hpZWxkJ10gYXMgU2tpbGxJZFtdKSB7XG4gICAgICBjb25zdCBzdCA9IHRoaXMuc2tpbGxTdGF0ZXNbc2lkXTtcbiAgICAgIGlmIChzdC5jb29sZG93blJlbWFpbmluZyA+IDApIHtcbiAgICAgICAgc3QuY29vbGRvd25SZW1haW5pbmcgPSBNYXRoLm1heCgwLCBzdC5jb29sZG93blJlbWFpbmluZyAtIGR0KTtcbiAgICAgIH1cbiAgICAgIGlmIChzdC5hY3RpdmVSZW1haW5pbmcgPiAwKSB7XG4gICAgICAgIGNvbnN0IHdhc0FjdGl2ZSA9IHN0LmFjdGl2ZVJlbWFpbmluZyA+IDA7XG4gICAgICAgIHN0LmFjdGl2ZVJlbWFpbmluZyA9IE1hdGgubWF4KDAsIHN0LmFjdGl2ZVJlbWFpbmluZyAtIGR0KTtcbiAgICAgICAgaWYgKHdhc0FjdGl2ZSAmJiBzdC5hY3RpdmVSZW1haW5pbmcgPD0gMCAmJiBzaWQgPT09ICdvdmVyZHJpdmUnKSB7XG4gICAgICAgICAgb3ZlcmRyaXZlSnVzdEVuZGVkID0gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgICBpZiAob3ZlcmRyaXZlSnVzdEVuZGVkKSB7XG4gICAgICB0aGlzLnJlY29tcHV0ZUJlYW1zKCk7XG4gICAgfVxuXG4gICAgaWYgKCFjZmcuaXNXYXJtdXApIHtcbiAgICAgIHRoaXMuZ2FpbkxpZ2h0RW5lcmd5KDQuNSAqIGR0KTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy50aWRlUHVyaWZpZWRUaW1lciA+IDApIHtcbiAgICAgIHRoaXMudGlkZVB1cmlmaWVkVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLnRpZGVQdXJpZmllZFRpbWVyIC0gZHQpO1xuICAgIH1cblxuICAgIGlmICh0aGlzLndhcm11cEhpbnRSaW5nKSB7XG4gICAgICBjb25zdCBwdWxzZSA9IDEgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWRUaW1lICogNSkgKiAwLjA4O1xuICAgICAgdGhpcy53YXJtdXBIaW50UmluZy5zZXRTY2FsZShwdWxzZSk7XG4gICAgfVxuXG4gICAgd2hpbGUgKHRoaXMuc3Bhd25JbmRleCA8IGNmZy5zcGF3bnMubGVuZ3RoICYmIHRoaXMud2F2ZVRpbWVyID49IGNmZy5zcGF3bnNbdGhpcy5zcGF3bkluZGV4XS5kZWxheSkge1xuICAgICAgY29uc3Qgc3AgPSBjZmcuc3Bhd25zW3RoaXMuc3Bhd25JbmRleCsrXTtcbiAgICAgIHRoaXMuc3Bhd25FbmVteShzcC5raW5kLCBzcC5ocCwgc3Auc3BlZWQsIHNwLnJld2FyZCk7XG4gICAgfVxuXG4gICAgLy8gRHluYW1pYyBUaWRlICYgU2hyaW5raW5nIFNhZmUgWm9uZSBFdmVudHNcbiAgICBpZiAoY2ZnLmhhc1RpZGVFdmVudCAmJiB0aGlzLnRpZGVQdXJpZmllZFRpbWVyIDw9IDApIHtcbiAgICAgIHRoaXMudGlkZUNvdW50ZG93biAtPSBkdDtcbiAgICAgIGlmICh0aGlzLnRpZGVDb3VudGRvd24gPD0gMCkge1xuICAgICAgICB0aGlzLnRyaWdnZXJUaWRlU3VyZ2UoY2ZnKTtcbiAgICAgICAgdGhpcy50aWRlQ291bnRkb3duID0gY2ZnLnRpZGVJbnRlcnZhbFNlYyA/PyAxMDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBTaGllbGQgQXVyYTogZnJlZXplICYgYnVybiBlbmVtaWVzIG5lYXIgbGlnaHRob3VzZVxuICAgIGlmICh0aGlzLnNraWxsU3RhdGVzLnNoaWVsZC5hY3RpdmVSZW1haW5pbmcgPiAwKSB7XG4gICAgICBjb25zdCBsaCA9IHRoaXMuZ3JpZFRvV29ybGQodGhpcy5pc2xhbmQubGlnaHRob3VzZVBvcy5jb2wsIHRoaXMuaXNsYW5kLmxpZ2h0aG91c2VQb3Mucm93KTtcbiAgICAgIGNvbnN0IGF1cmFSYWRTcSA9ICh0aGlzLmNlbGxTaXplICogMi40KSAqKiAyO1xuICAgICAgZm9yIChjb25zdCBlIG9mIHRoaXMuZW5lbWllcykge1xuICAgICAgICBjb25zdCBkU3EgPSAoZS5zcHJpdGUueCAtIGxoLngpICoqIDIgKyAoZS5zcHJpdGUueSAtIGxoLnkpICoqIDI7XG4gICAgICAgIGlmIChkU3EgPD0gYXVyYVJhZFNxKSB7XG4gICAgICAgICAgZS5mcm9zdFRpbWVyID0gTWF0aC5tYXgoZS5mcm9zdFRpbWVyLCAwLjgpO1xuICAgICAgICAgIGUuaHAgLT0gMjggKiBkdDtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIE1vdmUgZW5lbWllcyBhbG9uZyBpc2xhbmQgcGF0aFxuICAgIGNvbnN0IHBhdGggPSB0aGlzLmlzbGFuZC5lbmVteVBhdGg7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMuZW5lbWllcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgZSA9IHRoaXMuZW5lbWllc1tpXTtcbiAgICAgIGlmIChlLmJ1cnN0Q29vbGRvd24gPiAwKSBlLmJ1cnN0Q29vbGRvd24gLT0gZHQ7XG4gICAgICBpZiAoZS5oaXRGbGFzaFRpbWVyID4gMCkge1xuICAgICAgICBlLmhpdEZsYXNoVGltZXIgLT0gZHQ7XG4gICAgICAgIGlmIChlLmhpdEZsYXNoVGltZXIgPD0gMCkgdGhpcy5yZXN0b3JlRW5lbXlUaW50KGUpO1xuICAgICAgfVxuICAgICAgaWYgKGUuZnJvc3RUaW1lciA+IDApIHtcbiAgICAgICAgZS5mcm9zdFRpbWVyIC09IGR0O1xuICAgICAgICBpZiAoZS5mcm9zdFRpbWVyIDw9IDApIHRoaXMucmVzdG9yZUVuZW15VGludChlKTtcbiAgICAgIH1cblxuICAgICAgbGV0IHNwZWVkTXVsdCA9IDEuMDtcbiAgICAgIGlmIChlLmZyb3plblRpbWVyID4gMCkge1xuICAgICAgICBlLmZyb3plblRpbWVyIC09IGR0O1xuICAgICAgICBzcGVlZE11bHQgPSAwLjA1O1xuICAgICAgfSBlbHNlIGlmIChlLmZyb3N0VGltZXIgPiAwKSB7XG4gICAgICAgIHNwZWVkTXVsdCA9IDAuNDU7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IGN1cnJOb2RlID0gcGF0aFtNYXRoLm1pbihwYXRoLmxlbmd0aCAtIDEsIE1hdGgucm91bmQoZS5wYXRoSW5kZXgpKV07XG4gICAgICBjb25zdCBjdXJyS2V5ID0gdGlsZUtleShjdXJyTm9kZS5jb2wsIGN1cnJOb2RlLnJvdyk7XG4gICAgICBpZiAodGhpcy5zaGFkb3dUaWxlcy5oYXMoY3VycktleSkgfHwgdGhpcy5zYWZlWm9uZVRpbGVzLmhhcyhjdXJyS2V5KSkge1xuICAgICAgICBzcGVlZE11bHQgKj0gMS4yNTtcbiAgICAgIH1cblxuICAgICAgZS5wYXRoSW5kZXggKz0gZS5iYXNlU3BlZWQgKiBzcGVlZE11bHQgKiBkdDtcbiAgICAgIGlmIChlLnBhdGhJbmRleCA+PSBwYXRoLmxlbmd0aCAtIDEpIHtcbiAgICAgICAgdGhpcy5kYW1hZ2VMaWdodGhvdXNlKDEpO1xuICAgICAgICB0aGlzLmRlc3Ryb3lFbmVteShpLCBmYWxzZSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgdGhpcy51cGRhdGVFbmVteVZpc3VhbFRyYW5zZm9ybShlKTtcbiAgICB9XG5cbiAgICAvLyBNb3ZlIEJvc3NcbiAgICBpZiAodGhpcy5ib3NzKSB7XG4gICAgICBjb25zdCBiID0gdGhpcy5ib3NzO1xuICAgICAgYi5yb3cgKz0gYi5kaXJZICogMC40NCAqIGR0O1xuICAgICAgaWYgKGIucm93ID49IDQuNSkge1xuICAgICAgICBiLnJvdyA9IDQuNTtcbiAgICAgICAgYi5kaXJZID0gLTE7XG4gICAgICB9IGVsc2UgaWYgKGIucm93IDw9IDEuNSkge1xuICAgICAgICBiLnJvdyA9IDEuNTtcbiAgICAgICAgYi5kaXJZID0gMTtcbiAgICAgIH1cbiAgICAgIGIuY29sID0gTWF0aC5tYXgoMy45LCBiLmNvbCAtIDAuMDI1ICogZHQpO1xuXG4gICAgICBpZiAoYi5oaXRGbGFzaFRpbWVyID4gMCkge1xuICAgICAgICBiLmhpdEZsYXNoVGltZXIgLT0gZHQ7XG4gICAgICAgIGlmIChiLmhpdEZsYXNoVGltZXIgPD0gMCkge1xuICAgICAgICAgIGIuc3ByaXRlLmNsZWFyVGludCgpLnNldFRpbnRNb2RlKFBoYXNlci5UaW50TW9kZXMuTVVMVElQTFkpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBmb3IgKGNvbnN0IHdwIG9mIGIud2Vha1BvaW50cykge1xuICAgICAgICBpZiAod3AuY29vbGRvd24gPiAwKSB7XG4gICAgICAgICAgd3AuY29vbGRvd24gPSBNYXRoLm1heCgwLCB3cC5jb29sZG93biAtIGR0KTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB3cC5jaGFyZ2UgPSBNYXRoLm1heCgwLCB3cC5jaGFyZ2UgLSAwLjE4ICogZHQpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICB0aGlzLnVwZGF0ZUJvc3NWaXN1YWxUcmFuc2Zvcm0oKTtcbiAgICB9XG5cbiAgICB0aGlzLnByb2Nlc3NCZWFtSW50ZXJhY3Rpb25zKGR0KTtcbiAgICB0aGlzLmNoZWNrV2F2ZUNvbXBsZXRpb24oY2ZnLCBkdCk7XG4gICAgdGhpcy5yZW5kZXJCZWFtc0FuZFZmeChkdCk7XG4gICAgdGhpcy51cGRhdGVIdWRUZXh0cygpO1xuICAgIHRoaXMudXBkYXRlU2tpbGxEb2NrVWkoKTtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlclRpZGVTdXJnZShjZmc6IFdhdmVDb25maWcpOiB2b2lkIHtcbiAgICB0aGlzLnNoYWRvd1RpbGVzLmNsZWFyKCk7XG4gICAgdGhpcy50aWRlV2F2ZUNvdW50Kys7XG4gICAgY29uc3QgY2FuZGlkYXRlcyA9IFsuLi50aGlzLmlzbGFuZC50aWRlQ2FuZGlkYXRlc107XG4gICAgY29uc3QgY291bnQgPSAzO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgaWR4ID0gKHRoaXMudGlkZVdhdmVDb3VudCAqIDMgKyB0aGlzLndhdmVJbmRleCAqIDIgKyBpICogMykgJSBjYW5kaWRhdGVzLmxlbmd0aDtcbiAgICAgIGNvbnN0IHQgPSBjYW5kaWRhdGVzW2lkeF07XG4gICAgICBpZiAodC5jb2wgPT09IHRoaXMuaXNsYW5kLmxpZ2h0aG91c2VQb3MuY29sICYmIHQucm93ID09PSB0aGlzLmlzbGFuZC5saWdodGhvdXNlUG9zLnJvdykgY29udGludWU7XG4gICAgICB0aGlzLnNoYWRvd1RpbGVzLmFkZCh0aWxlS2V5KHQuY29sLCB0LnJvdykpO1xuICAgIH1cblxuICAgIC8vIFNocmlua2luZyBTYWZlIFpvbmUgbWVjaGFuaWM6IG91dGVyIGVkZ2UgdGlsZXMgZGFya2VuIG9uIGxhdGVyIHN1cmdlc1xuICAgIGlmIChjZmcuc2hyaW5rU2FmZVpvbmUgJiYgdGhpcy50aWRlV2F2ZUNvdW50ID49IDIpIHtcbiAgICAgIHRoaXMuc2FmZVpvbmVJbnNldCA9IDE7XG4gICAgICBjb25zdCBsaCA9IHRoaXMuaXNsYW5kLmxpZ2h0aG91c2VQb3M7XG4gICAgICBjb25zdCBib3JkZXJDYW5kaWRhdGVzOiBHcmlkQ29vcmRbXSA9IFtcbiAgICAgICAgeyBjb2w6IDYsIHJvdzogMSB9LFxuICAgICAgICB7IGNvbDogNiwgcm93OiA1IH0sXG4gICAgICAgIHsgY29sOiA1LCByb3c6IDAgfSxcbiAgICAgICAgeyBjb2w6IDUsIHJvdzogNiB9LFxuICAgICAgICB7IGNvbDogMSwgcm93OiAwIH0sXG4gICAgICAgIHsgY29sOiAxLCByb3c6IDYgfSxcbiAgICAgICAgeyBjb2w6IDAsIHJvdzogMSB9LFxuICAgICAgICB7IGNvbDogMCwgcm93OiA1IH0sXG4gICAgICBdO1xuICAgICAgZm9yIChjb25zdCBiYyBvZiBib3JkZXJDYW5kaWRhdGVzKSB7XG4gICAgICAgIGlmIChiYy5jb2wgPT09IGxoLmNvbCAmJiBiYy5yb3cgPT09IGxoLnJvdykgY29udGludWU7XG4gICAgICAgIGlmICh0aGlzLmNyeXN0YWxzLnNvbWUoKGMpID0+IGMuY29sID09PSBiYy5jb2wgJiYgYy5yb3cgPT09IGJjLnJvdykpIGNvbnRpbnVlO1xuICAgICAgICB0aGlzLnNhZmVab25lVGlsZXMuYWRkKHRpbGVLZXkoYmMuY29sLCBiYy5yb3cpKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ3RpZGVfc3VyZ2UnLCAwLjU1KTtcbiAgICB0aGlzLnJlY29tcHV0ZUJlYW1zKCk7XG4gICAgdGhpcy5zcGF3bkZsb2F0aW5nUG9wdXAoXG4gICAgICB0aGlzLmJvYXJkWCArIHRoaXMuYm9hcmRTaXplICogMC41LFxuICAgICAgdGhpcy5ib2FyZFkgKyAyNCxcbiAgICAgIGNmZy5zaHJpbmtTYWZlWm9uZSAmJiB0aGlzLnRpZGVXYXZlQ291bnQgPj0gMiA/ICdcdTY2OTdcdTZGNkVcdTdGMjlcdTU3MDggXHUwMEI3IFx1NTkxNlx1N0YxOFx1NUY3MVx1NTMxNlx1RkYwMScgOiAnXHU2RjZFXHU2QzUwXHU2RDhDXHU1MkE4IFx1MDBCNyBcdTVGNzFcdTk2RkVcdThGNkNcdTc5RkJcdUZGMDEnLFxuICAgICAgJyM4ZmQ2ZmYnXG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgcHJvY2Vzc0JlYW1JbnRlcmFjdGlvbnMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGhpdFJhZGl1cyA9IHRoaXMuY2VsbFNpemUgKiAwLjQ0O1xuICAgIGNvbnN0IGhpdFJhZGl1c1NxID0gaGl0UmFkaXVzICogaGl0UmFkaXVzO1xuICAgIGNvbnN0IHNjb3JjaFJhZFNxID0gKHRoaXMuY2VsbFNpemUgKiAxLjIpICoqIDI7XG4gICAgY29uc3QgZnJvc3RBdXJhUmFkU3EgPSAodGhpcy5jZWxsU2l6ZSAqIDEuMykgKiogMjtcblxuICAgIC8vIFBhc3NpdmUgKyBPdmVyZHJpdmUgbXVsdGlwbGllclxuICAgIGNvbnN0IHBhc3NpdmVCb251cyA9IDEgKyB0aGlzLmxpdExlbnNJZHMuc2l6ZSAqIHRoaXMudXBncmFkZXMucGFzc2l2ZVBlckxlbnNCb251cztcbiAgICBjb25zdCBvdmVyZHJpdmVCb251cyA9IHRoaXMuc2tpbGxTdGF0ZXMub3ZlcmRyaXZlLmFjdGl2ZVJlbWFpbmluZyA+IDAgPyAyLjIgOiAxLjA7XG4gICAgY29uc3QgZ2xvYmFsRGFtYWdlTXVsdCA9IHBhc3NpdmVCb251cyAqIG92ZXJkcml2ZUJvbnVzO1xuXG4gICAgY29uc3QgYWN0aXZlTGVuc1dvcmxkUG9zOiBBcnJheTx7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0+ID0gW107XG4gICAgaWYgKHRoaXMudXBncmFkZXMubm9kZVNjb3JjaERwcyA+IDAgfHwgdGhpcy51cGdyYWRlcy5ub2RlRnJvc3RBdXJhKSB7XG4gICAgICBmb3IgKGNvbnN0IGxlbnMgb2YgdGhpcy5sZW5zZXMpIHtcbiAgICAgICAgaWYgKHRoaXMubGl0TGVuc0lkcy5oYXMobGVucy5pZCkpIHtcbiAgICAgICAgICBhY3RpdmVMZW5zV29ybGRQb3MucHVzaCh0aGlzLmdyaWRUb1dvcmxkKGxlbnMuY29sLCBsZW5zLnJvdykpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuZW5lbWllcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgZSA9IHRoaXMuZW5lbWllc1tpXTtcbiAgICAgIGxldCBiZXN0TXVsdCA9IDA7XG4gICAgICBsZXQgaGl0RnJvc3QgPSBmYWxzZTtcbiAgICAgIGxldCBoaXRCdXJzdCA9IGZhbHNlO1xuICAgICAgbGV0IHNjb3JjaERtZyA9IDA7XG5cbiAgICAgIGZvciAoY29uc3Qgc2VnIG9mIHRoaXMuY3VycmVudEJlYW1zKSB7XG4gICAgICAgIGNvbnN0IHAxID0gdGhpcy5ncmlkVG9Xb3JsZChzZWcuZnJvbUNvbCwgc2VnLmZyb21Sb3cpO1xuICAgICAgICBjb25zdCBwMiA9IHRoaXMuZ3JpZFRvV29ybGQoc2VnLnRvQ29sLCBzZWcudG9Sb3cpO1xuICAgICAgICBjb25zdCBkU3EgPSBwb2ludFRvU2VnbWVudERpc3RTcShlLnNwcml0ZS54LCBlLnNwcml0ZS55LCBwMS54LCBwMS55LCBwMi54LCBwMi55KTtcbiAgICAgICAgaWYgKGRTcSA8PSBoaXRSYWRpdXNTcSkge1xuICAgICAgICAgIGJlc3RNdWx0ID0gTWF0aC5tYXgoYmVzdE11bHQsIHNlZy5kYW1hZ2VNdWx0aXBsaWVyKTtcbiAgICAgICAgICBpZiAoc2VnLmhhc0Zyb3N0KSBoaXRGcm9zdCA9IHRydWU7XG4gICAgICAgICAgaWYgKHNlZy5oYXNCdXJzdCkgaGl0QnVyc3QgPSB0cnVlO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGZvciAoY29uc3QgbnAgb2YgYWN0aXZlTGVuc1dvcmxkUG9zKSB7XG4gICAgICAgIGNvbnN0IGRTcSA9IChlLnNwcml0ZS54IC0gbnAueCkgKiogMiArIChlLnNwcml0ZS55IC0gbnAueSkgKiogMjtcbiAgICAgICAgaWYgKHRoaXMudXBncmFkZXMubm9kZVNjb3JjaERwcyA+IDAgJiYgZFNxIDw9IHNjb3JjaFJhZFNxKSB7XG4gICAgICAgICAgc2NvcmNoRG1nID0gTWF0aC5tYXgoc2NvcmNoRG1nLCB0aGlzLnVwZ3JhZGVzLm5vZGVTY29yY2hEcHMgKiBkdCk7XG4gICAgICAgIH1cbiAgICAgICAgaWYgKHRoaXMudXBncmFkZXMubm9kZUZyb3N0QXVyYSAmJiBkU3EgPD0gZnJvc3RBdXJhUmFkU3EpIHtcbiAgICAgICAgICBoaXRGcm9zdCA9IHRydWU7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKGJlc3RNdWx0ID4gMCB8fCBzY29yY2hEbWcgPiAwIHx8IGhpdEZyb3N0KSB7XG4gICAgICAgIGNvbnN0IGRtZyA9IChiZXN0TXVsdCA+IDAgPyB0aGlzLnVwZ3JhZGVzLmJlYW1CYXNlRHBzICogYmVzdE11bHQgKiBnbG9iYWxEYW1hZ2VNdWx0ICogZHQgOiAwKSArIHNjb3JjaERtZztcbiAgICAgICAgaWYgKGRtZyA+IDApIHtcbiAgICAgICAgICBlLmhwIC09IGRtZztcbiAgICAgICAgICBlLmRtZ1BvcHVwQWNjdW0gKz0gZG1nO1xuICAgICAgICAgIGUuZG1nUG9wdXBUaW1lciAtPSBkdDtcbiAgICAgICAgICBpZiAoZS5kbWdQb3B1cFRpbWVyIDw9IDApIHtcbiAgICAgICAgICAgIGUuZG1nUG9wdXBUaW1lciA9IDAuMzY7XG4gICAgICAgICAgICBpZiAoZS5kbWdQb3B1cEFjY3VtID49IDMpIHtcbiAgICAgICAgICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nUG9wdXAoXG4gICAgICAgICAgICAgICAgZS5zcHJpdGUueCxcbiAgICAgICAgICAgICAgICBlLnNwcml0ZS55IC0gMTgsXG4gICAgICAgICAgICAgICAgYC0ke01hdGgucm91bmQoZS5kbWdQb3B1cEFjY3VtKX1gLFxuICAgICAgICAgICAgICAgIG92ZXJkcml2ZUJvbnVzID4gMSA/ICcjZmZmMmE2JyA6IGhpdEJ1cnN0IHx8IHNjb3JjaERtZyA+IDAgPyAnI2ZmOWY3OCcgOiAnI2ZmZTQ4NCdcbiAgICAgICAgICAgICAgKTtcbiAgICAgICAgICAgICAgZS5kbWdQb3B1cEFjY3VtID0gMDtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGUuaGl0Rmxhc2hUaW1lciA9IDAuMDc7XG4gICAgICAgICAgICBlLnNwcml0ZS5zZXRUaW50KDB4ZmZmZmZmKS5zZXRUaW50TW9kZShQaGFzZXIuVGludE1vZGVzLkZJTEwpO1xuICAgICAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdoaXRfZW5lbXknLCAwLjI0LCAxMTAsIE1hdGgucm91bmQoKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTQwKSk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgaWYgKGhpdEZyb3N0KSB7XG4gICAgICAgICAgZS5mcm9zdFRpbWVyID0gdGhpcy51cGdyYWRlcy5mcm9zdER1cmF0aW9uO1xuICAgICAgICAgIGUuZnJvc3RBY2N1bSArPSBkdDtcbiAgICAgICAgICBpZiAoZS5mcm9zdEFjY3VtID49IDAuOSkge1xuICAgICAgICAgICAgZS5mcm9zdEFjY3VtID0gMDtcbiAgICAgICAgICAgIGUuZnJvemVuVGltZXIgPSAwLjc1O1xuICAgICAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdmcm9zdF9mcmVlemUnLCAwLjQ4LCA5MCwgTWF0aC5yb3VuZCgoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA5MCkpO1xuICAgICAgICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nUG9wdXAoZS5zcHJpdGUueCwgZS5zcHJpdGUueSAtIDMwLCAnXHU1MUIwXHU1MUJCIScsICcjN2VmMGZmJyk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgaWYgKGhpdEJ1cnN0ICYmIGUuYnVyc3RDb29sZG93biA8PSAwKSB7XG4gICAgICAgICAgZS5idXJzdENvb2xkb3duID0gMC43MiAqIHRoaXMudXBncmFkZXMuYnVyc3RDb29sZG93bk11bHQ7XG4gICAgICAgICAgdGhpcy50cmlnZ2VyQnVyc3RFeHBsb3Npb24oZS5zcHJpdGUueCwgZS5zcHJpdGUueSwgdGhpcy51cGdyYWRlcy5idXJzdERhbWFnZSAqIGJlc3RNdWx0ICogZ2xvYmFsRGFtYWdlTXVsdCk7XG4gICAgICAgIH1cblxuICAgICAgICBpZiAoZS5ocCA8PSAwKSB7XG4gICAgICAgICAgdGhpcy5zY29yZSArPSBlLnJld2FyZDtcbiAgICAgICAgICB0aGlzLmtpbGxzICs9IDE7XG4gICAgICAgICAgdGhpcy5nYWluTGlnaHRFbmVyZ3koNik7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdkZWZlYXRfZW5lbXknLCAwLjU1KTtcbiAgICAgICAgICB0aGlzLmJ1cnN0UmluZ3MucHVzaCh7XG4gICAgICAgICAgICB4OiBlLnNwcml0ZS54LFxuICAgICAgICAgICAgeTogZS5zcHJpdGUueSxcbiAgICAgICAgICAgIHJhZGl1czogNixcbiAgICAgICAgICAgIG1heFJhZGl1czogdGhpcy5jZWxsU2l6ZSAqIDAuNjUsXG4gICAgICAgICAgICBjb2xvcjogMHhmZmQyNjksXG4gICAgICAgICAgICBsaWZlOiAwLjMsXG4gICAgICAgICAgICBtYXhMaWZlOiAwLjMsXG4gICAgICAgICAgfSk7XG4gICAgICAgICAgdGhpcy5saWdodFBhcnRpY2xlcy5zcGF3blJlZnJhY3Rpb25CdXJzdChlLnNwcml0ZS54LCBlLnNwcml0ZS55LCAweGZmZTA4MiwgOCk7XG4gICAgICAgICAgdGhpcy5kZXN0cm95RW5lbXkoaSwgdHJ1ZSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAyLiBDcnlzdGFsc1xuICAgIHRoaXMuYWN0aXZlQ3J5c3RhbENvb3Jkcy5jbGVhcigpO1xuICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLmNyeXN0YWxzKSB7XG4gICAgICBpZiAoYy5jb29sZG93biA+IDApIHtcbiAgICAgICAgYy5jb29sZG93biA9IE1hdGgubWF4KDAsIGMuY29vbGRvd24gLSBkdCk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgY29uc3QgY3AgPSB0aGlzLmdyaWRUb1dvcmxkKGMuY29sLCBjLnJvdyk7XG4gICAgICBsZXQgaGl0TXVsdCA9IDA7XG4gICAgICBmb3IgKGNvbnN0IHNlZyBvZiB0aGlzLmN1cnJlbnRCZWFtcykge1xuICAgICAgICBjb25zdCBwMSA9IHRoaXMuZ3JpZFRvV29ybGQoc2VnLmZyb21Db2wsIHNlZy5mcm9tUm93KTtcbiAgICAgICAgY29uc3QgcDIgPSB0aGlzLmdyaWRUb1dvcmxkKHNlZy50b0NvbCwgc2VnLnRvUm93KTtcbiAgICAgICAgaWYgKHBvaW50VG9TZWdtZW50RGlzdFNxKGNwLngsIGNwLnksIHAxLngsIHAxLnksIHAyLngsIHAyLnkpIDw9ICh0aGlzLmNlbGxTaXplICogMC4zOCkgKiogMikge1xuICAgICAgICAgIGhpdE11bHQgPSBNYXRoLm1heChoaXRNdWx0LCBzZWcuZGFtYWdlTXVsdGlwbGllcik7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGlmIChoaXRNdWx0ID4gMCkge1xuICAgICAgICB0aGlzLmFjdGl2ZUNyeXN0YWxDb29yZHMuYWRkKHRpbGVLZXkoYy5jb2wsIGMucm93KSk7XG4gICAgICAgIGMuY2hhcmdlICs9IChjLmlzV2FybXVwVGFyZ2V0ID8gMS4xNSA6IDAuNzggKiBoaXRNdWx0ICogdGhpcy51cGdyYWRlcy5jcnlzdGFsQ2hhcmdlUmF0ZU11bHQpICogZHQ7XG4gICAgICAgIGlmIChjLmNoYXJnZSA+PSAxLjApIHtcbiAgICAgICAgICBjLmNoYXJnZSA9IDEuMDtcbiAgICAgICAgICBpZiAoIWMuaXNXYXJtdXBUYXJnZXQpIHtcbiAgICAgICAgICAgIGMuY2hhcmdlID0gMDtcbiAgICAgICAgICAgIGMuY29vbGRvd24gPSA2LjUgKiB0aGlzLnVwZ3JhZGVzLmNyeXN0YWxDb29sZG93bk11bHQ7XG4gICAgICAgICAgICB0aGlzLmdhaW5MaWdodEVuZXJneSgxMik7XG4gICAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NyeXN0YWxfYnVyc3QnLCAwLjcpO1xuICAgICAgICAgICAgdGhpcy50cmlnZ2VyQ3J5c3RhbFNob2Nrd2F2ZShjcC54LCBjcC55KTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoIWMuaXNXYXJtdXBUYXJnZXQpIHtcbiAgICAgICAgYy5jaGFyZ2UgPSBNYXRoLm1heCgwLCBjLmNoYXJnZSAtIDAuMzUgKiBkdCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMy4gQm9zcyAmIFdlYWsgUG9pbnRzXG4gICAgaWYgKHRoaXMuYm9zcykge1xuICAgICAgY29uc3QgYiA9IHRoaXMuYm9zcztcbiAgICAgIGxldCBib2R5TXVsdCA9IDA7XG4gICAgICBmb3IgKGNvbnN0IHNlZyBvZiB0aGlzLmN1cnJlbnRCZWFtcykge1xuICAgICAgICBjb25zdCBwMSA9IHRoaXMuZ3JpZFRvV29ybGQoc2VnLmZyb21Db2wsIHNlZy5mcm9tUm93KTtcbiAgICAgICAgY29uc3QgcDIgPSB0aGlzLmdyaWRUb1dvcmxkKHNlZy50b0NvbCwgc2VnLnRvUm93KTtcbiAgICAgICAgaWYgKHBvaW50VG9TZWdtZW50RGlzdFNxKGIuc3ByaXRlLngsIGIuc3ByaXRlLnksIHAxLngsIHAxLnksIHAyLngsIHAyLnkpIDw9ICh0aGlzLmNlbGxTaXplICogMC43NSkgKiogMikge1xuICAgICAgICAgIGJvZHlNdWx0ID0gTWF0aC5tYXgoYm9keU11bHQsIHNlZy5kYW1hZ2VNdWx0aXBsaWVyKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoYm9keU11bHQgPiAwKSB7XG4gICAgICAgIGNvbnN0IGRtZyA9IHRoaXMudXBncmFkZXMuYmVhbUJhc2VEcHMgKiAwLjY1ICogYm9keU11bHQgKiBnbG9iYWxEYW1hZ2VNdWx0ICogZHQ7XG4gICAgICAgIGIuaHAgLT0gZG1nO1xuICAgICAgICBiLmRtZ1BvcHVwQWNjdW0gKz0gZG1nO1xuICAgICAgfVxuXG4gICAgICBmb3IgKGNvbnN0IHdwIG9mIGIud2Vha1BvaW50cykge1xuICAgICAgICBpZiAod3AuY29vbGRvd24gPiAwKSBjb250aW51ZTtcbiAgICAgICAgbGV0IHdwTXVsdCA9IDA7XG4gICAgICAgIGxldCB3cEJ1cnN0ID0gZmFsc2U7XG4gICAgICAgIGZvciAoY29uc3Qgc2VnIG9mIHRoaXMuY3VycmVudEJlYW1zKSB7XG4gICAgICAgICAgY29uc3QgcDEgPSB0aGlzLmdyaWRUb1dvcmxkKHNlZy5mcm9tQ29sLCBzZWcuZnJvbVJvdyk7XG4gICAgICAgICAgY29uc3QgcDIgPSB0aGlzLmdyaWRUb1dvcmxkKHNlZy50b0NvbCwgc2VnLnRvUm93KTtcbiAgICAgICAgICBpZiAocG9pbnRUb1NlZ21lbnREaXN0U3Eod3AuY29yZS54LCB3cC5jb3JlLnksIHAxLngsIHAxLnksIHAyLngsIHAyLnkpIDw9ICh0aGlzLmNlbGxTaXplICogMC4zNCkgKiogMikge1xuICAgICAgICAgICAgd3BNdWx0ID0gTWF0aC5tYXgod3BNdWx0LCBzZWcuZGFtYWdlTXVsdGlwbGllcik7XG4gICAgICAgICAgICBpZiAoc2VnLmhhc0J1cnN0KSB3cEJ1cnN0ID0gdHJ1ZTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgaWYgKHdwTXVsdCA+IDApIHtcbiAgICAgICAgICBjb25zdCBleHRyYURtZyA9IHRoaXMudXBncmFkZXMuYmVhbUJhc2VEcHMgKiAxLjQ1ICogd3BNdWx0ICogZ2xvYmFsRGFtYWdlTXVsdCAqIGR0O1xuICAgICAgICAgIGIuaHAgLT0gZXh0cmFEbWc7XG4gICAgICAgICAgYi5kbWdQb3B1cEFjY3VtICs9IGV4dHJhRG1nO1xuICAgICAgICAgIHdwLmNoYXJnZSArPSAoMC44NSAqIHdwTXVsdCArICh3cEJ1cnN0ID8gMC4zNSA6IDApKSAqIHRoaXMudXBncmFkZXMud2Vha1BvaW50Q2hhcmdlTXVsdCAqIChvdmVyZHJpdmVCb251cyA+IDEgPyAxLjM1IDogMSkgKiBkdDtcblxuICAgICAgICAgIGlmICh3cC5jaGFyZ2UgPj0gMS4wKSB7XG4gICAgICAgICAgICB3cC5jaGFyZ2UgPSAwO1xuICAgICAgICAgICAgd3AuY29vbGRvd24gPSA0LjU7XG4gICAgICAgICAgICBjb25zdCBicmVha0RtZyA9IE1hdGgucm91bmQoMTc1ICogTWF0aC5tYXgoMSwgd3BNdWx0ICogMC44NSkgKiAob3ZlcmRyaXZlQm9udXMgPiAxID8gMS4zIDogMSkpO1xuICAgICAgICAgICAgYi5ocCAtPSBicmVha0RtZztcbiAgICAgICAgICAgIHRoaXMuc2NvcmUgKz0gMTQwO1xuICAgICAgICAgICAgdGhpcy5nYWluTGlnaHRFbmVyZ3koMTUpO1xuXG4gICAgICAgICAgICB0aGlzLmhpdHN0b3BSZW1haW5pbmcgPSAwLjE7XG4gICAgICAgICAgICBiLmhpdEZsYXNoVGltZXIgPSAwLjEyO1xuICAgICAgICAgICAgYi5zcHJpdGUuc2V0VGludCgweGZmZmZmZikuc2V0VGludE1vZGUoUGhhc2VyLlRpbnRNb2Rlcy5GSUxMKTtcbiAgICAgICAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDEyMCwgMC4wMDgpO1xuICAgICAgICAgICAgdGhpcy5hdWRpby5kdWNrQnJpZWZseSg0MjAsIDAuNDgpO1xuICAgICAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdib3NzX3dlYWtwb2ludCcsIDAuODgpO1xuICAgICAgICAgICAgdGhpcy5saWdodFBhcnRpY2xlcy5zcGF3blJlZnJhY3Rpb25CdXJzdCh3cC5jb3JlLngsIHdwLmNvcmUueSwgMHhmZmU2ODAsIDE2KTtcbiAgICAgICAgICAgIHRoaXMuYnVyc3RSaW5ncy5wdXNoKHtcbiAgICAgICAgICAgICAgeDogd3AuY29yZS54LFxuICAgICAgICAgICAgICB5OiB3cC5jb3JlLnksXG4gICAgICAgICAgICAgIHJhZGl1czogMTAsXG4gICAgICAgICAgICAgIG1heFJhZGl1czogdGhpcy5jZWxsU2l6ZSAqIDEuNSxcbiAgICAgICAgICAgICAgY29sb3I6IDB4ZmZlNjgwLFxuICAgICAgICAgICAgICBsaWZlOiAwLjQyLFxuICAgICAgICAgICAgICBtYXhMaWZlOiAwLjQyLFxuICAgICAgICAgICAgfSk7XG4gICAgICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdQb3B1cCh3cC5jb3JlLngsIHdwLmNvcmUueSAtIDI0LCBgXHU1RjMxXHU3MEI5XHU3ODM0XHU5NjMyIC0ke2JyZWFrRG1nfSFgLCAnI2ZmZjA5OScpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoYi5kbWdQb3B1cEFjY3VtID49IDgpIHtcbiAgICAgICAgYi5kbWdQb3B1cFRpbWVyIC09IGR0O1xuICAgICAgICBpZiAoYi5kbWdQb3B1cFRpbWVyIDw9IDApIHtcbiAgICAgICAgICBiLmRtZ1BvcHVwVGltZXIgPSAwLjMyO1xuICAgICAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1BvcHVwKGIuc3ByaXRlLngsIGIuc3ByaXRlLnkgLSAzNCwgYC0ke01hdGgucm91bmQoYi5kbWdQb3B1cEFjY3VtKX1gLCAnI2ZmZDJmZicpO1xuICAgICAgICAgIGIuZG1nUG9wdXBBY2N1bSA9IDA7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKGIuaHAgPD0gMCkge1xuICAgICAgICBiLmhwID0gMDtcbiAgICAgICAgdGhpcy5zY29yZSArPSA1MDAgKyB0aGlzLmlzbGFuZEluZGV4ICogMTUwO1xuICAgICAgICB0aGlzLmtpbGxzICs9IDE7XG4gICAgICAgIHRoaXMuYXVkaW8uZHVja0JyaWVmbHkoNzUwLCAwLjQ1KTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdib3NzX2RlZmVhdCcsIDAuOSk7XG4gICAgICAgIHRoaXMuYXVkaW8uc2V0Qm9zc0ludGVuc2l0eShmYWxzZSk7XG4gICAgICAgIHRoaXMubGlnaHRQYXJ0aWNsZXMuc3Bhd25SZWZyYWN0aW9uQnVyc3QoYi5zcHJpdGUueCwgYi5zcHJpdGUueSwgMHhmZmQyNjksIDI0KTtcbiAgICAgICAgdGhpcy5idXJzdFJpbmdzLnB1c2goe1xuICAgICAgICAgIHg6IGIuc3ByaXRlLngsXG4gICAgICAgICAgeTogYi5zcHJpdGUueSxcbiAgICAgICAgICByYWRpdXM6IDE2LFxuICAgICAgICAgIG1heFJhZGl1czogdGhpcy5jZWxsU2l6ZSAqIDIuNixcbiAgICAgICAgICBjb2xvcjogMHhmZmQyNjksXG4gICAgICAgICAgbGlmZTogMC42LFxuICAgICAgICAgIG1heExpZmU6IDAuNixcbiAgICAgICAgfSk7XG4gICAgICAgIGIuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgICAgZm9yIChjb25zdCB3cCBvZiBiLndlYWtQb2ludHMpIHtcbiAgICAgICAgICB3cC5yaW5nLmRlc3Ryb3koKTtcbiAgICAgICAgICB3cC5jb3JlLmRlc3Ryb3koKTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLmJvc3MgPSBudWxsO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlckJ1cnN0RXhwbG9zaW9uKHd4OiBudW1iZXIsIHd5OiBudW1iZXIsIGRhbWFnZTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgcmFkID0gdGhpcy51cGdyYWRlcy5idXJzdFJhZGl1c0NlbGxzICogdGhpcy5jZWxsU2l6ZTtcbiAgICBjb25zdCByYWRTcSA9IHJhZCAqIHJhZDtcbiAgICB0aGlzLmJ1cnN0UmluZ3MucHVzaCh7XG4gICAgICB4OiB3eCxcbiAgICAgIHk6IHd5LFxuICAgICAgcmFkaXVzOiA4LFxuICAgICAgbWF4UmFkaXVzOiByYWQsXG4gICAgICBjb2xvcjogMHhmZjZlNTQsXG4gICAgICBsaWZlOiAwLjI4LFxuICAgICAgbWF4TGlmZTogMC4yOCxcbiAgICB9KTtcbiAgICB0aGlzLmxpZ2h0UGFydGljbGVzLnNwYXduUmVmcmFjdGlvbkJ1cnN0KHd4LCB3eSwgMHhmZjdiNTQsIDEyKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ2J1cnN0X2V4cGxvZGUnLCAwLjUsIDEzMCwgTWF0aC5yb3VuZCgoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxMDApKTtcbiAgICBmb3IgKGNvbnN0IGUgb2YgdGhpcy5lbmVtaWVzKSB7XG4gICAgICBjb25zdCBkeCA9IGUuc3ByaXRlLnggLSB3eDtcbiAgICAgIGNvbnN0IGR5ID0gZS5zcHJpdGUueSAtIHd5O1xuICAgICAgaWYgKGR4ICogZHggKyBkeSAqIGR5IDw9IHJhZFNxKSB7XG4gICAgICAgIGUuaHAgLT0gZGFtYWdlO1xuICAgICAgICBlLmhpdEZsYXNoVGltZXIgPSAwLjA3O1xuICAgICAgICBlLnNwcml0ZS5zZXRUaW50KDB4ZmZhYTg4KS5zZXRUaW50TW9kZShQaGFzZXIuVGludE1vZGVzLkZJTEwpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlckNyeXN0YWxTaG9ja3dhdmUod3g6IG51bWJlciwgd3k6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHJhZCA9IHRoaXMudXBncmFkZXMuY3J5c3RhbFJhZGl1c0NlbGxzICogdGhpcy5jZWxsU2l6ZTtcbiAgICBjb25zdCByYWRTcSA9IHJhZCAqIHJhZDtcbiAgICBjb25zdCBkbWcgPSA5NSAqIHRoaXMudXBncmFkZXMuY3J5c3RhbFNob2Nrd2F2ZUJvbnVzO1xuICAgIHRoaXMuYnVyc3RSaW5ncy5wdXNoKHtcbiAgICAgIHg6IHd4LFxuICAgICAgeTogd3ksXG4gICAgICByYWRpdXM6IDEwLFxuICAgICAgbWF4UmFkaXVzOiByYWQsXG4gICAgICBjb2xvcjogMHhmZmRmNzUsXG4gICAgICBsaWZlOiAwLjQ1LFxuICAgICAgbWF4TGlmZTogMC40NSxcbiAgICB9KTtcbiAgICB0aGlzLmxpZ2h0UGFydGljbGVzLnNwYXduUmVmcmFjdGlvbkJ1cnN0KHd4LCB3eSwgMHhmZmU0ODQsIDE4KTtcbiAgICB0aGlzLnNwYXduRmxvYXRpbmdQb3B1cCh3eCwgd3kgLSAyMCwgJ1x1NTE0OVx1NjY3Nlx1NTE3MVx1OUUyM1x1NzIwNlx1NTNEMSEnLCAnI2ZmZTU4OCcpO1xuICAgIGZvciAoY29uc3QgZSBvZiB0aGlzLmVuZW1pZXMpIHtcbiAgICAgIGNvbnN0IGR4ID0gZS5zcHJpdGUueCAtIHd4O1xuICAgICAgY29uc3QgZHkgPSBlLnNwcml0ZS55IC0gd3k7XG4gICAgICBpZiAoZHggKiBkeCArIGR5ICogZHkgPD0gcmFkU3EpIHtcbiAgICAgICAgZS5ocCAtPSBkbWc7XG4gICAgICAgIGUuaGl0Rmxhc2hUaW1lciA9IDAuMDk7XG4gICAgICAgIGUuc3ByaXRlLnNldFRpbnQoMHhmZmZmZmYpLnNldFRpbnRNb2RlKFBoYXNlci5UaW50TW9kZXMuRklMTCk7XG4gICAgICB9XG4gICAgfVxuICAgIGlmICh0aGlzLmJvc3MpIHtcbiAgICAgIGNvbnN0IGR4ID0gdGhpcy5ib3NzLnNwcml0ZS54IC0gd3g7XG4gICAgICBjb25zdCBkeSA9IHRoaXMuYm9zcy5zcHJpdGUueSAtIHd5O1xuICAgICAgaWYgKGR4ICogZHggKyBkeSAqIGR5IDw9IHJhZFNxICogMS4zKSB7XG4gICAgICAgIHRoaXMuYm9zcy5ocCAtPSBkbWcgKiAxLjE7XG4gICAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1BvcHVwKHRoaXMuYm9zcy5zcHJpdGUueCwgdGhpcy5ib3NzLnNwcml0ZS55IC0gMjQsIGBcdTUxNzFcdTlFMjMgLSR7TWF0aC5yb3VuZChkbWcpfWAsICcjZmZlNTg4Jyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjaGVja1dhdmVDb21wbGV0aW9uKGNmZzogV2F2ZUNvbmZpZywgZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGxldCBjbGVhcmVkID0gZmFsc2U7XG4gICAgaWYgKGNmZy5pc1dhcm11cCkge1xuICAgICAgY29uc3QgdGFyZ2V0ID0gdGhpcy5jcnlzdGFscy5maW5kKChjKSA9PiBjLmlzV2FybXVwVGFyZ2V0KTtcbiAgICAgIGlmICh0YXJnZXQgJiYgdGFyZ2V0LmNoYXJnZSA+PSAxLjApIGNsZWFyZWQgPSB0cnVlO1xuICAgIH0gZWxzZSBpZiAoY2ZnLmlzQm9zcykge1xuICAgICAgaWYgKCF0aGlzLmJvc3MgJiYgdGhpcy5zcGF3bkluZGV4ID49IGNmZy5zcGF3bnMubGVuZ3RoICYmIHRoaXMuZW5lbWllcy5sZW5ndGggPT09IDApIGNsZWFyZWQgPSB0cnVlO1xuICAgIH0gZWxzZSB7XG4gICAgICBpZiAodGhpcy5zcGF3bkluZGV4ID49IGNmZy5zcGF3bnMubGVuZ3RoICYmIHRoaXMuZW5lbWllcy5sZW5ndGggPT09IDApIGNsZWFyZWQgPSB0cnVlO1xuICAgIH1cblxuICAgIGlmICghY2xlYXJlZCkgcmV0dXJuO1xuXG4gICAgaWYgKHRoaXMud2F2ZUNsZWFyRGVsYXkgPCAwKSB7XG4gICAgICB0aGlzLndhdmVDbGVhckRlbGF5ID0gMC41NTtcbiAgICAgIGlmIChjZmcuaXNXYXJtdXApIHtcbiAgICAgICAgdGhpcy5zY29yZSArPSAxMDA7XG4gICAgICAgIGNvbnN0IHQgPSB0aGlzLmNyeXN0YWxzWzBdO1xuICAgICAgICBpZiAodCkge1xuICAgICAgICAgIGNvbnN0IHAgPSB0aGlzLmdyaWRUb1dvcmxkKHQuY29sLCB0LnJvdyk7XG4gICAgICAgICAgdGhpcy5idXJzdFJpbmdzLnB1c2goeyB4OiBwLngsIHk6IHAueSwgcmFkaXVzOiAxMCwgbWF4UmFkaXVzOiB0aGlzLmNlbGxTaXplICogMS42LCBjb2xvcjogMHhmZmU0ODQsIGxpZmU6IDAuNDUsIG1heExpZmU6IDAuNDUgfSk7XG4gICAgICAgICAgdGhpcy5saWdodFBhcnRpY2xlcy5zcGF3blJlZnJhY3Rpb25CdXJzdChwLngsIHAueSwgMHhmZmU0ODQsIDE4KTtcbiAgICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdQb3B1cChwLngsIHAueSAtIDI0LCAnXHU3MDZGXHU3ODkxXHU1NTI0XHU5MTkyISArMTAwJywgJyNmZmU4OGEnKTtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NyeXN0YWxfYnVyc3QnLCAwLjc1KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMud2F2ZUNsZWFyRGVsYXkgLT0gZHQ7XG4gICAgaWYgKHRoaXMud2F2ZUNsZWFyRGVsYXkgPiAwKSByZXR1cm47XG5cbiAgICBpZiAodGhpcy53YXZlSW5kZXggPj0gdGhpcy5pc2xhbmQud2F2ZXMubGVuZ3RoIC0gMSkge1xuICAgICAgdGhpcy50cmlnZ2VyRW5kU2NyZWVuKHRydWUpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNob3dVcGdyYWRlTW9kYWwoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNob3dVcGdyYWRlTW9kYWwoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAndXBncmFkZSc7XG4gICAgdGhpcy51cGdyYWRlUGFuZWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy51cGdyYWRlR3JpZC5pbm5lckhUTUwgPSAnJztcblxuICAgIGNvbnN0IHdhdmVzID0gdGhpcy5pc2xhbmQud2F2ZXM7XG4gICAgY29uc3QgY2xlYXJlZFdhdmUgPSB3YXZlc1t0aGlzLndhdmVJbmRleF07XG4gICAgY29uc3QgbmV4dFdhdmUgPSB3YXZlc1t0aGlzLndhdmVJbmRleCArIDFdO1xuICAgIGNvbnN0IGhlYWRlckVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3VwZ3JhZGUtaGVhZGVyJyk7XG4gICAgY29uc3Qgc3ViRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndXBncmFkZS1zdWInKTtcbiAgICBjb25zdCBidWlsZEJhckVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3VwZ3JhZGUtYnVpbGQtYmFyJyk7XG5cbiAgICBpZiAoaGVhZGVyRWwpIHtcbiAgICAgIGhlYWRlckVsLnRleHRDb250ZW50ID0gYCR7dGhpcy5pc2xhbmQubmFtZX0gXHUwMEI3IFx1N0IyQyAke2NsZWFyZWRXYXZlLndhdmV9IFx1NkNFMlx1NUI4Q1x1NjIxMGA7XG4gICAgfVxuICAgIGlmIChzdWJFbCkge1xuICAgICAgaWYgKG5leHRXYXZlPy5pc0Jvc3MpIHtcbiAgICAgICAgc3ViRWwudGV4dENvbnRlbnQgPSBgXHU0RTBCXHU0RTAwXHU2Q0UyXHU1QzA2XHU4RkNFXHU2MjE4XHU1QzlCXHU1QzdGXHU5OTk2XHU5ODg2XHUzMDEwJHtuZXh0V2F2ZS5ib3NzTmFtZSA/PyB0aGlzLmlzbGFuZC5ib3NzRGlzcGxheU5hbWV9XHUzMDExXHVGRjAxXHU2MzExXHU5MDA5XHU1RjNBXHU1MzE2XHU3OUQ4XHU2Q0Q1XHU4RkNFXHU2MjE4YDtcbiAgICAgIH0gZWxzZSBpZiAoY2xlYXJlZFdhdmUuaXNXYXJtdXApIHtcbiAgICAgICAgc3ViRWwudGV4dENvbnRlbnQgPSAnXHU2RDc3XHU1Q0I4XHU3MEVEXHU4RUFCXHU1QjhDXHU2MjEwXHVGRjAxXHU2MzExXHU5MDA5XHU3QjJDXHU0RTAwXHU2NzlBXHU2ODM4XHU1RkMzXHU5NTVDXHU3MjQ3XHU2MjE2XHU3OUQ4XHU2Q0Q1XHVGRjBDXHU1MUM2XHU1OTA3XHU4RkNFXHU1MUZCXHU1RjcxXHU1MTdEJztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHN1YkVsLnRleHRDb250ZW50ID0gYFx1NjY5N1x1NkY2RVx1NjY4Mlx1OTAwMFx1RkYwMVx1NjMxMVx1OTAwOVx1NEUwMFx1OTg3OVx1NUYzQVx1NTMxNlx1OEZDRVx1NjIxOFx1MzAxMCR7bmV4dFdhdmU/LnRpdGxlID8/ICdcdTRFMEJcdTRFMDBcdTZDRTInfVx1MzAxMWA7XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChidWlsZEJhckVsKSB7XG4gICAgICBidWlsZEJhckVsLmlubmVySFRNTCA9ICcnO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLnVwZ3JhZGVzLnRha2VuVGl0bGVzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHQgPSB0aGlzLnVwZ3JhZGVzLnRha2VuVGl0bGVzW2ldO1xuICAgICAgICBjb25zdCBjaGlwID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgICBjaGlwLmNsYXNzTmFtZSA9ICdidWlsZC1jaGlwJztcbiAgICAgICAgY2hpcC50ZXh0Q29udGVudCA9IGBcdTI3MjYgJHt0fWA7XG4gICAgICAgIGJ1aWxkQmFyRWwuYXBwZW5kQ2hpbGQoY2hpcCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgY29uc3Qgb3B0aW9uczogVXBncmFkZU9wdGlvbltdID0gYnVpbGRVcGdyYWRlUG9vbCh0aGlzLnVwZ3JhZGVzKTtcbiAgICBmb3IgKGNvbnN0IG9wdCBvZiBvcHRpb25zKSB7XG4gICAgICBjb25zdCBjYXJkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBjYXJkLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGNvbnN0IGNhcmRUaGVtZSA9IGBjYXJkLSR7b3B0LnRhZ0NsYXNzLnJlcGxhY2UoJ3RhZy0nLCAnJyl9YDtcbiAgICAgIGNhcmQuY2xhc3NOYW1lID0gYHVwZ3JhZGUtY2FyZCAke2NhcmRUaGVtZX0gcmFyaXR5LSR7b3B0LnJhcml0eX1gO1xuICAgICAgY2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxzcGFuIGNsYXNzPVwidXBncmFkZS1yYXJpdHkgcmFyaXR5LWJhZGdlLSR7b3B0LnJhcml0eX1cIj4ke29wdC5yYXJpdHlMYWJlbH08L3NwYW4+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ1cGdyYWRlLWljb25cIj48aW1nIHNyYz1cIiR7b3B0Lmljb25JbWd9XCIgYWx0PVwiJHtvcHQudGl0bGV9XCI+PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ1cGdyYWRlLWNhcmQtYm9keVwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ1cGdyYWRlLXRhZy1yb3dcIj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwidXBncmFkZS10YWcgJHtvcHQudGFnQ2xhc3N9XCI+JHtvcHQudGFnfTwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwidXBncmFkZS1zdGF0LXBpbGxcIj4ke29wdC5zdGF0QmFkZ2V9PC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxoMyBjbGFzcz1cInVwZ3JhZGUtdGl0bGVcIj4ke29wdC50aXRsZX08L2gzPlxuICAgICAgICAgIDxwIGNsYXNzPVwidXBncmFkZS1kZXNjXCI+JHtvcHQuZGVzY308L3A+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8c3BhbiBjbGFzcz1cInVwZ3JhZGUtY3RhXCI+XHU3MEI5XHU1MUZCXHU1NDJGXHU3NTI4IFx1MjcyNjwvc3Bhbj5cbiAgICAgIGA7XG4gICAgICBjYXJkLm9uY2xpY2sgPSAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgndXBncmFkZV9waWNrJywgMC43KTtcbiAgICAgICAgdGhpcy51cGdyYWRlcy50YWtlbklkcy5hZGQob3B0LmlkKTtcbiAgICAgICAgdGhpcy51cGdyYWRlcy50YWtlblRpdGxlcy5wdXNoKG9wdC50aXRsZSk7XG4gICAgICAgIG9wdC5hcHBseSgpO1xuICAgICAgICB0aGlzLnVwZ3JhZGVQYW5lbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICAgIGNvbnN0IGxoUG9zID0gdGhpcy5ncmlkVG9Xb3JsZCh0aGlzLmlzbGFuZC5saWdodGhvdXNlUG9zLmNvbCwgdGhpcy5pc2xhbmQubGlnaHRob3VzZVBvcy5yb3cpO1xuICAgICAgICB0aGlzLmxpZ2h0UGFydGljbGVzLnNwYXduUmVmcmFjdGlvbkJ1cnN0KGxoUG9zLngsIGxoUG9zLnksIDB4ZmZlNDg0LCAxNik7XG4gICAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1BvcHVwKHRoaXMuYm9hcmRYICsgdGhpcy5ib2FyZFNpemUgKiAwLjUsIHRoaXMuYm9hcmRZICsgMjYsIGBcdTVERjJcdTZGQzBcdTZEM0JcdTVGM0FcdTUzMTZcdUZGMUEke29wdC50aXRsZX1gLCAnI2ZmZTU4OCcpO1xuICAgICAgICB0aGlzLnNldHVwV2F2ZSh0aGlzLndhdmVJbmRleCArIDEsIGZhbHNlKTtcbiAgICAgICAgdGhpcy5jb21wdXRlTGF5b3V0KCk7XG4gICAgICB9O1xuICAgICAgdGhpcy51cGdyYWRlR3JpZC5hcHBlbmRDaGlsZChjYXJkKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRhbWFnZUxpZ2h0aG91c2UoYW1vdW50OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBsaCA9IHRoaXMuZ3JpZFRvV29ybGQodGhpcy5pc2xhbmQubGlnaHRob3VzZVBvcy5jb2wsIHRoaXMuaXNsYW5kLmxpZ2h0aG91c2VQb3Mucm93KTtcbiAgICBpZiAodGhpcy5zaGllbGRDaGFyZ2VzID4gMCkge1xuICAgICAgdGhpcy5zaGllbGRDaGFyZ2VzIC09IDE7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3NraWxsX3NoaWVsZCcsIDAuNjUpO1xuICAgICAgdGhpcy5idXJzdFJpbmdzLnB1c2goeyB4OiBsaC54LCB5OiBsaC55LCByYWRpdXM6IDEyLCBtYXhSYWRpdXM6IHRoaXMuY2VsbFNpemUgKiAxLjQsIGNvbG9yOiAweGE2ZjdiOCwgbGlmZTogMC40LCBtYXhMaWZlOiAwLjQgfSk7XG4gICAgICB0aGlzLnNwYXduRmxvYXRpbmdQb3B1cChsaC54LCBsaC55IC0gMjYsICdcdTU3MjNcdTUxNDlcdTYyQTRcdTc2RkVcdTYyQjVcdTYzMjFcdUZGMDEnLCAnI2E2ZjdiOCcpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMubGl2ZXMgPSBNYXRoLm1heCgwLCB0aGlzLmxpdmVzIC0gYW1vdW50KTtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ2xpZ2h0aG91c2VfaGl0JywgMC43KTtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgxNTAsIDAuMDEpO1xuICAgIHRoaXMuc3Bhd25GbG9hdGluZ1BvcHVwKGxoLngsIGxoLnkgLSAyNiwgYFx1NzA2Rlx1NTg1NFx1NTNEN1x1ODhBRCAtJHthbW91bnR9YCwgJyNmZjc4NzgnKTtcbiAgICBpZiAodGhpcy5saXZlcyA8PSAwKSB7XG4gICAgICB0aGlzLnRyaWdnZXJFbmRTY3JlZW4oZmFsc2UpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlckVuZFNjcmVlbih2aWN0b3J5OiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSB2aWN0b3J5ID8gJ3ZpY3RvcnknIDogJ2dhbWVvdmVyJztcbiAgICB0aGlzLmVuZFBhbmVsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuXG4gICAgY29uc3QgYmFkZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLWJhZGdlJykhO1xuICAgIGNvbnN0IHRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC10aXRsZScpITtcbiAgICBjb25zdCBkZXNjID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC1kZXNjJykhO1xuICAgIGNvbnN0IHN0YXRXYXZlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXQtd2F2ZScpITtcbiAgICBjb25zdCBzdGF0S2lsbHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhdC1raWxscycpITtcbiAgICBjb25zdCBzdGF0U2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhdC1zY29yZScpITtcbiAgICBjb25zdCBuZXh0QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ25leHQtaXNsYW5kLWJ0bicpITtcbiAgICBjb25zdCByZXN0YXJ0QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlc3RhcnQtYnRuJykhO1xuXG4gICAgY29uc3QgaGFzTmV4dElzbGFuZCA9IHRoaXMuaXNsYW5kSW5kZXggPCBJU0xBTkRTLmxlbmd0aCAtIDE7XG5cbiAgICBpZiAodmljdG9yeSkge1xuICAgICAgYmFkZ2UudGV4dENvbnRlbnQgPSBgJHt0aGlzLmlzbGFuZC5uYW1lfSBcdTAwQjcgXHU3MDZGXHU1ODU0XHU5MUNEXHU3MUMzYDtcbiAgICAgIHRpdGxlLnRleHRDb250ZW50ID0gaGFzTmV4dElzbGFuZCA/ICdcdTVDOUJcdTVDN0ZcdTgyQ0ZcdTkxOTInIDogJ1x1N0ZBNFx1NUM5Qlx1OUVDRVx1NjYwRSc7XG4gICAgICBkZXNjLnRleHRDb250ZW50ID0gaGFzTmV4dElzbGFuZFxuICAgICAgICA/IGBcdTRGNjBcdTYyMTBcdTUyOUZcdTUxRkJcdTkwMDBcdTMwMTAke3RoaXMuaXNsYW5kLmJvc3NEaXNwbGF5TmFtZX1cdTMwMTFcdUZGMENcdTcwQjlcdTRFQUVcdTRFODYke3RoaXMuaXNsYW5kLm5hbWV9XHU3Njg0XHU2QzM4XHU2MDUyXHU3MDZGXHU1ODU0XHVGRjAxXHU0RTBCXHU0RTAwXHU1RUE3XHU1OTMxXHU4NDNEXHU1QzlCXHU1QzdGXHU2QjYzXHU1Rjg1XHU0RjYwXHU1MjREXHU1RjgwXHUzMDAyYFxuICAgICAgICA6ICdcdTRGNjBcdTVERjJcdTVGODFcdTY3MERcdTUxNjhcdTkwRThcdTU2REJcdTVFQTdcdTdGQTRcdTVDOUJcdTVFNzZcdTUxRkJcdThEMjVcdTZERjFcdTZFMEFcdTZGNkVcdTcwNzVcdTAwQjdcdTUyMjlcdTdFRjRcdTU3NjZcdUZGMENcdTY1NzRcdTcyNDdcdTZENzdcdTU3REZcdTkxQ0RcdThGQ0VcdTY2RDlcdTUxNDlcdUZGMDEnO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdpc2xhbmRfY2xlYXInLCAwLjg1KTtcbiAgICAgIG5leHRCdG4uY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWhhc05leHRJc2xhbmQpO1xuICAgICAgcmVzdGFydEJ0bi50ZXh0Q29udGVudCA9ICdcdTkxQ0RcdTZFMjlcdTY3MkNcdTVDOUInO1xuICAgIH0gZWxzZSB7XG4gICAgICBiYWRnZS50ZXh0Q29udGVudCA9IGAke3RoaXMuaXNsYW5kLm5hbWV9IFx1MDBCNyBcdTY2OTdcdTZGNkVcdTU0MUVcdTZDQTFgO1xuICAgICAgdGl0bGUudGV4dENvbnRlbnQgPSAnXHU3MDZGXHU3MDZCXHU2NjgyXHU3MTg0JztcbiAgICAgIGRlc2MudGV4dENvbnRlbnQgPSAnXHU1NjZDXHU1MTQ5XHU1MTdEXHU3QTgxXHU3ODM0XHU0RTg2XHU1MTQ5XHU4REVGXHU5NjMyXHU3RUJGXHUzMDAyXHU1NTg0XHU3NTI4XHU5NjNGXHU2Rjg4XHU2MjgwXHU4MEZEXHU0RTBFXHU5NTVDXHU3MjQ3XHU2Mjk4XHU1QzA0XHU3RUM0XHU1NDA4XHVGRjBDXHU1MThEXHU2QjIxXHU3MEI5XHU3MUMzXHU3MDZGXHU1ODU0XHU1NDI3XHVGRjAxJztcbiAgICAgIG5leHRCdG4uY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICByZXN0YXJ0QnRuLnRleHRDb250ZW50ID0gJ1x1NTE4RFx1NkIyMVx1NUI4OFx1NTM2Qic7XG4gICAgfVxuXG4gICAgc3RhdFdhdmUudGV4dENvbnRlbnQgPSBgJHt0aGlzLndhdmVJbmRleCArIDF9IC8gJHt0aGlzLmlzbGFuZC53YXZlcy5sZW5ndGh9YDtcbiAgICBzdGF0S2lsbHMudGV4dENvbnRlbnQgPSBgJHt0aGlzLmtpbGxzfWA7XG4gICAgc3RhdFNjb3JlLnRleHRDb250ZW50ID0gYCR7dGhpcy5zY29yZX1gO1xuXG4gICAgY29uc3QgY2xlYXJlZFNldCA9IG5ldyBTZXQ8SXNsYW5kSWQ+KHRoaXMuc2F2ZVJlY29yZC5jbGVhcmVkSXNsYW5kcyk7XG4gICAgaWYgKHZpY3RvcnkpIGNsZWFyZWRTZXQuYWRkKHRoaXMuaXNsYW5kLmlkKTtcbiAgICBjb25zdCBwcmV2SXNsYW5kQmVzdCA9IHRoaXMuc2F2ZVJlY29yZC5pc2xhbmRCZXN0U2NvcmVzW3RoaXMuaXNsYW5kLmlkXSA/PyAwO1xuXG4gICAgdGhpcy5zYXZlUmVjb3JkID0ge1xuICAgICAgc2NoZW1hVmVyc2lvbjogMixcbiAgICAgIGJlc3RTY29yZTogTWF0aC5tYXgodGhpcy5zYXZlUmVjb3JkLmJlc3RTY29yZSwgdGhpcy5zY29yZSksXG4gICAgICBiZXN0V2F2ZTogTWF0aC5tYXgodGhpcy5zYXZlUmVjb3JkLmJlc3RXYXZlLCB0aGlzLndhdmVJbmRleCArIDEpLFxuICAgICAgdmljdG9yaWVzOiB0aGlzLnNhdmVSZWNvcmQudmljdG9yaWVzICsgKHZpY3RvcnkgPyAxIDogMCksXG4gICAgICBjbGVhcmVkSXNsYW5kczogQXJyYXkuZnJvbShjbGVhcmVkU2V0KSxcbiAgICAgIGlzbGFuZEJlc3RTY29yZXM6IHtcbiAgICAgICAgLi4udGhpcy5zYXZlUmVjb3JkLmlzbGFuZEJlc3RTY29yZXMsXG4gICAgICAgIFt0aGlzLmlzbGFuZC5pZF06IE1hdGgubWF4KHByZXZJc2xhbmRCZXN0LCB0aGlzLnNjb3JlKSxcbiAgICAgIH0sXG4gICAgfTtcbiAgICB0aGlzLnJlZnJlc2hCZXN0UmVjb3JkQmFkZ2UoKTtcbiAgICB2b2lkIHNhdmVSZWNvcmRzKHRoaXMuc2F2ZVJlY29yZCk7XG4gIH1cblxuICBwcml2YXRlIGRlc3Ryb3lFbmVteShpZHg6IG51bWJlciwgX2tpbGxlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IGUgPSB0aGlzLmVuZW1pZXNbaWR4XTtcbiAgICBlLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgZS5ocEJhckJnLmRlc3Ryb3koKTtcbiAgICBlLmhwQmFyRmlsbC5kZXN0cm95KCk7XG4gICAgdGhpcy5lbmVtaWVzLnNwbGljZShpZHgsIDEpO1xuICB9XG5cbiAgcHJpdmF0ZSByZXN0b3JlRW5lbXlUaW50KGU6IEVuZW15RW50aXR5KTogdm9pZCB7XG4gICAgaWYgKGUuZnJvemVuVGltZXIgPiAwIHx8IGUuZnJvc3RUaW1lciA+IDApIHtcbiAgICAgIGUuc3ByaXRlLnNldFRpbnQoMHg3YmU5ZmYpLnNldFRpbnRNb2RlKFBoYXNlci5UaW50TW9kZXMuTVVMVElQTFkpO1xuICAgIH0gZWxzZSB7XG4gICAgICBlLnNwcml0ZS5jbGVhclRpbnQoKS5zZXRUaW50TW9kZShQaGFzZXIuVGludE1vZGVzLk1VTFRJUExZKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUVuZW15VmlzdWFsVHJhbnNmb3JtKGU6IEVuZW15RW50aXR5KTogdm9pZCB7XG4gICAgY29uc3QgcGF0aCA9IHRoaXMuaXNsYW5kLmVuZW15UGF0aDtcbiAgICBjb25zdCBtYXhJZHggPSBwYXRoLmxlbmd0aCAtIDE7XG4gICAgY29uc3QgY2xhbXBlZCA9IE1hdGgubWF4KDAsIE1hdGgubWluKG1heElkeCwgZS5wYXRoSW5kZXgpKTtcbiAgICBjb25zdCBpMCA9IE1hdGguZmxvb3IoY2xhbXBlZCk7XG4gICAgY29uc3QgaTEgPSBNYXRoLm1pbihtYXhJZHgsIGkwICsgMSk7XG4gICAgY29uc3QgZnJhYyA9IGNsYW1wZWQgLSBpMDtcbiAgICBjb25zdCBwMCA9IHBhdGhbaTBdO1xuICAgIGNvbnN0IHAxID0gcGF0aFtpMV07XG4gICAgY29uc3QgY29sID0gcDAuY29sICsgKHAxLmNvbCAtIHAwLmNvbCkgKiBmcmFjO1xuICAgIGNvbnN0IHJvdyA9IHAwLnJvdyArIChwMS5yb3cgLSBwMC5yb3cpICogZnJhYztcbiAgICBjb25zdCB3cCA9IHRoaXMuZ3JpZFRvV29ybGQoY29sLCByb3cpO1xuXG4gICAgZS5zcHJpdGUuc2V0UG9zaXRpb24od3AueCwgd3AueSk7XG4gICAgY29uc3Qgc2NhbGUgPSAodGhpcy5jZWxsU2l6ZSAqIDEuMjgpIC8gNTEyO1xuICAgIGUuc3ByaXRlLnNldFNjYWxlKHNjYWxlKTtcblxuICAgIGlmIChpMSAhPT0gaTApIHtcbiAgICAgIGNvbnN0IGFuZyA9IE1hdGguYXRhbjIocDEucm93IC0gcDAucm93LCBwMS5jb2wgLSBwMC5jb2wpO1xuICAgICAgZS5zcHJpdGUuc2V0Um90YXRpb24oYW5nICsgTWF0aC5QSSAqIDAuNSk7XG4gICAgfVxuXG4gICAgY29uc3QgYmFyVyA9IE1hdGgubWF4KDI4LCB0aGlzLmNlbGxTaXplICogMC41Mik7XG4gICAgZS5ocEJhckJnLnNldFBvc2l0aW9uKHdwLngsIHdwLnkgLSB0aGlzLmNlbGxTaXplICogMC40KS5zZXRTaXplKGJhclcsIDUpO1xuICAgIGNvbnN0IHJhdGlvID0gTWF0aC5tYXgoMCwgZS5ocCAvIGUubWF4SHApO1xuICAgIGUuaHBCYXJGaWxsLnNldFBvc2l0aW9uKHdwLnggLSBiYXJXICogMC41ICsgMSwgd3AueSAtIHRoaXMuY2VsbFNpemUgKiAwLjQpLnNldFNpemUoKGJhclcgLSAyKSAqIHJhdGlvLCAzKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQm9zc1Zpc3VhbFRyYW5zZm9ybSgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuYm9zcykgcmV0dXJuO1xuICAgIGNvbnN0IGIgPSB0aGlzLmJvc3M7XG4gICAgY29uc3Qgd3AgPSB0aGlzLmdyaWRUb1dvcmxkKGIuY29sLCBiLnJvdyk7XG4gICAgYi5zcHJpdGUuc2V0UG9zaXRpb24od3AueCwgd3AueSk7XG5cbiAgICBsZXQgc2NhbGVGYWN0b3IgPSAyLjI1O1xuICAgIGxldCBiYXNlUm90ID0gMDtcbiAgICBpZiAoYi5raW5kID09PSAndGlkZV9jcmFiX2tpbmcnKSB7XG4gICAgICBzY2FsZUZhY3RvciA9IDEuOTtcbiAgICAgIGJhc2VSb3QgPSAtTWF0aC5QSSAqIDAuNTsgLy8gdGlkZV9jcmFiIGZhY2VzIFVQIGluIHNvdXJjZSBmcmFtZXMgLT4gcm90YXRlIC05MCBkZWcgdG8gZmFjZSBXZXN0XG4gICAgfSBlbHNlIGlmIChiLmtpbmQgPT09ICdyZWVmX2ZpZW5kJykge1xuICAgICAgc2NhbGVGYWN0b3IgPSAyLjA1O1xuICAgIH0gZWxzZSBpZiAoYi5raW5kID09PSAnZWNsaXBzZV93cmFpdGgnKSB7XG4gICAgICBzY2FsZUZhY3RvciA9IDIuOTU7XG4gICAgfVxuXG4gICAgYi5zcHJpdGUuc2V0U2NhbGUoKHRoaXMuY2VsbFNpemUgKiBzY2FsZUZhY3RvcikgLyA1MTIpO1xuICAgIGIuc3ByaXRlLnNldFJvdGF0aW9uKGJhc2VSb3QgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWRUaW1lICogMikgKiAwLjA2KTtcblxuICAgIGZvciAoY29uc3QgcHQgb2YgYi53ZWFrUG9pbnRzKSB7XG4gICAgICBjb25zdCBweCA9IHdwLnggKyBwdC5vZmZzZXRDb2wgKiB0aGlzLmNlbGxTaXplO1xuICAgICAgY29uc3QgcHkgPSB3cC55ICsgcHQub2Zmc2V0Um93ICogdGhpcy5jZWxsU2l6ZTtcbiAgICAgIHB0LnJpbmcuc2V0UG9zaXRpb24ocHgsIHB5KTtcbiAgICAgIHB0LmNvcmUuc2V0UG9zaXRpb24ocHgsIHB5KTtcbiAgICAgIGNvbnN0IGFjdGl2ZSA9IHB0LmNvb2xkb3duIDw9IDA7XG4gICAgICBwdC5yaW5nLnNldFZpc2libGUoYWN0aXZlKTtcbiAgICAgIHB0LmNvcmUuc2V0VmlzaWJsZShhY3RpdmUpO1xuICAgICAgaWYgKGFjdGl2ZSkge1xuICAgICAgICBjb25zdCBwdWxzZSA9IDEgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWRUaW1lICogNyArIHB0LmlkKSAqIDAuMTQgKyBwdC5jaGFyZ2UgKiAwLjI1O1xuICAgICAgICBwdC5yaW5nLnNldFNjYWxlKHB1bHNlKTtcbiAgICAgICAgcHQuY29yZS5zZXRGaWxsU3R5bGUocHQuY2hhcmdlID4gMC41ID8gMHhmZmZmZmYgOiAweGZmNjZlMCwgMSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkZsb2F0aW5nUG9wdXAoeDogbnVtYmVyLCB5OiBudW1iZXIsIGxhYmVsOiBzdHJpbmcsIGNvbG9yOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCB0ZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHgsIHksIGxhYmVsLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IFwiJ1NwZWN0cmFsVGl0bGUnLCAnV2VuUXVhbllpIFplbiBIZWknLCAnUGluZ0ZhbmcgU0MnLCBzYW5zLXNlcmlmXCIsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcixcbiAgICAgICAgc3Ryb2tlOiAnIzA3MGQxYicsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDI2KTtcbiAgICB0aGlzLnBvcHVwcy5wdXNoKHsgdGV4dCwgdnk6IC0zNCwgbGlmZTogMC43MiwgbWF4TGlmZTogMC43MiB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQmVhbXNBbmRWZngoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHQgPSB0aGlzLmVsYXBzZWRUaW1lO1xuICAgIGNvbnN0IHBhbCA9IHRoaXMuaXNsYW5kLnBhbGV0dGU7XG4gICAgY29uc3Qgb3ZlcmRyaXZlID0gdGhpcy5za2lsbFN0YXRlcy5vdmVyZHJpdmUuYWN0aXZlUmVtYWluaW5nID4gMDtcbiAgICBjb25zdCBzaGllbGRBY3RpdmUgPSB0aGlzLnNraWxsU3RhdGVzLnNoaWVsZC5hY3RpdmVSZW1haW5pbmcgPiAwO1xuXG4gICAgLy8gMS4gUGFwZXItY3V0IFNoYWRvdyBUaWRlICYgU2hyaW5raW5nIFNhZmUgWm9uZSB0aWxlc1xuICAgIGNvbnN0IHRnID0gdGhpcy50aWRlR3JhcGhpY3M7XG4gICAgdGcuY2xlYXIoKTtcbiAgICBjb25zdCByZW5kZXJTaGFkb3dTZXQgPSBuZXcgU2V0PHN0cmluZz4oWy4uLnRoaXMuc2hhZG93VGlsZXMsIC4uLnRoaXMuc2FmZVpvbmVUaWxlc10pO1xuICAgIGZvciAoY29uc3Qga2V5IG9mIHJlbmRlclNoYWRvd1NldCkge1xuICAgICAgY29uc3QgW2NzLCByc10gPSBrZXkuc3BsaXQoJywnKS5tYXAoTnVtYmVyKTtcbiAgICAgIGNvbnN0IHggPSB0aGlzLmJvYXJkWCArIGNzICogdGhpcy5jZWxsU2l6ZSArIDQ7XG4gICAgICBjb25zdCB5ID0gdGhpcy5ib2FyZFkgKyBycyAqIHRoaXMuY2VsbFNpemUgKyA0O1xuICAgICAgY29uc3QgdyA9IHRoaXMuY2VsbFNpemUgLSA4O1xuICAgICAgY29uc3QgaXNTaHJpbmsgPSB0aGlzLnNhZmVab25lVGlsZXMuaGFzKGtleSk7XG4gICAgICBjb25zdCBhbHBoYSA9IChpc1NocmluayA/IDAuNTQgOiAwLjQ0KSArIE1hdGguc2luKHQgKiAzLjUgKyBjcyArIHJzKSAqIDAuMTtcbiAgICAgIHRnLmZpbGxTdHlsZSgweDA1MDIxMiwgMC40NSk7XG4gICAgICB0Zy5maWxsUm91bmRlZFJlY3QoeCArIDIsIHkgKyAzLCB3LCB3LCAxMCk7XG4gICAgICB0Zy5maWxsU3R5bGUoaXNTaHJpbmsgPyAweDFlMDczMCA6IHBhbC50aWRlRm9nLCBhbHBoYSk7XG4gICAgICB0Zy5maWxsUm91bmRlZFJlY3QoeCwgeSwgdywgdywgMTApO1xuICAgICAgdGcubGluZVN0eWxlKDEuNCwgaXNTaHJpbmsgPyAweGQ5NjZmZiA6IDB4OWI3NWZmLCAwLjQpO1xuICAgICAgdGcuc3Ryb2tlQ2lyY2xlKHggKyB3ICogMC41LCB5ICsgdyAqIDAuNSwgdyAqICgwLjI4ICsgTWF0aC5zaW4odCAqIDIuNiArIGNzKSAqIDAuMDQpKTtcbiAgICAgIHRnLmxpbmVTdHlsZSgyLCBpc1NocmluayA/IDB4YzAzZGZmIDogcGFsLnRpZGVSaW5nLCAwLjcyKTtcbiAgICAgIHRnLnN0cm9rZVJvdW5kZWRSZWN0KHgsIHksIHcsIHcsIDEwKTtcbiAgICB9XG5cbiAgICAvLyAyLiBXYXJtIEFtYmllbnQgSWxsdW1pbmF0aW9uIEhhbG9zXG4gICAgbGV0IGdsb3dJZHggPSAwO1xuICAgIGNvbnN0IHBsYWNlR2xvdyA9ICh4OiBudW1iZXIsIHk6IG51bWJlciwgcmFkaXVzUHg6IG51bWJlciwgdGludDogbnVtYmVyLCBhbHBoYTogbnVtYmVyKTogdm9pZCA9PiB7XG4gICAgICBpZiAoZ2xvd0lkeCA+PSB0aGlzLmFtYmllbnRHbG93UG9vbC5sZW5ndGgpIHJldHVybjtcbiAgICAgIGNvbnN0IGltZyA9IHRoaXMuYW1iaWVudEdsb3dQb29sW2dsb3dJZHgrK107XG4gICAgICBpbWdcbiAgICAgICAgLnNldFBvc2l0aW9uKHgsIHkpXG4gICAgICAgIC5zZXREaXNwbGF5U2l6ZShyYWRpdXNQeCAqIDIsIHJhZGl1c1B4ICogMilcbiAgICAgICAgLnNldFRpbnQodGludClcbiAgICAgICAgLnNldEFscGhhKGFscGhhKVxuICAgICAgICAuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICB9O1xuXG4gICAgY29uc3QgbGhQb3MgPSB0aGlzLmdyaWRUb1dvcmxkKHRoaXMuaXNsYW5kLmxpZ2h0aG91c2VQb3MuY29sLCB0aGlzLmlzbGFuZC5saWdodGhvdXNlUG9zLnJvdyk7XG4gICAgY29uc3QgbGhCcmVhdGggPSAxICsgTWF0aC5zaW4odCAqIDIuNCkgKiAwLjA2O1xuICAgIHBsYWNlR2xvdyhsaFBvcy54LCBsaFBvcy55LCB0aGlzLmNlbGxTaXplICogKG92ZXJkcml2ZSA/IDEuODUgOiAxLjQ1KSAqIGxoQnJlYXRoLCBvdmVyZHJpdmUgPyAweGZmZTQ3YSA6IDB4ZmZiZjU3LCBvdmVyZHJpdmUgPyAwLjQ2IDogMC4zNCk7XG5cbiAgICBpZiAob3ZlcmRyaXZlKSB7XG4gICAgICBwbGFjZUdsb3codGhpcy5heWRhblNwcml0ZS54LCB0aGlzLmF5ZGFuU3ByaXRlLnksIHRoaXMuY2VsbFNpemUgKiAxLjE1LCAweGZmZTY3YSwgMC40Mik7XG4gICAgfVxuXG4gICAgY29uc3QgYmVhbVJlbmRlckxpc3Q6IEFycmF5PHtcbiAgICAgIHgxOiBudW1iZXI7XG4gICAgICB5MTogbnVtYmVyO1xuICAgICAgeDI6IG51bWJlcjtcbiAgICAgIHkyOiBudW1iZXI7XG4gICAgICBzZWc6IEJlYW1TZWdtZW50O1xuICAgICAgcGFsZXR0ZTogUmV0dXJuVHlwZTx0eXBlb2YgZ2V0QmVhbVBhbGV0dGU+O1xuICAgICAgcG93ZXI6IG51bWJlcjtcbiAgICB9PiA9IFtdO1xuXG4gICAgZm9yIChjb25zdCBzZWcgb2YgdGhpcy5jdXJyZW50QmVhbXMpIHtcbiAgICAgIGNvbnN0IHAxID0gdGhpcy5ncmlkVG9Xb3JsZChzZWcuZnJvbUNvbCwgc2VnLmZyb21Sb3cpO1xuICAgICAgY29uc3QgcDIgPSB0aGlzLmdyaWRUb1dvcmxkKHNlZy50b0NvbCwgc2VnLnRvUm93KTtcbiAgICAgIGNvbnN0IHBhbGV0dGUgPSBnZXRCZWFtUGFsZXR0ZShzZWcsIG92ZXJkcml2ZSk7XG4gICAgICBjb25zdCBwb3dlciA9IHNlZy5kYW1hZ2VNdWx0aXBsaWVyICogKG92ZXJkcml2ZSA/IDEuNiA6IDEuMCk7XG4gICAgICBiZWFtUmVuZGVyTGlzdC5wdXNoKHsgeDE6IHAxLngsIHkxOiBwMS55LCB4MjogcDIueCwgeTI6IHAyLnksIHNlZywgcGFsZXR0ZSwgcG93ZXIgfSk7XG5cbiAgICAgIGNvbnN0IHNlZ0xlbiA9IE1hdGguaHlwb3QocDIueCAtIHAxLngsIHAyLnkgLSBwMS55KTtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5taW4oMywgTWF0aC5yb3VuZChzZWdMZW4gLyAodGhpcy5jZWxsU2l6ZSAqIDEuNjUpKSkpO1xuICAgICAgZm9yIChsZXQgcyA9IDE7IHMgPD0gc3RlcHM7IHMrKykge1xuICAgICAgICBjb25zdCBmcmFjID0gcyAvIChzdGVwcyArIDAuNSk7XG4gICAgICAgIHBsYWNlR2xvdyhwMS54ICsgKHAyLnggLSBwMS54KSAqIGZyYWMsIHAxLnkgKyAocDIueSAtIHAxLnkpICogZnJhYywgdGhpcy5jZWxsU2l6ZSAqIDAuOTIsIHBhbGV0dGUuYXVyYSwgMC4yKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAzLiBFbnRpdHkgUGVkZXN0YWxzICYgRHJvcCBTaGFkb3dzXG4gICAgY29uc3QgZWcgPSB0aGlzLmVudGl0eUJhc2VHcmFwaGljcztcbiAgICBlZy5jbGVhcigpO1xuXG4gICAgZWcuZmlsbFN0eWxlKDB4MDQwODE0LCAwLjQyKTtcbiAgICBlZy5maWxsRWxsaXBzZSh0aGlzLmF5ZGFuU3ByaXRlLnggKyAyLCB0aGlzLmF5ZGFuU3ByaXRlLnkgKyB0aGlzLmNlbGxTaXplICogMC4zMiwgdGhpcy5jZWxsU2l6ZSAqIDAuNDgsIHRoaXMuY2VsbFNpemUgKiAwLjE4KTtcblxuICAgIGNvbnN0IGxoUiA9IHRoaXMuY2VsbFNpemUgKiAwLjQzO1xuICAgIGVnLmZpbGxTdHlsZSgweDAzMDcxMiwgMC4zNik7XG4gICAgZWcuZmlsbENpcmNsZShsaFBvcy54ICsgMy41LCBsaFBvcy55ICsgNSwgbGhSICogMS4wNCk7XG4gICAgZWcuZmlsbFN0eWxlKDB4MDYwZDFjLCAwLjQ1KTtcbiAgICBlZy5maWxsQ2lyY2xlKGxoUG9zLnggKyAxLjgsIGxoUG9zLnkgKyAyLjgsIGxoUik7XG4gICAgZWcuZmlsbFN0eWxlKDB4MWIyZDRhLCAwLjk0KTtcbiAgICBlZy5maWxsQ2lyY2xlKGxoUG9zLngsIGxoUG9zLnksIGxoUik7XG4gICAgZWcubGluZVN0eWxlKDEuOCwgMHhmZmQ3NzMsIDAuNzIpO1xuICAgIGVnLnN0cm9rZUNpcmNsZShsaFBvcy54LCBsaFBvcy55LCBsaFIpO1xuICAgIGVnLmxpbmVTdHlsZSgxLjMsIDB4ZmZmNWQ2LCAwLjQ4KTtcbiAgICBlZy5iZWdpblBhdGgoKTtcbiAgICBlZy5hcmMobGhQb3MueCwgbGhQb3MueSwgbGhSIC0gMS41LCBNYXRoLlBJICogMC45LCBNYXRoLlBJICogMS42NSwgZmFsc2UpO1xuICAgIGVnLnN0cm9rZVBhdGgoKTtcblxuICAgIGlmIChzaGllbGRBY3RpdmUpIHtcbiAgICAgIGNvbnN0IGRvbWVSID0gdGhpcy5jZWxsU2l6ZSAqIDIuNCAqICgwLjk4ICsgTWF0aC5zaW4odCAqIDQpICogMC4wMik7XG4gICAgICBlZy5maWxsU3R5bGUoMHhhNmY3YjgsIDAuMDgpO1xuICAgICAgZWcuZmlsbENpcmNsZShsaFBvcy54LCBsaFBvcy55LCBkb21lUik7XG4gICAgICBlZy5saW5lU3R5bGUoMi4yLCAweGE2ZjdiOCwgMC41OCArIE1hdGguc2luKHQgKiA2KSAqIDAuMTUpO1xuICAgICAgZWcuc3Ryb2tlQ2lyY2xlKGxoUG9zLngsIGxoUG9zLnksIGRvbWVSKTtcbiAgICB9XG5cbiAgICBjb25zdCBhY3RpdmVSZWZyYWN0aW9uTm9kZXM6IEFycmF5PHtcbiAgICAgIHg6IG51bWJlcjtcbiAgICAgIHk6IG51bWJlcjtcbiAgICAgIGNvbG9yOiBudW1iZXI7XG4gICAgICBpbnRlbnNpdHk6IG51bWJlcjtcbiAgICAgIGlzU3BsaXR0ZXI6IGJvb2xlYW47XG4gICAgICB0eXBlOiBMZW5zVHlwZTtcbiAgICB9PiA9IFtdO1xuXG4gICAgY29uc3QgbGVuc1IgPSB0aGlzLmNlbGxTaXplICogMC4zODtcbiAgICBmb3IgKGNvbnN0IGxlbnMgb2YgdGhpcy5sZW5zZXMpIHtcbiAgICAgIGNvbnN0IGxwID0gdGhpcy5ncmlkVG9Xb3JsZChsZW5zLmNvbCwgbGVucy5yb3cpO1xuICAgICAgY29uc3QgaXNMaXQgPSB0aGlzLmxpdExlbnNJZHMuaGFzKGxlbnMuaWQpO1xuICAgICAgY29uc3QgbGVuc0NvbG9yID0gZ2V0TGVuc0dsb3dDb2xvcihsZW5zLnR5cGUpO1xuXG4gICAgICBlZy5maWxsU3R5bGUoMHgwMzA3MTIsIDAuMzQpO1xuICAgICAgZWcuZmlsbENpcmNsZShscC54ICsgMy41LCBscC55ICsgNSwgbGVuc1IgKiAxLjA1KTtcbiAgICAgIGVnLmZpbGxTdHlsZSgweDA1MGIxOCwgMC40Mik7XG4gICAgICBlZy5maWxsQ2lyY2xlKGxwLnggKyAxLjgsIGxwLnkgKyAyLjgsIGxlbnNSICogMS4wMSk7XG4gICAgICBlZy5maWxsU3R5bGUoaXNMaXQgPyAweDIyMzg1YyA6IDB4MTgyODQyLCAwLjk1KTtcbiAgICAgIGVnLmZpbGxDaXJjbGUobHAueCwgbHAueSwgbGVuc1IpO1xuICAgICAgZWcubGluZVN0eWxlKDIsIDB4MDcwZTFjLCAwLjU4KTtcbiAgICAgIGVnLmJlZ2luUGF0aCgpO1xuICAgICAgZWcuYXJjKGxwLngsIGxwLnksIGxlbnNSLCAwLjA1LCBNYXRoLlBJICogMC44NSwgZmFsc2UpO1xuICAgICAgZWcuc3Ryb2tlUGF0aCgpO1xuICAgICAgZWcubGluZVN0eWxlKDEuNSwgMHhmZmY1ZGIsIGlzTGl0ID8gMC42MiA6IDAuMzgpO1xuICAgICAgZWcuYmVnaW5QYXRoKCk7XG4gICAgICBlZy5hcmMobHAueCwgbHAueSwgbGVuc1IgLSAxLCBNYXRoLlBJICogMC45NSwgTWF0aC5QSSAqIDEuNzIsIGZhbHNlKTtcbiAgICAgIGVnLnN0cm9rZVBhdGgoKTtcbiAgICAgIGVnLmxpbmVTdHlsZShpc0xpdCA/IDEuOCA6IDEuMiwgbGVuc0NvbG9yLCBpc0xpdCA/IDAuNzggOiAwLjM4KTtcbiAgICAgIGVnLnN0cm9rZUNpcmNsZShscC54LCBscC55LCBsZW5zUiAqIDAuODgpO1xuXG4gICAgICBpZiAoaXNMaXQpIHtcbiAgICAgICAgY29uc3QgaW50ZW5zaXR5ID0gbGVucy50eXBlID09PSAnYW1wbGlmaWVyJyA/IDEuMzUgOiBsZW5zLnR5cGUgPT09ICdzcGxpdHRlcicgPyAxLjIgOiAxLjA7XG4gICAgICAgIGFjdGl2ZVJlZnJhY3Rpb25Ob2Rlcy5wdXNoKHtcbiAgICAgICAgICB4OiBscC54LFxuICAgICAgICAgIHk6IGxwLnksXG4gICAgICAgICAgY29sb3I6IGxlbnNDb2xvcixcbiAgICAgICAgICBpbnRlbnNpdHksXG4gICAgICAgICAgaXNTcGxpdHRlcjogbGVucy50eXBlID09PSAnc3BsaXR0ZXInLFxuICAgICAgICAgIHR5cGU6IGxlbnMudHlwZSxcbiAgICAgICAgfSk7XG4gICAgICAgIGNvbnN0IG5vZGVQdWxzZSA9IDEgKyBNYXRoLnNpbih0ICogNS4yICsgbGVucy5jb2wgKyBsZW5zLnJvdykgKiAwLjA4O1xuICAgICAgICBwbGFjZUdsb3cobHAueCwgbHAueSwgdGhpcy5jZWxsU2l6ZSAqIDEuMTggKiBub2RlUHVsc2UsIGxlbnNDb2xvciwgMC4zNik7XG5cbiAgICAgICAgaWYgKHRoaXMudXBncmFkZXMubm9kZVNjb3JjaERwcyA+IDApIHtcbiAgICAgICAgICBlZy5saW5lU3R5bGUoMS44LCAweGZmN2I0ZCwgMC4zOCArIE1hdGguc2luKHQgKiA2KSAqIDAuMSk7XG4gICAgICAgICAgZWcuc3Ryb2tlQ2lyY2xlKGxwLngsIGxwLnksIHRoaXMuY2VsbFNpemUgKiAxLjE4KTtcbiAgICAgICAgfVxuICAgICAgICBpZiAodGhpcy51cGdyYWRlcy5ub2RlRnJvc3RBdXJhKSB7XG4gICAgICAgICAgZWcubGluZVN0eWxlKDEuOCwgMHg3MGVjZmYsIDAuMzggKyBNYXRoLmNvcyh0ICogNSkgKiAwLjEpO1xuICAgICAgICAgIGVnLnN0cm9rZUNpcmNsZShscC54LCBscC55LCB0aGlzLmNlbGxTaXplICogMS4yOCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICBjb25zdCBhY3RpdmVSZXNvbmF0aW5nQ3J5c3RhbHM6IEFycmF5PHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IGNoYXJnZTogbnVtYmVyIH0+ID0gW107XG4gICAgY29uc3QgY3J5c1IgPSB0aGlzLmNlbGxTaXplICogMC4zOTtcbiAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5jcnlzdGFscykge1xuICAgICAgYy5zcHJpdGUucm90YXRpb24gKz0gZHQgKiAwLjQ1O1xuICAgICAgY29uc3QgZ2xvd0FscGhhID0gYy5jb29sZG93biA+IDAgPyAwLjA3IDogMC4yICsgYy5jaGFyZ2UgKiAwLjUyO1xuICAgICAgYy5yaW5nLnNldEZpbGxTdHlsZSgweGZmZDI2OSwgZ2xvd0FscGhhKTtcblxuICAgICAgY29uc3QgY3AgPSB0aGlzLmdyaWRUb1dvcmxkKGMuY29sLCBjLnJvdyk7XG4gICAgICBjb25zdCBpc0hpdCA9IHRoaXMuYWN0aXZlQ3J5c3RhbENvb3Jkcy5oYXModGlsZUtleShjLmNvbCwgYy5yb3cpKTtcblxuICAgICAgZWcuZmlsbFN0eWxlKDB4MDMwNzEyLCAwLjM1KTtcbiAgICAgIGVnLmZpbGxDaXJjbGUoY3AueCArIDMuMiwgY3AueSArIDQuOCwgY3J5c1IgKiAxLjA0KTtcbiAgICAgIGVnLmZpbGxTdHlsZSgweDFhMmE0NiwgMC45Mik7XG4gICAgICBlZy5maWxsQ2lyY2xlKGNwLngsIGNwLnksIGNyeXNSKTtcbiAgICAgIGVnLmxpbmVTdHlsZSgxLjQsIDB4ZmZmMGM0LCBpc0hpdCA/IDAuNjUgOiAwLjM0KTtcbiAgICAgIGVnLmJlZ2luUGF0aCgpO1xuICAgICAgZWcuYXJjKGNwLngsIGNwLnksIGNyeXNSIC0gMSwgTWF0aC5QSSAqIDAuOTUsIE1hdGguUEkgKiAxLjcyLCBmYWxzZSk7XG4gICAgICBlZy5zdHJva2VQYXRoKCk7XG4gICAgICBlZy5saW5lU3R5bGUoMS40LCAweGZmZDU2ZSwgMC40NSArIGMuY2hhcmdlICogMC40NSk7XG4gICAgICBlZy5zdHJva2VDaXJjbGUoY3AueCwgY3AueSwgY3J5c1IpO1xuXG4gICAgICBpZiAoYy5jb29sZG93biA8PSAwICYmIChpc0hpdCB8fCBjLmNoYXJnZSA+IDAuMDgpKSB7XG4gICAgICAgIGNvbnN0IGNyeXNQdWxzZSA9IDEgKyBNYXRoLnNpbih0ICogNi41KSAqIDAuMDg7XG4gICAgICAgIHBsYWNlR2xvdyhjcC54LCBjcC55LCB0aGlzLmNlbGxTaXplICogKDEuMDUgKyBjLmNoYXJnZSAqIDAuNDUpICogY3J5c1B1bHNlLCAweGZmY2Y2NCwgMC4yNiArIGMuY2hhcmdlICogMC4yNik7XG4gICAgICAgIGlmIChpc0hpdCkge1xuICAgICAgICAgIGFjdGl2ZVJlc29uYXRpbmdDcnlzdGFscy5wdXNoKHsgeDogY3AueCwgeTogY3AueSwgY2hhcmdlOiBjLmNoYXJnZSB9KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIGZvciAobGV0IGkgPSBnbG93SWR4OyBpIDwgdGhpcy5hbWJpZW50R2xvd1Bvb2wubGVuZ3RoOyBpKyspIHtcbiAgICAgIHRoaXMuYW1iaWVudEdsb3dQb29sW2ldLnNldFZpc2libGUoZmFsc2UpO1xuICAgIH1cblxuICAgIC8vIDQuIEJlYW1zXG4gICAgY29uc3QgYmcgPSB0aGlzLmJlYW1HcmFwaGljcztcbiAgICBiZy5jbGVhcigpO1xuXG4gICAgZm9yIChsZXQgaWR4ID0gMDsgaWR4IDwgYmVhbVJlbmRlckxpc3QubGVuZ3RoOyBpZHgrKykge1xuICAgICAgY29uc3QgeyB4MSwgeTEsIHgyLCB5Miwgc2VnLCBwYWxldHRlLCBwb3dlciB9ID0gYmVhbVJlbmRlckxpc3RbaWR4XTtcbiAgICAgIGNvbnN0IGR4ID0geDIgLSB4MTtcbiAgICAgIGNvbnN0IGR5ID0geTIgLSB5MTtcbiAgICAgIGNvbnN0IGxlbiA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICAgIGlmIChsZW4gPCAyKSBjb250aW51ZTtcblxuICAgICAgY29uc3Qgc3BsaXRTY2FsZSA9IHNlZy5pc1NwbGl0Q2hpbGQgPyAwLjg0IDogMS4wO1xuICAgICAgY29uc3QgdGhpY2tuZXNzQm9vc3QgPSBNYXRoLm1pbigyLjAsIDAuOSArIHBvd2VyICogMC4zNSkgKiBzcGxpdFNjYWxlICogKG92ZXJkcml2ZSA/IDEuMjggOiAxLjApO1xuICAgICAgY29uc3Qgc2xvd1B1bHNlID0gMSArIE1hdGguc2luKHQgKiA0LjIgKyBpZHggKiAwLjcpICogMC4wOTtcbiAgICAgIGNvbnN0IGZhc3RQdWxzZSA9IDEgKyBNYXRoLnNpbih0ICogOS41ICsgaWR4ICogMS4xKSAqIDAuMDY7XG5cbiAgICAgIGJnLmxpbmVTdHlsZSgyMiAqIHRoaWNrbmVzc0Jvb3N0ICogc2xvd1B1bHNlLCBwYWxldHRlLmF1cmEsIDAuMTIpO1xuICAgICAgYmcubGluZUJldHdlZW4oeDEsIHkxLCB4MiwgeTIpO1xuICAgICAgYmcubGluZVN0eWxlKDEyLjUgKiB0aGlja25lc3NCb29zdCAqIGZhc3RQdWxzZSwgcGFsZXR0ZS5taWQsIDAuMjUpO1xuICAgICAgYmcubGluZUJldHdlZW4oeDEsIHkxLCB4MiwgeTIpO1xuICAgICAgYmcubGluZVN0eWxlKDUuNiAqIHRoaWNrbmVzc0Jvb3N0LCBwYWxldHRlLm1pZCwgMC41Nik7XG4gICAgICBiZy5saW5lQmV0d2Vlbih4MSwgeTEsIHgyLCB5Mik7XG4gICAgICBiZy5saW5lU3R5bGUoMi4yICogdGhpY2tuZXNzQm9vc3QsIHBhbGV0dGUuY29yZSwgMC45NCk7XG4gICAgICBiZy5saW5lQmV0d2Vlbih4MSwgeTEsIHgyLCB5Mik7XG5cbiAgICAgIGNvbnN0IHV4ID0gZHggLyBsZW47XG4gICAgICBjb25zdCB1eSA9IGR5IC8gbGVuO1xuICAgICAgY29uc3QgbnggPSAtdXk7XG4gICAgICBjb25zdCBueSA9IHV4O1xuICAgICAgY29uc3Qgd2F2ZVN0ZXBzID0gNztcbiAgICAgIGNvbnN0IHdhdmVBbXAgPSAyLjQgKiB0aGlja25lc3NCb29zdDtcbiAgICAgIGJnLmxpbmVTdHlsZSgxLjM1ICogdGhpY2tuZXNzQm9vc3QsIHBhbGV0dGUuc3BhcmssIDAuNDUpO1xuICAgICAgYmcuYmVnaW5QYXRoKCk7XG4gICAgICBmb3IgKGxldCBzID0gMDsgcyA8PSB3YXZlU3RlcHM7IHMrKykge1xuICAgICAgICBjb25zdCBmcmFjID0gcyAvIHdhdmVTdGVwcztcbiAgICAgICAgY29uc3QgZW52ID0gTWF0aC5zaW4oZnJhYyAqIE1hdGguUEkpO1xuICAgICAgICBjb25zdCBvZmYgPSBNYXRoLnNpbihmcmFjICogOS41IC0gdCAqIDExICsgaWR4ICogMS43KSAqIHdhdmVBbXAgKiBlbnY7XG4gICAgICAgIGNvbnN0IHd4ID0geDEgKyBkeCAqIGZyYWMgKyBueCAqIG9mZjtcbiAgICAgICAgY29uc3Qgd3kgPSB5MSArIGR5ICogZnJhYyArIG55ICogb2ZmO1xuICAgICAgICBpZiAocyA9PT0gMCkgYmcubW92ZVRvKHd4LCB3eSk7XG4gICAgICAgIGVsc2UgYmcubGluZVRvKHd4LCB3eSk7XG4gICAgICB9XG4gICAgICBiZy5zdHJva2VQYXRoKCk7XG5cbiAgICAgIGNvbnN0IHB1bHNlQ291bnQgPSBsZW4gPiB0aGlzLmNlbGxTaXplICogMi4yID8gMyA6IDI7XG4gICAgICBjb25zdCBzcGVlZCA9IDEuMTUgKyBNYXRoLm1pbigwLjY1LCBwb3dlciAqIDAuMjIpO1xuICAgICAgZm9yIChsZXQgcCA9IDA7IHAgPCBwdWxzZUNvdW50OyBwKyspIHtcbiAgICAgICAgY29uc3QgcGhhc2UgPSAodCAqIHNwZWVkICsgcCAvIHB1bHNlQ291bnQgKyBpZHggKiAwLjE5KSAlIDE7XG4gICAgICAgIGNvbnN0IHB4ID0geDEgKyBkeCAqIHBoYXNlO1xuICAgICAgICBjb25zdCBweSA9IHkxICsgZHkgKiBwaGFzZTtcbiAgICAgICAgY29uc3QgdGFpbExlbiA9IE1hdGgubWluKDE4LCBsZW4gKiAwLjEyKSAqIHRoaWNrbmVzc0Jvb3N0O1xuICAgICAgICBjb25zdCBwQWxwaGEgPSBNYXRoLnNpbihwaGFzZSAqIE1hdGguUEkpO1xuICAgICAgICBpZiAocEFscGhhID4gMC4wNSkge1xuICAgICAgICAgIGJnLmxpbmVTdHlsZSgzLjQgKiB0aGlja25lc3NCb29zdCwgcGFsZXR0ZS5jb3JlLCBwQWxwaGEgKiAwLjc1KTtcbiAgICAgICAgICBiZy5saW5lQmV0d2VlbihweCAtIHV4ICogdGFpbExlbiwgcHkgLSB1eSAqIHRhaWxMZW4sIHB4ICsgdXggKiAodGFpbExlbiAqIDAuMzUpLCBweSArIHV5ICogKHRhaWxMZW4gKiAwLjM1KSk7XG4gICAgICAgICAgYmcuZmlsbFN0eWxlKHBhbGV0dGUuY29yZSwgcEFscGhhICogMC45Mik7XG4gICAgICAgICAgYmcuZmlsbENpcmNsZShweCwgcHksIDIuOCAqIHRoaWNrbmVzc0Jvb3N0KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IGVtaXR0ZXJQdWxzZSA9IDEgKyBNYXRoLnNpbih0ICogNS4yKSAqIDAuMTtcbiAgICBiZy5maWxsU3R5bGUoMHhmZmQyNjksIDAuMjIpO1xuICAgIGJnLmZpbGxDaXJjbGUobGhQb3MueCwgbGhQb3MueSwgMTYgKiBlbWl0dGVyUHVsc2UpO1xuICAgIGRyYXdTdGFyYnVyc3QoYmcsIGxoUG9zLngsIGxoUG9zLnksIDE2ICogZW1pdHRlclB1bHNlLCAzLjYsIDgsIHQgKiAwLjQ1LCAweGZmZjVkNCwgMC43Mik7XG4gICAgYmcuZmlsbFN0eWxlKDB4ZmZmZmZmLCAwLjkpO1xuICAgIGJnLmZpbGxDaXJjbGUobGhQb3MueCwgbGhQb3MueSwgNC4yKTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgYWN0aXZlUmVmcmFjdGlvbk5vZGVzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBub2RlID0gYWN0aXZlUmVmcmFjdGlvbk5vZGVzW2ldO1xuICAgICAgY29uc3QgblB1bHNlID0gMSArIE1hdGguc2luKHQgKiA2LjQgKyBpICogMS4zKSAqIDAuMTI7XG4gICAgICBjb25zdCBzdGFyUiA9IChub2RlLmlzU3BsaXR0ZXIgPyAxNS41IDogbm9kZS50eXBlID09PSAnYW1wbGlmaWVyJyA/IDE3IDogMTMuNSkgKiBuUHVsc2U7XG4gICAgICBiZy5maWxsU3R5bGUobm9kZS5jb2xvciwgMC4yMik7XG4gICAgICBiZy5maWxsQ2lyY2xlKG5vZGUueCwgbm9kZS55LCBzdGFyUiAqIDAuODUpO1xuICAgICAgZHJhd1N0YXJidXJzdChiZywgbm9kZS54LCBub2RlLnksIHN0YXJSLCBzdGFyUiAqIDAuMjIsIG5vZGUuaXNTcGxpdHRlciA/IDYgOiA0LCB0ICogMC45ICsgaSwgMHhmZmZmZmYsIDAuODIpO1xuICAgICAgZHJhd1N0YXJidXJzdChiZywgbm9kZS54LCBub2RlLnksIHN0YXJSICogMC43Miwgc3RhclIgKiAwLjE4LCA0LCAtdCAqIDAuNjUgKyBNYXRoLlBJICogMC4yNSArIGksIG5vZGUuY29sb3IsIDAuNjUpO1xuICAgICAgYmcuZmlsbFN0eWxlKDB4ZmZmZmZmLCAwLjk0KTtcbiAgICAgIGJnLmZpbGxDaXJjbGUobm9kZS54LCBub2RlLnksIDMuNSk7XG4gICAgfVxuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBhY3RpdmVSZXNvbmF0aW5nQ3J5c3RhbHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHJjID0gYWN0aXZlUmVzb25hdGluZ0NyeXN0YWxzW2ldO1xuICAgICAgY29uc3QgclB1bHNlID0gMSArIE1hdGguc2luKHQgKiA4ICsgaSkgKiAwLjE0O1xuICAgICAgY29uc3Qgc3RhclIgPSAoMTEgKyByYy5jaGFyZ2UgKiA5KSAqIHJQdWxzZTtcbiAgICAgIGRyYXdTdGFyYnVyc3QoYmcsIHJjLngsIHJjLnksIHN0YXJSLCBzdGFyUiAqIDAuMjQsIDQsIHQgKiAxLjEgKyBpLCAweGZmZjdkMSwgMC43OCk7XG4gICAgICBkcmF3U3RhcmJ1cnN0KGJnLCByYy54LCByYy55LCBzdGFyUiAqIDAuNjUsIHN0YXJSICogMC4xOCwgNCwgLXQgKiAwLjggKyBNYXRoLlBJICogMC4yNSwgMHhmZmQyNjksIDAuNik7XG4gICAgfVxuXG4gICAgLy8gNS4gUGFydGljbGVzXG4gICAgdGhpcy5saWdodFBhcnRpY2xlcy5lbWl0QmVhbU1vdGVzKGR0LCBiZWFtUmVuZGVyTGlzdCk7XG4gICAgdGhpcy5saWdodFBhcnRpY2xlcy5lbWl0UmVmcmFjdGlvbkFtYmllbnQoZHQsIGFjdGl2ZVJlZnJhY3Rpb25Ob2Rlcyk7XG4gICAgdGhpcy5saWdodFBhcnRpY2xlcy5lbWl0Q3J5c3RhbFJlc29uYW5jZShkdCwgYWN0aXZlUmVzb25hdGluZ0NyeXN0YWxzKTtcbiAgICB0aGlzLmxpZ2h0UGFydGljbGVzLnVwZGF0ZUFuZFJlbmRlcihkdCwgdCwgdGhpcy5wYXJ0aWNsZUdyYXBoaWNzKTtcblxuICAgIC8vIDYuIEJ1cnN0IFJpbmdzICYgUG9wdXBzXG4gICAgY29uc3QgdmcgPSB0aGlzLnZmeEdyYXBoaWNzO1xuICAgIHZnLmNsZWFyKCk7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMuYnVyc3RSaW5ncy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgciA9IHRoaXMuYnVyc3RSaW5nc1tpXTtcbiAgICAgIHIubGlmZSAtPSBkdDtcbiAgICAgIGlmIChyLmxpZmUgPD0gMCkge1xuICAgICAgICB0aGlzLmJ1cnN0UmluZ3Muc3BsaWNlKGksIDEpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHAgPSAxIC0gci5saWZlIC8gci5tYXhMaWZlO1xuICAgICAgY29uc3QgY3VyUiA9IHIucmFkaXVzICsgKHIubWF4UmFkaXVzIC0gci5yYWRpdXMpICogcDtcbiAgICAgIHZnLmxpbmVTdHlsZSg0ICogKDEgLSBwKSwgci5jb2xvciwgKDEgLSBwKSAqIDAuOSk7XG4gICAgICB2Zy5zdHJva2VDaXJjbGUoci54LCByLnksIGN1clIpO1xuICAgICAgdmcuZmlsbFN0eWxlKHIuY29sb3IsICgxIC0gcCkgKiAwLjE4KTtcbiAgICAgIHZnLmZpbGxDaXJjbGUoci54LCByLnksIGN1clIpO1xuICAgIH1cblxuICAgIGZvciAobGV0IGkgPSB0aGlzLnBvcHVwcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcG9wID0gdGhpcy5wb3B1cHNbaV07XG4gICAgICBwb3AubGlmZSAtPSBkdDtcbiAgICAgIGlmIChwb3AubGlmZSA8PSAwKSB7XG4gICAgICAgIHBvcC50ZXh0LmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5wb3B1cHMuc3BsaWNlKGksIDEpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIHBvcC50ZXh0LnkgKz0gcG9wLnZ5ICogZHQ7XG4gICAgICBwb3AudGV4dC5zZXRBbHBoYShNYXRoLm1pbigxLCBwb3AubGlmZSAvIChwb3AubWF4TGlmZSAqIDAuNDUpKSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVIdWRUZXh0cygpOiB2b2lkIHtcbiAgICBjb25zdCBjZmcgPSB0aGlzLmlzbGFuZC53YXZlc1t0aGlzLndhdmVJbmRleF07XG4gICAgdGhpcy5odWRXYXZlVGV4dC5zZXRUZXh0KGAke3RoaXMuaXNsYW5kLm5hbWV9IFx1MDBCNyAke2NmZy53YXZlfS8ke3RoaXMuaXNsYW5kLndhdmVzLmxlbmd0aH1gKTtcbiAgICB0aGlzLmh1ZExpdmVzVGV4dC5zZXRUZXh0KFxuICAgICAgdGhpcy5zaGllbGRDaGFyZ2VzID4gMCA/IGBcdTI3NjQgJHt0aGlzLmxpdmVzfS8ke3RoaXMubWF4TGl2ZXN9IFx1RDgzRFx1REVFMSR7dGhpcy5zaGllbGRDaGFyZ2VzfWAgOiBgXHUyNzY0ICR7dGhpcy5saXZlc30vJHt0aGlzLm1heExpdmVzfWBcbiAgICApO1xuICAgIHRoaXMuaHVkU2NvcmVUZXh0LnNldFRleHQoYFx1NzlFRlx1NTIwNiAke3RoaXMuc2NvcmV9YCk7XG4gICAgdGhpcy5odWRFbmVyZ3lUZXh0LnNldFRleHQoYFx1MjZBMVx1NjI5OFx1NUMwNCAke3RoaXMudXBncmFkZXMubWF4RW5lcmd5fWApO1xuXG4gICAgaWYgKGNmZy5pc1dhcm11cCkge1xuICAgICAgY29uc3QgcGN0ID0gTWF0aC5yb3VuZCgodGhpcy5jcnlzdGFsc1swXT8uY2hhcmdlID8/IDApICogMTAwKTtcbiAgICAgIHRoaXMuaHVkT2JqZWN0aXZlVGV4dC5zZXRUZXh0KGAke2NmZy5zdWJ0aXRsZX0gKCR7cGN0fSUpYCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuaHVkT2JqZWN0aXZlVGV4dC5zZXRUZXh0KGNmZy5zdWJ0aXRsZSk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMudGlkZVB1cmlmaWVkVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLmh1ZFRpZGVUZXh0LnNldFRleHQoYFx1MjcyOCBcdTY2OTdcdTVGNzFcdTUxQzBcdTUzMTY6ICR7TWF0aC5jZWlsKHRoaXMudGlkZVB1cmlmaWVkVGltZXIpfXNgKS5zZXRDb2xvcignI2E4ZjhiYScpLnNldFZpc2libGUodHJ1ZSk7XG4gICAgfSBlbHNlIGlmIChjZmcuaGFzVGlkZUV2ZW50KSB7XG4gICAgICBjb25zdCBsYWJlbCA9IGNmZy5zaHJpbmtTYWZlWm9uZSA/ICdcdUQ4M0NcdURGMEEgXHU3RjI5XHU1NzA4XHU2RjZFXHU2QzUwJyA6ICdcdUQ4M0NcdURGMEEgXHU2RjZFXHU2QzUwXHU1M0Q4XHU1MzE2JztcbiAgICAgIHRoaXMuaHVkVGlkZVRleHQuc2V0VGV4dChgJHtsYWJlbH06ICR7TWF0aC5jZWlsKHRoaXMudGlkZUNvdW50ZG93bil9c2ApLnNldENvbG9yKCcjOWZkOGZmJykuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5odWRUaWRlVGV4dC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5ib3NzKSB7XG4gICAgICB0aGlzLmh1ZEJvc3NCYXJCZy5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgdGhpcy5odWRCb3NzQmFyRmlsbC5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgdGhpcy5odWRCb3NzTGFiZWwuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgIHRoaXMuaHVkQm9zc0xhYmVsLnNldFRleHQoYCR7dGhpcy5ib3NzLm5hbWV9ICR7TWF0aC5jZWlsKHRoaXMuYm9zcy5ocCl9LyR7dGhpcy5ib3NzLm1heEhwfWApO1xuICAgICAgdGhpcy5odWRCb3NzQmFyRmlsbC5zZXRTaXplKDI3NiAqIE1hdGgubWF4KDAsIHRoaXMuYm9zcy5ocCAvIHRoaXMuYm9zcy5tYXhIcCksIDEwKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5odWRCb3NzQmFyQmcuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB0aGlzLmh1ZEJvc3NCYXJGaWxsLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgdGhpcy5odWRCb3NzTGFiZWwuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWdpc3RlcldpbmRvd0dhbWVIYW5kbGUoKTogdm9pZCB7XG4gICAgY29uc3Qgc2VsZiA9IHRoaXM7XG4gICAgd2luZG93LmdhbWUgPSB7XG4gICAgICBnZXQgc3RhdGUoKSB7XG4gICAgICAgIHJldHVybiB7XG4gICAgICAgICAgc2NyZWVuOiBzZWxmLnNjcmVlbixcbiAgICAgICAgICBpc2xhbmRJZDogc2VsZi5pc2xhbmQuaWQsXG4gICAgICAgICAgaXNsYW5kTmFtZTogc2VsZi5pc2xhbmQubmFtZSxcbiAgICAgICAgICBpc2xhbmRJbmRleDogc2VsZi5pc2xhbmRJbmRleCxcbiAgICAgICAgICBtYXhJc2xhbmRzOiBJU0xBTkRTLmxlbmd0aCxcbiAgICAgICAgICB3YXZlOiBzZWxmLndhdmVJbmRleCArIDEsXG4gICAgICAgICAgbWF4V2F2ZXM6IHNlbGYuaXNsYW5kLndhdmVzLmxlbmd0aCxcbiAgICAgICAgICBzY29yZTogc2VsZi5zY29yZSxcbiAgICAgICAgICBsaXZlczogc2VsZi5saXZlcyxcbiAgICAgICAgICBtYXhMaXZlczogc2VsZi5tYXhMaXZlcyxcbiAgICAgICAgICBzaGllbGRDaGFyZ2VzOiBzZWxmLnNoaWVsZENoYXJnZXMsXG4gICAgICAgICAga2lsbHM6IHNlbGYua2lsbHMsXG4gICAgICAgICAgYmVhbUVuZXJneUNhcDogc2VsZi51cGdyYWRlcy5tYXhFbmVyZ3ksXG4gICAgICAgICAgdGlkZUFjdGl2ZTogc2VsZi5zaGFkb3dUaWxlcy5zaXplID4gMCB8fCBzZWxmLnNhZmVab25lVGlsZXMuc2l6ZSA+IDAsXG4gICAgICAgICAgc2FmZVpvbmVJbnNldDogc2VsZi5zYWZlWm9uZUluc2V0LFxuICAgICAgICAgIGxpZ2h0RW5lcmd5OiBNYXRoLnJvdW5kKHNlbGYubGlnaHRFbmVyZ3kpLFxuICAgICAgICAgIG1heExpZ2h0RW5lcmd5OiBzZWxmLm1heExpZ2h0RW5lcmd5LFxuICAgICAgICAgIG92ZXJkcml2ZUFjdGl2ZTogc2VsZi5za2lsbFN0YXRlcy5vdmVyZHJpdmUuYWN0aXZlUmVtYWluaW5nID4gMCxcbiAgICAgICAgICBwbGF5ZXI6IHtcbiAgICAgICAgICAgIHg6IHNlbGYubGlnaHRob3VzZVNwcml0ZT8ueCA/PyAwLFxuICAgICAgICAgICAgeTogc2VsZi5saWdodGhvdXNlU3ByaXRlPy55ID8/IDAsXG4gICAgICAgICAgICBsaWdodGhvdXNlRGlyOiBzZWxmLmxpZ2h0aG91c2VEaXIsXG4gICAgICAgICAgICBsZW5zZXNQbGFjZWQ6IHNlbGYubGVuc2VzLmxlbmd0aCxcbiAgICAgICAgICAgIGludmVudG9yeUNvdW50OiBzZWxmLnRyYXlMZW5zZXMubGVuZ3RoLFxuICAgICAgICAgIH0sXG4gICAgICAgICAgc2tpbGxzOiB7XG4gICAgICAgICAgICBvdmVyZHJpdmU6IHtcbiAgICAgICAgICAgICAgY29vbGRvd246IE51bWJlcihzZWxmLnNraWxsU3RhdGVzLm92ZXJkcml2ZS5jb29sZG93blJlbWFpbmluZy50b0ZpeGVkKDIpKSxcbiAgICAgICAgICAgICAgYWN0aXZlOiBOdW1iZXIoc2VsZi5za2lsbFN0YXRlcy5vdmVyZHJpdmUuYWN0aXZlUmVtYWluaW5nLnRvRml4ZWQoMikpLFxuICAgICAgICAgICAgICByZWFkeTogc2VsZi5za2lsbFN0YXRlcy5vdmVyZHJpdmUuY29vbGRvd25SZW1haW5pbmcgPD0gMC4wNSAmJiBzZWxmLmxpZ2h0RW5lcmd5ID49IDMwLFxuICAgICAgICAgICAgfSxcbiAgICAgICAgICAgIHB1bHNlOiB7XG4gICAgICAgICAgICAgIGNvb2xkb3duOiBOdW1iZXIoc2VsZi5za2lsbFN0YXRlcy5wdWxzZS5jb29sZG93blJlbWFpbmluZy50b0ZpeGVkKDIpKSxcbiAgICAgICAgICAgICAgYWN0aXZlOiAwLFxuICAgICAgICAgICAgICByZWFkeTogc2VsZi5za2lsbFN0YXRlcy5wdWxzZS5jb29sZG93blJlbWFpbmluZyA8PSAwLjA1ICYmIHNlbGYubGlnaHRFbmVyZ3kgPj0gNDAsXG4gICAgICAgICAgICB9LFxuICAgICAgICAgICAgc2hpZWxkOiB7XG4gICAgICAgICAgICAgIGNvb2xkb3duOiBOdW1iZXIoc2VsZi5za2lsbFN0YXRlcy5zaGllbGQuY29vbGRvd25SZW1haW5pbmcudG9GaXhlZCgyKSksXG4gICAgICAgICAgICAgIGFjdGl2ZTogTnVtYmVyKHNlbGYuc2tpbGxTdGF0ZXMuc2hpZWxkLmFjdGl2ZVJlbWFpbmluZy50b0ZpeGVkKDIpKSxcbiAgICAgICAgICAgICAgcmVhZHk6IHNlbGYuc2tpbGxTdGF0ZXMuc2hpZWxkLmNvb2xkb3duUmVtYWluaW5nIDw9IDAuMDUgJiYgc2VsZi5saWdodEVuZXJneSA+PSA0NSxcbiAgICAgICAgICAgIH0sXG4gICAgICAgICAgfSxcbiAgICAgICAgICBlbmVtaWVzQWxpdmU6IHNlbGYuZW5lbWllcy5sZW5ndGgsXG4gICAgICAgICAgYm9zc0hwOiBzZWxmLmJvc3M/LmhwID8/IDAsXG4gICAgICAgICAgYm9zc01heEhwOiBzZWxmLmJvc3M/Lm1heEhwID8/IDAsXG4gICAgICAgICAgaGl0c3RvcFJlbWFpbmluZzogc2VsZi5oaXRzdG9wUmVtYWluaW5nLFxuICAgICAgICAgIGFzc2V0c1JlYWR5OiBzZWxmLmFzc2V0c1JlYWR5LFxuICAgICAgICAgIGJnbUtleTogc2VsZi5hdWRpbz8uZ2V0Q3VycmVudEJnbUtleSgpLFxuICAgICAgICAgIGFtYmllbnRLZXk6IHNlbGYuYXVkaW8/LmdldEN1cnJlbnRBbWJLZXkoKSxcbiAgICAgICAgfTtcbiAgICAgIH0sXG4gICAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzIC8gMC4wMTYpKTtcbiAgICAgICAgY29uc3Qgc3RlcER0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICBzZWxmLnN0ZXBTaW11bGF0aW9uKHN0ZXBEdCk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgICBwYXVzZSgpIHtcbiAgICAgICAgc2VsZi5wYXVzZWQgPSB0cnVlO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZSgpIHtcbiAgICAgICAgc2VsZi5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIH0sXG4gICAgICByb3RhdGVMaWdodGhvdXNlKCkge1xuICAgICAgICBzZWxmLmxpZ2h0aG91c2VEaXIgPSAoc2VsZi5saWdodGhvdXNlRGlyICsgMSkgJSA4O1xuICAgICAgICBzZWxmLnJlY29tcHV0ZUJlYW1zKCk7XG4gICAgICAgIHNlbGYucG9zaXRpb25Cb2FyZEVudGl0aWVzKCk7XG4gICAgICB9LFxuICAgICAganVtcFRvV2F2ZSh3YXZlTnVtOiBudW1iZXIpIHtcbiAgICAgICAgY29uc3QgaWR4ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oc2VsZi5pc2xhbmQud2F2ZXMubGVuZ3RoIC0gMSwgd2F2ZU51bSAtIDEpKTtcbiAgICAgICAgc2VsZi51cGdyYWRlUGFuZWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICAgIHNlbGYuZW5kUGFuZWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICAgIHNlbGYuaXNsYW5kUGFuZWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICAgIHNlbGYuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgICAgICBzZWxmLnNldHVwV2F2ZShpZHgsIGZhbHNlKTtcbiAgICAgICAgc2VsZi5jb21wdXRlTGF5b3V0KCk7XG4gICAgICB9LFxuICAgICAgc2VsZWN0SXNsYW5kKGlzbGFuZElkOiBJc2xhbmRJZCkge1xuICAgICAgICBjb25zdCBpc2wgPSBnZXRJc2xhbmRCeUlkKGlzbGFuZElkKTtcbiAgICAgICAgc2VsZi5zdGFydE5ld1J1bihpc2wuaW5kZXgsIGZhbHNlKTtcbiAgICAgIH0sXG4gICAgICB1c2VTa2lsbChza2lsbElkOiBTa2lsbElkKSB7XG4gICAgICAgIHJldHVybiBzZWxmLmFjdGl2YXRlU2tpbGwoc2tpbGxJZCk7XG4gICAgICB9LFxuICAgIH07XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBJc2xhbmRJZCwgTGVuc1R5cGUgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IHR5cGUgQmdtS2V5ID0gJ2JnbV9zaG9hbHMnIHwgJ2JnbV9yZWVmcycgfCAnYmdtX2FsdGFyJyB8ICdiZ21fYWJ5c3MnO1xuZXhwb3J0IHR5cGUgQW1iaWVudEtleSA9ICdhbWJfc2hvYWxzJyB8ICdhbWJfcmVlZnMnIHwgJ2FtYl9hbHRhcicgfCAnYW1iX2FieXNzJztcblxuZXhwb3J0IHR5cGUgU2Z4S2V5ID1cbiAgfCAnY2xpY2tfcm90YXRlJ1xuICB8ICdsZW5zX3BsYWNlJ1xuICB8ICdsZW5zX3JlZmxlY3RvcidcbiAgfCAnbGVuc19zcGxpdHRlcidcbiAgfCAnbGVuc19hbXBsaWZpZXInXG4gIHwgJ2xlbnNfZnJvc3QnXG4gIHwgJ2xlbnNfYnVyc3QnXG4gIHwgJ2hpdF9lbmVteSdcbiAgfCAnZGVmZWF0X2VuZW15J1xuICB8ICdmcm9zdF9mcmVlemUnXG4gIHwgJ2J1cnN0X2V4cGxvZGUnXG4gIHwgJ2Jvc3Nfc3Bhd24nXG4gIHwgJ2Jvc3Nfd2Vha3BvaW50J1xuICB8ICdib3NzX2RlZmVhdCdcbiAgfCAnY3J5c3RhbF9idXJzdCdcbiAgfCAndGlkZV9zdXJnZSdcbiAgfCAndXBncmFkZV9waWNrJ1xuICB8ICdsaWdodGhvdXNlX2hpdCdcbiAgfCAnc2tpbGxfb3ZlcmRyaXZlJ1xuICB8ICdza2lsbF9wdWxzZSdcbiAgfCAnc2tpbGxfc2hpZWxkJ1xuICB8ICdza2lsbF9kZW5pZWQnXG4gIHwgJ3dhdmVfc3RhcnQnXG4gIHwgJ2lzbGFuZF9jbGVhcic7XG5cbmludGVyZmFjZSBJc2xhbmRBdWRpb1Byb2ZpbGUge1xuICBiZ21LZXk6IEJnbUtleTtcbiAgYW1iS2V5OiBBbWJpZW50S2V5O1xuICBiZ21Wb2x1bWU6IG51bWJlcjtcbiAgYm9zc0JnbVZvbHVtZTogbnVtYmVyO1xuICBhbWJWb2x1bWU6IG51bWJlcjtcbn1cblxuY29uc3QgSVNMQU5EX0FVRElPX1BST0ZJTEVTOiBSZWNvcmQ8SXNsYW5kSWQsIElzbGFuZEF1ZGlvUHJvZmlsZT4gPSB7XG4gIHNob2Fsczoge1xuICAgIGJnbUtleTogJ2JnbV9zaG9hbHMnLFxuICAgIGFtYktleTogJ2FtYl9zaG9hbHMnLFxuICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICBib3NzQmdtVm9sdW1lOiAwLjQyLFxuICAgIGFtYlZvbHVtZTogMC4yNCxcbiAgfSxcbiAgcmVlZnM6IHtcbiAgICBiZ21LZXk6ICdiZ21fcmVlZnMnLFxuICAgIGFtYktleTogJ2FtYl9yZWVmcycsXG4gICAgYmdtVm9sdW1lOiAwLjM1LFxuICAgIGJvc3NCZ21Wb2x1bWU6IDAuNDMsXG4gICAgYW1iVm9sdW1lOiAwLjI1LFxuICB9LFxuICBhbHRhcjoge1xuICAgIGJnbUtleTogJ2JnbV9hbHRhcicsXG4gICAgYW1iS2V5OiAnYW1iX2FsdGFyJyxcbiAgICBiZ21Wb2x1bWU6IDAuMzUsXG4gICAgYm9zc0JnbVZvbHVtZTogMC40MyxcbiAgICBhbWJWb2x1bWU6IDAuMjMsXG4gIH0sXG4gIGFieXNzOiB7XG4gICAgYmdtS2V5OiAnYmdtX2FieXNzJyxcbiAgICBhbWJLZXk6ICdhbWJfYWJ5c3MnLFxuICAgIGJnbVZvbHVtZTogMC4zNixcbiAgICBib3NzQmdtVm9sdW1lOiAwLjQ1LFxuICAgIGFtYlZvbHVtZTogMC4yNixcbiAgfSxcbn07XG5cbmV4cG9ydCBjbGFzcyBBdWRpb01hbmFnZXIge1xuICBwcml2YXRlIHNjZW5lOiBQaGFzZXIuU2NlbmU7XG4gIHByaXZhdGUgbXV0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSB1bmxvY2tlZCA9IGZhbHNlO1xuICBwcml2YXRlIGN1cnJlbnRJc2xhbmQ6IElzbGFuZElkID0gJ3Nob2Fscyc7XG4gIHByaXZhdGUgYm9zc0ludGVuc2l0eSA9IGZhbHNlO1xuICBwcml2YXRlIGFjdGl2ZUJnbT86IFBoYXNlci5Tb3VuZC5CYXNlU291bmQ7XG4gIHByaXZhdGUgYWN0aXZlQmdtS2V5PzogQmdtS2V5O1xuICBwcml2YXRlIGFjdGl2ZUFtYj86IFBoYXNlci5Tb3VuZC5CYXNlU291bmQ7XG4gIHByaXZhdGUgYWN0aXZlQW1iS2V5PzogQW1iaWVudEtleTtcbiAgcHJpdmF0ZSBsYXN0U2Z4VGltZTogUmVjb3JkPHN0cmluZywgbnVtYmVyPiA9IHt9O1xuICBwcml2YXRlIGR1Y2tUaW1lcj86IFBoYXNlci5UaW1lLlRpbWVyRXZlbnQ7XG5cbiAgY29uc3RydWN0b3Ioc2NlbmU6IFBoYXNlci5TY2VuZSkge1xuICAgIHRoaXMuc2NlbmUgPSBzY2VuZTtcbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICBjb25zdCBmaXJzdFVubG9jayA9ICF0aGlzLnVubG9ja2VkO1xuICAgIHRoaXMudW5sb2NrZWQgPSB0cnVlO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBjdHggPSAodGhpcy5zY2VuZS5zb3VuZCBhcyB1bmtub3duIGFzIHsgY29udGV4dD86IEF1ZGlvQ29udGV4dCB9KS5jb250ZXh0O1xuICAgICAgaWYgKGN0eCAmJiBjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHZvaWQgY3R4LnJlc3VtZSgpO1xuICAgICAgfVxuICAgICAgaWYgKGZpcnN0VW5sb2NrIHx8ICF0aGlzLmFjdGl2ZUJnbSB8fCAhdGhpcy5hY3RpdmVBbWIpIHtcbiAgICAgICAgdGhpcy5hcHBseUlzbGFuZExheWVycyh0aGlzLmN1cnJlbnRJc2xhbmQsIGZhbHNlKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBhdWRpbyBhdXRvcGxheSBlcnJvcnMgcHJpb3IgdG8gZ2VzdHVyZVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXRJc2xhbmQoaXNsYW5kSWQ6IElzbGFuZElkLCBpc0Jvc3NXYXZlID0gZmFsc2UpOiB2b2lkIHtcbiAgICBjb25zdCBpc2xhbmRDaGFuZ2VkID0gdGhpcy5jdXJyZW50SXNsYW5kICE9PSBpc2xhbmRJZDtcbiAgICB0aGlzLmN1cnJlbnRJc2xhbmQgPSBpc2xhbmRJZDtcbiAgICB0aGlzLmJvc3NJbnRlbnNpdHkgPSBpc0Jvc3NXYXZlO1xuICAgIGlmICghdGhpcy51bmxvY2tlZCkgcmV0dXJuO1xuICAgIGlmIChpc2xhbmRDaGFuZ2VkIHx8ICF0aGlzLmFjdGl2ZUJnbSB8fCAhdGhpcy5hY3RpdmVBbWIpIHtcbiAgICAgIHRoaXMuYXBwbHlJc2xhbmRMYXllcnMoaXNsYW5kSWQsIHRydWUpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnJlZnJlc2hMb29wVm9sdW1lcyh0cnVlKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2V0Qm9zc0ludGVuc2l0eShhY3RpdmU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBpZiAodGhpcy5ib3NzSW50ZW5zaXR5ID09PSBhY3RpdmUpIHJldHVybjtcbiAgICB0aGlzLmJvc3NJbnRlbnNpdHkgPSBhY3RpdmU7XG4gICAgaWYgKCF0aGlzLnVubG9ja2VkKSByZXR1cm47XG4gICAgdGhpcy5yZWZyZXNoTG9vcFZvbHVtZXModHJ1ZSk7XG4gIH1cblxuICBwcml2YXRlIGdldFRhcmdldEJnbVZvbHVtZSgpOiBudW1iZXIge1xuICAgIGlmICh0aGlzLm11dGVkKSByZXR1cm4gMDtcbiAgICBjb25zdCBwcm9mID0gSVNMQU5EX0FVRElPX1BST0ZJTEVTW3RoaXMuY3VycmVudElzbGFuZF07XG4gICAgcmV0dXJuIHRoaXMuYm9zc0ludGVuc2l0eSA/IHByb2YuYm9zc0JnbVZvbHVtZSA6IHByb2YuYmdtVm9sdW1lO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRUYXJnZXRBbWJWb2x1bWUoKTogbnVtYmVyIHtcbiAgICBpZiAodGhpcy5tdXRlZCkgcmV0dXJuIDA7XG4gICAgcmV0dXJuIElTTEFORF9BVURJT19QUk9GSUxFU1t0aGlzLmN1cnJlbnRJc2xhbmRdLmFtYlZvbHVtZTtcbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlJc2xhbmRMYXllcnMoaXNsYW5kSWQ6IElzbGFuZElkLCBjcm9zc2ZhZGU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBwcm9mID0gSVNMQU5EX0FVRElPX1BST0ZJTEVTW2lzbGFuZElkXTtcbiAgICBjb25zdCBmYWRlTXMgPSBjcm9zc2ZhZGUgPyA1NTAgOiAyODA7XG5cbiAgICAvLyAxLiBTd2l0Y2ggQkdNXG4gICAgaWYgKHRoaXMuYWN0aXZlQmdtS2V5ICE9PSBwcm9mLmJnbUtleSB8fCAhdGhpcy5hY3RpdmVCZ20pIHtcbiAgICAgIGNvbnN0IG9sZEJnbSA9IHRoaXMuYWN0aXZlQmdtO1xuICAgICAgaWYgKG9sZEJnbSkge1xuICAgICAgICB0aGlzLmZhZGVPdXRBbmREZXN0cm95KG9sZEJnbSwgZmFkZU1zKTtcbiAgICAgICAgdGhpcy5hY3RpdmVCZ20gPSB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICB0aGlzLmFjdGl2ZUJnbUtleSA9IHByb2YuYmdtS2V5O1xuICAgICAgaWYgKHRoaXMuc2NlbmUuY2FjaGUuYXVkaW8uZXhpc3RzKHByb2YuYmdtS2V5KSkge1xuICAgICAgICB0cnkge1xuICAgICAgICAgIGNvbnN0IHRhcmdldFZvbCA9IHRoaXMuZ2V0VGFyZ2V0QmdtVm9sdW1lKCk7XG4gICAgICAgICAgY29uc3QgbmV4dEJnbSA9IHRoaXMuc2NlbmUuc291bmQuYWRkKHByb2YuYmdtS2V5LCB7XG4gICAgICAgICAgICBsb29wOiB0cnVlLFxuICAgICAgICAgICAgdm9sdW1lOiBjcm9zc2ZhZGUgPyAwIDogdGFyZ2V0Vm9sLFxuICAgICAgICAgIH0pO1xuICAgICAgICAgIG5leHRCZ20ucGxheSgpO1xuICAgICAgICAgIHRoaXMuYWN0aXZlQmdtID0gbmV4dEJnbTtcbiAgICAgICAgICBpZiAoY3Jvc3NmYWRlICYmICF0aGlzLm11dGVkKSB7XG4gICAgICAgICAgICB0aGlzLnR3ZWVuU291bmRWb2x1bWUobmV4dEJnbSwgdGFyZ2V0Vm9sLCBmYWRlTXMpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgLy8gSWdub3JlIHBsYXliYWNrIGVycm9yXG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5yZWZyZXNoTG9vcFZvbHVtZXMoY3Jvc3NmYWRlKTtcbiAgICB9XG5cbiAgICAvLyAyLiBTd2l0Y2ggQW1iaWVudCBTb3VuZHNjYXBlXG4gICAgaWYgKHRoaXMuYWN0aXZlQW1iS2V5ICE9PSBwcm9mLmFtYktleSB8fCAhdGhpcy5hY3RpdmVBbWIpIHtcbiAgICAgIGNvbnN0IG9sZEFtYiA9IHRoaXMuYWN0aXZlQW1iO1xuICAgICAgaWYgKG9sZEFtYikge1xuICAgICAgICB0aGlzLmZhZGVPdXRBbmREZXN0cm95KG9sZEFtYiwgZmFkZU1zKTtcbiAgICAgICAgdGhpcy5hY3RpdmVBbWIgPSB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICB0aGlzLmFjdGl2ZUFtYktleSA9IHByb2YuYW1iS2V5O1xuICAgICAgaWYgKHRoaXMuc2NlbmUuY2FjaGUuYXVkaW8uZXhpc3RzKHByb2YuYW1iS2V5KSkge1xuICAgICAgICB0cnkge1xuICAgICAgICAgIGNvbnN0IHRhcmdldFZvbCA9IHRoaXMuZ2V0VGFyZ2V0QW1iVm9sdW1lKCk7XG4gICAgICAgICAgY29uc3QgbmV4dEFtYiA9IHRoaXMuc2NlbmUuc291bmQuYWRkKHByb2YuYW1iS2V5LCB7XG4gICAgICAgICAgICBsb29wOiB0cnVlLFxuICAgICAgICAgICAgdm9sdW1lOiBjcm9zc2ZhZGUgPyAwIDogdGFyZ2V0Vm9sLFxuICAgICAgICAgIH0pO1xuICAgICAgICAgIG5leHRBbWIucGxheSgpO1xuICAgICAgICAgIHRoaXMuYWN0aXZlQW1iID0gbmV4dEFtYjtcbiAgICAgICAgICBpZiAoY3Jvc3NmYWRlICYmICF0aGlzLm11dGVkKSB7XG4gICAgICAgICAgICB0aGlzLnR3ZWVuU291bmRWb2x1bWUobmV4dEFtYiwgdGFyZ2V0Vm9sLCBmYWRlTXMpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgLy8gSWdub3JlIHBsYXliYWNrIGVycm9yXG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlZnJlc2hMb29wVm9sdW1lcyhzbW9vdGg6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBiZ21Wb2wgPSB0aGlzLmdldFRhcmdldEJnbVZvbHVtZSgpO1xuICAgIGNvbnN0IGFtYlZvbCA9IHRoaXMuZ2V0VGFyZ2V0QW1iVm9sdW1lKCk7XG4gICAgaWYgKHRoaXMuYWN0aXZlQmdtKSB7XG4gICAgICBpZiAoc21vb3RoKSB7XG4gICAgICAgIHRoaXMudHdlZW5Tb3VuZFZvbHVtZSh0aGlzLmFjdGl2ZUJnbSwgYmdtVm9sLCAzNTApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5zZXRTb3VuZFZvbHVtZSh0aGlzLmFjdGl2ZUJnbSwgYmdtVm9sKTtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKHRoaXMuYWN0aXZlQW1iKSB7XG4gICAgICBpZiAoc21vb3RoKSB7XG4gICAgICAgIHRoaXMudHdlZW5Tb3VuZFZvbHVtZSh0aGlzLmFjdGl2ZUFtYiwgYW1iVm9sLCAzNTApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5zZXRTb3VuZFZvbHVtZSh0aGlzLmFjdGl2ZUFtYiwgYW1iVm9sKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZHVja0JyaWVmbHkoZHVyYXRpb25NcyA9IDQ2MCwgZmFjdG9yID0gMC41Mik6IHZvaWQge1xuICAgIGlmICh0aGlzLm11dGVkIHx8ICF0aGlzLnVubG9ja2VkIHx8ICF0aGlzLmFjdGl2ZUJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGJhc2VWb2wgPSB0aGlzLmdldFRhcmdldEJnbVZvbHVtZSgpO1xuICAgIHRoaXMudHdlZW5Tb3VuZFZvbHVtZSh0aGlzLmFjdGl2ZUJnbSwgYmFzZVZvbCAqIGZhY3RvciwgNzApO1xuICAgIGlmICh0aGlzLmR1Y2tUaW1lcikge1xuICAgICAgdGhpcy5kdWNrVGltZXIucmVtb3ZlKGZhbHNlKTtcbiAgICB9XG4gICAgdGhpcy5kdWNrVGltZXIgPSB0aGlzLnNjZW5lLnRpbWUuZGVsYXllZENhbGwoZHVyYXRpb25NcywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuYWN0aXZlQmdtICYmICF0aGlzLm11dGVkKSB7XG4gICAgICAgIHRoaXMudHdlZW5Tb3VuZFZvbHVtZSh0aGlzLmFjdGl2ZUJnbSwgdGhpcy5nZXRUYXJnZXRCZ21Wb2x1bWUoKSwgMzIwKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMubXV0ZWQgPSAhdGhpcy5tdXRlZDtcbiAgICB0aGlzLnNjZW5lLnNvdW5kLm11dGUgPSB0aGlzLm11dGVkO1xuICAgIHRoaXMucmVmcmVzaExvb3BWb2x1bWVzKGZhbHNlKTtcbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHVibGljIGdldEN1cnJlbnRCZ21LZXkoKTogQmdtS2V5IHtcbiAgICByZXR1cm4gSVNMQU5EX0FVRElPX1BST0ZJTEVTW3RoaXMuY3VycmVudElzbGFuZF0uYmdtS2V5O1xuICB9XG5cbiAgcHVibGljIGdldEN1cnJlbnRBbWJLZXkoKTogQW1iaWVudEtleSB7XG4gICAgcmV0dXJuIElTTEFORF9BVURJT19QUk9GSUxFU1t0aGlzLmN1cnJlbnRJc2xhbmRdLmFtYktleTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5TGVuc1NmeChsZW5zVHlwZTogTGVuc1R5cGUsIGFjdGlvbjogJ3BsYWNlJyB8ICdyb3RhdGUnKTogdm9pZCB7XG4gICAgY29uc3Qga2V5TWFwOiBSZWNvcmQ8TGVuc1R5cGUsIFNmeEtleT4gPSB7XG4gICAgICByZWZsZWN0b3I6ICdsZW5zX3JlZmxlY3RvcicsXG4gICAgICBzcGxpdHRlcjogJ2xlbnNfc3BsaXR0ZXInLFxuICAgICAgYW1wbGlmaWVyOiAnbGVuc19hbXBsaWZpZXInLFxuICAgICAgZnJvc3Q6ICdsZW5zX2Zyb3N0JyxcbiAgICAgIGJ1cnN0OiAnbGVuc19idXJzdCcsXG4gICAgfTtcbiAgICBjb25zdCBrZXkgPSBrZXlNYXBbbGVuc1R5cGVdID8/IChhY3Rpb24gPT09ICdwbGFjZScgPyAnbGVuc19wbGFjZScgOiAnY2xpY2tfcm90YXRlJyk7XG4gICAgY29uc3Qgdm9sID0gYWN0aW9uID09PSAncGxhY2UnID8gMC42MiA6IDAuNDg7XG4gICAgY29uc3QgZGV0dW5lID0gYWN0aW9uID09PSAncGxhY2UnID8gOTAgOiBNYXRoLnJvdW5kKChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDgwKTtcbiAgICB0aGlzLnBsYXkoa2V5LCB2b2wsIDM1LCBkZXR1bmUpO1xuICB9XG5cbiAgcHVibGljIHBsYXkoa2V5OiBTZnhLZXksIHZvbHVtZSA9IDAuNiwgbWluSW50ZXJ2YWxNcyA9IDQ1LCBkZXR1bmUgPSAwKTogdm9pZCB7XG4gICAgaWYgKHRoaXMubXV0ZWQgfHwgIXRoaXMudW5sb2NrZWQpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICBjb25zdCBwcmV2ID0gdGhpcy5sYXN0U2Z4VGltZVtrZXldID8/IDA7XG4gICAgaWYgKG5vdyAtIHByZXYgPCBtaW5JbnRlcnZhbE1zKSByZXR1cm47XG4gICAgdGhpcy5sYXN0U2Z4VGltZVtrZXldID0gbm93O1xuICAgIHRyeSB7XG4gICAgICBpZiAodGhpcy5zY2VuZS5jYWNoZS5hdWRpby5leGlzdHMoa2V5KSkge1xuICAgICAgICB0aGlzLnNjZW5lLnNvdW5kLnBsYXkoa2V5LCB7IHZvbHVtZSwgZGV0dW5lIH0pO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU2FmZSBmYWxsYmFja1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzdG9wQWxsKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmR1Y2tUaW1lcikge1xuICAgICAgdGhpcy5kdWNrVGltZXIucmVtb3ZlKGZhbHNlKTtcbiAgICAgIHRoaXMuZHVja1RpbWVyID0gdW5kZWZpbmVkO1xuICAgIH1cbiAgICBpZiAodGhpcy5hY3RpdmVCZ20pIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIHRoaXMuYWN0aXZlQmdtLnN0b3AoKTtcbiAgICAgICAgdGhpcy5hY3RpdmVCZ20uZGVzdHJveSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIC8vIGlnbm9yZVxuICAgICAgfVxuICAgICAgdGhpcy5hY3RpdmVCZ20gPSB1bmRlZmluZWQ7XG4gICAgICB0aGlzLmFjdGl2ZUJnbUtleSA9IHVuZGVmaW5lZDtcbiAgICB9XG4gICAgaWYgKHRoaXMuYWN0aXZlQW1iKSB7XG4gICAgICB0cnkge1xuICAgICAgICB0aGlzLmFjdGl2ZUFtYi5zdG9wKCk7XG4gICAgICAgIHRoaXMuYWN0aXZlQW1iLmRlc3Ryb3koKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICAvLyBpZ25vcmVcbiAgICAgIH1cbiAgICAgIHRoaXMuYWN0aXZlQW1iID0gdW5kZWZpbmVkO1xuICAgICAgdGhpcy5hY3RpdmVBbWJLZXkgPSB1bmRlZmluZWQ7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzZXRTb3VuZFZvbHVtZShzb3VuZDogUGhhc2VyLlNvdW5kLkJhc2VTb3VuZCwgdm9sdW1lOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoJ3NldFZvbHVtZScgaW4gc291bmQgJiYgdHlwZW9mIChzb3VuZCBhcyBQaGFzZXIuU291bmQuV2ViQXVkaW9Tb3VuZCkuc2V0Vm9sdW1lID09PSAnZnVuY3Rpb24nKSB7XG4gICAgICAoc291bmQgYXMgUGhhc2VyLlNvdW5kLldlYkF1ZGlvU291bmQpLnNldFZvbHVtZSh2b2x1bWUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdHdlZW5Tb3VuZFZvbHVtZShzb3VuZDogUGhhc2VyLlNvdW5kLkJhc2VTb3VuZCwgdGFyZ2V0Vm9sdW1lOiBudW1iZXIsIGR1cmF0aW9uOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0cnkge1xuICAgICAgdGhpcy5zY2VuZS50d2VlbnMua2lsbFR3ZWVuc09mKHNvdW5kKTtcbiAgICAgIHRoaXMuc2NlbmUudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHNvdW5kLFxuICAgICAgICB2b2x1bWU6IHRhcmdldFZvbHVtZSxcbiAgICAgICAgZHVyYXRpb24sXG4gICAgICAgIGVhc2U6ICdTaW5lLmVhc2VJbk91dCcsXG4gICAgICB9KTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHRoaXMuc2V0U291bmRWb2x1bWUoc291bmQsIHRhcmdldFZvbHVtZSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBmYWRlT3V0QW5kRGVzdHJveShzb3VuZDogUGhhc2VyLlNvdW5kLkJhc2VTb3VuZCwgZHVyYXRpb246IG51bWJlcik6IHZvaWQge1xuICAgIHRyeSB7XG4gICAgICB0aGlzLnNjZW5lLnR3ZWVucy5raWxsVHdlZW5zT2Yoc291bmQpO1xuICAgICAgdGhpcy5zY2VuZS50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogc291bmQsXG4gICAgICAgIHZvbHVtZTogMCxcbiAgICAgICAgZHVyYXRpb24sXG4gICAgICAgIGVhc2U6ICdTaW5lLmVhc2VPdXQnLFxuICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiB7XG4gICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgIHNvdW5kLnN0b3AoKTtcbiAgICAgICAgICAgIHNvdW5kLmRlc3Ryb3koKTtcbiAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgIC8vIGlnbm9yZVxuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgIH0pO1xuICAgIH0gY2F0Y2gge1xuICAgICAgdHJ5IHtcbiAgICAgICAgc291bmQuc3RvcCgpO1xuICAgICAgICBzb3VuZC5kZXN0cm95KCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgLy8gaWdub3JlXG4gICAgICB9XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHsgQm9zc0tpbmQsIEdyaWRDb29yZCwgSXNsYW5kSWQsIExlbnNUeXBlIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgRW5lbXlTcGF3bkVudHJ5IHtcbiAga2luZDogJ3NoYWRvd19iZWFzdCcgfCAndGlkZV9jcmFiJztcbiAgZGVsYXk6IG51bWJlcjtcbiAgaHA6IG51bWJlcjtcbiAgc3BlZWQ6IG51bWJlcjsgLy8gZ3JpZCBjZWxscyBwZXIgc2Vjb25kXG4gIHJld2FyZDogbnVtYmVyO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIFdhdmVDb25maWcge1xuICB3YXZlOiBudW1iZXI7XG4gIHRpdGxlOiBzdHJpbmc7XG4gIHN1YnRpdGxlOiBzdHJpbmc7XG4gIGlzV2FybXVwPzogYm9vbGVhbjtcbiAgaXNCb3NzPzogYm9vbGVhbjtcbiAgYm9zc0tpbmQ/OiBCb3NzS2luZDtcbiAgYm9zc05hbWU/OiBzdHJpbmc7XG4gIGJvc3NIcD86IG51bWJlcjtcbiAgaGFzVGlkZUV2ZW50PzogYm9vbGVhbjtcbiAgdGlkZUludGVydmFsU2VjPzogbnVtYmVyO1xuICBzaHJpbmtTYWZlWm9uZT86IGJvb2xlYW47XG4gIGNyeXN0YWxzOiBHcmlkQ29vcmRbXTtcbiAgc3Bhd25zOiBFbmVteVNwYXduRW50cnlbXTtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBJc2xhbmRUaGVtZVBhbGV0dGUge1xuICBmcmFtZU1hdDogbnVtYmVyO1xuICBmcmFtZUFjY2VudDogbnVtYmVyO1xuICByZWNlc3NGaWxsOiBudW1iZXI7XG4gIHBhdGhCYXNlOiBudW1iZXI7XG4gIHBhdGhGYWNlOiBudW1iZXI7XG4gIHBhdGhCb3JkZXI6IG51bWJlcjtcbiAgdGlsZVNoYWRvdzogbnVtYmVyO1xuICB0aWxlRmFjZTogbnVtYmVyO1xuICB0aWxlQm9yZGVyOiBudW1iZXI7XG4gIHRpbGVIaWdobGlnaHQ6IG51bWJlcjtcbiAgbGhGYWNlOiBudW1iZXI7XG4gIGxoUmltOiBudW1iZXI7XG4gIGNoZXZyb25Db2xvcjogbnVtYmVyO1xuICB0aWRlRm9nOiBudW1iZXI7XG4gIHRpZGVSaW5nOiBudW1iZXI7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgU3RhcnRlckxlbnNTcGVjIHtcbiAgdHlwZTogTGVuc1R5cGU7XG4gIGNvbDogbnVtYmVyO1xuICByb3c6IG51bWJlcjtcbiAgZGlyOiBudW1iZXI7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgSXNsYW5kQ29uZmlnIHtcbiAgaWQ6IElzbGFuZElkO1xuICBpbmRleDogbnVtYmVyO1xuICBuYW1lOiBzdHJpbmc7XG4gIGVuZ2xpc2hOYW1lOiBzdHJpbmc7XG4gIHN1YnRpdGxlOiBzdHJpbmc7XG4gIGRlc2M6IHN0cmluZztcbiAgZGlmZmljdWx0eVN0YXJzOiBudW1iZXI7XG4gIGJnS2V5OiAnYmdfc2hvYWxzJyB8ICdiZ19yZWVmcycgfCAnYmdfYWx0YXInIHwgJ2JnX2FieXNzJztcbiAgYmdUaHVtYjogc3RyaW5nO1xuICBib3NzSWNvbjogc3RyaW5nO1xuICBib3NzRGlzcGxheU5hbWU6IHN0cmluZztcbiAgbGlnaHRob3VzZVBvczogR3JpZENvb3JkO1xuICBpbml0aWFsTGlnaHRob3VzZURpcjogbnVtYmVyO1xuICBlbmVteVBhdGg6IFJlYWRvbmx5QXJyYXk8R3JpZENvb3JkPjtcbiAgc3RhcnRlckxlbnNlczogUmVhZG9ubHlBcnJheTxTdGFydGVyTGVuc1NwZWM+O1xuICBzdGFydGVyVHJheTogUmVhZG9ubHlBcnJheTxMZW5zVHlwZT47XG4gIHRpZGVDYW5kaWRhdGVzOiBSZWFkb25seUFycmF5PEdyaWRDb29yZD47XG4gIHBhbGV0dGU6IElzbGFuZFRoZW1lUGFsZXR0ZTtcbiAgd2F2ZXM6IFJlYWRvbmx5QXJyYXk8V2F2ZUNvbmZpZz47XG59XG5cbmV4cG9ydCBjb25zdCBMRU5TX01FVEE6IFJlY29yZDxcbiAgTGVuc1R5cGUsXG4gIHsgbmFtZTogc3RyaW5nOyBmcmFtZTogbnVtYmVyOyBjb2xvcjogbnVtYmVyOyBoZXg6IHN0cmluZzsgc2hvcnREZXNjOiBzdHJpbmc7IGljb25JbWc6IHN0cmluZyB9XG4+ID0ge1xuICByZWZsZWN0b3I6IHtcbiAgICBuYW1lOiAnXHU1M0NEXHU1QzA0XHU5NTVDJyxcbiAgICBmcmFtZTogMCxcbiAgICBjb2xvcjogMHhmZmQyNjksXG4gICAgaGV4OiAnI2ZmZDI2OScsXG4gICAgc2hvcnREZXNjOiAnXHU2NTM5XHU1M0Q4XHU1MTQ5XHU2NzVGXHU2NUI5XHU1NDExJyxcbiAgICBpY29uSW1nOiAnYXNzZXRzL2ljb25zL2xlbnNfcmVmbGVjdG9yLnBuZycsXG4gIH0sXG4gIHNwbGl0dGVyOiB7XG4gICAgbmFtZTogJ1x1NTIwNlx1NTE0OVx1OTU1QycsXG4gICAgZnJhbWU6IDEsXG4gICAgY29sb3I6IDB4ZmZlODllLFxuICAgIGhleDogJyNmZmU4OWUnLFxuICAgIHNob3J0RGVzYzogJ1x1NEUwMFx1NTIwNlx1NEUzQVx1NEUwOVx1NjI0N1x1NUY2MicsXG4gICAgaWNvbkltZzogJ2Fzc2V0cy9pY29ucy9sZW5zX3NwbGl0dGVyLnBuZycsXG4gIH0sXG4gIGFtcGxpZmllcjoge1xuICAgIG5hbWU6ICdcdTU4OUVcdTVFNDVcdTk1NUMnLFxuICAgIGZyYW1lOiAyLFxuICAgIGNvbG9yOiAweGZmYTczYixcbiAgICBoZXg6ICcjZmZhNzNiJyxcbiAgICBzaG9ydERlc2M6ICdcdTUxNDlcdTY3NUZcdTVBMDFcdTUyOUJcdTU5MjdcdTVFNDVcdTYzRDBcdTUzNDcnLFxuICAgIGljb25JbWc6ICdhc3NldHMvaWNvbnMvbGVuc19hbXBsaWZpZXIucG5nJyxcbiAgfSxcbiAgZnJvc3Q6IHtcbiAgICBuYW1lOiAnXHU1QkQyXHU1MUIwXHU5NTVDJyxcbiAgICBmcmFtZTogMyxcbiAgICBjb2xvcjogMHg2ZWU3ZmYsXG4gICAgaGV4OiAnIzZlZTdmZicsXG4gICAgc2hvcnREZXNjOiAnXHU1MUNGXHU5MDFGXHU1RTc2XHU1MUIwXHU1MUJCXHU1RjcxXHU1MTdEJyxcbiAgICBpY29uSW1nOiAnYXNzZXRzL2ljb25zL2xlbnNfZnJvc3QucG5nJyxcbiAgfSxcbiAgYnVyc3Q6IHtcbiAgICBuYW1lOiAnXHU3MjA2XHU4OEMyXHU5NTVDJyxcbiAgICBmcmFtZTogNCxcbiAgICBjb2xvcjogMHhmZjZlNTQsXG4gICAgaGV4OiAnI2ZmNmU1NCcsXG4gICAgc2hvcnREZXNjOiAnXHU1NDdEXHU0RTJEXHU1RjE1XHU1M0QxXHU4MzAzXHU1NkY0XHU3MjA2XHU3MEI4JyxcbiAgICBpY29uSW1nOiAnYXNzZXRzL2ljb25zL2xlbnNfYnVyc3QucG5nJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBJU0xBTkRTOiBSZWFkb25seUFycmF5PElzbGFuZENvbmZpZz4gPSBbXG4gIHtcbiAgICBpZDogJ3Nob2FscycsXG4gICAgaW5kZXg6IDAsXG4gICAgbmFtZTogJ1x1NkM4OVx1NzcyMFx1NkQ0NVx1NkVFOScsXG4gICAgZW5nbGlzaE5hbWU6ICdTTFVNQkVSSU5HIFNIT0FMUycsXG4gICAgc3VidGl0bGU6ICdcdTdCMkNcdTRFMDBcdTVDOUIgXHUwMEI3IFx1NkQ3N1x1NUNCOFx1NjY5Nlx1OTYzMycsXG4gICAgZGVzYzogJ1x1OTAwMlx1NTQwOFx1NzE5Rlx1NjA4OVx1NjI5OFx1NUMwNFx1NTE0OVx1OERFRlx1NzY4NFx1NUI4OVx1NTE2OFx1NkQ0NVx1NkVFOVx1RkYwQ1x1NUI2Nlx1NEU2MFx1NjVDQlx1OEY2Q1x1OTU1Q1x1NzI0N1x1MzAwMVx1NTE3MVx1OUUyM1x1NjY3Nlx1Nzg5MVx1NEUwRVx1NTFGQlx1OTAwMFx1NTIxRFx1NzNCMFx1NzY4NFx1NkQ0NVx1NkVFOVx1NUY3MVx1NTE3RFx1MzAwMicsXG4gICAgZGlmZmljdWx0eVN0YXJzOiAxLFxuICAgIGJnS2V5OiAnYmdfc2hvYWxzJyxcbiAgICBiZ1RodW1iOiAnYXNzZXRzL2JhY2tncm91bmRzL2lzbGFuZF9zZWFfYmcucG5nJyxcbiAgICBib3NzSWNvbjogJ2Fzc2V0cy9zcHJpdGVzL3RpZGVfY3JhYi5wbmcnLFxuICAgIGJvc3NEaXNwbGF5TmFtZTogJ1x1NkQ0NVx1NkVFOVx1NURFOFx1ODdBRlx1NzM4QicsXG4gICAgbGlnaHRob3VzZVBvczogeyBjb2w6IDAsIHJvdzogMyB9LFxuICAgIGluaXRpYWxMaWdodGhvdXNlRGlyOiAwLFxuICAgIGVuZW15UGF0aDogW1xuICAgICAgeyBjb2w6IDYsIHJvdzogMSB9LFxuICAgICAgeyBjb2w6IDUsIHJvdzogMSB9LFxuICAgICAgeyBjb2w6IDQsIHJvdzogMSB9LFxuICAgICAgeyBjb2w6IDQsIHJvdzogMiB9LFxuICAgICAgeyBjb2w6IDQsIHJvdzogMyB9LFxuICAgICAgeyBjb2w6IDQsIHJvdzogNCB9LFxuICAgICAgeyBjb2w6IDQsIHJvdzogNSB9LFxuICAgICAgeyBjb2w6IDMsIHJvdzogNSB9LFxuICAgICAgeyBjb2w6IDIsIHJvdzogNSB9LFxuICAgICAgeyBjb2w6IDIsIHJvdzogNCB9LFxuICAgICAgeyBjb2w6IDIsIHJvdzogMyB9LFxuICAgICAgeyBjb2w6IDEsIHJvdzogMyB9LFxuICAgICAgeyBjb2w6IDAsIHJvdzogMyB9LFxuICAgIF0sXG4gICAgc3RhcnRlckxlbnNlczogW3sgdHlwZTogJ3JlZmxlY3RvcicsIGNvbDogMywgcm93OiAzLCBkaXI6IDYgfV0sXG4gICAgc3RhcnRlclRyYXk6IFtdLFxuICAgIHRpZGVDYW5kaWRhdGVzOiBbXG4gICAgICB7IGNvbDogNSwgcm93OiAyIH0sXG4gICAgICB7IGNvbDogNSwgcm93OiAzIH0sXG4gICAgICB7IGNvbDogNSwgcm93OiA0IH0sXG4gICAgICB7IGNvbDogNCwgcm93OiAyIH0sXG4gICAgICB7IGNvbDogNCwgcm93OiA0IH0sXG4gICAgICB7IGNvbDogMywgcm93OiAyIH0sXG4gICAgICB7IGNvbDogMywgcm93OiA0IH0sXG4gICAgICB7IGNvbDogMiwgcm93OiA0IH0sXG4gICAgICB7IGNvbDogMSwgcm93OiAyIH0sXG4gICAgICB7IGNvbDogMSwgcm93OiA0IH0sXG4gICAgXSxcbiAgICBwYWxldHRlOiB7XG4gICAgICBmcmFtZU1hdDogMHgwZDFhMzAsXG4gICAgICBmcmFtZUFjY2VudDogMHhmMGJjNWMsXG4gICAgICByZWNlc3NGaWxsOiAweDA3MTAyMCxcbiAgICAgIHBhdGhCYXNlOiAweDJlMjgzYixcbiAgICAgIHBhdGhGYWNlOiAweDRiNDM1OCxcbiAgICAgIHBhdGhCb3JkZXI6IDB4OTE4MmFiLFxuICAgICAgdGlsZVNoYWRvdzogMHgxMjIwMzYsXG4gICAgICB0aWxlRmFjZTogMHgyNDM5NTUsXG4gICAgICB0aWxlQm9yZGVyOiAweDYyN2VhOCxcbiAgICAgIHRpbGVIaWdobGlnaHQ6IDB4ZGZlY2ZjLFxuICAgICAgbGhGYWNlOiAweDJkNDM2OCxcbiAgICAgIGxoUmltOiAweGZmZDU2ZSxcbiAgICAgIGNoZXZyb25Db2xvcjogMHhmMmNjN2MsXG4gICAgICB0aWRlRm9nOiAweDE2MGQzNixcbiAgICAgIHRpZGVSaW5nOiAweDdiNGRmZixcbiAgICB9LFxuICAgIHdhdmVzOiBbXG4gICAgICB7XG4gICAgICAgIHdhdmU6IDEsXG4gICAgICAgIHRpdGxlOiAnXHU3QjJDXHU0RTAwXHU2Q0UyIFx1MDBCNyBcdTZENzdcdTVDQjhcdTcwRURcdThFQUInLFxuICAgICAgICBzdWJ0aXRsZTogJ1x1NzBCOVx1NTFGQlx1MzAxMFx1NTNDRFx1NUMwNFx1OTU1Q1x1MzAxMVx1NjVDQlx1OEY2QyA0NVx1MDBCMFx1RkYwQ1x1NUMwNlx1NTE0OVx1Njc1Rlx1NUYxNVx1NUJGQ1x1ODFGM1x1NTNGM1x1NEUwQlx1NjVCOVx1MzAxMFx1NTUyNFx1OTE5Mlx1NjY3Nlx1Nzg5MVx1MzAxMScsXG4gICAgICAgIGlzV2FybXVwOiB0cnVlLFxuICAgICAgICBjcnlzdGFsczogW3sgY29sOiA1LCByb3c6IDUgfV0sXG4gICAgICAgIHNwYXduczogW10sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB3YXZlOiAyLFxuICAgICAgICB0aXRsZTogJ1x1N0IyQ1x1NEU4Q1x1NkNFMiBcdTAwQjcgXHU2RDQ1XHU2RUU5XHU1RjcxXHU4OEFEJyxcbiAgICAgICAgc3VidGl0bGU6ICdcdTU2NkNcdTUxNDlcdTUxN0RcdTZDQkZcdTc5MDFcdTc3RjNcdTZCNjVcdTkwNTNcdTkwM0NcdThGRDFcdUZGMENcdTYyRDZcdTYyRkRcdTYyMTZcdTY1Q0JcdThGNkNcdTk1NUNcdTcyNDdcdTYyRTZcdTYyMkFcdTUxNDlcdThERUZcdUZGMDEnLFxuICAgICAgICBjcnlzdGFsczogW3sgY29sOiAzLCByb3c6IDEgfV0sXG4gICAgICAgIHNwYXduczogW1xuICAgICAgICAgIHsga2luZDogJ3NoYWRvd19iZWFzdCcsIGRlbGF5OiAwLjYsIGhwOiA1Niwgc3BlZWQ6IDAuNTUsIHJld2FyZDogNDAgfSxcbiAgICAgICAgICB7IGtpbmQ6ICdzaGFkb3dfYmVhc3QnLCBkZWxheTogMi4zLCBocDogNTgsIHNwZWVkOiAwLjU3LCByZXdhcmQ6IDQwIH0sXG4gICAgICAgICAgeyBraW5kOiAnc2hhZG93X2JlYXN0JywgZGVsYXk6IDQuMSwgaHA6IDY0LCBzcGVlZDogMC41OCwgcmV3YXJkOiA0NSB9LFxuICAgICAgICAgIHsga2luZDogJ3RpZGVfY3JhYicsIGRlbGF5OiA2LjIsIGhwOiAxMTgsIHNwZWVkOiAwLjM4LCByZXdhcmQ6IDcwIH0sXG4gICAgICAgICAgeyBraW5kOiAnc2hhZG93X2JlYXN0JywgZGVsYXk6IDguMiwgaHA6IDY2LCBzcGVlZDogMC42LCByZXdhcmQ6IDQ1IH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB3YXZlOiAzLFxuICAgICAgICB0aXRsZTogJ1x1N0IyQ1x1NEUwOVx1NkNFMiBcdTAwQjcgXHU2RjZFXHU2QzUwXHU2RDhDXHU1MkE4JyxcbiAgICAgICAgc3VidGl0bGU6ICdcdTlFRDFcdTY2OTdcdTZGNkVcdTZDNTBcdTc5RkJcdTUyQThcdTVGNzFcdTk2RkVcdUZGMENcdTY1NENcdTdGQTRcdTVCQzZcdTk2QzZcdTZEOENcdTY3NjVcdUZGMENcdTU1ODRcdTc1MjhcdTMwMTBcdTYyOThcdTVDMDRcdTgxMDlcdTUxQjJcdTMwMTFcdTlBNzFcdTY1NjNcdTVGNzFcdTk2RkVcdUZGMDEnLFxuICAgICAgICBoYXNUaWRlRXZlbnQ6IHRydWUsXG4gICAgICAgIHRpZGVJbnRlcnZhbFNlYzogMTEsXG4gICAgICAgIGNyeXN0YWxzOiBbXG4gICAgICAgICAgeyBjb2w6IDUsIHJvdzogMyB9LFxuICAgICAgICAgIHsgY29sOiAxLCByb3c6IDUgfSxcbiAgICAgICAgXSxcbiAgICAgICAgc3Bhd25zOiBbXG4gICAgICAgICAgeyBraW5kOiAnc2hhZG93X2JlYXN0JywgZGVsYXk6IDAuNCwgaHA6IDcwLCBzcGVlZDogMC42LCByZXdhcmQ6IDQwIH0sXG4gICAgICAgICAgeyBraW5kOiAnc2hhZG93X2JlYXN0JywgZGVsYXk6IDEuNSwgaHA6IDcyLCBzcGVlZDogMC42MiwgcmV3YXJkOiA0MCB9LFxuICAgICAgICAgIHsga2luZDogJ3RpZGVfY3JhYicsIGRlbGF5OiAyLjYsIGhwOiAxMzIsIHNwZWVkOiAwLjQsIHJld2FyZDogNzAgfSxcbiAgICAgICAgICB7IGtpbmQ6ICdzaGFkb3dfYmVhc3QnLCBkZWxheTogMy43LCBocDogNzQsIHNwZWVkOiAwLjYzLCByZXdhcmQ6IDQ1IH0sXG4gICAgICAgICAgeyBraW5kOiAnc2hhZG93X2JlYXN0JywgZGVsYXk6IDQuNywgaHA6IDc2LCBzcGVlZDogMC42NCwgcmV3YXJkOiA0NSB9LFxuICAgICAgICAgIHsga2luZDogJ3NoYWRvd19iZWFzdCcsIGRlbGF5OiA1LjcsIGhwOiA3OCwgc3BlZWQ6IDAuNjUsIHJld2FyZDogNDUgfSxcbiAgICAgICAgICB7IGtpbmQ6ICd0aWRlX2NyYWInLCBkZWxheTogNi45LCBocDogMTQyLCBzcGVlZDogMC40MiwgcmV3YXJkOiA3NSB9LFxuICAgICAgICAgIHsga2luZDogJ3NoYWRvd19iZWFzdCcsIGRlbGF5OiA3LjksIGhwOiA4MCwgc3BlZWQ6IDAuNjYsIHJld2FyZDogNDUgfSxcbiAgICAgICAgICB7IGtpbmQ6ICdzaGFkb3dfYmVhc3QnLCBkZWxheTogOC45LCBocDogODIsIHNwZWVkOiAwLjY2LCByZXdhcmQ6IDQ1IH0sXG4gICAgICAgICAgeyBraW5kOiAndGlkZV9jcmFiJywgZGVsYXk6IDEwLjEsIGhwOiAxNDgsIHNwZWVkOiAwLjQyLCByZXdhcmQ6IDgwIH0sXG4gICAgICAgICAgeyBraW5kOiAnc2hhZG93X2JlYXN0JywgZGVsYXk6IDExLjIsIGhwOiA4NCwgc3BlZWQ6IDAuNjcsIHJld2FyZDogNTAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHdhdmU6IDQsXG4gICAgICAgIHRpdGxlOiAnXHU3QjJDXHU1NkRCXHU2Q0UyIFx1MDBCNyBcdTZENDVcdTZFRTlcdTVERThcdTg3QUZcdTczOEInLFxuICAgICAgICBzdWJ0aXRsZTogJ1x1OTFDRFx1NzUzMlx1N0NCRVx1ODJGMVx1MzAxMFx1NkQ0NVx1NkVFOVx1NURFOFx1ODdBRlx1NzM4Qlx1MzAxMVx1NzM4N1x1OTg4Nlx1NUY3MVx1NTE3RFx1NkY2RVx1NzNCMFx1OEVBQlx1RkYwMVx1OTZDNlx1NzA2Qlx1NUYzMVx1NzBCOVx1NjgzOFx1NUZDM1x1NTFGQlx1NzgzNFx1NjJBNFx1NzUzMlx1RkYwMScsXG4gICAgICAgIGlzQm9zczogdHJ1ZSxcbiAgICAgICAgYm9zc0tpbmQ6ICd0aWRlX2NyYWJfa2luZycsXG4gICAgICAgIGJvc3NOYW1lOiAnXHU2RDQ1XHU2RUU5XHU1REU4XHU4N0FGXHU3MzhCJyxcbiAgICAgICAgYm9zc0hwOiA3ODAsXG4gICAgICAgIGhhc1RpZGVFdmVudDogdHJ1ZSxcbiAgICAgICAgdGlkZUludGVydmFsU2VjOiAxMS41LFxuICAgICAgICBjcnlzdGFsczogW1xuICAgICAgICAgIHsgY29sOiAzLCByb3c6IDEgfSxcbiAgICAgICAgICB7IGNvbDogNSwgcm93OiA1IH0sXG4gICAgICAgIF0sXG4gICAgICAgIHNwYXduczogW1xuICAgICAgICAgIHsga2luZDogJ3NoYWRvd19iZWFzdCcsIGRlbGF5OiAxLjIsIGhwOiA3Niwgc3BlZWQ6IDAuNjIsIHJld2FyZDogNDUgfSxcbiAgICAgICAgICB7IGtpbmQ6ICdzaGFkb3dfYmVhc3QnLCBkZWxheTogMi4zLCBocDogNzgsIHNwZWVkOiAwLjY0LCByZXdhcmQ6IDQ1IH0sXG4gICAgICAgICAgeyBraW5kOiAndGlkZV9jcmFiJywgZGVsYXk6IDMuNiwgaHA6IDE0MCwgc3BlZWQ6IDAuNCwgcmV3YXJkOiA3MCB9LFxuICAgICAgICAgIHsga2luZDogJ3NoYWRvd19iZWFzdCcsIGRlbGF5OiA1LjAsIGhwOiA4MCwgc3BlZWQ6IDAuNjQsIHJld2FyZDogNDUgfSxcbiAgICAgICAgICB7IGtpbmQ6ICdzaGFkb3dfYmVhc3QnLCBkZWxheTogNi4yLCBocDogODIsIHNwZWVkOiAwLjY1LCByZXdhcmQ6IDQ1IH0sXG4gICAgICAgICAgeyBraW5kOiAndGlkZV9jcmFiJywgZGVsYXk6IDcuNiwgaHA6IDE0OCwgc3BlZWQ6IDAuNDIsIHJld2FyZDogNzUgfSxcbiAgICAgICAgICB7IGtpbmQ6ICdzaGFkb3dfYmVhc3QnLCBkZWxheTogOS4wLCBocDogODQsIHNwZWVkOiAwLjY2LCByZXdhcmQ6IDUwIH0sXG4gICAgICAgICAgeyBraW5kOiAnc2hhZG93X2JlYXN0JywgZGVsYXk6IDEwLjIsIGhwOiA4Niwgc3BlZWQ6IDAuNjYsIHJld2FyZDogNTAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcblxuICB7XG4gICAgaWQ6ICdyZWVmcycsXG4gICAgaW5kZXg6IDEsXG4gICAgbmFtZTogJ1x1NUU3RFx1NUY3MVx1NzkwMVx1N0ZBNCcsXG4gICAgZW5nbGlzaE5hbWU6ICdTSEFET1cgUkVFRlMnLFxuICAgIHN1YnRpdGxlOiAnXHU3QjJDXHU0RThDXHU1QzlCIFx1MDBCNyBcdThGRjdcdTk2RkVcdTc5MDFcdTZFN0UnLFxuICAgIGRlc2M6ICdcdTY2OTdcdTg0RERcdTczQ0FcdTc0NUFcdTc5MDFcdTdGQTRcdTczQUZcdTdFRDVcdTUzQ0NcdTYyOThcdTZENzdcdTkwNTNcdUZGMENcdTZGNkVcdTZDNTBcdTdGMjlcdTU3MDhcdTRFQ0VcdThGQjlcdTdGMThcdTkwM0NcdThGRDFcdUZGMENcdTk1NDdcdTVCODhcdTc5MDFcdTZFN0VcdTc2ODRcdTY2MkZcdTMwMTBcdTVFN0RcdTVGNzFcdTc5MDFcdTlCNTRcdTMwMTFcdTMwMDInLFxuICAgIGRpZmZpY3VsdHlTdGFyczogMixcbiAgICBiZ0tleTogJ2JnX3JlZWZzJyxcbiAgICBiZ1RodW1iOiAnYXNzZXRzL2JhY2tncm91bmRzL2lzbGFuZF9yZWVmX2JnLnBuZycsXG4gICAgYm9zc0ljb246ICdhc3NldHMvc3ByaXRlcy9yZWVmX2ZpZW5kLnBuZycsXG4gICAgYm9zc0Rpc3BsYXlOYW1lOiAnXHU1RTdEXHU1RjcxXHU3OTAxXHU5QjU0JyxcbiAgICBsaWdodGhvdXNlUG9zOiB7IGNvbDogMCwgcm93OiAzIH0sXG4gICAgaW5pdGlhbExpZ2h0aG91c2VEaXI6IDAsXG4gICAgZW5lbXlQYXRoOiBbXG4gICAgICB7IGNvbDogNiwgcm93OiAwIH0sXG4gICAgICB7IGNvbDogNSwgcm93OiAwIH0sXG4gICAgICB7IGNvbDogNCwgcm93OiAwIH0sXG4gICAgICB7IGNvbDogNCwgcm93OiAxIH0sXG4gICAgICB7IGNvbDogNCwgcm93OiAyIH0sXG4gICAgICB7IGNvbDogNSwgcm93OiAyIH0sXG4gICAgICB7IGNvbDogNSwgcm93OiAzIH0sXG4gICAgICB7IGNvbDogNSwgcm93OiA0IH0sXG4gICAgICB7IGNvbDogMywgcm93OiA0IH0sXG4gICAgICB7IGNvbDogMywgcm93OiA1IH0sXG4gICAgICB7IGNvbDogMiwgcm93OiA1IH0sXG4gICAgICB7IGNvbDogMiwgcm93OiA0IH0sXG4gICAgICB7IGNvbDogMiwgcm93OiAzIH0sXG4gICAgICB7IGNvbDogMSwgcm93OiAzIH0sXG4gICAgICB7IGNvbDogMCwgcm93OiAzIH0sXG4gICAgXSxcbiAgICBzdGFydGVyTGVuc2VzOiBbXG4gICAgICB7IHR5cGU6ICdyZWZsZWN0b3InLCBjb2w6IDMsIHJvdzogMywgZGlyOiA2IH0sXG4gICAgICB7IHR5cGU6ICdyZWZsZWN0b3InLCBjb2w6IDMsIHJvdzogMSwgZGlyOiAwIH0sXG4gICAgXSxcbiAgICBzdGFydGVyVHJheTogWydzcGxpdHRlciddLFxuICAgIHRpZGVDYW5kaWRhdGVzOiBbXG4gICAgICB7IGNvbDogNiwgcm93OiAyIH0sXG4gICAgICB7IGNvbDogNiwgcm93OiAzIH0sXG4gICAgICB7IGNvbDogNSwgcm93OiAxIH0sXG4gICAgICB7IGNvbDogNCwgcm93OiAzIH0sXG4gICAgICB7IGNvbDogNCwgcm93OiA1IH0sXG4gICAgICB7IGNvbDogMywgcm93OiAyIH0sXG4gICAgICB7IGNvbDogMiwgcm93OiAxIH0sXG4gICAgICB7IGNvbDogMSwgcm93OiAyIH0sXG4gICAgICB7IGNvbDogMSwgcm93OiA0IH0sXG4gICAgICB7IGNvbDogMSwgcm93OiA1IH0sXG4gICAgXSxcbiAgICBwYWxldHRlOiB7XG4gICAgICBmcmFtZU1hdDogMHgwYTE4MjksXG4gICAgICBmcmFtZUFjY2VudDogMHg1ZmUzZWEsXG4gICAgICByZWNlc3NGaWxsOiAweDA2MTAxZCxcbiAgICAgIHBhdGhCYXNlOiAweDFiMmIzYyxcbiAgICAgIHBhdGhGYWNlOiAweDJlNDU1YyxcbiAgICAgIHBhdGhCb3JkZXI6IDB4NjJiN2M5LFxuICAgICAgdGlsZVNoYWRvdzogMHgwZDFkMmQsXG4gICAgICB0aWxlRmFjZTogMHgxYTM1NDksXG4gICAgICB0aWxlQm9yZGVyOiAweDRiOTNhOCxcbiAgICAgIHRpbGVIaWdobGlnaHQ6IDB4YmVmNmZmLFxuICAgICAgbGhGYWNlOiAweDIwNDI1YyxcbiAgICAgIGxoUmltOiAweDc2ZWFmZixcbiAgICAgIGNoZXZyb25Db2xvcjogMHg4NmYwZmYsXG4gICAgICB0aWRlRm9nOiAweDEzMGIzOCxcbiAgICAgIHRpZGVSaW5nOiAweDVmN2RmZixcbiAgICB9LFxuICAgIHdhdmVzOiBbXG4gICAgICB7XG4gICAgICAgIHdhdmU6IDEsXG4gICAgICAgIHRpdGxlOiAnXHU3QjJDXHU0RTAwXHU2Q0UyIFx1MDBCNyBcdTc5MDFcdTZFN0VcdTUyMURcdTYzQTInLFxuICAgICAgICBzdWJ0aXRsZTogJ1x1NUMwNlx1NTIwNlx1NTE0OVx1OTU1Q1x1NjJENlx1ODFGM1x1NEUyRFx1NTkyRVx1NzkwMVx1NzdGM1x1RkYwQ1x1NTQwQ1x1NjVGNlx1NUMwMVx1OTUwMVx1NEUwQVx1NEUwQlx1NjI5OFx1OEZENFx1NkMzNFx1OTA1M1x1RkYwMScsXG4gICAgICAgIGNyeXN0YWxzOiBbeyBjb2w6IDYsIHJvdzogNCB9XSxcbiAgICAgICAgc3Bhd25zOiBbXG4gICAgICAgICAgeyBraW5kOiAnc2hhZG93X2JlYXN0JywgZGVsYXk6IDEuMCwgaHA6IDc1LCBzcGVlZDogMC42LCByZXdhcmQ6IDQ1IH0sXG4gICAgICAgICAgeyBraW5kOiAnc2hhZG93X2JlYXN0JywgZGVsYXk6IDIuOCwgaHA6IDc4LCBzcGVlZDogMC42MiwgcmV3YXJkOiA0NSB9LFxuICAgICAgICAgIHsga2luZDogJ3RpZGVfY3JhYicsIGRlbGF5OiA1LjAsIGhwOiAxNDUsIHNwZWVkOiAwLjQsIHJld2FyZDogNzUgfSxcbiAgICAgICAgICB7IGtpbmQ6ICdzaGFkb3dfYmVhc3QnLCBkZWxheTogNy4yLCBocDogODIsIHNwZWVkOiAwLjY0LCByZXdhcmQ6IDUwIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB3YXZlOiAyLFxuICAgICAgICB0aXRsZTogJ1x1N0IyQ1x1NEU4Q1x1NkNFMiBcdTAwQjcgXHU2Njk3XHU2RjZFXHU1NkY0XHU2RDhDJyxcbiAgICAgICAgc3VidGl0bGU6ICdcdTY2OTdcdTVGNzFcdTZGNkVcdTk2RkVcdTU0NjhcdTY3MUZcdThGNkNcdTc5RkJcdUZGMENcdTg5RTZcdTUzRDFcdTUzQ0NcdTY2NzZcdTc4OTFcdTVGMTVcdTUzRDFcdTU5MjdcdTgzMDNcdTU2RjRcdThGODlcdTUxNDlcdTk3MDdcdTgzNjFcdUZGMDEnLFxuICAgICAgICBoYXNUaWRlRXZlbnQ6IHRydWUsXG4gICAgICAgIHRpZGVJbnRlcnZhbFNlYzogOS41LFxuICAgICAgICBjcnlzdGFsczogW1xuICAgICAgICAgIHsgY29sOiAyLCByb3c6IDEgfSxcbiAgICAgICAgICB7IGNvbDogNSwgcm93OiA1IH0sXG4gICAgICAgIF0sXG4gICAgICAgIHNwYXduczogW1xuICAgICAgICAgIHsga2luZDogJ3RpZGVfY3JhYicsIGRlbGF5OiAwLjYsIGhwOiAxNTUsIHNwZWVkOiAwLjQyLCByZXdhcmQ6IDgwIH0sXG4gICAgICAgICAgeyBraW5kOiAnc2hhZG93X2JlYXN0JywgZGVsYXk6IDIuMCwgaHA6IDg4LCBzcGVlZDogMC42NiwgcmV3YXJkOiA1MCB9LFxuICAgICAgICAgIHsga2luZDogJ3NoYWRvd19iZWFzdCcsIGRlbGF5OiAzLjQsIGhwOiA4OCwgc3BlZWQ6IDAuNjgsIHJld2FyZDogNTAgfSxcbiAgICAgICAgICB7IGtpbmQ6ICd0aWRlX2NyYWInLCBkZWxheTogNS40LCBocDogMTY1LCBzcGVlZDogMC40MywgcmV3YXJkOiA4NSB9LFxuICAgICAgICAgIHsga2luZDogJ3NoYWRvd19iZWFzdCcsIGRlbGF5OiA3LjIsIGhwOiA5NCwgc3BlZWQ6IDAuNjgsIHJld2FyZDogNTUgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHdhdmU6IDMsXG4gICAgICAgIHRpdGxlOiAnXHU3QjJDXHU0RTA5XHU2Q0UyIFx1MDBCNyBcdTc5MDFcdTZFMEFcdTdGMjlcdTU3MDgnLFxuICAgICAgICBzdWJ0aXRsZTogJ1x1OEZCOVx1N0YxOFx1NjY5N1x1NUY3MVx1NTQxMVx1NUM5Qlx1NUZDM1x1NjUzNlx1N0YyOVx1RkYwQ1x1NUY3MVx1NTE3RFx1OTZDNlx1N0ZBNFx1NTJBMFx1OTAxRlx1NkQ4Q1x1NTFGQVx1RkYwMVx1NzUyOFx1MzAxMFx1NjI5OFx1NUMwNFx1ODEwOVx1NTFCMlx1MzAxMVx1NTFDMFx1NTMxNlx1NTE2OFx1NTdERlx1RkYwMScsXG4gICAgICAgIGhhc1RpZGVFdmVudDogdHJ1ZSxcbiAgICAgICAgdGlkZUludGVydmFsU2VjOiA5LjAsXG4gICAgICAgIHNocmlua1NhZmVab25lOiB0cnVlLFxuICAgICAgICBjcnlzdGFsczogW1xuICAgICAgICAgIHsgY29sOiAzLCByb3c6IDIgfSxcbiAgICAgICAgICB7IGNvbDogNCwgcm93OiA1IH0sXG4gICAgICAgIF0sXG4gICAgICAgIHNwYXduczogW1xuICAgICAgICAgIHsga2luZDogJ3NoYWRvd19iZWFzdCcsIGRlbGF5OiAwLjQsIGhwOiA5Miwgc3BlZWQ6IDAuNjgsIHJld2FyZDogNTAgfSxcbiAgICAgICAgICB7IGtpbmQ6ICdzaGFkb3dfYmVhc3QnLCBkZWxheTogMS40LCBocDogOTQsIHNwZWVkOiAwLjcsIHJld2FyZDogNTAgfSxcbiAgICAgICAgICB7IGtpbmQ6ICd0aWRlX2NyYWInLCBkZWxheTogMi41LCBocDogMTgwLCBzcGVlZDogMC40NCwgcmV3YXJkOiA4NSB9LFxuICAgICAgICAgIHsga2luZDogJ3NoYWRvd19iZWFzdCcsIGRlbGF5OiAzLjUsIGhwOiA5Niwgc3BlZWQ6IDAuNywgcmV3YXJkOiA1NSB9LFxuICAgICAgICAgIHsga2luZDogJ3NoYWRvd19iZWFzdCcsIGRlbGF5OiA0LjQsIGhwOiA5OCwgc3BlZWQ6IDAuNzEsIHJld2FyZDogNTUgfSxcbiAgICAgICAgICB7IGtpbmQ6ICdzaGFkb3dfYmVhc3QnLCBkZWxheTogNS4zLCBocDogMTAwLCBzcGVlZDogMC43MiwgcmV3YXJkOiA1NSB9LFxuICAgICAgICAgIHsga2luZDogJ3RpZGVfY3JhYicsIGRlbGF5OiA2LjQsIGhwOiAxOTAsIHNwZWVkOiAwLjQ1LCByZXdhcmQ6IDkwIH0sXG4gICAgICAgICAgeyBraW5kOiAnc2hhZG93X2JlYXN0JywgZGVsYXk6IDcuNCwgaHA6IDEwMiwgc3BlZWQ6IDAuNzIsIHJld2FyZDogNTUgfSxcbiAgICAgICAgICB7IGtpbmQ6ICdzaGFkb3dfYmVhc3QnLCBkZWxheTogOC4zLCBocDogMTA1LCBzcGVlZDogMC43MywgcmV3YXJkOiA2MCB9LFxuICAgICAgICAgIHsga2luZDogJ3RpZGVfY3JhYicsIGRlbGF5OiA5LjQsIGhwOiAxOTgsIHNwZWVkOiAwLjQ1LCByZXdhcmQ6IDk1IH0sXG4gICAgICAgICAgeyBraW5kOiAnc2hhZG93X2JlYXN0JywgZGVsYXk6IDEwLjQsIGhwOiAxMDgsIHNwZWVkOiAwLjc0LCByZXdhcmQ6IDYwIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB3YXZlOiA0LFxuICAgICAgICB0aXRsZTogJ1x1N0IyQ1x1NTZEQlx1NkNFMiBcdTAwQjcgXHU2MDEyXHU2RDlCXHU5NEIzXHU1RjcxJyxcbiAgICAgICAgc3VidGl0bGU6ICdcdTkxQ0RcdTc1MzJcdTZGNkVcdTg3RjlcdTRFMEVcdTY2OTdcdTUxN0RcdTU5MjdcdTZGNkVcdTVCQzZcdTk2QzZcdTg4QURcdTY3NjVcdUZGMENcdTUxQzZcdTU5MDdcdThGQ0VcdTYyMThcdTc5MDFcdTdGQTRcdTk3MzhcdTRFM0JcdUZGMDEnLFxuICAgICAgICBoYXNUaWRlRXZlbnQ6IHRydWUsXG4gICAgICAgIHRpZGVJbnRlcnZhbFNlYzogOC41LFxuICAgICAgICBzaHJpbmtTYWZlWm9uZTogdHJ1ZSxcbiAgICAgICAgY3J5c3RhbHM6IFtcbiAgICAgICAgICB7IGNvbDogMSwgcm93OiAxIH0sXG4gICAgICAgICAgeyBjb2w6IDYsIHJvdzogNSB9LFxuICAgICAgICBdLFxuICAgICAgICBzcGF3bnM6IFtcbiAgICAgICAgICB7IGtpbmQ6ICd0aWRlX2NyYWInLCBkZWxheTogMC40LCBocDogMTk1LCBzcGVlZDogMC40NCwgcmV3YXJkOiA5MCB9LFxuICAgICAgICAgIHsga2luZDogJ3NoYWRvd19iZWFzdCcsIGRlbGF5OiAxLjIsIGhwOiAxMDgsIHNwZWVkOiAwLjcyLCByZXdhcmQ6IDU1IH0sXG4gICAgICAgICAgeyBraW5kOiAnc2hhZG93X2JlYXN0JywgZGVsYXk6IDIuMCwgaHA6IDExMCwgc3BlZWQ6IDAuNzMsIHJld2FyZDogNTUgfSxcbiAgICAgICAgICB7IGtpbmQ6ICd0aWRlX2NyYWInLCBkZWxheTogMi45LCBocDogMjA1LCBzcGVlZDogMC40NSwgcmV3YXJkOiA5MCB9LFxuICAgICAgICAgIHsga2luZDogJ3NoYWRvd19iZWFzdCcsIGRlbGF5OiAzLjgsIGhwOiAxMTIsIHNwZWVkOiAwLjc0LCByZXdhcmQ6IDYwIH0sXG4gICAgICAgICAgeyBraW5kOiAnc2hhZG93X2JlYXN0JywgZGVsYXk6IDQuNiwgaHA6IDExNCwgc3BlZWQ6IDAuNzQsIHJld2FyZDogNjAgfSxcbiAgICAgICAgICB7IGtpbmQ6ICdzaGFkb3dfYmVhc3QnLCBkZWxheTogNS40LCBocDogMTE2LCBzcGVlZDogMC43NSwgcmV3YXJkOiA2MCB9LFxuICAgICAgICAgIHsga2luZDogJ3RpZGVfY3JhYicsIGRlbGF5OiA2LjMsIGhwOiAyMTUsIHNwZWVkOiAwLjQ2LCByZXdhcmQ6IDk1IH0sXG4gICAgICAgICAgeyBraW5kOiAnc2hhZG93X2JlYXN0JywgZGVsYXk6IDcuMiwgaHA6IDExOCwgc3BlZWQ6IDAuNzUsIHJld2FyZDogNjAgfSxcbiAgICAgICAgICB7IGtpbmQ6ICdzaGFkb3dfYmVhc3QnLCBkZWxheTogOC4wLCBocDogMTIwLCBzcGVlZDogMC43NiwgcmV3YXJkOiA2NSB9LFxuICAgICAgICAgIHsga2luZDogJ3RpZGVfY3JhYicsIGRlbGF5OiA5LjAsIGhwOiAyMjIsIHNwZWVkOiAwLjQ2LCByZXdhcmQ6IDEwMCB9LFxuICAgICAgICAgIHsga2luZDogJ3NoYWRvd19iZWFzdCcsIGRlbGF5OiA5LjgsIGhwOiAxMjIsIHNwZWVkOiAwLjc2LCByZXdhcmQ6IDY1IH0sXG4gICAgICAgICAgeyBraW5kOiAnc2hhZG93X2JlYXN0JywgZGVsYXk6IDEwLjYsIGhwOiAxMjQsIHNwZWVkOiAwLjc3LCByZXdhcmQ6IDY1IH0sXG4gICAgICAgICAgeyBraW5kOiAndGlkZV9jcmFiJywgZGVsYXk6IDExLjYsIGhwOiAyMjgsIHNwZWVkOiAwLjQ3LCByZXdhcmQ6IDEwNSB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgd2F2ZTogNSxcbiAgICAgICAgdGl0bGU6ICdcdTVDOUJcdTVDN0ZcdTUxQjNcdTYyMTggXHUwMEI3IFx1NUU3RFx1NUY3MVx1NzkwMVx1OUI1NCcsXG4gICAgICAgIHN1YnRpdGxlOiAnXHUzMDEwXHU1RTdEXHU1RjcxXHU3OTAxXHU5QjU0XHUzMDExXHU3Mzg3XHU5ODg2XHU3OTAxXHU2RTdFXHU2Njk3XHU2RjZFXHU3ODM0XHU2RDZBXHU4MDBDXHU2NzY1XHVGRjAxXHU4RjcwXHU1MUZCXHU4MzY3XHU1MTQ5XHU1RjMxXHU3MEI5XHU4OUU2XHU1M0QxXHU5ODdGXHU1RTI3XHU3ODM0XHU5NjMyXHVGRjAxJyxcbiAgICAgICAgaXNCb3NzOiB0cnVlLFxuICAgICAgICBib3NzS2luZDogJ3JlZWZfZmllbmQnLFxuICAgICAgICBib3NzTmFtZTogJ1x1NUU3RFx1NUY3MVx1NzkwMVx1OUI1NCcsXG4gICAgICAgIGJvc3NIcDogMTIyMCxcbiAgICAgICAgaGFzVGlkZUV2ZW50OiB0cnVlLFxuICAgICAgICB0aWRlSW50ZXJ2YWxTZWM6IDkuNSxcbiAgICAgICAgc2hyaW5rU2FmZVpvbmU6IHRydWUsXG4gICAgICAgIGNyeXN0YWxzOiBbXG4gICAgICAgICAgeyBjb2w6IDMsIHJvdzogMiB9LFxuICAgICAgICAgIHsgY29sOiA0LCByb3c6IDUgfSxcbiAgICAgICAgXSxcbiAgICAgICAgc3Bhd25zOiBbXG4gICAgICAgICAgeyBraW5kOiAnc2hhZG93X2JlYXN0JywgZGVsYXk6IDEuMiwgaHA6IDEwNCwgc3BlZWQ6IDAuNjgsIHJld2FyZDogNTAgfSxcbiAgICAgICAgICB7IGtpbmQ6ICdzaGFkb3dfYmVhc3QnLCBkZWxheTogMi4zLCBocDogMTA2LCBzcGVlZDogMC43LCByZXdhcmQ6IDUwIH0sXG4gICAgICAgICAgeyBraW5kOiAndGlkZV9jcmFiJywgZGVsYXk6IDMuNiwgaHA6IDE4MCwgc3BlZWQ6IDAuNDQsIHJld2FyZDogODAgfSxcbiAgICAgICAgICB7IGtpbmQ6ICdzaGFkb3dfYmVhc3QnLCBkZWxheTogNC45LCBocDogMTA4LCBzcGVlZDogMC43MSwgcmV3YXJkOiA1NSB9LFxuICAgICAgICAgIHsga2luZDogJ3NoYWRvd19iZWFzdCcsIGRlbGF5OiA2LjAsIGhwOiAxMTAsIHNwZWVkOiAwLjcyLCByZXdhcmQ6IDU1IH0sXG4gICAgICAgICAgeyBraW5kOiAndGlkZV9jcmFiJywgZGVsYXk6IDcuNCwgaHA6IDE5MCwgc3BlZWQ6IDAuNDUsIHJld2FyZDogODUgfSxcbiAgICAgICAgICB7IGtpbmQ6ICdzaGFkb3dfYmVhc3QnLCBkZWxheTogOC44LCBocDogMTEyLCBzcGVlZDogMC43MiwgcmV3YXJkOiA1NSB9LFxuICAgICAgICAgIHsga2luZDogJ3NoYWRvd19iZWFzdCcsIGRlbGF5OiA5LjksIGhwOiAxMTUsIHNwZWVkOiAwLjczLCByZXdhcmQ6IDYwIH0sXG4gICAgICAgICAgeyBraW5kOiAndGlkZV9jcmFiJywgZGVsYXk6IDExLjMsIGhwOiAxOTgsIHNwZWVkOiAwLjQ1LCByZXdhcmQ6IDkwIH0sXG4gICAgICAgICAgeyBraW5kOiAnc2hhZG93X2JlYXN0JywgZGVsYXk6IDEyLjYsIGhwOiAxMTgsIHNwZWVkOiAwLjc0LCByZXdhcmQ6IDYwIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG5cbiAge1xuICAgIGlkOiAnYWx0YXInLFxuICAgIGluZGV4OiAyLFxuICAgIG5hbWU6ICdcdTY2MUZcdThGODlcdTc5NkRcdTU3NUInLFxuICAgIGVuZ2xpc2hOYW1lOiAnU1RBUkxJR0hUIEFMVEFSJyxcbiAgICBzdWJ0aXRsZTogJ1x1N0IyQ1x1NEUwOVx1NUM5QiBcdTAwQjcgXHU3M0FGXHU2NjFGXHU1NzIzXHU2QkJGJyxcbiAgICBkZXNjOiAnXHU3MDZGXHU1ODU0XHU1Qzc5XHU3QUNCXHU0RThFXHU3OTZEXHU1NzVCXHU0RTJEXHU1OTJFXHVGRjBDXHU2NTRDXHU3RkE0XHU2Q0JGXHU2NjFGXHU4RjY4XHU3M0FGXHU5MDUzXHU4RkMyXHU1NkRFXHU5MDNDXHU4RkQxXHVGRjBDXHU5NzAwXHU0RUU1XHU1OTFBXHU1NDExXHU1MjA2XHU1MTQ5XHU3RjUxXHU2Nzg0XHU3QjUxXHU1MTY4XHU1NDExXHU5NjMyXHU3RUJGXHUzMDAyJyxcbiAgICBkaWZmaWN1bHR5U3RhcnM6IDMsXG4gICAgYmdLZXk6ICdiZ19hbHRhcicsXG4gICAgYmdUaHVtYjogJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9pc2xhbmRfYWx0YXJfYmcucG5nJyxcbiAgICBib3NzSWNvbjogJ2Fzc2V0cy9zcHJpdGVzL2VjbGlwc2Vfd3JhaXRoLnBuZycsXG4gICAgYm9zc0Rpc3BsYXlOYW1lOiAnXHU4NjgwXHU1MTQ5XHU2NjFGXHU3MDc1JyxcbiAgICBsaWdodGhvdXNlUG9zOiB7IGNvbDogMywgcm93OiAzIH0sXG4gICAgaW5pdGlhbExpZ2h0aG91c2VEaXI6IDAsXG4gICAgZW5lbXlQYXRoOiBbXG4gICAgICB7IGNvbDogNiwgcm93OiAzIH0sXG4gICAgICB7IGNvbDogNiwgcm93OiAyIH0sXG4gICAgICB7IGNvbDogNiwgcm93OiAxIH0sXG4gICAgICB7IGNvbDogNSwgcm93OiAxIH0sXG4gICAgICB7IGNvbDogNCwgcm93OiAxIH0sXG4gICAgICB7IGNvbDogMywgcm93OiAxIH0sXG4gICAgICB7IGNvbDogMiwgcm93OiAxIH0sXG4gICAgICB7IGNvbDogMSwgcm93OiAxIH0sXG4gICAgICB7IGNvbDogMSwgcm93OiAyIH0sXG4gICAgICB7IGNvbDogMSwgcm93OiAzIH0sXG4gICAgICB7IGNvbDogMSwgcm93OiA0IH0sXG4gICAgICB7IGNvbDogMSwgcm93OiA1IH0sXG4gICAgICB7IGNvbDogMiwgcm93OiA1IH0sXG4gICAgICB7IGNvbDogMywgcm93OiA1IH0sXG4gICAgICB7IGNvbDogNCwgcm93OiA1IH0sXG4gICAgICB7IGNvbDogNCwgcm93OiA0IH0sXG4gICAgICB7IGNvbDogNCwgcm93OiAzIH0sXG4gICAgICB7IGNvbDogMywgcm93OiAzIH0sXG4gICAgXSxcbiAgICBzdGFydGVyTGVuc2VzOiBbXG4gICAgICB7IHR5cGU6ICdzcGxpdHRlcicsIGNvbDogNSwgcm93OiAzLCBkaXI6IDYgfSxcbiAgICAgIHsgdHlwZTogJ3JlZmxlY3RvcicsIGNvbDogMiwgcm93OiAzLCBkaXI6IDIgfSxcbiAgICBdLFxuICAgIHN0YXJ0ZXJUcmF5OiBbJ3JlZmxlY3RvcicsICdhbXBsaWZpZXInXSxcbiAgICB0aWRlQ2FuZGlkYXRlczogW1xuICAgICAgeyBjb2w6IDUsIHJvdzogMiB9LFxuICAgICAgeyBjb2w6IDUsIHJvdzogNCB9LFxuICAgICAgeyBjb2w6IDMsIHJvdzogMiB9LFxuICAgICAgeyBjb2w6IDIsIHJvdzogMiB9LFxuICAgICAgeyBjb2w6IDIsIHJvdzogNCB9LFxuICAgICAgeyBjb2w6IDMsIHJvdzogNCB9LFxuICAgICAgeyBjb2w6IDAsIHJvdzogMiB9LFxuICAgICAgeyBjb2w6IDAsIHJvdzogNCB9LFxuICAgICAgeyBjb2w6IDUsIHJvdzogMCB9LFxuICAgICAgeyBjb2w6IDIsIHJvdzogNiB9LFxuICAgIF0sXG4gICAgcGFsZXR0ZToge1xuICAgICAgZnJhbWVNYXQ6IDB4MTcxYjM2LFxuICAgICAgZnJhbWVBY2NlbnQ6IDB4ZjlkODg5LFxuICAgICAgcmVjZXNzRmlsbDogMHgwZDEwMjQsXG4gICAgICBwYXRoQmFzZTogMHgyYzJiNDgsXG4gICAgICBwYXRoRmFjZTogMHg0YjRhNzAsXG4gICAgICBwYXRoQm9yZGVyOiAweGI3YTdlMCxcbiAgICAgIHRpbGVTaGFkb3c6IDB4MTYxYTMzLFxuICAgICAgdGlsZUZhY2U6IDB4MmUzNTU5LFxuICAgICAgdGlsZUJvcmRlcjogMHg4OTk5ZDQsXG4gICAgICB0aWxlSGlnaGxpZ2h0OiAweGZmZjVkYixcbiAgICAgIGxoRmFjZTogMHgzYjQwNzAsXG4gICAgICBsaFJpbTogMHhmZmU0OGUsXG4gICAgICBjaGV2cm9uQ29sb3I6IDB4ZmZlMjkxLFxuICAgICAgdGlkZUZvZzogMHgxYzBkM2QsXG4gICAgICB0aWRlUmluZzogMHhhMjY2ZmYsXG4gICAgfSxcbiAgICB3YXZlczogW1xuICAgICAge1xuICAgICAgICB3YXZlOiAxLFxuICAgICAgICB0aXRsZTogJ1x1N0IyQ1x1NEUwMFx1NkNFMiBcdTAwQjcgXHU2NjFGXHU3NkQ4XHU1MjFEXHU1NDJGJyxcbiAgICAgICAgc3VidGl0bGU6ICdcdTRFMkRcdTU5MkVcdTcwNkZcdTU4NTRcdTUzRUZcdTU0MTFcdTU2REJcdTU0NjhcdTY1M0VcdTVDMDRcdTUxNDlcdTY3NUZcdUZGMDFcdTU1ODRcdTc1MjhcdTUxODVcdTczQUZcdTcwQjlcdTRGNERcdTY3ODRcdTdCNTFcdTUxNjhcdTU0MTFcdTUxNDlcdTk2MzUnLFxuICAgICAgICBjcnlzdGFsczogW1xuICAgICAgICAgIHsgY29sOiAyLCByb3c6IDIgfSxcbiAgICAgICAgICB7IGNvbDogNSwgcm93OiA1IH0sXG4gICAgICAgIF0sXG4gICAgICAgIHNwYXduczogW1xuICAgICAgICAgIHsga2luZDogJ3NoYWRvd19iZWFzdCcsIGRlbGF5OiAxLjAsIGhwOiA5Miwgc3BlZWQ6IDAuNjYsIHJld2FyZDogNTAgfSxcbiAgICAgICAgICB7IGtpbmQ6ICdzaGFkb3dfYmVhc3QnLCBkZWxheTogMi44LCBocDogOTYsIHNwZWVkOiAwLjY4LCByZXdhcmQ6IDUwIH0sXG4gICAgICAgICAgeyBraW5kOiAndGlkZV9jcmFiJywgZGVsYXk6IDQuOCwgaHA6IDE4NSwgc3BlZWQ6IDAuNDQsIHJld2FyZDogODUgfSxcbiAgICAgICAgICB7IGtpbmQ6ICdzaGFkb3dfYmVhc3QnLCBkZWxheTogNi44LCBocDogMTAyLCBzcGVlZDogMC43LCByZXdhcmQ6IDU1IH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB3YXZlOiAyLFxuICAgICAgICB0aXRsZTogJ1x1N0IyQ1x1NEU4Q1x1NkNFMiBcdTAwQjcgXHU5NjY4XHU2NjFGXHU2Njk3XHU2RDQxJyxcbiAgICAgICAgc3VidGl0bGU6ICdcdTc5NkRcdTU3NUJcdTY2MUZcdThGNjhcdTVGMDBcdTU5Q0JcdTVGMTVcdTUyQThcdTZGNkVcdTZDNTBcdUZGMENcdTcwQjlcdTUxRkJcdTcwNkZcdTU4NTRcdTgxRUFcdThFQUJcdTRFQTZcdTUzRUZcdTY1Q0JcdThGNkNcdTUyMURcdTU5Q0JcdTUxNDlcdTY3NUZcdUZGMDEnLFxuICAgICAgICBoYXNUaWRlRXZlbnQ6IHRydWUsXG4gICAgICAgIHRpZGVJbnRlcnZhbFNlYzogOS4wLFxuICAgICAgICBjcnlzdGFsczogW1xuICAgICAgICAgIHsgY29sOiAzLCByb3c6IDIgfSxcbiAgICAgICAgICB7IGNvbDogMywgcm93OiA0IH0sXG4gICAgICAgIF0sXG4gICAgICAgIHNwYXduczogW1xuICAgICAgICAgIHsga2luZDogJ3RpZGVfY3JhYicsIGRlbGF5OiAwLjYsIGhwOiAxOTUsIHNwZWVkOiAwLjQ1LCByZXdhcmQ6IDkwIH0sXG4gICAgICAgICAgeyBraW5kOiAnc2hhZG93X2JlYXN0JywgZGVsYXk6IDEuOCwgaHA6IDEwOCwgc3BlZWQ6IDAuNzIsIHJld2FyZDogNTUgfSxcbiAgICAgICAgICB7IGtpbmQ6ICdzaGFkb3dfYmVhc3QnLCBkZWxheTogMy4xLCBocDogMTEyLCBzcGVlZDogMC43NCwgcmV3YXJkOiA2MCB9LFxuICAgICAgICAgIHsga2luZDogJ3RpZGVfY3JhYicsIGRlbGF5OiA0LjksIGhwOiAyMDUsIHNwZWVkOiAwLjQ2LCByZXdhcmQ6IDk1IH0sXG4gICAgICAgICAgeyBraW5kOiAnc2hhZG93X2JlYXN0JywgZGVsYXk6IDYuOCwgaHA6IDExOCwgc3BlZWQ6IDAuNzQsIHJld2FyZDogNjAgfSxcbiAgICAgICAgICB7IGtpbmQ6ICdzaGFkb3dfYmVhc3QnLCBkZWxheTogOC4yLCBocDogMTIwLCBzcGVlZDogMC43NiwgcmV3YXJkOiA2MCB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgd2F2ZTogMyxcbiAgICAgICAgdGl0bGU6ICdcdTdCMkNcdTRFMDlcdTZDRTIgXHUwMEI3IFx1NjYxRlx1ODY4MFx1N0YyOVx1NUY3MScsXG4gICAgICAgIHN1YnRpdGxlOiAnXHU1OTE2XHU1NzA4XHU2NjFGXHU1N0RGXHU4OEFCXHU4NjgwXHU1RjcxXHU1NDFFXHU2Q0ExXHVGRjBDXHU2NTRDXHU2RjZFXHU1MkEwXHU1MDBEXHU5MDNDXHU4RkQxXHVGRjAxXHU2RkMwXHU2RDNCXHUzMDEwXHU1MTQ5XHU2NzVGXHU4RkM3XHU4RjdEXHUzMDExXHU1RkVCXHU5MDFGXHU2RTA1XHU1NzNBXHVGRjAxJyxcbiAgICAgICAgaGFzVGlkZUV2ZW50OiB0cnVlLFxuICAgICAgICB0aWRlSW50ZXJ2YWxTZWM6IDguNSxcbiAgICAgICAgc2hyaW5rU2FmZVpvbmU6IHRydWUsXG4gICAgICAgIGNyeXN0YWxzOiBbXG4gICAgICAgICAgeyBjb2w6IDIsIHJvdzogNCB9LFxuICAgICAgICAgIHsgY29sOiA1LCByb3c6IDIgfSxcbiAgICAgICAgXSxcbiAgICAgICAgc3Bhd25zOiBbXG4gICAgICAgICAgeyBraW5kOiAnc2hhZG93X2JlYXN0JywgZGVsYXk6IDAuNCwgaHA6IDExOCwgc3BlZWQ6IDAuNzQsIHJld2FyZDogNTUgfSxcbiAgICAgICAgICB7IGtpbmQ6ICdzaGFkb3dfYmVhc3QnLCBkZWxheTogMS4yLCBocDogMTIwLCBzcGVlZDogMC43NSwgcmV3YXJkOiA1NSB9LFxuICAgICAgICAgIHsga2luZDogJ3RpZGVfY3JhYicsIGRlbGF5OiAyLjEsIGhwOiAyMTUsIHNwZWVkOiAwLjQ2LCByZXdhcmQ6IDkwIH0sXG4gICAgICAgICAgeyBraW5kOiAnc2hhZG93X2JlYXN0JywgZGVsYXk6IDMuMCwgaHA6IDEyNCwgc3BlZWQ6IDAuNzYsIHJld2FyZDogNjAgfSxcbiAgICAgICAgICB7IGtpbmQ6ICdzaGFkb3dfYmVhc3QnLCBkZWxheTogMy44LCBocDogMTI2LCBzcGVlZDogMC43NiwgcmV3YXJkOiA2MCB9LFxuICAgICAgICAgIHsga2luZDogJ3NoYWRvd19iZWFzdCcsIGRlbGF5OiA0LjYsIGhwOiAxMjgsIHNwZWVkOiAwLjc3LCByZXdhcmQ6IDYwIH0sXG4gICAgICAgICAgeyBraW5kOiAndGlkZV9jcmFiJywgZGVsYXk6IDUuNiwgaHA6IDIyNSwgc3BlZWQ6IDAuNDcsIHJld2FyZDogOTUgfSxcbiAgICAgICAgICB7IGtpbmQ6ICdzaGFkb3dfYmVhc3QnLCBkZWxheTogNi41LCBocDogMTMwLCBzcGVlZDogMC43NywgcmV3YXJkOiA2MCB9LFxuICAgICAgICAgIHsga2luZDogJ3NoYWRvd19iZWFzdCcsIGRlbGF5OiA3LjMsIGhwOiAxMzIsIHNwZWVkOiAwLjc4LCByZXdhcmQ6IDY1IH0sXG4gICAgICAgICAgeyBraW5kOiAndGlkZV9jcmFiJywgZGVsYXk6IDguMywgaHA6IDIzNSwgc3BlZWQ6IDAuNDgsIHJld2FyZDogMTAwIH0sXG4gICAgICAgICAgeyBraW5kOiAnc2hhZG93X2JlYXN0JywgZGVsYXk6IDkuMiwgaHA6IDEzNCwgc3BlZWQ6IDAuNzgsIHJld2FyZDogNjUgfSxcbiAgICAgICAgICB7IGtpbmQ6ICdzaGFkb3dfYmVhc3QnLCBkZWxheTogMTAuMCwgaHA6IDEzNiwgc3BlZWQ6IDAuNzksIHJld2FyZDogNjUgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHdhdmU6IDQsXG4gICAgICAgIHRpdGxlOiAnXHU3QjJDXHU1NkRCXHU2Q0UyIFx1MDBCNyBcdTUzQ0NcdTY2MUZcdTUxNzFcdTYzMkYnLFxuICAgICAgICBzdWJ0aXRsZTogJ1x1OUFEOFx1NUJDNlx1NUVBNlx1NUY3MVx1NTE3RFx1NTE5Qlx1NTZFMlx1NzMxQlx1NjUzQlx1Nzk2RFx1NTc1Qlx1NTE4NVx1NzNBRlx1RkYwQ1x1MzAxMFx1NTcyM1x1NTE0OVx1NjJBNFx1NzZGRVx1MzAxMVx1NTNFRlx1NUI4OFx1NjJBNFx1NzA2Rlx1NTg1NFx1RkYwMScsXG4gICAgICAgIGhhc1RpZGVFdmVudDogdHJ1ZSxcbiAgICAgICAgdGlkZUludGVydmFsU2VjOiA4LjAsXG4gICAgICAgIHNocmlua1NhZmVab25lOiB0cnVlLFxuICAgICAgICBjcnlzdGFsczogW1xuICAgICAgICAgIHsgY29sOiAzLCByb3c6IDIgfSxcbiAgICAgICAgICB7IGNvbDogMiwgcm93OiA0IH0sXG4gICAgICAgICAgeyBjb2w6IDUsIHJvdzogNCB9LFxuICAgICAgICBdLFxuICAgICAgICBzcGF3bnM6IFtcbiAgICAgICAgICB7IGtpbmQ6ICd0aWRlX2NyYWInLCBkZWxheTogMC40LCBocDogMjM1LCBzcGVlZDogMC40NywgcmV3YXJkOiAxMDAgfSxcbiAgICAgICAgICB7IGtpbmQ6ICdzaGFkb3dfYmVhc3QnLCBkZWxheTogMS4xLCBocDogMTMyLCBzcGVlZDogMC43OCwgcmV3YXJkOiA2MCB9LFxuICAgICAgICAgIHsga2luZDogJ3NoYWRvd19iZWFzdCcsIGRlbGF5OiAxLjgsIGhwOiAxMzQsIHNwZWVkOiAwLjc5LCByZXdhcmQ6IDYwIH0sXG4gICAgICAgICAgeyBraW5kOiAnc2hhZG93X2JlYXN0JywgZGVsYXk6IDIuNSwgaHA6IDEzNiwgc3BlZWQ6IDAuOCwgcmV3YXJkOiA2NSB9LFxuICAgICAgICAgIHsga2luZDogJ3RpZGVfY3JhYicsIGRlbGF5OiAzLjMsIGhwOiAyNDUsIHNwZWVkOiAwLjQ4LCByZXdhcmQ6IDEwNSB9LFxuICAgICAgICAgIHsga2luZDogJ3NoYWRvd19iZWFzdCcsIGRlbGF5OiA0LjEsIGhwOiAxMzgsIHNwZWVkOiAwLjgsIHJld2FyZDogNjUgfSxcbiAgICAgICAgICB7IGtpbmQ6ICdzaGFkb3dfYmVhc3QnLCBkZWxheTogNC44LCBocDogMTQwLCBzcGVlZDogMC44LCByZXdhcmQ6IDY1IH0sXG4gICAgICAgICAgeyBraW5kOiAndGlkZV9jcmFiJywgZGVsYXk6IDUuNiwgaHA6IDI1Miwgc3BlZWQ6IDAuNDgsIHJld2FyZDogMTA1IH0sXG4gICAgICAgICAgeyBraW5kOiAnc2hhZG93X2JlYXN0JywgZGVsYXk6IDYuNCwgaHA6IDE0Miwgc3BlZWQ6IDAuODEsIHJld2FyZDogNjUgfSxcbiAgICAgICAgICB7IGtpbmQ6ICdzaGFkb3dfYmVhc3QnLCBkZWxheTogNy4xLCBocDogMTQ0LCBzcGVlZDogMC44MSwgcmV3YXJkOiA3MCB9LFxuICAgICAgICAgIHsga2luZDogJ3NoYWRvd19iZWFzdCcsIGRlbGF5OiA3LjgsIGhwOiAxNDYsIHNwZWVkOiAwLjgyLCByZXdhcmQ6IDcwIH0sXG4gICAgICAgICAgeyBraW5kOiAndGlkZV9jcmFiJywgZGVsYXk6IDguNywgaHA6IDI2MCwgc3BlZWQ6IDAuNDksIHJld2FyZDogMTEwIH0sXG4gICAgICAgICAgeyBraW5kOiAnc2hhZG93X2JlYXN0JywgZGVsYXk6IDkuNSwgaHA6IDE0OCwgc3BlZWQ6IDAuODIsIHJld2FyZDogNzAgfSxcbiAgICAgICAgICB7IGtpbmQ6ICdzaGFkb3dfYmVhc3QnLCBkZWxheTogMTAuMiwgaHA6IDE1MCwgc3BlZWQ6IDAuODIsIHJld2FyZDogNzAgfSxcbiAgICAgICAgICB7IGtpbmQ6ICd0aWRlX2NyYWInLCBkZWxheTogMTEuMSwgaHA6IDI2OCwgc3BlZWQ6IDAuNDksIHJld2FyZDogMTE1IH0sXG4gICAgICAgICAgeyBraW5kOiAnc2hhZG93X2JlYXN0JywgZGVsYXk6IDExLjksIGhwOiAxNTIsIHNwZWVkOiAwLjgzLCByZXdhcmQ6IDc1IH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB3YXZlOiA1LFxuICAgICAgICB0aXRsZTogJ1x1NjYxRlx1NTc1Qlx1NTFCM1x1NjIxOCBcdTAwQjcgXHU4NjgwXHU1MTQ5XHU2NjFGXHU3MDc1JyxcbiAgICAgICAgc3VidGl0bGU6ICdcdTMwMTBcdTg2ODBcdTUxNDlcdTY2MUZcdTcwNzVcdTMwMTFcdTczODdcdTY2MUZcdTg2ODBcdTU5MjdcdTUxOUJcdTUxQ0NcdTdBN0FcdTVERTFcdTVGMEJcdUZGMDFcdTU5MUFcdTkwNTNcdTYyOThcdTVDMDRcdTUxNDlcdTY3NUZcdTU0MENcdTY1RjZcdTUxRkJcdTc4MzRcdTY2MUZcdTY4MzhcdTVGMzFcdTcwQjlcdUZGMDEnLFxuICAgICAgICBpc0Jvc3M6IHRydWUsXG4gICAgICAgIGJvc3NLaW5kOiAnZWNsaXBzZV93cmFpdGgnLFxuICAgICAgICBib3NzTmFtZTogJ1x1ODY4MFx1NTE0OVx1NjYxRlx1NzA3NScsXG4gICAgICAgIGJvc3NIcDogMTUyMCxcbiAgICAgICAgaGFzVGlkZUV2ZW50OiB0cnVlLFxuICAgICAgICB0aWRlSW50ZXJ2YWxTZWM6IDguNSxcbiAgICAgICAgc2hyaW5rU2FmZVpvbmU6IHRydWUsXG4gICAgICAgIGNyeXN0YWxzOiBbXG4gICAgICAgICAgeyBjb2w6IDIsIHJvdzogMiB9LFxuICAgICAgICAgIHsgY29sOiA1LCByb3c6IDQgfSxcbiAgICAgICAgXSxcbiAgICAgICAgc3Bhd25zOiBbXG4gICAgICAgICAgeyBraW5kOiAnc2hhZG93X2JlYXN0JywgZGVsYXk6IDEuMCwgaHA6IDEyNiwgc3BlZWQ6IDAuNzUsIHJld2FyZDogNjAgfSxcbiAgICAgICAgICB7IGtpbmQ6ICdzaGFkb3dfYmVhc3QnLCBkZWxheTogMS45LCBocDogMTI4LCBzcGVlZDogMC43NiwgcmV3YXJkOiA2MCB9LFxuICAgICAgICAgIHsga2luZDogJ3RpZGVfY3JhYicsIGRlbGF5OiAzLjAsIGhwOiAyMjAsIHNwZWVkOiAwLjQ2LCByZXdhcmQ6IDkwIH0sXG4gICAgICAgICAgeyBraW5kOiAnc2hhZG93X2JlYXN0JywgZGVsYXk6IDQuMSwgaHA6IDEzMCwgc3BlZWQ6IDAuNzcsIHJld2FyZDogNjAgfSxcbiAgICAgICAgICB7IGtpbmQ6ICdzaGFkb3dfYmVhc3QnLCBkZWxheTogNS4wLCBocDogMTMyLCBzcGVlZDogMC43OCwgcmV3YXJkOiA2NSB9LFxuICAgICAgICAgIHsga2luZDogJ3RpZGVfY3JhYicsIGRlbGF5OiA2LjIsIGhwOiAyMjgsIHNwZWVkOiAwLjQ3LCByZXdhcmQ6IDk1IH0sXG4gICAgICAgICAgeyBraW5kOiAnc2hhZG93X2JlYXN0JywgZGVsYXk6IDcuMywgaHA6IDEzNCwgc3BlZWQ6IDAuNzgsIHJld2FyZDogNjUgfSxcbiAgICAgICAgICB7IGtpbmQ6ICdzaGFkb3dfYmVhc3QnLCBkZWxheTogOC4yLCBocDogMTM2LCBzcGVlZDogMC43OSwgcmV3YXJkOiA2NSB9LFxuICAgICAgICAgIHsga2luZDogJ3RpZGVfY3JhYicsIGRlbGF5OiA5LjQsIGhwOiAyMzYsIHNwZWVkOiAwLjQ4LCByZXdhcmQ6IDEwMCB9LFxuICAgICAgICAgIHsga2luZDogJ3NoYWRvd19iZWFzdCcsIGRlbGF5OiAxMC41LCBocDogMTM4LCBzcGVlZDogMC43OSwgcmV3YXJkOiA2NSB9LFxuICAgICAgICAgIHsga2luZDogJ3NoYWRvd19iZWFzdCcsIGRlbGF5OiAxMS41LCBocDogMTQwLCBzcGVlZDogMC44LCByZXdhcmQ6IDcwIH0sXG4gICAgICAgICAgeyBraW5kOiAndGlkZV9jcmFiJywgZGVsYXk6IDEyLjgsIGhwOiAyNDIsIHNwZWVkOiAwLjQ4LCByZXdhcmQ6IDEwMCB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuXG4gIHtcbiAgICBpZDogJ2FieXNzJyxcbiAgICBpbmRleDogMyxcbiAgICBuYW1lOiAnXHU2REYxXHU2RTBBXHU3MDZGXHU2RDc3JyxcbiAgICBlbmdsaXNoTmFtZTogJ0FCWVNTQUwgTEFOVEVSTiBTRUEnLFxuICAgIHN1YnRpdGxlOiAnXHU3QjJDXHU1NkRCXHU1QzlCIFx1MDBCNyBcdTdFQzhcdTcxMDlcdTZERjFcdTZFMEEnLFxuICAgIGRlc2M6ICdcdTczODRcdTlFRDFcdTcwNkJcdTVDNzFcdTVDQTlcdTc2RDhcdTRFMEVcdTVFN0RcdTUxNDlcdTZENkVcdTcwNkZcdTRFQTRcdTdFQzdcdTc2ODRcdTdFQzhcdTY3ODFcdTZENzdcdTU3REZcdUZGMENcdThGQ0VcdTYzQTVcdTY3MDBcdTczMUJcdTcwQzhcdTc2ODRcdTY2OTdcdTZGNkVcdTdGMjlcdTU3MDhcdTRFMEVcdTMwMTBcdTZERjFcdTZFMEFcdTZGNkVcdTcwNzVcdTMwMTFcdTY3MkNcdTVDMEFcdUZGMDEnLFxuICAgIGRpZmZpY3VsdHlTdGFyczogNCxcbiAgICBiZ0tleTogJ2JnX2FieXNzJyxcbiAgICBiZ1RodW1iOiAnYXNzZXRzL2JhY2tncm91bmRzL2lzbGFuZF9hYnlzc19iZy5wbmcnLFxuICAgIGJvc3NJY29uOiAnYXNzZXRzL3Nwcml0ZXMvYWJ5c3NhbF9sZXZpYXRoYW4ucG5nJyxcbiAgICBib3NzRGlzcGxheU5hbWU6ICdcdTZERjFcdTZFMEFcdTZGNkVcdTcwNzVcdTAwQjdcdTUyMjlcdTdFRjRcdTU3NjYnLFxuICAgIGxpZ2h0aG91c2VQb3M6IHsgY29sOiAwLCByb3c6IDMgfSxcbiAgICBpbml0aWFsTGlnaHRob3VzZURpcjogMCxcbiAgICBlbmVteVBhdGg6IFtcbiAgICAgIHsgY29sOiA2LCByb3c6IDUgfSxcbiAgICAgIHsgY29sOiA2LCByb3c6IDQgfSxcbiAgICAgIHsgY29sOiA2LCByb3c6IDMgfSxcbiAgICAgIHsgY29sOiA2LCByb3c6IDIgfSxcbiAgICAgIHsgY29sOiA2LCByb3c6IDEgfSxcbiAgICAgIHsgY29sOiA1LCByb3c6IDEgfSxcbiAgICAgIHsgY29sOiA0LCByb3c6IDEgfSxcbiAgICAgIHsgY29sOiA0LCByb3c6IDIgfSxcbiAgICAgIHsgY29sOiA0LCByb3c6IDMgfSxcbiAgICAgIHsgY29sOiA0LCByb3c6IDQgfSxcbiAgICAgIHsgY29sOiA0LCByb3c6IDUgfSxcbiAgICAgIHsgY29sOiAzLCByb3c6IDUgfSxcbiAgICAgIHsgY29sOiAyLCByb3c6IDUgfSxcbiAgICAgIHsgY29sOiAyLCByb3c6IDQgfSxcbiAgICAgIHsgY29sOiAyLCByb3c6IDMgfSxcbiAgICAgIHsgY29sOiAyLCByb3c6IDIgfSxcbiAgICAgIHsgY29sOiAyLCByb3c6IDEgfSxcbiAgICAgIHsgY29sOiAxLCByb3c6IDEgfSxcbiAgICAgIHsgY29sOiAxLCByb3c6IDIgfSxcbiAgICAgIHsgY29sOiAxLCByb3c6IDMgfSxcbiAgICAgIHsgY29sOiAwLCByb3c6IDMgfSxcbiAgICBdLFxuICAgIHN0YXJ0ZXJMZW5zZXM6IFtcbiAgICAgIHsgdHlwZTogJ3JlZmxlY3RvcicsIGNvbDogMywgcm93OiAzLCBkaXI6IDYgfSxcbiAgICAgIHsgdHlwZTogJ3NwbGl0dGVyJywgY29sOiA1LCByb3c6IDMsIGRpcjogMCB9LFxuICAgIF0sXG4gICAgc3RhcnRlclRyYXk6IFsnYW1wbGlmaWVyJywgJ2Zyb3N0J10sXG4gICAgdGlkZUNhbmRpZGF0ZXM6IFtcbiAgICAgIHsgY29sOiA1LCByb3c6IDIgfSxcbiAgICAgIHsgY29sOiA1LCByb3c6IDQgfSxcbiAgICAgIHsgY29sOiAzLCByb3c6IDIgfSxcbiAgICAgIHsgY29sOiAzLCByb3c6IDQgfSxcbiAgICAgIHsgY29sOiAxLCByb3c6IDQgfSxcbiAgICAgIHsgY29sOiAxLCByb3c6IDUgfSxcbiAgICAgIHsgY29sOiAzLCByb3c6IDEgfSxcbiAgICAgIHsgY29sOiA1LCByb3c6IDUgfSxcbiAgICAgIHsgY29sOiAwLCByb3c6IDEgfSxcbiAgICAgIHsgY29sOiAwLCByb3c6IDUgfSxcbiAgICBdLFxuICAgIHBhbGV0dGU6IHtcbiAgICAgIGZyYW1lTWF0OiAweDBlMGYyMCxcbiAgICAgIGZyYW1lQWNjZW50OiAweGZmYTY2YixcbiAgICAgIHJlY2Vzc0ZpbGw6IDB4MDcwODE0LFxuICAgICAgcGF0aEJhc2U6IDB4MjQxZDMzLFxuICAgICAgcGF0aEZhY2U6IDB4M2IzMTUyLFxuICAgICAgcGF0aEJvcmRlcjogMHg5OTcwYzksXG4gICAgICB0aWxlU2hhZG93OiAweDEwMGYxZixcbiAgICAgIHRpbGVGYWNlOiAweDIwMjIzZCxcbiAgICAgIHRpbGVCb3JkZXI6IDB4NmY2ODllLFxuICAgICAgdGlsZUhpZ2hsaWdodDogMHhmN2UzZmYsXG4gICAgICBsaEZhY2U6IDB4MmYyODU0LFxuICAgICAgbGhSaW06IDB4ZmZiODZiLFxuICAgICAgY2hldnJvbkNvbG9yOiAweGZmYzY3ZCxcbiAgICAgIHRpZGVGb2c6IDB4MTgwNzJlLFxuICAgICAgdGlkZVJpbmc6IDB4ZDE0ZGZmLFxuICAgIH0sXG4gICAgd2F2ZXM6IFtcbiAgICAgIHtcbiAgICAgICAgd2F2ZTogMSxcbiAgICAgICAgdGl0bGU6ICdcdTdCMkNcdTRFMDBcdTZDRTIgXHUwMEI3IFx1NkRGMVx1NkUwQVx1NUU4Rlx1NUU1NScsXG4gICAgICAgIHN1YnRpdGxlOiAnXHU1MjI5XHU3NTI4XHU4NkM3XHU1RjYyXHU2REYxXHU2RDc3XHU5MDFBXHU5MDUzXHU1RTAzXHU3RjZFXHU1QkQyXHU1MUIwXHU0RTBFXHU1ODlFXHU1RTQ1XHU1MTQ5XHU2NzVGXHVGRjBDXHU4NEM0XHU3OUVGXHU5NjNGXHU2Rjg4XHU1MTQ5XHU4MEZEXHVGRjAxJyxcbiAgICAgICAgY3J5c3RhbHM6IFtcbiAgICAgICAgICB7IGNvbDogMywgcm93OiAxIH0sXG4gICAgICAgICAgeyBjb2w6IDUsIHJvdzogNSB9LFxuICAgICAgICBdLFxuICAgICAgICBzcGF3bnM6IFtcbiAgICAgICAgICB7IGtpbmQ6ICdzaGFkb3dfYmVhc3QnLCBkZWxheTogMC44LCBocDogMTEyLCBzcGVlZDogMC43LCByZXdhcmQ6IDU1IH0sXG4gICAgICAgICAgeyBraW5kOiAnc2hhZG93X2JlYXN0JywgZGVsYXk6IDIuMywgaHA6IDExNiwgc3BlZWQ6IDAuNzIsIHJld2FyZDogNTUgfSxcbiAgICAgICAgICB7IGtpbmQ6ICd0aWRlX2NyYWInLCBkZWxheTogNC4xLCBocDogMjIwLCBzcGVlZDogMC40NSwgcmV3YXJkOiA5NSB9LFxuICAgICAgICAgIHsga2luZDogJ3NoYWRvd19iZWFzdCcsIGRlbGF5OiA2LjAsIGhwOiAxMjAsIHNwZWVkOiAwLjc0LCByZXdhcmQ6IDYwIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB3YXZlOiAyLFxuICAgICAgICB0aXRsZTogJ1x1N0IyQ1x1NEU4Q1x1NkNFMiBcdTAwQjcgXHU2Njk3XHU3MDZGXHU1REUxXHU2RTM4JyxcbiAgICAgICAgc3VidGl0bGU6ICdcdTZERjFcdTZFMEFcdTVGNzFcdTk2RkVcdTU0MUVcdTU2NkNcdTUxNDlcdThERUZcdUZGMDFcdTdFRDNcdTU0MDhcdTUxNDlcdTY2NzZcdTUxNzFcdTlFMjNcdTRFMEVcdTYyOThcdTVDMDRcdTgxMDlcdTUxQjJcdTdBODFcdTc4MzRcdTVDMDFcdTk1MDEnLFxuICAgICAgICBoYXNUaWRlRXZlbnQ6IHRydWUsXG4gICAgICAgIHRpZGVJbnRlcnZhbFNlYzogOC41LFxuICAgICAgICBjcnlzdGFsczogW1xuICAgICAgICAgIHsgY29sOiAzLCByb3c6IDQgfSxcbiAgICAgICAgICB7IGNvbDogNSwgcm93OiAyIH0sXG4gICAgICAgIF0sXG4gICAgICAgIHNwYXduczogW1xuICAgICAgICAgIHsga2luZDogJ3RpZGVfY3JhYicsIGRlbGF5OiAwLjUsIGhwOiAyMzUsIHNwZWVkOiAwLjQ2LCByZXdhcmQ6IDEwMCB9LFxuICAgICAgICAgIHsga2luZDogJ3NoYWRvd19iZWFzdCcsIGRlbGF5OiAxLjcsIGhwOiAxMjgsIHNwZWVkOiAwLjc2LCByZXdhcmQ6IDYwIH0sXG4gICAgICAgICAgeyBraW5kOiAnc2hhZG93X2JlYXN0JywgZGVsYXk6IDIuOSwgaHA6IDEzMiwgc3BlZWQ6IDAuNzgsIHJld2FyZDogNjUgfSxcbiAgICAgICAgICB7IGtpbmQ6ICd0aWRlX2NyYWInLCBkZWxheTogNC41LCBocDogMjQ1LCBzcGVlZDogMC40NywgcmV3YXJkOiAxMDUgfSxcbiAgICAgICAgICB7IGtpbmQ6ICdzaGFkb3dfYmVhc3QnLCBkZWxheTogNi4yLCBocDogMTM2LCBzcGVlZDogMC43OCwgcmV3YXJkOiA2NSB9LFxuICAgICAgICAgIHsga2luZDogJ3NoYWRvd19iZWFzdCcsIGRlbGF5OiA3LjYsIGhwOiAxNDAsIHNwZWVkOiAwLjgsIHJld2FyZDogNzAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHdhdmU6IDMsXG4gICAgICAgIHRpdGxlOiAnXHU3QjJDXHU0RTA5XHU2Q0UyIFx1MDBCNyBcdTlFRDFcdTZGNkVcdTdGMjlcdTU3MDgnLFxuICAgICAgICBzdWJ0aXRsZTogJ1x1NkRGMVx1NkUwQVx1OUVEMVx1NkY2RVx1NEVDRVx1NTZEQlx1OTc2Mlx1NjUzNlx1N0YyOVx1NUI4OVx1NTE2OFx1NTMzQVx1RkYwMVx1NUI4OFx1NEY0Rlx1NEUyRFx1NUZDM1x1NjI5OFx1NUMwNFx1ODI4Mlx1NzBCOScsXG4gICAgICAgIGhhc1RpZGVFdmVudDogdHJ1ZSxcbiAgICAgICAgdGlkZUludGVydmFsU2VjOiA4LjAsXG4gICAgICAgIHNocmlua1NhZmVab25lOiB0cnVlLFxuICAgICAgICBjcnlzdGFsczogW1xuICAgICAgICAgIHsgY29sOiAxLCByb3c6IDUgfSxcbiAgICAgICAgICB7IGNvbDogNSwgcm93OiA0IH0sXG4gICAgICAgIF0sXG4gICAgICAgIHNwYXduczogW1xuICAgICAgICAgIHsga2luZDogJ3NoYWRvd19iZWFzdCcsIGRlbGF5OiAwLjUsIGhwOiAxNDIsIHNwZWVkOiAwLjc4LCByZXdhcmQ6IDcwIH0sXG4gICAgICAgICAgeyBraW5kOiAndGlkZV9jcmFiJywgZGVsYXk6IDEuOCwgaHA6IDI2MCwgc3BlZWQ6IDAuNDgsIHJld2FyZDogMTEwIH0sXG4gICAgICAgICAgeyBraW5kOiAnc2hhZG93X2JlYXN0JywgZGVsYXk6IDMuMSwgaHA6IDE0Niwgc3BlZWQ6IDAuOCwgcmV3YXJkOiA3MCB9LFxuICAgICAgICAgIHsga2luZDogJ3RpZGVfY3JhYicsIGRlbGF5OiA0LjgsIGhwOiAyNzAsIHNwZWVkOiAwLjQ4LCByZXdhcmQ6IDExNSB9LFxuICAgICAgICAgIHsga2luZDogJ3NoYWRvd19iZWFzdCcsIGRlbGF5OiA2LjMsIGhwOiAxNTAsIHNwZWVkOiAwLjgyLCByZXdhcmQ6IDc1IH0sXG4gICAgICAgICAgeyBraW5kOiAnc2hhZG93X2JlYXN0JywgZGVsYXk6IDcuNywgaHA6IDE1NCwgc3BlZWQ6IDAuODIsIHJld2FyZDogNzUgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHdhdmU6IDQsXG4gICAgICAgIHRpdGxlOiAnXHU3QjJDXHU1NkRCXHU2Q0UyIFx1MDBCNyBcdTcyQzJcdTZGOUNcdTdBODFcdTg4QUQnLFxuICAgICAgICBzdWJ0aXRsZTogJ1x1NTNDQ1x1NTAwRFx1OTFDRFx1NzUzMlx1NkY2RVx1ODdGOVx1NEUwRVx1NjY5N1x1NTE3RFx1NzJDMlx1NkY2RVx1NTM4Qlx1NTg4M1x1RkYwQ1x1Nzg2RVx1NEZERFx1NUJEMlx1NTFCMFx1OTU1Q1x1NEUwRVx1NzIwNlx1ODhDMlx1OTU1Q1x1OEZERVx1OTUwMVx1NzUxRlx1NjU0OFx1RkYwMScsXG4gICAgICAgIGhhc1RpZGVFdmVudDogdHJ1ZSxcbiAgICAgICAgdGlkZUludGVydmFsU2VjOiA3LjUsXG4gICAgICAgIHNocmlua1NhZmVab25lOiB0cnVlLFxuICAgICAgICBjcnlzdGFsczogW1xuICAgICAgICAgIHsgY29sOiAzLCByb3c6IDIgfSxcbiAgICAgICAgICB7IGNvbDogMywgcm93OiA0IH0sXG4gICAgICAgIF0sXG4gICAgICAgIHNwYXduczogW1xuICAgICAgICAgIHsga2luZDogJ3RpZGVfY3JhYicsIGRlbGF5OiAwLjQsIGhwOiAyNzAsIHNwZWVkOiAwLjQ4LCByZXdhcmQ6IDExMCB9LFxuICAgICAgICAgIHsga2luZDogJ3NoYWRvd19iZWFzdCcsIGRlbGF5OiAxLjEsIGhwOiAxNTIsIHNwZWVkOiAwLjgyLCByZXdhcmQ6IDcwIH0sXG4gICAgICAgICAgeyBraW5kOiAnc2hhZG93X2JlYXN0JywgZGVsYXk6IDEuOCwgaHA6IDE1NCwgc3BlZWQ6IDAuODIsIHJld2FyZDogNzAgfSxcbiAgICAgICAgICB7IGtpbmQ6ICd0aWRlX2NyYWInLCBkZWxheTogMi42LCBocDogMjc4LCBzcGVlZDogMC40OSwgcmV3YXJkOiAxMTUgfSxcbiAgICAgICAgICB7IGtpbmQ6ICdzaGFkb3dfYmVhc3QnLCBkZWxheTogMy4zLCBocDogMTU4LCBzcGVlZDogMC44MywgcmV3YXJkOiA3NSB9LFxuICAgICAgICAgIHsga2luZDogJ3NoYWRvd19iZWFzdCcsIGRlbGF5OiA0LjAsIGhwOiAxNjAsIHNwZWVkOiAwLjg0LCByZXdhcmQ6IDc1IH0sXG4gICAgICAgICAgeyBraW5kOiAnc2hhZG93X2JlYXN0JywgZGVsYXk6IDQuNywgaHA6IDE2Miwgc3BlZWQ6IDAuODQsIHJld2FyZDogNzUgfSxcbiAgICAgICAgICB7IGtpbmQ6ICd0aWRlX2NyYWInLCBkZWxheTogNS41LCBocDogMjg1LCBzcGVlZDogMC40OSwgcmV3YXJkOiAxMjAgfSxcbiAgICAgICAgICB7IGtpbmQ6ICdzaGFkb3dfYmVhc3QnLCBkZWxheTogNi4zLCBocDogMTY0LCBzcGVlZDogMC44NCwgcmV3YXJkOiA4MCB9LFxuICAgICAgICAgIHsga2luZDogJ3NoYWRvd19iZWFzdCcsIGRlbGF5OiA3LjAsIGhwOiAxNjYsIHNwZWVkOiAwLjg1LCByZXdhcmQ6IDgwIH0sXG4gICAgICAgICAgeyBraW5kOiAndGlkZV9jcmFiJywgZGVsYXk6IDcuOSwgaHA6IDI5Miwgc3BlZWQ6IDAuNSwgcmV3YXJkOiAxMjAgfSxcbiAgICAgICAgICB7IGtpbmQ6ICdzaGFkb3dfYmVhc3QnLCBkZWxheTogOC42LCBocDogMTY4LCBzcGVlZDogMC44NSwgcmV3YXJkOiA4MCB9LFxuICAgICAgICAgIHsga2luZDogJ3NoYWRvd19iZWFzdCcsIGRlbGF5OiA5LjMsIGhwOiAxNzAsIHNwZWVkOiAwLjg1LCByZXdhcmQ6IDg1IH0sXG4gICAgICAgICAgeyBraW5kOiAndGlkZV9jcmFiJywgZGVsYXk6IDEwLjIsIGhwOiAyOTgsIHNwZWVkOiAwLjUsIHJld2FyZDogMTI1IH0sXG4gICAgICAgICAgeyBraW5kOiAnc2hhZG93X2JlYXN0JywgZGVsYXk6IDExLjAsIGhwOiAxNzQsIHNwZWVkOiAwLjg2LCByZXdhcmQ6IDg1IH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB3YXZlOiA1LFxuICAgICAgICB0aXRsZTogJ1x1N0IyQ1x1NEU5NFx1NkNFMiBcdTAwQjcgXHU5RUNFXHU2NjBFXHU1MjREXHU1OTFDJyxcbiAgICAgICAgc3VidGl0bGU6ICdcdTZERjFcdTZFMEFcdTYwM0JcdTY1M0JcdTUyNERcdTU5MUNcdUZGMDFcdTk0RkFcdTU5MjlcdTc2RDZcdTU3MzBcdTc2ODRcdTY2OTdcdTUxN0RcdTcyQzJcdTZGNkVcdTY3NjVcdTg4QURcdUZGMENcdTUxNjhcdTVGMDBcdTc5RDhcdTZDRDVcdThGQ0VcdTYyMThcdUZGMDEnLFxuICAgICAgICBoYXNUaWRlRXZlbnQ6IHRydWUsXG4gICAgICAgIHRpZGVJbnRlcnZhbFNlYzogNy41LFxuICAgICAgICBzaHJpbmtTYWZlWm9uZTogdHJ1ZSxcbiAgICAgICAgY3J5c3RhbHM6IFtcbiAgICAgICAgICB7IGNvbDogMywgcm93OiAxIH0sXG4gICAgICAgICAgeyBjb2w6IDEsIHJvdzogNSB9LFxuICAgICAgICAgIHsgY29sOiA1LCByb3c6IDQgfSxcbiAgICAgICAgXSxcbiAgICAgICAgc3Bhd25zOiBbXG4gICAgICAgICAgeyBraW5kOiAnc2hhZG93X2JlYXN0JywgZGVsYXk6IDAuMzUsIGhwOiAxNzAsIHNwZWVkOiAwLjg0LCByZXdhcmQ6IDgwIH0sXG4gICAgICAgICAgeyBraW5kOiAnc2hhZG93X2JlYXN0JywgZGVsYXk6IDAuOTUsIGhwOiAxNzIsIHNwZWVkOiAwLjg1LCByZXdhcmQ6IDgwIH0sXG4gICAgICAgICAgeyBraW5kOiAndGlkZV9jcmFiJywgZGVsYXk6IDEuNjUsIGhwOiAyOTUsIHNwZWVkOiAwLjUsIHJld2FyZDogMTIwIH0sXG4gICAgICAgICAgeyBraW5kOiAnc2hhZG93X2JlYXN0JywgZGVsYXk6IDIuMywgaHA6IDE3NCwgc3BlZWQ6IDAuODUsIHJld2FyZDogODAgfSxcbiAgICAgICAgICB7IGtpbmQ6ICdzaGFkb3dfYmVhc3QnLCBkZWxheTogMi45LCBocDogMTc2LCBzcGVlZDogMC44NiwgcmV3YXJkOiA4NSB9LFxuICAgICAgICAgIHsga2luZDogJ3NoYWRvd19iZWFzdCcsIGRlbGF5OiAzLjUsIGhwOiAxNzgsIHNwZWVkOiAwLjg2LCByZXdhcmQ6IDg1IH0sXG4gICAgICAgICAgeyBraW5kOiAndGlkZV9jcmFiJywgZGVsYXk6IDQuMiwgaHA6IDMwNSwgc3BlZWQ6IDAuNSwgcmV3YXJkOiAxMjUgfSxcbiAgICAgICAgICB7IGtpbmQ6ICdzaGFkb3dfYmVhc3QnLCBkZWxheTogNC44NSwgaHA6IDE4MCwgc3BlZWQ6IDAuODYsIHJld2FyZDogODUgfSxcbiAgICAgICAgICB7IGtpbmQ6ICdzaGFkb3dfYmVhc3QnLCBkZWxheTogNS40NSwgaHA6IDE4Miwgc3BlZWQ6IDAuODcsIHJld2FyZDogODUgfSxcbiAgICAgICAgICB7IGtpbmQ6ICd0aWRlX2NyYWInLCBkZWxheTogNi4yLCBocDogMzEyLCBzcGVlZDogMC41MSwgcmV3YXJkOiAxMzAgfSxcbiAgICAgICAgICB7IGtpbmQ6ICdzaGFkb3dfYmVhc3QnLCBkZWxheTogNi44NSwgaHA6IDE4NCwgc3BlZWQ6IDAuODcsIHJld2FyZDogOTAgfSxcbiAgICAgICAgICB7IGtpbmQ6ICdzaGFkb3dfYmVhc3QnLCBkZWxheTogNy40NSwgaHA6IDE4Niwgc3BlZWQ6IDAuODcsIHJld2FyZDogOTAgfSxcbiAgICAgICAgICB7IGtpbmQ6ICdzaGFkb3dfYmVhc3QnLCBkZWxheTogOC4wNSwgaHA6IDE4OCwgc3BlZWQ6IDAuODgsIHJld2FyZDogOTAgfSxcbiAgICAgICAgICB7IGtpbmQ6ICd0aWRlX2NyYWInLCBkZWxheTogOC44LCBocDogMzIwLCBzcGVlZDogMC41MSwgcmV3YXJkOiAxMzAgfSxcbiAgICAgICAgICB7IGtpbmQ6ICdzaGFkb3dfYmVhc3QnLCBkZWxheTogOS40NSwgaHA6IDE5MCwgc3BlZWQ6IDAuODgsIHJld2FyZDogOTAgfSxcbiAgICAgICAgICB7IGtpbmQ6ICdzaGFkb3dfYmVhc3QnLCBkZWxheTogMTAuMDUsIGhwOiAxOTIsIHNwZWVkOiAwLjg4LCByZXdhcmQ6IDk1IH0sXG4gICAgICAgICAgeyBraW5kOiAndGlkZV9jcmFiJywgZGVsYXk6IDEwLjgsIGhwOiAzMjYsIHNwZWVkOiAwLjUyLCByZXdhcmQ6IDEzNSB9LFxuICAgICAgICAgIHsga2luZDogJ3NoYWRvd19iZWFzdCcsIGRlbGF5OiAxMS40NSwgaHA6IDE5NCwgc3BlZWQ6IDAuODksIHJld2FyZDogOTUgfSxcbiAgICAgICAgICB7IGtpbmQ6ICdzaGFkb3dfYmVhc3QnLCBkZWxheTogMTIuMSwgaHA6IDE5Niwgc3BlZWQ6IDAuODksIHJld2FyZDogOTUgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHdhdmU6IDYsXG4gICAgICAgIHRpdGxlOiAnXHU2NzAwXHU3RUM4XHU1MUIzXHU2MjE4IFx1MDBCNyBcdTZERjFcdTZFMEFcdTZGNkVcdTcwNzUnLFxuICAgICAgICBzdWJ0aXRsZTogJ1x1MzAxMFx1NkRGMVx1NkUwQVx1NkY2RVx1NzA3NVx1MDBCN1x1NTIyOVx1N0VGNFx1NTc2Nlx1MzAxMVx1N0VERlx1NUZBMVx1NjY5N1x1NkQ3N1x1NTkyN1x1NTE5Qlx1ODJDRlx1OTE5Mlx1RkYwMVx1NTFGQlx1NzgzNFx1NEUwOVx1NTkyN1x1NUYzMVx1NzBCOVx1NjgzOFx1NUZDM1x1RkYwQ1x1OTFDRFx1NzFDM1x1NzA2Rlx1NkQ3N1x1OUVDRVx1NjYwRVx1RkYwMScsXG4gICAgICAgIGlzQm9zczogdHJ1ZSxcbiAgICAgICAgYm9zc0tpbmQ6ICdhYnlzc2FsX2xldmlhdGhhbicsXG4gICAgICAgIGJvc3NOYW1lOiAnXHU2REYxXHU2RTBBXHU2RjZFXHU3MDc1XHUwMEI3XHU1MjI5XHU3RUY0XHU1NzY2JyxcbiAgICAgICAgYm9zc0hwOiAxOTUwLFxuICAgICAgICBoYXNUaWRlRXZlbnQ6IHRydWUsXG4gICAgICAgIHRpZGVJbnRlcnZhbFNlYzogOC4wLFxuICAgICAgICBzaHJpbmtTYWZlWm9uZTogdHJ1ZSxcbiAgICAgICAgY3J5c3RhbHM6IFtcbiAgICAgICAgICB7IGNvbDogMywgcm93OiAyIH0sXG4gICAgICAgICAgeyBjb2w6IDUsIHJvdzogNCB9LFxuICAgICAgICBdLFxuICAgICAgICBzcGF3bnM6IFtcbiAgICAgICAgICB7IGtpbmQ6ICdzaGFkb3dfYmVhc3QnLCBkZWxheTogMC45LCBocDogMTYyLCBzcGVlZDogMC44MiwgcmV3YXJkOiA3NSB9LFxuICAgICAgICAgIHsga2luZDogJ3NoYWRvd19iZWFzdCcsIGRlbGF5OiAxLjcsIGhwOiAxNjUsIHNwZWVkOiAwLjgzLCByZXdhcmQ6IDc1IH0sXG4gICAgICAgICAgeyBraW5kOiAndGlkZV9jcmFiJywgZGVsYXk6IDIuNywgaHA6IDI3NSwgc3BlZWQ6IDAuNDksIHJld2FyZDogMTEwIH0sXG4gICAgICAgICAgeyBraW5kOiAnc2hhZG93X2JlYXN0JywgZGVsYXk6IDMuNiwgaHA6IDE2OCwgc3BlZWQ6IDAuODMsIHJld2FyZDogODAgfSxcbiAgICAgICAgICB7IGtpbmQ6ICdzaGFkb3dfYmVhc3QnLCBkZWxheTogNC40LCBocDogMTcwLCBzcGVlZDogMC44NCwgcmV3YXJkOiA4MCB9LFxuICAgICAgICAgIHsga2luZDogJ3RpZGVfY3JhYicsIGRlbGF5OiA1LjUsIGhwOiAyODIsIHNwZWVkOiAwLjUsIHJld2FyZDogMTE1IH0sXG4gICAgICAgICAgeyBraW5kOiAnc2hhZG93X2JlYXN0JywgZGVsYXk6IDYuNCwgaHA6IDE3Miwgc3BlZWQ6IDAuODQsIHJld2FyZDogODAgfSxcbiAgICAgICAgICB7IGtpbmQ6ICdzaGFkb3dfYmVhc3QnLCBkZWxheTogNy4yLCBocDogMTc0LCBzcGVlZDogMC44NSwgcmV3YXJkOiA4NSB9LFxuICAgICAgICAgIHsga2luZDogJ3NoYWRvd19iZWFzdCcsIGRlbGF5OiA4LjAsIGhwOiAxNzYsIHNwZWVkOiAwLjg1LCByZXdhcmQ6IDg1IH0sXG4gICAgICAgICAgeyBraW5kOiAndGlkZV9jcmFiJywgZGVsYXk6IDkuMSwgaHA6IDI5MCwgc3BlZWQ6IDAuNSwgcmV3YXJkOiAxMjAgfSxcbiAgICAgICAgICB7IGtpbmQ6ICdzaGFkb3dfYmVhc3QnLCBkZWxheTogMTAuMCwgaHA6IDE3OCwgc3BlZWQ6IDAuODUsIHJld2FyZDogODUgfSxcbiAgICAgICAgICB7IGtpbmQ6ICdzaGFkb3dfYmVhc3QnLCBkZWxheTogMTAuOCwgaHA6IDE4MCwgc3BlZWQ6IDAuODYsIHJld2FyZDogODUgfSxcbiAgICAgICAgICB7IGtpbmQ6ICd0aWRlX2NyYWInLCBkZWxheTogMTEuOSwgaHA6IDI5OCwgc3BlZWQ6IDAuNTEsIHJld2FyZDogMTI1IH0sXG4gICAgICAgICAgeyBraW5kOiAnc2hhZG93X2JlYXN0JywgZGVsYXk6IDEyLjgsIGhwOiAxODIsIHNwZWVkOiAwLjg2LCByZXdhcmQ6IDkwIH0sXG4gICAgICAgICAgeyBraW5kOiAnc2hhZG93X2JlYXN0JywgZGVsYXk6IDEzLjcsIGhwOiAxODQsIHNwZWVkOiAwLjg2LCByZXdhcmQ6IDkwIH0sXG4gICAgICAgICAgeyBraW5kOiAndGlkZV9jcmFiJywgZGVsYXk6IDE0LjgsIGhwOiAzMDUsIHNwZWVkOiAwLjUxLCByZXdhcmQ6IDEyNSB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuXTtcblxuZXhwb3J0IGZ1bmN0aW9uIGdldElzbGFuZEJ5SWQoaWQ6IElzbGFuZElkKTogSXNsYW5kQ29uZmlnIHtcbiAgcmV0dXJuIElTTEFORFMuZmluZCgoaXNsKSA9PiBpc2wuaWQgPT09IGlkKSA/PyBJU0xBTkRTWzBdO1xufVxuIiwgImltcG9ydCB7IEJlYW1TZWdtZW50LCBHcmlkQ29vcmQsIExlbnNJdGVtIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBHUklEX1NJWkUgPSA3O1xuXG5leHBvcnQgY29uc3QgRElSX1ZFQ1RPUlM6IFJlYWRvbmx5QXJyYXk8eyBkYzogbnVtYmVyOyBkcjogbnVtYmVyOyBhbmdsZVJhZDogbnVtYmVyOyBsYWJlbDogc3RyaW5nIH0+ID0gW1xuICB7IGRjOiAxLCBkcjogMCwgYW5nbGVSYWQ6IDAsIGxhYmVsOiAnXHU0RTFDJyB9LFxuICB7IGRjOiAxLCBkcjogMSwgYW5nbGVSYWQ6IE1hdGguUEkgKiAwLjI1LCBsYWJlbDogJ1x1NEUxQ1x1NTM1NycgfSxcbiAgeyBkYzogMCwgZHI6IDEsIGFuZ2xlUmFkOiBNYXRoLlBJICogMC41LCBsYWJlbDogJ1x1NTM1NycgfSxcbiAgeyBkYzogLTEsIGRyOiAxLCBhbmdsZVJhZDogTWF0aC5QSSAqIDAuNzUsIGxhYmVsOiAnXHU4OTdGXHU1MzU3JyB9LFxuICB7IGRjOiAtMSwgZHI6IDAsIGFuZ2xlUmFkOiBNYXRoLlBJLCBsYWJlbDogJ1x1ODk3RicgfSxcbiAgeyBkYzogLTEsIGRyOiAtMSwgYW5nbGVSYWQ6IC1NYXRoLlBJICogMC43NSwgbGFiZWw6ICdcdTg5N0ZcdTUzMTcnIH0sXG4gIHsgZGM6IDAsIGRyOiAtMSwgYW5nbGVSYWQ6IC1NYXRoLlBJICogMC41LCBsYWJlbDogJ1x1NTMxNycgfSxcbiAgeyBkYzogMSwgZHI6IC0xLCBhbmdsZVJhZDogLU1hdGguUEkgKiAwLjI1LCBsYWJlbDogJ1x1NEUxQ1x1NTMxNycgfSxcbl07XG5cbmV4cG9ydCBpbnRlcmZhY2UgT3B0aWNzUGFyYW1zIHtcbiAgbGlnaHRob3VzZVBvczogR3JpZENvb3JkO1xuICBsaWdodGhvdXNlRGlyOiBudW1iZXI7XG4gIGxlbnNlczogTGVuc0l0ZW1bXTtcbiAgc2hhZG93VGlsZXM6IFNldDxzdHJpbmc+O1xuICBtYXhFbmVyZ3k6IG51bWJlcjtcbiAgYmFzZURhbWFnZU11bHRpcGxpZXI6IG51bWJlcjtcbiAgc3BsaXR0ZXJSZXRlbnRpb246IG51bWJlcjtcbiAgc3BsaXR0ZXJFeHRyYUJyYW5jaGVzPzogYm9vbGVhbjtcbiAgYW1wbGlmaWVyQm9vc3Q6IG51bWJlcjtcbiAgcGllcmNlU2hhZG93VGlsZXM6IGJvb2xlYW47XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB0aWxlS2V5KGNvbDogbnVtYmVyLCByb3c6IG51bWJlcik6IHN0cmluZyB7XG4gIHJldHVybiBgJHtjb2x9LCR7cm93fWA7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB0cmFjZUxpZ2h0QmVhbXMocGFyYW1zOiBPcHRpY3NQYXJhbXMpOiBCZWFtU2VnbWVudFtdIHtcbiAgY29uc3Qgc2VnbWVudHM6IEJlYW1TZWdtZW50W10gPSBbXTtcbiAgY29uc3QgbGVuc01hcCA9IG5ldyBNYXA8c3RyaW5nLCBMZW5zSXRlbT4oKTtcbiAgZm9yIChjb25zdCBsZW5zIG9mIHBhcmFtcy5sZW5zZXMpIHtcbiAgICBsZW5zTWFwLnNldCh0aWxlS2V5KGxlbnMuY29sLCBsZW5zLnJvdyksIGxlbnMpO1xuICB9XG5cbiAgaW50ZXJmYWNlIFJheUpvYiB7XG4gICAgY29sOiBudW1iZXI7XG4gICAgcm93OiBudW1iZXI7XG4gICAgZGlyOiBudW1iZXI7XG4gICAgZW5lcmd5TGVmdDogbnVtYmVyO1xuICAgIGRhbWFnZU11bHRpcGxpZXI6IG51bWJlcjtcbiAgICBoYXNGcm9zdDogYm9vbGVhbjtcbiAgICBoYXNCdXJzdDogYm9vbGVhbjtcbiAgICBpc1NwbGl0Q2hpbGQ6IGJvb2xlYW47XG4gIH1cblxuICBjb25zdCBxdWV1ZTogUmF5Sm9iW10gPSBbXG4gICAge1xuICAgICAgY29sOiBwYXJhbXMubGlnaHRob3VzZVBvcy5jb2wsXG4gICAgICByb3c6IHBhcmFtcy5saWdodGhvdXNlUG9zLnJvdyxcbiAgICAgIGRpcjogKChwYXJhbXMubGlnaHRob3VzZURpciAlIDgpICsgOCkgJSA4LFxuICAgICAgZW5lcmd5TGVmdDogcGFyYW1zLm1heEVuZXJneSxcbiAgICAgIGRhbWFnZU11bHRpcGxpZXI6IHBhcmFtcy5iYXNlRGFtYWdlTXVsdGlwbGllcixcbiAgICAgIGhhc0Zyb3N0OiBmYWxzZSxcbiAgICAgIGhhc0J1cnN0OiBmYWxzZSxcbiAgICAgIGlzU3BsaXRDaGlsZDogZmFsc2UsXG4gICAgfSxcbiAgXTtcblxuICBjb25zdCB2aXNpdGVkT3V0UmF5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBtYXhTZWdtZW50cyA9IDQ4O1xuXG4gIHdoaWxlIChxdWV1ZS5sZW5ndGggPiAwICYmIHNlZ21lbnRzLmxlbmd0aCA8IG1heFNlZ21lbnRzKSB7XG4gICAgY29uc3QgcmF5ID0gcXVldWUuc2hpZnQoKSE7XG4gICAgY29uc3Qgb3V0U3RhdGVLZXkgPSBgJHtyYXkuY29sfSwke3JheS5yb3d9LCR7cmF5LmRpcn1gO1xuICAgIGlmICh2aXNpdGVkT3V0UmF5cy5oYXMob3V0U3RhdGVLZXkpKSBjb250aW51ZTtcbiAgICB2aXNpdGVkT3V0UmF5cy5hZGQob3V0U3RhdGVLZXkpO1xuXG4gICAgY29uc3QgdmVjID0gRElSX1ZFQ1RPUlNbcmF5LmRpcl07XG4gICAgbGV0IGMgPSByYXkuY29sO1xuICAgIGxldCByID0gcmF5LnJvdztcbiAgICBsZXQgY3VycmVudE11bHQgPSByYXkuZGFtYWdlTXVsdGlwbGllcjtcbiAgICBsZXQgaGl0U3RvcCA9IGZhbHNlO1xuXG4gICAgd2hpbGUgKHRydWUpIHtcbiAgICAgIGNvbnN0IG5jID0gYyArIHZlYy5kYztcbiAgICAgIGNvbnN0IG5yID0gciArIHZlYy5kcjtcblxuICAgICAgaWYgKG5jIDwgMCB8fCBuYyA+PSBHUklEX1NJWkUgfHwgbnIgPCAwIHx8IG5yID49IEdSSURfU0laRSkge1xuICAgICAgICAvLyBFeHRlbmQgc2xpZ2h0bHkgb2ZmLWdyaWQgaW50byBkYXJrIHNlYSBmb3IgdmlzdWFsIGZsYWlyXG4gICAgICAgIHNlZ21lbnRzLnB1c2goe1xuICAgICAgICAgIGZyb21Db2w6IHJheS5jb2wsXG4gICAgICAgICAgZnJvbVJvdzogcmF5LnJvdyxcbiAgICAgICAgICB0b0NvbDogYyArIHZlYy5kYyAqIDAuNDgsXG4gICAgICAgICAgdG9Sb3c6IHIgKyB2ZWMuZHIgKiAwLjQ4LFxuICAgICAgICAgIGRpcjogcmF5LmRpcixcbiAgICAgICAgICBkYW1hZ2VNdWx0aXBsaWVyOiBjdXJyZW50TXVsdCxcbiAgICAgICAgICBoYXNGcm9zdDogcmF5Lmhhc0Zyb3N0LFxuICAgICAgICAgIGhhc0J1cnN0OiByYXkuaGFzQnVyc3QsXG4gICAgICAgICAgZW5lcmd5TGVmdDogcmF5LmVuZXJneUxlZnQsXG4gICAgICAgICAgaXNTcGxpdENoaWxkOiByYXkuaXNTcGxpdENoaWxkLFxuICAgICAgICB9KTtcbiAgICAgICAgaGl0U3RvcCA9IHRydWU7XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuXG4gICAgICBjID0gbmM7XG4gICAgICByID0gbnI7XG5cbiAgICAgIGNvbnN0IGtleSA9IHRpbGVLZXkoYywgcik7XG5cbiAgICAgIC8vIFNoYWRvdyB0aWRlIGRhbXBlbnMgYmVhbSB1bmxlc3MgcGllcmNlZFxuICAgICAgaWYgKHBhcmFtcy5zaGFkb3dUaWxlcy5oYXMoa2V5KSAmJiAhcGFyYW1zLnBpZXJjZVNoYWRvd1RpbGVzKSB7XG4gICAgICAgIGN1cnJlbnRNdWx0ID0gTWF0aC5tYXgoMC40NSwgY3VycmVudE11bHQgKiAwLjYyKTtcbiAgICAgIH1cblxuICAgICAgLy8gUmV0dXJuaW5nIGludG8gTGlnaHRob3VzZSBzdG9wcyByYXlcbiAgICAgIGlmIChjID09PSBwYXJhbXMubGlnaHRob3VzZVBvcy5jb2wgJiYgciA9PT0gcGFyYW1zLmxpZ2h0aG91c2VQb3Mucm93KSB7XG4gICAgICAgIHNlZ21lbnRzLnB1c2goe1xuICAgICAgICAgIGZyb21Db2w6IHJheS5jb2wsXG4gICAgICAgICAgZnJvbVJvdzogcmF5LnJvdyxcbiAgICAgICAgICB0b0NvbDogYyxcbiAgICAgICAgICB0b1JvdzogcixcbiAgICAgICAgICBkaXI6IHJheS5kaXIsXG4gICAgICAgICAgZGFtYWdlTXVsdGlwbGllcjogY3VycmVudE11bHQsXG4gICAgICAgICAgaGFzRnJvc3Q6IHJheS5oYXNGcm9zdCxcbiAgICAgICAgICBoYXNCdXJzdDogcmF5Lmhhc0J1cnN0LFxuICAgICAgICAgIGVuZXJneUxlZnQ6IHJheS5lbmVyZ3lMZWZ0LFxuICAgICAgICAgIGlzU3BsaXRDaGlsZDogcmF5LmlzU3BsaXRDaGlsZCxcbiAgICAgICAgfSk7XG4gICAgICAgIGhpdFN0b3AgPSB0cnVlO1xuICAgICAgICBicmVhaztcbiAgICAgIH1cblxuICAgICAgY29uc3QgbGVucyA9IGxlbnNNYXAuZ2V0KGtleSk7XG4gICAgICBpZiAobGVucykge1xuICAgICAgICBzZWdtZW50cy5wdXNoKHtcbiAgICAgICAgICBmcm9tQ29sOiByYXkuY29sLFxuICAgICAgICAgIGZyb21Sb3c6IHJheS5yb3csXG4gICAgICAgICAgdG9Db2w6IGMsXG4gICAgICAgICAgdG9Sb3c6IHIsXG4gICAgICAgICAgZGlyOiByYXkuZGlyLFxuICAgICAgICAgIGRhbWFnZU11bHRpcGxpZXI6IGN1cnJlbnRNdWx0LFxuICAgICAgICAgIGhhc0Zyb3N0OiByYXkuaGFzRnJvc3QsXG4gICAgICAgICAgaGFzQnVyc3Q6IHJheS5oYXNCdXJzdCxcbiAgICAgICAgICBlbmVyZ3lMZWZ0OiByYXkuZW5lcmd5TGVmdCxcbiAgICAgICAgICBpc1NwbGl0Q2hpbGQ6IHJheS5pc1NwbGl0Q2hpbGQsXG4gICAgICAgIH0pO1xuXG4gICAgICAgIGlmIChyYXkuZW5lcmd5TGVmdCA+IDApIHtcbiAgICAgICAgICBjb25zdCBuZXh0RW5lcmd5ID0gcmF5LmVuZXJneUxlZnQgLSAxO1xuICAgICAgICAgIGNvbnN0IGJhc2VEaXIgPSAoKGxlbnMuZGlyICUgOCkgKyA4KSAlIDg7XG5cbiAgICAgICAgICBpZiAobGVucy50eXBlID09PSAncmVmbGVjdG9yJykge1xuICAgICAgICAgICAgcXVldWUucHVzaCh7XG4gICAgICAgICAgICAgIGNvbDogYyxcbiAgICAgICAgICAgICAgcm93OiByLFxuICAgICAgICAgICAgICBkaXI6IGJhc2VEaXIsXG4gICAgICAgICAgICAgIGVuZXJneUxlZnQ6IG5leHRFbmVyZ3ksXG4gICAgICAgICAgICAgIGRhbWFnZU11bHRpcGxpZXI6IGN1cnJlbnRNdWx0LFxuICAgICAgICAgICAgICBoYXNGcm9zdDogcmF5Lmhhc0Zyb3N0LFxuICAgICAgICAgICAgICBoYXNCdXJzdDogcmF5Lmhhc0J1cnN0LFxuICAgICAgICAgICAgICBpc1NwbGl0Q2hpbGQ6IHJheS5pc1NwbGl0Q2hpbGQsXG4gICAgICAgICAgICB9KTtcbiAgICAgICAgICB9IGVsc2UgaWYgKGxlbnMudHlwZSA9PT0gJ3NwbGl0dGVyJykge1xuICAgICAgICAgICAgY29uc3QgZGlycyA9IHBhcmFtcy5zcGxpdHRlckV4dHJhQnJhbmNoZXNcbiAgICAgICAgICAgICAgPyBbKGJhc2VEaXIgKyA2KSAlIDgsIChiYXNlRGlyICsgNykgJSA4LCBiYXNlRGlyLCAoYmFzZURpciArIDEpICUgOCwgKGJhc2VEaXIgKyAyKSAlIDhdXG4gICAgICAgICAgICAgIDogWyhiYXNlRGlyICsgNykgJSA4LCBiYXNlRGlyLCAoYmFzZURpciArIDEpICUgOF07XG4gICAgICAgICAgICBmb3IgKGNvbnN0IGQgb2YgZGlycykge1xuICAgICAgICAgICAgICBxdWV1ZS5wdXNoKHtcbiAgICAgICAgICAgICAgICBjb2w6IGMsXG4gICAgICAgICAgICAgICAgcm93OiByLFxuICAgICAgICAgICAgICAgIGRpcjogZCxcbiAgICAgICAgICAgICAgICBlbmVyZ3lMZWZ0OiBuZXh0RW5lcmd5LFxuICAgICAgICAgICAgICAgIGRhbWFnZU11bHRpcGxpZXI6IGN1cnJlbnRNdWx0ICogcGFyYW1zLnNwbGl0dGVyUmV0ZW50aW9uLFxuICAgICAgICAgICAgICAgIGhhc0Zyb3N0OiByYXkuaGFzRnJvc3QsXG4gICAgICAgICAgICAgICAgaGFzQnVyc3Q6IHJheS5oYXNCdXJzdCxcbiAgICAgICAgICAgICAgICBpc1NwbGl0Q2hpbGQ6IHRydWUsXG4gICAgICAgICAgICAgIH0pO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0gZWxzZSBpZiAobGVucy50eXBlID09PSAnYW1wbGlmaWVyJykge1xuICAgICAgICAgICAgcXVldWUucHVzaCh7XG4gICAgICAgICAgICAgIGNvbDogYyxcbiAgICAgICAgICAgICAgcm93OiByLFxuICAgICAgICAgICAgICBkaXI6IGJhc2VEaXIsXG4gICAgICAgICAgICAgIGVuZXJneUxlZnQ6IG5leHRFbmVyZ3ksXG4gICAgICAgICAgICAgIGRhbWFnZU11bHRpcGxpZXI6IGN1cnJlbnRNdWx0ICogcGFyYW1zLmFtcGxpZmllckJvb3N0LFxuICAgICAgICAgICAgICBoYXNGcm9zdDogcmF5Lmhhc0Zyb3N0LFxuICAgICAgICAgICAgICBoYXNCdXJzdDogcmF5Lmhhc0J1cnN0LFxuICAgICAgICAgICAgICBpc1NwbGl0Q2hpbGQ6IHJheS5pc1NwbGl0Q2hpbGQsXG4gICAgICAgICAgICB9KTtcbiAgICAgICAgICB9IGVsc2UgaWYgKGxlbnMudHlwZSA9PT0gJ2Zyb3N0Jykge1xuICAgICAgICAgICAgcXVldWUucHVzaCh7XG4gICAgICAgICAgICAgIGNvbDogYyxcbiAgICAgICAgICAgICAgcm93OiByLFxuICAgICAgICAgICAgICBkaXI6IGJhc2VEaXIsXG4gICAgICAgICAgICAgIGVuZXJneUxlZnQ6IG5leHRFbmVyZ3ksXG4gICAgICAgICAgICAgIGRhbWFnZU11bHRpcGxpZXI6IGN1cnJlbnRNdWx0ICogMS4xNSxcbiAgICAgICAgICAgICAgaGFzRnJvc3Q6IHRydWUsXG4gICAgICAgICAgICAgIGhhc0J1cnN0OiByYXkuaGFzQnVyc3QsXG4gICAgICAgICAgICAgIGlzU3BsaXRDaGlsZDogcmF5LmlzU3BsaXRDaGlsZCxcbiAgICAgICAgICAgIH0pO1xuICAgICAgICAgIH0gZWxzZSBpZiAobGVucy50eXBlID09PSAnYnVyc3QnKSB7XG4gICAgICAgICAgICBxdWV1ZS5wdXNoKHtcbiAgICAgICAgICAgICAgY29sOiBjLFxuICAgICAgICAgICAgICByb3c6IHIsXG4gICAgICAgICAgICAgIGRpcjogYmFzZURpcixcbiAgICAgICAgICAgICAgZW5lcmd5TGVmdDogbmV4dEVuZXJneSxcbiAgICAgICAgICAgICAgZGFtYWdlTXVsdGlwbGllcjogY3VycmVudE11bHQgKiAxLjI1LFxuICAgICAgICAgICAgICBoYXNGcm9zdDogcmF5Lmhhc0Zyb3N0LFxuICAgICAgICAgICAgICBoYXNCdXJzdDogdHJ1ZSxcbiAgICAgICAgICAgICAgaXNTcGxpdENoaWxkOiByYXkuaXNTcGxpdENoaWxkLFxuICAgICAgICAgICAgfSk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgaGl0U3RvcCA9IHRydWU7XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmICghaGl0U3RvcCkge1xuICAgICAgc2VnbWVudHMucHVzaCh7XG4gICAgICAgIGZyb21Db2w6IHJheS5jb2wsXG4gICAgICAgIGZyb21Sb3c6IHJheS5yb3csXG4gICAgICAgIHRvQ29sOiBjLFxuICAgICAgICB0b1JvdzogcixcbiAgICAgICAgZGlyOiByYXkuZGlyLFxuICAgICAgICBkYW1hZ2VNdWx0aXBsaWVyOiBjdXJyZW50TXVsdCxcbiAgICAgICAgaGFzRnJvc3Q6IHJheS5oYXNGcm9zdCxcbiAgICAgICAgaGFzQnVyc3Q6IHJheS5oYXNCdXJzdCxcbiAgICAgICAgZW5lcmd5TGVmdDogcmF5LmVuZXJneUxlZnQsXG4gICAgICAgIGlzU3BsaXRDaGlsZDogcmF5LmlzU3BsaXRDaGlsZCxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHJldHVybiBzZWdtZW50cztcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHBvaW50VG9TZWdtZW50RGlzdFNxKFxuICBweDogbnVtYmVyLFxuICBweTogbnVtYmVyLFxuICB4MTogbnVtYmVyLFxuICB5MTogbnVtYmVyLFxuICB4MjogbnVtYmVyLFxuICB5MjogbnVtYmVyXG4pOiBudW1iZXIge1xuICBjb25zdCBkeCA9IHgyIC0geDE7XG4gIGNvbnN0IGR5ID0geTIgLSB5MTtcbiAgY29uc3QgbGVuU3EgPSBkeCAqIGR4ICsgZHkgKiBkeTtcbiAgaWYgKGxlblNxIDw9IDFlLTYpIHtcbiAgICBjb25zdCBleCA9IHB4IC0geDE7XG4gICAgY29uc3QgZXkgPSBweSAtIHkxO1xuICAgIHJldHVybiBleCAqIGV4ICsgZXkgKiBleTtcbiAgfVxuICBjb25zdCB0ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgKChweCAtIHgxKSAqIGR4ICsgKHB5IC0geTEpICogZHkpIC8gbGVuU3EpKTtcbiAgY29uc3QgcHJvalggPSB4MSArIHQgKiBkeDtcbiAgY29uc3QgcHJvalkgPSB5MSArIHQgKiBkeTtcbiAgY29uc3QgcnggPSBweCAtIHByb2pYO1xuICBjb25zdCByeSA9IHB5IC0gcHJvalk7XG4gIHJldHVybiByeCAqIHJ4ICsgcnkgKiByeTtcbn1cbiIsICJpbXBvcnQgeyBJc2xhbmRJZCwgU2F2ZVJlY29yZCB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBTQVZFX0tFWSA9ICd0aWRlbGlnaHRfcmVjb3Jkc192Mic7XG5cbmNvbnN0IERFRkFVTFRfUkVDT1JEOiBTYXZlUmVjb3JkID0ge1xuICBzY2hlbWFWZXJzaW9uOiAyLFxuICBiZXN0U2NvcmU6IDAsXG4gIGJlc3RXYXZlOiAwLFxuICB2aWN0b3JpZXM6IDAsXG4gIGNsZWFyZWRJc2xhbmRzOiBbXSxcbiAgaXNsYW5kQmVzdFNjb3Jlczoge30sXG59O1xuXG5jb25zdCBWQUxJRF9JU0xBTkRTID0gbmV3IFNldDxJc2xhbmRJZD4oWydzaG9hbHMnLCAncmVlZnMnLCAnYWx0YXInLCAnYWJ5c3MnXSk7XG5jb25zdCBtZW1vcnlGYWxsYmFjayA9IG5ldyBNYXA8c3RyaW5nLCB1bmtub3duPigpO1xuXG5mdW5jdGlvbiByZWFkTG9jYWxGYWxsYmFjazxUPihrZXk6IHN0cmluZywgZmFsbGJhY2s6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSB3aW5kb3cubG9jYWxTdG9yYWdlLmdldEl0ZW0oa2V5KTtcbiAgICBpZiAoIXJhdykgcmV0dXJuIGZhbGxiYWNrO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIG1lbW9yeUZhbGxiYWNrLmhhcyhrZXkpID8gKG1lbW9yeUZhbGxiYWNrLmdldChrZXkpIGFzIFQpIDogZmFsbGJhY2s7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbEZhbGxiYWNrPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IHZvaWQge1xuICBtZW1vcnlGYWxsYmFjay5zZXQoa2V5LCB2YWx1ZSk7XG4gIHRyeSB7XG4gICAgd2luZG93LmxvY2FsU3RvcmFnZS5zZXRJdGVtKGtleSwgSlNPTi5zdHJpbmdpZnkodmFsdWUpKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gU2FuZGJveGVkIGlmcmFtZSBmYWxsYmFjayBzdGF5cyBpbiBtZW1vcnlcbiAgfVxufVxuXG5mdW5jdGlvbiBzYW5pdGl6ZVJlY29yZChyYXc6IFBhcnRpYWw8U2F2ZVJlY29yZD4gfCBudWxsIHwgdW5kZWZpbmVkKTogU2F2ZVJlY29yZCB7XG4gIGlmICghcmF3IHx8IHR5cGVvZiByYXcgIT09ICdvYmplY3QnKSB7XG4gICAgcmV0dXJuIHsgLi4uREVGQVVMVF9SRUNPUkQsIGNsZWFyZWRJc2xhbmRzOiBbXSwgaXNsYW5kQmVzdFNjb3Jlczoge30gfTtcbiAgfVxuICBjb25zdCBjbGVhcmVkSXNsYW5kczogSXNsYW5kSWRbXSA9IEFycmF5LmlzQXJyYXkocmF3LmNsZWFyZWRJc2xhbmRzKVxuICAgID8gcmF3LmNsZWFyZWRJc2xhbmRzLmZpbHRlcigoaWQpOiBpZCBpcyBJc2xhbmRJZCA9PiBWQUxJRF9JU0xBTkRTLmhhcyhpZCBhcyBJc2xhbmRJZCkpXG4gICAgOiBbXTtcbiAgY29uc3QgaXNsYW5kQmVzdFNjb3JlczogUGFydGlhbDxSZWNvcmQ8SXNsYW5kSWQsIG51bWJlcj4+ID0ge307XG4gIGlmIChyYXcuaXNsYW5kQmVzdFNjb3JlcyAmJiB0eXBlb2YgcmF3LmlzbGFuZEJlc3RTY29yZXMgPT09ICdvYmplY3QnKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMocmF3LmlzbGFuZEJlc3RTY29yZXMpKSB7XG4gICAgICBpZiAoVkFMSURfSVNMQU5EUy5oYXMoayBhcyBJc2xhbmRJZCkgJiYgTnVtYmVyLmlzRmluaXRlKHYpKSB7XG4gICAgICAgIGlzbGFuZEJlc3RTY29yZXNbayBhcyBJc2xhbmRJZF0gPSBNYXRoLm1heCgwLCBNYXRoLmZsb29yKE51bWJlcih2KSkpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuICByZXR1cm4ge1xuICAgIHNjaGVtYVZlcnNpb246IDIsXG4gICAgYmVzdFNjb3JlOiBOdW1iZXIuaXNGaW5pdGUocmF3LmJlc3RTY29yZSkgPyBNYXRoLm1heCgwLCBNYXRoLmZsb29yKE51bWJlcihyYXcuYmVzdFNjb3JlKSkpIDogMCxcbiAgICBiZXN0V2F2ZTogTnVtYmVyLmlzRmluaXRlKHJhdy5iZXN0V2F2ZSkgPyBNYXRoLm1heCgwLCBNYXRoLmZsb29yKE51bWJlcihyYXcuYmVzdFdhdmUpKSkgOiAwLFxuICAgIHZpY3RvcmllczogTnVtYmVyLmlzRmluaXRlKHJhdy52aWN0b3JpZXMpID8gTWF0aC5tYXgoMCwgTWF0aC5mbG9vcihOdW1iZXIocmF3LnZpY3RvcmllcykpKSA6IDAsXG4gICAgY2xlYXJlZElzbGFuZHM6IEFycmF5LmZyb20obmV3IFNldChjbGVhcmVkSXNsYW5kcykpLFxuICAgIGlzbGFuZEJlc3RTY29yZXMsXG4gIH07XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkUmVjb3JkcygpOiBQcm9taXNlPFNhdmVSZWNvcmQ+IHtcbiAgdHJ5IHtcbiAgICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gICAgY29uc3QgcmF3ID0gc3RvcmFnZVxuICAgICAgPyBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgICAgIHN0b3JhZ2UuZ2V0PFBhcnRpYWw8U2F2ZVJlY29yZD4gfCBudWxsPihTQVZFX0tFWSwgbnVsbCksXG4gICAgICAgICAgbmV3IFByb21pc2U8bnVsbD4oKHJlc29sdmUpID0+IHNldFRpbWVvdXQoKCkgPT4gcmVzb2x2ZShudWxsKSwgNTAwKSksXG4gICAgICAgIF0pXG4gICAgICA6IHJlYWRMb2NhbEZhbGxiYWNrPFBhcnRpYWw8U2F2ZVJlY29yZD4gfCBudWxsPihTQVZFX0tFWSwgbnVsbCk7XG4gICAgcmV0dXJuIHNhbml0aXplUmVjb3JkKHJhdyk7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBzYW5pdGl6ZVJlY29yZChudWxsKTtcbiAgfVxufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVJlY29yZHMocmVjb3JkOiBTYXZlUmVjb3JkKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IGNsZWFuID0gc2FuaXRpemVSZWNvcmQocmVjb3JkKTtcbiAgdHJ5IHtcbiAgICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gICAgaWYgKHN0b3JhZ2UpIHtcbiAgICAgIGF3YWl0IHN0b3JhZ2Uuc2V0KFNBVkVfS0VZLCBjbGVhbik7XG4gICAgfSBlbHNlIHtcbiAgICAgIHdyaXRlTG9jYWxGYWxsYmFjayhTQVZFX0tFWSwgY2xlYW4pO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgd3JpdGVMb2NhbEZhbGxiYWNrKFNBVkVfS0VZLCBjbGVhbik7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGhpZGVUb3VjaEdhbWVwYWQoKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKG51bGwpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBOby1vcCB3aGVuIG91dHNpZGUgcGxhdGZvcm0gcnVudGltZVxuICB9XG59XG4iLCAiaW1wb3J0IHsgU2tpbGxJZCB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIEFjdGl2ZVNraWxsQ29uZmlnIHtcbiAgaWQ6IFNraWxsSWQ7XG4gIGhvdGtleTogc3RyaW5nO1xuICBuYW1lOiBzdHJpbmc7XG4gIHNob3J0TmFtZTogc3RyaW5nO1xuICBjb3N0OiBudW1iZXI7XG4gIGNvb2xkb3duU2VjOiBudW1iZXI7XG4gIGR1cmF0aW9uU2VjOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG4gIGhleDogc3RyaW5nO1xuICBpY29uSW1nOiBzdHJpbmc7XG4gIGRlc2M6IHN0cmluZztcbn1cblxuZXhwb3J0IGludGVyZmFjZSBQYXNzaXZlU2tpbGxDb25maWcge1xuICBpZDogJ2JlYWNvbl9yZXNvbmFuY2UnO1xuICBuYW1lOiBzdHJpbmc7XG4gIGljb25JbWc6IHN0cmluZztcbiAgZGVzYzogc3RyaW5nO1xufVxuXG5leHBvcnQgY29uc3QgQVlEQU5fUEFTU0lWRTogUGFzc2l2ZVNraWxsQ29uZmlnID0ge1xuICBpZDogJ2JlYWNvbl9yZXNvbmFuY2UnLFxuICBuYW1lOiAnXHU3MDZGXHU3MDZCXHU1MTcxXHU5RTIzJyxcbiAgaWNvbkltZzogJ2Fzc2V0cy9pY29ucy9za2lsbF9wYXNzaXZlLnBuZycsXG4gIGRlc2M6ICdcdTZCQ0ZcdTZEM0JcdThEQzMgMSBcdTY3OUFcdTYyOThcdTVDMDRcdTk1NUNcdTcyNDdcdTUxNjhcdTUxNDlcdThERUZcdTRGMjRcdTVCQjMgKzYlXHVGRjFCXHU1MUZCXHU5MDAwXHU1RjcxXHU1MTdEXHU1NkRFXHU1OTBEIDYgXHU1MTQ5XHU4MEZEXHVGRjBDXHU1MTcxXHU5RTIzL1x1NzgzNFx1OTYzMlx1NTZERVx1NTkwRFx1NjZGNFx1NTkxQVx1NTE0OVx1ODBGRCcsXG59O1xuXG5leHBvcnQgY29uc3QgQVlEQU5fU0tJTExTOiBSZWFkb25seUFycmF5PEFjdGl2ZVNraWxsQ29uZmlnPiA9IFtcbiAge1xuICAgIGlkOiAnb3ZlcmRyaXZlJyxcbiAgICBob3RrZXk6ICcxJyxcbiAgICBuYW1lOiAnXHU1MTQ5XHU2NzVGXHU4RkM3XHU4RjdEJyxcbiAgICBzaG9ydE5hbWU6ICdcdThGQzdcdThGN0QnLFxuICAgIGNvc3Q6IDMwLFxuICAgIGNvb2xkb3duU2VjOiAxMixcbiAgICBkdXJhdGlvblNlYzogNS4wLFxuICAgIGNvbG9yOiAweGZmZDU2NCxcbiAgICBoZXg6ICcjZmZkNTY0JyxcbiAgICBpY29uSW1nOiAnYXNzZXRzL2ljb25zL3NraWxsX292ZXJkcml2ZS5wbmcnLFxuICAgIGRlc2M6ICc1XHU3OUQyXHU1MTg1XHU1MTY4XHU1MTQ5XHU2NzVGXHU1MzE2XHU0RjVDXHU3MEJEXHU5MUQxXHU1NzIzXHU1MTQ5XHVGRjBDXHU0RjI0XHU1QkIzXHU2M0QwXHU1MzQ3XHU4MUYzIDIyMCUgXHU1RTc2XHU3MDdDXHU3MEU3XHU4REVGXHU1Rjg0XHU1RjcxXHU1MTdEJyxcbiAgfSxcbiAge1xuICAgIGlkOiAncHVsc2UnLFxuICAgIGhvdGtleTogJzInLFxuICAgIG5hbWU6ICdcdTYyOThcdTVDMDRcdTgxMDlcdTUxQjInLFxuICAgIHNob3J0TmFtZTogJ1x1ODEwOVx1NTFCMicsXG4gICAgY29zdDogNDAsXG4gICAgY29vbGRvd25TZWM6IDE0LFxuICAgIGR1cmF0aW9uU2VjOiAwLFxuICAgIGNvbG9yOiAweDZlZTdmZixcbiAgICBoZXg6ICcjNmVlN2ZmJyxcbiAgICBpY29uSW1nOiAnYXNzZXRzL2ljb25zL3NraWxsX3B1bHNlLnBuZycsXG4gICAgZGVzYzogJ1x1NEVDRVx1NzA2Rlx1NTg1NFx1NEUwRVx1NjI0MFx1NjcwOVx1NzBCOVx1NEVBRVx1OTU1Q1x1NzI0N1x1OTFDQVx1NjUzRVx1NTFCMlx1NTFGQlx1NkNFMlx1RkYwQ1x1NTFDMFx1NTMxNlx1NjY5N1x1NUY3MVx1NkY2RVx1OTZGRSA4IFx1NzlEMlx1NUU3Nlx1OTFDRFx1NTIxQlx1OTY0NFx1OEZEMVx1NjU0Q1x1NEVCQScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3NoaWVsZCcsXG4gICAgaG90a2V5OiAnMycsXG4gICAgbmFtZTogJ1x1NTcyM1x1NTE0OVx1NjJBNFx1NzZGRScsXG4gICAgc2hvcnROYW1lOiAnXHU2MkE0XHU3NkZFJyxcbiAgICBjb3N0OiA0NSxcbiAgICBjb29sZG93blNlYzogMTYsXG4gICAgZHVyYXRpb25TZWM6IDguMCxcbiAgICBjb2xvcjogMHhhNmY3YjgsXG4gICAgaGV4OiAnI2E2ZjdiOCcsXG4gICAgaWNvbkltZzogJ2Fzc2V0cy9pY29ucy9za2lsbF9zaGllbGQucG5nJyxcbiAgICBkZXNjOiAnXHU2MDYyXHU1OTBEIDEgXHU3MEI5XHU3MDZGXHU1ODU0XHU4MDEwXHU0RTQ1XHVGRjA4XHU2RUUxXHU4ODQwXHU1Rjk3XHU2MkE0XHU3NkZFXHVGRjA5XHVGRjBDXHU1RTc2XHU1QzU1XHU1RjAwIDggXHU3OUQyXHU5MUQxXHU4Rjg5XHU3RUQzXHU3NTRDXHU1MUJCXHU3RUQzXHU4RkQxXHU4RUFCXHU1RjcxXHU1MTdEJyxcbiAgfSxcbl07XG4iLCAiaW1wb3J0IHsgTGVuc1R5cGUsIFVwZ3JhZGVPcHRpb24gfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBSdW5VcGdyYWRlc1N0YXRlIHtcbiAgYmVhbUJhc2VEcHM6IG51bWJlcjtcbiAgbWF4RW5lcmd5OiBudW1iZXI7XG4gIHNwbGl0dGVyUmV0ZW50aW9uOiBudW1iZXI7XG4gIHNwbGl0dGVyRXh0cmFCcmFuY2hlczogYm9vbGVhbjtcbiAgYW1wbGlmaWVyQm9vc3Q6IG51bWJlcjtcbiAgZnJvc3REdXJhdGlvbjogbnVtYmVyO1xuICBidXJzdFJhZGl1c0NlbGxzOiBudW1iZXI7XG4gIGJ1cnN0RGFtYWdlOiBudW1iZXI7XG4gIGJ1cnN0Q29vbGRvd25NdWx0OiBudW1iZXI7XG4gIHBpZXJjZVNoYWRvd1RpbGVzOiBib29sZWFuO1xuICBjcnlzdGFsU2hvY2t3YXZlQm9udXM6IG51bWJlcjtcbiAgY3J5c3RhbFJhZGl1c0NlbGxzOiBudW1iZXI7XG4gIGNyeXN0YWxDaGFyZ2VSYXRlTXVsdDogbnVtYmVyO1xuICBjcnlzdGFsQ29vbGRvd25NdWx0OiBudW1iZXI7XG4gIG5vZGVTY29yY2hEcHM6IG51bWJlcjtcbiAgbm9kZUZyb3N0QXVyYTogYm9vbGVhbjtcbiAgd2Vha1BvaW50Q2hhcmdlTXVsdDogbnVtYmVyO1xuICAvLyBTa2lsbCAmIE1lc3NlbmdlciBzeW5lcmd5IHVwZ3JhZGVzXG4gIG1heExpZ2h0RW5lcmd5OiBudW1iZXI7XG4gIGxpZ2h0RW5lcmd5R2Fpbk11bHQ6IG51bWJlcjtcbiAgc2tpbGxDb29sZG93bk11bHQ6IG51bWJlcjtcbiAgcGFzc2l2ZVBlckxlbnNCb251czogbnVtYmVyO1xuICBvdmVyZHJpdmVCb251c0R1cmF0aW9uOiBudW1iZXI7XG4gIGFkZExlbnNUb1RyYXk6ICh0eXBlOiBMZW5zVHlwZSkgPT4gdm9pZDtcbiAgaGVhbExpZ2h0aG91c2U6IChhbW91bnQ6IG51bWJlcikgPT4gdm9pZDtcbiAgZ3JhbnRMaWdodEVuZXJneTogKGFtb3VudDogbnVtYmVyKSA9PiB2b2lkO1xuICB0YWtlbklkczogU2V0PHN0cmluZz47XG4gIHRha2VuVGl0bGVzOiBzdHJpbmdbXTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGJ1aWxkVXBncmFkZVBvb2woc3RhdGU6IFJ1blVwZ3JhZGVzU3RhdGUpOiBVcGdyYWRlT3B0aW9uW10ge1xuICBjb25zdCBwb29sOiBVcGdyYWRlT3B0aW9uW10gPSBbXG4gICAge1xuICAgICAgaWQ6ICdhZGRfc3BsaXR0ZXInLFxuICAgICAgdGl0bGU6ICdcdTRFMDlcdTkxQ0RcdTUyMDZcdTUxNDlcdTk1NUMnLFxuICAgICAgZGVzYzogJ1x1ODNCN1x1NUY5NyAxIFx1Njc5QVx1MzAxMFx1NTIwNlx1NTE0OVx1OTU1Q1x1MzAxMVx1RkYwQ1x1NUMwNlx1NEUwMFx1Njc1Rlx1NTE0OVx1NEUwMFx1NTIwNlx1NEUzQVx1NEUwOVx1RkYwQ1x1ODk4Nlx1NzZENlx1NTkxQVx1Njc2MVx1NjY5N1x1NkY2RVx1ODIyQVx1OTA1M1x1MzAwMicsXG4gICAgICB0YWc6ICdcdTY1QjBcdTU4OUVcdTk1NUNcdTcyNDcnLFxuICAgICAgdGFnQ2xhc3M6ICd0YWctbGVucycsXG4gICAgICByYXJpdHk6ICdyYXJlJyxcbiAgICAgIHJhcml0eUxhYmVsOiAnXHU3QTAwXHU2NzA5JyxcbiAgICAgIHN0YXRCYWRnZTogJ1x1OTU1Q1x1NzI0NyArMSBcdTAwQjcgXHU0RTA5XHU1NDExXHU1MjA2XHU1MTQ5JyxcbiAgICAgIGljb25JbWc6ICdhc3NldHMvaWNvbnMvbGVuc19zcGxpdHRlci5wbmcnLFxuICAgICAgYXBwbHk6ICgpID0+IHN0YXRlLmFkZExlbnNUb1RyYXkoJ3NwbGl0dGVyJyksXG4gICAgfSxcbiAgICB7XG4gICAgICBpZDogJ2FkZF9hbXBsaWZpZXInLFxuICAgICAgdGl0bGU6ICdcdTcwQkRcdTkxRDFcdTU4OUVcdTVFNDVcdTk1NUMnLFxuICAgICAgZGVzYzogJ1x1ODNCN1x1NUY5NyAxIFx1Njc5QVx1MzAxMFx1NTg5RVx1NUU0NVx1OTU1Q1x1MzAxMVx1RkYwQ1x1N0E3Rlx1OEZDN1x1NkI2NFx1OTU1Q1x1NzY4NFx1NTE0OVx1Njc1Rlx1NEYyNFx1NUJCM1x1NzZGNFx1NjNBNVx1OERDM1x1NTM0N1x1ODFGMyAxODUlXHVGRjAxJyxcbiAgICAgIHRhZzogJ1x1NjVCMFx1NTg5RVx1OTU1Q1x1NzI0NycsXG4gICAgICB0YWdDbGFzczogJ3RhZy1sZW5zJyxcbiAgICAgIHJhcml0eTogJ3JhcmUnLFxuICAgICAgcmFyaXR5TGFiZWw6ICdcdTdBMDBcdTY3MDknLFxuICAgICAgc3RhdEJhZGdlOiAnXHU5NTVDXHU3MjQ3ICsxIFx1MDBCNyBcdTRGMjRcdTVCQjMgMTg1JScsXG4gICAgICBpY29uSW1nOiAnYXNzZXRzL2ljb25zL2xlbnNfYW1wbGlmaWVyLnBuZycsXG4gICAgICBhcHBseTogKCkgPT4gc3RhdGUuYWRkTGVuc1RvVHJheSgnYW1wbGlmaWVyJyksXG4gICAgfSxcbiAgICB7XG4gICAgICBpZDogJ2FkZF9mcm9zdCcsXG4gICAgICB0aXRsZTogJ1x1NkY2RVx1NkM1MFx1NUJEMlx1NTFCMFx1OTU1QycsXG4gICAgICBkZXNjOiAnXHU4M0I3XHU1Rjk3IDEgXHU2NzlBXHUzMDEwXHU1QkQyXHU1MUIwXHU5NTVDXHUzMDExXHVGRjBDXHU2Mjk4XHU1QzA0XHU1QkQyXHU1MUIwXHU1MTQ5XHU2NzVGXHVGRjBDXHU1MUNGXHU5MDFGXHU1RjcxXHU1MTdEIDU1JSBcdTVFNzZcdTYzMDFcdTdFRURcdTUxQkJcdTdFRDNcdUZGMDEnLFxuICAgICAgdGFnOiAnXHU1MUIwXHU5NzFDXHU2RDQxXHU2RDNFJyxcbiAgICAgIHRhZ0NsYXNzOiAndGFnLWZyb3N0JyxcbiAgICAgIHJhcml0eTogJ3JhcmUnLFxuICAgICAgcmFyaXR5TGFiZWw6ICdcdTdBMDBcdTY3MDknLFxuICAgICAgc3RhdEJhZGdlOiAnXHU5NTVDXHU3MjQ3ICsxIFx1MDBCNyBcdTUxQkJcdTdFRDNcdTYzQTdcdTU3M0EnLFxuICAgICAgaWNvbkltZzogJ2Fzc2V0cy9pY29ucy9sZW5zX2Zyb3N0LnBuZycsXG4gICAgICBhcHBseTogKCkgPT4gc3RhdGUuYWRkTGVuc1RvVHJheSgnZnJvc3QnKSxcbiAgICB9LFxuICAgIHtcbiAgICAgIGlkOiAnYWRkX2J1cnN0JyxcbiAgICAgIHRpdGxlOiAnXHU4Rjg5XHU1MTQ5XHU3MjA2XHU4OEMyXHU5NTVDJyxcbiAgICAgIGRlc2M6ICdcdTgzQjdcdTVGOTcgMSBcdTY3OUFcdTMwMTBcdTcyMDZcdTg4QzJcdTk1NUNcdTMwMTFcdUZGMENcdTUxNDlcdTY3NUZcdTU0N0RcdTRFMkRcdTY1NENcdTRFQkFcdTY1RjZcdTVGMTVcdTUzRDFcdTgzMDNcdTU2RjRcdTUxNDlcdTcyMDZcdUZGMENcdTkwMjBcdTYyMTBcdTdGQTRcdTRGMjRcdUZGMDEnLFxuICAgICAgdGFnOiAnXHU3MjA2XHU4OEMyXHU2RDQxXHU2RDNFJyxcbiAgICAgIHRhZ0NsYXNzOiAndGFnLWJ1cnN0JyxcbiAgICAgIHJhcml0eTogJ3JhcmUnLFxuICAgICAgcmFyaXR5TGFiZWw6ICdcdTdBMDBcdTY3MDknLFxuICAgICAgc3RhdEJhZGdlOiAnXHU5NTVDXHU3MjQ3ICsxIFx1MDBCNyBcdTgzMDNcdTU2RjRcdTUxNDlcdTcyMDYnLFxuICAgICAgaWNvbkltZzogJ2Fzc2V0cy9pY29ucy9sZW5zX2J1cnN0LnBuZycsXG4gICAgICBhcHBseTogKCkgPT4gc3RhdGUuYWRkTGVuc1RvVHJheSgnYnVyc3QnKSxcbiAgICB9LFxuICAgIHtcbiAgICAgIGlkOiAnYWRkX3JlZmxlY3RvcicsXG4gICAgICB0aXRsZTogJ1x1NTNDQ1x1NzUxRlx1NTNDRFx1NUMwNFx1OTU1QycsXG4gICAgICBkZXNjOiAnXHU4M0I3XHU1Rjk3IDEgXHU2NzlBXHUzMDEwXHU1M0NEXHU1QzA0XHU5NTVDXHUzMDExXHU0RTE0XHU1MTQ5XHU4REVGXHU2Mjk4XHU1QzA0XHU0RTBBXHU5NjUwICsxXHVGRjBDXHU2Nzg0XHU3QjUxXHU2NkY0XHU5NTdGXHU4RkRFXHU5NTAxXHU1MTQ5XHU3RjUxXHUzMDAyJyxcbiAgICAgIHRhZzogJ1x1NTE0OVx1OERFRlx1NUVGNlx1NEYzOCcsXG4gICAgICB0YWdDbGFzczogJ3RhZy1sZW5zJyxcbiAgICAgIHJhcml0eTogJ2NvbW1vbicsXG4gICAgICByYXJpdHlMYWJlbDogJ1x1NUUzOFx1ODlDNCcsXG4gICAgICBzdGF0QmFkZ2U6ICdcdTk1NUNcdTcyNDcgKzEgXHUwMEI3IFx1NjI5OFx1NUMwNCArMScsXG4gICAgICBpY29uSW1nOiAnYXNzZXRzL2ljb25zL3VwZ190d2luX21pcnJvci5wbmcnLFxuICAgICAgYXBwbHk6ICgpID0+IHtcbiAgICAgICAgc3RhdGUuYWRkTGVuc1RvVHJheSgncmVmbGVjdG9yJyk7XG4gICAgICAgIHN0YXRlLm1heEVuZXJneSArPSAxO1xuICAgICAgfSxcbiAgICB9LFxuICAgIHtcbiAgICAgIGlkOiAnYmVhY29uX292ZXJjaGFyZ2UnLFxuICAgICAgdGl0bGU6ICdcdTcwNkZcdTgyQUZcdTcwQkRcdTcxQzMnLFxuICAgICAgZGVzYzogJ1x1NzA2Rlx1NTg1NFx1NTdGQVx1Nzg0MFx1NTE0OVx1Njc1Rlx1NEYyNFx1NUJCMyArMjglXHVGRjBDXHU1NDBDXHU2NUY2XHU0RkVFXHU1OTBEIDIgXHU3MEI5XHU3MDZGXHU1ODU0XHU4MDEwXHU0RTQ1XHUzMDAyJyxcbiAgICAgIHRhZzogJ1x1NzA2Rlx1NTg1NFx1NUYzQVx1NTMxNicsXG4gICAgICB0YWdDbGFzczogJ3RhZy1iZWFjb24nLFxuICAgICAgcmFyaXR5OiAnY29tbW9uJyxcbiAgICAgIHJhcml0eUxhYmVsOiAnXHU1RTM4XHU4OUM0JyxcbiAgICAgIHN0YXRCYWRnZTogJ1x1NTE0OVx1Njc1RiArMjglIFx1MDBCNyBcdTgwMTBcdTRFNDUgKzInLFxuICAgICAgaWNvbkltZzogJ2Fzc2V0cy9pY29ucy91cGdfZmxhbWUucG5nJyxcbiAgICAgIGFwcGx5OiAoKSA9PiB7XG4gICAgICAgIHN0YXRlLmJlYW1CYXNlRHBzICo9IDEuMjg7XG4gICAgICAgIHN0YXRlLmhlYWxMaWdodGhvdXNlKDIpO1xuICAgICAgfSxcbiAgICB9LFxuICAgIHtcbiAgICAgIGlkOiAncHJpc21fZml2ZWZvbGQnLFxuICAgICAgdGl0bGU6ICdcdTRFOTRcdTgyOTJcdTUyMDZcdTUxNDlcdTY4RjFcdTk1NUMnLFxuICAgICAgZGVzYzogJ1x1MzAxMFx1NTIwNlx1NTE0OVx1OTU1Q1x1MzAxMVx1OTg5RFx1NTkxNlx1NTg5RVx1NTJBMCAyIFx1OTA1M1x1NEZBN1x1N0ZGQ1x1NTIwNlx1NjUyRlx1RkYwOFx1NEUwMFx1NTIwNlx1NEUzQVx1NEU5NFx1RkYwOVx1RkYwQ1x1NUU3Nlx1ODNCN1x1NUY5NyAxIFx1Njc5QVx1NTIwNlx1NTE0OVx1OTU1Q1x1RkYwMScsXG4gICAgICB0YWc6ICdcdTUyMDZcdTUxNDlcdThGREJcdTk2MzYnLFxuICAgICAgdGFnQ2xhc3M6ICd0YWctbGVucycsXG4gICAgICByYXJpdHk6ICdlcGljJyxcbiAgICAgIHJhcml0eUxhYmVsOiAnXHU3OUQ4XHU1QjlEJyxcbiAgICAgIHN0YXRCYWRnZTogJ1x1NEU5NFx1NTQxMVx1NTIwNlx1NTE0OSBcdTAwQjcgXHU2Mjk4XHU1QzA0ICsxJyxcbiAgICAgIGljb25JbWc6ICdhc3NldHMvaWNvbnMvdXBnX2ZpdmVmb2xkLnBuZycsXG4gICAgICBhcHBseTogKCkgPT4ge1xuICAgICAgICBzdGF0ZS5zcGxpdHRlckV4dHJhQnJhbmNoZXMgPSB0cnVlO1xuICAgICAgICBzdGF0ZS5tYXhFbmVyZ3kgKz0gMTtcbiAgICAgICAgc3RhdGUuYWRkTGVuc1RvVHJheSgnc3BsaXR0ZXInKTtcbiAgICAgIH0sXG4gICAgfSxcbiAgICB7XG4gICAgICBpZDogJ25vZGVfc2NvcmNoX2F1cmEnLFxuICAgICAgdGl0bGU6ICdcdTcwQkRcdTcxMzBcdTYyOThcdTVDMDRcdTgyODJcdTcwQjknLFxuICAgICAgZGVzYzogJ1x1NjI0MFx1NjcwOVx1ODhBQlx1NTE0OVx1Njc1Rlx1NkZDMFx1NkQzQlx1NzY4NFx1OTU1Q1x1NzI0N1x1ODI4Mlx1NzBCOVx1OTFDQVx1NjUzRVx1NzA3Q1x1NzBFN1x1NTE0OVx1NzNBRlx1RkYwQ1x1NjMwMVx1N0VFRFx1NzA5OVx1NzBFNFx1NTQ2OFx1NTZGNCAxLjIgXHU2ODNDXHU1MTg1XHU1RjcxXHU1MTdEXHVGRjAxJyxcbiAgICAgIHRhZzogJ1x1NzA3Q1x1NzBFN1x1NkQ0MVx1NkQzRScsXG4gICAgICB0YWdDbGFzczogJ3RhZy1idXJzdCcsXG4gICAgICByYXJpdHk6ICdyYXJlJyxcbiAgICAgIHJhcml0eUxhYmVsOiAnXHU3QTAwXHU2NzA5JyxcbiAgICAgIHN0YXRCYWRnZTogJ1x1ODI4Mlx1NzBCOVx1NTE0OVx1NzNBRiBcdTAwQjcgKzI4IERQUycsXG4gICAgICBpY29uSW1nOiAnYXNzZXRzL2ljb25zL3VwZ19zY29yY2gucG5nJyxcbiAgICAgIGFwcGx5OiAoKSA9PiB7XG4gICAgICAgIHN0YXRlLm5vZGVTY29yY2hEcHMgKz0gMjg7XG4gICAgICB9LFxuICAgIH0sXG4gICAge1xuICAgICAgaWQ6ICdub2RlX2Zyb3N0X2ZpZWxkJyxcbiAgICAgIHRpdGxlOiAnXHU5NzFDXHU3RUI5XHU2Mjk4XHU1QzA0XHU1MTQ5XHU3M0FGJyxcbiAgICAgIGRlc2M6ICdcdTZGQzBcdTZEM0JcdTc2ODRcdTk1NUNcdTcyNDdcdTYyOThcdTVDMDRcdTgyODJcdTcwQjlcdTgxRUFcdTVFMjZcdTVCRDJcdTk3MUNcdTUyOUJcdTU3M0FcdUZGMENcdTRGN0ZcdTU0NjhcdTU2RjQgMS4zIFx1NjgzQ1x1NTE4NVx1NUY3MVx1NTE3RFx1NTFDRlx1OTAxRlx1NUU3Nlx1NTJBMFx1OTAxRlx1NTFCQlx1N0VEM1x1RkYwMScsXG4gICAgICB0YWc6ICdcdTUxQjBcdTk3MUNcdTZENDFcdTZEM0UnLFxuICAgICAgdGFnQ2xhc3M6ICd0YWctZnJvc3QnLFxuICAgICAgcmFyaXR5OiAncmFyZScsXG4gICAgICByYXJpdHlMYWJlbDogJ1x1N0EwMFx1NjcwOScsXG4gICAgICBzdGF0QmFkZ2U6ICdcdTgyODJcdTcwQjlcdTVCRDJcdTU3M0EgXHUwMEI3IFx1NTFCMFx1NTFCQiArMC43cycsXG4gICAgICBpY29uSW1nOiAnYXNzZXRzL2ljb25zL3VwZ19mcm9zdC5wbmcnLFxuICAgICAgYXBwbHk6ICgpID0+IHtcbiAgICAgICAgc3RhdGUubm9kZUZyb3N0QXVyYSA9IHRydWU7XG4gICAgICAgIHN0YXRlLmZyb3N0RHVyYXRpb24gKz0gMC43O1xuICAgICAgfSxcbiAgICB9LFxuICAgIHtcbiAgICAgIGlkOiAnY3J5c3RhbF9oYXJtb255JyxcbiAgICAgIHRpdGxlOiAnXHU2Njc2XHU3ODkxXHU1MTcxXHU5RTIzXHU2MjY5XHU1N0RGJyxcbiAgICAgIGRlc2M6ICdcdTczQUZcdTU4ODNcdTUxNDlcdTY2NzZcdTUxNDVcdTgwRkRcdTUyQTBcdTVGRUIgNDUlXHUzMDAxXHU1MUI3XHU1Mzc0XHU3RjI5XHU3N0VEIDM1JVx1RkYwQ1x1NTE3MVx1OUUyM1x1NzIwNlx1ODhDMlx1ODMwM1x1NTZGNFx1NjI2OVx1NTkyN1x1ODFGMyAzLjEgXHU2ODNDXHVGRjAxJyxcbiAgICAgIHRhZzogJ1x1NTE3MVx1OUUyM1x1NkQ0MVx1NkQzRScsXG4gICAgICB0YWdDbGFzczogJ3RhZy1iZWFjb24nLFxuICAgICAgcmFyaXR5OiAnZXBpYycsXG4gICAgICByYXJpdHlMYWJlbDogJ1x1NzlEOFx1NUI5RCcsXG4gICAgICBzdGF0QmFkZ2U6ICdcdTUxNDVcdTgwRkQgKzQ1JSBcdTAwQjcgXHU4MzAzXHU1NkY0IDMuMVx1NjgzQycsXG4gICAgICBpY29uSW1nOiAnYXNzZXRzL2ljb25zL3VwZ19jcnlzdGFsLnBuZycsXG4gICAgICBhcHBseTogKCkgPT4ge1xuICAgICAgICBzdGF0ZS5jcnlzdGFsQ2hhcmdlUmF0ZU11bHQgKj0gMS40NTtcbiAgICAgICAgc3RhdGUuY3J5c3RhbENvb2xkb3duTXVsdCAqPSAwLjY1O1xuICAgICAgICBzdGF0ZS5jcnlzdGFsUmFkaXVzQ2VsbHMgPSBNYXRoLm1heChzdGF0ZS5jcnlzdGFsUmFkaXVzQ2VsbHMsIDMuMSk7XG4gICAgICAgIHN0YXRlLmNyeXN0YWxTaG9ja3dhdmVCb251cyArPSAwLjM1O1xuICAgICAgfSxcbiAgICB9LFxuICAgIHtcbiAgICAgIGlkOiAnYmVhY29uX3JhcGlkX2N5Y2xlJyxcbiAgICAgIHRpdGxlOiAnXHU3MDZGXHU1ODU0XHU2NzgxXHU5MDFGXHU1MUI3XHU1Mzc0JyxcbiAgICAgIGRlc2M6ICdcdTUxNDlcdTY3NUZcdTRGMjRcdTVCQjMgKzIyJVx1RkYwQ1x1NTE0OVx1NzIwNlx1NEUwRVx1NTE0OVx1NjY3Nlx1NTFCN1x1NTM3NFx1NTJBMFx1NUZFQiAzMCVcdUZGMENcdTk5OTZcdTk4ODZcdTVGMzFcdTcwQjlcdTUxNDVcdTgwRkRcdTkwMUZcdTVFQTYgKzM1JVx1RkYwMScsXG4gICAgICB0YWc6ICdcdTcwNkZcdTU4NTRcdTVGM0FcdTUzMTYnLFxuICAgICAgdGFnQ2xhc3M6ICd0YWctYmVhY29uJyxcbiAgICAgIHJhcml0eTogJ2NvbW1vbicsXG4gICAgICByYXJpdHlMYWJlbDogJ1x1NUUzOFx1ODlDNCcsXG4gICAgICBzdGF0QmFkZ2U6ICdcdTRGMjRcdTVCQjMgKzIyJSBcdTAwQjcgXHU1MUI3XHU1Mzc0IC0zMCUnLFxuICAgICAgaWNvbkltZzogJ2Fzc2V0cy9pY29ucy91cGdfaG91cmdsYXNzLnBuZycsXG4gICAgICBhcHBseTogKCkgPT4ge1xuICAgICAgICBzdGF0ZS5iZWFtQmFzZURwcyAqPSAxLjIyO1xuICAgICAgICBzdGF0ZS5idXJzdENvb2xkb3duTXVsdCAqPSAwLjc7XG4gICAgICAgIHN0YXRlLmNyeXN0YWxDb29sZG93bk11bHQgKj0gMC43MjtcbiAgICAgICAgc3RhdGUud2Vha1BvaW50Q2hhcmdlTXVsdCAqPSAxLjM1O1xuICAgICAgfSxcbiAgICB9LFxuICAgIHtcbiAgICAgIGlkOiAncHJpc21fcmVzb25hbmNlJyxcbiAgICAgIHRpdGxlOiAnXHU2NUUwXHU2MzVGXHU2OEYxXHU5NTVDJyxcbiAgICAgIGRlc2M6ICdcdTUxNDlcdThERUZcdTYyOThcdTVDMDRcdTZCMjFcdTY1NzBcdTRFMEFcdTk2NTAgKzJcdUZGMENcdTMwMTBcdTUyMDZcdTUxNDlcdTk1NUNcdTMwMTFcdTYyNDBcdTY3MDlcdTVCNTBcdTUxNDlcdTY3NUZcdTRGMjRcdTVCQjNcdTRGRERcdTc1NTlcdTczODdcdTYzRDBcdTUzNDdcdTgxRjMgMTAwJVx1MzAwMicsXG4gICAgICB0YWc6ICdcdThGREVcdTk1MDFcdTU4OUVcdTc2Q0EnLFxuICAgICAgdGFnQ2xhc3M6ICd0YWctbGVucycsXG4gICAgICByYXJpdHk6ICdlcGljJyxcbiAgICAgIHJhcml0eUxhYmVsOiAnXHU3OUQ4XHU1QjlEJyxcbiAgICAgIHN0YXRCYWRnZTogJ1x1NjI5OFx1NUMwNCArMiBcdTAwQjcgMTAwJSBcdTRGRERcdTc1NTknLFxuICAgICAgaWNvbkltZzogJ2Fzc2V0cy9pY29ucy91cGdfb3JiLnBuZycsXG4gICAgICBhcHBseTogKCkgPT4ge1xuICAgICAgICBzdGF0ZS5tYXhFbmVyZ3kgKz0gMjtcbiAgICAgICAgc3RhdGUuc3BsaXR0ZXJSZXRlbnRpb24gPSAxLjA7XG4gICAgICB9LFxuICAgIH0sXG4gICAge1xuICAgICAgaWQ6ICdzdW5maXJlX3BpZXJjZScsXG4gICAgICB0aXRsZTogJ1x1NzgzNFx1OTZGRVx1NTcyM1x1NTE0OScsXG4gICAgICBkZXNjOiAnXHU1MTQ5XHU2NzVGXHU3QTdGXHU5MDBGXHUzMDEwXHU5RUQxXHU2Njk3XHU2RjZFXHU2QzUwXHU1RjcxXHU5NkZFXHUzMDExXHU0RTBEXHU1MThEXHU4ODcwXHU1MUNGXHVGRjBDXHU0RTE0XHUzMDEwXHU3M0FGXHU1ODgzXHU1MTQ5XHU2Njc2XHUzMDExXHU3MjA2XHU4OEMyXHU0RjI0XHU1QkIzICs2MCVcdTMwMDInLFxuICAgICAgdGFnOiAnXHU2RjZFXHU2QzUwXHU1MTRCXHU1MjM2JyxcbiAgICAgIHRhZ0NsYXNzOiAndGFnLWJlYWNvbicsXG4gICAgICByYXJpdHk6ICdlcGljJyxcbiAgICAgIHJhcml0eUxhYmVsOiAnXHU3OUQ4XHU1QjlEJyxcbiAgICAgIHN0YXRCYWRnZTogJ1x1N0E3Rlx1OTAwRlx1NUY3MVx1OTZGRSBcdTAwQjcgXHU2Njc2XHU3MjA2ICs2MCUnLFxuICAgICAgaWNvbkltZzogJ2Fzc2V0cy9pY29ucy91cGdfc3VuX3NwZWFyLnBuZycsXG4gICAgICBhcHBseTogKCkgPT4ge1xuICAgICAgICBzdGF0ZS5waWVyY2VTaGFkb3dUaWxlcyA9IHRydWU7XG4gICAgICAgIHN0YXRlLmNyeXN0YWxTaG9ja3dhdmVCb251cyArPSAwLjY7XG4gICAgICB9LFxuICAgIH0sXG4gICAge1xuICAgICAgaWQ6ICdvdmVybG9hZF9hbXAnLFxuICAgICAgdGl0bGU6ICdcdThEODVcdThGN0RcdTgwNUFcdTgwRkQnLFxuICAgICAgZGVzYzogJ1x1MzAxMFx1NTg5RVx1NUU0NVx1OTU1Q1x1MzAxMVx1NTAwRFx1NzM4N1x1OTg5RFx1NTkxNiArNDUlXHVGRjBDXHUzMDEwXHU3MjA2XHU4OEMyXHU5NTVDXHUzMDExXHU3MjA2XHU3MEI4XHU4MzAzXHU1NkY0XHU2MjY5XHU1OTI3XHU4MUYzIDEuOSBcdTY4M0NcdTMwMDInLFxuICAgICAgdGFnOiAnXHU3MjA2XHU4OEMyXHU1ODlFXHU1RTQ1JyxcbiAgICAgIHRhZ0NsYXNzOiAndGFnLWJ1cnN0JyxcbiAgICAgIHJhcml0eTogJ3JhcmUnLFxuICAgICAgcmFyaXR5TGFiZWw6ICdcdTdBMDBcdTY3MDknLFxuICAgICAgc3RhdEJhZGdlOiAnXHU1ODlFXHU1RTQ1ICs0NSUgXHUwMEI3IFx1NzIwNlx1NTdERiAxLjlcdTY4M0MnLFxuICAgICAgaWNvbkltZzogJ2Fzc2V0cy9pY29ucy91cGdfb3ZlcmxvYWQucG5nJyxcbiAgICAgIGFwcGx5OiAoKSA9PiB7XG4gICAgICAgIHN0YXRlLmFtcGxpZmllckJvb3N0ICs9IDAuNDU7XG4gICAgICAgIHN0YXRlLmJ1cnN0UmFkaXVzQ2VsbHMgPSAxLjk7XG4gICAgICAgIHN0YXRlLmJ1cnN0RGFtYWdlICs9IDE2O1xuICAgICAgfSxcbiAgICB9LFxuICAgIHtcbiAgICAgIGlkOiAnbWVzc2VuZ2VyX2FlZ2lzJyxcbiAgICAgIHRpdGxlOiAnXHU0RkUxXHU0RjdGXHU2M0QwXHU3MDZGXHU1RTg3XHU2MkE0JyxcbiAgICAgIGRlc2M6ICdcdTk2M0ZcdTZGODhcdTRFM0JcdTUyQThcdTYyODBcdTgwRkRcdTUxQjdcdTUzNzRcdTdGMjlcdTc3RUQgMjIlXHVGRjBDXHU1MTQ5XHU4MEZEXHU1NkRFXHU1OTBEXHU2NTQ4XHU3Mzg3ICszNSVcdUZGMENcdTVFNzZcdTdBQ0JcdTUzNzNcdTYwNjJcdTU5MEQgMzUgXHU1MTQ5XHU4MEZEXHVGRjAxJyxcbiAgICAgIHRhZzogJ1x1NEVCQVx1NzI2OVx1NjI4MFx1ODBGRCcsXG4gICAgICB0YWdDbGFzczogJ3RhZy1za2lsbCcsXG4gICAgICByYXJpdHk6ICdyYXJlJyxcbiAgICAgIHJhcml0eUxhYmVsOiAnXHU3QTAwXHU2NzA5JyxcbiAgICAgIHN0YXRCYWRnZTogJ1x1NjI4MFx1ODBGRFx1NTFCN1x1NTM3NCAtMjIlIFx1MDBCNyArMzVcdTI2QTEnLFxuICAgICAgaWNvbkltZzogJ2Fzc2V0cy9pY29ucy91cGdfbGFudGVybl9zaGllbGQucG5nJyxcbiAgICAgIGFwcGx5OiAoKSA9PiB7XG4gICAgICAgIHN0YXRlLnNraWxsQ29vbGRvd25NdWx0ICo9IDAuNzg7XG4gICAgICAgIHN0YXRlLmxpZ2h0RW5lcmd5R2Fpbk11bHQgKj0gMS4zNTtcbiAgICAgICAgc3RhdGUuZ3JhbnRMaWdodEVuZXJneSgzNSk7XG4gICAgICB9LFxuICAgIH0sXG4gICAge1xuICAgICAgaWQ6ICdzdGFyX2NvbXBhc3Nfc3luZXJneScsXG4gICAgICB0aXRsZTogJ1x1NjYxRlx1OEY2OFx1NTE3MVx1OUUyM1x1NEVFQScsXG4gICAgICBkZXNjOiAnXHU4OEFCXHU1MkE4XHUzMDEwXHU3MDZGXHU3MDZCXHU1MTcxXHU5RTIzXHUzMDExXHU2QkNGXHU2NzlBXHU5NTVDXHU3MjQ3XHU1ODlFXHU0RjI0XHU2M0QwXHU1MzQ3XHU4MUYzICsxMCVcdUZGMENcdTUxNDlcdTgwRkRcdTRFMEFcdTk2NTAgKzI1IFx1NEUxNFx1MzAxMFx1NTE0OVx1Njc1Rlx1OEZDN1x1OEY3RFx1MzAxMVx1NUVGNlx1OTU3RiAyIFx1NzlEMlx1RkYwMScsXG4gICAgICB0YWc6ICdcdTRFQkFcdTcyNjlcdTYyODBcdTgwRkQnLFxuICAgICAgdGFnQ2xhc3M6ICd0YWctc2tpbGwnLFxuICAgICAgcmFyaXR5OiAnZXBpYycsXG4gICAgICByYXJpdHlMYWJlbDogJ1x1NzlEOFx1NUI5RCcsXG4gICAgICBzdGF0QmFkZ2U6ICdcdTZCQ0ZcdTk1NUMgKzEwJSBcdTAwQjcgXHU4RkM3XHU4RjdEICsycycsXG4gICAgICBpY29uSW1nOiAnYXNzZXRzL2ljb25zL3VwZ19jb21wYXNzLnBuZycsXG4gICAgICBhcHBseTogKCkgPT4ge1xuICAgICAgICBzdGF0ZS5wYXNzaXZlUGVyTGVuc0JvbnVzID0gTWF0aC5tYXgoc3RhdGUucGFzc2l2ZVBlckxlbnNCb251cywgMC4xKTtcbiAgICAgICAgc3RhdGUubWF4TGlnaHRFbmVyZ3kgKz0gMjU7XG4gICAgICAgIHN0YXRlLm92ZXJkcml2ZUJvbnVzRHVyYXRpb24gKz0gMi4wO1xuICAgICAgICBzdGF0ZS5ncmFudExpZ2h0RW5lcmd5KDI1KTtcbiAgICAgIH0sXG4gICAgfSxcbiAgXTtcblxuICBjb25zdCBvbmVUaW1lSWRzID0gbmV3IFNldChbXG4gICAgJ3ByaXNtX3Jlc29uYW5jZScsXG4gICAgJ3N1bmZpcmVfcGllcmNlJyxcbiAgICAnb3ZlcmxvYWRfYW1wJyxcbiAgICAncHJpc21fZml2ZWZvbGQnLFxuICAgICdub2RlX2Zyb3N0X2ZpZWxkJyxcbiAgICAnY3J5c3RhbF9oYXJtb255JyxcbiAgICAnc3Rhcl9jb21wYXNzX3N5bmVyZ3knLFxuICBdKTtcblxuICBjb25zdCBhdmFpbGFibGUgPSBwb29sLmZpbHRlcigob3B0KSA9PiAhb25lVGltZUlkcy5oYXMob3B0LmlkKSB8fCAhc3RhdGUudGFrZW5JZHMuaGFzKG9wdC5pZCkpO1xuICBjb25zdCBzaHVmZmxlZCA9IFsuLi5hdmFpbGFibGVdLnNvcnQoKCkgPT4gTWF0aC5yYW5kb20oKSAtIDAuNSk7XG5cbiAgLy8gV2F2ZSAxIChhZnRlciB3YXJtdXAgb3IgV2F2ZSAxKTogZ3VhcmFudGVlIGF0IGxlYXN0IDIgc3BlY2lhbHR5IGxlbnNlcyArIDEgZGlmZmVyZW50IGFyY2hldHlwZVxuICBjb25zdCB3YXZlMU11c3RIYXZlcyA9IFsnYWRkX3NwbGl0dGVyJywgJ2FkZF9mcm9zdCcsICdhZGRfYnVyc3QnLCAnYWRkX2FtcGxpZmllciddO1xuICBpZiAoc3RhdGUudGFrZW5JZHMuc2l6ZSA9PT0gMCkge1xuICAgIGNvbnN0IGxlbnNDaG9pY2VzID0gc2h1ZmZsZWQuZmlsdGVyKChvKSA9PiB3YXZlMU11c3RIYXZlcy5pbmNsdWRlcyhvLmlkKSkuc2xpY2UoMCwgMik7XG4gICAgY29uc3QgdXNlZENsYXNzZXMgPSBuZXcgU2V0KGxlbnNDaG9pY2VzLm1hcCgoYykgPT4gYy50YWdDbGFzcykpO1xuICAgIGNvbnN0IHRoaXJkID1cbiAgICAgIHNodWZmbGVkLmZpbmQoKG8pID0+ICFsZW5zQ2hvaWNlcy5pbmNsdWRlcyhvKSAmJiAhdXNlZENsYXNzZXMuaGFzKG8udGFnQ2xhc3MpKSA/P1xuICAgICAgc2h1ZmZsZWQuZmluZCgobykgPT4gIWxlbnNDaG9pY2VzLmluY2x1ZGVzKG8pKTtcbiAgICByZXR1cm4gWy4uLmxlbnNDaG9pY2VzLCAuLi4odGhpcmQgPyBbdGhpcmRdIDogW10pXS5zbGljZSgwLCAzKTtcbiAgfVxuXG4gIC8vIFN1YnNlcXVlbnQgd2F2ZXM6IHBpY2sgMyBjYXJkcyBwcmlvcml0aXppbmcgZGlzdGluY3QgYXJjaGV0eXBlcyAodGFnQ2xhc3MpIGZvciByaWNoIHZhcmlldHlcbiAgY29uc3QgcGlja3M6IFVwZ3JhZGVPcHRpb25bXSA9IFtdO1xuICBjb25zdCB1c2VkVGFncyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBmb3IgKGNvbnN0IG9wdCBvZiBzaHVmZmxlZCkge1xuICAgIGlmIChwaWNrcy5sZW5ndGggPj0gMykgYnJlYWs7XG4gICAgaWYgKCF1c2VkVGFncy5oYXMob3B0LnRhZ0NsYXNzKSkge1xuICAgICAgcGlja3MucHVzaChvcHQpO1xuICAgICAgdXNlZFRhZ3MuYWRkKG9wdC50YWdDbGFzcyk7XG4gICAgfVxuICB9XG4gIGZvciAoY29uc3Qgb3B0IG9mIHNodWZmbGVkKSB7XG4gICAgaWYgKHBpY2tzLmxlbmd0aCA+PSAzKSBicmVhaztcbiAgICBpZiAoIXBpY2tzLmluY2x1ZGVzKG9wdCkpIHtcbiAgICAgIHBpY2tzLnB1c2gob3B0KTtcbiAgICB9XG4gIH1cbiAgcmV0dXJuIHBpY2tzO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEJlYW1TZWdtZW50LCBMZW5zVHlwZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIEJlYW1QYWxldHRlIHtcbiAgYXVyYTogbnVtYmVyO1xuICBtaWQ6IG51bWJlcjtcbiAgY29yZTogbnVtYmVyO1xuICBzcGFyazogbnVtYmVyO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0QmVhbVBhbGV0dGUoc2VnOiBCZWFtU2VnbWVudCwgb3ZlcmRyaXZlID0gZmFsc2UpOiBCZWFtUGFsZXR0ZSB7XG4gIGlmIChvdmVyZHJpdmUpIHtcbiAgICByZXR1cm4ge1xuICAgICAgYXVyYTogMHhmZmM2M2QsXG4gICAgICBtaWQ6IDB4ZmZlOTg1LFxuICAgICAgY29yZTogMHhmZmZmZmYsXG4gICAgICBzcGFyazogMHhmZmY4ZDYsXG4gICAgfTtcbiAgfVxuICBpZiAoc2VnLmhhc0Zyb3N0ICYmIHNlZy5oYXNCdXJzdCkge1xuICAgIHJldHVybiB7XG4gICAgICBhdXJhOiAweGMyNmJmZixcbiAgICAgIG1pZDogMHhlMzljZmYsXG4gICAgICBjb3JlOiAweGZmZmZmZixcbiAgICAgIHNwYXJrOiAweGY0ZDZmZixcbiAgICB9O1xuICB9XG4gIGlmIChzZWcuaGFzRnJvc3QpIHtcbiAgICByZXR1cm4ge1xuICAgICAgYXVyYTogMHgyZmI4ZjAsXG4gICAgICBtaWQ6IDB4NmVlN2ZmLFxuICAgICAgY29yZTogMHhlYmZjZmYsXG4gICAgICBzcGFyazogMHhiNmY1ZmYsXG4gICAgfTtcbiAgfVxuICBpZiAoc2VnLmhhc0J1cnN0KSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIGF1cmE6IDB4ZTg0YTM1LFxuICAgICAgbWlkOiAweGZmN2I1NCxcbiAgICAgIGNvcmU6IDB4ZmZmMGQ0LFxuICAgICAgc3Bhcms6IDB4ZmZiZTg4LFxuICAgIH07XG4gIH1cbiAgaWYgKHNlZy5kYW1hZ2VNdWx0aXBsaWVyID49IDEuNSkge1xuICAgIHJldHVybiB7XG4gICAgICBhdXJhOiAweGZmYTYyOSxcbiAgICAgIG1pZDogMHhmZmQ1NWMsXG4gICAgICBjb3JlOiAweGZmZmZmZixcbiAgICAgIHNwYXJrOiAweGZmZjNiOCxcbiAgICB9O1xuICB9XG4gIGlmIChzZWcuaXNTcGxpdENoaWxkKSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIGF1cmE6IDB4ZjJhNTM4LFxuICAgICAgbWlkOiAweGZmZGM3ZCxcbiAgICAgIGNvcmU6IDB4ZmZmOGRjLFxuICAgICAgc3Bhcms6IDB4ZmZlOWE2LFxuICAgIH07XG4gIH1cbiAgcmV0dXJuIHtcbiAgICBhdXJhOiAweGYwOWMyYixcbiAgICBtaWQ6IDB4ZmZjYzU5LFxuICAgIGNvcmU6IDB4ZmZmNmQ2LFxuICAgIHNwYXJrOiAweGZmZTg5ZSxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldExlbnNHbG93Q29sb3IodHlwZTogTGVuc1R5cGUpOiBudW1iZXIge1xuICBzd2l0Y2ggKHR5cGUpIHtcbiAgICBjYXNlICdmcm9zdCc6XG4gICAgICByZXR1cm4gMHg2ZWU3ZmY7XG4gICAgY2FzZSAnYnVyc3QnOlxuICAgICAgcmV0dXJuIDB4ZmY3MDUyO1xuICAgIGNhc2UgJ2FtcGxpZmllcic6XG4gICAgICByZXR1cm4gMHhmZmIzMzg7XG4gICAgY2FzZSAnc3BsaXR0ZXInOlxuICAgICAgcmV0dXJuIDB4ZmZlODk2O1xuICAgIGNhc2UgJ3JlZmxlY3Rvcic6XG4gICAgZGVmYXVsdDpcbiAgICAgIHJldHVybiAweGZmZDM2ZTtcbiAgfVxufVxuXG5leHBvcnQgdHlwZSBQYXJ0aWNsZUtpbmQgPSAnbW90ZScgfCAnZHVzdCcgfCAnYm9rZWgnIHwgJ3N0YXInO1xuXG5leHBvcnQgaW50ZXJmYWNlIExpZ2h0UGFydGljbGUge1xuICBraW5kOiBQYXJ0aWNsZUtpbmQ7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBkcmFnOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG4gIGNvcmVDb2xvcjogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICByb3Q6IG51bWJlcjtcbiAgdlJvdDogbnVtYmVyO1xuICBwaGFzZTogbnVtYmVyO1xufVxuXG4vKipcbiAqIERyYXcgYSBkZWxpY2F0ZSA0LXBvaW50IChvciBOLXBvaW50KSBwYXBlci1jdXQgZGlhbW9uZCBzdGFyYnVyc3Qgb250byBhIFBoYXNlciBHcmFwaGljcyBsYXllci5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGRyYXdTdGFyYnVyc3QoXG4gIGc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcyxcbiAgY3g6IG51bWJlcixcbiAgY3k6IG51bWJlcixcbiAgb3V0ZXJSOiBudW1iZXIsXG4gIGlubmVyUjogbnVtYmVyLFxuICBwb2ludHM6IG51bWJlcixcbiAgcm90YXRpb246IG51bWJlcixcbiAgY29sb3I6IG51bWJlcixcbiAgYWxwaGE6IG51bWJlclxuKTogdm9pZCB7XG4gIGlmIChhbHBoYSA8PSAwLjAxIHx8IG91dGVyUiA8PSAwLjUpIHJldHVybjtcbiAgY29uc3QgdG90YWwgPSBwb2ludHMgKiAyO1xuICBnLmZpbGxTdHlsZShjb2xvciwgYWxwaGEpO1xuICBnLmJlZ2luUGF0aCgpO1xuICBmb3IgKGxldCBpID0gMDsgaSA8IHRvdGFsOyBpKyspIHtcbiAgICBjb25zdCByID0gaSAlIDIgPT09IDAgPyBvdXRlclIgOiBpbm5lclI7XG4gICAgY29uc3QgYSA9IHJvdGF0aW9uICsgKGkgKiBNYXRoLlBJKSAvIHBvaW50cztcbiAgICBjb25zdCBweCA9IGN4ICsgTWF0aC5jb3MoYSkgKiByO1xuICAgIGNvbnN0IHB5ID0gY3kgKyBNYXRoLnNpbihhKSAqIHI7XG4gICAgaWYgKGkgPT09IDApIGcubW92ZVRvKHB4LCBweSk7XG4gICAgZWxzZSBnLmxpbmVUbyhweCwgcHkpO1xuICB9XG4gIGcuY2xvc2VQYXRoKCk7XG4gIGcuZmlsbFBhdGgoKTtcbn1cblxuLyoqXG4gKiBMaWdodHdlaWdodCBwb29sZWQgcGFydGljbGUgc3lzdGVtIGZvciBsaWdodGhvdXNlIGJlYW1zLCBsZW5zIHJlZnJhY3Rpb24gbm9kZXMsXG4gKiBhbmQgYW1iaWVudCBjcnlzdGFsIGR1c3QuIFJlbmRlcnMgaW4gYSBzaW5nbGUgR3JhcGhpY3MgcGFzcyBmb3Igc21vb3RoIG1vYmlsZS9kZXNrdG9wIEZQUy5cbiAqL1xuZXhwb3J0IGNsYXNzIExpZ2h0UGFydGljbGVTeXN0ZW0ge1xuICBwcml2YXRlIHBhcnRpY2xlczogTGlnaHRQYXJ0aWNsZVtdID0gW107XG4gIHByaXZhdGUgbWF4UGFydGljbGVzID0gMTEwO1xuICBwcml2YXRlIG1vdGVBY2N1bSA9IDA7XG4gIHByaXZhdGUgbm9kZUFjY3VtID0gMDtcbiAgcHJpdmF0ZSBjcnlzdGFsQWNjdW0gPSAwO1xuXG4gIHB1YmxpYyBzZXRDb21wYWN0TW9kZShjb21wYWN0OiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5tYXhQYXJ0aWNsZXMgPSBjb21wYWN0ID8gNzIgOiAxMTU7XG4gICAgaWYgKHRoaXMucGFydGljbGVzLmxlbmd0aCA+IHRoaXMubWF4UGFydGljbGVzKSB7XG4gICAgICB0aGlzLnBhcnRpY2xlcy5sZW5ndGggPSB0aGlzLm1heFBhcnRpY2xlcztcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgY2xlYXIoKTogdm9pZCB7XG4gICAgdGhpcy5wYXJ0aWNsZXMgPSBbXTtcbiAgICB0aGlzLm1vdGVBY2N1bSA9IDA7XG4gICAgdGhpcy5ub2RlQWNjdW0gPSAwO1xuICAgIHRoaXMuY3J5c3RhbEFjY3VtID0gMDtcbiAgfVxuXG4gIHB1YmxpYyBjb3VudCgpOiBudW1iZXIge1xuICAgIHJldHVybiB0aGlzLnBhcnRpY2xlcy5sZW5ndGg7XG4gIH1cblxuICBwcml2YXRlIHB1c2gocDogTGlnaHRQYXJ0aWNsZSk6IHZvaWQge1xuICAgIGlmICh0aGlzLnBhcnRpY2xlcy5sZW5ndGggPj0gdGhpcy5tYXhQYXJ0aWNsZXMpIHtcbiAgICAgIC8vIFJlcGxhY2UgdGhlIG9sZGVzdCBwYXJ0aWNsZSBjbG9zZXN0IHRvIGV4cGlyaW5nXG4gICAgICBsZXQgcmVwbGFjZUlkeCA9IDA7XG4gICAgICBsZXQgbWluUmF0aW8gPSAyO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLnBhcnRpY2xlcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBjb25zdCByYXRpbyA9IHRoaXMucGFydGljbGVzW2ldLmxpZmUgLyB0aGlzLnBhcnRpY2xlc1tpXS5tYXhMaWZlO1xuICAgICAgICBpZiAocmF0aW8gPCBtaW5SYXRpbykge1xuICAgICAgICAgIG1pblJhdGlvID0gcmF0aW87XG4gICAgICAgICAgcmVwbGFjZUlkeCA9IGk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIHRoaXMucGFydGljbGVzW3JlcGxhY2VJZHhdID0gcDtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy5wYXJ0aWNsZXMucHVzaChwKTtcbiAgfVxuXG4gIC8qKlxuICAgKiBFbWl0IGZsb3dpbmcgbHVtaW5vdXMgbW90ZXMgYWxvbmcgYWN0aXZlIGxpZ2h0IGJlYW0gc2VnbWVudHMuXG4gICAqL1xuICBwdWJsaWMgZW1pdEJlYW1Nb3RlcyhcbiAgICBkdDogbnVtYmVyLFxuICAgIHNlZ21lbnRzOiBSZWFkb25seUFycmF5PHsgeDE6IG51bWJlcjsgeTE6IG51bWJlcjsgeDI6IG51bWJlcjsgeTI6IG51bWJlcjsgcGFsZXR0ZTogQmVhbVBhbGV0dGU7IHBvd2VyOiBudW1iZXIgfT5cbiAgKTogdm9pZCB7XG4gICAgaWYgKHNlZ21lbnRzLmxlbmd0aCA9PT0gMCkgcmV0dXJuO1xuICAgIGNvbnN0IHJhdGUgPSBNYXRoLm1pbigyOCwgNyArIHNlZ21lbnRzLmxlbmd0aCAqIDMuNik7XG4gICAgdGhpcy5tb3RlQWNjdW0gKz0gZHQgKiByYXRlO1xuICAgIHdoaWxlICh0aGlzLm1vdGVBY2N1bSA+PSAxKSB7XG4gICAgICB0aGlzLm1vdGVBY2N1bSAtPSAxO1xuICAgICAgY29uc3Qgc2VnID0gc2VnbWVudHNbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogc2VnbWVudHMubGVuZ3RoKV07XG4gICAgICBjb25zdCBkeCA9IHNlZy54MiAtIHNlZy54MTtcbiAgICAgIGNvbnN0IGR5ID0gc2VnLnkyIC0gc2VnLnkxO1xuICAgICAgY29uc3QgbGVuID0gTWF0aC5oeXBvdChkeCwgZHkpO1xuICAgICAgaWYgKGxlbiA8IDYpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgdXggPSBkeCAvIGxlbjtcbiAgICAgIGNvbnN0IHV5ID0gZHkgLyBsZW47XG4gICAgICBjb25zdCBueCA9IC11eTtcbiAgICAgIGNvbnN0IG55ID0gdXg7XG4gICAgICBjb25zdCB0ID0gTWF0aC5yYW5kb20oKSAqIDAuODg7XG4gICAgICBjb25zdCBsYXRlcmFsID0gKE1hdGgucmFuZG9tKCkgLSAwLjUpICogOTtcbiAgICAgIGNvbnN0IHNwZWVkID0gKDI4ICsgTWF0aC5yYW5kb20oKSAqIDM0KSAqIE1hdGgubWluKDEuNCwgMC44NSArIHNlZy5wb3dlciAqIDAuMjUpO1xuXG4gICAgICB0aGlzLnB1c2goe1xuICAgICAgICBraW5kOiAnbW90ZScsXG4gICAgICAgIHg6IHNlZy54MSArIGR4ICogdCArIG54ICogbGF0ZXJhbCxcbiAgICAgICAgeTogc2VnLnkxICsgZHkgKiB0ICsgbnkgKiBsYXRlcmFsLFxuICAgICAgICB2eDogdXggKiBzcGVlZCArIG54ICogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTAsXG4gICAgICAgIHZ5OiB1eSAqIHNwZWVkICsgbnkgKiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxMCxcbiAgICAgICAgZHJhZzogMC45ODUsXG4gICAgICAgIGNvbG9yOiBzZWcucGFsZXR0ZS5taWQsXG4gICAgICAgIGNvcmVDb2xvcjogc2VnLnBhbGV0dGUuY29yZSxcbiAgICAgICAgc2l6ZTogMS44ICsgTWF0aC5yYW5kb20oKSAqIDIuMSxcbiAgICAgICAgbGlmZTogMC40NSArIE1hdGgucmFuZG9tKCkgKiAwLjQ1LFxuICAgICAgICBtYXhMaWZlOiAwLjksXG4gICAgICAgIHJvdDogTWF0aC5hdGFuMihkeSwgZHgpLFxuICAgICAgICB2Um90OiAwLFxuICAgICAgICBwaGFzZTogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgLyoqXG4gICAqIEVtaXQgc3VidGxlIGNvbnRpbnVvdXMgcmVmcmFjdGlvbiBkdXN0LCBib2tlaCwgYW5kIHR3aW5rbGUgc3RhcnMgYXQgYWN0aXZlIGxlbnMgbm9kZXMuXG4gICAqL1xuICBwdWJsaWMgZW1pdFJlZnJhY3Rpb25BbWJpZW50KFxuICAgIGR0OiBudW1iZXIsXG4gICAgbm9kZXM6IFJlYWRvbmx5QXJyYXk8eyB4OiBudW1iZXI7IHk6IG51bWJlcjsgY29sb3I6IG51bWJlcjsgaW50ZW5zaXR5OiBudW1iZXI7IGlzU3BsaXR0ZXI6IGJvb2xlYW4gfT5cbiAgKTogdm9pZCB7XG4gICAgaWYgKG5vZGVzLmxlbmd0aCA9PT0gMCkgcmV0dXJuO1xuICAgIGNvbnN0IHJhdGUgPSBNYXRoLm1pbigyMiwgbm9kZXMubGVuZ3RoICogNC41KTtcbiAgICB0aGlzLm5vZGVBY2N1bSArPSBkdCAqIHJhdGU7XG4gICAgd2hpbGUgKHRoaXMubm9kZUFjY3VtID49IDEpIHtcbiAgICAgIHRoaXMubm9kZUFjY3VtIC09IDE7XG4gICAgICBjb25zdCBub2RlID0gbm9kZXNbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogbm9kZXMubGVuZ3RoKV07XG4gICAgICBjb25zdCByb2xsID0gTWF0aC5yYW5kb20oKTtcbiAgICAgIGNvbnN0IGFuZyA9IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMjtcbiAgICAgIGlmIChyb2xsIDwgMC40Mikge1xuICAgICAgICAvLyBDcnlzdGFsIGR1c3Qgc3BsYXNoXG4gICAgICAgIGNvbnN0IHNwZCA9ICgxOCArIE1hdGgucmFuZG9tKCkgKiAzMikgKiBub2RlLmludGVuc2l0eTtcbiAgICAgICAgY29uc3QgbWF4TGlmZSA9IDAuMzggKyBNYXRoLnJhbmRvbSgpICogMC4zNDtcbiAgICAgICAgdGhpcy5wdXNoKHtcbiAgICAgICAgICBraW5kOiAnZHVzdCcsXG4gICAgICAgICAgeDogbm9kZS54ICsgTWF0aC5jb3MoYW5nKSAqIDQsXG4gICAgICAgICAgeTogbm9kZS55ICsgTWF0aC5zaW4oYW5nKSAqIDQsXG4gICAgICAgICAgdng6IE1hdGguY29zKGFuZykgKiBzcGQsXG4gICAgICAgICAgdnk6IE1hdGguc2luKGFuZykgKiBzcGQsXG4gICAgICAgICAgZHJhZzogMC45MixcbiAgICAgICAgICBjb2xvcjogbm9kZS5jb2xvcixcbiAgICAgICAgICBjb3JlQ29sb3I6IDB4ZmZmYWYwLFxuICAgICAgICAgIHNpemU6IDIuMiArIE1hdGgucmFuZG9tKCkgKiAyLjAsXG4gICAgICAgICAgbGlmZTogbWF4TGlmZSxcbiAgICAgICAgICBtYXhMaWZlLFxuICAgICAgICAgIHJvdDogYW5nLFxuICAgICAgICAgIHZSb3Q6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDUsXG4gICAgICAgICAgcGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgICAgfSk7XG4gICAgICB9IGVsc2UgaWYgKHJvbGwgPCAwLjc0KSB7XG4gICAgICAgIC8vIFNvZnQgZmFkaW5nIGJva2VoIGxpZ2h0IG9yYlxuICAgICAgICBjb25zdCBzcGQgPSA4ICsgTWF0aC5yYW5kb20oKSAqIDE0O1xuICAgICAgICBjb25zdCBtYXhMaWZlID0gMC43NSArIE1hdGgucmFuZG9tKCkgKiAwLjU1O1xuICAgICAgICB0aGlzLnB1c2goe1xuICAgICAgICAgIGtpbmQ6ICdib2tlaCcsXG4gICAgICAgICAgeDogbm9kZS54ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTQsXG4gICAgICAgICAgeTogbm9kZS55ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTQsXG4gICAgICAgICAgdng6IE1hdGguY29zKGFuZykgKiBzcGQgKiAwLjcsXG4gICAgICAgICAgdnk6IC04IC0gTWF0aC5yYW5kb20oKSAqIDEyLFxuICAgICAgICAgIGRyYWc6IDAuOTYsXG4gICAgICAgICAgY29sb3I6IG5vZGUuY29sb3IsXG4gICAgICAgICAgY29yZUNvbG9yOiAweGZmZjVkNixcbiAgICAgICAgICBzaXplOiA0LjUgKyBNYXRoLnJhbmRvbSgpICogNC41LFxuICAgICAgICAgIGxpZmU6IG1heExpZmUsXG4gICAgICAgICAgbWF4TGlmZSxcbiAgICAgICAgICByb3Q6IDAsXG4gICAgICAgICAgdlJvdDogMCxcbiAgICAgICAgICBwaGFzZTogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgICB9KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIERlbGljYXRlIHR3aW5rbGUgc3RhcmJ1cnN0XG4gICAgICAgIGNvbnN0IHIgPSA2ICsgTWF0aC5yYW5kb20oKSAqIDE0O1xuICAgICAgICBjb25zdCBtYXhMaWZlID0gMC40MiArIE1hdGgucmFuZG9tKCkgKiAwLjM1O1xuICAgICAgICB0aGlzLnB1c2goe1xuICAgICAgICAgIGtpbmQ6ICdzdGFyJyxcbiAgICAgICAgICB4OiBub2RlLnggKyBNYXRoLmNvcyhhbmcpICogcixcbiAgICAgICAgICB5OiBub2RlLnkgKyBNYXRoLnNpbihhbmcpICogcixcbiAgICAgICAgICB2eDogTWF0aC5jb3MoYW5nKSAqIDYsXG4gICAgICAgICAgdnk6IE1hdGguc2luKGFuZykgKiA2IC0gNSxcbiAgICAgICAgICBkcmFnOiAwLjk0LFxuICAgICAgICAgIGNvbG9yOiBub2RlLmNvbG9yLFxuICAgICAgICAgIGNvcmVDb2xvcjogMHhmZmZmZmYsXG4gICAgICAgICAgc2l6ZTogKG5vZGUuaXNTcGxpdHRlciA/IDUuOCA6IDQuNikgKyBNYXRoLnJhbmRvbSgpICogMi41LFxuICAgICAgICAgIGxpZmU6IG1heExpZmUsXG4gICAgICAgICAgbWF4TGlmZSxcbiAgICAgICAgICByb3Q6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMC41LFxuICAgICAgICAgIHZSb3Q6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDIuNCxcbiAgICAgICAgICBwaGFzZTogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICAvKipcbiAgICogRW1pdCB3YXJtIHJlc29uYW5jZSBzcGFya2xlcyB3aGVuIGEgbGlnaHQgYmVhbSBzdHJpa2VzIGFuIGFtYmllbnQgY3J5c3RhbC5cbiAgICovXG4gIHB1YmxpYyBlbWl0Q3J5c3RhbFJlc29uYW5jZShcbiAgICBkdDogbnVtYmVyLFxuICAgIGNyeXN0YWxzOiBSZWFkb25seUFycmF5PHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IGNoYXJnZTogbnVtYmVyIH0+XG4gICk6IHZvaWQge1xuICAgIGlmIChjcnlzdGFscy5sZW5ndGggPT09IDApIHJldHVybjtcbiAgICB0aGlzLmNyeXN0YWxBY2N1bSArPSBkdCAqICg4ICsgY3J5c3RhbHMubGVuZ3RoICogNSk7XG4gICAgd2hpbGUgKHRoaXMuY3J5c3RhbEFjY3VtID49IDEpIHtcbiAgICAgIHRoaXMuY3J5c3RhbEFjY3VtIC09IDE7XG4gICAgICBjb25zdCBjID0gY3J5c3RhbHNbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogY3J5c3RhbHMubGVuZ3RoKV07XG4gICAgICBjb25zdCBhbmcgPSBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDI7XG4gICAgICBjb25zdCBpc1N0YXIgPSBNYXRoLnJhbmRvbSgpIDwgMC40NTtcbiAgICAgIGNvbnN0IHNwZCA9IDE2ICsgTWF0aC5yYW5kb20oKSAqIDI4ICsgYy5jaGFyZ2UgKiAxODtcbiAgICAgIGNvbnN0IG1heExpZmUgPSAwLjQ1ICsgTWF0aC5yYW5kb20oKSAqIDAuNDU7XG4gICAgICB0aGlzLnB1c2goe1xuICAgICAgICBraW5kOiBpc1N0YXIgPyAnc3RhcicgOiAnZHVzdCcsXG4gICAgICAgIHg6IGMueCArIE1hdGguY29zKGFuZykgKiA2LFxuICAgICAgICB5OiBjLnkgKyBNYXRoLnNpbihhbmcpICogNixcbiAgICAgICAgdng6IE1hdGguY29zKGFuZykgKiBzcGQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmcpICogc3BkIC0gNixcbiAgICAgICAgZHJhZzogMC45MyxcbiAgICAgICAgY29sb3I6IDB4ZmZkOTcwLFxuICAgICAgICBjb3JlQ29sb3I6IDB4ZmZmZmZmLFxuICAgICAgICBzaXplOiBpc1N0YXIgPyA1LjIgKyBjLmNoYXJnZSAqIDIuNSA6IDIuNCArIE1hdGgucmFuZG9tKCkgKiAyLjIsXG4gICAgICAgIGxpZmU6IG1heExpZmUsXG4gICAgICAgIG1heExpZmUsXG4gICAgICAgIHJvdDogYW5nLFxuICAgICAgICB2Um90OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA0LFxuICAgICAgICBwaGFzZTogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgLyoqXG4gICAqIE9uZS1zaG90IGJ1cnN0IG9mIGNyeXN0YWwgZHVzdCAmIHN0YXJidXJzdHMgb24gbGVucyByb3RhdGlvbiwgcGxhY2VtZW50LCBvciBjcnlzdGFsIHNob2Nrd2F2ZS5cbiAgICovXG4gIHB1YmxpYyBzcGF3blJlZnJhY3Rpb25CdXJzdCh4OiBudW1iZXIsIHk6IG51bWJlciwgY29sb3I6IG51bWJlciwgY291bnQgPSAxMCk6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgYW5nID0gKGkgLyBjb3VudCkgKiBNYXRoLlBJICogMiArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuNDtcbiAgICAgIGNvbnN0IGlzQm9rZWggPSBpICUgNCA9PT0gMDtcbiAgICAgIGNvbnN0IGlzU3RhciA9IGkgJSAzID09PSAxO1xuICAgICAgY29uc3Qgc3BkID0gaXNCb2tlaCA/IDE0ICsgTWF0aC5yYW5kb20oKSAqIDE4IDogMjggKyBNYXRoLnJhbmRvbSgpICogNDg7XG4gICAgICBjb25zdCBtYXhMaWZlID0gaXNCb2tlaCA/IDAuNTUgKyBNYXRoLnJhbmRvbSgpICogMC4zNSA6IDAuMzIgKyBNYXRoLnJhbmRvbSgpICogMC4yODtcbiAgICAgIHRoaXMucHVzaCh7XG4gICAgICAgIGtpbmQ6IGlzQm9rZWggPyAnYm9rZWgnIDogaXNTdGFyID8gJ3N0YXInIDogJ2R1c3QnLFxuICAgICAgICB4OiB4ICsgTWF0aC5jb3MoYW5nKSAqIDMsXG4gICAgICAgIHk6IHkgKyBNYXRoLnNpbihhbmcpICogMyxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZykgKiBzcGQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmcpICogc3BkLFxuICAgICAgICBkcmFnOiBpc0Jva2VoID8gMC45NCA6IDAuOSxcbiAgICAgICAgY29sb3IsXG4gICAgICAgIGNvcmVDb2xvcjogMHhmZmZmZmYsXG4gICAgICAgIHNpemU6IGlzQm9rZWggPyA1LjUgKyBNYXRoLnJhbmRvbSgpICogMy41IDogaXNTdGFyID8gNS41ICsgTWF0aC5yYW5kb20oKSAqIDIuNSA6IDIuNSArIE1hdGgucmFuZG9tKCkgKiAyLjIsXG4gICAgICAgIGxpZmU6IG1heExpZmUsXG4gICAgICAgIG1heExpZmUsXG4gICAgICAgIHJvdDogYW5nLFxuICAgICAgICB2Um90OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA2LFxuICAgICAgICBwaGFzZTogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVwZGF0ZUFuZFJlbmRlcihkdDogbnVtYmVyLCBlbGFwc2VkVGltZTogbnVtYmVyLCBnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MpOiB2b2lkIHtcbiAgICBnLmNsZWFyKCk7XG4gICAgY29uc3QgZHJhZ1BvdyA9IGR0ICogNjA7XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5wYXJ0aWNsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnBhcnRpY2xlc1tpXTtcbiAgICAgIHAubGlmZSAtPSBkdDtcbiAgICAgIGlmIChwLmxpZmUgPD0gMCkge1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICBjb25zdCBkYW1wID0gTWF0aC5wb3cocC5kcmFnLCBkcmFnUG93KTtcbiAgICAgIHAudnggKj0gZGFtcDtcbiAgICAgIHAudnkgKj0gZGFtcDtcbiAgICAgIHAueCArPSBwLnZ4ICogZHQ7XG4gICAgICBwLnkgKz0gcC52eSAqIGR0O1xuICAgICAgcC5yb3QgKz0gcC52Um90ICogZHQ7XG5cbiAgICAgIGNvbnN0IHQgPSAxIC0gcC5saWZlIC8gcC5tYXhMaWZlOyAvLyAwIC0+IDFcbiAgICAgIC8vIFNtb290aCBiZWxsLXNoYXBlZCBlbnZlbG9wZTogcXVpY2sgZmFkZS1pbiwgZ2VudGxlIGZhZGUtb3V0XG4gICAgICBjb25zdCBmYWRlSW4gPSBNYXRoLm1pbigxLCB0IC8gMC4xOCk7XG4gICAgICBjb25zdCBmYWRlT3V0ID0gTWF0aC5taW4oMSwgKDEgLSB0KSAvIDAuNTUpO1xuICAgICAgY29uc3QgYWxwaGEgPSBmYWRlSW4gKiBmYWRlT3V0O1xuXG4gICAgICBpZiAocC5raW5kID09PSAnbW90ZScpIHtcbiAgICAgICAgY29uc3Qgd29iYmxlID0gTWF0aC5zaW4oZWxhcHNlZFRpbWUgKiA4ICsgcC5waGFzZSkgKiAwLjI1ICsgMC44NTtcbiAgICAgICAgY29uc3QgciA9IHAuc2l6ZSAqIHdvYmJsZTtcbiAgICAgICAgLy8gU29mdCBvdXRlciBoYWxvICsgY3Jpc3AgYnJpZ2h0IGNlbnRlclxuICAgICAgICBnLmZpbGxTdHlsZShwLmNvbG9yLCBhbHBoYSAqIDAuMzIpO1xuICAgICAgICBnLmZpbGxDaXJjbGUocC54LCBwLnksIHIgKiAyLjEpO1xuICAgICAgICBnLmZpbGxTdHlsZShwLmNvcmVDb2xvciwgYWxwaGEgKiAwLjg4KTtcbiAgICAgICAgZy5maWxsQ2lyY2xlKHAueCwgcC55LCByICogMC43Mik7XG4gICAgICB9IGVsc2UgaWYgKHAua2luZCA9PT0gJ2R1c3QnKSB7XG4gICAgICAgIC8vIFRpbnkgZmFjZXRlZCBjcnlzdGFsIGRpYW1vbmQgc2hhcmRcbiAgICAgICAgY29uc3QgcyA9IHAuc2l6ZSAqICgxIC0gdCAqIDAuMzUpO1xuICAgICAgICBjb25zdCBjYSA9IE1hdGguY29zKHAucm90KTtcbiAgICAgICAgY29uc3Qgc2EgPSBNYXRoLnNpbihwLnJvdCk7XG4gICAgICAgIGNvbnN0IGx4ID0gY2EgKiBzICogMS40NTtcbiAgICAgICAgY29uc3QgbHkgPSBzYSAqIHMgKiAxLjQ1O1xuICAgICAgICBjb25zdCB3eCA9IC1zYSAqIHMgKiAwLjY1O1xuICAgICAgICBjb25zdCB3eSA9IGNhICogcyAqIDAuNjU7XG5cbiAgICAgICAgZy5maWxsU3R5bGUocC5jb2xvciwgYWxwaGEgKiAwLjQyKTtcbiAgICAgICAgZy5maWxsQ2lyY2xlKHAueCwgcC55LCBzICogMS41KTtcblxuICAgICAgICBnLmZpbGxTdHlsZShwLmNvcmVDb2xvciwgYWxwaGEgKiAwLjkyKTtcbiAgICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgICAgZy5tb3ZlVG8ocC54ICsgbHgsIHAueSArIGx5KTtcbiAgICAgICAgZy5saW5lVG8ocC54ICsgd3gsIHAueSArIHd5KTtcbiAgICAgICAgZy5saW5lVG8ocC54IC0gbHgsIHAueSAtIGx5KTtcbiAgICAgICAgZy5saW5lVG8ocC54IC0gd3gsIHAueSAtIHd5KTtcbiAgICAgICAgZy5jbG9zZVBhdGgoKTtcbiAgICAgICAgZy5maWxsUGF0aCgpO1xuICAgICAgfSBlbHNlIGlmIChwLmtpbmQgPT09ICdib2tlaCcpIHtcbiAgICAgICAgLy8gRHJlYW15IGZhZGluZyBjaXJjdWxhciBib2tlaCBvcmIgd2l0aCBzdWJ0bGUgcmltXG4gICAgICAgIGNvbnN0IHIgPSBwLnNpemUgKiAoMC43NSArIHQgKiAwLjQ1KTtcbiAgICAgICAgZy5maWxsU3R5bGUocC5jb2xvciwgYWxwaGEgKiAwLjE0KTtcbiAgICAgICAgZy5maWxsQ2lyY2xlKHAueCwgcC55LCByKTtcbiAgICAgICAgZy5saW5lU3R5bGUoMSwgcC5jb3JlQ29sb3IsIGFscGhhICogMC4yNik7XG4gICAgICAgIGcuc3Ryb2tlQ2lyY2xlKHAueCwgcC55LCByICogMC44Mik7XG4gICAgICAgIGcuZmlsbFN0eWxlKHAuY29yZUNvbG9yLCBhbHBoYSAqIDAuMjIpO1xuICAgICAgICBnLmZpbGxDaXJjbGUocC54IC0gciAqIDAuMiwgcC55IC0gciAqIDAuMiwgciAqIDAuMzIpO1xuICAgICAgfSBlbHNlIGlmIChwLmtpbmQgPT09ICdzdGFyJykge1xuICAgICAgICAvLyBEZWxpY2F0ZSA0LXBvaW50IHR3aW5rbGluZyBzdGFyYnVyc3RcbiAgICAgICAgY29uc3Qgc2NhbGUgPSBNYXRoLnNpbih0ICogTWF0aC5QSSk7XG4gICAgICAgIGNvbnN0IG91dGVyUiA9IHAuc2l6ZSAqICgwLjU1ICsgc2NhbGUgKiAwLjc1KTtcbiAgICAgICAgY29uc3QgaW5uZXJSID0gb3V0ZXJSICogMC4yMjtcbiAgICAgICAgZy5maWxsU3R5bGUocC5jb2xvciwgYWxwaGEgKiAwLjI1KTtcbiAgICAgICAgZy5maWxsQ2lyY2xlKHAueCwgcC55LCBvdXRlclIgKiAwLjY1KTtcbiAgICAgICAgZHJhd1N0YXJidXJzdChnLCBwLngsIHAueSwgb3V0ZXJSLCBpbm5lclIsIDQsIHAucm90LCBwLmNvcmVDb2xvciwgYWxwaGEgKiAwLjkpO1xuICAgICAgfVxuICAgIH1cbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUIsTUFBQUEsaUJBQW1COzs7QUNBbkIsc0JBQW1COzs7QUN3Q25CLE1BQU0sd0JBQThEO0FBQUEsSUFDbEUsUUFBUTtBQUFBLE1BQ04sUUFBUTtBQUFBLE1BQ1IsUUFBUTtBQUFBLE1BQ1IsV0FBVztBQUFBLE1BQ1gsZUFBZTtBQUFBLE1BQ2YsV0FBVztBQUFBLElBQ2I7QUFBQSxJQUNBLE9BQU87QUFBQSxNQUNMLFFBQVE7QUFBQSxNQUNSLFFBQVE7QUFBQSxNQUNSLFdBQVc7QUFBQSxNQUNYLGVBQWU7QUFBQSxNQUNmLFdBQVc7QUFBQSxJQUNiO0FBQUEsSUFDQSxPQUFPO0FBQUEsTUFDTCxRQUFRO0FBQUEsTUFDUixRQUFRO0FBQUEsTUFDUixXQUFXO0FBQUEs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bUJBQW1CO0FBQ2pCLGVBQUssaUJBQWlCLEtBQUssZ0JBQWdCLEtBQUs7QUFDaEQsZUFBSyxlQUFlO0FBQ3BCLGVBQUssc0JBQXNCO0FBQUEsUUFDN0I7QUFBQSxRQUNBLFdBQVcsU0FBaUI7QUFDMUIsZ0JBQU0sTUFBTSxLQUFLLElBQUksR0FBRyxLQUFLLElBQUksS0FBSyxPQUFPLE1BQU0sU0FBUyxHQUFHLFVBQVUsQ0FBQyxDQUFDO0FBQzNFLGVBQUssYUFBYSxVQUFVLElBQUksUUFBUTtBQUN4QyxlQUFLLFNBQVMsVUFBVSxJQUFJLFFBQVE7QUFDcEMsZUFBSyxZQUFZLFVBQVUsSUFBSSxRQUFRO0FBQ3ZDLGVBQUssU0FBUztBQUNkLGVBQUssVUFBVSxLQUFLLEtBQUs7QUFDekIsZUFBSyxjQUFjO0FBQUEsUUFDckI7QUFBQSxRQUNBLGFBQWEsVUFBb0I7QUFDL0IsZ0JBQU0sTUFBTSxjQUFjLFFBQVE7QUFDbEMsZUFBSyxZQUFZLElBQUksT0FBTyxLQUFLO0FBQUEsUUFDbkM7QUFBQSxRQUNBLFNBQVMsU0FBa0I7QUFDekIsaUJBQU8sS0FBSyxjQUFjLE9BQU87QUFBQSxRQUNuQztBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsRUFDRjs7O0FEcDBHQSxpQkFBZSxPQUFzQjtBQUNuQyxRQUFJO0FBQ0YsWUFBTSxRQUFRLEtBQUs7QUFBQSxRQUNqQixTQUFTLE1BQU07QUFBQSxRQUNmLElBQUksUUFBYyxDQUFDLFlBQVksV0FBVyxTQUFTLElBQUksQ0FBQztBQUFBLE1BQzFELENBQUM7QUFBQSxJQUNILFFBQVE7QUFBQSxJQUVSO0FBRUEsVUFBTSxTQUF1QztBQUFBLE1BQzNDLE1BQU0sZUFBQUMsUUFBTztBQUFBLE1BQ2IsUUFBUTtBQUFBLE1BQ1IsT0FBTyxPQUFPLGNBQWM7QUFBQSxNQUM1QixRQUFRLE9BQU8sZUFBZTtBQUFBLE1BQzlCLGlCQUFpQjtBQUFBLE1BQ2pCLFFBQVE7QUFBQSxRQUNOLGNBQWM7QUFBQSxRQUNkLFdBQVc7QUFBQSxNQUNiO0FBQUEsTUFDQSxPQUFPO0FBQUEsUUFDTCxNQUFNLGVBQUFBLFFBQU8sTUFBTTtBQUFBLFFBQ25CLFlBQVksZUFBQUEsUUFBTyxNQUFNO0FBQUEsTUFDM0I7QUFBQSxNQUNBLE9BQU8sQ0FBQyxjQUFjO0FBQUEsSUFDeEI7QUFFQSxRQUFJLGVBQUFBLFFBQU8sS0FBSyxNQUFNO0FBQUEsRUFDeEI7QUFFQSxPQUFLLEtBQUs7IiwKICAibmFtZXMiOiBbImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgIlBoYXNlciJdCn0K
