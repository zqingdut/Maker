// src/main.ts
import * as THREE3 from "three";

// src/platform.ts
var memoryFallback = /* @__PURE__ */ new Map();
var DEFAULT_LIFETIME = {
  schemaVersion: 1,
  bestScore: 0,
  victories: 0,
  muted: false
};
var STORAGE_KEY = "yunling_match3_lifetime_v1";
function readLocalFallback(key) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    const mem = memoryFallback.get(key);
    return mem ? JSON.parse(mem) : null;
  }
}
function writeLocalFallback(key, value) {
  const serialized = JSON.stringify(value);
  memoryFallback.set(key, serialized);
  try {
    window.localStorage.setItem(key, serialized);
  } catch {
  }
}
async function loadLifetimeSave() {
  let raw = null;
  const pf = window.pillowfort?.storage;
  if (pf) {
    try {
      raw = await Promise.race([
        pf.get(STORAGE_KEY, null),
        new Promise((resolve) => setTimeout(() => resolve(null), 600))
      ]);
    } catch {
      raw = null;
    }
  } else {
    raw = readLocalFallback(STORAGE_KEY);
  }
  if (!raw || typeof raw !== "object") {
    return { ...DEFAULT_LIFETIME };
  }
  const obj = raw;
  return {
    schemaVersion: 1,
    bestScore: Number.isFinite(obj.bestScore) ? Math.max(0, Number(obj.bestScore)) : 0,
    victories: Number.isFinite(obj.victories) ? Math.max(0, Number(obj.victories)) : 0,
    muted: Boolean(obj.muted)
  };
}
async function saveLifetimeSave(data) {
  const pf = window.pillowfort?.storage;
  if (pf) {
    try {
      await pf.set(STORAGE_KEY, data);
      return;
    } catch {
    }
  }
  writeLocalFallback(STORAGE_KEY, data);
}
function registerAutoSave(getSnapshot) {
  const pf = window.pillowfort?.storage;
  if (pf?.onAutoSave) {
    try {
      return pf.onAutoSave(
        () => ({
          [STORAGE_KEY]: getSnapshot()
        }),
        { intervalMs: 1e4 }
      );
    } catch {
      return () => {
      };
    }
  }
  return () => {
  };
}

// src/systems/audio.ts
var SFX_FILES = {
  click: "assets/audio/sfx_ui_click.wav",
  swap: "assets/audio/sfx_swap.wav",
  invalid: "assets/audio/sfx_invalid.wav",
  match1: "assets/audio/sfx_match_1.wav",
  match2: "assets/audio/sfx_match_2.wav",
  match3: "assets/audio/sfx_match_3.wav",
  match4: "assets/audio/sfx_match_4.wav",
  match5: "assets/audio/sfx_match_5.wav",
  match6: "assets/audio/sfx_match_6.wav",
  special_line: "assets/audio/sfx_special_line.wav",
  special_bomb: "assets/audio/sfx_special_bomb.wav",
  special_core: "assets/audio/sfx_special_core.wav",
  bow: "assets/audio/sfx_bow_shoot.wav",
  hit_fire: "assets/audio/sfx_hit_fire.wav",
  hit_pierce: "assets/audio/sfx_hit_pierce.wav",
  hit_frost: "assets/audio/sfx_hit_frost.wav",
  hit_lightning: "assets/audio/sfx_hit_lightning.wav",
  ultimate: "assets/audio/sfx_ultimate.wav",
  enemy_atk: "assets/audio/sfx_enemy_attack.wav",
  victory: "assets/audio/sfx_victory.wav",
  defeat: "assets/audio/sfx_defeat.wav",
  coin: "assets/audio/sfx_coin.wav",
  troop_upgrade: "assets/audio/sfx_troop_upgrade.wav",
  crossbow: "assets/audio/sfx_crossbow.wav",
  spear: "assets/audio/sfx_spear.wav"
};
var AudioSystem = class {
  ctx = null;
  buffers = /* @__PURE__ */ new Map();
  bgmBuffer = null;
  bgmSource = null;
  bgmGain = null;
  muted = false;
  unlocked = false;
  loadingStarted = false;
  constructor(initialMuted = false) {
    this.muted = initialMuted;
  }
  unlock() {
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {
        });
      }
      this.unlocked = true;
      if (!this.loadingStarted) {
        this.loadingStarted = true;
        void this.preloadAll();
      } else if (!this.muted && this.bgmBuffer && !this.bgmSource) {
        this.startBgmLoop();
      }
    } catch {
    }
  }
  async preloadAll() {
    if (!this.ctx) return;
    try {
      const bgmRes = await fetch("assets/audio/bgm_yunling.mp3");
      if (bgmRes.ok && this.ctx) {
        const arr = await bgmRes.arrayBuffer();
        this.bgmBuffer = await this.ctx.decodeAudioData(arr);
        if (!this.muted && this.unlocked) {
          this.startBgmLoop();
        }
      }
    } catch {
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
        }
      })
    );
  }
  startBgmLoop() {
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
    }
  }
  isMuted() {
    return this.muted;
  }
  setMuted(m) {
    this.muted = m;
    if (this.bgmGain) {
      this.bgmGain.gain.value = m ? 0 : 0.26;
    } else if (!m && this.unlocked && this.bgmBuffer) {
      this.startBgmLoop();
    }
  }
  playKey(key, vol = 0.6) {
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
    }
  }
  playClick() {
    this.playKey("click", 0.45);
  }
  playSwap() {
    this.playKey("swap", 0.45);
  }
  playInvalid() {
    this.playKey("invalid", 0.5);
  }
  playMatch(combo) {
    const idx = Math.min(6, Math.max(1, combo));
    this.playKey(`match${idx}`, 0.55);
  }
  playSpecial(type) {
    if (type === "line_h" || type === "line_v") this.playKey("special_line", 0.65);
    else if (type === "bomb") this.playKey("special_bomb", 0.7);
    else if (type === "core") this.playKey("special_core", 0.72);
  }
  playBowShoot() {
    this.playKey("bow", 0.44);
  }
  playCrossbow() {
    this.playKey("crossbow", 0.34);
  }
  playSpear() {
    this.playKey("spear", 0.36);
  }
  playCoin() {
    this.playKey("coin", 0.42);
  }
  playTroopUpgrade() {
    this.playKey("troop_upgrade", 0.65);
  }
  playElementHit(color) {
    if (color === "fire") this.playKey("hit_fire", 0.55);
    else if (color === "pierce") this.playKey("hit_pierce", 0.52);
    else if (color === "frost") this.playKey("hit_frost", 0.55);
    else if (color === "lightning") this.playKey("hit_lightning", 0.52);
    else this.playKey("match4", 0.45);
  }
  playUltimate() {
    this.playKey("ultimate", 0.75);
  }
  playEnemyAttack() {
    this.playKey("enemy_atk", 0.55);
  }
  playVictory() {
    this.playKey("victory", 0.65);
  }
  playDefeat() {
    this.playKey("defeat", 0.65);
  }
};

// src/systems/battlefield3d.ts
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";

// src/data/content.ts
var ELEMENTS = {
  fire: {
    color: "fire",
    name: "\u70C8\u7130",
    shortName: "\u706B",
    skillName: "\u708E\u9668\u7BAD\u96E8",
    skillShort: "\u706B\xB7\u708E\u9668",
    hex: "#ff5238",
    glowHex: "#ff9640",
    iconPath: "assets/gems/gem_fire.png",
    summary: "\u5145\u80FD\u82F1\u96C4\u6280\u80FD\u3010\u708E\u9668\u7BAD\u96E8\u3011\uFF1A\u8303\u56F4\u706B\u96E8\u8F70\u70B8\u5E76\u53E0\u52A0\u707C\u70E7"
  },
  pierce: {
    color: "pierce",
    name: "\u7A7F\u6797",
    shortName: "\u6797",
    skillName: "\u5343\u7FBD\u7A7F\u4E91",
    skillShort: "\u6797\xB7\u7A7F\u4E91",
    hex: "#2ecc71",
    glowHex: "#7ef5a6",
    iconPath: "assets/gems/gem_pierce.png",
    summary: "\u5145\u80FD\u82F1\u96C4\u6280\u80FD\u3010\u5343\u7FBD\u7A7F\u4E91\u3011\uFF1A\u4E09\u5217\u8D2F\u7A7F\u7834\u76FE\u5E76\u9644\u52A0\u7834\u7532"
  },
  frost: {
    color: "frost",
    name: "\u5BD2\u971C",
    shortName: "\u971C",
    skillName: "\u7384\u51B0\u5C01\u754C",
    skillShort: "\u971C\xB7\u51B0\u5C01",
    hex: "#2ea8ff",
    glowHex: "#8ee6ff",
    iconPath: "assets/gems/gem_frost.png",
    summary: "\u5145\u80FD\u82F1\u96C4\u6280\u80FD\u3010\u7384\u51B0\u5C01\u754C\u3011\uFF1A\u51B0\u73AF\u8303\u56F4\u7206\u53D1\u5E76\u76F4\u63A5\u51BB\u7ED3\u654C\u519B"
  },
  lightning: {
    color: "lightning",
    name: "\u96F7\u9706",
    shortName: "\u96F7",
    skillName: "\u4E5D\u9704\u795E\u96F7",
    skillShort: "\u96F7\xB7\u795E\u96F7",
    hex: "#f5b922",
    glowHex: "#fff082",
    iconPath: "assets/gems/gem_lightning.png",
    summary: "\u5145\u80FD\u82F1\u96C4\u6280\u80FD\u3010\u4E5D\u9704\u795E\u96F7\u3011\uFF1A\u843D\u96F7\u591A\u6BB5\u5F39\u5C04\u5E76\u9644\u52A0\u611F\u7535\u589E\u4F24"
  },
  spirit: {
    color: "spirit",
    name: "\u7075\u80FD",
    shortName: "\u7075",
    skillName: "\u5B88\u5C71\u4E4B\u5FD7",
    skillShort: "\u7075\xB7\u5965\u4E49",
    hex: "#b04cff",
    glowHex: "#ee9eff",
    iconPath: "assets/gems/gem_spirit.png",
    summary: "\u5145\u80FD\u82F1\u96C4\u5965\u4E49\u3010\u5B88\u5C71\u4E4B\u5FD7\u3011\uFF1A\u5168\u519B\u56DE\u8840\u5F3A\u5316\u5E76\u4E07\u7BAD\u9F50\u53D1"
  }
};
var GEM_COLORS = ["fire", "pierce", "frost", "lightning", "spirit"];
var BUILD_LABELS = {
  fire: { title: "\u708E\u9668\u7206\u53D1\u6D41", color: "#ff7b59" },
  pierce: { title: "\u7A7F\u4E91\u7834\u76FE\u6D41", color: "#69e38c" },
  frost: { title: "\u7384\u51B0\u63A7\u5236\u6D41", color: "#6ad1ff" },
  lightning: { title: "\u795E\u96F7\u8FDE\u9501\u6D41", color: "#ffd859" },
  spirit: { title: "\u5B88\u95E8\u519B\u56E2\u6D41", color: "#d88cff" }
};
var TROOP_TYPES = ["spearman", "crossbow", "shield"];
var TROOP_ARCHETYPES = {
  spearman: {
    type: "spearman",
    name: "\u5C71\u95E8\u77DB\u5175",
    roleLabel: "\u8FD1\u6218\u8FCE\u51FB",
    icon: "\u{1F531}",
    baseHp: 185,
    baseAtk: 19,
    baseCooldown: 1.35,
    baseCost: 35,
    costStep: 25,
    maxLevel: 8,
    modelPath: "assets/models/guard_spearman.glb",
    scale: 0.96,
    desc: "\u9A7B\u5B88\u95E8\u524D\u8FCE\u51FB\u7A81\u8FDB\u654C\u519B\uFF0C3\u7EA7/5\u7EA7\u589E\u63F4\u989D\u5916\u77DB\u5175\u3002"
  },
  crossbow: {
    type: "crossbow",
    name: "\u5C71\u95E8\u5F29\u624B",
    roleLabel: "\u8FDC\u7A0B\u8FDE\u5C04",
    icon: "\u{1F3F9}",
    baseHp: 125,
    baseAtk: 15,
    baseCooldown: 1.45,
    baseCost: 40,
    costStep: 28,
    maxLevel: 8,
    modelPath: "assets/models/guard_crossbow.glb",
    scale: 0.95,
    desc: "\u5728\u95E8\u54E8\u540E\u65B9\u6301\u7EED\u5C04\u51FA\u8FDE\u5F29\u7BAD\u77E2\uFF0C3\u7EA7/5\u7EA7\u589E\u6D3E\u989D\u5916\u5F29\u624B\u3002"
  },
  shield: {
    type: "shield",
    name: "\u94C1\u76FE\u5B88\u536B",
    roleLabel: "\u91CD\u76FE\u62A4\u95E8",
    icon: "\u{1F6E1}\uFE0F",
    baseHp: 310,
    baseAtk: 14,
    baseCooldown: 1.75,
    baseCost: 45,
    costStep: 30,
    maxLevel: 8,
    modelPath: "assets/models/guard_shield.glb",
    scale: 1.02,
    desc: "\u77D7\u7ACB\u5C71\u95E8\u6B63\u4E2D\u5438\u6536\u4F24\u5BB3\u5E76\u9707\u51FB\u654C\u4EBA\uFF0C\u4FDD\u62A4\u77F3\u5F26\u4E0E\u540E\u6392\u3002"
  }
};
function getTroopUpgradeCost(type, currentLevel) {
  const arch = TROOP_ARCHETYPES[type];
  return arch.baseCost + (currentLevel - 1) * arch.costStep;
}
var ENEMY_ARCHETYPES = {
  bandit: {
    type: "bandit",
    name: "\u5C71\u8D3C\u5200\u624B",
    maxHp: 105,
    shield: 0,
    atk: 24,
    goldReward: 16,
    moveCooldown: 4.5,
    maxTelegraph: 2.2,
    modelPath: "assets/models/enemy_bandit.glb",
    scale: 1
  },
  archer: {
    type: "archer",
    name: "\u654C\u65B9\u5F13\u624B",
    maxHp: 84,
    shield: 0,
    atk: 19,
    goldReward: 18,
    moveCooldown: 5.8,
    maxTelegraph: 3.3,
    modelPath: "assets/models/enemy_archer.glb",
    scale: 1
  },
  wolf: {
    type: "wolf",
    name: "\u5996\u72FC",
    maxHp: 75,
    shield: 0,
    atk: 21,
    goldReward: 14,
    moveCooldown: 3.3,
    maxTelegraph: 1.9,
    modelPath: "assets/models/enemy_wolf.glb",
    scale: 1.02
  },
  heavy: {
    type: "heavy",
    name: "\u91CD\u7532\u536B\u58EB",
    maxHp: 215,
    shield: 60,
    atk: 32,
    goldReward: 30,
    moveCooldown: 5.9,
    maxTelegraph: 2.6,
    modelPath: "assets/models/enemy_heavy.glb",
    scale: 1.16
  },
  boss: {
    type: "boss",
    name: "\u8D64\u5CA9\u5C06\u519B",
    maxHp: 760,
    shield: 140,
    atk: 44,
    goldReward: 120,
    moveCooldown: 6.4,
    maxTelegraph: 3,
    modelPath: "assets/models/boss_chiyan.glb",
    scale: 1.32
  }
};
function createDefaultModifiers() {
  return {
    atkMult: 1,
    skillChargeMult: 1,
    fireDmgMult: 1,
    burnDmgBonus: 0,
    burnExplosionOnMax: false,
    pierceDmgMult: 1,
    pierceSplitArrows: 0,
    pierceArmorBreak: false,
    frostDmgMult: 1,
    freezeDurationBonus: 0,
    frostShatterBonus: 0,
    lightningDmgMult: 1,
    lightningBounces: 4,
    shockVulnerability: 0.28,
    spiritChargeMult: 1,
    ultHealMult: 1,
    ultRefundPct: 0,
    ultDurationBonus: 0,
    comboMultBonus: 0,
    greenHealOnSkill: 0,
    specialSpawnBonus: 0,
    goldMult: 1,
    troopAtkMult: 1,
    troopHpMult: 1
  };
}
var UPGRADE_POOL = [
  // 炎陨爆发流 (Fire Skill)
  {
    id: "fire_ember_arrow",
    name: "\u8D64\u7FBD\u706B\u96E8",
    build: "fire",
    rarity: "\u666E\u901A",
    trigger: "\u91CA\u653E\u70C8\u7130\u6280\u3010\u708E\u9668\u7BAD\u96E8\u3011\u65F6",
    desc: "\u708E\u9668\u7BAD\u96E8\u4F24\u5BB3\u63D0\u5347 35%\uFF0C\u6BCF\u6B21\u707C\u70E7\u8DF3\u4F24\u989D\u5916 +5 \u70B9\u3002",
    apply: (m) => {
      m.fireDmgMult += 0.35;
      m.burnDmgBonus += 5;
    }
  },
  {
    id: "fire_wildfire",
    name: "\u71CE\u539F\u70C8\u706B",
    build: "fire",
    rarity: "\u7A00\u6709",
    trigger: "\u6D88\u9664\u7EA2\u8272\u70C8\u7130\u5B9D\u77F3\u65F6",
    desc: "\u5168\u82F1\u96C4\u6280\u80FD\u5145\u80FD\u901F\u5EA6\u63D0\u9AD8 20%\uFF0C\u6BCF\u5C42\u707C\u70E7\u4F24\u5BB3\u989D\u5916\u63D0\u9AD8 8 \u70B9\u3002",
    apply: (m) => {
      m.skillChargeMult += 0.2;
      m.burnDmgBonus += 8;
    }
  },
  {
    id: "fire_detonate",
    name: "\u706B\u6838\u7206\u88C2",
    build: "fire",
    rarity: "\u53F2\u8BD7",
    trigger: "\u76EE\u6807\u707C\u70E7\u8FBE\u5230 4 \u5C42\u65F6",
    desc: "\u5F15\u7206\u5168\u90E8\u707C\u70E7\u5C42\u6570\u9020\u6210\u9AD8\u989D\u706B\u7130\u8303\u56F4\u7206\u70B8\uFF0C\u70C8\u7130\u6280\u4F24\u5BB3 +25%\u3002",
    apply: (m) => {
      m.burnExplosionOnMax = true;
      m.fireDmgMult += 0.25;
    }
  },
  {
    id: "fire_combo_blaze",
    name: "\u8FDE\u6D88\u70BD\u9B42",
    build: "fire",
    rarity: "\u7A00\u6709",
    trigger: "\u89E6\u53D1 2 \u8FDE\u6D88\u53CA\u4EE5\u4E0A\u65F6",
    desc: "\u8FDE\u51FB\u5145\u80FD\u52A0\u6210\u63D0\u9AD8 18%\uFF0C\u70C8\u7130\u6280\u4F24\u5BB3\u63D0\u9AD8 25%\u3002",
    apply: (m) => {
      m.comboMultBonus += 0.18;
      m.fireDmgMult += 0.25;
    }
  },
  // 穿云破盾流 (Pierce Skill)
  {
    id: "pierce_wind_arrow",
    name: "\u75BE\u98CE\u7A7F\u4E91",
    build: "pierce",
    rarity: "\u666E\u901A",
    trigger: "\u91CA\u653E\u7A7F\u6797\u6280\u3010\u5343\u7FBD\u7A7F\u4E91\u3011\u65F6",
    desc: "\u7A7F\u6797\u6280\u4F24\u5BB3\u63D0\u9AD8 35%\uFF0C\u7834\u76FE\u6548\u7387\u5927\u5E45\u63D0\u5347\u3002",
    apply: (m) => {
      m.pierceDmgMult += 0.35;
    }
  },
  {
    id: "pierce_split",
    name: "\u88C2\u7FBD\u8FFD\u51FB",
    build: "pierce",
    rarity: "\u53F2\u8BD7",
    trigger: "\u91CA\u653E\u3010\u5343\u7FBD\u7A7F\u4E91\u3011\u540E",
    desc: "\u989D\u5916\u5C04\u51FA 2 \u652F\u8FFD\u8E2A\u7A7F\u4E91\u7FBD\u7BAD\u6253\u51FB\u5176\u4F59\u654C\u4EBA\uFF0C\u7A7F\u6797\u4F24\u5BB3 +20%\u3002",
    apply: (m) => {
      m.pierceSplitArrows += 2;
      m.pierceDmgMult += 0.2;
    }
  },
  {
    id: "pierce_sunder",
    name: "\u7834\u7532\u91CD\u955E",
    build: "pierce",
    rarity: "\u7A00\u6709",
    trigger: "\u3010\u5343\u7FBD\u7A7F\u4E91\u3011\u547D\u4E2D\u65F6",
    desc: "\u7834\u7532\u6301\u7EED\u671F\u95F4\u76EE\u6807\u5168\u4F24\u5BB3\u63D0\u5347\u81F3 35%\uFF0C\u82F1\u96C4\u4E0E\u6280\u80FD\u57FA\u7840\u653B\u51FB +15%\u3002",
    apply: (m) => {
      m.pierceArmorBreak = true;
      m.atkMult += 0.15;
    }
  },
  {
    id: "pierce_vitality",
    name: "\u6797\u606F\u56DE\u6625",
    build: "pierce",
    rarity: "\u666E\u901A",
    trigger: "\u6BCF\u6B21\u91CA\u653E\u3010\u5343\u7FBD\u7A7F\u4E91\u3011\u65F6",
    desc: "\u77F3\u5F26\u56DE\u590D 24 \u70B9\u751F\u547D\u5E76\u6CBB\u7597\u5C71\u95E8\u5175\u79CD\uFF0C\u5168\u653B\u51FB\u529B\u63D0\u9AD8 12%\u3002",
    apply: (m) => {
      m.greenHealOnSkill += 24;
      m.atkMult += 0.12;
    }
  },
  // 玄冰控制流 (Frost Skill)
  {
    id: "frost_chill",
    name: "\u51DD\u51B0\u805A\u80FD",
    build: "frost",
    rarity: "\u666E\u901A",
    trigger: "\u6D88\u9664\u5B9D\u77F3\u5145\u80FD\u6280\u80FD\u65F6",
    desc: "\u82F1\u96C4\u6280\u80FD\u5145\u80FD\u901F\u5EA6\u63D0\u9AD8 25%\uFF0C\u5BD2\u971C\u6280\u4F24\u5BB3\u63D0\u5347 25%\u3002",
    apply: (m) => {
      m.skillChargeMult += 0.25;
      m.frostDmgMult += 0.25;
    }
  },
  {
    id: "frost_glacier",
    name: "\u6781\u5BD2\u6C38\u51BB",
    build: "frost",
    rarity: "\u7A00\u6709",
    trigger: "\u91CA\u653E\u5BD2\u971C\u6280\u3010\u7384\u51B0\u5C01\u754C\u3011\u65F6",
    desc: "\u51BB\u7ED3\u6301\u7EED\u65F6\u95F4\u5EF6\u957F 1.6 \u79D2\uFF0C\u5BD2\u971C\u6280\u8303\u56F4\u4F24\u5BB3\u63D0\u9AD8 25%\u3002",
    apply: (m) => {
      m.freezeDurationBonus += 1.6;
      m.frostDmgMult += 0.25;
    }
  },
  {
    id: "frost_shatter",
    name: "\u788E\u51B0\u7834\u654C",
    build: "frost",
    rarity: "\u53F2\u8BD7",
    trigger: "\u653B\u51FB\u5904\u4E8E\u51BB\u7ED3\u72B6\u6001\u7684\u654C\u4EBA",
    desc: "\u5BF9\u51BB\u7ED3\u76EE\u6807\u9020\u6210\u989D\u5916 55% \u788E\u51B0\u66B4\u51FB\u4F24\u5BB3\uFF08\u5175\u79CD\u666E\u653B\u540C\u6837\u751F\u6548\uFF09\uFF01",
    apply: (m) => {
      m.frostShatterBonus += 0.55;
    }
  },
  {
    id: "frost_ward",
    name: "\u7384\u51B0\u7B26\u5370",
    build: "frost",
    rarity: "\u666E\u901A",
    trigger: "\u89E6\u53D1\u7279\u6B8A\u68CB\u5B50\u65F6",
    desc: "\u7279\u6B8A\u68CB\u5B50\u5E26\u6765\u7684\u6280\u80FD\u5145\u80FD\u63D0\u9AD8 35%\uFF0C\u5BD2\u971C\u4F24\u5BB3\u63D0\u9AD8 20%\u3002",
    apply: (m) => {
      m.specialSpawnBonus += 0.35;
      m.frostDmgMult += 0.2;
    }
  },
  // 神雷连锁流 (Lightning Skill)
  {
    id: "lightning_arc",
    name: "\u4E5D\u9704\u795E\u96F7",
    build: "lightning",
    rarity: "\u666E\u901A",
    trigger: "\u91CA\u653E\u96F7\u9706\u6280\u3010\u4E5D\u9704\u795E\u96F7\u3011\u65F6",
    desc: "\u5929\u96F7\u989D\u5916\u5F39\u5C04 +2 \u4E2A\u76EE\u6807\uFF0C\u96F7\u9706\u6280\u4F24\u5BB3\u63D0\u9AD8 25%\u3002",
    apply: (m) => {
      m.lightningBounces += 2;
      m.lightningDmgMult += 0.25;
    }
  },
  {
    id: "lightning_shock",
    name: "\u9AD8\u538B\u611F\u7535",
    build: "lightning",
    rarity: "\u7A00\u6709",
    trigger: "\u5929\u96F7\u547D\u4E2D\u654C\u4EBA\u540E",
    desc: "\u611F\u7535\u589E\u4F24\u989D\u5916\u63D0\u5347 30%\uFF0C\u4EE4\u540E\u7EED\u843D\u96F7\u5A01\u529B\u500D\u589E\u3002",
    apply: (m) => {
      m.shockVulnerability += 0.3;
      m.lightningDmgMult += 0.2;
    }
  },
  {
    id: "lightning_tempest",
    name: "\u96F7\u66B4\u8FDE\u643A",
    build: "lightning",
    rarity: "\u53F2\u8BD7",
    trigger: "\u53D1\u751F\u8FDE\u9501\u6D88\u9664\u65F6",
    desc: "\u8FDE\u51FB\u5145\u80FD\u500D\u7387\u5927\u5E45\u63D0\u5347 22%\uFF0C\u96F7\u9706\u5F39\u5C04\u6B21\u6570 +2\u3002",
    apply: (m) => {
      m.comboMultBonus += 0.22;
      m.lightningBounces += 2;
    }
  },
  {
    id: "lightning_swift",
    name: "\u5954\u96F7\u6025\u5F26",
    build: "lightning",
    rarity: "\u666E\u901A",
    trigger: "\u82F1\u96C4\u666E\u653B\u4E0E\u6280\u80FD\u547D\u4E2D\u65F6",
    desc: "\u77F3\u5F26\u57FA\u7840\u653B\u51FB\u529B\u63D0\u5347 20%\uFF0C\u96F7\u9706\u6280\u4F24\u5BB3\u63D0\u9AD8 15%\u3002",
    apply: (m) => {
      m.atkMult += 0.2;
      m.lightningDmgMult += 0.15;
    }
  },
  // 守门军团 & 灵能奥义流 (Spirit + Garrison)
  {
    id: "spirit_focus",
    name: "\u5C71\u95E8\u519B\u9977",
    build: "spirit",
    rarity: "\u666E\u901A",
    trigger: "\u51FB\u6740\u654C\u519B\u4E0E\u5168\u519B\u4F5C\u6218\u65F6",
    desc: "\u51FB\u6740\u83B7\u5F97\u91D1\u5E01 +45%\uFF0C\u5168\u90E8\u9A7B\u5B88\u5175\u79CD\u653B\u51FB\u529B\u63D0\u5347 25%\uFF01",
    apply: (m) => {
      m.goldMult += 0.45;
      m.troopAtkMult += 0.25;
    }
  },
  {
    id: "spirit_iron_wall",
    name: "\u94DC\u5899\u94C1\u58C1",
    build: "spirit",
    rarity: "\u7A00\u6709",
    trigger: "\u5C71\u95E8\u5175\u79CD\u9A7B\u5B88\u8FCE\u654C\u65F6",
    desc: "\u5168\u90E8\u9A7B\u5B88\u5175\u79CD\u751F\u547D\u4E0A\u9650 +45%\uFF0C\u653B\u51FB\u529B +20%\uFF01",
    apply: (m) => {
      m.troopHpMult += 0.45;
      m.troopAtkMult += 0.2;
    }
  },
  {
    id: "spirit_mend",
    name: "\u5B88\u5C71\u751F\u606F",
    build: "spirit",
    rarity: "\u7A00\u6709",
    trigger: "\u65BD\u653E\u5965\u4E49\u3010\u5B88\u5C71\u4E4B\u5FD7\u3011\u65F6",
    desc: "\u5965\u4E49\u6CBB\u7597\u91CF\u63D0\u5347 60%\uFF0C\u5F3A\u5316\u72B6\u6001\u6301\u7EED\u5EF6\u957F 3 \u79D2\uFF0C\u5965\u4E49\u5145\u80FD +30%\u3002",
    apply: (m) => {
      m.ultHealMult += 0.6;
      m.ultDurationBonus += 3;
      m.spiritChargeMult += 0.3;
    }
  },
  {
    id: "spirit_echo",
    name: "\u7075\u6838\u56DE\u54CD",
    build: "spirit",
    rarity: "\u53F2\u8BD7",
    trigger: "\u65BD\u653E\u5965\u4E49\u540E",
    desc: "\u8FD4\u8FD8 35% \u5965\u4E49\u80FD\u91CF\uFF0C\u4E14\u5168\u82F1\u96C4\u6280\u80FD\u5145\u80FD\u901F\u5EA6\u989D\u5916\u63D0\u9AD8 25%\uFF01",
    apply: (m) => {
      m.ultRefundPct += 0.35;
      m.skillChargeMult += 0.25;
    }
  }
];
var CHAPTER_NODES = {
  0: {
    id: 0,
    name: "\u5C71\u95E8\u524D\u54E8",
    sceneTag: "\u7B2C\u4E00\u8282\u70B9 \xB7 \u666E\u901A\u906D\u9047",
    kind: "normal",
    description: "\u5C71\u8D3C\u5148\u950B\u903C\u8FD1\u4E91\u5CAD\u5C71\u95E8\uFF01\u5C71\u95E8\u5B88\u519B\u81EA\u52A8\u5FA1\u654C\uFF0C\u6D88\u9664\u5B9D\u77F3\u4E3A\u77F3\u5F26\u6280\u80FD\u5145\u80FD\uFF01",
    waves: [
      {
        entries: [
          { type: "bandit", lane: 1, delay: 0.2 },
          { type: "bandit", lane: 3, delay: 0.5 },
          { type: "wolf", lane: 2, delay: 1.1 }
        ]
      },
      {
        entries: [
          { type: "bandit", lane: 0, delay: 0.2 },
          { type: "archer", lane: 4, delay: 0.7 },
          { type: "wolf", lane: 2, delay: 1.2 },
          { type: "bandit", lane: 3, delay: 1.6 }
        ]
      }
    ],
    nextIds: [1]
  },
  1: {
    id: 1,
    name: "\u5C71\u9053\u4F0F\u51FB",
    sceneTag: "\u7B2C\u4E8C\u8282\u70B9 \xB7 \u5996\u517D\u7FA4\u88AD",
    kind: "normal",
    description: "\u5996\u72FC\u4E0E\u5C71\u8D3C\u5F13\u624B\u6CBF\u5C71\u9053\u5305\u6284\u800C\u6765\uFF0C\u8BB0\u5F97\u7528\u6740\u602A\u91D1\u5E01\u5347\u7EA7\u5C71\u95E8\u5175\u79CD\uFF01",
    waves: [
      {
        entries: [
          { type: "wolf", lane: 1, delay: 0.2 },
          { type: "wolf", lane: 3, delay: 0.5 },
          { type: "archer", lane: 0, delay: 0.9 },
          { type: "bandit", lane: 2, delay: 1.3 }
        ]
      },
      {
        entries: [
          { type: "heavy", lane: 2, delay: 0.2 },
          { type: "archer", lane: 1, delay: 0.6 },
          { type: "archer", lane: 3, delay: 0.9 },
          { type: "wolf", lane: 4, delay: 1.5 }
        ]
      }
    ],
    nextIds: [2, 3]
  },
  2: {
    id: 2,
    name: "\u7AF9\u6797\u5C94\u8DEF",
    sceneTag: "\u7B2C\u4E09\u8282\u70B9 \xB7 \u4F11\u6574\u8DEF\u7EBF",
    kind: "camp",
    description: "\u7A7F\u8FC7\u7FE0\u7AF9\u6797\u6CC9\u53EF\u56DE\u590D 35% \u751F\u547D\u5E76\u91CD\u6574\u5B88\u519B\uFF0C\u654C\u52BF\u8F83\u7F13\u3002",
    healOnEnter: 0.35,
    waves: [
      {
        entries: [
          { type: "bandit", lane: 1, delay: 0.2 },
          { type: "wolf", lane: 2, delay: 0.5 },
          { type: "archer", lane: 3, delay: 0.9 }
        ]
      },
      {
        entries: [
          { type: "wolf", lane: 0, delay: 0.2 },
          { type: "wolf", lane: 4, delay: 0.5 },
          { type: "heavy", lane: 2, delay: 0.9 }
        ]
      }
    ],
    nextIds: [4]
  },
  3: {
    id: 3,
    name: "\u65E7\u70FD\u706B\u53F0",
    sceneTag: "\u7B2C\u4E09\u8282\u70B9 \xB7 \u7CBE\u82F1\u5F3A\u654C",
    kind: "elite",
    description: "\u91CD\u7532\u7CBE\u82F1\u7387\u961F\u9547\u5B88\u70FD\u706B\u53F0\uFF01\u9AD8\u98CE\u9669\u6311\u6218\uFF0C\u80DC\u5229\u540E\u57FA\u7840\u653B\u51FB\u4E0E\u519B\u9977\u6536\u76CA\u53EF\u89C2\u3002",
    waves: [
      {
        entries: [
          { type: "heavy", lane: 2, delay: 0.2, isElite: true },
          { type: "archer", lane: 0, delay: 0.6 },
          { type: "archer", lane: 4, delay: 0.9 }
        ]
      },
      {
        entries: [
          { type: "heavy", lane: 1, delay: 0.2 },
          { type: "heavy", lane: 3, delay: 0.5, isElite: true },
          { type: "wolf", lane: 2, delay: 1 },
          { type: "bandit", lane: 0, delay: 1.4 }
        ]
      }
    ],
    nextIds: [4]
  },
  4: {
    id: 4,
    name: "\u8D64\u5CA9\u8425\u5730",
    sceneTag: "\u6700\u7EC8\u51B3\u6218 \xB7 \u7AE0\u8282\u9996\u9886",
    kind: "boss",
    description: "\u8D64\u5CA9\u5C06\u519B\u4EB2\u81EA\u5750\u9547\u5BE8\u95E8\uFF01\u84C4\u529B\u671F\u95F4\u7528\u3010\u5343\u7FBD\u7A7F\u4E91\u3011\u7834\u76FE\u6216\u3010\u7384\u51B0\u5C01\u754C\u3011\u51BB\u7ED3\u6253\u65AD\uFF01",
    healOnEnter: 0.25,
    waves: [
      {
        entries: [
          { type: "bandit", lane: 1, delay: 0.2 },
          { type: "archer", lane: 3, delay: 0.5 },
          { type: "wolf", lane: 0, delay: 0.9 },
          { type: "heavy", lane: 2, delay: 1.3 }
        ]
      },
      {
        entries: [
          { type: "boss", lane: 2, delay: 0.2 },
          { type: "archer", lane: 0, delay: 1 },
          { type: "bandit", lane: 4, delay: 1.4 }
        ]
      }
    ],
    nextIds: []
  }
};

// src/systems/battlefield3d.ts
var LANE_X = [-2.35, -1.18, 0, 1.18, 2.35];
var HERO_POS = new THREE.Vector3(0, 0, 2.55);
var TROOP_FORMATIONS = {
  shield: [
    [{ x: 0, z: 0.98 }],
    [{ x: -0.62, z: 0.98 }, { x: 0.62, z: 0.98 }],
    [{ x: -0.95, z: 0.98 }, { x: 0, z: 0.94 }, { x: 0.95, z: 0.98 }]
  ],
  spearman: [
    [{ x: -1.32, z: 1.34 }],
    [{ x: -1.32, z: 1.34 }, { x: 1.32, z: 1.34 }],
    [{ x: -1.65, z: 1.34 }, { x: 0, z: 1.48 }, { x: 1.65, z: 1.34 }]
  ],
  crossbow: [
    [{ x: 1.92, z: 1.78 }],
    [{ x: -1.92, z: 1.78 }, { x: 1.92, z: 1.78 }],
    [{ x: -2.18, z: 1.82 }, { x: 0, z: 1.95 }, { x: 2.18, z: 1.82 }]
  ]
};
function getTroopAnchorPos(type) {
  const f = TROOP_FORMATIONS[type][0][0];
  return new THREE.Vector3(f.x, 0, f.z);
}
var Battlefield3D = class {
  canvas;
  overlay;
  renderer;
  scene;
  camera;
  composer;
  bloomPass;
  loader = new GLTFLoader();
  texLoader = new THREE.TextureLoader();
  modelTemplates = /* @__PURE__ */ new Map();
  heroGroup = new THREE.Group();
  heroModel = null;
  heroUltRing;
  heroBowPull = 0;
  heroHurtTimer = 0;
  focusRing;
  enemyVisuals = /* @__PURE__ */ new Map();
  enemyDomMap = /* @__PURE__ */ new Map();
  troopVisuals = /* @__PURE__ */ new Map();
  projectiles = [];
  bursts = [];
  ringWaves = [];
  arcs = [];
  petals;
  shakeTimer = 0;
  shakeIntensity = 0;
  baseCamPos = new THREE.Vector3(0, 2.85, 7.15);
  camLookAt = new THREE.Vector3(0, 0.55, 0.25);
  raycaster = new THREE.Raycaster();
  onSelectEnemy;
  time = 0;
  contextLost = false;
  constructor(canvas, overlay, onSelectEnemy) {
    this.canvas = canvas;
    this.overlay = overlay;
    this.onSelectEnemy = onSelectEnemy;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    } catch {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: false });
    }
    this.renderer = renderer;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color("#7db4d6");
    this.scene.fog = new THREE.Fog("#9ac5dc", 18, 38);
    this.camera = new THREE.PerspectiveCamera(54, 1.4, 0.2, 60);
    this.camera.position.copy(this.baseCamPos);
    this.camera.lookAt(this.camLookAt);
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloomPass = new UnrealBloomPass(new THREE.Vector2(512, 360), 0.24, 0.35, 0.85);
    this.composer.addPass(this.bloomPass);
    this.composer.addPass(new OutputPass());
    this.setupLights();
    this.buildEnvironment();
    this.heroGroup.position.copy(HERO_POS);
    this.heroGroup.rotation.y = Math.PI;
    this.scene.add(this.heroGroup);
    const ultGeo = new THREE.RingGeometry(0.72, 0.96, 24);
    ultGeo.rotateX(-Math.PI / 2);
    const ultMat = new THREE.MeshBasicMaterial({
      color: "#d87eff",
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0
    });
    this.heroUltRing = new THREE.Mesh(ultGeo, ultMat);
    this.heroUltRing.position.set(0, 0.05, 0);
    this.heroGroup.add(this.heroUltRing);
    const focusGeo = new THREE.RingGeometry(0.55, 0.72, 20);
    focusGeo.rotateX(-Math.PI / 2);
    this.focusRing = new THREE.Mesh(
      focusGeo,
      new THREE.MeshBasicMaterial({ color: "#ffd94a", side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
    );
    this.focusRing.visible = false;
    this.scene.add(this.focusRing);
    this.petals = this.createPetals();
    this.scene.add(this.petals);
    this.bindEvents();
    this.resize();
    void this.preloadAssets();
  }
  setupLights() {
    const hemi = new THREE.HemisphereLight("#fff3de", "#4a5c44", 1.75);
    this.scene.add(hemi);
    const dir = new THREE.DirectionalLight("#fff2d4", 2.75);
    dir.position.set(5.5, 11.5, 7);
    dir.castShadow = true;
    dir.shadow.mapSize.set(1024, 1024);
    dir.shadow.camera.near = 1;
    dir.shadow.camera.far = 30;
    const d = 9;
    dir.shadow.camera.left = -d;
    dir.shadow.camera.right = d;
    dir.shadow.camera.top = d;
    dir.shadow.camera.bottom = -d;
    dir.shadow.bias = -1e-3;
    this.scene.add(dir);
  }
  loadTex(url, isSRGB, repeatX, repeatY) {
    const tex = this.texLoader.load(url);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    if (isSRGB) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }
  buildEnvironment() {
    const grassColor = this.loadTex("assets/textures/mountain_grass.png", true, 6, 6);
    const grassNorm = this.loadTex("assets/textures/mountain_grass_normal.png", false, 6, 6);
    const grassRough = this.loadTex("assets/textures/mountain_grass_roughness.png", false, 6, 6);
    const grassMat = new THREE.MeshStandardMaterial({
      map: grassColor,
      normalMap: grassNorm,
      roughnessMap: grassRough,
      roughness: 0.9,
      metalness: 0
    });
    const terrain = new THREE.Mesh(new THREE.PlaneGeometry(34, 34), grassMat);
    terrain.rotation.x = -Math.PI / 2;
    terrain.position.set(0, -0.02, -3);
    terrain.receiveShadow = true;
    this.scene.add(terrain);
    const stoneColor = this.loadTex("assets/textures/stone_path.png", true, 2, 6);
    const stoneNorm = this.loadTex("assets/textures/stone_path_normal.png", false, 2, 6);
    const stoneRough = this.loadTex("assets/textures/stone_path_roughness.png", false, 2, 6);
    const stoneMat = new THREE.MeshStandardMaterial({
      map: stoneColor,
      normalMap: stoneNorm,
      roughnessMap: stoneRough,
      roughness: 0.85,
      metalness: 0.05
    });
    const road = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.08, 22), stoneMat);
    road.position.set(0, 0, 1.2);
    road.receiveShadow = true;
    this.scene.add(road);
    const woodMat = new THREE.MeshStandardMaterial({ color: "#6b4128", roughness: 0.8 });
    const stoneCurbMat = new THREE.MeshStandardMaterial({ color: "#8a8275", roughness: 0.85 });
    for (const side of [-3.52, 3.52]) {
      const curb = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 22), stoneCurbMat);
      curb.position.set(side, 0.12, 1.2);
      curb.castShadow = true;
      curb.receiveShadow = true;
      this.scene.add(curb);
      for (let z = -7.5; z <= 7.5; z += 2.2) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.65, 6), woodMat);
        post.position.set(side * 1.12, 0.32, z);
        post.castShadow = true;
        this.scene.add(post);
      }
    }
    const lineGeo = new THREE.PlaneGeometry(6.4, 0.12);
    lineGeo.rotateX(-Math.PI / 2);
    const lineMat = new THREE.MeshBasicMaterial({ color: "#f2b84b", transparent: true, opacity: 0.58 });
    const defenseLine = new THREE.Mesh(lineGeo, lineMat);
    defenseLine.position.set(0, 0.055, 0.72);
    this.scene.add(defenseLine);
    const mtnMat = new THREE.MeshStandardMaterial({ color: "#4d6f82", roughness: 0.95, flatShading: true });
    const peaks = [
      [-10, 4.5, -18, 7],
      [-3.5, 5.2, -20, 8],
      [4.5, 4.8, -19, 7.5],
      [11, 4.2, -17, 6.8]
    ];
    for (const [x, h, z, r] of peaks) {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h * 2, 6), mtnMat);
      cone.position.set(x, h * 0.6, z);
      this.scene.add(cone);
    }
  }
  createPetals() {
    const count = 48;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 14;
      pos[i * 3 + 1] = 0.5 + Math.random() * 5;
      pos[i * 3 + 2] = -8 + Math.random() * 12;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({ color: "#ffacc3", size: 0.16, transparent: true, opacity: 0.85 });
    return new THREE.Points(geo, mat);
  }
  async preloadAssets() {
    const entries = [
      ["hero", "assets/models/hero_shixian.glb"],
      ["spearman", TROOP_ARCHETYPES.spearman.modelPath],
      ["crossbow", TROOP_ARCHETYPES.crossbow.modelPath],
      ["shield", TROOP_ARCHETYPES.shield.modelPath],
      ["bandit", ENEMY_ARCHETYPES.bandit.modelPath],
      ["archer", ENEMY_ARCHETYPES.archer.modelPath],
      ["wolf", ENEMY_ARCHETYPES.wolf.modelPath],
      ["heavy", ENEMY_ARCHETYPES.heavy.modelPath],
      ["boss", ENEMY_ARCHETYPES.boss.modelPath],
      ["outpost", "assets/models/outpost_gate.glb"],
      ["gate", "assets/models/env_gate.glb"],
      ["sakura", "assets/models/env_sakura.glb"],
      ["bamboo", "assets/models/env_bamboo.glb"]
    ];
    await Promise.all(
      entries.map(async ([key, url]) => {
        try {
          const gltf = await this.loader.loadAsync(url);
          const root = gltf.scene;
          const box = new THREE.Box3().setFromObject(root);
          root.position.y -= box.min.y;
          root.traverse((obj) => {
            if (obj.isMesh) {
              obj.castShadow = true;
              obj.receiveShadow = true;
            }
          });
          this.modelTemplates.set(key, root);
        } catch (err) {
          console.warn("Failed to load model", url, err);
        }
      })
    );
    const heroTpl = this.modelTemplates.get("hero");
    if (heroTpl) {
      this.heroModel = heroTpl.clone(true);
      this.heroModel.scale.setScalar(1.06);
      this.heroGroup.add(this.heroModel);
    }
    const outpostTpl = this.modelTemplates.get("outpost");
    if (outpostTpl) {
      const outpost = outpostTpl.clone(true);
      outpost.position.set(0, 0, 1.55);
      this.scene.add(outpost);
    }
    const gateTpl = this.modelTemplates.get("gate");
    if (gateTpl) {
      const gate = gateTpl.clone(true);
      gate.position.set(0, 0, -9.2);
      gate.scale.setScalar(0.95);
      this.scene.add(gate);
    }
    const sakuraTpl = this.modelTemplates.get("sakura");
    if (sakuraTpl) {
      for (const [x, z, s, ry] of [
        [-4.9, -5.6, 1.05, 0.4],
        [5, -4.8, 1.1, -0.8],
        [-5.3, -1.6, 0.95, 1.2],
        [5.3, -1.4, 0.95, 2.1]
      ]) {
        const t = sakuraTpl.clone(true);
        t.position.set(x, 0, z);
        t.scale.setScalar(s);
        t.rotation.y = ry;
        this.scene.add(t);
      }
    }
    const bambooTpl = this.modelTemplates.get("bamboo");
    if (bambooTpl) {
      for (const [x, z, s, ry] of [
        [-4.3, -3.2, 1, 0.3],
        [4.3, -2.9, 1, 1.5],
        [-4.4, -7.2, 1.1, 0.9],
        [4.4, -7, 1.1, 2.4]
      ]) {
        const b = bambooTpl.clone(true);
        b.position.set(x, 0, z);
        b.scale.setScalar(s);
        b.rotation.y = ry;
        this.scene.add(b);
      }
    }
  }
  bindEvents() {
    this.canvas.addEventListener("pointerdown", (ev) => {
      const rect = this.canvas.getBoundingClientRect();
      const ndc = new THREE.Vector2(
        (ev.clientX - rect.left) / rect.width * 2 - 1,
        -((ev.clientY - rect.top) / rect.height) * 2 + 1
      );
      this.raycaster.setFromCamera(ndc, this.camera);
      const hitTargets = [];
      for (const vis of this.enemyVisuals.values()) {
        hitTargets.push(vis.hitSphere);
      }
      const hits = this.raycaster.intersectObjects(hitTargets, false);
      if (hits.length > 0) {
        const eid = hits[0].object.userData.enemyId;
        if (eid !== void 0) {
          this.onSelectEnemy(eid);
        }
      }
    });
    this.canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      this.contextLost = true;
    });
    this.canvas.addEventListener("webglcontextrestored", () => {
      this.contextLost = false;
    });
  }
  resize() {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const w = Math.max(240, parent.clientWidth);
    const h = Math.max(180, parent.clientHeight);
    const aspect = w / h;
    this.camera.aspect = aspect;
    if (aspect < 1) {
      const t = Math.max(0, Math.min(1, (1 - aspect) / 0.55));
      this.camera.fov = 58 + t * 10;
      this.baseCamPos.set(0, 3.15 + t * 0.55, 7.8 + t * 1.65);
      this.camLookAt.set(0, 0.45, 0.2);
    } else {
      this.camera.fov = 58;
      this.baseCamPos.set(0, 2.95, 7.45);
      this.camLookAt.set(0, 0.45, 0.25);
    }
    const offsetFrac = aspect < 1 ? 0.185 : 0.2;
    this.camera.setViewOffset(w, h, 0, Math.round(h * offsetFrac), w, h);
    this.camera.position.copy(this.baseCamPos);
    this.camera.lookAt(this.camLookAt);
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
    this.composer.setSize(w, h);
    this.bloomPass.setSize(Math.max(128, Math.floor(w * 0.5)), Math.max(128, Math.floor(h * 0.5)));
  }
  getHeroScreenPos() {
    const p = this.projectToOverlay(new THREE.Vector3(HERO_POS.x, 1.05, HERO_POS.z));
    return { x: p.x, y: p.y };
  }
  triggerHeroChargePulse(color) {
    const hex = ELEMENTS[color].glowHex;
    const ringGeo = new THREE.RingGeometry(0.28, 0.44, 20);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: hex,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.92
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.set(HERO_POS.x, 0.12, HERO_POS.z);
    this.scene.add(ring);
    this.ringWaves.push({ mesh: ring, life: 0.34, maxLife: 0.34, maxScale: 2.3 });
  }
  triggerHeroShoot(targetPos, color, piercing = false, onArrive) {
    this.heroBowPull = 1;
    const dx = targetPos.x - HERO_POS.x;
    const dz = targetPos.z - HERO_POS.z;
    this.heroGroup.rotation.y = Math.atan2(dx, dz);
    const arrowGrp = new THREE.Group();
    const elemHex = color === "gold" ? "#ffe082" : ELEMENTS[color].glowHex;
    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.035, 0.72, 6),
      new THREE.MeshBasicMaterial({ color: elemHex })
    );
    shaft.rotation.x = Math.PI / 2;
    arrowGrp.add(shaft);
    const head = new THREE.Mesh(
      new THREE.ConeGeometry(0.09, 0.24, 5),
      new THREE.MeshBasicMaterial({ color: "#ffffff" })
    );
    head.rotation.x = Math.PI / 2;
    head.position.z = 0.4;
    arrowGrp.add(head);
    const start = new THREE.Vector3(HERO_POS.x, 1.05, HERO_POS.z - 0.3);
    const end = targetPos.clone();
    end.y = 0.9;
    arrowGrp.position.copy(start);
    arrowGrp.lookAt(end);
    this.scene.add(arrowGrp);
    this.projectiles.push({
      mesh: arrowGrp,
      color,
      start,
      end,
      progress: 0,
      speed: piercing ? 4.6 : 5.6,
      piercing,
      onArrive
    });
  }
  triggerTroopBolt(startPos, targetPos, onArrive) {
    const boltGrp = new THREE.Group();
    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.024, 0.024, 0.48, 5),
      new THREE.MeshBasicMaterial({ color: "#ffd56e" })
    );
    shaft.rotation.x = Math.PI / 2;
    boltGrp.add(shaft);
    const start = new THREE.Vector3(startPos.x, 0.95, startPos.z - 0.25);
    const end = targetPos.clone();
    end.y = 0.85;
    boltGrp.position.copy(start);
    boltGrp.lookAt(end);
    this.scene.add(boltGrp);
    this.projectiles.push({
      mesh: boltGrp,
      color: "gold",
      start,
      end,
      progress: 0,
      speed: 6.2,
      piercing: false,
      onArrive
    });
  }
  triggerSkillVFX(skillId, targetPos) {
    const hex = ELEMENTS[skillId].glowHex;
    const ringGeo = new THREE.RingGeometry(0.35, 0.58, 24);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({ color: hex, side: THREE.DoubleSide, transparent: true, opacity: 0.95 });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.set(targetPos.x, 0.12, targetPos.z);
    this.scene.add(ring);
    this.ringWaves.push({ mesh: ring, life: 0.48, maxLife: 0.48, maxScale: skillId === "frost" ? 4.6 : 3.8 });
    if (skillId === "frost" || skillId === "fire" || skillId === "spirit") {
      const colGeo = new THREE.CylinderGeometry(0.35, 0.75, 2.8, 8, 1, true);
      const colMat = new THREE.MeshBasicMaterial({ color: hex, side: THREE.DoubleSide, transparent: true, opacity: 0.65 });
      const col = new THREE.Mesh(colGeo, colMat);
      col.position.set(targetPos.x, 1.4, targetPos.z);
      this.scene.add(col);
      this.bursts.push({ mesh: col, life: 0.4, maxLife: 0.4, scaleRate: 1.8 });
    }
  }
  triggerTroopUpgradeVFX(type) {
    const pos = getTroopAnchorPos(type);
    const ringGeo = new THREE.RingGeometry(0.4, 0.65, 20);
    ringGeo.rotateX(-Math.PI / 2);
    const ring = new THREE.Mesh(
      ringGeo,
      new THREE.MeshBasicMaterial({ color: "#ffd95e", side: THREE.DoubleSide, transparent: true, opacity: 0.95 })
    );
    ring.position.set(pos.x, 0.1, pos.z);
    this.scene.add(ring);
    this.ringWaves.push({ mesh: ring, life: 0.55, maxLife: 0.55, maxScale: 3 });
  }
  triggerHitBurst(pos, color, scale = 1) {
    const hex = color === "gold" ? "#ffe082" : ELEMENTS[color].glowHex;
    const geo = new THREE.IcosahedronGeometry(0.32 * scale, 0);
    const mat = new THREE.MeshBasicMaterial({
      color: hex,
      transparent: true,
      opacity: 0.9
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(pos.x, 0.85, pos.z);
    this.scene.add(mesh);
    this.bursts.push({ mesh, life: 0.24, maxLife: 0.24, scaleRate: 3.6 * scale });
  }
  triggerLightningChain(points) {
    if (points.length < 2) return;
    const verts = [];
    for (let i = 0; i < points.length - 1; i++) {
      const a = points[i].clone().setY(0.95);
      const b = points[i + 1].clone().setY(0.95);
      const mid = a.clone().lerp(b, 0.5);
      mid.x += (Math.random() - 0.5) * 0.45;
      mid.y += 0.45 + Math.random() * 0.4;
      verts.push(a, mid, b);
    }
    const geo = new THREE.BufferGeometry().setFromPoints(verts);
    const mat = new THREE.LineBasicMaterial({ color: "#ffe966", transparent: true, opacity: 1 });
    const line = new THREE.Line(geo, mat);
    this.scene.add(line);
    this.arcs.push({ line, life: 0.28, maxLife: 0.28 });
  }
  triggerShake(intensity = 0.16, duration = 0.22) {
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
    this.shakeTimer = Math.max(this.shakeTimer, duration);
  }
  triggerHeroHurt() {
    this.heroHurtTimer = 0.3;
    this.triggerShake(0.24, 0.28);
  }
  floatSeq = 0;
  spawnFloatingText(worldPos, text, color, scale = 1) {
    const el = document.createElement("div");
    el.className = "float-dmg";
    el.textContent = text;
    el.style.color = color;
    el.style.fontSize = `${Math.round(14 * scale)}px`;
    this.overlay.appendChild(el);
    const slot = this.floatSeq++ % 4;
    const xOffsets = [-0.55, 0.55, -0.35, 0.35];
    const yOffsets = [0.55, 0.78, 0.42, 0.92];
    const fd = {
      id: Math.random(),
      worldX: worldPos.x + xOffsets[slot],
      worldY: yOffsets[slot],
      worldZ: worldPos.z,
      text,
      color,
      scale,
      life: 0.75,
      maxLife: 0.75
    };
    const start = performance.now();
    const tickFloat = () => {
      const elapsed = (performance.now() - start) / 1e3;
      if (elapsed >= fd.maxLife || !el.isConnected) {
        el.remove();
        return;
      }
      const p = new THREE.Vector3(fd.worldX, fd.worldY + elapsed * 0.45, fd.worldZ);
      const proj = this.projectToOverlay(p);
      el.style.left = `${proj.x}px`;
      el.style.top = `${proj.y}px`;
      el.style.opacity = `${Math.max(0, 1 - Math.pow(elapsed / fd.maxLife, 1.8))}`;
      requestAnimationFrame(tickFloat);
    };
    requestAnimationFrame(tickFloat);
  }
  projectToOverlay(worldPos) {
    const v = worldPos.clone().project(this.camera);
    const w = this.overlay.clientWidth;
    const h = this.overlay.clientHeight;
    return {
      x: (v.x * 0.5 + 0.5) * w,
      y: (-v.y * 0.5 + 0.5) * h,
      visible: v.z < 1
    };
  }
  ensureTroopVisual(troop) {
    let grp = this.troopVisuals.get(troop.type);
    const tpl = this.modelTemplates.get(troop.type);
    const desiredCount = troop.squadSize;
    if (!grp) {
      const tagEl = document.createElement("div");
      tagEl.className = "troop-tag";
      tagEl.innerHTML = `
        <div class="troop-name-row"></div>
        <div class="troop-hp-track"><div class="troop-hp-fill"></div></div>
      `;
      this.overlay.appendChild(tagEl);
      grp = {
        type: troop.type,
        units: [],
        auraRings: [],
        tagEl,
        builtCount: 0
      };
      this.troopVisuals.set(troop.type, grp);
    }
    if (grp.builtCount !== desiredCount && tpl) {
      for (const u of grp.units) this.scene.remove(u);
      grp.units = [];
      grp.auraRings = [];
      const arch = TROOP_ARCHETYPES[troop.type];
      const formation = TROOP_FORMATIONS[troop.type][Math.min(2, Math.max(0, desiredCount - 1))];
      for (const slot of formation) {
        const uRoot = new THREE.Group();
        uRoot.position.set(slot.x, 0, slot.z);
        uRoot.rotation.y = Math.PI;
        const model = tpl.clone(true);
        model.scale.setScalar(arch.scale);
        uRoot.add(model);
        const ringGeo = new THREE.RingGeometry(0.36, 0.48, 16);
        ringGeo.rotateX(-Math.PI / 2);
        const aura = new THREE.Mesh(
          ringGeo,
          new THREE.MeshBasicMaterial({ color: "#ffd566", side: THREE.DoubleSide, transparent: true, opacity: 0.3 })
        );
        aura.position.y = 0.04;
        uRoot.add(aura);
        this.scene.add(uRoot);
        grp.units.push(uRoot);
        grp.auraRings.push(aura);
      }
      grp.builtCount = desiredCount;
    }
    return grp;
  }
  syncTroops(troops, dt) {
    for (const t of troops) {
      const grp = this.ensureTroopVisual(t);
      const isDown = t.hp <= 0;
      const formation = TROOP_FORMATIONS[t.type][Math.min(2, Math.max(0, grp.units.length - 1))];
      grp.units.forEach((u, idx) => {
        const slot = formation[idx] ?? formation[0];
        if (isDown) {
          u.position.set(slot.x, 0.04, slot.z + 0.15);
          u.rotation.x = 0.7;
          u.scale.setScalar(0.75);
        } else {
          const lunge = t.attackAnim > 0 ? Math.sin(t.attackAnim * Math.PI) * 0.32 : 0;
          const idleBob = Math.sin(this.time * 3.4 + idx * 1.3) * 0.02;
          u.position.set(slot.x, idleBob, slot.z - lunge);
          u.rotation.x = t.hitFlash > 0 ? -0.18 : 0;
          u.scale.setScalar(1 + Math.min(0.14, (t.level - 1) * 0.02));
        }
        const aura = grp.auraRings[idx];
        if (aura) {
          const mat = aura.material;
          if (isDown) {
            mat.opacity = 0;
          } else {
            mat.color.set(t.level >= 5 ? "#ffdf6b" : t.level >= 3 ? "#7af5b8" : "#73c6ff");
            mat.opacity = Math.min(0.78, 0.22 + (t.level - 1) * 0.09);
          }
        }
      });
      const anchor = formation[0];
      const proj = this.projectToOverlay(new THREE.Vector3(anchor.x, 1.55, anchor.z));
      grp.tagEl.style.display = proj.visible ? "flex" : "none";
      grp.tagEl.style.left = `${proj.x}px`;
      grp.tagEl.style.top = `${proj.y}px`;
      const nameRow = grp.tagEl.querySelector(".troop-name-row");
      const hpFill = grp.tagEl.querySelector(".troop-hp-fill");
      if (isDown) {
        nameRow.textContent = `${t.name} \u4F11\u6574${Math.ceil(t.respawnTimer)}s`;
        nameRow.style.color = "#ffb09e";
        hpFill.style.width = "0%";
      } else {
        nameRow.textContent = `${t.name} Lv.${t.level}${t.squadSize > 1 ? ` \xD7${t.squadSize}` : ""}`;
        nameRow.style.color = t.level >= 3 ? "#ffe885" : "#aef7d1";
        hpFill.style.width = `${Math.max(0, t.hp / t.maxHp * 100)}%`;
      }
    }
    void dt;
  }
  createEnemyVisual(enemy) {
    const root = new THREE.Group();
    const tpl = this.modelTemplates.get(enemy.type);
    const arch = ENEMY_ARCHETYPES[enemy.type];
    const model = tpl ? tpl.clone(true) : new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.1, 0.6), new THREE.MeshStandardMaterial({ color: "#c44" }));
    const s = arch.scale * (enemy.isElite ? 1.18 : 1);
    model.scale.setScalar(s);
    root.add(model);
    const iceShell = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.62 * s, 0),
      new THREE.MeshStandardMaterial({ color: "#78e3ff", transparent: true, opacity: 0.52, roughness: 0.2 })
    );
    iceShell.position.y = 0.7 * s;
    iceShell.visible = false;
    root.add(iceShell);
    const shieldDome = new THREE.Mesh(
      new THREE.SphereGeometry(0.75 * s, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.65),
      new THREE.MeshBasicMaterial({ color: "#64c2ff", transparent: true, opacity: 0.35, wireframe: true })
    );
    shieldDome.position.y = 0.25;
    shieldDome.visible = false;
    root.add(shieldDome);
    const burnGeo = new THREE.RingGeometry(0.38 * s, 0.52 * s, 12);
    burnGeo.rotateX(-Math.PI / 2);
    const burnRing = new THREE.Mesh(
      burnGeo,
      new THREE.MeshBasicMaterial({ color: "#ff6a2b", side: THREE.DoubleSide, transparent: true, opacity: 0.75 })
    );
    burnRing.position.y = 0.06;
    burnRing.visible = false;
    root.add(burnRing);
    const hitSphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.85 * s, 8, 8),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitSphere.position.y = 0.75 * s;
    hitSphere.userData.enemyId = enemy.id;
    root.add(hitSphere);
    this.scene.add(root);
    return { root, model, iceShell, shieldDome, burnRing, hitSphere, walkPhase: Math.random() * 6 };
  }
  syncEnemies(enemies, troops, focusEnemyId, ultActiveTimer, dt) {
    this.time += dt;
    const aliveIds = /* @__PURE__ */ new Set();
    if (this.heroBowPull > 0) this.heroBowPull = Math.max(0, this.heroBowPull - dt * 5);
    if (this.heroHurtTimer > 0) this.heroHurtTimer = Math.max(0, this.heroHurtTimer - dt);
    if (this.heroModel) {
      const breath = Math.sin(this.time * 3.2) * 0.025;
      this.heroModel.position.y = breath;
      this.heroModel.rotation.x = -this.heroBowPull * 0.14 + (this.heroHurtTimer > 0 ? 0.22 : 0);
    }
    const ultMat = this.heroUltRing.material;
    if (ultActiveTimer > 0) {
      ultMat.opacity = 0.55 + 0.3 * Math.sin(this.time * 8);
      this.heroUltRing.rotation.y += dt * 3;
    } else {
      ultMat.opacity = 0;
    }
    this.syncTroops(troops, dt);
    const pArr = this.petals.geometry.attributes.position;
    for (let i = 0; i < pArr.count; i++) {
      let x = pArr.getX(i) + Math.sin(this.time + i) * dt * 0.35;
      let y = pArr.getY(i) - dt * 0.45;
      let z = pArr.getZ(i) + dt * 0.2;
      if (y < 0.05) {
        y = 5;
        x = (Math.random() - 0.5) * 14;
        z = -8 + Math.random() * 12;
      }
      pArr.setXYZ(i, x, y, z);
    }
    pArr.needsUpdate = true;
    let focusPos = null;
    for (const e of enemies) {
      aliveIds.add(e.id);
      let vis = this.enemyVisuals.get(e.id);
      if (!vis) {
        vis = this.createEnemyVisual(e);
        this.enemyVisuals.set(e.id, vis);
      }
      vis.root.position.set(e.x, 0, e.z);
      if (e.freezeTimer <= 0) {
        vis.walkPhase += dt * (e.type === "wolf" ? 9 : 6);
        vis.model.position.y = Math.abs(Math.sin(vis.walkPhase)) * 0.09;
        vis.model.rotation.z = Math.sin(vis.walkPhase) * 0.05;
      }
      const lunge = e.breachAnim > 0 ? Math.sin(e.breachAnim * Math.PI) * 0.45 : 0;
      vis.model.position.z = lunge;
      vis.iceShell.visible = e.freezeTimer > 0;
      vis.shieldDome.visible = e.shield > 0 || e.bossCharging > 0;
      vis.burnRing.visible = e.burnStacks > 0;
      if (e.burnStacks > 0) vis.burnRing.rotation.z += dt * 4;
      if (e.id === focusEnemyId) {
        focusPos = vis.root.position;
      }
      let tag = this.enemyDomMap.get(e.id);
      if (!tag) {
        tag = document.createElement("div");
        tag.className = "enemy-tag";
        tag.innerHTML = `
          <div class="enemy-name-row"></div>
          <div class="enemy-hp-track">
            <div class="enemy-hp-fill"></div>
            <div class="enemy-shield-fill"></div>
          </div>
          <div class="enemy-telegraph"><div class="enemy-telegraph-fill"></div></div>
          <div class="enemy-statuses"></div>
        `;
        this.overlay.appendChild(tag);
        this.enemyDomMap.set(e.id, tag);
      }
      const headWorld = new THREE.Vector3(e.x, e.isBoss ? 2.45 : e.isElite ? 1.85 : 1.55, e.z);
      const proj = this.projectToOverlay(headWorld);
      tag.style.display = proj.visible ? "flex" : "none";
      tag.style.left = `${proj.x}px`;
      tag.style.top = `${proj.y}px`;
      const nameRow = tag.querySelector(".enemy-name-row");
      const focusBadge = e.id === focusEnemyId ? "\u{1F3AF}" : "";
      const prefix = e.isBoss ? "\u{1F451}" : e.isElite ? "\u2605" : "";
      nameRow.textContent = `${focusBadge}${prefix}${e.name}`;
      nameRow.style.color = e.id === focusEnemyId ? "#ffe566" : e.isBoss ? "#ff9d7a" : "#fff8ea";
      const hpFill = tag.querySelector(".enemy-hp-fill");
      hpFill.style.width = `${Math.max(0, e.hp / e.maxHp * 100)}%`;
      const shieldFill = tag.querySelector(".enemy-shield-fill");
      if (e.shield > 0 && e.maxShield > 0) {
        shieldFill.style.display = "block";
        shieldFill.style.width = `${Math.min(100, e.shield / e.maxShield * 100)}%`;
      } else {
        shieldFill.style.display = "none";
      }
      const teleRow = tag.querySelector(".enemy-telegraph");
      const teleFill = tag.querySelector(".enemy-telegraph-fill");
      const ratio = e.isBoss && e.bossCharging > 0 ? 1 - e.bossCharging / e.bossMaxCharge : e.maxTelegraph > 0 ? 1 - e.attackTelegraph / e.maxTelegraph : 0;
      teleRow.style.display = ratio > 0.02 ? "block" : "none";
      teleFill.style.width = `${Math.min(100, Math.max(0, ratio * 100))}%`;
      teleFill.style.background = e.isBoss && e.bossCharging > 0 ? "#ff3d2e" : "#f3b23a";
      const statusRow = tag.querySelector(".enemy-statuses");
      const chips = [];
      if (e.burnStacks > 0) chips.push(`<span class="status-chip" style="background:#d9481e;">\u707C\u70E7\xD7${e.burnStacks}</span>`);
      if (e.freezeTimer > 0) chips.push(`<span class="status-chip" style="background:#1c8ad9;">\u51BB\u7ED3</span>`);
      if (e.shockTimer > 0) chips.push(`<span class="status-chip" style="background:#b8860b;">\u611F\u7535</span>`);
      if (e.armorBreakTimer > 0) chips.push(`<span class="status-chip" style="background:#7a44a8;">\u7834\u7532</span>`);
      statusRow.innerHTML = chips.join("");
    }
    for (const [id, vis] of this.enemyVisuals.entries()) {
      if (!aliveIds.has(id)) {
        this.scene.remove(vis.root);
        this.enemyVisuals.delete(id);
      }
    }
    for (const [id, dom] of this.enemyDomMap.entries()) {
      if (!aliveIds.has(id)) {
        dom.remove();
        this.enemyDomMap.delete(id);
      }
    }
    if (focusPos) {
      this.focusRing.visible = true;
      this.focusRing.position.set(focusPos.x, 0.06, focusPos.z);
      this.focusRing.rotation.z += dt * 2.4;
      const s = 1 + 0.08 * Math.sin(this.time * 6);
      this.focusRing.scale.set(s, s, 1);
    } else {
      this.focusRing.visible = false;
    }
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.progress += dt * p.speed;
      if (p.progress >= 1) {
        this.scene.remove(p.mesh);
        this.triggerHitBurst(p.end, p.color, p.piercing ? 1.2 : 0.85);
        if (p.onArrive) p.onArrive();
        this.projectiles.splice(i, 1);
      } else {
        p.mesh.position.lerpVectors(p.start, p.end, p.progress);
      }
    }
    for (let i = this.bursts.length - 1; i >= 0; i--) {
      const b = this.bursts[i];
      b.life -= dt;
      if (b.life <= 0) {
        this.scene.remove(b.mesh);
        this.bursts.splice(i, 1);
      } else {
        const t = 1 - b.life / b.maxLife;
        b.mesh.scale.setScalar(1 + t * b.scaleRate);
        const m = b.mesh.material;
        m.opacity = 1 - t;
      }
    }
    for (let i = this.ringWaves.length - 1; i >= 0; i--) {
      const rw = this.ringWaves[i];
      rw.life -= dt;
      if (rw.life <= 0) {
        this.scene.remove(rw.mesh);
        rw.mesh.geometry.dispose();
        this.ringWaves.splice(i, 1);
      } else {
        const t = 1 - rw.life / rw.maxLife;
        rw.mesh.scale.setScalar(1 + t * rw.maxScale);
        rw.mesh.material.opacity = (1 - t) * 0.9;
      }
    }
    for (let i = this.arcs.length - 1; i >= 0; i--) {
      const a = this.arcs[i];
      a.life -= dt;
      if (a.life <= 0) {
        this.scene.remove(a.line);
        a.line.geometry.dispose();
        this.arcs.splice(i, 1);
      } else {
        a.line.material.opacity = a.life / a.maxLife;
      }
    }
    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
      const sx = (Math.random() - 0.5) * this.shakeIntensity;
      const sy = (Math.random() - 0.5) * this.shakeIntensity;
      this.camera.position.set(this.baseCamPos.x + sx, this.baseCamPos.y + sy, this.baseCamPos.z);
    } else {
      this.shakeIntensity = 0;
      this.camera.position.copy(this.baseCamPos);
    }
    this.camera.lookAt(this.camLookAt);
  }
  render() {
    if (this.contextLost) return;
    this.composer.render();
  }
};

// src/systems/combat.ts
import * as THREE2 from "three";
var CombatSystem = class {
  bf;
  audio;
  cb;
  heroHp = 320;
  heroMaxHp = 320;
  baseAtk = 22;
  gold = 25;
  totalGoldEarned = 25;
  ultEnergy = 0;
  ultActiveTimer = 0;
  score = 0;
  maxCombo = 1;
  currentCombo = 1;
  nodeId = 0;
  nodesCleared = 0;
  totalNodes = 5;
  waveIndex = 0;
  modifiers = createDefaultModifiers();
  activeUpgrades = [];
  enemies = [];
  focusEnemyId = null;
  skills;
  troops;
  heroAutoTimer = 0.8;
  pendingSpawns = [];
  nextEnemyId = 1;
  waveClearDelay = 0;
  nodeTransitioning = false;
  bannerTimer = 0;
  constructor(bf, audio, cb) {
    this.bf = bf;
    this.audio = audio;
    this.cb = cb;
    this.skills = this.createInitialSkills();
    this.troops = this.createInitialTroops();
  }
  createInitialSkills() {
    const out = {};
    for (const c of GEM_COLORS) {
      out[c] = {
        id: c,
        name: ELEMENTS[c].skillName,
        energy: 0,
        maxEnergy: 100,
        ready: false,
        casts: 0,
        flashTimer: 0
      };
    }
    return out;
  }
  createInitialTroops() {
    const out = {};
    for (const t of TROOP_TYPES) {
      const arch = TROOP_ARCHETYPES[t];
      out[t] = {
        type: t,
        name: arch.name,
        roleLabel: arch.roleLabel,
        level: 1,
        maxLevel: arch.maxLevel,
        hp: arch.baseHp,
        maxHp: arch.baseHp,
        atk: arch.baseAtk,
        attackCooldown: 0.4 + Math.random() * 0.4,
        maxAttackCooldown: arch.baseCooldown,
        squadSize: 1,
        respawnTimer: 0,
        attackAnim: 0,
        hitFlash: 0
      };
    }
    return out;
  }
  getTroopList() {
    return TROOP_TYPES.map((t) => this.troops[t]);
  }
  showBanner(text, duration = 2) {
    this.cb.onBanner(text);
    this.bannerTimer = text ? duration : 0;
  }
  startNewRun() {
    this.heroMaxHp = 320;
    this.heroHp = 320;
    this.baseAtk = 22;
    this.gold = 25;
    this.totalGoldEarned = 25;
    this.ultEnergy = 0;
    this.ultActiveTimer = 0;
    this.score = 0;
    this.maxCombo = 1;
    this.currentCombo = 1;
    this.nodeId = 0;
    this.nodesCleared = 0;
    this.modifiers = createDefaultModifiers();
    this.activeUpgrades = [];
    this.enemies = [];
    this.pendingSpawns = [];
    this.focusEnemyId = null;
    this.nodeTransitioning = false;
    this.heroAutoTimer = 0.8;
    this.skills = this.createInitialSkills();
    this.troops = this.createInitialTroops();
    this.enterNode(0);
  }
  getCurrentNode() {
    return CHAPTER_NODES[this.nodeId] ?? CHAPTER_NODES[0];
  }
  enterNode(nodeId) {
    this.nodeId = nodeId;
    this.waveIndex = 0;
    this.enemies = [];
    this.pendingSpawns = [];
    this.focusEnemyId = null;
    this.nodeTransitioning = false;
    const node = this.getCurrentNode();
    if (node.healOnEnter) {
      const healAmt = Math.round(this.heroMaxHp * node.healOnEnter);
      this.healHero(healAmt);
      this.healAllTroops(0.6);
    } else {
      this.healAllTroops(0.35);
    }
    this.showBanner(
      node.kind === "boss" ? "\u9996\u9886\u964D\u4E34\uFF1A\u8D64\u5CA9\u5C06\u519B\uFF01\u5FEB\u5145\u80FD\u6280\u80FD\u7834\u76FE\uFF01" : `${node.name} \xB7 ${node.sceneTag}`,
      1.9
    );
    this.startWave(0);
    this.cb.onHudUpdate();
  }
  startWave(index) {
    const node = this.getCurrentNode();
    this.waveIndex = index;
    const wave = node.waves[index];
    if (!wave) return;
    this.pendingSpawns = wave.entries.map((entry) => ({ entry, timer: entry.delay }));
    this.cb.onHudUpdate();
  }
  spawnEnemy(entry) {
    const arch = ENEMY_ARCHETYPES[entry.type];
    const scaleMult = 1 + this.nodesCleared * 0.16 + (entry.isElite ? 0.55 : 0);
    const maxHp = Math.round(arch.maxHp * scaleMult);
    const maxShield = Math.round(arch.shield * (entry.isElite ? 1.4 : 1));
    const zStart = -3.8 - entry.lane % 2 * 0.75 - Math.random() * 0.2;
    const x = LANE_X[Math.max(0, Math.min(LANE_X.length - 1, entry.lane))];
    const goldReward = Math.round(arch.goldReward * (entry.isElite ? 2 : 1));
    const e = {
      id: this.nextEnemyId++,
      type: entry.type,
      name: entry.isElite ? `\u7CBE\u82F1${arch.name}` : arch.name,
      lane: entry.lane,
      row: 0,
      x,
      z: zStart,
      targetZ: zStart,
      hp: maxHp,
      maxHp,
      shield: maxShield,
      maxShield,
      atk: Math.round(arch.atk * (1 + this.nodesCleared * 0.1) * (entry.isElite ? 1.25 : 1)),
      goldReward,
      moveCooldown: arch.moveCooldown * 0.72,
      maxMoveCooldown: arch.moveCooldown,
      attackTelegraph: arch.maxTelegraph,
      maxTelegraph: arch.maxTelegraph,
      burnStacks: 0,
      burnTimer: 0,
      frostStacks: 0,
      freezeTimer: 0,
      shockTimer: 0,
      armorBreakTimer: 0,
      hitFlash: 0,
      isElite: Boolean(entry.isElite),
      isBoss: entry.type === "boss",
      bossPhase: 1,
      bossCharging: 0,
      bossMaxCharge: 8.5,
      breachAnim: 0
    };
    this.enemies.push(e);
    if (this.focusEnemyId === null) {
      this.pickDefaultTarget();
    }
  }
  setFocusTarget(enemyId) {
    if (this.enemies.some((e) => e.id === enemyId && e.hp > 0)) {
      this.focusEnemyId = enemyId;
      this.audio.playClick();
      this.cb.onHudUpdate();
    }
  }
  pickDefaultTarget() {
    const alive = this.enemies.filter((e) => e.hp > 0);
    if (alive.length === 0) {
      this.focusEnemyId = null;
      return null;
    }
    if (this.focusEnemyId !== null) {
      const focused = alive.find((e) => e.id === this.focusEnemyId);
      if (focused) return focused;
    }
    alive.sort((a, b) => {
      if (a.bossCharging > 0 && b.bossCharging <= 0) return -1;
      if (b.bossCharging > 0 && a.bossCharging <= 0) return 1;
      return b.z - a.z;
    });
    this.focusEnemyId = alive[0].id;
    return alive[0];
  }
  healHero(amount) {
    const prev = this.heroHp;
    this.heroHp = Math.min(this.heroMaxHp, this.heroHp + amount);
    const actual = Math.round(this.heroHp - prev);
    if (actual > 0) {
      this.bf.spawnFloatingText(HERO_POS, `+${actual} \u751F\u547D`, "#5eff92", 1.12);
    }
    this.cb.onHudUpdate();
  }
  healAllTroops(pct) {
    for (const t of TROOP_TYPES) {
      const tr = this.troops[t];
      const wasDown = tr.hp <= 0;
      const heal = Math.round(tr.maxHp * pct);
      tr.hp = Math.min(tr.maxHp, tr.hp + heal);
      if (wasDown && tr.hp > 0) {
        tr.respawnTimer = 0;
        this.bf.spawnFloatingText(getTroopAnchorPos(t), `${tr.name}\u91CD\u632F!`, "#8effb2", 1);
      }
    }
  }
  canCastUltimate() {
    return this.ultEnergy >= 100 && this.heroHp > 0;
  }
  castUltimate() {
    if (!this.canCastUltimate()) return false;
    this.ultEnergy = Math.round(100 * this.modifiers.ultRefundPct);
    this.skills.spirit.energy = this.ultEnergy;
    this.skills.spirit.ready = this.ultEnergy >= 100;
    this.skills.spirit.casts++;
    this.skills.spirit.flashTimer = 0.7;
    this.ultActiveTimer = 7.5 + this.modifiers.ultDurationBonus;
    this.audio.playUltimate();
    this.bf.triggerShake(0.2, 0.28);
    this.bf.triggerSkillVFX("spirit", HERO_POS);
    const healAmt = Math.round(this.heroMaxHp * 0.3 * this.modifiers.ultHealMult);
    this.healHero(healAmt);
    this.healAllTroops(0.5);
    this.bf.spawnFloatingText(HERO_POS, "\u5965\u4E49\xB7\u5B88\u5C71\u4E4B\u5FD7!", "#f0a6ff", 1.35);
    const targets = this.enemies.filter((e) => e.hp > 0);
    for (const t of targets) {
      const dmg = Math.round(this.baseAtk * 1.95 * this.modifiers.atkMult);
      const pos = new THREE2.Vector3(t.x, 0, t.z);
      this.bf.triggerHeroShoot(pos, "spirit", true, () => {
        this.damageEnemy(t, dmg, "spirit", false);
      });
    }
    this.cb.onHudUpdate();
    return true;
  }
  /**
   * Match-3 ONLY affects Hero Skills: charges the corresponding elemental Hero Skills
   * and immediately triggers any skill that reaches 100% energy (when targets exist).
   */
  resolveMatch(res) {
    if (this.heroHp <= 0 || this.nodeTransitioning) return;
    this.currentCombo = res.combo;
    if (res.combo > this.maxCombo) this.maxCombo = res.combo;
    const comboMult = 1 + (res.combo - 1) * (0.28 + this.modifiers.comboMultBonus);
    const specialBonus = res.specialTriggers.length > 0 ? 1 + (0.3 + this.modifiers.specialSpawnBonus) * res.specialTriggers.length : 1;
    this.score += Math.round(res.totalCleared * 15 * comboMult * specialBonus);
    for (const color of GEM_COLORS) {
      const count = res.colorCounts[color];
      if (count <= 0) continue;
      const skill = this.skills[color];
      if (color === "spirit") {
        const gain = count * 13 * this.modifiers.spiritChargeMult * comboMult * specialBonus;
        this.ultEnergy = Math.min(100, this.ultEnergy + gain);
        skill.energy = this.ultEnergy;
        skill.ready = this.ultEnergy >= 100;
      } else {
        const gain = count * 12.5 * this.modifiers.skillChargeMult * comboMult * specialBonus;
        skill.energy = Math.min(180, skill.energy + gain);
        skill.ready = skill.energy >= 100;
      }
    }
    const globalUltTrickle = res.totalCleared * 2.2 * this.modifiers.spiritChargeMult;
    this.ultEnergy = Math.min(100, this.ultEnergy + globalUltTrickle);
    this.skills.spirit.energy = this.ultEnergy;
    this.skills.spirit.ready = this.ultEnergy >= 100;
    const hasEnemies = this.enemies.some((e) => e.hp > 0);
    if (hasEnemies) {
      this.tryTriggerReadyElementalSkills();
    }
    this.cb.onHudUpdate();
  }
  tryTriggerReadyElementalSkills() {
    const elemSkills = ["fire", "pierce", "frost", "lightning"];
    for (const c of elemSkills) {
      if (this.skills[c].energy >= 100 && this.enemies.some((e) => e.hp > 0)) {
        this.castHeroSkill(c);
      }
    }
  }
  castHeroSkill(color) {
    if (color === "spirit") return this.castUltimate();
    const skill = this.skills[color];
    if (skill.energy < 100 || this.heroHp <= 0) return false;
    const target = this.pickDefaultTarget();
    if (!target) return false;
    skill.energy = Math.max(0, skill.energy - 100);
    skill.ready = skill.energy >= 100;
    skill.casts++;
    skill.flashTimer = 0.65;
    const ultBonus = this.ultActiveTimer > 0 ? 1.45 : 1;
    const tPos = new THREE2.Vector3(target.x, 0, target.z);
    if (color === "fire") {
      const dmg = Math.round(this.baseAtk * 3.1 * this.modifiers.atkMult * this.modifiers.fireDmgMult * ultBonus);
      this.audio.playBowShoot();
      this.bf.spawnFloatingText(HERO_POS, "\u6280\u80FD\xB7\u708E\u9668\u7BAD\u96E8!", "#ff9640", 1.25);
      this.bf.triggerHeroShoot(tPos, "fire", true, () => {
        this.audio.playElementHit("fire");
        this.bf.triggerSkillVFX("fire", tPos);
        this.bf.triggerShake(0.18, 0.22);
        const splashTargets = this.enemies.filter((e) => e.hp > 0 && Math.abs(e.lane - target.lane) <= 1 && Math.abs(e.z - target.z) <= 2.2);
        const hitList = splashTargets.length > 0 ? splashTargets : [target];
        for (const e of hitList) {
          const factor = e.id === target.id ? 1 : 0.72;
          this.damageEnemy(e, Math.round(dmg * factor), "fire", false);
          if (e.hp > 0) {
            e.burnStacks += 3;
            e.burnTimer = 0.9;
            if (this.modifiers.burnExplosionOnMax && e.burnStacks >= 4) {
              e.burnStacks = 0;
              const boomDmg = Math.round(this.baseAtk * 2.8 * this.modifiers.fireDmgMult);
              this.bf.spawnFloatingText(new THREE2.Vector3(e.x, 0, e.z), "\u706B\u6838\u7206\u88C2!", "#ff7738", 1.25);
              for (const other of this.enemies) {
                if (other.hp > 0 && Math.abs(other.lane - e.lane) <= 1) {
                  this.damageEnemy(other, boomDmg, "fire", true);
                }
              }
            }
          }
        }
      });
    } else if (color === "pierce") {
      if (this.modifiers.greenHealOnSkill > 0) {
        this.healHero(this.modifiers.greenHealOnSkill);
        this.healAllTroops(0.18);
      }
      const dmg = Math.round(this.baseAtk * 2.85 * this.modifiers.atkMult * this.modifiers.pierceDmgMult * ultBonus);
      const laneSet = /* @__PURE__ */ new Set([target.lane, Math.max(0, target.lane - 1), Math.min(4, target.lane + 1)]);
      const farPos = new THREE2.Vector3(LANE_X[target.lane], 0, -7.2);
      this.audio.playBowShoot();
      this.bf.spawnFloatingText(HERO_POS, "\u6280\u80FD\xB7\u5343\u7FBD\u7A7F\u4E91!", "#7ef5a6", 1.25);
      this.bf.triggerHeroShoot(farPos, "pierce", true, () => {
        this.audio.playElementHit("pierce");
        this.bf.triggerSkillVFX("pierce", tPos);
        for (const e of this.enemies) {
          if (e.hp > 0 && laneSet.has(e.lane)) {
            e.armorBreakTimer = this.modifiers.pierceArmorBreak ? 6.5 : 5;
            const factor = e.lane === target.lane ? 1 : 0.72;
            this.damageEnemy(e, Math.round(dmg * factor), "pierce", false, true);
          }
        }
        if (this.modifiers.pierceSplitArrows > 0) {
          const others = this.enemies.filter((e) => e.hp > 0 && e.id !== target.id).slice(0, this.modifiers.pierceSplitArrows);
          for (const oe of others) {
            this.damageEnemy(oe, Math.round(dmg * 0.55), "pierce", false, true);
          }
        }
      });
    } else if (color === "frost") {
      const dmg = Math.round(this.baseAtk * 2.4 * this.modifiers.atkMult * this.modifiers.frostDmgMult * ultBonus);
      this.audio.playBowShoot();
      this.bf.spawnFloatingText(HERO_POS, "\u6280\u80FD\xB7\u7384\u51B0\u5C01\u754C!", "#8ee6ff", 1.25);
      this.bf.triggerHeroShoot(tPos, "frost", true, () => {
        this.audio.playElementHit("frost");
        this.bf.triggerSkillVFX("frost", tPos);
        const freezeDur = 3 + this.modifiers.freezeDurationBonus;
        const zoneEnemies = this.enemies.filter(
          (e) => e.hp > 0 && Math.hypot(e.x - target.x, e.z - target.z) <= 2.8
        );
        const hitList = zoneEnemies.length > 0 ? zoneEnemies : [target];
        for (const e of hitList) {
          this.damageEnemy(e, dmg, "frost", false);
          if (e.hp > 0) {
            e.freezeTimer = Math.max(e.freezeTimer, freezeDur);
            if (e.bossCharging > 0) {
              e.bossCharging = 0;
              this.showBanner("\u7384\u51B0\u5C01\u754C\u51BB\u7ED3\u6253\u65AD\u4E86\u8D64\u5CA9\u5C06\u519B\u84C4\u529B!", 2);
            }
          }
        }
        this.bf.spawnFloatingText(tPos, "\u7384\u51B0\u51BB\u7ED3!", "#7ee4ff", 1.2);
      });
    } else if (color === "lightning") {
      const dmg = Math.round(this.baseAtk * 2.7 * this.modifiers.atkMult * this.modifiers.lightningDmgMult * ultBonus);
      this.audio.playBowShoot();
      this.bf.spawnFloatingText(HERO_POS, "\u6280\u80FD\xB7\u4E5D\u9704\u795E\u96F7!", "#fff082", 1.25);
      this.bf.triggerHeroShoot(tPos, "lightning", false, () => {
        this.audio.playElementHit("lightning");
        this.bf.triggerSkillVFX("lightning", tPos);
        const alive = this.enemies.filter((e) => e.hp > 0);
        if (alive.length === 0) return;
        const chainTargets = [target];
        const remaining = alive.filter((e) => e.id !== target.id);
        for (let b = 0; b < this.modifiers.lightningBounces - 1; b++) {
          if (remaining.length > 0) {
            chainTargets.push(remaining[b % remaining.length]);
          } else {
            break;
          }
        }
        const arcPts = chainTargets.map((t) => new THREE2.Vector3(t.x, 0, t.z));
        if (arcPts.length >= 2) this.bf.triggerLightningChain(arcPts);
        chainTargets.forEach((ct, idx) => {
          const bounceDmg = Math.round(dmg * Math.pow(0.84, idx));
          this.damageEnemy(ct, bounceDmg, "lightning", false);
          if (ct.hp > 0) ct.shockTimer = 5.5;
        });
      });
    }
    this.cb.onHudUpdate();
    return true;
  }
  upgradeTroop(type) {
    const troop = this.troops[type];
    if (!troop || troop.level >= troop.maxLevel || this.heroHp <= 0) return false;
    const cost = getTroopUpgradeCost(type, troop.level);
    if (this.gold < cost) {
      this.audio.playInvalid();
      return false;
    }
    this.gold -= cost;
    troop.level++;
    const arch = TROOP_ARCHETYPES[type];
    troop.maxHp = Math.round(arch.baseHp * (1 + (troop.level - 1) * 0.35) * this.modifiers.troopHpMult);
    troop.hp = troop.maxHp;
    troop.respawnTimer = 0;
    troop.atk = Math.round(arch.baseAtk * (1 + (troop.level - 1) * 0.32));
    troop.maxAttackCooldown = Math.max(0.75, arch.baseCooldown * Math.pow(0.94, troop.level - 1));
    troop.squadSize = troop.level >= 5 ? 3 : troop.level >= 3 ? 2 : 1;
    this.audio.playTroopUpgrade();
    this.bf.triggerTroopUpgradeVFX(type);
    const label = troop.level === 3 || troop.level === 5 ? `${troop.name} Lv.${troop.level} \u589E\u63F4!` : `${troop.name} Lv.${troop.level}!`;
    this.bf.spawnFloatingText(getTroopAnchorPos(type), label, "#ffd95e", 1.2);
    this.cb.onHudUpdate();
    return true;
  }
  damageEnemy(enemy, rawAmount, elem, isSilent, bonusShieldBreak = false) {
    if (enemy.hp <= 0) return;
    let dmg = rawAmount;
    if (enemy.armorBreakTimer > 0) dmg = Math.round(dmg * (this.modifiers.pierceArmorBreak ? 1.35 : 1.25));
    if (enemy.shockTimer > 0 && elem === "lightning") dmg = Math.round(dmg * (1 + this.modifiers.shockVulnerability));
    if (enemy.freezeTimer > 0 && this.modifiers.frostShatterBonus > 0) {
      dmg = Math.round(dmg * (1 + this.modifiers.frostShatterBonus));
    }
    let remaining = dmg;
    if (enemy.shield > 0) {
      const shieldDmg = bonusShieldBreak ? Math.round(remaining * 1.85) : remaining;
      if (shieldDmg >= enemy.shield) {
        const leftover = Math.max(0, Math.round(remaining - enemy.shield / (bonusShieldBreak ? 1.85 : 1)));
        enemy.shield = 0;
        remaining = leftover;
        this.bf.spawnFloatingText(new THREE2.Vector3(enemy.x, 0, enemy.z), "\u7834\u76FE!", "#82d8ff", 1.2);
        if (enemy.isBoss && enemy.bossCharging > 0) {
          enemy.bossCharging = 0;
          this.showBanner("\u6210\u529F\u51FB\u788E\u62A4\u76FE\uFF0C\u6253\u65AD\u8D64\u5CA9\u5C06\u519B\u84C4\u529B!", 2);
        }
      } else {
        enemy.shield -= shieldDmg;
        remaining = 0;
      }
    }
    if (remaining > 0) {
      enemy.hp = Math.max(0, enemy.hp - remaining);
      if (!isSilent) {
        const colorMap = {
          fire: "#ff7d4d",
          pierce: "#70f59b",
          frost: "#73dcff",
          lightning: "#ffe85c",
          spirit: "#e499ff",
          gold: "#ffe48f"
        };
        this.bf.spawnFloatingText(new THREE2.Vector3(enemy.x, 0, enemy.z), `-${remaining}`, colorMap[elem], 1);
      }
    } else if (!isSilent) {
      this.bf.spawnFloatingText(new THREE2.Vector3(enemy.x, 0, enemy.z), `\u62A4\u76FE-${dmg}`, "#8bd8ff", 0.9);
    }
    if (enemy.hp <= 0) {
      const goldGain = Math.round(enemy.goldReward * this.modifiers.goldMult);
      this.gold += goldGain;
      this.totalGoldEarned += goldGain;
      this.score += enemy.isBoss ? 800 : enemy.isElite ? 260 : 120;
      this.audio.playCoin();
      this.bf.triggerHitBurst(new THREE2.Vector3(enemy.x, 0, enemy.z), elem, enemy.isBoss ? 2.2 : 1.4);
      this.bf.spawnFloatingText(new THREE2.Vector3(enemy.x, 0.4, enemy.z), `+${goldGain} \u91D1\u5E01`, "#ffd84d", 1.08);
      if (this.focusEnemyId === enemy.id) {
        this.focusEnemyId = null;
        this.pickDefaultTarget();
      }
    }
    this.cb.onHudUpdate();
  }
  update(dt) {
    if (this.heroHp <= 0 || this.nodeTransitioning) return;
    if (this.bannerTimer > 0) {
      this.bannerTimer -= dt;
      if (this.bannerTimer <= 0) {
        this.bannerTimer = 0;
        this.cb.onBanner(null);
      }
    }
    if (this.ultActiveTimer > 0) {
      this.ultActiveTimer = Math.max(0, this.ultActiveTimer - dt);
    }
    for (const c of GEM_COLORS) {
      if (this.skills[c].flashTimer > 0) {
        this.skills[c].flashTimer = Math.max(0, this.skills[c].flashTimer - dt);
      }
    }
    for (let i = this.pendingSpawns.length - 1; i >= 0; i--) {
      this.pendingSpawns[i].timer -= dt;
      if (this.pendingSpawns[i].timer <= 0) {
        this.spawnEnemy(this.pendingSpawns[i].entry);
        this.pendingSpawns.splice(i, 1);
      }
    }
    if (this.enemies.some((e) => e.hp > 0)) {
      this.tryTriggerReadyElementalSkills();
    }
    const aliveEnemies = this.enemies.filter((e) => e.hp > 0);
    if (aliveEnemies.length > 0) {
      this.heroAutoTimer -= dt * (this.ultActiveTimer > 0 ? 1.35 : 1);
      if (this.heroAutoTimer <= 0) {
        this.heroAutoTimer = 1.65;
        const target = this.pickDefaultTarget();
        if (target) {
          const basicDmg = Math.round(this.baseAtk * this.modifiers.atkMult * (this.ultActiveTimer > 0 ? 1.3 : 1));
          const pos = new THREE2.Vector3(target.x, 0, target.z);
          this.audio.playBowShoot();
          this.bf.triggerHeroShoot(pos, "gold", false, () => {
            this.damageEnemy(target, basicDmg, "gold", false);
          });
        }
      }
    }
    this.updateTroops(dt, aliveEnemies);
    for (const e of this.enemies) {
      if (e.hp <= 0) continue;
      if (e.breachAnim > 0) e.breachAnim = Math.max(0, e.breachAnim - dt * 2.5);
      if (e.shockTimer > 0) e.shockTimer = Math.max(0, e.shockTimer - dt);
      if (e.armorBreakTimer > 0) e.armorBreakTimer = Math.max(0, e.armorBreakTimer - dt);
      if (e.burnStacks > 0) {
        e.burnTimer -= dt;
        if (e.burnTimer <= 0) {
          e.burnTimer = 1;
          const burnDmg = e.burnStacks * (7 + this.modifiers.burnDmgBonus);
          this.damageEnemy(e, burnDmg, "fire", false);
          if (e.hp <= 0) continue;
        }
      }
      if (e.freezeTimer > 0) {
        e.freezeTimer = Math.max(0, e.freezeTimer - dt);
        continue;
      }
      if (e.isBoss) {
        const hpRatio = e.hp / e.maxHp;
        if (e.bossPhase === 1 && hpRatio <= 0.68) {
          e.bossPhase = 2;
          e.shield = 175;
          e.maxShield = 175;
          e.bossCharging = e.bossMaxCharge;
          this.showBanner("\u8D64\u5CA9\u5C06\u519B\u4E3E\u76FE\u84C4\u529B\uFF01\u5FEB\u7528\u3010\u5343\u7FBD\u7A7F\u4E91\u3011\u7834\u76FE\u6216\u3010\u7384\u51B0\u5C01\u754C\u3011\u6253\u65AD\uFF01", 4);
        } else if (e.bossPhase === 2 && hpRatio <= 0.34) {
          e.bossPhase = 3;
          e.maxTelegraph = 2.2;
          this.showBanner("\u8D64\u5CA9\u5C06\u519B\u8FDB\u5165\u72C2\u66B4\u72B6\u6001\uFF01\u5B88\u95E8\u5175\u79CD\u7A33\u4F4F\u9632\u7EBF\uFF01", 2.4);
        }
        if (e.bossCharging > 0) {
          e.bossCharging -= dt;
          if (e.bossCharging <= 0) {
            e.bossCharging = 0;
            this.resolveEnemyAttack(e, Math.round(e.atk * 1.55), "\u8D64\u5CA9\u91CD\u5288!");
            e.breachAnim = 1;
            this.showBanner(null);
          }
        }
      }
      const outpostZ = 0.48;
      if (e.z < outpostZ) {
        e.moveCooldown -= dt;
        if (e.moveCooldown <= 0) {
          e.moveCooldown = e.maxMoveCooldown;
          e.targetZ = Math.min(outpostZ, e.targetZ + 1.05);
        }
        e.z += (e.targetZ - e.z) * Math.min(1, dt * 4.5);
      }
      const inAttackRange = e.type === "archer" || e.isBoss || e.z >= 0.32;
      if (inAttackRange) {
        e.attackTelegraph -= dt;
        if (e.attackTelegraph <= 0) {
          e.attackTelegraph = e.maxTelegraph;
          e.breachAnim = 1;
          const isBreach = e.z >= 0.32 && e.type !== "archer";
          const dmg = isBreach ? Math.round(e.atk * 1.15) : e.atk;
          this.resolveEnemyAttack(e, dmg, isBreach ? "\u653B\u95E8!" : void 0);
        }
      }
    }
    const aliveCount = this.enemies.filter((e) => e.hp > 0).length;
    if (aliveCount === 0 && this.pendingSpawns.length === 0) {
      this.waveClearDelay += dt;
      if (this.waveClearDelay >= 0.45) {
        this.waveClearDelay = 0;
        const waveBonus = Math.round(25 * this.modifiers.goldMult);
        this.gold += waveBonus;
        this.totalGoldEarned += waveBonus;
        this.bf.spawnFloatingText(HERO_POS, `\u6CE2\u6B21\u6E05\u527F +${waveBonus}\u91D1\u5E01`, "#ffd95e", 1.1);
        const node = this.getCurrentNode();
        if (this.waveIndex + 1 < node.waves.length) {
          this.startWave(this.waveIndex + 1);
        } else {
          this.onNodeCleared();
        }
      }
    } else {
      this.waveClearDelay = 0;
    }
  }
  updateTroops(dt, aliveEnemies) {
    for (const type of TROOP_TYPES) {
      const tr = this.troops[type];
      if (tr.attackAnim > 0) tr.attackAnim = Math.max(0, tr.attackAnim - dt * 4.2);
      if (tr.hitFlash > 0) tr.hitFlash = Math.max(0, tr.hitFlash - dt * 4);
      if (tr.hp <= 0) {
        tr.respawnTimer -= dt;
        if (tr.respawnTimer <= 0) {
          tr.hp = Math.round(tr.maxHp * 0.65);
          tr.respawnTimer = 0;
          this.bf.spawnFloatingText(getTroopAnchorPos(type), `${tr.name}\u5F52\u4F4D!`, "#7df2b2", 1.05);
          this.cb.onHudUpdate();
        }
        continue;
      }
      if (aliveEnemies.length === 0) continue;
      tr.attackCooldown -= dt;
      if (tr.attackCooldown <= 0) {
        if (type === "crossbow") {
          tr.attackCooldown = tr.maxAttackCooldown;
          tr.attackAnim = 1;
          const target = this.pickDefaultTarget() ?? aliveEnemies[0];
          const dmgPerBolt = Math.round(tr.atk * this.modifiers.troopAtkMult);
          const start = getTroopAnchorPos("crossbow");
          this.audio.playCrossbow();
          for (let b = 0; b < tr.squadSize; b++) {
            const shotTarget = aliveEnemies[b % aliveEnemies.length] ?? target;
            const offsetStart = new THREE2.Vector3(start.x + (b - (tr.squadSize - 1) * 0.5) * 0.6, 0, start.z);
            this.bf.triggerTroopBolt(offsetStart, new THREE2.Vector3(shotTarget.x, 0, shotTarget.z), () => {
              this.damageEnemy(shotTarget, dmgPerBolt, "gold", false);
            });
          }
        } else if (type === "spearman") {
          const meleeTargets = aliveEnemies.filter((e) => e.z >= -1.45).sort((a, b) => b.z - a.z);
          if (meleeTargets.length > 0) {
            tr.attackCooldown = tr.maxAttackCooldown;
            tr.attackAnim = 1;
            this.audio.playSpear();
            const dmg = Math.round(tr.atk * tr.squadSize * this.modifiers.troopAtkMult);
            this.damageEnemy(meleeTargets[0], dmg, "gold", false);
          } else {
            tr.attackCooldown = 0.25;
          }
        } else if (type === "shield") {
          const gateTargets = aliveEnemies.filter((e) => e.z >= -0.75).sort((a, b) => b.z - a.z);
          if (gateTargets.length > 0) {
            tr.attackCooldown = tr.maxAttackCooldown;
            tr.attackAnim = 1;
            this.audio.playSpear();
            const dmg = Math.round(tr.atk * tr.squadSize * this.modifiers.troopAtkMult);
            for (const gt of gateTargets.slice(0, 2)) {
              this.damageEnemy(gt, dmg, "gold", false);
              if (gt.hp > 0 && !gt.isBoss) {
                gt.z = Math.max(-1, gt.z - 0.28);
                gt.targetZ = Math.min(gt.targetZ, gt.z);
              }
            }
          } else {
            tr.attackCooldown = 0.25;
          }
        }
      }
    }
  }
  resolveEnemyAttack(enemy, amount, label) {
    const shield = this.troops.shield;
    const spearman = this.troops.spearman;
    if (enemy.type === "archer") {
      if (shield.hp > 0 && Math.random() < 0.7) {
        this.damageTroop(shield, Math.round(amount * 0.75), "\u683C\u6321");
        return;
      }
      this.dealDamageToHero(amount, label);
      return;
    }
    if (shield.hp > 0) {
      this.damageTroop(shield, Math.round(amount * 0.8), label);
      return;
    }
    if (spearman.hp > 0) {
      this.damageTroop(spearman, amount, label);
      return;
    }
    this.dealDamageToHero(amount, label ?? "\u7A81\u7834!");
  }
  damageTroop(troop, amount, label) {
    if (troop.hp <= 0) return;
    troop.hp = Math.max(0, troop.hp - amount);
    troop.hitFlash = 1;
    this.audio.playEnemyAttack();
    const pos = getTroopAnchorPos(troop.type);
    this.bf.spawnFloatingText(pos, `${label ? label + " " : ""}-${amount}`, "#ffaa66", 0.95);
    if (troop.hp <= 0) {
      troop.respawnTimer = 8;
      this.bf.spawnFloatingText(pos, `${troop.name}\u64A4\u9000\u4F11\u6574!`, "#ff6854", 1.1);
    }
    this.cb.onHudUpdate();
  }
  dealDamageToHero(amount, label) {
    if (this.heroHp <= 0) return;
    this.heroHp = Math.max(0, this.heroHp - amount);
    this.audio.playEnemyAttack();
    this.bf.triggerHeroHurt();
    this.bf.spawnFloatingText(HERO_POS, `${label ? label + " " : ""}-${amount}`, "#ff5442", 1.2);
    this.cb.onHudUpdate();
    if (this.heroHp <= 0) {
      this.audio.playDefeat();
      this.cb.onGameOver(false);
    }
  }
  onNodeCleared() {
    this.nodeTransitioning = true;
    this.nodesCleared++;
    this.score += 300;
    const node = this.getCurrentNode();
    if (node.kind === "elite") {
      this.baseAtk += 5;
      this.gold += 55;
      this.totalGoldEarned += 55;
    }
    if (node.kind === "boss" || node.nextIds.length === 0) {
      this.audio.playVictory();
      this.cb.onGameOver(true);
      return;
    }
    this.audio.playVictory();
    const ownedIds = new Set(this.activeUpgrades.map((u) => u.id));
    let candidates = UPGRADE_POOL.filter((u) => !ownedIds.has(u.id));
    if (candidates.length < 3) candidates = [...UPGRADE_POOL];
    const shuffled = [...candidates].sort(() => Math.random() - 0.5);
    this.cb.onOfferUpgrades(shuffled.slice(0, 3));
  }
  applyUpgradeAndAdvance(upg) {
    upg.apply(this.modifiers);
    this.activeUpgrades.push(upg);
    for (const t of TROOP_TYPES) {
      const tr = this.troops[t];
      const arch = TROOP_ARCHETYPES[t];
      const newMax = Math.round(arch.baseHp * (1 + (tr.level - 1) * 0.35) * this.modifiers.troopHpMult);
      if (newMax > tr.maxHp) {
        tr.hp += newMax - tr.maxHp;
        tr.maxHp = newMax;
      }
    }
    const node = this.getCurrentNode();
    if (node.nextIds.length === 1) {
      this.enterNode(node.nextIds[0]);
    } else if (node.nextIds.length > 1) {
      const nextNodes = node.nextIds.map((id) => CHAPTER_NODES[id]).filter(Boolean);
      this.cb.onOfferRoute(nextNodes);
    } else {
      this.cb.onGameOver(true);
    }
  }
  getActiveBuildsSummary() {
    const counts = {};
    for (const u of this.activeUpgrades) {
      counts[u.build] = (counts[u.build] || 0) + 1;
    }
    return counts;
  }
};

// src/systems/energyLink.ts
var EnergyLinkFX = class {
  canvas;
  ctx;
  width = 1280;
  height = 720;
  orbs = [];
  sparks = [];
  constructor(canvas) {
    this.canvas = canvas;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("2D context unavailable for fx-overlay-canvas");
    this.ctx = ctx;
    this.resize();
  }
  resize() {
    const parent = this.canvas.parentElement;
    const w = Math.max(240, parent?.clientWidth || window.innerWidth);
    const h = Math.max(240, parent?.clientHeight || window.innerHeight);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = w;
    this.height = h;
    this.canvas.style.width = `${w}px`;
    this.canvas.style.height = `${h}px`;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  spawnMatchLinks(origins, boardCanvas, getSkillTarget, getHeroTarget, onArriveSkill, onArriveHero) {
    const rect = boardCanvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const scaleX = rect.width / (parseFloat(boardCanvas.style.width) || rect.width);
    const scaleY = rect.height / (parseFloat(boardCanvas.style.height) || rect.height);
    const boardCenterX = rect.left + rect.width * 0.5;
    const heroPos = getHeroTarget();
    const heroBeamQuota = /* @__PURE__ */ new Map();
    origins.forEach((origin, idx) => {
      const sx = rect.left + origin.x * scaleX;
      const sy = rect.top + origin.y * scaleY;
      const skillPos = getSkillTarget(origin.color) ?? heroPos;
      const dx = sx - boardCenterX;
      const cx = (sx + skillPos.x) * 0.5 + dx * 0.25;
      const cy = (sy + skillPos.y) * 0.5 - 28;
      const countForColor = heroBeamQuota.get(origin.color) ?? 0;
      const spawnHeroBeam = countForColor < 2;
      if (spawnHeroBeam) {
        heroBeamQuota.set(origin.color, countForColor + 1);
        const midX = (skillPos.x + heroPos.x) * 0.5 + (skillPos.x < heroPos.x ? -26 : 26);
        const midY = (skillPos.y + heroPos.y) * 0.5 - 12;
        this.orbs.push({
          phase: "to_hero",
          color: origin.color,
          sx: skillPos.x,
          sy: skillPos.y,
          cx: midX,
          cy: midY,
          tx: heroPos.x,
          ty: heroPos.y,
          delay: 0.08 + idx * 0.03,
          progress: 0,
          duration: 0.22,
          trail: [],
          spawnHeroBeam: false
        });
      }
      this.orbs.push({
        phase: "to_skill",
        color: origin.color,
        sx,
        sy,
        cx,
        cy,
        tx: skillPos.x,
        ty: skillPos.y,
        delay: idx * 0.02,
        progress: 0,
        duration: 0.22,
        trail: [],
        spawnHeroBeam: false
      });
    });
    this.onArriveSkillCb = onArriveSkill;
    this.onArriveHeroCb = onArriveHero;
    this.getHeroTargetFn = getHeroTarget;
  }
  onArriveSkillCb;
  onArriveHeroCb;
  getHeroTargetFn;
  spawnBurst(x, y, colorHex, count) {
    for (let i = 0; i < count; i++) {
      const ang = Math.PI * 2 * i / count + Math.random() * 0.5;
      const spd = 45 + Math.random() * 85;
      this.sparks.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 18,
        color: colorHex,
        size: 2.2 + Math.random() * 2.2,
        life: 0.28,
        maxLife: 0.28
      });
    }
  }
  evalQuad(orb, t) {
    const u = 1 - t;
    return {
      x: u * u * orb.sx + 2 * u * t * orb.cx + t * t * orb.tx,
      y: u * u * orb.sy + 2 * u * t * orb.cy + t * t * orb.ty
    };
  }
  update(dt) {
    for (let i = this.orbs.length - 1; i >= 0; i--) {
      const orb = this.orbs[i];
      if (orb.delay > 0) {
        orb.delay -= dt;
        continue;
      }
      if (orb.phase === "to_hero" && this.getHeroTargetFn) {
        const hp = this.getHeroTargetFn();
        orb.tx = hp.x;
        orb.ty = hp.y;
      }
      orb.progress += dt / orb.duration;
      const t = Math.min(1, orb.progress);
      const ease = 1 - Math.pow(1 - t, 2);
      const pos = this.evalQuad(orb, ease);
      orb.trail.push(pos);
      if (orb.trail.length > 9) orb.trail.shift();
      if (orb.progress >= 1) {
        const hex = ELEMENTS[orb.color].glowHex;
        if (orb.phase === "to_skill") {
          this.spawnBurst(orb.tx, orb.ty, hex, 5);
          this.onArriveSkillCb?.(orb.color);
          if (orb.spawnHeroBeam && this.getHeroTargetFn) {
            const hero = this.getHeroTargetFn();
            const midX = (orb.tx + hero.x) * 0.5 + (orb.tx < hero.x ? -22 : 22);
            const midY = (orb.ty + hero.y) * 0.5;
            this.orbs.push({
              phase: "to_hero",
              color: orb.color,
              sx: orb.tx,
              sy: orb.ty,
              cx: midX,
              cy: midY,
              tx: hero.x,
              ty: hero.y,
              delay: 0,
              progress: 0,
              duration: 0.19,
              trail: [{ x: orb.tx, y: orb.ty }],
              spawnHeroBeam: false
            });
          }
        } else {
          this.spawnBurst(orb.tx, orb.ty, hex, 7);
          this.onArriveHeroCb?.(orb.color);
        }
        this.orbs.splice(i, 1);
      }
    }
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vx *= 0.94;
      s.vy *= 0.94;
      s.life -= dt;
      if (s.life <= 0) this.sparks.splice(i, 1);
    }
  }
  render() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);
    if (this.orbs.length === 0 && this.sparks.length === 0) return;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const orb of this.orbs) {
      if (orb.delay > 0 || orb.trail.length === 0) continue;
      const meta = ELEMENTS[orb.color];
      if (orb.trail.length >= 2) {
        for (let i = 1; i < orb.trail.length; i++) {
          const p0 = orb.trail[i - 1];
          const p1 = orb.trail[i];
          const ratio = i / orb.trail.length;
          ctx.strokeStyle = meta.glowHex;
          ctx.globalAlpha = ratio * 0.72;
          ctx.lineWidth = (orb.phase === "to_hero" ? 6.5 : 5.2) * ratio;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();
        }
      }
      const head = orb.trail[orb.trail.length - 1];
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = meta.glowHex;
      ctx.beginPath();
      ctx.arc(head.x, head.y, orb.phase === "to_hero" ? 7 : 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(head.x, head.y, orb.phase === "to_hero" ? 3.4 : 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const s of this.sparks) {
      ctx.globalAlpha = Math.max(0, s.life / s.maxLife);
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
};

// src/systems/match3.ts
var GRID_SIZE = 7;
var Match3Board = class {
  canvas;
  ctx;
  audio;
  onResolve;
  grid = [];
  nextId = 1;
  phase = "idle";
  phaseTimer = 0;
  cellSize = 56;
  pad = 6;
  boardPx = 400;
  selected = null;
  dragStart = null;
  swapPair = null;
  combo = 0;
  idleTimer = 0;
  hintPair = null;
  inputLockedExternal = false;
  gemImages = /* @__PURE__ */ new Map();
  particles = [];
  banners = [];
  beams = [];
  pendingClearSet = /* @__PURE__ */ new Set();
  pendingSpawnQueue = [];
  totalTime = 0;
  constructor(canvas, audio, onResolve) {
    this.canvas = canvas;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("2D context unavailable");
    this.ctx = context;
    this.audio = audio;
    this.onResolve = onResolve;
    this.preloadGemImages();
    this.initGrid();
    this.bindInput();
    this.resize();
  }
  preloadGemImages() {
    for (const color of GEM_COLORS) {
      const img = new Image();
      img.src = ELEMENTS[color].iconPath;
      this.gemImages.set(color, img);
    }
  }
  setExternalLock(locked) {
    this.inputLockedExternal = locked;
    if (locked) {
      this.selected = null;
      this.dragStart = null;
    }
  }
  isBusy() {
    return this.phase !== "idle";
  }
  resize() {
    const stageCol = document.getElementById("stage-column");
    const colW = stageCol ? stageCol.clientWidth : window.innerWidth;
    const availW = Math.max(200, Math.min(colW - 28, 392));
    const maxByH = Math.max(196, Math.floor(window.innerHeight * 0.355));
    const side = Math.floor(Math.min(availW, maxByH));
    this.pad = 6;
    this.cellSize = Math.floor((side - this.pad * 2) / GRID_SIZE);
    this.boardPx = this.cellSize * GRID_SIZE + this.pad * 2;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.style.width = `${this.boardPx}px`;
    this.canvas.style.height = `${this.boardPx}px`;
    this.canvas.width = Math.round(this.boardPx * dpr);
    this.canvas.height = Math.round(this.boardPx * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        const cell = this.grid[r]?.[c];
        if (cell) {
          const p = this.cellCenter(r, c);
          cell.targetX = p.x;
          cell.targetY = p.y;
          if (this.phase === "idle") {
            cell.x = p.x;
            cell.y = p.y;
          }
        }
      }
    }
  }
  cellCenter(r, c) {
    return {
      x: this.pad + c * this.cellSize + this.cellSize * 0.5,
      y: this.pad + r * this.cellSize + this.cellSize * 0.5
    };
  }
  randomColor() {
    return GEM_COLORS[Math.floor(Math.random() * GEM_COLORS.length)];
  }
  createCell(r, c, color, special = "none", spawnRowOffset = 0) {
    const p = this.cellCenter(r, c);
    return {
      id: this.nextId++,
      color,
      special,
      row: r,
      col: c,
      x: p.x,
      y: p.y - spawnRowOffset * this.cellSize,
      targetX: p.x,
      targetY: p.y,
      scale: 1,
      alpha: 1,
      flash: 0
    };
  }
  initGrid() {
    this.grid = Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(null));
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        let color = this.randomColor();
        let guard = 0;
        while (guard < 25) {
          const matchH = c >= 2 && this.grid[r][c - 1]?.color === color && this.grid[r][c - 2]?.color === color;
          const matchV = r >= 2 && this.grid[r - 1][c]?.color === color && this.grid[r - 2][c]?.color === color;
          if (!matchH && !matchV) break;
          color = this.randomColor();
          guard++;
        }
        this.grid[r][c] = this.createCell(r, c, color);
      }
    }
    if (!this.findValidMove()) {
      this.shuffleWithoutMatches();
    }
    this.phase = "idle";
    this.combo = 0;
    this.idleTimer = 0;
    this.hintPair = null;
  }
  bindInput() {
    const getCellFromPointer = (ev) => {
      const rect = this.canvas.getBoundingClientRect();
      const lx = ev.clientX - rect.left;
      const ly = ev.clientY - rect.top;
      const c = Math.floor((lx - this.pad) / this.cellSize);
      const r = Math.floor((ly - this.pad) / this.cellSize);
      if (r < 0 || r >= GRID_SIZE || c < 0 || c >= GRID_SIZE) return null;
      return { r, c, lx, ly };
    };
    this.canvas.addEventListener("pointerdown", (ev) => {
      this.audio.unlock();
      if (this.inputLockedExternal || this.phase !== "idle") return;
      const hit = getCellFromPointer(ev);
      if (!hit) return;
      try {
        this.canvas.setPointerCapture(ev.pointerId);
      } catch {
      }
      if (this.selected) {
        const dr = Math.abs(this.selected.r - hit.r);
        const dc = Math.abs(this.selected.c - hit.c);
        if (dr + dc === 1) {
          const prev = this.selected;
          this.selected = null;
          this.dragStart = null;
          this.attemptSwap(prev.r, prev.c, hit.r, hit.c);
          return;
        }
        if (dr === 0 && dc === 0) {
          this.selected = null;
          this.dragStart = null;
          return;
        }
      }
      this.selected = { r: hit.r, c: hit.c };
      this.dragStart = { r: hit.r, c: hit.c, x: hit.lx, y: hit.ly };
      this.idleTimer = 0;
      this.hintPair = null;
    });
    this.canvas.addEventListener("pointermove", (ev) => {
      if (this.inputLockedExternal || this.phase !== "idle" || !this.dragStart) return;
      const rect = this.canvas.getBoundingClientRect();
      const lx = ev.clientX - rect.left;
      const ly = ev.clientY - rect.top;
      const dx = lx - this.dragStart.x;
      const dy = ly - this.dragStart.y;
      const threshold = Math.max(16, this.cellSize * 0.34);
      if (Math.hypot(dx, dy) >= threshold) {
        let nr = this.dragStart.r;
        let nc = this.dragStart.c;
        if (Math.abs(dx) > Math.abs(dy)) nc += dx > 0 ? 1 : -1;
        else nr += dy > 0 ? 1 : -1;
        const sr = this.dragStart.r;
        const sc = this.dragStart.c;
        this.dragStart = null;
        this.selected = null;
        if (nr >= 0 && nr < GRID_SIZE && nc >= 0 && nc < GRID_SIZE) {
          this.attemptSwap(sr, sc, nr, nc);
        }
      }
    });
    const endDrag = () => {
      this.dragStart = null;
    };
    this.canvas.addEventListener("pointerup", endDrag);
    this.canvas.addEventListener("pointercancel", endDrag);
  }
  triggerHintMove() {
    if (this.phase !== "idle" || this.inputLockedExternal) return false;
    const mv = this.findValidMove();
    if (!mv) return false;
    this.attemptSwap(mv[0].r, mv[0].c, mv[1].r, mv[1].c);
    return true;
  }
  attemptSwap(r1, c1, r2, c2) {
    const a = this.grid[r1]?.[c1];
    const b = this.grid[r2]?.[c2];
    if (!a || !b) return;
    this.audio.playSwap();
    this.swapCellsInGrid(r1, c1, r2, c2);
    this.swapPair = { r1, c1, r2, c2 };
    this.phase = "swapping";
    this.phaseTimer = 0.14;
    this.combo = 0;
    this.idleTimer = 0;
    this.hintPair = null;
  }
  swapCellsInGrid(r1, c1, r2, c2) {
    const a = this.grid[r1][c1];
    const b = this.grid[r2][c2];
    this.grid[r1][c1] = b;
    this.grid[r2][c2] = a;
    if (a) {
      a.row = r2;
      a.col = c2;
      const p = this.cellCenter(r2, c2);
      a.targetX = p.x;
      a.targetY = p.y;
    }
    if (b) {
      b.row = r1;
      b.col = c1;
      const p = this.cellCenter(r1, c1);
      b.targetX = p.x;
      b.targetY = p.y;
    }
  }
  checkAfterSwap() {
    if (!this.swapPair) return;
    const { r1, c1, r2, c2 } = this.swapPair;
    const a = this.grid[r1][c1];
    const b = this.grid[r2][c2];
    if (a && b && (a.special === "core" || b.special === "core")) {
      this.combo = 1;
      const clearSet = /* @__PURE__ */ new Set();
      const specialTriggers = [];
      if (a.special === "core" && b.special === "core") {
        for (let r = 0; r < GRID_SIZE; r++) {
          for (let c = 0; c < GRID_SIZE; c++) clearSet.add(`${r},${c}`);
        }
        specialTriggers.push({ color: "spirit", type: "core", row: r1, col: c1 });
      } else {
        const coreCell = a.special === "core" ? a : b;
        const otherCell = a.special === "core" ? b : a;
        clearSet.add(`${coreCell.row},${coreCell.col}`);
        specialTriggers.push({ color: otherCell.color, type: "core", row: coreCell.row, col: coreCell.col });
        for (let r = 0; r < GRID_SIZE; r++) {
          for (let c = 0; c < GRID_SIZE; c++) {
            if (this.grid[r][c]?.color === otherCell.color) {
              clearSet.add(`${r},${c}`);
              const p1 = this.cellCenter(coreCell.row, coreCell.col);
              const p2 = this.cellCenter(r, c);
              this.beams.push({
                x1: p1.x,
                y1: p1.y,
                x2: p2.x,
                y2: p2.y,
                color: ELEMENTS[otherCell.color].glowHex,
                width: 4,
                life: 0.25,
                maxLife: 0.25
              });
            }
          }
        }
      }
      this.swapPair = null;
      this.beginClear(clearSet, [], specialTriggers);
      return;
    }
    const matches = this.findMatches(this.swapPair);
    if (matches.clearSet.size === 0) {
      this.audio.playInvalid();
      this.swapCellsInGrid(r1, c1, r2, c2);
      this.swapPair = null;
      this.phase = "reverting";
      this.phaseTimer = 0.14;
      return;
    }
    this.swapPair = null;
    this.combo = 1;
    this.beginClear(matches.clearSet, matches.spawns, []);
  }
  findMatches(swapHint) {
    const runs = [];
    for (let r = 0; r < GRID_SIZE; r++) {
      let c = 0;
      while (c < GRID_SIZE) {
        const cell = this.grid[r][c];
        if (!cell) {
          c++;
          continue;
        }
        let end = c + 1;
        while (end < GRID_SIZE && this.grid[r][end]?.color === cell.color) end++;
        if (end - c >= 3) {
          const cells = [];
          for (let k = c; k < end; k++) cells.push({ r, c: k });
          runs.push({ cells, color: cell.color, dir: "h" });
        }
        c = end;
      }
    }
    for (let c = 0; c < GRID_SIZE; c++) {
      let r = 0;
      while (r < GRID_SIZE) {
        const cell = this.grid[r][c];
        if (!cell) {
          r++;
          continue;
        }
        let end = r + 1;
        while (end < GRID_SIZE && this.grid[end][c]?.color === cell.color) end++;
        if (end - r >= 3) {
          const cells = [];
          for (let k = r; k < end; k++) cells.push({ r: k, c });
          runs.push({ cells, color: cell.color, dir: "v" });
        }
        r = end;
      }
    }
    const clearSet = /* @__PURE__ */ new Set();
    const spawns = [];
    if (runs.length === 0) return { clearSet, spawns };
    const visited = new Array(runs.length).fill(false);
    for (let i = 0; i < runs.length; i++) {
      if (visited[i]) continue;
      visited[i] = true;
      const clusterRuns = [runs[i]];
      const clusterKeys = new Set(runs[i].cells.map((p) => `${p.r},${p.c}`));
      let changed = true;
      while (changed) {
        changed = false;
        for (let j = 0; j < runs.length; j++) {
          if (visited[j] || runs[j].color !== runs[i].color) continue;
          if (runs[j].cells.some((p) => clusterKeys.has(`${p.r},${p.c}`))) {
            visited[j] = true;
            clusterRuns.push(runs[j]);
            runs[j].cells.forEach((p) => clusterKeys.add(`${p.r},${p.c}`));
            changed = true;
          }
        }
      }
      clusterKeys.forEach((k) => clearSet.add(k));
      const hasH = clusterRuns.some((x) => x.dir === "h");
      const hasV = clusterRuns.some((x) => x.dir === "v");
      const maxLen = Math.max(...clusterRuns.map((x) => x.cells.length));
      let special = "none";
      if (maxLen >= 5) special = "core";
      else if (hasH && hasV) special = "bomb";
      else if (maxLen === 4) {
        const run4 = clusterRuns.find((x) => x.cells.length === 4);
        special = run4.dir === "h" ? "line_v" : "line_h";
      }
      if (special !== "none") {
        let anchor = null;
        if (swapHint) {
          for (const cand of [
            { r: swapHint.r1, c: swapHint.c1 },
            { r: swapHint.r2, c: swapHint.c2 }
          ]) {
            if (clusterKeys.has(`${cand.r},${cand.c}`)) {
              anchor = cand;
              break;
            }
          }
        }
        if (!anchor) {
          const allPts = Array.from(clusterKeys).map((k) => {
            const [rs, cs] = k.split(",").map(Number);
            return { r: rs, c: cs };
          });
          anchor = allPts[Math.floor(allPts.length / 2)];
        }
        spawns.push({ r: anchor.r, c: anchor.c, color: runs[i].color, special });
      }
    }
    return { clearSet, spawns };
  }
  beginClear(initialSet, spawns, preTriggeredSpecials) {
    const expanded = new Set(initialSet);
    const triggeredSpecials = [...preTriggeredSpecials];
    const processedSpecial = /* @__PURE__ */ new Set();
    let added = true;
    while (added) {
      added = false;
      for (const key of Array.from(expanded)) {
        if (processedSpecial.has(key)) continue;
        const [r, c] = key.split(",").map(Number);
        const cell = this.grid[r]?.[c];
        if (!cell || cell.special === "none") continue;
        processedSpecial.add(key);
        triggeredSpecials.push({ color: cell.color, type: cell.special, row: r, col: c });
        this.audio.playSpecial(cell.special);
        if (cell.special === "line_h") {
          const p1 = this.cellCenter(r, 0);
          const p2 = this.cellCenter(r, GRID_SIZE - 1);
          this.beams.push({ x1: p1.x - 18, y1: p1.y, x2: p2.x + 18, y2: p2.y, color: ELEMENTS[cell.color].glowHex, width: 14, life: 0.28, maxLife: 0.28 });
          for (let cc = 0; cc < GRID_SIZE; cc++) {
            const k = `${r},${cc}`;
            if (!expanded.has(k)) {
              expanded.add(k);
              added = true;
            }
          }
        } else if (cell.special === "line_v") {
          const p1 = this.cellCenter(0, c);
          const p2 = this.cellCenter(GRID_SIZE - 1, c);
          this.beams.push({ x1: p1.x, y1: p1.y - 18, x2: p2.x, y2: p2.y + 18, color: ELEMENTS[cell.color].glowHex, width: 14, life: 0.28, maxLife: 0.28 });
          for (let rr = 0; rr < GRID_SIZE; rr++) {
            const k = `${rr},${c}`;
            if (!expanded.has(k)) {
              expanded.add(k);
              added = true;
            }
          }
        } else if (cell.special === "bomb") {
          const center = this.cellCenter(r, c);
          this.banners.push({ text: "\u7206\u88C2\u7B26!", x: center.x, y: center.y - 10, color: "#ffcf5c", life: 0.75, maxLife: 0.75 });
          for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
              const rr = r + dr;
              const cc = c + dc;
              if (rr >= 0 && rr < GRID_SIZE && cc >= 0 && cc < GRID_SIZE) {
                const k = `${rr},${cc}`;
                if (!expanded.has(k)) {
                  expanded.add(k);
                  added = true;
                }
              }
            }
          }
        } else if (cell.special === "core") {
          const center = this.cellCenter(r, c);
          this.banners.push({ text: "\u7075\u6838\u5171\u9E23!", x: center.x, y: center.y - 10, color: "#f39eff", life: 0.85, maxLife: 0.85 });
          for (let rr = 0; rr < GRID_SIZE; rr++) {
            for (let cc = 0; cc < GRID_SIZE; cc++) {
              if (this.grid[rr][cc]?.color === cell.color) {
                const k = `${rr},${cc}`;
                if (!expanded.has(k)) {
                  expanded.add(k);
                  added = true;
                }
              }
            }
          }
        }
      }
    }
    this.pendingClearSet = expanded;
    this.pendingSpawnQueue = spawns;
    const colorCounts = {
      fire: 0,
      pierce: 0,
      frost: 0,
      lightning: 0,
      spirit: 0
    };
    const origins = [];
    let sumX = 0;
    let sumY = 0;
    let count = 0;
    for (const key of expanded) {
      const [r, c] = key.split(",").map(Number);
      const cell = this.grid[r]?.[c];
      if (!cell) continue;
      colorCounts[cell.color]++;
      cell.flash = 1;
      const p = this.cellCenter(r, c);
      sumX += p.x;
      sumY += p.y;
      count++;
      if (origins.length < 10) origins.push({ x: p.x, y: p.y, color: cell.color });
      for (let i = 0; i < 6; i++) {
        const ang = Math.PI * 2 * i / 6 + Math.random() * 0.5;
        const spd = 45 + Math.random() * 75;
        this.particles.push({
          x: p.x,
          y: p.y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          color: ELEMENTS[cell.color].glowHex,
          size: 3 + Math.random() * 3,
          life: 0.36,
          maxLife: 0.36
        });
      }
    }
    this.audio.playMatch(this.combo);
    if (count > 0 && (this.combo >= 2 || spawns.length > 0)) {
      const cx = sumX / count;
      const cy = sumY / count;
      const label = spawns.length > 0 ? spawns[0].special === "core" ? "\u4E94\u8FDE\xB7\u7075\u6838!" : spawns[0].special === "bomb" ? "\u7206\u88C2\u7B26!" : "\u56DB\u8FDE\xB7\u8D2F\u7A7F\u7BAD!" : `${this.combo}\u8FDE\u51FB!`;
      this.banners.push({
        text: label,
        x: Math.max(55, Math.min(this.boardPx - 55, cx)),
        y: Math.max(24, cy - 8),
        color: this.combo >= 3 ? "#ff9d42" : "#ffe675",
        life: 0.85,
        maxLife: 0.85
      });
    }
    this.onResolve(
      {
        colorCounts,
        specialTriggers: triggeredSpecials,
        combo: this.combo,
        totalCleared: count
      },
      origins
    );
    this.phase = "clearing";
    this.phaseTimer = 0.16;
  }
  finishClearAndCollapse() {
    for (const key of this.pendingClearSet) {
      const [r, c] = key.split(",").map(Number);
      this.grid[r][c] = null;
    }
    for (const sp of this.pendingSpawnQueue) {
      this.grid[sp.r][sp.c] = this.createCell(sp.r, sp.c, sp.color, sp.special);
    }
    this.pendingClearSet.clear();
    this.pendingSpawnQueue = [];
    for (let c = 0; c < GRID_SIZE; c++) {
      let writeR = GRID_SIZE - 1;
      for (let r = GRID_SIZE - 1; r >= 0; r--) {
        const cell = this.grid[r][c];
        if (cell) {
          if (r !== writeR) {
            this.grid[writeR][c] = cell;
            this.grid[r][c] = null;
            cell.row = writeR;
            const p = this.cellCenter(writeR, c);
            cell.targetX = p.x;
            cell.targetY = p.y;
          }
          writeR--;
        }
      }
      let spawnOffset = 1;
      for (let r = writeR; r >= 0; r--) {
        this.grid[r][c] = this.createCell(r, c, this.randomColor(), "none", writeR + 1 + (writeR - r) * 0.25);
        spawnOffset++;
      }
      void spawnOffset;
    }
    this.phase = "falling";
    this.phaseTimer = 0.18;
  }
  checkCascades() {
    const matches = this.findMatches(null);
    if (matches.clearSet.size > 0) {
      this.combo++;
      this.beginClear(matches.clearSet, matches.spawns, []);
      return;
    }
    if (!this.findValidMove()) {
      this.banners.push({
        text: "\u7075\u8109\u91CD\u6392!",
        x: this.boardPx * 0.5,
        y: this.boardPx * 0.5,
        color: "#9ee8ff",
        life: 0.9,
        maxLife: 0.9
      });
      this.shuffleWithoutMatches();
      this.phase = "reshuffling";
      this.phaseTimer = 0.25;
      return;
    }
    this.phase = "idle";
    this.idleTimer = 0;
  }
  shuffleWithoutMatches() {
    const colors = [];
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        colors.push(this.grid[r][c]?.color ?? this.randomColor());
      }
    }
    let attempt = 0;
    while (attempt < 20) {
      for (let i = colors.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [colors[i], colors[j]] = [colors[j], colors[i]];
      }
      let idx = 0;
      for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE; c++) {
          const prevSpecial = this.grid[r][c]?.special ?? "none";
          this.grid[r][c] = this.createCell(r, c, colors[idx++], prevSpecial);
        }
      }
      if (this.findMatches(null).clearSet.size === 0 && this.findValidMove()) {
        return;
      }
      attempt++;
    }
    this.initGrid();
  }
  findValidMove() {
    const testSwap = (r1, c1, r2, c2) => {
      const a = this.grid[r1]?.[c1];
      const b = this.grid[r2]?.[c2];
      if (!a || !b) return false;
      if (a.special === "core" || b.special === "core") return true;
      this.grid[r1][c1] = b;
      this.grid[r2][c2] = a;
      const hasMatch = this.hasLocalMatch(r1, c1) || this.hasLocalMatch(r2, c2);
      this.grid[r1][c1] = a;
      this.grid[r2][c2] = b;
      return hasMatch;
    };
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        if (c + 1 < GRID_SIZE && testSwap(r, c, r, c + 1)) {
          return [
            { r, c },
            { r, c: c + 1 }
          ];
        }
        if (r + 1 < GRID_SIZE && testSwap(r, c, r + 1, c)) {
          return [
            { r, c },
            { r: r + 1, c }
          ];
        }
      }
    }
    return null;
  }
  hasLocalMatch(r, c) {
    const color = this.grid[r][c]?.color;
    if (!color) return false;
    let h = 1;
    for (let cc = c - 1; cc >= 0 && this.grid[r][cc]?.color === color; cc--) h++;
    for (let cc = c + 1; cc < GRID_SIZE && this.grid[r][cc]?.color === color; cc++) h++;
    if (h >= 3) return true;
    let v = 1;
    for (let rr = r - 1; rr >= 0 && this.grid[rr][c]?.color === color; rr--) v++;
    for (let rr = r + 1; rr < GRID_SIZE && this.grid[rr][c]?.color === color; rr++) v++;
    return v >= 3;
  }
  update(dt) {
    this.totalTime += dt;
    const lerpSpeed = Math.min(1, dt * 18);
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        const cell = this.grid[r][c];
        if (!cell) continue;
        cell.x += (cell.targetX - cell.x) * lerpSpeed;
        cell.y += (cell.targetY - cell.y) * lerpSpeed;
        if (this.phase === "clearing" && this.pendingClearSet.has(`${r},${c}`)) {
          cell.scale = Math.max(0.15, cell.scale - dt * 5.2);
          cell.alpha = Math.max(0, cell.alpha - dt * 6);
        } else {
          cell.scale += (1 - cell.scale) * lerpSpeed;
        }
      }
    }
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 120 * dt;
      p.life -= dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }
    for (let i = this.beams.length - 1; i >= 0; i--) {
      this.beams[i].life -= dt;
      if (this.beams[i].life <= 0) this.beams.splice(i, 1);
    }
    for (let i = this.banners.length - 1; i >= 0; i--) {
      this.banners[i].y -= 24 * dt;
      this.banners[i].life -= dt;
      if (this.banners[i].life <= 0) this.banners.splice(i, 1);
    }
    if (this.phase === "idle") {
      if (!this.inputLockedExternal) {
        this.idleTimer += dt;
        if (this.idleTimer > 4.2 && !this.hintPair) {
          this.hintPair = this.findValidMove();
        }
      }
      return;
    }
    this.phaseTimer -= dt;
    if (this.phaseTimer <= 0) {
      if (this.phase === "swapping") {
        this.checkAfterSwap();
      } else if (this.phase === "reverting") {
        this.phase = "idle";
      } else if (this.phase === "clearing") {
        this.finishClearAndCollapse();
      } else if (this.phase === "falling" || this.phase === "reshuffling") {
        this.checkCascades();
      }
    }
  }
  render() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.boardPx, this.boardPx);
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        const x = this.pad + c * this.cellSize;
        const y = this.pad + r * this.cellSize;
        const dark = (r + c) % 2 === 0;
        ctx.fillStyle = dark ? "rgba(16, 11, 8, 0.34)" : "rgba(32, 22, 16, 0.20)";
        ctx.beginPath();
        ctx.roundRect(x + 2, y + 2, this.cellSize - 4, this.cellSize - 4, 7);
        ctx.fill();
        ctx.strokeStyle = "rgba(235, 192, 112, 0.26)";
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }
    if (this.hintPair && this.phase === "idle") {
      const pulse = 0.45 + 0.35 * Math.sin(this.totalTime * 6);
      ctx.save();
      ctx.strokeStyle = `rgba(255, 224, 102, ${pulse})`;
      ctx.lineWidth = 3;
      for (const h of this.hintPair) {
        const x = this.pad + h.c * this.cellSize + 3;
        const y = this.pad + h.r * this.cellSize + 3;
        ctx.beginPath();
        ctx.roundRect(x, y, this.cellSize - 6, this.cellSize - 6, 7);
        ctx.stroke();
      }
      ctx.restore();
    }
    const iconPad = Math.max(3, Math.floor(this.cellSize * 0.08));
    const drawSize = this.cellSize - iconPad * 2;
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        const cell = this.grid[r][c];
        if (!cell) continue;
        const meta = ELEMENTS[cell.color];
        const img = this.gemImages.get(cell.color);
        ctx.save();
        ctx.globalAlpha = cell.alpha;
        ctx.translate(cell.x, cell.y);
        ctx.scale(cell.scale, cell.scale);
        if (cell.special !== "none") {
          const glow = 0.7 + 0.3 * Math.sin(this.totalTime * 7);
          ctx.save();
          ctx.strokeStyle = cell.special === "core" ? "#ffe680" : meta.glowHex;
          ctx.lineWidth = 3;
          ctx.globalAlpha = glow * cell.alpha;
          ctx.beginPath();
          if (cell.special === "bomb") {
            ctx.rect(-drawSize * 0.48, -drawSize * 0.48, drawSize * 0.96, drawSize * 0.96);
          } else {
            ctx.arc(0, 0, drawSize * 0.5, 0, Math.PI * 2);
          }
          ctx.stroke();
          ctx.restore();
        }
        if (img && img.complete && img.naturalWidth > 0) {
          ctx.save();
          ctx.shadowColor = "rgba(0, 0, 0, 0.72)";
          ctx.shadowBlur = 5;
          ctx.shadowOffsetY = 2;
          ctx.drawImage(img, -drawSize * 0.5, -drawSize * 0.5, drawSize, drawSize);
          ctx.restore();
        } else {
          ctx.fillStyle = meta.hex;
          ctx.beginPath();
          ctx.arc(0, 0, drawSize * 0.42, 0, Math.PI * 2);
          ctx.fill();
        }
        if (cell.special === "line_h" || cell.special === "line_v") {
          ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
          ctx.strokeStyle = "#24140c";
          ctx.lineWidth = 2.5;
          const len = drawSize * 0.46;
          ctx.beginPath();
          if (cell.special === "line_h") {
            ctx.moveTo(-len, 0);
            ctx.lineTo(-len + 7, -5);
            ctx.lineTo(-len + 7, 5);
            ctx.closePath();
            ctx.moveTo(len, 0);
            ctx.lineTo(len - 7, -5);
            ctx.lineTo(len - 7, 5);
            ctx.closePath();
          } else {
            ctx.moveTo(0, -len);
            ctx.lineTo(-5, -len + 7);
            ctx.lineTo(5, -len + 7);
            ctx.closePath();
            ctx.moveTo(0, len);
            ctx.lineTo(-5, len - 7);
            ctx.lineTo(5, len - 7);
            ctx.closePath();
          }
          ctx.stroke();
          ctx.fill();
        } else if (cell.special === "bomb") {
          ctx.strokeStyle = "#ffdf70";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(0, 0, drawSize * 0.34, 0, Math.PI * 2);
          ctx.stroke();
        } else if (cell.special === "core") {
          ctx.save();
          ctx.rotate(this.totalTime * 2.5);
          ctx.strokeStyle = "#fff5aa";
          ctx.lineWidth = 2.5;
          const s = drawSize * 0.36;
          ctx.strokeRect(-s * 0.7, -s * 0.7, s * 1.4, s * 1.4);
          ctx.rotate(Math.PI / 4);
          ctx.strokeRect(-s * 0.7, -s * 0.7, s * 1.4, s * 1.4);
          ctx.restore();
        }
        ctx.restore();
      }
    }
    if (this.selected) {
      const x = this.pad + this.selected.c * this.cellSize + 3;
      const y = this.pad + this.selected.r * this.cellSize + 3;
      ctx.save();
      ctx.fillStyle = "rgba(255, 232, 128, 0.18)";
      ctx.strokeStyle = "#fff29e";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(x, y, this.cellSize - 6, this.cellSize - 6, 8);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    for (const b of this.beams) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, b.life / b.maxLife);
      ctx.strokeStyle = b.color;
      ctx.lineWidth = b.width;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(b.x1, b.y1);
      ctx.lineTo(b.x2, b.y2);
      ctx.stroke();
      ctx.restore();
    }
    for (const p of this.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    for (const b of this.banners) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, b.life / b.maxLife * 1.5);
      ctx.font = 'bold 17px "LilitaOne", "WenQuanYi Zen Hei", sans-serif';
      ctx.textAlign = "center";
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#201008";
      ctx.strokeText(b.text, b.x, b.y);
      ctx.fillStyle = b.color;
      ctx.fillText(b.text, b.x, b.y);
      ctx.restore();
    }
  }
};

// src/ui/hud.ts
var ELEM_SKILLS = ["fire", "pierce", "frost", "lightning"];
var HudController = class {
  hudStage = document.getElementById("hud-stage");
  hudGold = document.getElementById("hud-gold");
  hudScore = document.getElementById("hud-score");
  hudHpText = document.getElementById("hud-hp-text");
  hudHpFill = document.getElementById("hud-hp-fill");
  hudBuffLine = document.getElementById("hud-buff-line");
  hudCombo = document.getElementById("hud-combo");
  btnUltimate = document.getElementById("btn-ultimate");
  ultLabel = document.getElementById("ult-label");
  ultFill = document.getElementById("ult-fill");
  battleBanner = document.getElementById("battle-banner");
  skillBar = document.getElementById("skill-bar");
  garrisonBar = document.getElementById("garrison-bar");
  titleScreen = document.getElementById("title-screen");
  titleBest = document.getElementById("title-best");
  upgradeModal = document.getElementById("upgrade-modal");
  upgradeList = document.getElementById("upgrade-list");
  routeModal = document.getElementById("route-modal");
  routeList = document.getElementById("route-list");
  pauseModal = document.getElementById("pause-modal");
  pauseTitle = document.getElementById("pause-title");
  pauseBody = document.getElementById("pause-body");
  endModal = document.getElementById("end-modal");
  endBadge = document.getElementById("end-badge");
  endTitle = document.getElementById("end-title");
  endDesc = document.getElementById("end-desc");
  endStats = document.getElementById("end-stats");
  wingHeroStats = document.getElementById("wing-hero-stats");
  wingElemGuide = document.getElementById("wing-elem-guide");
  wingGoldBadge = document.getElementById("wing-gold-badge");
  wingTroops = document.getElementById("wing-troops");
  wingRouteMap = document.getElementById("wing-route-map");
  wingNodeProgress = document.getElementById("wing-node-progress");
  wingModCount = document.getElementById("wing-mod-count");
  wingModList = document.getElementById("wing-mod-list");
  btnMute = document.getElementById("btn-mute");
  skillSlots = /* @__PURE__ */ new Map();
  troopButtons = /* @__PURE__ */ new Map();
  onUpgradeTroop;
  constructor(onUpgradeTroop, onCastSkill) {
    this.onUpgradeTroop = onUpgradeTroop;
    this.buildSkillBar(onCastSkill);
    this.buildGarrisonBar(onUpgradeTroop);
    this.renderElementGuide();
  }
  buildSkillBar(onCastSkill) {
    this.skillBar.innerHTML = "";
    for (const c of ELEM_SKILLS) {
      const el = ELEMENTS[c];
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "skill-slot";
      btn.innerHTML = `
        <div class="skill-top">
          <span style="color:${el.glowHex};">${el.skillShort}</span>
          <span class="skill-pct">0%</span>
        </div>
        <div class="skill-meter">
          <div class="skill-fill" style="width:0%; background:${el.glowHex};"></div>
        </div>
      `;
      btn.addEventListener("click", () => onCastSkill(c));
      this.skillBar.appendChild(btn);
      this.skillSlots.set(c, {
        btn,
        pct: btn.querySelector(".skill-pct"),
        fill: btn.querySelector(".skill-fill")
      });
    }
  }
  buildGarrisonBar(onUpgradeTroop) {
    this.garrisonBar.innerHTML = "";
    for (const type of TROOP_TYPES) {
      const arch = TROOP_ARCHETYPES[type];
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "troop-btn";
      btn.innerHTML = `
        <div class="troop-info">
          <span class="troop-lv">${arch.icon} ${arch.name.replace("\u5C71\u95E8", "").replace("\u94C1\u76FE", "\u76FE\u536B")} Lv.1</span>
          <span class="troop-hp" style="font-size:9px; color:#9cecb8;">HP 100%</span>
        </div>
        <span class="troop-cost-pill">\u{1F4B0}${arch.baseCost}</span>
      `;
      btn.addEventListener("click", () => onUpgradeTroop(type));
      this.garrisonBar.appendChild(btn);
      this.troopButtons.set(type, {
        btn,
        lvEl: btn.querySelector(".troop-lv"),
        hpEl: btn.querySelector(".troop-hp"),
        costEl: btn.querySelector(".troop-cost-pill")
      });
    }
  }
  renderElementGuide() {
    this.wingElemGuide.innerHTML = GEM_COLORS.map((c) => {
      const el = ELEMENTS[c];
      return `
        <div class="elem-row">
          <img class="elem-icon-sm" src="${el.iconPath}" alt="${el.name}" />
          <div>
            <div style="font-weight:700; color:${el.glowHex};">${el.name} \u2192 ${el.skillName}</div>
            <div style="color:#d6c2a2; font-size:11px;">${el.summary}</div>
          </div>
        </div>
      `;
    }).join("");
  }
  setTitleVisible(visible, bestScore, victories) {
    this.titleScreen.classList.toggle("open", visible);
    this.titleBest.textContent = bestScore > 0 || victories > 0 ? `\u6700\u9AD8\u6218\u529F\uFF1A${bestScore} \xB7 \u5B88\u95E8\u51EF\u65CB\uFF1A${victories} \u6B21` : "\u56DB\u8FDE\u3010\u8D2F\u7A7F\u7BAD\u3011\xB7 T/L\u3010\u7206\u88C2\u7B26\u3011\xB7 \u4E94\u8FDE\u3010\u7075\u6838\u3011\xB7 \u6EE1\u80FD\u81EA\u52A8\u89E6\u53D1\u7EDD\u6280";
  }
  setMuteIcon(muted) {
    this.btnMute.textContent = muted ? "\u266A\u5173" : "\u266A\u5F00";
  }
  getSkillTargetPos(color) {
    const el = color === "spirit" ? this.btnUltimate : this.skillSlots.get(color)?.btn;
    if (!el) return null;
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return null;
    return { x: r.left + r.width * 0.5, y: r.top + r.height * 0.5 };
  }
  flashSkillSlot(color) {
    const el = color === "spirit" ? this.btnUltimate : this.skillSlots.get(color)?.btn;
    if (!el) return;
    el.classList.remove("energy-hit");
    void el.offsetWidth;
    el.classList.add("energy-hit");
  }
  setBanner(text) {
    if (!text) {
      this.battleBanner.style.display = "none";
      return;
    }
    this.battleBanner.textContent = text;
    this.battleBanner.style.display = "block";
  }
  sync(combat) {
    const node = combat.getCurrentNode();
    this.hudStage.textContent = `${node.name} | \u6CE2\u6B21 ${combat.waveIndex + 1}/${node.waves.length}`;
    this.hudGold.textContent = `\u{1F4B0} ${combat.gold}`;
    this.hudScore.textContent = `\u6218\u529F ${combat.score}`;
    this.hudHpText.textContent = `${Math.ceil(combat.heroHp)} / ${combat.heroMaxHp}`;
    this.hudHpFill.style.width = `${Math.max(0, combat.heroHp / combat.heroMaxHp * 100)}%`;
    const ultPct = Math.min(100, Math.floor(combat.ultEnergy));
    this.ultFill.style.width = `${ultPct}%`;
    const ready = combat.canCastUltimate();
    this.btnUltimate.classList.toggle("ready", ready);
    if (combat.ultActiveTimer > 0) {
      this.ultLabel.textContent = `\u5B88\u5C71\u4E4B\u5FD7 (${combat.ultActiveTimer.toFixed(1)}s)`;
    } else if (ready) {
      this.ultLabel.textContent = "\u91CA\u653E\u5965\u4E49 \xB7 \u5B88\u5C71\u4E4B\u5FD7!";
    } else {
      this.ultLabel.textContent = `\u5965\u4E49\xB7\u5B88\u5C71\u4E4B\u5FD7 (${ultPct}%)`;
    }
    for (const c of ELEM_SKILLS) {
      const slot = this.skillSlots.get(c);
      const sk = combat.skills[c];
      if (!slot || !sk) continue;
      const pct = Math.min(100, Math.floor(sk.energy));
      slot.pct.textContent = sk.flashTimer > 0 ? "\u91CA\u653E!" : `${pct}%`;
      slot.fill.style.width = `${pct}%`;
      slot.btn.classList.toggle("ready", sk.ready);
      slot.btn.classList.toggle("casting", sk.flashTimer > 0);
    }
    for (const type of TROOP_TYPES) {
      const ui = this.troopButtons.get(type);
      const tr = combat.troops[type];
      const arch = TROOP_ARCHETYPES[type];
      if (!ui || !tr) continue;
      const shortName = arch.name.replace("\u5C71\u95E8", "").replace("\u94C1\u76FE\u5B88\u536B", "\u76FE\u536B");
      ui.lvEl.textContent = `${arch.icon} ${shortName} Lv.${tr.level}${tr.squadSize > 1 ? `\xD7${tr.squadSize}` : ""}`;
      if (tr.hp <= 0) {
        ui.hpEl.textContent = `\u4F11\u6574 ${Math.ceil(tr.respawnTimer)}s`;
        ui.hpEl.style.color = "#ff9880";
      } else {
        const hpPct = Math.round(tr.hp / tr.maxHp * 100);
        ui.hpEl.textContent = `HP ${hpPct}%`;
        ui.hpEl.style.color = hpPct > 45 ? "#9cecb8" : "#ffd27a";
      }
      if (tr.level >= tr.maxLevel) {
        ui.costEl.textContent = "\u6EE1\u7EA7";
        ui.btn.classList.remove("affordable");
        ui.btn.classList.add("locked");
      } else {
        const cost = getTroopUpgradeCost(type, tr.level);
        const canBuy = combat.gold >= cost;
        ui.costEl.textContent = `\u{1F4B0}${cost}`;
        ui.btn.classList.toggle("affordable", canBuy);
        ui.btn.classList.toggle("locked", !canBuy);
      }
    }
    this.hudCombo.textContent = combat.currentCombo > 1 ? `\u8FDE\u51FB x${combat.currentCombo}!` : `\u6700\u9AD8\u8FDE\u51FB x${combat.maxCombo}`;
    if (combat.ultActiveTimer > 0) {
      this.hudBuffLine.textContent = `\u5965\u4E49\u5F3A\u5316\u4E2D\uFF1A\u5168\u4F24\u5BB3 +45% \xB7 \u5B88\u519B\u5DF2\u91CD\u632F\uFF01`;
    } else {
      const affordableCount = TROOP_TYPES.filter(
        (t) => combat.troops[t].level < combat.troops[t].maxLevel && combat.gold >= getTroopUpgradeCost(t, combat.troops[t].level)
      ).length;
      if (affordableCount > 0) {
        this.hudBuffLine.textContent = `\u{1F4B0} \u91D1\u5E01\u5145\u8DB3\uFF01\u70B9\u51FB\u4E0B\u65B9\u5175\u79CD\u53EF\u7ACB\u5373\u5347\u7EA7\u9A7B\u5B88\u5175\u56E2\uFF01`;
      } else {
        this.hudBuffLine.textContent = "\u4E09\u6D88\u5145\u80FD\u82F1\u96C4\u6280\u80FD \xB7 \u6740\u602A\u5F97\u91D1\u5E01\u5347\u7EA7\u5B88\u519B";
      }
    }
    const atkEff = Math.round(combat.baseAtk * combat.modifiers.atkMult);
    this.wingHeroStats.innerHTML = `
      <div>\u81EA\u52A8\u666E\u653B\u7BAD\u4F24\uFF1A<b style="color:#ffd866;">${atkEff}</b> \xB7 \u6280\u80FD\u5145\u80FD\uFF1A<b style="color:#7ef5a6;">${Math.round(combat.modifiers.skillChargeMult * 100)}%</b></div>
      <div>\u91D1\u5E01\u6536\u76CA\u500D\u7387\uFF1A${Math.round(combat.modifiers.goldMult * 100)}% \xB7 \u96F7\u9706\u5F39\u5C04\uFF1A${combat.modifiers.lightningBounces} \u6B21</div>
      <div>\u706B\u4F24\uFF1A${Math.round(combat.modifiers.fireDmgMult * 100)}% \xB7 \u7A7F\u6797\uFF1A${Math.round(combat.modifiers.pierceDmgMult * 100)}% \xB7 \u5BD2\u971C\uFF1A${Math.round(combat.modifiers.frostDmgMult * 100)}%</div>
    `;
    this.wingGoldBadge.textContent = `\u{1F4B0} ${combat.gold}`;
    this.wingTroops.innerHTML = "";
    for (const t of TROOP_TYPES) {
      const tr = combat.troops[t];
      const arch = TROOP_ARCHETYPES[t];
      const cost = getTroopUpgradeCost(t, tr.level);
      const atkTotal = Math.round(tr.atk * tr.squadSize * combat.modifiers.troopAtkMult);
      const canBuy = tr.level < tr.maxLevel && combat.gold >= cost;
      const row = document.createElement("button");
      row.type = "button";
      row.style.cssText = "width:100%; display:flex; justify-content:space-between; align-items:center; padding:5px 4px; background:transparent; border:none; border-bottom:1px solid rgba(255,255,255,0.08); color:inherit; font-family:inherit; text-align:left; cursor:pointer;";
      row.innerHTML = `
        <div>
          <b style="color:#ffe28a;">${arch.icon} ${tr.name} Lv.${tr.level}</b> <span style="color:#9cecb8;">(\xD7${tr.squadSize}\u4EBA)</span>
          <div style="font-size:11px; color:#d6c2a2;">\u751F\u547D ${Math.ceil(tr.hp)}/${tr.maxHp} \xB7 \u653B\u51FB ${atkTotal}</div>
        </div>
        <span style="font-size:11px; padding:2px 7px; border-radius:999px; border:1px solid ${canBuy ? "#ffe066" : "rgba(255,255,255,0.18)"}; background:${canBuy ? "#7a4d09" : "rgba(0,0,0,0.3)"}; color:${canBuy ? "#fff3c4" : "#9c8b76"};">${tr.level >= tr.maxLevel ? "\u6EE1\u7EA7" : `\u5347\u7EA7 \u{1F4B0}${cost}`}</span>
      `;
      row.addEventListener("click", () => this.onUpgradeTroop(t));
      this.wingTroops.appendChild(row);
    }
    this.wingNodeProgress.textContent = `\u5DF2\u7834 ${combat.nodesCleared}/4 \u5173`;
    const orderedIds = [0, 1, 2, 3, 4];
    this.wingRouteMap.innerHTML = orderedIds.map((id) => {
      const n = CHAPTER_NODES[id];
      const isCurr = id === combat.nodeId;
      const prefix = isCurr ? "\u25B6 " : "\u2022 ";
      const color = isCurr ? "#ffd866" : "#bda888";
      return `<div style="color:${color}; font-weight:${isCurr ? "700" : "400"};">${prefix}${n.name} (${n.kind === "boss" ? "\u9996\u9886" : n.kind === "elite" ? "\u7CBE\u82F1" : n.kind === "camp" ? "\u4F11\u6574" : "\u666E\u901A"})</div>`;
    }).join("");
    this.wingModCount.textContent = `${combat.activeUpgrades.length}`;
    if (combat.activeUpgrades.length === 0) {
      this.wingModList.innerHTML = '<div style="color:#bda888;">\u901A\u5173\u6218\u6597\u8282\u70B9\u540E\u53EF\u4E09\u9009\u4E00\u83B7\u53D6\u5F3A\u5316\u3002</div>';
    } else {
      this.wingModList.innerHTML = combat.activeUpgrades.map((u) => {
        const b = BUILD_LABELS[u.build];
        return `
            <div class="active-mod-chip">
              <div style="font-weight:700; color:${b.color};">${u.name} <span style="font-size:10px; opacity:0.8;">[${u.rarity}]</span></div>
              <div style="font-size:11px; color:#e6d5b8;">${u.desc}</div>
            </div>
          `;
      }).join("");
    }
  }
  showUpgradeChoices(choices, combat, audio, onPick) {
    const buildSummary = combat.getActiveBuildsSummary();
    this.upgradeList.innerHTML = "";
    for (const u of choices) {
      const b = BUILD_LABELS[u.build];
      const synergyCount = buildSummary[u.build] || 0;
      const rarityColor = u.rarity === "\u53F2\u8BD7" ? "#e78cff" : u.rarity === "\u7A00\u6709" ? "#6ad1ff" : "#c8b490";
      const card = document.createElement("button");
      card.type = "button";
      card.className = "upgrade-card";
      card.innerHTML = `
        <div class="upgrade-head">
          <span class="upgrade-name">${u.name}</span>
          <span class="rarity-badge" style="color:${rarityColor};">${u.rarity} \xB7 ${b.title}</span>
        </div>
        <div class="upgrade-desc">${u.desc}</div>
        <div class="upgrade-meta">
          <span>\u89E6\u53D1\uFF1A${u.trigger}</span>
          ${synergyCount > 0 ? `<span class="synergy-hint">\u6D41\u6D3E\u5171\u9E23 \xD7${synergyCount}</span>` : ""}
        </div>
      `;
      card.addEventListener("click", () => {
        audio.playClick();
        this.upgradeModal.classList.remove("open");
        onPick(u);
      });
      this.upgradeList.appendChild(card);
    }
    this.upgradeModal.classList.add("open");
  }
  showRouteChoices(nextNodes, audio, onPick) {
    this.routeList.innerHTML = "";
    for (const n of nextNodes) {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "upgrade-card";
      const tagColor = n.kind === "elite" ? "#ff915c" : "#6ee7a8";
      card.innerHTML = `
        <div class="upgrade-head">
          <span class="upgrade-name">${n.name}</span>
          <span class="rarity-badge" style="color:${tagColor};">${n.sceneTag}</span>
        </div>
        <div class="upgrade-desc">${n.description}</div>
      `;
      card.addEventListener("click", () => {
        audio.playClick();
        this.routeModal.classList.remove("open");
        onPick(n);
      });
      this.routeList.appendChild(card);
    }
    this.routeModal.classList.add("open");
  }
  showPauseOrGuide(mode, combat) {
    this.pauseTitle.textContent = mode === "guide" ? "\u6280\u80FD\u4E0E\u5B88\u519B\u56FE\u9274" : "\u6218\u5C40\u6682\u505C";
    const elemHtml = GEM_COLORS.map((c) => {
      const el = ELEMENTS[c];
      return `<div style="margin-bottom:4px;"><b style="color:${el.glowHex};">${el.name} \u2192 ${el.skillName}\uFF1A</b>${el.summary}</div>`;
    }).join("");
    const troopHtml = TROOP_TYPES.map((t) => {
      const arch = TROOP_ARCHETYPES[t];
      const tr = combat.troops[t];
      return `<div style="margin-bottom:3px;"><b style="color:#ffd866;">${arch.icon} ${tr.name} Lv.${tr.level}\uFF1A</b>${arch.desc}</div>`;
    }).join("");
    const modsHtml = combat.activeUpgrades.length > 0 ? combat.activeUpgrades.map((u) => `<div>\u2022 <b>${u.name}</b>\uFF1A${u.desc}</div>`).join("") : '<div style="color:#bca78a;">\u6682\u672A\u83B7\u5F97\u5F3A\u5316</div>';
    this.pauseBody.innerHTML = `
      <div style="margin-bottom:6px; color:#f2c86b; font-weight:700;">\u4E09\u6D88\u5145\u80FD\u82F1\u96C4\u6280\u80FD</div>
      ${elemHtml}
      <div style="margin:6px 0 8px 0; color:#f2c86b; font-weight:700;">\u5C71\u95E8\u9A7B\u5B88\u5175\u79CD\uFF08\u5F53\u524D\u91D1\u5E01\uFF1A\u{1F4B0}${combat.gold}\uFF09</div>
      ${troopHtml}
      <div style="margin:6px 0 4px 0; color:#f2c86b; font-weight:700;">\u5DF2\u83B7\u5F3A\u5316 (${combat.activeUpgrades.length})</div>
      ${modsHtml}
    `;
    this.pauseModal.classList.add("open");
  }
  hidePause() {
    this.pauseModal.classList.remove("open");
  }
  showGameOver(victory, combat, bestScore) {
    this.endBadge.textContent = victory ? "\u5C71\u95E8\u91CD\u5F52\u5B89\u5B81" : "\u4E91\u5CAD\u9632\u7EBF\u544A\u7834";
    this.endBadge.style.background = victory ? "#1e6262" : "#9b2219";
    this.endTitle.textContent = victory ? "\u65A9\u5C06\u51EF\u65CB\uFF01" : "\u60DC\u8D25\u5C71\u95E8";
    this.endDesc.textContent = victory ? "\u77F3\u5F26\u643A\u5C71\u95E8\u5B88\u519B\u51FB\u6E83\u8D64\u5CA9\u5C06\u519B\u4E0E\u5996\u517D\u5927\u519B\uFF0C\u5B88\u4F4F\u4E86\u4E91\u5CAD\u7075\u8109\uFF01" : "\u654C\u519B\u653B\u52BF\u51F6\u731B\uFF0C\u5408\u7406\u5229\u7528\u91D1\u5E01\u5347\u7EA7\u5175\u79CD\u4E0E\u4E09\u6D88\u6280\u80FD\u8FDE\u643A\u518D\u6765\u6311\u6218\uFF01";
    this.endStats.innerHTML = `
      <div>\u672C\u5C40\u6218\u529F\uFF1A<b style="color:#ffd866;">${combat.score}</b>\uFF08\u5386\u53F2\u6700\u9AD8\uFF1A${bestScore}\uFF09 \xB7 \u7D2F\u8BA1\u91D1\u5E01\uFF1A\u{1F4B0}${combat.totalGoldEarned}</div>
      <div>\u63A8\u8FDB\u8282\u70B9\uFF1A${combat.nodesCleared} \u5173 \xB7 \u6700\u9AD8\u8FDE\u51FB\uFF1Ax${combat.maxCombo}</div>
      <div>\u5175\u79CD\u7B49\u7EA7\uFF1A\u77DB\u5175Lv.${combat.troops.spearman.level} \xB7 \u5F29\u624BLv.${combat.troops.crossbow.level} \xB7 \u76FE\u536BLv.${combat.troops.shield.level}</div>
      <div>\u6D41\u6D3E\u5F3A\u5316\uFF1A${combat.activeUpgrades.map((u) => u.name).join("\u3001") || "\u65E0"}</div>
    `;
    this.endModal.classList.add("open");
  }
  hideEndModal() {
    this.endModal.classList.remove("open");
  }
  hideModals() {
    this.upgradeModal.classList.remove("open");
    this.routeModal.classList.remove("open");
    this.pauseModal.classList.remove("open");
    this.endModal.classList.remove("open");
  }
};

// src/main.ts
async function bootstrap() {
  const battleCanvas = document.getElementById("battle-canvas");
  const battleOverlay = document.getElementById("battle-overlay");
  const boardCanvas = document.getElementById("board-canvas");
  const fxCanvas = document.getElementById("fx-overlay-canvas");
  const audio = new AudioSystem(false);
  let lifetime = { schemaVersion: 1, bestScore: 0, victories: 0, muted: false };
  let screen = "title";
  let pausedFrom = "playing";
  let combat;
  let hud;
  const bf = new Battlefield3D(battleCanvas, battleOverlay, (enemyId) => {
    if (screen === "playing") {
      combat.setFocusTarget(enemyId);
    }
  });
  const energyLink = new EnergyLinkFX(fxCanvas);
  const board = new Match3Board(boardCanvas, audio, (res, origins) => {
    if (screen === "playing") {
      energyLink.spawnMatchLinks(
        origins,
        boardCanvas,
        (c) => hud.getSkillTargetPos(c),
        () => bf.getHeroScreenPos(),
        (c) => hud.flashSkillSlot(c),
        (c) => bf.triggerHeroChargePulse(c)
      );
      combat.resolveMatch(res);
    }
  });
  hud = new HudController(
    (troopType) => {
      audio.unlock();
      if (screen === "playing") {
        combat.upgradeTroop(troopType);
        syncWindowGame();
      }
    },
    (color) => {
      audio.unlock();
      if (screen === "playing") {
        combat.castHeroSkill(color);
        syncWindowGame();
      }
    }
  );
  combat = new CombatSystem(bf, audio, {
    onHudUpdate: () => {
      hud.sync(combat);
      syncWindowGame();
    },
    onOfferUpgrades: (choices) => {
      screen = "upgrade";
      board.setExternalLock(true);
      syncWindowGame();
      hud.showUpgradeChoices(choices, combat, audio, (picked) => {
        screen = "playing";
        board.setExternalLock(false);
        combat.applyUpgradeAndAdvance(picked);
        syncWindowGame();
      });
    },
    onOfferRoute: (nextNodes) => {
      screen = "route";
      board.setExternalLock(true);
      syncWindowGame();
      hud.showRouteChoices(nextNodes, audio, (pickedNode) => {
        screen = "playing";
        board.setExternalLock(false);
        combat.enterNode(pickedNode.id);
        syncWindowGame();
      });
    },
    onGameOver: (victory) => {
      screen = "gameover";
      board.setExternalLock(true);
      if (combat.score > lifetime.bestScore) lifetime.bestScore = combat.score;
      if (victory) lifetime.victories++;
      void saveLifetimeSave(lifetime);
      syncWindowGame();
      hud.showGameOver(victory, combat, lifetime.bestScore);
    },
    onBanner: (text) => {
      hud.setBanner(text);
    }
  });
  const btnStart = document.getElementById("btn-start");
  let lastStartAt = 0;
  const startNewRun = () => {
    const now = performance.now();
    if (screen === "playing" && now - lastStartAt < 250) return;
    lastStartAt = now;
    if (btnStart) btnStart.textContent = "\u5F00\u59CB\u5B88\u95E8\u51FA\u5F81";
    window.__pfPendingStart = false;
    screen = "playing";
    hud.hideModals();
    hud.setTitleVisible(false, lifetime.bestScore, lifetime.victories);
    board.initGrid();
    board.setExternalLock(false);
    combat.startNewRun();
    hud.sync(combat);
    syncWindowGame();
    audio.unlock();
    audio.playClick();
  };
  btnStart?.addEventListener("click", startNewRun);
  document.getElementById("btn-play-again")?.addEventListener("click", startNewRun);
  document.getElementById("btn-restart-pause")?.addEventListener("click", startNewRun);
  document.getElementById("btn-ultimate").addEventListener("click", () => {
    audio.unlock();
    if (screen === "playing") {
      combat.castUltimate();
      syncWindowGame();
    }
  });
  document.getElementById("btn-mute").addEventListener("click", () => {
    audio.unlock();
    const next = !audio.isMuted();
    audio.setMuted(next);
    lifetime.muted = next;
    hud.setMuteIcon(next);
    void saveLifetimeSave(lifetime);
  });
  const togglePause = (mode = "pause") => {
    audio.unlock();
    audio.playClick();
    if (screen === "playing") {
      pausedFrom = screen;
      screen = "paused";
      board.setExternalLock(true);
      hud.showPauseOrGuide(mode, combat);
      syncWindowGame();
    } else if (screen === "paused") {
      screen = pausedFrom;
      board.setExternalLock(false);
      hud.hidePause();
      syncWindowGame();
    }
  };
  document.getElementById("btn-pause").addEventListener("click", () => togglePause("pause"));
  document.getElementById("btn-guide").addEventListener("click", () => togglePause("guide"));
  document.getElementById("btn-resume").addEventListener("click", () => {
    if (screen === "paused") togglePause("pause");
  });
  window.addEventListener("keydown", (ev) => {
    if (ev.code === "Enter" && screen === "title") {
      ev.preventDefault();
      startNewRun();
    } else if (ev.code === "Space" && screen === "playing") {
      ev.preventDefault();
      audio.unlock();
      combat.castUltimate();
      syncWindowGame();
    } else if (ev.code === "Escape" && (screen === "playing" || screen === "paused")) {
      togglePause("pause");
    } else if (ev.code === "KeyM") {
      const next = !audio.isMuted();
      audio.setMuted(next);
      lifetime.muted = next;
      hud.setMuteIcon(next);
    }
  });
  const handleResize = () => {
    bf.resize();
    board.resize();
    energyLink.resize();
  };
  window.addEventListener("resize", handleResize);
  requestAnimationFrame(handleResize);
  void loadLifetimeSave().then((loaded) => {
    lifetime = loaded;
    audio.setMuted(lifetime.muted);
    hud.setMuteIcon(lifetime.muted);
    if (screen === "title") {
      hud.setTitleVisible(true, lifetime.bestScore, lifetime.victories);
    }
  });
  registerAutoSave(() => lifetime);
  board.setExternalLock(true);
  hud.setTitleVisible(true, lifetime.bestScore, lifetime.victories);
  hud.sync(combat);
  function stepSimulation(dt) {
    board.update(dt);
    energyLink.update(dt);
    if (screen === "playing") {
      combat.update(dt);
    }
    bf.syncEnemies(combat.enemies, combat.getTroopList(), combat.focusEnemyId, combat.ultActiveTimer, dt);
  }
  function syncWindowGame() {
    const node = combat.getCurrentNode();
    window.game = {
      state: {
        screen,
        score: combat.score,
        gold: combat.gold,
        lives: combat.heroHp,
        maxHp: combat.heroMaxHp,
        ultEnergy: Math.round(combat.ultEnergy),
        nodeIndex: combat.nodeId,
        nodeName: node.name,
        waveIndex: combat.waveIndex,
        totalWaves: node.waves.length,
        combo: combat.currentCombo,
        maxCombo: combat.maxCombo,
        enemiesAlive: combat.enemies.filter((e) => e.hp > 0).length,
        victory: screen === "gameover" && combat.heroHp > 0,
        troopLevels: {
          spearman: combat.troops.spearman.level,
          crossbow: combat.troops.crossbow.level,
          shield: combat.troops.shield.level
        },
        skillEnergies: {
          fire: Math.round(combat.skills.fire.energy),
          pierce: Math.round(combat.skills.pierce.energy),
          frost: Math.round(combat.skills.frost.energy),
          lightning: Math.round(combat.skills.lightning.energy),
          spirit: Math.round(combat.skills.spirit.energy)
        },
        player: {
          x: HERO_POS.x,
          y: HERO_POS.y,
          z: HERO_POS.z,
          hp: combat.heroHp,
          ultReady: combat.canCastUltimate()
        }
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds / (1 / 60)));
        const stepDt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          stepSimulation(Math.min(0.05, stepDt));
        }
        syncWindowGame();
      },
      pause() {
        if (screen === "playing") togglePause("pause");
      },
      resume() {
        if (screen === "paused") togglePause("pause");
      },
      startNewRun,
      forceMatchTest() {
        return board.triggerHintMove();
      },
      upgradeTroopTest(type) {
        return combat.upgradeTroop(type);
      },
      castSkillTest(color) {
        return combat.castHeroSkill(color);
      }
    };
  }
  syncWindowGame();
  window.__pfAppReady = true;
  if (window.__pfPendingStart) {
    startNewRun();
  }
  const timer = new THREE3.Timer();
  let renderErrorLogged = false;
  function animate(now) {
    timer.update(now);
    const dt = Math.min(0.05, Math.max(1e-3, timer.getDelta()));
    try {
      stepSimulation(dt);
      bf.render();
      board.render();
      energyLink.render();
    } catch (err) {
      if (!renderErrorLogged) {
        renderErrorLogged = true;
        console.error("Frame error:", err);
      }
    }
    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);
}
if (document.readyState === "loading") {
  window.addEventListener("DOMContentLoaded", () => {
    void bootstrap();
  });
} else {
  void bootstrap();
}
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vc3JjL21haW4udHMiLCAiLi4vc3JjL3BsYXRmb3JtLnRzIiwgIi4uL3NyYy9zeXN0ZW1zL2F1ZGlvLnRzIiwgIi4uL3NyYy9zeXN0ZW1zL2JhdHRsZWZpZWxkM2QudHMiLCAiLi4vc3JjL2RhdGEvY29udGVudC50cyIsICIuLi9zcmMvc3lzdGVtcy9jb21iYXQudHMiLCAiLi4vc3JjL3N5c3RlbXMvZW5lcmd5TGluay50cyIsICIuLi9zcmMvc3lzdGVtcy9tYXRjaDMudHMiLCAiLi4vc3JjL3VpL2h1ZC50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiaW1wb3J0ICogYXMgVEhSRUUgZnJvbSAndGhyZWUnO1xuaW1wb3J0IHtcbiAgTGlmZXRpbWVTYXZlLFxuICBsb2FkTGlmZXRpbWVTYXZlLFxuICByZWdpc3RlckF1dG9TYXZlLFxuICBzYXZlTGlmZXRpbWVTYXZlLFxufSBmcm9tICcuL3BsYXRmb3JtJztcbmltcG9ydCB7IEF1ZGlvU3lzdGVtIH0gZnJvbSAnLi9zeXN0ZW1zL2F1ZGlvJztcbmltcG9ydCB7IEJhdHRsZWZpZWxkM0QsIEhFUk9fUE9TIH0gZnJvbSAnLi9zeXN0ZW1zL2JhdHRsZWZpZWxkM2QnO1xuaW1wb3J0IHsgQ29tYmF0U3lzdGVtIH0gZnJvbSAnLi9zeXN0ZW1zL2NvbWJhdCc7XG5pbXBvcnQgeyBFbmVyZ3lMaW5rRlggfSBmcm9tICcuL3N5c3RlbXMvZW5lcmd5TGluayc7XG5pbXBvcnQgeyBNYXRjaDNCb2FyZCB9IGZyb20gJy4vc3lzdGVtcy9tYXRjaDMnO1xuaW1wb3J0IHsgR2VtQ29sb3IsIFNjcmVlblN0YXRlLCBTdGFnZU5vZGUsIFRyb29wVHlwZSwgVXBncmFkZURlZiB9IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgSHVkQ29udHJvbGxlciB9IGZyb20gJy4vdWkvaHVkJztcblxuYXN5bmMgZnVuY3Rpb24gYm9vdHN0cmFwKCk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBiYXR0bGVDYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYmF0dGxlLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICBjb25zdCBiYXR0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2JhdHRsZS1vdmVybGF5JykgYXMgSFRNTEVsZW1lbnQ7XG4gIGNvbnN0IGJvYXJkQ2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2JvYXJkLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICBjb25zdCBmeENhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmeC1vdmVybGF5LWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuXG4gIGNvbnN0IGF1ZGlvID0gbmV3IEF1ZGlvU3lzdGVtKGZhbHNlKTtcbiAgbGV0IGxpZmV0aW1lOiBMaWZldGltZVNhdmUgPSB7IHNjaGVtYVZlcnNpb246IDEsIGJlc3RTY29yZTogMCwgdmljdG9yaWVzOiAwLCBtdXRlZDogZmFsc2UgfTtcblxuICBsZXQgc2NyZWVuOiBTY3JlZW5TdGF0ZSA9ICd0aXRsZSc7XG4gIGxldCBwYXVzZWRGcm9tOiBTY3JlZW5TdGF0ZSA9ICdwbGF5aW5nJztcblxuICBsZXQgY29tYmF0ITogQ29tYmF0U3lzdGVtO1xuICBsZXQgaHVkITogSHVkQ29udHJvbGxlcjtcblxuICBjb25zdCBiZiA9IG5ldyBCYXR0bGVmaWVsZDNEKGJhdHRsZUNhbnZhcywgYmF0dGxlT3ZlcmxheSwgKGVuZW15SWQpID0+IHtcbiAgICBpZiAoc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIGNvbWJhdC5zZXRGb2N1c1RhcmdldChlbmVteUlkKTtcbiAgICB9XG4gIH0pO1xuXG4gIGNvbnN0IGVuZXJneUxpbmsgPSBuZXcgRW5lcmd5TGlua0ZYKGZ4Q2FudmFzKTtcblxuICBjb25zdCBib2FyZCA9IG5ldyBNYXRjaDNCb2FyZChib2FyZENhbnZhcywgYXVkaW8sIChyZXMsIG9yaWdpbnMpID0+IHtcbiAgICBpZiAoc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIGVuZXJneUxpbmsuc3Bhd25NYXRjaExpbmtzKFxuICAgICAgICBvcmlnaW5zLFxuICAgICAgICBib2FyZENhbnZhcyxcbiAgICAgICAgKGMpID0+IGh1ZC5nZXRTa2lsbFRhcmdldFBvcyhjKSxcbiAgICAgICAgKCkgPT4gYmYuZ2V0SGVyb1NjcmVlblBvcygpLFxuICAgICAgICAoYykgPT4gaHVkLmZsYXNoU2tpbGxTbG90KGMpLFxuICAgICAgICAoYykgPT4gYmYudHJpZ2dlckhlcm9DaGFyZ2VQdWxzZShjKVxuICAgICAgKTtcbiAgICAgIGNvbWJhdC5yZXNvbHZlTWF0Y2gocmVzKTtcbiAgICB9XG4gIH0pO1xuXG4gIGh1ZCA9IG5ldyBIdWRDb250cm9sbGVyKFxuICAgICh0cm9vcFR5cGU6IFRyb29wVHlwZSkgPT4ge1xuICAgICAgYXVkaW8udW5sb2NrKCk7XG4gICAgICBpZiAoc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgY29tYmF0LnVwZ3JhZGVUcm9vcCh0cm9vcFR5cGUpO1xuICAgICAgICBzeW5jV2luZG93R2FtZSgpO1xuICAgICAgfVxuICAgIH0sXG4gICAgKGNvbG9yOiBHZW1Db2xvcikgPT4ge1xuICAgICAgYXVkaW8udW5sb2NrKCk7XG4gICAgICBpZiAoc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgY29tYmF0LmNhc3RIZXJvU2tpbGwoY29sb3IpO1xuICAgICAgICBzeW5jV2luZG93R2FtZSgpO1xuICAgICAgfVxuICAgIH1cbiAgKTtcblxuICBjb21iYXQgPSBuZXcgQ29tYmF0U3lzdGVtKGJmLCBhdWRpbywge1xuICAgIG9uSHVkVXBkYXRlOiAoKSA9PiB7XG4gICAgICBodWQuc3luYyhjb21iYXQpO1xuICAgICAgc3luY1dpbmRvd0dhbWUoKTtcbiAgICB9LFxuICAgIG9uT2ZmZXJVcGdyYWRlczogKGNob2ljZXM6IFVwZ3JhZGVEZWZbXSkgPT4ge1xuICAgICAgc2NyZWVuID0gJ3VwZ3JhZGUnO1xuICAgICAgYm9hcmQuc2V0RXh0ZXJuYWxMb2NrKHRydWUpO1xuICAgICAgc3luY1dpbmRvd0dhbWUoKTtcbiAgICAgIGh1ZC5zaG93VXBncmFkZUNob2ljZXMoY2hvaWNlcywgY29tYmF0LCBhdWRpbywgKHBpY2tlZCkgPT4ge1xuICAgICAgICBzY3JlZW4gPSAncGxheWluZyc7XG4gICAgICAgIGJvYXJkLnNldEV4dGVybmFsTG9jayhmYWxzZSk7XG4gICAgICAgIGNvbWJhdC5hcHBseVVwZ3JhZGVBbmRBZHZhbmNlKHBpY2tlZCk7XG4gICAgICAgIHN5bmNXaW5kb3dHYW1lKCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIG9uT2ZmZXJSb3V0ZTogKG5leHROb2RlczogU3RhZ2VOb2RlW10pID0+IHtcbiAgICAgIHNjcmVlbiA9ICdyb3V0ZSc7XG4gICAgICBib2FyZC5zZXRFeHRlcm5hbExvY2sodHJ1ZSk7XG4gICAgICBzeW5jV2luZG93R2FtZSgpO1xuICAgICAgaHVkLnNob3dSb3V0ZUNob2ljZXMobmV4dE5vZGVzLCBhdWRpbywgKHBpY2tlZE5vZGUpID0+IHtcbiAgICAgICAgc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgICAgICBib2FyZC5zZXRFeHRlcm5hbExvY2soZmFsc2UpO1xuICAgICAgICBjb21iYXQuZW50ZXJOb2RlKHBpY2tlZE5vZGUuaWQpO1xuICAgICAgICBzeW5jV2luZG93R2FtZSgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBvbkdhbWVPdmVyOiAodmljdG9yeTogYm9vbGVhbikgPT4ge1xuICAgICAgc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgIGJvYXJkLnNldEV4dGVybmFsTG9jayh0cnVlKTtcbiAgICAgIGlmIChjb21iYXQuc2NvcmUgPiBsaWZldGltZS5iZXN0U2NvcmUpIGxpZmV0aW1lLmJlc3RTY29yZSA9IGNvbWJhdC5zY29yZTtcbiAgICAgIGlmICh2aWN0b3J5KSBsaWZldGltZS52aWN0b3JpZXMrKztcbiAgICAgIHZvaWQgc2F2ZUxpZmV0aW1lU2F2ZShsaWZldGltZSk7XG4gICAgICBzeW5jV2luZG93R2FtZSgpO1xuICAgICAgaHVkLnNob3dHYW1lT3Zlcih2aWN0b3J5LCBjb21iYXQsIGxpZmV0aW1lLmJlc3RTY29yZSk7XG4gICAgfSxcbiAgICBvbkJhbm5lcjogKHRleHQpID0+IHtcbiAgICAgIGh1ZC5zZXRCYW5uZXIodGV4dCk7XG4gICAgfSxcbiAgfSk7XG5cbiAgY29uc3QgYnRuU3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQgfCBudWxsO1xuICBsZXQgbGFzdFN0YXJ0QXQgPSAwO1xuXG4gIGNvbnN0IHN0YXJ0TmV3UnVuID0gKCkgPT4ge1xuICAgIGNvbnN0IG5vdyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIGlmIChzY3JlZW4gPT09ICdwbGF5aW5nJyAmJiBub3cgLSBsYXN0U3RhcnRBdCA8IDI1MCkgcmV0dXJuO1xuICAgIGxhc3RTdGFydEF0ID0gbm93O1xuXG4gICAgaWYgKGJ0blN0YXJ0KSBidG5TdGFydC50ZXh0Q29udGVudCA9ICdcdTVGMDBcdTU5Q0JcdTVCODhcdTk1RThcdTUxRkFcdTVGODEnO1xuICAgIHdpbmRvdy5fX3BmUGVuZGluZ1N0YXJ0ID0gZmFsc2U7XG5cbiAgICBzY3JlZW4gPSAncGxheWluZyc7XG4gICAgaHVkLmhpZGVNb2RhbHMoKTtcbiAgICBodWQuc2V0VGl0bGVWaXNpYmxlKGZhbHNlLCBsaWZldGltZS5iZXN0U2NvcmUsIGxpZmV0aW1lLnZpY3Rvcmllcyk7XG4gICAgYm9hcmQuaW5pdEdyaWQoKTtcbiAgICBib2FyZC5zZXRFeHRlcm5hbExvY2soZmFsc2UpO1xuICAgIGNvbWJhdC5zdGFydE5ld1J1bigpO1xuICAgIGh1ZC5zeW5jKGNvbWJhdCk7XG4gICAgc3luY1dpbmRvd0dhbWUoKTtcblxuICAgIGF1ZGlvLnVubG9jaygpO1xuICAgIGF1ZGlvLnBsYXlDbGljaygpO1xuICB9O1xuXG4gIGJ0blN0YXJ0Py5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIHN0YXJ0TmV3UnVuKTtcbiAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wbGF5LWFnYWluJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgc3RhcnROZXdSdW4pO1xuICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc3RhcnQtcGF1c2UnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCBzdGFydE5ld1J1bik7XG5cbiAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi11bHRpbWF0ZScpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICBhdWRpby51bmxvY2soKTtcbiAgICBpZiAoc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIGNvbWJhdC5jYXN0VWx0aW1hdGUoKTtcbiAgICAgIHN5bmNXaW5kb3dHYW1lKCk7XG4gICAgfVxuICB9KTtcblxuICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgYXVkaW8udW5sb2NrKCk7XG4gICAgY29uc3QgbmV4dCA9ICFhdWRpby5pc011dGVkKCk7XG4gICAgYXVkaW8uc2V0TXV0ZWQobmV4dCk7XG4gICAgbGlmZXRpbWUubXV0ZWQgPSBuZXh0O1xuICAgIGh1ZC5zZXRNdXRlSWNvbihuZXh0KTtcbiAgICB2b2lkIHNhdmVMaWZldGltZVNhdmUobGlmZXRpbWUpO1xuICB9KTtcblxuICBjb25zdCB0b2dnbGVQYXVzZSA9IChtb2RlOiAncGF1c2UnIHwgJ2d1aWRlJyA9ICdwYXVzZScpID0+IHtcbiAgICBhdWRpby51bmxvY2soKTtcbiAgICBhdWRpby5wbGF5Q2xpY2soKTtcbiAgICBpZiAoc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIHBhdXNlZEZyb20gPSBzY3JlZW47XG4gICAgICBzY3JlZW4gPSAncGF1c2VkJztcbiAgICAgIGJvYXJkLnNldEV4dGVybmFsTG9jayh0cnVlKTtcbiAgICAgIGh1ZC5zaG93UGF1c2VPckd1aWRlKG1vZGUsIGNvbWJhdCk7XG4gICAgICBzeW5jV2luZG93R2FtZSgpO1xuICAgIH0gZWxzZSBpZiAoc2NyZWVuID09PSAncGF1c2VkJykge1xuICAgICAgc2NyZWVuID0gcGF1c2VkRnJvbTtcbiAgICAgIGJvYXJkLnNldEV4dGVybmFsTG9jayhmYWxzZSk7XG4gICAgICBodWQuaGlkZVBhdXNlKCk7XG4gICAgICBzeW5jV2luZG93R2FtZSgpO1xuICAgIH1cbiAgfTtcblxuICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXBhdXNlJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdG9nZ2xlUGF1c2UoJ3BhdXNlJykpO1xuICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWd1aWRlJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdG9nZ2xlUGF1c2UoJ2d1aWRlJykpO1xuICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc3VtZScpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICBpZiAoc2NyZWVuID09PSAncGF1c2VkJykgdG9nZ2xlUGF1c2UoJ3BhdXNlJyk7XG4gIH0pO1xuXG4gIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGV2KSA9PiB7XG4gICAgaWYgKGV2LmNvZGUgPT09ICdFbnRlcicgJiYgc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgc3RhcnROZXdSdW4oKTtcbiAgICB9IGVsc2UgaWYgKGV2LmNvZGUgPT09ICdTcGFjZScgJiYgc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICBhdWRpby51bmxvY2soKTtcbiAgICAgIGNvbWJhdC5jYXN0VWx0aW1hdGUoKTtcbiAgICAgIHN5bmNXaW5kb3dHYW1lKCk7XG4gICAgfSBlbHNlIGlmIChldi5jb2RlID09PSAnRXNjYXBlJyAmJiAoc2NyZWVuID09PSAncGxheWluZycgfHwgc2NyZWVuID09PSAncGF1c2VkJykpIHtcbiAgICAgIHRvZ2dsZVBhdXNlKCdwYXVzZScpO1xuICAgIH0gZWxzZSBpZiAoZXYuY29kZSA9PT0gJ0tleU0nKSB7XG4gICAgICBjb25zdCBuZXh0ID0gIWF1ZGlvLmlzTXV0ZWQoKTtcbiAgICAgIGF1ZGlvLnNldE11dGVkKG5leHQpO1xuICAgICAgbGlmZXRpbWUubXV0ZWQgPSBuZXh0O1xuICAgICAgaHVkLnNldE11dGVJY29uKG5leHQpO1xuICAgIH1cbiAgfSk7XG5cbiAgY29uc3QgaGFuZGxlUmVzaXplID0gKCkgPT4ge1xuICAgIGJmLnJlc2l6ZSgpO1xuICAgIGJvYXJkLnJlc2l6ZSgpO1xuICAgIGVuZXJneUxpbmsucmVzaXplKCk7XG4gIH07XG4gIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCBoYW5kbGVSZXNpemUpO1xuICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoaGFuZGxlUmVzaXplKTtcblxuICB2b2lkIGxvYWRMaWZldGltZVNhdmUoKS50aGVuKChsb2FkZWQpID0+IHtcbiAgICBsaWZldGltZSA9IGxvYWRlZDtcbiAgICBhdWRpby5zZXRNdXRlZChsaWZldGltZS5tdXRlZCk7XG4gICAgaHVkLnNldE11dGVJY29uKGxpZmV0aW1lLm11dGVkKTtcbiAgICBpZiAoc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICBodWQuc2V0VGl0bGVWaXNpYmxlKHRydWUsIGxpZmV0aW1lLmJlc3RTY29yZSwgbGlmZXRpbWUudmljdG9yaWVzKTtcbiAgICB9XG4gIH0pO1xuICByZWdpc3RlckF1dG9TYXZlKCgpID0+IGxpZmV0aW1lKTtcblxuICBib2FyZC5zZXRFeHRlcm5hbExvY2sodHJ1ZSk7XG4gIGh1ZC5zZXRUaXRsZVZpc2libGUodHJ1ZSwgbGlmZXRpbWUuYmVzdFNjb3JlLCBsaWZldGltZS52aWN0b3JpZXMpO1xuICBodWQuc3luYyhjb21iYXQpO1xuXG4gIGZ1bmN0aW9uIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBib2FyZC51cGRhdGUoZHQpO1xuICAgIGVuZXJneUxpbmsudXBkYXRlKGR0KTtcbiAgICBpZiAoc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIGNvbWJhdC51cGRhdGUoZHQpO1xuICAgIH1cbiAgICBiZi5zeW5jRW5lbWllcyhjb21iYXQuZW5lbWllcywgY29tYmF0LmdldFRyb29wTGlzdCgpLCBjb21iYXQuZm9jdXNFbmVteUlkLCBjb21iYXQudWx0QWN0aXZlVGltZXIsIGR0KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNXaW5kb3dHYW1lKCk6IHZvaWQge1xuICAgIGNvbnN0IG5vZGUgPSBjb21iYXQuZ2V0Q3VycmVudE5vZGUoKTtcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIHN0YXRlOiB7XG4gICAgICAgIHNjcmVlbixcbiAgICAgICAgc2NvcmU6IGNvbWJhdC5zY29yZSxcbiAgICAgICAgZ29sZDogY29tYmF0LmdvbGQsXG4gICAgICAgIGxpdmVzOiBjb21iYXQuaGVyb0hwLFxuICAgICAgICBtYXhIcDogY29tYmF0Lmhlcm9NYXhIcCxcbiAgICAgICAgdWx0RW5lcmd5OiBNYXRoLnJvdW5kKGNvbWJhdC51bHRFbmVyZ3kpLFxuICAgICAgICBub2RlSW5kZXg6IGNvbWJhdC5ub2RlSWQsXG4gICAgICAgIG5vZGVOYW1lOiBub2RlLm5hbWUsXG4gICAgICAgIHdhdmVJbmRleDogY29tYmF0LndhdmVJbmRleCxcbiAgICAgICAgdG90YWxXYXZlczogbm9kZS53YXZlcy5sZW5ndGgsXG4gICAgICAgIGNvbWJvOiBjb21iYXQuY3VycmVudENvbWJvLFxuICAgICAgICBtYXhDb21ibzogY29tYmF0Lm1heENvbWJvLFxuICAgICAgICBlbmVtaWVzQWxpdmU6IGNvbWJhdC5lbmVtaWVzLmZpbHRlcigoZSkgPT4gZS5ocCA+IDApLmxlbmd0aCxcbiAgICAgICAgdmljdG9yeTogc2NyZWVuID09PSAnZ2FtZW92ZXInICYmIGNvbWJhdC5oZXJvSHAgPiAwLFxuICAgICAgICB0cm9vcExldmVsczoge1xuICAgICAgICAgIHNwZWFybWFuOiBjb21iYXQudHJvb3BzLnNwZWFybWFuLmxldmVsLFxuICAgICAgICAgIGNyb3NzYm93OiBjb21iYXQudHJvb3BzLmNyb3NzYm93LmxldmVsLFxuICAgICAgICAgIHNoaWVsZDogY29tYmF0LnRyb29wcy5zaGllbGQubGV2ZWwsXG4gICAgICAgIH0sXG4gICAgICAgIHNraWxsRW5lcmdpZXM6IHtcbiAgICAgICAgICBmaXJlOiBNYXRoLnJvdW5kKGNvbWJhdC5za2lsbHMuZmlyZS5lbmVyZ3kpLFxuICAgICAgICAgIHBpZXJjZTogTWF0aC5yb3VuZChjb21iYXQuc2tpbGxzLnBpZXJjZS5lbmVyZ3kpLFxuICAgICAgICAgIGZyb3N0OiBNYXRoLnJvdW5kKGNvbWJhdC5za2lsbHMuZnJvc3QuZW5lcmd5KSxcbiAgICAgICAgICBsaWdodG5pbmc6IE1hdGgucm91bmQoY29tYmF0LnNraWxscy5saWdodG5pbmcuZW5lcmd5KSxcbiAgICAgICAgICBzcGlyaXQ6IE1hdGgucm91bmQoY29tYmF0LnNraWxscy5zcGlyaXQuZW5lcmd5KSxcbiAgICAgICAgfSxcbiAgICAgICAgcGxheWVyOiB7XG4gICAgICAgICAgeDogSEVST19QT1MueCxcbiAgICAgICAgICB5OiBIRVJPX1BPUy55LFxuICAgICAgICAgIHo6IEhFUk9fUE9TLnosXG4gICAgICAgICAgaHA6IGNvbWJhdC5oZXJvSHAsXG4gICAgICAgICAgdWx0UmVhZHk6IGNvbWJhdC5jYW5DYXN0VWx0aW1hdGUoKSxcbiAgICAgICAgfSxcbiAgICAgIH0sXG4gICAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzIC8gKDEgLyA2MCkpKTtcbiAgICAgICAgY29uc3Qgc3RlcER0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICBzdGVwU2ltdWxhdGlvbihNYXRoLm1pbigwLjA1LCBzdGVwRHQpKTtcbiAgICAgICAgfVxuICAgICAgICBzeW5jV2luZG93R2FtZSgpO1xuICAgICAgfSxcbiAgICAgIHBhdXNlKCkge1xuICAgICAgICBpZiAoc2NyZWVuID09PSAncGxheWluZycpIHRvZ2dsZVBhdXNlKCdwYXVzZScpO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZSgpIHtcbiAgICAgICAgaWYgKHNjcmVlbiA9PT0gJ3BhdXNlZCcpIHRvZ2dsZVBhdXNlKCdwYXVzZScpO1xuICAgICAgfSxcbiAgICAgIHN0YXJ0TmV3UnVuLFxuICAgICAgZm9yY2VNYXRjaFRlc3QoKSB7XG4gICAgICAgIHJldHVybiBib2FyZC50cmlnZ2VySGludE1vdmUoKTtcbiAgICAgIH0sXG4gICAgICB1cGdyYWRlVHJvb3BUZXN0KHR5cGU6IFRyb29wVHlwZSkge1xuICAgICAgICByZXR1cm4gY29tYmF0LnVwZ3JhZGVUcm9vcCh0eXBlKTtcbiAgICAgIH0sXG4gICAgICBjYXN0U2tpbGxUZXN0KGNvbG9yOiBHZW1Db2xvcikge1xuICAgICAgICByZXR1cm4gY29tYmF0LmNhc3RIZXJvU2tpbGwoY29sb3IpO1xuICAgICAgfSxcbiAgICB9O1xuICB9XG4gIHN5bmNXaW5kb3dHYW1lKCk7XG5cbiAgd2luZG93Ll9fcGZBcHBSZWFkeSA9IHRydWU7XG4gIGlmICh3aW5kb3cuX19wZlBlbmRpbmdTdGFydCkge1xuICAgIHN0YXJ0TmV3UnVuKCk7XG4gIH1cblxuICBjb25zdCB0aW1lciA9IG5ldyBUSFJFRS5UaW1lcigpO1xuICBsZXQgcmVuZGVyRXJyb3JMb2dnZWQgPSBmYWxzZTtcbiAgZnVuY3Rpb24gYW5pbWF0ZShub3c6IG51bWJlcik6IHZvaWQge1xuICAgIHRpbWVyLnVwZGF0ZShub3cpO1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgTWF0aC5tYXgoMC4wMDEsIHRpbWVyLmdldERlbHRhKCkpKTtcbiAgICB0cnkge1xuICAgICAgc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgYmYucmVuZGVyKCk7XG4gICAgICBib2FyZC5yZW5kZXIoKTtcbiAgICAgIGVuZXJneUxpbmsucmVuZGVyKCk7XG4gICAgfSBjYXRjaCAoZXJyKSB7XG4gICAgICBpZiAoIXJlbmRlckVycm9yTG9nZ2VkKSB7XG4gICAgICAgIHJlbmRlckVycm9yTG9nZ2VkID0gdHJ1ZTtcbiAgICAgICAgY29uc29sZS5lcnJvcignRnJhbWUgZXJyb3I6JywgZXJyKTtcbiAgICAgIH1cbiAgICB9XG4gICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKGFuaW1hdGUpO1xuICB9XG4gIHJlcXVlc3RBbmltYXRpb25GcmFtZShhbmltYXRlKTtcbn1cblxuaWYgKGRvY3VtZW50LnJlYWR5U3RhdGUgPT09ICdsb2FkaW5nJykge1xuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcignRE9NQ29udGVudExvYWRlZCcsICgpID0+IHtcbiAgICB2b2lkIGJvb3RzdHJhcCgpO1xuICB9KTtcbn0gZWxzZSB7XG4gIHZvaWQgYm9vdHN0cmFwKCk7XG59XG4iLCAiY29uc3QgbWVtb3J5RmFsbGJhY2sgPSBuZXcgTWFwPHN0cmluZywgc3RyaW5nPigpO1xuXG5leHBvcnQgaW50ZXJmYWNlIExpZmV0aW1lU2F2ZSB7XG4gIHNjaGVtYVZlcnNpb246IG51bWJlcjtcbiAgYmVzdFNjb3JlOiBudW1iZXI7XG4gIHZpY3RvcmllczogbnVtYmVyO1xuICBtdXRlZDogYm9vbGVhbjtcbn1cblxuY29uc3QgREVGQVVMVF9MSUZFVElNRTogTGlmZXRpbWVTYXZlID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBiZXN0U2NvcmU6IDAsXG4gIHZpY3RvcmllczogMCxcbiAgbXV0ZWQ6IGZhbHNlLFxufTtcblxuY29uc3QgU1RPUkFHRV9LRVkgPSAneXVubGluZ19tYXRjaDNfbGlmZXRpbWVfdjEnO1xuXG5mdW5jdGlvbiByZWFkTG9jYWxGYWxsYmFjayhrZXk6IHN0cmluZyk6IHVua25vd24ge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IHdpbmRvdy5sb2NhbFN0b3JhZ2UuZ2V0SXRlbShrZXkpO1xuICAgIHJldHVybiByYXcgPyBKU09OLnBhcnNlKHJhdykgOiBudWxsO1xuICB9IGNhdGNoIHtcbiAgICBjb25zdCBtZW0gPSBtZW1vcnlGYWxsYmFjay5nZXQoa2V5KTtcbiAgICByZXR1cm4gbWVtID8gSlNPTi5wYXJzZShtZW0pIDogbnVsbDtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsRmFsbGJhY2soa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gIG1lbW9yeUZhbGxiYWNrLnNldChrZXksIHNlcmlhbGl6ZWQpO1xuICB0cnkge1xuICAgIHdpbmRvdy5sb2NhbFN0b3JhZ2Uuc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBTYW5kYm94ZWQgaWZyYW1lIGlnbm9yZXMgbG9jYWxTdG9yYWdlIHNhZmVseVxuICB9XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkTGlmZXRpbWVTYXZlKCk6IFByb21pc2U8TGlmZXRpbWVTYXZlPiB7XG4gIGxldCByYXc6IHVua25vd24gPSBudWxsO1xuICBjb25zdCBwZiA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAocGYpIHtcbiAgICB0cnkge1xuICAgICAgcmF3ID0gYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgcGYuZ2V0KFNUT1JBR0VfS0VZLCBudWxsKSxcbiAgICAgICAgbmV3IFByb21pc2U8bnVsbD4oKHJlc29sdmUpID0+IHNldFRpbWVvdXQoKCkgPT4gcmVzb2x2ZShudWxsKSwgNjAwKSksXG4gICAgICBdKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJhdyA9IG51bGw7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIHJhdyA9IHJlYWRMb2NhbEZhbGxiYWNrKFNUT1JBR0VfS0VZKTtcbiAgfVxuXG4gIGlmICghcmF3IHx8IHR5cGVvZiByYXcgIT09ICdvYmplY3QnKSB7XG4gICAgcmV0dXJuIHsgLi4uREVGQVVMVF9MSUZFVElNRSB9O1xuICB9XG4gIGNvbnN0IG9iaiA9IHJhdyBhcyBQYXJ0aWFsPExpZmV0aW1lU2F2ZT47XG4gIHJldHVybiB7XG4gICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICBiZXN0U2NvcmU6IE51bWJlci5pc0Zpbml0ZShvYmouYmVzdFNjb3JlKSA/IE1hdGgubWF4KDAsIE51bWJlcihvYmouYmVzdFNjb3JlKSkgOiAwLFxuICAgIHZpY3RvcmllczogTnVtYmVyLmlzRmluaXRlKG9iai52aWN0b3JpZXMpID8gTWF0aC5tYXgoMCwgTnVtYmVyKG9iai52aWN0b3JpZXMpKSA6IDAsXG4gICAgbXV0ZWQ6IEJvb2xlYW4ob2JqLm11dGVkKSxcbiAgfTtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVMaWZldGltZVNhdmUoZGF0YTogTGlmZXRpbWVTYXZlKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHBmID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGlmIChwZikge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBwZi5zZXQoU1RPUkFHRV9LRVksIGRhdGEpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gZmFsbCB0aHJvdWdoIHRvIG1lbW9yeVxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsRmFsbGJhY2soU1RPUkFHRV9LRVksIGRhdGEpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShnZXRTbmFwc2hvdDogKCkgPT4gTGlmZXRpbWVTYXZlKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHBmID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGlmIChwZj8ub25BdXRvU2F2ZSkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gcGYub25BdXRvU2F2ZShcbiAgICAgICAgKCkgPT4gKHtcbiAgICAgICAgICBbU1RPUkFHRV9LRVldOiBnZXRTbmFwc2hvdCgpLFxuICAgICAgICB9KSxcbiAgICAgICAgeyBpbnRlcnZhbE1zOiAxMDAwMCB9XG4gICAgICApO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuICgpID0+IHt9O1xuICAgIH1cbiAgfVxuICByZXR1cm4gKCkgPT4ge307XG59XG4iLCAiaW1wb3J0IHsgR2VtQ29sb3IsIFNwZWNpYWxUeXBlIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5jb25zdCBTRlhfRklMRVM6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7XG4gIGNsaWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF91aV9jbGljay53YXYnLFxuICBzd2FwOiAnYXNzZXRzL2F1ZGlvL3NmeF9zd2FwLndhdicsXG4gIGludmFsaWQ6ICdhc3NldHMvYXVkaW8vc2Z4X2ludmFsaWQud2F2JyxcbiAgbWF0Y2gxOiAnYXNzZXRzL2F1ZGlvL3NmeF9tYXRjaF8xLndhdicsXG4gIG1hdGNoMjogJ2Fzc2V0cy9hdWRpby9zZnhfbWF0Y2hfMi53YXYnLFxuICBtYXRjaDM6ICdhc3NldHMvYXVkaW8vc2Z4X21hdGNoXzMud2F2JyxcbiAgbWF0Y2g0OiAnYXNzZXRzL2F1ZGlvL3NmeF9tYXRjaF80LndhdicsXG4gIG1hdGNoNTogJ2Fzc2V0cy9hdWRpby9zZnhfbWF0Y2hfNS53YXYnLFxuICBtYXRjaDY6ICdhc3NldHMvYXVkaW8vc2Z4X21hdGNoXzYud2F2JyxcbiAgc3BlY2lhbF9saW5lOiAnYXNzZXRzL2F1ZGlvL3NmeF9zcGVjaWFsX2xpbmUud2F2JyxcbiAgc3BlY2lhbF9ib21iOiAnYXNzZXRzL2F1ZGlvL3NmeF9zcGVjaWFsX2JvbWIud2F2JyxcbiAgc3BlY2lhbF9jb3JlOiAnYXNzZXRzL2F1ZGlvL3NmeF9zcGVjaWFsX2NvcmUud2F2JyxcbiAgYm93OiAnYXNzZXRzL2F1ZGlvL3NmeF9ib3dfc2hvb3Qud2F2JyxcbiAgaGl0X2ZpcmU6ICdhc3NldHMvYXVkaW8vc2Z4X2hpdF9maXJlLndhdicsXG4gIGhpdF9waWVyY2U6ICdhc3NldHMvYXVkaW8vc2Z4X2hpdF9waWVyY2Uud2F2JyxcbiAgaGl0X2Zyb3N0OiAnYXNzZXRzL2F1ZGlvL3NmeF9oaXRfZnJvc3Qud2F2JyxcbiAgaGl0X2xpZ2h0bmluZzogJ2Fzc2V0cy9hdWRpby9zZnhfaGl0X2xpZ2h0bmluZy53YXYnLFxuICB1bHRpbWF0ZTogJ2Fzc2V0cy9hdWRpby9zZnhfdWx0aW1hdGUud2F2JyxcbiAgZW5lbXlfYXRrOiAnYXNzZXRzL2F1ZGlvL3NmeF9lbmVteV9hdHRhY2sud2F2JyxcbiAgdmljdG9yeTogJ2Fzc2V0cy9hdWRpby9zZnhfdmljdG9yeS53YXYnLFxuICBkZWZlYXQ6ICdhc3NldHMvYXVkaW8vc2Z4X2RlZmVhdC53YXYnLFxuICBjb2luOiAnYXNzZXRzL2F1ZGlvL3NmeF9jb2luLndhdicsXG4gIHRyb29wX3VwZ3JhZGU6ICdhc3NldHMvYXVkaW8vc2Z4X3Ryb29wX3VwZ3JhZGUud2F2JyxcbiAgY3Jvc3Nib3c6ICdhc3NldHMvYXVkaW8vc2Z4X2Nyb3NzYm93LndhdicsXG4gIHNwZWFyOiAnYXNzZXRzL2F1ZGlvL3NmeF9zcGVhci53YXYnLFxufTtcblxuZXhwb3J0IGNsYXNzIEF1ZGlvU3lzdGVtIHtcbiAgcHJpdmF0ZSBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGJ1ZmZlcnMgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIHByaXZhdGUgYmdtQnVmZmVyOiBBdWRpb0J1ZmZlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGJnbVNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBtdXRlZCA9IGZhbHNlO1xuICBwcml2YXRlIHVubG9ja2VkID0gZmFsc2U7XG4gIHByaXZhdGUgbG9hZGluZ1N0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3Rvcihpbml0aWFsTXV0ZWQgPSBmYWxzZSkge1xuICAgIHRoaXMubXV0ZWQgPSBpbml0aWFsTXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrKCk6IHZvaWQge1xuICAgIHRyeSB7XG4gICAgICBpZiAoIXRoaXMuY3R4KSB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICB3aW5kb3cuQXVkaW9Db250ZXh0IHx8ICh3aW5kb3cgYXMgdW5rbm93biBhcyB7IHdlYmtpdEF1ZGlvQ29udGV4dDogdHlwZW9mIEF1ZGlvQ29udGV4dCB9KS53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmIChBdWRpb0N0eCkge1xuICAgICAgICAgIHRoaXMuY3R4ID0gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLmN0eCAmJiB0aGlzLmN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgdGhpcy5jdHgucmVzdW1lKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgfVxuICAgICAgdGhpcy51bmxvY2tlZCA9IHRydWU7XG4gICAgICBpZiAoIXRoaXMubG9hZGluZ1N0YXJ0ZWQpIHtcbiAgICAgICAgdGhpcy5sb2FkaW5nU3RhcnRlZCA9IHRydWU7XG4gICAgICAgIHZvaWQgdGhpcy5wcmVsb2FkQWxsKCk7XG4gICAgICB9IGVsc2UgaWYgKCF0aGlzLm11dGVkICYmIHRoaXMuYmdtQnVmZmVyICYmICF0aGlzLmJnbVNvdXJjZSkge1xuICAgICAgICB0aGlzLnN0YXJ0QmdtTG9vcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gSWdub3JlIGF1ZGlvIHVubG9jayBmYWlsdXJlcyBpbiByZXN0cmljdGVkIGVudmlyb25tZW50c1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgcHJlbG9hZEFsbCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoIXRoaXMuY3R4KSByZXR1cm47XG5cbiAgICB0cnkge1xuICAgICAgY29uc3QgYmdtUmVzID0gYXdhaXQgZmV0Y2goJ2Fzc2V0cy9hdWRpby9iZ21feXVubGluZy5tcDMnKTtcbiAgICAgIGlmIChiZ21SZXMub2sgJiYgdGhpcy5jdHgpIHtcbiAgICAgICAgY29uc3QgYXJyID0gYXdhaXQgYmdtUmVzLmFycmF5QnVmZmVyKCk7XG4gICAgICAgIHRoaXMuYmdtQnVmZmVyID0gYXdhaXQgdGhpcy5jdHguZGVjb2RlQXVkaW9EYXRhKGFycik7XG4gICAgICAgIGlmICghdGhpcy5tdXRlZCAmJiB0aGlzLnVubG9ja2VkKSB7XG4gICAgICAgICAgdGhpcy5zdGFydEJnbUxvb3AoKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gaWdub3JlXG4gICAgfVxuXG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhTRlhfRklMRVMpLm1hcChhc3luYyAoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICB0cnkge1xuICAgICAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKHVybCk7XG4gICAgICAgICAgaWYgKCFyZXMub2spIHJldHVybjtcbiAgICAgICAgICBjb25zdCBhcnIgPSBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICAgICAgICBpZiAoIXRoaXMuY3R4KSByZXR1cm47XG4gICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgdGhpcy5jdHguZGVjb2RlQXVkaW9EYXRhKGFycik7XG4gICAgICAgICAgdGhpcy5idWZmZXJzLnNldChrZXksIGJ1Zik7XG4gICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgIC8vIGlnbm9yZVxuICAgICAgICB9XG4gICAgICB9KVxuICAgICk7XG4gIH1cblxuICBwcml2YXRlIHN0YXJ0QmdtTG9vcCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY3R4IHx8ICF0aGlzLmJnbUJ1ZmZlciB8fCB0aGlzLmJnbVNvdXJjZSkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBzcmMgPSB0aGlzLmN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIHNyYy5idWZmZXIgPSB0aGlzLmJnbUJ1ZmZlcjtcbiAgICAgIHNyYy5sb29wID0gdHJ1ZTtcbiAgICAgIGNvbnN0IGdhaW4gPSB0aGlzLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBnYWluLmdhaW4udmFsdWUgPSB0aGlzLm11dGVkID8gMCA6IDAuMjY7XG4gICAgICBzcmMuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdCh0aGlzLmN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzcmMuc3RhcnQoKTtcbiAgICAgIHRoaXMuYmdtU291cmNlID0gc3JjO1xuICAgICAgdGhpcy5iZ21HYWluID0gZ2FpbjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIGlnbm9yZVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHVibGljIHNldE11dGVkKG06IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm11dGVkID0gbTtcbiAgICBpZiAodGhpcy5iZ21HYWluKSB7XG4gICAgICB0aGlzLmJnbUdhaW4uZ2Fpbi52YWx1ZSA9IG0gPyAwIDogMC4yNjtcbiAgICB9IGVsc2UgaWYgKCFtICYmIHRoaXMudW5sb2NrZWQgJiYgdGhpcy5iZ21CdWZmZXIpIHtcbiAgICAgIHRoaXMuc3RhcnRCZ21Mb29wKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwbGF5S2V5KGtleTogc3RyaW5nLCB2b2wgPSAwLjYpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tdXRlZCB8fCAhdGhpcy51bmxvY2tlZCB8fCAhdGhpcy5jdHgpIHJldHVybjtcbiAgICBjb25zdCBidWYgPSB0aGlzLmJ1ZmZlcnMuZ2V0KGtleSk7XG4gICAgaWYgKCFidWYpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3Qgc3JjID0gdGhpcy5jdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBzcmMuYnVmZmVyID0gYnVmO1xuICAgICAgY29uc3QgZ2FpbiA9IHRoaXMuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHZvbDtcbiAgICAgIHNyYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KHRoaXMuY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHNyYy5zdGFydCgpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gaWdub3JlXG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYXlDbGljaygpOiB2b2lkIHtcbiAgICB0aGlzLnBsYXlLZXkoJ2NsaWNrJywgMC40NSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVN3YXAoKTogdm9pZCB7XG4gICAgdGhpcy5wbGF5S2V5KCdzd2FwJywgMC40NSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUludmFsaWQoKTogdm9pZCB7XG4gICAgdGhpcy5wbGF5S2V5KCdpbnZhbGlkJywgMC41KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5TWF0Y2goY29tYm86IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGlkeCA9IE1hdGgubWluKDYsIE1hdGgubWF4KDEsIGNvbWJvKSk7XG4gICAgdGhpcy5wbGF5S2V5KGBtYXRjaCR7aWR4fWAsIDAuNTUpO1xuICB9XG5cbiAgcHVibGljIHBsYXlTcGVjaWFsKHR5cGU6IFNwZWNpYWxUeXBlKTogdm9pZCB7XG4gICAgaWYgKHR5cGUgPT09ICdsaW5lX2gnIHx8IHR5cGUgPT09ICdsaW5lX3YnKSB0aGlzLnBsYXlLZXkoJ3NwZWNpYWxfbGluZScsIDAuNjUpO1xuICAgIGVsc2UgaWYgKHR5cGUgPT09ICdib21iJykgdGhpcy5wbGF5S2V5KCdzcGVjaWFsX2JvbWInLCAwLjcpO1xuICAgIGVsc2UgaWYgKHR5cGUgPT09ICdjb3JlJykgdGhpcy5wbGF5S2V5KCdzcGVjaWFsX2NvcmUnLCAwLjcyKTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5Qm93U2hvb3QoKTogdm9pZCB7XG4gICAgdGhpcy5wbGF5S2V5KCdib3cnLCAwLjQ0KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5Q3Jvc3Nib3coKTogdm9pZCB7XG4gICAgdGhpcy5wbGF5S2V5KCdjcm9zc2JvdycsIDAuMzQpO1xuICB9XG5cbiAgcHVibGljIHBsYXlTcGVhcigpOiB2b2lkIHtcbiAgICB0aGlzLnBsYXlLZXkoJ3NwZWFyJywgMC4zNik7XG4gIH1cblxuICBwdWJsaWMgcGxheUNvaW4oKTogdm9pZCB7XG4gICAgdGhpcy5wbGF5S2V5KCdjb2luJywgMC40Mik7XG4gIH1cblxuICBwdWJsaWMgcGxheVRyb29wVXBncmFkZSgpOiB2b2lkIHtcbiAgICB0aGlzLnBsYXlLZXkoJ3Ryb29wX3VwZ3JhZGUnLCAwLjY1KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5RWxlbWVudEhpdChjb2xvcjogR2VtQ29sb3IpOiB2b2lkIHtcbiAgICBpZiAoY29sb3IgPT09ICdmaXJlJykgdGhpcy5wbGF5S2V5KCdoaXRfZmlyZScsIDAuNTUpO1xuICAgIGVsc2UgaWYgKGNvbG9yID09PSAncGllcmNlJykgdGhpcy5wbGF5S2V5KCdoaXRfcGllcmNlJywgMC41Mik7XG4gICAgZWxzZSBpZiAoY29sb3IgPT09ICdmcm9zdCcpIHRoaXMucGxheUtleSgnaGl0X2Zyb3N0JywgMC41NSk7XG4gICAgZWxzZSBpZiAoY29sb3IgPT09ICdsaWdodG5pbmcnKSB0aGlzLnBsYXlLZXkoJ2hpdF9saWdodG5pbmcnLCAwLjUyKTtcbiAgICBlbHNlIHRoaXMucGxheUtleSgnbWF0Y2g0JywgMC40NSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVVsdGltYXRlKCk6IHZvaWQge1xuICAgIHRoaXMucGxheUtleSgndWx0aW1hdGUnLCAwLjc1KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5RW5lbXlBdHRhY2soKTogdm9pZCB7XG4gICAgdGhpcy5wbGF5S2V5KCdlbmVteV9hdGsnLCAwLjU1KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5VmljdG9yeSgpOiB2b2lkIHtcbiAgICB0aGlzLnBsYXlLZXkoJ3ZpY3RvcnknLCAwLjY1KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5RGVmZWF0KCk6IHZvaWQge1xuICAgIHRoaXMucGxheUtleSgnZGVmZWF0JywgMC42NSk7XG4gIH1cbn1cbiIsICJpbXBvcnQgKiBhcyBUSFJFRSBmcm9tICd0aHJlZSc7XG5pbXBvcnQgeyBHTFRGTG9hZGVyIH0gZnJvbSAndGhyZWUvYWRkb25zL2xvYWRlcnMvR0xURkxvYWRlci5qcyc7XG5pbXBvcnQgeyBFZmZlY3RDb21wb3NlciB9IGZyb20gJ3RocmVlL2FkZG9ucy9wb3N0cHJvY2Vzc2luZy9FZmZlY3RDb21wb3Nlci5qcyc7XG5pbXBvcnQgeyBSZW5kZXJQYXNzIH0gZnJvbSAndGhyZWUvYWRkb25zL3Bvc3Rwcm9jZXNzaW5nL1JlbmRlclBhc3MuanMnO1xuaW1wb3J0IHsgVW5yZWFsQmxvb21QYXNzIH0gZnJvbSAndGhyZWUvYWRkb25zL3Bvc3Rwcm9jZXNzaW5nL1VucmVhbEJsb29tUGFzcy5qcyc7XG5pbXBvcnQgeyBPdXRwdXRQYXNzIH0gZnJvbSAndGhyZWUvYWRkb25zL3Bvc3Rwcm9jZXNzaW5nL091dHB1dFBhc3MuanMnO1xuaW1wb3J0IHsgRUxFTUVOVFMsIEVORU1ZX0FSQ0hFVFlQRVMsIFRST09QX0FSQ0hFVFlQRVMgfSBmcm9tICcuLi9kYXRhL2NvbnRlbnQnO1xuaW1wb3J0IHsgRW5lbXlTdGF0ZSwgRmxvYXRpbmdEYW1hZ2UsIEdlbUNvbG9yLCBUcm9vcFNxdWFkU3RhdGUsIFRyb29wVHlwZSB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IExBTkVfWCA9IFstMi4zNSwgLTEuMTgsIDAsIDEuMTgsIDIuMzVdO1xuZXhwb3J0IGNvbnN0IEhFUk9fUE9TID0gbmV3IFRIUkVFLlZlY3RvcjMoMCwgMCwgMi41NSk7XG5cbmNvbnN0IFRST09QX0ZPUk1BVElPTlM6IFJlY29yZDxUcm9vcFR5cGUsIHsgeDogbnVtYmVyOyB6OiBudW1iZXIgfVtdW10+ID0ge1xuICBzaGllbGQ6IFtcbiAgICBbeyB4OiAwLCB6OiAwLjk4IH1dLFxuICAgIFt7IHg6IC0wLjYyLCB6OiAwLjk4IH0sIHsgeDogMC42MiwgejogMC45OCB9XSxcbiAgICBbeyB4OiAtMC45NSwgejogMC45OCB9LCB7IHg6IDAsIHo6IDAuOTQgfSwgeyB4OiAwLjk1LCB6OiAwLjk4IH1dLFxuICBdLFxuICBzcGVhcm1hbjogW1xuICAgIFt7IHg6IC0xLjMyLCB6OiAxLjM0IH1dLFxuICAgIFt7IHg6IC0xLjMyLCB6OiAxLjM0IH0sIHsgeDogMS4zMiwgejogMS4zNCB9XSxcbiAgICBbeyB4OiAtMS42NSwgejogMS4zNCB9LCB7IHg6IDAsIHo6IDEuNDggfSwgeyB4OiAxLjY1LCB6OiAxLjM0IH1dLFxuICBdLFxuICBjcm9zc2JvdzogW1xuICAgIFt7IHg6IDEuOTIsIHo6IDEuNzggfV0sXG4gICAgW3sgeDogLTEuOTIsIHo6IDEuNzggfSwgeyB4OiAxLjkyLCB6OiAxLjc4IH1dLFxuICAgIFt7IHg6IC0yLjE4LCB6OiAxLjgyIH0sIHsgeDogMCwgejogMS45NSB9LCB7IHg6IDIuMTgsIHo6IDEuODIgfV0sXG4gIF0sXG59O1xuXG5leHBvcnQgZnVuY3Rpb24gZ2V0VHJvb3BBbmNob3JQb3ModHlwZTogVHJvb3BUeXBlKTogVEhSRUUuVmVjdG9yMyB7XG4gIGNvbnN0IGYgPSBUUk9PUF9GT1JNQVRJT05TW3R5cGVdWzBdWzBdO1xuICByZXR1cm4gbmV3IFRIUkVFLlZlY3RvcjMoZi54LCAwLCBmLnopO1xufVxuXG5pbnRlcmZhY2UgUHJvamVjdGlsZTNEIHtcbiAgbWVzaDogVEhSRUUuR3JvdXA7XG4gIGNvbG9yOiBHZW1Db2xvciB8ICdnb2xkJztcbiAgc3RhcnQ6IFRIUkVFLlZlY3RvcjM7XG4gIGVuZDogVEhSRUUuVmVjdG9yMztcbiAgcHJvZ3Jlc3M6IG51bWJlcjtcbiAgc3BlZWQ6IG51bWJlcjtcbiAgcGllcmNpbmc6IGJvb2xlYW47XG4gIG9uQXJyaXZlPzogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIEJ1cnN0M0Qge1xuICBtZXNoOiBUSFJFRS5PYmplY3QzRDtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIHNjYWxlUmF0ZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgUmluZ1dhdmUzRCB7XG4gIG1lc2g6IFRIUkVFLk1lc2g7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBtYXhTY2FsZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgTGlnaHRuaW5nQXJjIHtcbiAgbGluZTogVEhSRUUuTGluZTtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBFbmVteVZpc3VhbCB7XG4gIHJvb3Q6IFRIUkVFLkdyb3VwO1xuICBtb2RlbDogVEhSRUUuT2JqZWN0M0Q7XG4gIGljZVNoZWxsOiBUSFJFRS5NZXNoO1xuICBzaGllbGREb21lOiBUSFJFRS5NZXNoO1xuICBidXJuUmluZzogVEhSRUUuTWVzaDtcbiAgaGl0U3BoZXJlOiBUSFJFRS5NZXNoO1xuICB3YWxrUGhhc2U6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFRyb29wVmlzdWFsR3JvdXAge1xuICB0eXBlOiBUcm9vcFR5cGU7XG4gIHVuaXRzOiBUSFJFRS5Hcm91cFtdO1xuICBhdXJhUmluZ3M6IFRIUkVFLk1lc2hbXTtcbiAgdGFnRWw6IEhUTUxEaXZFbGVtZW50O1xuICBidWlsdENvdW50OiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBCYXR0bGVmaWVsZDNEIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIG92ZXJsYXk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlbmRlcmVyOiBUSFJFRS5XZWJHTFJlbmRlcmVyO1xuICBwcml2YXRlIHNjZW5lOiBUSFJFRS5TY2VuZTtcbiAgcHJpdmF0ZSBjYW1lcmE6IFRIUkVFLlBlcnNwZWN0aXZlQ2FtZXJhO1xuICBwcml2YXRlIGNvbXBvc2VyOiBFZmZlY3RDb21wb3NlcjtcbiAgcHJpdmF0ZSBibG9vbVBhc3M6IFVucmVhbEJsb29tUGFzcztcblxuICBwcml2YXRlIGxvYWRlciA9IG5ldyBHTFRGTG9hZGVyKCk7XG4gIHByaXZhdGUgdGV4TG9hZGVyID0gbmV3IFRIUkVFLlRleHR1cmVMb2FkZXIoKTtcbiAgcHJpdmF0ZSBtb2RlbFRlbXBsYXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBUSFJFRS5PYmplY3QzRD4oKTtcbiAgcHJpdmF0ZSBoZXJvR3JvdXAgPSBuZXcgVEhSRUUuR3JvdXAoKTtcbiAgcHJpdmF0ZSBoZXJvTW9kZWw6IFRIUkVFLk9iamVjdDNEIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgaGVyb1VsdFJpbmc6IFRIUkVFLk1lc2g7XG4gIHByaXZhdGUgaGVyb0Jvd1B1bGwgPSAwO1xuICBwcml2YXRlIGhlcm9IdXJ0VGltZXIgPSAwO1xuXG4gIHByaXZhdGUgZm9jdXNSaW5nOiBUSFJFRS5NZXNoO1xuICBwcml2YXRlIGVuZW15VmlzdWFscyA9IG5ldyBNYXA8bnVtYmVyLCBFbmVteVZpc3VhbD4oKTtcbiAgcHJpdmF0ZSBlbmVteURvbU1hcCA9IG5ldyBNYXA8bnVtYmVyLCBIVE1MRGl2RWxlbWVudD4oKTtcbiAgcHJpdmF0ZSB0cm9vcFZpc3VhbHMgPSBuZXcgTWFwPFRyb29wVHlwZSwgVHJvb3BWaXN1YWxHcm91cD4oKTtcbiAgcHJpdmF0ZSBwcm9qZWN0aWxlczogUHJvamVjdGlsZTNEW10gPSBbXTtcbiAgcHJpdmF0ZSBidXJzdHM6IEJ1cnN0M0RbXSA9IFtdO1xuICBwcml2YXRlIHJpbmdXYXZlczogUmluZ1dhdmUzRFtdID0gW107XG4gIHByaXZhdGUgYXJjczogTGlnaHRuaW5nQXJjW10gPSBbXTtcbiAgcHJpdmF0ZSBwZXRhbHM6IFRIUkVFLlBvaW50cztcblxuICBwcml2YXRlIHNoYWtlVGltZXIgPSAwO1xuICBwcml2YXRlIHNoYWtlSW50ZW5zaXR5ID0gMDtcbiAgcHJpdmF0ZSBiYXNlQ2FtUG9zID0gbmV3IFRIUkVFLlZlY3RvcjMoMCwgMi44NSwgNy4xNSk7XG4gIHByaXZhdGUgY2FtTG9va0F0ID0gbmV3IFRIUkVFLlZlY3RvcjMoMCwgMC41NSwgMC4yNSk7XG5cbiAgcHJpdmF0ZSByYXljYXN0ZXIgPSBuZXcgVEhSRUUuUmF5Y2FzdGVyKCk7XG4gIHByaXZhdGUgb25TZWxlY3RFbmVteTogKGVuZW15SWQ6IG51bWJlcikgPT4gdm9pZDtcbiAgcHJpdmF0ZSB0aW1lID0gMDtcbiAgcHJpdmF0ZSBjb250ZXh0TG9zdCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQsIG92ZXJsYXk6IEhUTUxFbGVtZW50LCBvblNlbGVjdEVuZW15OiAoZW5lbXlJZDogbnVtYmVyKSA9PiB2b2lkKSB7XG4gICAgdGhpcy5jYW52YXMgPSBjYW52YXM7XG4gICAgdGhpcy5vdmVybGF5ID0gb3ZlcmxheTtcbiAgICB0aGlzLm9uU2VsZWN0RW5lbXkgPSBvblNlbGVjdEVuZW15O1xuXG4gICAgbGV0IHJlbmRlcmVyOiBUSFJFRS5XZWJHTFJlbmRlcmVyO1xuICAgIHRyeSB7XG4gICAgICByZW5kZXJlciA9IG5ldyBUSFJFRS5XZWJHTFJlbmRlcmVyKHsgY2FudmFzLCBhbnRpYWxpYXM6IHRydWUsIHBvd2VyUHJlZmVyZW5jZTogJ2hpZ2gtcGVyZm9ybWFuY2UnIH0pO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmVuZGVyZXIgPSBuZXcgVEhSRUUuV2ViR0xSZW5kZXJlcih7IGNhbnZhcywgYW50aWFsaWFzOiBmYWxzZSB9KTtcbiAgICB9XG4gICAgdGhpcy5yZW5kZXJlciA9IHJlbmRlcmVyO1xuICAgIHRoaXMucmVuZGVyZXIuc2V0UGl4ZWxSYXRpbyhNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKSk7XG4gICAgdGhpcy5yZW5kZXJlci5vdXRwdXRDb2xvclNwYWNlID0gVEhSRUUuU1JHQkNvbG9yU3BhY2U7XG4gICAgdGhpcy5yZW5kZXJlci50b25lTWFwcGluZyA9IFRIUkVFLkFDRVNGaWxtaWNUb25lTWFwcGluZztcbiAgICB0aGlzLnJlbmRlcmVyLnRvbmVNYXBwaW5nRXhwb3N1cmUgPSAxLjE7XG4gICAgdGhpcy5yZW5kZXJlci5zaGFkb3dNYXAuZW5hYmxlZCA9IHRydWU7XG4gICAgdGhpcy5yZW5kZXJlci5zaGFkb3dNYXAudHlwZSA9IFRIUkVFLlBDRlNoYWRvd01hcDtcblxuICAgIHRoaXMuc2NlbmUgPSBuZXcgVEhSRUUuU2NlbmUoKTtcbiAgICB0aGlzLnNjZW5lLmJhY2tncm91bmQgPSBuZXcgVEhSRUUuQ29sb3IoJyM3ZGI0ZDYnKTtcbiAgICB0aGlzLnNjZW5lLmZvZyA9IG5ldyBUSFJFRS5Gb2coJyM5YWM1ZGMnLCAxOCwgMzgpO1xuXG4gICAgdGhpcy5jYW1lcmEgPSBuZXcgVEhSRUUuUGVyc3BlY3RpdmVDYW1lcmEoNTQsIDEuNCwgMC4yLCA2MCk7XG4gICAgdGhpcy5jYW1lcmEucG9zaXRpb24uY29weSh0aGlzLmJhc2VDYW1Qb3MpO1xuICAgIHRoaXMuY2FtZXJhLmxvb2tBdCh0aGlzLmNhbUxvb2tBdCk7XG5cbiAgICB0aGlzLmNvbXBvc2VyID0gbmV3IEVmZmVjdENvbXBvc2VyKHRoaXMucmVuZGVyZXIpO1xuICAgIHRoaXMuY29tcG9zZXIuYWRkUGFzcyhuZXcgUmVuZGVyUGFzcyh0aGlzLnNjZW5lLCB0aGlzLmNhbWVyYSkpO1xuICAgIHRoaXMuYmxvb21QYXNzID0gbmV3IFVucmVhbEJsb29tUGFzcyhuZXcgVEhSRUUuVmVjdG9yMig1MTIsIDM2MCksIDAuMjQsIDAuMzUsIDAuODUpO1xuICAgIHRoaXMuY29tcG9zZXIuYWRkUGFzcyh0aGlzLmJsb29tUGFzcyk7XG4gICAgdGhpcy5jb21wb3Nlci5hZGRQYXNzKG5ldyBPdXRwdXRQYXNzKCkpO1xuXG4gICAgdGhpcy5zZXR1cExpZ2h0cygpO1xuICAgIHRoaXMuYnVpbGRFbnZpcm9ubWVudCgpO1xuXG4gICAgLy8gSGVybyBob2xkZXIgKyBVbHRpbWF0ZSByaW5nXG4gICAgdGhpcy5oZXJvR3JvdXAucG9zaXRpb24uY29weShIRVJPX1BPUyk7XG4gICAgdGhpcy5oZXJvR3JvdXAucm90YXRpb24ueSA9IE1hdGguUEk7IC8vIGZhY2UgLVogdG93YXJkIGVuZW1pZXNcbiAgICB0aGlzLnNjZW5lLmFkZCh0aGlzLmhlcm9Hcm91cCk7XG5cbiAgICBjb25zdCB1bHRHZW8gPSBuZXcgVEhSRUUuUmluZ0dlb21ldHJ5KDAuNzIsIDAuOTYsIDI0KTtcbiAgICB1bHRHZW8ucm90YXRlWCgtTWF0aC5QSSAvIDIpO1xuICAgIGNvbnN0IHVsdE1hdCA9IG5ldyBUSFJFRS5NZXNoQmFzaWNNYXRlcmlhbCh7XG4gICAgICBjb2xvcjogJyNkODdlZmYnLFxuICAgICAgc2lkZTogVEhSRUUuRG91YmxlU2lkZSxcbiAgICAgIHRyYW5zcGFyZW50OiB0cnVlLFxuICAgICAgb3BhY2l0eTogMCxcbiAgICB9KTtcbiAgICB0aGlzLmhlcm9VbHRSaW5nID0gbmV3IFRIUkVFLk1lc2godWx0R2VvLCB1bHRNYXQpO1xuICAgIHRoaXMuaGVyb1VsdFJpbmcucG9zaXRpb24uc2V0KDAsIDAuMDUsIDApO1xuICAgIHRoaXMuaGVyb0dyb3VwLmFkZCh0aGlzLmhlcm9VbHRSaW5nKTtcblxuICAgIC8vIEZvY3VzIHRhcmdldCByZXRpY2xlXG4gICAgY29uc3QgZm9jdXNHZW8gPSBuZXcgVEhSRUUuUmluZ0dlb21ldHJ5KDAuNTUsIDAuNzIsIDIwKTtcbiAgICBmb2N1c0dlby5yb3RhdGVYKC1NYXRoLlBJIC8gMik7XG4gICAgdGhpcy5mb2N1c1JpbmcgPSBuZXcgVEhSRUUuTWVzaChcbiAgICAgIGZvY3VzR2VvLFxuICAgICAgbmV3IFRIUkVFLk1lc2hCYXNpY01hdGVyaWFsKHsgY29sb3I6ICcjZmZkOTRhJywgc2lkZTogVEhSRUUuRG91YmxlU2lkZSwgdHJhbnNwYXJlbnQ6IHRydWUsIG9wYWNpdHk6IDAuOSB9KVxuICAgICk7XG4gICAgdGhpcy5mb2N1c1JpbmcudmlzaWJsZSA9IGZhbHNlO1xuICAgIHRoaXMuc2NlbmUuYWRkKHRoaXMuZm9jdXNSaW5nKTtcblxuICAgIHRoaXMucGV0YWxzID0gdGhpcy5jcmVhdGVQZXRhbHMoKTtcbiAgICB0aGlzLnNjZW5lLmFkZCh0aGlzLnBldGFscyk7XG5cbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICB0aGlzLnJlc2l6ZSgpO1xuICAgIHZvaWQgdGhpcy5wcmVsb2FkQXNzZXRzKCk7XG4gIH1cblxuICBwcml2YXRlIHNldHVwTGlnaHRzKCk6IHZvaWQge1xuICAgIGNvbnN0IGhlbWkgPSBuZXcgVEhSRUUuSGVtaXNwaGVyZUxpZ2h0KCcjZmZmM2RlJywgJyM0YTVjNDQnLCAxLjc1KTtcbiAgICB0aGlzLnNjZW5lLmFkZChoZW1pKTtcblxuICAgIGNvbnN0IGRpciA9IG5ldyBUSFJFRS5EaXJlY3Rpb25hbExpZ2h0KCcjZmZmMmQ0JywgMi43NSk7XG4gICAgZGlyLnBvc2l0aW9uLnNldCg1LjUsIDExLjUsIDcuMCk7XG4gICAgZGlyLmNhc3RTaGFkb3cgPSB0cnVlO1xuICAgIGRpci5zaGFkb3cubWFwU2l6ZS5zZXQoMTAyNCwgMTAyNCk7XG4gICAgZGlyLnNoYWRvdy5jYW1lcmEubmVhciA9IDE7XG4gICAgZGlyLnNoYWRvdy5jYW1lcmEuZmFyID0gMzA7XG4gICAgY29uc3QgZCA9IDkuMDtcbiAgICBkaXIuc2hhZG93LmNhbWVyYS5sZWZ0ID0gLWQ7XG4gICAgZGlyLnNoYWRvdy5jYW1lcmEucmlnaHQgPSBkO1xuICAgIGRpci5zaGFkb3cuY2FtZXJhLnRvcCA9IGQ7XG4gICAgZGlyLnNoYWRvdy5jYW1lcmEuYm90dG9tID0gLWQ7XG4gICAgZGlyLnNoYWRvdy5iaWFzID0gLTAuMDAxO1xuICAgIHRoaXMuc2NlbmUuYWRkKGRpcik7XG4gIH1cblxuICBwcml2YXRlIGxvYWRUZXgodXJsOiBzdHJpbmcsIGlzU1JHQjogYm9vbGVhbiwgcmVwZWF0WDogbnVtYmVyLCByZXBlYXRZOiBudW1iZXIpOiBUSFJFRS5UZXh0dXJlIHtcbiAgICBjb25zdCB0ZXggPSB0aGlzLnRleExvYWRlci5sb2FkKHVybCk7XG4gICAgdGV4LndyYXBTID0gVEhSRUUuUmVwZWF0V3JhcHBpbmc7XG4gICAgdGV4LndyYXBUID0gVEhSRUUuUmVwZWF0V3JhcHBpbmc7XG4gICAgdGV4LnJlcGVhdC5zZXQocmVwZWF0WCwgcmVwZWF0WSk7XG4gICAgaWYgKGlzU1JHQikgdGV4LmNvbG9yU3BhY2UgPSBUSFJFRS5TUkdCQ29sb3JTcGFjZTtcbiAgICByZXR1cm4gdGV4O1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZEVudmlyb25tZW50KCk6IHZvaWQge1xuICAgIGNvbnN0IGdyYXNzQ29sb3IgPSB0aGlzLmxvYWRUZXgoJ2Fzc2V0cy90ZXh0dXJlcy9tb3VudGFpbl9ncmFzcy5wbmcnLCB0cnVlLCA2LCA2KTtcbiAgICBjb25zdCBncmFzc05vcm0gPSB0aGlzLmxvYWRUZXgoJ2Fzc2V0cy90ZXh0dXJlcy9tb3VudGFpbl9ncmFzc19ub3JtYWwucG5nJywgZmFsc2UsIDYsIDYpO1xuICAgIGNvbnN0IGdyYXNzUm91Z2ggPSB0aGlzLmxvYWRUZXgoJ2Fzc2V0cy90ZXh0dXJlcy9tb3VudGFpbl9ncmFzc19yb3VnaG5lc3MucG5nJywgZmFsc2UsIDYsIDYpO1xuICAgIGNvbnN0IGdyYXNzTWF0ID0gbmV3IFRIUkVFLk1lc2hTdGFuZGFyZE1hdGVyaWFsKHtcbiAgICAgIG1hcDogZ3Jhc3NDb2xvcixcbiAgICAgIG5vcm1hbE1hcDogZ3Jhc3NOb3JtLFxuICAgICAgcm91Z2huZXNzTWFwOiBncmFzc1JvdWdoLFxuICAgICAgcm91Z2huZXNzOiAwLjksXG4gICAgICBtZXRhbG5lc3M6IDAuMCxcbiAgICB9KTtcbiAgICBjb25zdCB0ZXJyYWluID0gbmV3IFRIUkVFLk1lc2gobmV3IFRIUkVFLlBsYW5lR2VvbWV0cnkoMzQsIDM0KSwgZ3Jhc3NNYXQpO1xuICAgIHRlcnJhaW4ucm90YXRpb24ueCA9IC1NYXRoLlBJIC8gMjtcbiAgICB0ZXJyYWluLnBvc2l0aW9uLnNldCgwLCAtMC4wMiwgLTMpO1xuICAgIHRlcnJhaW4ucmVjZWl2ZVNoYWRvdyA9IHRydWU7XG4gICAgdGhpcy5zY2VuZS5hZGQodGVycmFpbik7XG5cbiAgICBjb25zdCBzdG9uZUNvbG9yID0gdGhpcy5sb2FkVGV4KCdhc3NldHMvdGV4dHVyZXMvc3RvbmVfcGF0aC5wbmcnLCB0cnVlLCAyLCA2KTtcbiAgICBjb25zdCBzdG9uZU5vcm0gPSB0aGlzLmxvYWRUZXgoJ2Fzc2V0cy90ZXh0dXJlcy9zdG9uZV9wYXRoX25vcm1hbC5wbmcnLCBmYWxzZSwgMiwgNik7XG4gICAgY29uc3Qgc3RvbmVSb3VnaCA9IHRoaXMubG9hZFRleCgnYXNzZXRzL3RleHR1cmVzL3N0b25lX3BhdGhfcm91Z2huZXNzLnBuZycsIGZhbHNlLCAyLCA2KTtcbiAgICBjb25zdCBzdG9uZU1hdCA9IG5ldyBUSFJFRS5NZXNoU3RhbmRhcmRNYXRlcmlhbCh7XG4gICAgICBtYXA6IHN0b25lQ29sb3IsXG4gICAgICBub3JtYWxNYXA6IHN0b25lTm9ybSxcbiAgICAgIHJvdWdobmVzc01hcDogc3RvbmVSb3VnaCxcbiAgICAgIHJvdWdobmVzczogMC44NSxcbiAgICAgIG1ldGFsbmVzczogMC4wNSxcbiAgICB9KTtcbiAgICBjb25zdCByb2FkID0gbmV3IFRIUkVFLk1lc2gobmV3IFRIUkVFLkJveEdlb21ldHJ5KDYuOCwgMC4wOCwgMjIuMCksIHN0b25lTWF0KTtcbiAgICByb2FkLnBvc2l0aW9uLnNldCgwLCAwLjAsIDEuMik7XG4gICAgcm9hZC5yZWNlaXZlU2hhZG93ID0gdHJ1ZTtcbiAgICB0aGlzLnNjZW5lLmFkZChyb2FkKTtcblxuICAgIGNvbnN0IHdvb2RNYXQgPSBuZXcgVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWwoeyBjb2xvcjogJyM2YjQxMjgnLCByb3VnaG5lc3M6IDAuOCB9KTtcbiAgICBjb25zdCBzdG9uZUN1cmJNYXQgPSBuZXcgVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWwoeyBjb2xvcjogJyM4YTgyNzUnLCByb3VnaG5lc3M6IDAuODUgfSk7XG5cbiAgICBmb3IgKGNvbnN0IHNpZGUgb2YgWy0zLjUyLCAzLjUyXSkge1xuICAgICAgY29uc3QgY3VyYiA9IG5ldyBUSFJFRS5NZXNoKG5ldyBUSFJFRS5Cb3hHZW9tZXRyeSgwLjI4LCAwLjI0LCAyMi4wKSwgc3RvbmVDdXJiTWF0KTtcbiAgICAgIGN1cmIucG9zaXRpb24uc2V0KHNpZGUsIDAuMTIsIDEuMik7XG4gICAgICBjdXJiLmNhc3RTaGFkb3cgPSB0cnVlO1xuICAgICAgY3VyYi5yZWNlaXZlU2hhZG93ID0gdHJ1ZTtcbiAgICAgIHRoaXMuc2NlbmUuYWRkKGN1cmIpO1xuXG4gICAgICBmb3IgKGxldCB6ID0gLTcuNTsgeiA8PSA3LjU7IHogKz0gMi4yKSB7XG4gICAgICAgIGNvbnN0IHBvc3QgPSBuZXcgVEhSRUUuTWVzaChuZXcgVEhSRUUuQ3lsaW5kZXJHZW9tZXRyeSgwLjA4LCAwLjEsIDAuNjUsIDYpLCB3b29kTWF0KTtcbiAgICAgICAgcG9zdC5wb3NpdGlvbi5zZXQoc2lkZSAqIDEuMTIsIDAuMzIsIHopO1xuICAgICAgICBwb3N0LmNhc3RTaGFkb3cgPSB0cnVlO1xuICAgICAgICB0aGlzLnNjZW5lLmFkZChwb3N0KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBPdXRwb3N0IEdhcnJpc29uIERlZmVuc2UgVGhyZXNob2xkIExpbmUgYXQgeiA9IDAuNzJcbiAgICBjb25zdCBsaW5lR2VvID0gbmV3IFRIUkVFLlBsYW5lR2VvbWV0cnkoNi40LCAwLjEyKTtcbiAgICBsaW5lR2VvLnJvdGF0ZVgoLU1hdGguUEkgLyAyKTtcbiAgICBjb25zdCBsaW5lTWF0ID0gbmV3IFRIUkVFLk1lc2hCYXNpY01hdGVyaWFsKHsgY29sb3I6ICcjZjJiODRiJywgdHJhbnNwYXJlbnQ6IHRydWUsIG9wYWNpdHk6IDAuNTggfSk7XG4gICAgY29uc3QgZGVmZW5zZUxpbmUgPSBuZXcgVEhSRUUuTWVzaChsaW5lR2VvLCBsaW5lTWF0KTtcbiAgICBkZWZlbnNlTGluZS5wb3NpdGlvbi5zZXQoMCwgMC4wNTUsIDAuNzIpO1xuICAgIHRoaXMuc2NlbmUuYWRkKGRlZmVuc2VMaW5lKTtcblxuICAgIC8vIERpc3RhbnQgc3R5bGl6ZWQgbW91bnRhaW5zIHNpbGhvdWV0dGVcbiAgICBjb25zdCBtdG5NYXQgPSBuZXcgVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWwoeyBjb2xvcjogJyM0ZDZmODInLCByb3VnaG5lc3M6IDAuOTUsIGZsYXRTaGFkaW5nOiB0cnVlIH0pO1xuICAgIGNvbnN0IHBlYWtzID0gW1xuICAgICAgWy0xMCwgNC41LCAtMTgsIDddLFxuICAgICAgWy0zLjUsIDUuMiwgLTIwLCA4XSxcbiAgICAgIFs0LjUsIDQuOCwgLTE5LCA3LjVdLFxuICAgICAgWzExLCA0LjIsIC0xNywgNi44XSxcbiAgICBdO1xuICAgIGZvciAoY29uc3QgW3gsIGgsIHosIHJdIG9mIHBlYWtzKSB7XG4gICAgICBjb25zdCBjb25lID0gbmV3IFRIUkVFLk1lc2gobmV3IFRIUkVFLkNvbmVHZW9tZXRyeShyLCBoICogMiwgNiksIG10bk1hdCk7XG4gICAgICBjb25lLnBvc2l0aW9uLnNldCh4LCBoICogMC42LCB6KTtcbiAgICAgIHRoaXMuc2NlbmUuYWRkKGNvbmUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlUGV0YWxzKCk6IFRIUkVFLlBvaW50cyB7XG4gICAgY29uc3QgY291bnQgPSA0ODtcbiAgICBjb25zdCBwb3MgPSBuZXcgRmxvYXQzMkFycmF5KGNvdW50ICogMyk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBwb3NbaSAqIDNdID0gKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTQ7XG4gICAgICBwb3NbaSAqIDMgKyAxXSA9IDAuNSArIE1hdGgucmFuZG9tKCkgKiA1O1xuICAgICAgcG9zW2kgKiAzICsgMl0gPSAtOCArIE1hdGgucmFuZG9tKCkgKiAxMjtcbiAgICB9XG4gICAgY29uc3QgZ2VvID0gbmV3IFRIUkVFLkJ1ZmZlckdlb21ldHJ5KCk7XG4gICAgZ2VvLnNldEF0dHJpYnV0ZSgncG9zaXRpb24nLCBuZXcgVEhSRUUuQnVmZmVyQXR0cmlidXRlKHBvcywgMykpO1xuICAgIGNvbnN0IG1hdCA9IG5ldyBUSFJFRS5Qb2ludHNNYXRlcmlhbCh7IGNvbG9yOiAnI2ZmYWNjMycsIHNpemU6IDAuMTYsIHRyYW5zcGFyZW50OiB0cnVlLCBvcGFjaXR5OiAwLjg1IH0pO1xuICAgIHJldHVybiBuZXcgVEhSRUUuUG9pbnRzKGdlbywgbWF0KTtcbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgcHJlbG9hZEFzc2V0cygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBjb25zdCBlbnRyaWVzOiBbc3RyaW5nLCBzdHJpbmddW10gPSBbXG4gICAgICBbJ2hlcm8nLCAnYXNzZXRzL21vZGVscy9oZXJvX3NoaXhpYW4uZ2xiJ10sXG4gICAgICBbJ3NwZWFybWFuJywgVFJPT1BfQVJDSEVUWVBFUy5zcGVhcm1hbi5tb2RlbFBhdGhdLFxuICAgICAgWydjcm9zc2JvdycsIFRST09QX0FSQ0hFVFlQRVMuY3Jvc3Nib3cubW9kZWxQYXRoXSxcbiAgICAgIFsnc2hpZWxkJywgVFJPT1BfQVJDSEVUWVBFUy5zaGllbGQubW9kZWxQYXRoXSxcbiAgICAgIFsnYmFuZGl0JywgRU5FTVlfQVJDSEVUWVBFUy5iYW5kaXQubW9kZWxQYXRoXSxcbiAgICAgIFsnYXJjaGVyJywgRU5FTVlfQVJDSEVUWVBFUy5hcmNoZXIubW9kZWxQYXRoXSxcbiAgICAgIFsnd29sZicsIEVORU1ZX0FSQ0hFVFlQRVMud29sZi5tb2RlbFBhdGhdLFxuICAgICAgWydoZWF2eScsIEVORU1ZX0FSQ0hFVFlQRVMuaGVhdnkubW9kZWxQYXRoXSxcbiAgICAgIFsnYm9zcycsIEVORU1ZX0FSQ0hFVFlQRVMuYm9zcy5tb2RlbFBhdGhdLFxuICAgICAgWydvdXRwb3N0JywgJ2Fzc2V0cy9tb2RlbHMvb3V0cG9zdF9nYXRlLmdsYiddLFxuICAgICAgWydnYXRlJywgJ2Fzc2V0cy9tb2RlbHMvZW52X2dhdGUuZ2xiJ10sXG4gICAgICBbJ3Nha3VyYScsICdhc3NldHMvbW9kZWxzL2Vudl9zYWt1cmEuZ2xiJ10sXG4gICAgICBbJ2JhbWJvbycsICdhc3NldHMvbW9kZWxzL2Vudl9iYW1ib28uZ2xiJ10sXG4gICAgXTtcblxuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgZW50cmllcy5tYXAoYXN5bmMgKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgdHJ5IHtcbiAgICAgICAgICBjb25zdCBnbHRmID0gYXdhaXQgdGhpcy5sb2FkZXIubG9hZEFzeW5jKHVybCk7XG4gICAgICAgICAgY29uc3Qgcm9vdCA9IGdsdGYuc2NlbmU7XG4gICAgICAgICAgY29uc3QgYm94ID0gbmV3IFRIUkVFLkJveDMoKS5zZXRGcm9tT2JqZWN0KHJvb3QpO1xuICAgICAgICAgIHJvb3QucG9zaXRpb24ueSAtPSBib3gubWluLnk7XG4gICAgICAgICAgcm9vdC50cmF2ZXJzZSgob2JqKSA9PiB7XG4gICAgICAgICAgICBpZiAoKG9iaiBhcyBUSFJFRS5NZXNoKS5pc01lc2gpIHtcbiAgICAgICAgICAgICAgb2JqLmNhc3RTaGFkb3cgPSB0cnVlO1xuICAgICAgICAgICAgICBvYmoucmVjZWl2ZVNoYWRvdyA9IHRydWU7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgdGhpcy5tb2RlbFRlbXBsYXRlcy5zZXQoa2V5LCByb290KTtcbiAgICAgICAgfSBjYXRjaCAoZXJyKSB7XG4gICAgICAgICAgY29uc29sZS53YXJuKCdGYWlsZWQgdG8gbG9hZCBtb2RlbCcsIHVybCwgZXJyKTtcbiAgICAgICAgfVxuICAgICAgfSlcbiAgICApO1xuXG4gICAgLy8gTW91bnQgSGVybyBTaGl4aWFuXG4gICAgY29uc3QgaGVyb1RwbCA9IHRoaXMubW9kZWxUZW1wbGF0ZXMuZ2V0KCdoZXJvJyk7XG4gICAgaWYgKGhlcm9UcGwpIHtcbiAgICAgIHRoaXMuaGVyb01vZGVsID0gaGVyb1RwbC5jbG9uZSh0cnVlKTtcbiAgICAgIHRoaXMuaGVyb01vZGVsLnNjYWxlLnNldFNjYWxhcigxLjA2KTtcbiAgICAgIHRoaXMuaGVyb0dyb3VwLmFkZCh0aGlzLmhlcm9Nb2RlbCk7XG4gICAgfVxuXG4gICAgLy8gTW91bnQgWXVubGluZyBIb21lIE91dHBvc3QgR2F0ZSBQb3N0cyAoZmxhbmtpbmcgdGhlIHJvYWQgYXQgeiA9IDEuNilcbiAgICBjb25zdCBvdXRwb3N0VHBsID0gdGhpcy5tb2RlbFRlbXBsYXRlcy5nZXQoJ291dHBvc3QnKTtcbiAgICBpZiAob3V0cG9zdFRwbCkge1xuICAgICAgY29uc3Qgb3V0cG9zdCA9IG91dHBvc3RUcGwuY2xvbmUodHJ1ZSk7XG4gICAgICBvdXRwb3N0LnBvc2l0aW9uLnNldCgwLCAwLCAxLjU1KTtcbiAgICAgIHRoaXMuc2NlbmUuYWRkKG91dHBvc3QpO1xuICAgIH1cblxuICAgIC8vIE1vdW50IEVuZW15IFBhc3MgR2F0ZSArIEZsYW5raW5nIFRyZWVzXG4gICAgY29uc3QgZ2F0ZVRwbCA9IHRoaXMubW9kZWxUZW1wbGF0ZXMuZ2V0KCdnYXRlJyk7XG4gICAgaWYgKGdhdGVUcGwpIHtcbiAgICAgIGNvbnN0IGdhdGUgPSBnYXRlVHBsLmNsb25lKHRydWUpO1xuICAgICAgZ2F0ZS5wb3NpdGlvbi5zZXQoMCwgMCwgLTkuMik7XG4gICAgICBnYXRlLnNjYWxlLnNldFNjYWxhcigwLjk1KTtcbiAgICAgIHRoaXMuc2NlbmUuYWRkKGdhdGUpO1xuICAgIH1cblxuICAgIGNvbnN0IHNha3VyYVRwbCA9IHRoaXMubW9kZWxUZW1wbGF0ZXMuZ2V0KCdzYWt1cmEnKTtcbiAgICBpZiAoc2FrdXJhVHBsKSB7XG4gICAgICBmb3IgKGNvbnN0IFt4LCB6LCBzLCByeV0gb2YgW1xuICAgICAgICBbLTQuOSwgLTUuNiwgMS4wNSwgMC40XSxcbiAgICAgICAgWzUuMCwgLTQuOCwgMS4xLCAtMC44XSxcbiAgICAgICAgWy01LjMsIC0xLjYsIDAuOTUsIDEuMl0sXG4gICAgICAgIFs1LjMsIC0xLjQsIDAuOTUsIDIuMV0sXG4gICAgICBdKSB7XG4gICAgICAgIGNvbnN0IHQgPSBzYWt1cmFUcGwuY2xvbmUodHJ1ZSk7XG4gICAgICAgIHQucG9zaXRpb24uc2V0KHgsIDAsIHopO1xuICAgICAgICB0LnNjYWxlLnNldFNjYWxhcihzKTtcbiAgICAgICAgdC5yb3RhdGlvbi55ID0gcnk7XG4gICAgICAgIHRoaXMuc2NlbmUuYWRkKHQpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IGJhbWJvb1RwbCA9IHRoaXMubW9kZWxUZW1wbGF0ZXMuZ2V0KCdiYW1ib28nKTtcbiAgICBpZiAoYmFtYm9vVHBsKSB7XG4gICAgICBmb3IgKGNvbnN0IFt4LCB6LCBzLCByeV0gb2YgW1xuICAgICAgICBbLTQuMywgLTMuMiwgMS4wLCAwLjNdLFxuICAgICAgICBbNC4zLCAtMi45LCAxLjAsIDEuNV0sXG4gICAgICAgIFstNC40LCAtNy4yLCAxLjEsIDAuOV0sXG4gICAgICAgIFs0LjQsIC03LjAsIDEuMSwgMi40XSxcbiAgICAgIF0pIHtcbiAgICAgICAgY29uc3QgYiA9IGJhbWJvb1RwbC5jbG9uZSh0cnVlKTtcbiAgICAgICAgYi5wb3NpdGlvbi5zZXQoeCwgMCwgeik7XG4gICAgICAgIGIuc2NhbGUuc2V0U2NhbGFyKHMpO1xuICAgICAgICBiLnJvdGF0aW9uLnkgPSByeTtcbiAgICAgICAgdGhpcy5zY2VuZS5hZGQoYik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgKGV2KSA9PiB7XG4gICAgICBjb25zdCByZWN0ID0gdGhpcy5jYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgICBjb25zdCBuZGMgPSBuZXcgVEhSRUUuVmVjdG9yMihcbiAgICAgICAgKChldi5jbGllbnRYIC0gcmVjdC5sZWZ0KSAvIHJlY3Qud2lkdGgpICogMiAtIDEsXG4gICAgICAgIC0oKGV2LmNsaWVudFkgLSByZWN0LnRvcCkgLyByZWN0LmhlaWdodCkgKiAyICsgMVxuICAgICAgKTtcbiAgICAgIHRoaXMucmF5Y2FzdGVyLnNldEZyb21DYW1lcmEobmRjLCB0aGlzLmNhbWVyYSk7XG4gICAgICBjb25zdCBoaXRUYXJnZXRzOiBUSFJFRS5PYmplY3QzRFtdID0gW107XG4gICAgICBmb3IgKGNvbnN0IHZpcyBvZiB0aGlzLmVuZW15VmlzdWFscy52YWx1ZXMoKSkge1xuICAgICAgICBoaXRUYXJnZXRzLnB1c2godmlzLmhpdFNwaGVyZSk7XG4gICAgICB9XG4gICAgICBjb25zdCBoaXRzID0gdGhpcy5yYXljYXN0ZXIuaW50ZXJzZWN0T2JqZWN0cyhoaXRUYXJnZXRzLCBmYWxzZSk7XG4gICAgICBpZiAoaGl0cy5sZW5ndGggPiAwKSB7XG4gICAgICAgIGNvbnN0IGVpZCA9IGhpdHNbMF0ub2JqZWN0LnVzZXJEYXRhLmVuZW15SWQgYXMgbnVtYmVyIHwgdW5kZWZpbmVkO1xuICAgICAgICBpZiAoZWlkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgICAgICB0aGlzLm9uU2VsZWN0RW5lbXkoZWlkKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB0aGlzLmNvbnRleHRMb3N0ID0gdHJ1ZTtcbiAgICB9KTtcbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRyZXN0b3JlZCcsICgpID0+IHtcbiAgICAgIHRoaXMuY29udGV4dExvc3QgPSBmYWxzZTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyByZXNpemUoKTogdm9pZCB7XG4gICAgY29uc3QgcGFyZW50ID0gdGhpcy5jYW52YXMucGFyZW50RWxlbWVudDtcbiAgICBpZiAoIXBhcmVudCkgcmV0dXJuO1xuICAgIGNvbnN0IHcgPSBNYXRoLm1heCgyNDAsIHBhcmVudC5jbGllbnRXaWR0aCk7XG4gICAgY29uc3QgaCA9IE1hdGgubWF4KDE4MCwgcGFyZW50LmNsaWVudEhlaWdodCk7XG4gICAgY29uc3QgYXNwZWN0ID0gdyAvIGg7XG4gICAgdGhpcy5jYW1lcmEuYXNwZWN0ID0gYXNwZWN0O1xuXG4gICAgLy8gQ2xvc2VyLCBsb3dlci1hbmdsZSBoZXJvaWMgY2FtZXJhIG9uIGxhbmRzY2FwZS9kZXNrdG9wOyBhZGFwdCBGT1YgJiBaIHNtb290aGx5IG9uIHBvcnRyYWl0IHBob25lc1xuICAgIGlmIChhc3BlY3QgPCAxLjApIHtcbiAgICAgIGNvbnN0IHQgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCAoMS4wIC0gYXNwZWN0KSAvIDAuNTUpKTtcbiAgICAgIHRoaXMuY2FtZXJhLmZvdiA9IDU4ICsgdCAqIDEwO1xuICAgICAgdGhpcy5iYXNlQ2FtUG9zLnNldCgwLCAzLjE1ICsgdCAqIDAuNTUsIDcuOCArIHQgKiAxLjY1KTtcbiAgICAgIHRoaXMuY2FtTG9va0F0LnNldCgwLCAwLjQ1LCAwLjIpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmNhbWVyYS5mb3YgPSA1ODtcbiAgICAgIHRoaXMuYmFzZUNhbVBvcy5zZXQoMCwgMi45NSwgNy40NSk7XG4gICAgICB0aGlzLmNhbUxvb2tBdC5zZXQoMCwgMC40NSwgMC4yNSk7XG4gICAgfVxuXG4gICAgLy8gU2hpZnQgZnJ1c3R1bSB2ZXJ0aWNhbGx5IHNvIFNoaXhpYW4sIGdhcnJpc29uLCBhbmQgZW5lbXkgYXBwcm9hY2ggc2l0IGluIHVwcGVyIH41MC01NSUgYWJvdmUgdGhlIHRyYW5zbHVjZW50IGJvYXJkXG4gICAgY29uc3Qgb2Zmc2V0RnJhYyA9IGFzcGVjdCA8IDEuMCA/IDAuMTg1IDogMC4yMDtcbiAgICB0aGlzLmNhbWVyYS5zZXRWaWV3T2Zmc2V0KHcsIGgsIDAsIE1hdGgucm91bmQoaCAqIG9mZnNldEZyYWMpLCB3LCBoKTtcbiAgICB0aGlzLmNhbWVyYS5wb3NpdGlvbi5jb3B5KHRoaXMuYmFzZUNhbVBvcyk7XG4gICAgdGhpcy5jYW1lcmEubG9va0F0KHRoaXMuY2FtTG9va0F0KTtcbiAgICB0aGlzLmNhbWVyYS51cGRhdGVQcm9qZWN0aW9uTWF0cml4KCk7XG5cbiAgICB0aGlzLnJlbmRlcmVyLnNldFNpemUodywgaCwgZmFsc2UpO1xuICAgIHRoaXMuY29tcG9zZXIuc2V0U2l6ZSh3LCBoKTtcbiAgICB0aGlzLmJsb29tUGFzcy5zZXRTaXplKE1hdGgubWF4KDEyOCwgTWF0aC5mbG9vcih3ICogMC41KSksIE1hdGgubWF4KDEyOCwgTWF0aC5mbG9vcihoICogMC41KSkpO1xuICB9XG5cbiAgcHVibGljIGdldEhlcm9TY3JlZW5Qb3MoKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICBjb25zdCBwID0gdGhpcy5wcm9qZWN0VG9PdmVybGF5KG5ldyBUSFJFRS5WZWN0b3IzKEhFUk9fUE9TLngsIDEuMDUsIEhFUk9fUE9TLnopKTtcbiAgICByZXR1cm4geyB4OiBwLngsIHk6IHAueSB9O1xuICB9XG5cbiAgcHVibGljIHRyaWdnZXJIZXJvQ2hhcmdlUHVsc2UoY29sb3I6IEdlbUNvbG9yKTogdm9pZCB7XG4gICAgY29uc3QgaGV4ID0gRUxFTUVOVFNbY29sb3JdLmdsb3dIZXg7XG4gICAgY29uc3QgcmluZ0dlbyA9IG5ldyBUSFJFRS5SaW5nR2VvbWV0cnkoMC4yOCwgMC40NCwgMjApO1xuICAgIHJpbmdHZW8ucm90YXRlWCgtTWF0aC5QSSAvIDIpO1xuICAgIGNvbnN0IHJpbmdNYXQgPSBuZXcgVEhSRUUuTWVzaEJhc2ljTWF0ZXJpYWwoe1xuICAgICAgY29sb3I6IGhleCxcbiAgICAgIHNpZGU6IFRIUkVFLkRvdWJsZVNpZGUsXG4gICAgICB0cmFuc3BhcmVudDogdHJ1ZSxcbiAgICAgIG9wYWNpdHk6IDAuOTIsXG4gICAgfSk7XG4gICAgY29uc3QgcmluZyA9IG5ldyBUSFJFRS5NZXNoKHJpbmdHZW8sIHJpbmdNYXQpO1xuICAgIHJpbmcucG9zaXRpb24uc2V0KEhFUk9fUE9TLngsIDAuMTIsIEhFUk9fUE9TLnopO1xuICAgIHRoaXMuc2NlbmUuYWRkKHJpbmcpO1xuICAgIHRoaXMucmluZ1dhdmVzLnB1c2goeyBtZXNoOiByaW5nLCBsaWZlOiAwLjM0LCBtYXhMaWZlOiAwLjM0LCBtYXhTY2FsZTogMi4zIH0pO1xuICB9XG5cbiAgcHVibGljIHRyaWdnZXJIZXJvU2hvb3QoXG4gICAgdGFyZ2V0UG9zOiBUSFJFRS5WZWN0b3IzLFxuICAgIGNvbG9yOiBHZW1Db2xvciB8ICdnb2xkJyxcbiAgICBwaWVyY2luZyA9IGZhbHNlLFxuICAgIG9uQXJyaXZlPzogKCkgPT4gdm9pZFxuICApOiB2b2lkIHtcbiAgICB0aGlzLmhlcm9Cb3dQdWxsID0gMS4wO1xuICAgIGNvbnN0IGR4ID0gdGFyZ2V0UG9zLnggLSBIRVJPX1BPUy54O1xuICAgIGNvbnN0IGR6ID0gdGFyZ2V0UG9zLnogLSBIRVJPX1BPUy56O1xuICAgIHRoaXMuaGVyb0dyb3VwLnJvdGF0aW9uLnkgPSBNYXRoLmF0YW4yKGR4LCBkeik7XG5cbiAgICBjb25zdCBhcnJvd0dycCA9IG5ldyBUSFJFRS5Hcm91cCgpO1xuICAgIGNvbnN0IGVsZW1IZXggPSBjb2xvciA9PT0gJ2dvbGQnID8gJyNmZmUwODInIDogRUxFTUVOVFNbY29sb3JdLmdsb3dIZXg7XG4gICAgY29uc3Qgc2hhZnQgPSBuZXcgVEhSRUUuTWVzaChcbiAgICAgIG5ldyBUSFJFRS5DeWxpbmRlckdlb21ldHJ5KDAuMDM1LCAwLjAzNSwgMC43MiwgNiksXG4gICAgICBuZXcgVEhSRUUuTWVzaEJhc2ljTWF0ZXJpYWwoeyBjb2xvcjogZWxlbUhleCB9KVxuICAgICk7XG4gICAgc2hhZnQucm90YXRpb24ueCA9IE1hdGguUEkgLyAyO1xuICAgIGFycm93R3JwLmFkZChzaGFmdCk7XG5cbiAgICBjb25zdCBoZWFkID0gbmV3IFRIUkVFLk1lc2goXG4gICAgICBuZXcgVEhSRUUuQ29uZUdlb21ldHJ5KDAuMDksIDAuMjQsIDUpLFxuICAgICAgbmV3IFRIUkVFLk1lc2hCYXNpY01hdGVyaWFsKHsgY29sb3I6ICcjZmZmZmZmJyB9KVxuICAgICk7XG4gICAgaGVhZC5yb3RhdGlvbi54ID0gTWF0aC5QSSAvIDI7XG4gICAgaGVhZC5wb3NpdGlvbi56ID0gMC40O1xuICAgIGFycm93R3JwLmFkZChoZWFkKTtcblxuICAgIGNvbnN0IHN0YXJ0ID0gbmV3IFRIUkVFLlZlY3RvcjMoSEVST19QT1MueCwgMS4wNSwgSEVST19QT1MueiAtIDAuMyk7XG4gICAgY29uc3QgZW5kID0gdGFyZ2V0UG9zLmNsb25lKCk7XG4gICAgZW5kLnkgPSAwLjk7XG4gICAgYXJyb3dHcnAucG9zaXRpb24uY29weShzdGFydCk7XG4gICAgYXJyb3dHcnAubG9va0F0KGVuZCk7XG4gICAgdGhpcy5zY2VuZS5hZGQoYXJyb3dHcnApO1xuXG4gICAgdGhpcy5wcm9qZWN0aWxlcy5wdXNoKHtcbiAgICAgIG1lc2g6IGFycm93R3JwLFxuICAgICAgY29sb3IsXG4gICAgICBzdGFydCxcbiAgICAgIGVuZCxcbiAgICAgIHByb2dyZXNzOiAwLFxuICAgICAgc3BlZWQ6IHBpZXJjaW5nID8gNC42IDogNS42LFxuICAgICAgcGllcmNpbmcsXG4gICAgICBvbkFycml2ZSxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyVHJvb3BCb2x0KHN0YXJ0UG9zOiBUSFJFRS5WZWN0b3IzLCB0YXJnZXRQb3M6IFRIUkVFLlZlY3RvcjMsIG9uQXJyaXZlPzogKCkgPT4gdm9pZCk6IHZvaWQge1xuICAgIGNvbnN0IGJvbHRHcnAgPSBuZXcgVEhSRUUuR3JvdXAoKTtcbiAgICBjb25zdCBzaGFmdCA9IG5ldyBUSFJFRS5NZXNoKFxuICAgICAgbmV3IFRIUkVFLkN5bGluZGVyR2VvbWV0cnkoMC4wMjQsIDAuMDI0LCAwLjQ4LCA1KSxcbiAgICAgIG5ldyBUSFJFRS5NZXNoQmFzaWNNYXRlcmlhbCh7IGNvbG9yOiAnI2ZmZDU2ZScgfSlcbiAgICApO1xuICAgIHNoYWZ0LnJvdGF0aW9uLnggPSBNYXRoLlBJIC8gMjtcbiAgICBib2x0R3JwLmFkZChzaGFmdCk7XG5cbiAgICBjb25zdCBzdGFydCA9IG5ldyBUSFJFRS5WZWN0b3IzKHN0YXJ0UG9zLngsIDAuOTUsIHN0YXJ0UG9zLnogLSAwLjI1KTtcbiAgICBjb25zdCBlbmQgPSB0YXJnZXRQb3MuY2xvbmUoKTtcbiAgICBlbmQueSA9IDAuODU7XG4gICAgYm9sdEdycC5wb3NpdGlvbi5jb3B5KHN0YXJ0KTtcbiAgICBib2x0R3JwLmxvb2tBdChlbmQpO1xuICAgIHRoaXMuc2NlbmUuYWRkKGJvbHRHcnApO1xuXG4gICAgdGhpcy5wcm9qZWN0aWxlcy5wdXNoKHtcbiAgICAgIG1lc2g6IGJvbHRHcnAsXG4gICAgICBjb2xvcjogJ2dvbGQnLFxuICAgICAgc3RhcnQsXG4gICAgICBlbmQsXG4gICAgICBwcm9ncmVzczogMCxcbiAgICAgIHNwZWVkOiA2LjIsXG4gICAgICBwaWVyY2luZzogZmFsc2UsXG4gICAgICBvbkFycml2ZSxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyU2tpbGxWRlgoc2tpbGxJZDogR2VtQ29sb3IsIHRhcmdldFBvczogVEhSRUUuVmVjdG9yMyk6IHZvaWQge1xuICAgIGNvbnN0IGhleCA9IEVMRU1FTlRTW3NraWxsSWRdLmdsb3dIZXg7XG4gICAgY29uc3QgcmluZ0dlbyA9IG5ldyBUSFJFRS5SaW5nR2VvbWV0cnkoMC4zNSwgMC41OCwgMjQpO1xuICAgIHJpbmdHZW8ucm90YXRlWCgtTWF0aC5QSSAvIDIpO1xuICAgIGNvbnN0IHJpbmdNYXQgPSBuZXcgVEhSRUUuTWVzaEJhc2ljTWF0ZXJpYWwoeyBjb2xvcjogaGV4LCBzaWRlOiBUSFJFRS5Eb3VibGVTaWRlLCB0cmFuc3BhcmVudDogdHJ1ZSwgb3BhY2l0eTogMC45NSB9KTtcbiAgICBjb25zdCByaW5nID0gbmV3IFRIUkVFLk1lc2gocmluZ0dlbywgcmluZ01hdCk7XG4gICAgcmluZy5wb3NpdGlvbi5zZXQodGFyZ2V0UG9zLngsIDAuMTIsIHRhcmdldFBvcy56KTtcbiAgICB0aGlzLnNjZW5lLmFkZChyaW5nKTtcbiAgICB0aGlzLnJpbmdXYXZlcy5wdXNoKHsgbWVzaDogcmluZywgbGlmZTogMC40OCwgbWF4TGlmZTogMC40OCwgbWF4U2NhbGU6IHNraWxsSWQgPT09ICdmcm9zdCcgPyA0LjYgOiAzLjggfSk7XG5cbiAgICBpZiAoc2tpbGxJZCA9PT0gJ2Zyb3N0JyB8fCBza2lsbElkID09PSAnZmlyZScgfHwgc2tpbGxJZCA9PT0gJ3NwaXJpdCcpIHtcbiAgICAgIGNvbnN0IGNvbEdlbyA9IG5ldyBUSFJFRS5DeWxpbmRlckdlb21ldHJ5KDAuMzUsIDAuNzUsIDIuOCwgOCwgMSwgdHJ1ZSk7XG4gICAgICBjb25zdCBjb2xNYXQgPSBuZXcgVEhSRUUuTWVzaEJhc2ljTWF0ZXJpYWwoeyBjb2xvcjogaGV4LCBzaWRlOiBUSFJFRS5Eb3VibGVTaWRlLCB0cmFuc3BhcmVudDogdHJ1ZSwgb3BhY2l0eTogMC42NSB9KTtcbiAgICAgIGNvbnN0IGNvbCA9IG5ldyBUSFJFRS5NZXNoKGNvbEdlbywgY29sTWF0KTtcbiAgICAgIGNvbC5wb3NpdGlvbi5zZXQodGFyZ2V0UG9zLngsIDEuNCwgdGFyZ2V0UG9zLnopO1xuICAgICAgdGhpcy5zY2VuZS5hZGQoY29sKTtcbiAgICAgIHRoaXMuYnVyc3RzLnB1c2goeyBtZXNoOiBjb2wsIGxpZmU6IDAuNCwgbWF4TGlmZTogMC40LCBzY2FsZVJhdGU6IDEuOCB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlclRyb29wVXBncmFkZVZGWCh0eXBlOiBUcm9vcFR5cGUpOiB2b2lkIHtcbiAgICBjb25zdCBwb3MgPSBnZXRUcm9vcEFuY2hvclBvcyh0eXBlKTtcbiAgICBjb25zdCByaW5nR2VvID0gbmV3IFRIUkVFLlJpbmdHZW9tZXRyeSgwLjQsIDAuNjUsIDIwKTtcbiAgICByaW5nR2VvLnJvdGF0ZVgoLU1hdGguUEkgLyAyKTtcbiAgICBjb25zdCByaW5nID0gbmV3IFRIUkVFLk1lc2goXG4gICAgICByaW5nR2VvLFxuICAgICAgbmV3IFRIUkVFLk1lc2hCYXNpY01hdGVyaWFsKHsgY29sb3I6ICcjZmZkOTVlJywgc2lkZTogVEhSRUUuRG91YmxlU2lkZSwgdHJhbnNwYXJlbnQ6IHRydWUsIG9wYWNpdHk6IDAuOTUgfSlcbiAgICApO1xuICAgIHJpbmcucG9zaXRpb24uc2V0KHBvcy54LCAwLjEsIHBvcy56KTtcbiAgICB0aGlzLnNjZW5lLmFkZChyaW5nKTtcbiAgICB0aGlzLnJpbmdXYXZlcy5wdXNoKHsgbWVzaDogcmluZywgbGlmZTogMC41NSwgbWF4TGlmZTogMC41NSwgbWF4U2NhbGU6IDMuMCB9KTtcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VySGl0QnVyc3QocG9zOiBUSFJFRS5WZWN0b3IzLCBjb2xvcjogR2VtQ29sb3IgfCAnZ29sZCcsIHNjYWxlID0gMS4wKTogdm9pZCB7XG4gICAgY29uc3QgaGV4ID0gY29sb3IgPT09ICdnb2xkJyA/ICcjZmZlMDgyJyA6IEVMRU1FTlRTW2NvbG9yXS5nbG93SGV4O1xuICAgIGNvbnN0IGdlbyA9IG5ldyBUSFJFRS5JY29zYWhlZHJvbkdlb21ldHJ5KDAuMzIgKiBzY2FsZSwgMCk7XG4gICAgY29uc3QgbWF0ID0gbmV3IFRIUkVFLk1lc2hCYXNpY01hdGVyaWFsKHtcbiAgICAgIGNvbG9yOiBoZXgsXG4gICAgICB0cmFuc3BhcmVudDogdHJ1ZSxcbiAgICAgIG9wYWNpdHk6IDAuOSxcbiAgICB9KTtcbiAgICBjb25zdCBtZXNoID0gbmV3IFRIUkVFLk1lc2goZ2VvLCBtYXQpO1xuICAgIG1lc2gucG9zaXRpb24uc2V0KHBvcy54LCAwLjg1LCBwb3Mueik7XG4gICAgdGhpcy5zY2VuZS5hZGQobWVzaCk7XG4gICAgdGhpcy5idXJzdHMucHVzaCh7IG1lc2gsIGxpZmU6IDAuMjQsIG1heExpZmU6IDAuMjQsIHNjYWxlUmF0ZTogMy42ICogc2NhbGUgfSk7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlckxpZ2h0bmluZ0NoYWluKHBvaW50czogVEhSRUUuVmVjdG9yM1tdKTogdm9pZCB7XG4gICAgaWYgKHBvaW50cy5sZW5ndGggPCAyKSByZXR1cm47XG4gICAgY29uc3QgdmVydHM6IFRIUkVFLlZlY3RvcjNbXSA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgcG9pbnRzLmxlbmd0aCAtIDE7IGkrKykge1xuICAgICAgY29uc3QgYSA9IHBvaW50c1tpXS5jbG9uZSgpLnNldFkoMC45NSk7XG4gICAgICBjb25zdCBiID0gcG9pbnRzW2kgKyAxXS5jbG9uZSgpLnNldFkoMC45NSk7XG4gICAgICBjb25zdCBtaWQgPSBhLmNsb25lKCkubGVycChiLCAwLjUpO1xuICAgICAgbWlkLnggKz0gKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC40NTtcbiAgICAgIG1pZC55ICs9IDAuNDUgKyBNYXRoLnJhbmRvbSgpICogMC40O1xuICAgICAgdmVydHMucHVzaChhLCBtaWQsIGIpO1xuICAgIH1cbiAgICBjb25zdCBnZW8gPSBuZXcgVEhSRUUuQnVmZmVyR2VvbWV0cnkoKS5zZXRGcm9tUG9pbnRzKHZlcnRzKTtcbiAgICBjb25zdCBtYXQgPSBuZXcgVEhSRUUuTGluZUJhc2ljTWF0ZXJpYWwoeyBjb2xvcjogJyNmZmU5NjYnLCB0cmFuc3BhcmVudDogdHJ1ZSwgb3BhY2l0eTogMSB9KTtcbiAgICBjb25zdCBsaW5lID0gbmV3IFRIUkVFLkxpbmUoZ2VvLCBtYXQpO1xuICAgIHRoaXMuc2NlbmUuYWRkKGxpbmUpO1xuICAgIHRoaXMuYXJjcy5wdXNoKHsgbGluZSwgbGlmZTogMC4yOCwgbWF4TGlmZTogMC4yOCB9KTtcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyU2hha2UoaW50ZW5zaXR5ID0gMC4xNiwgZHVyYXRpb24gPSAwLjIyKTogdm9pZCB7XG4gICAgdGhpcy5zaGFrZUludGVuc2l0eSA9IE1hdGgubWF4KHRoaXMuc2hha2VJbnRlbnNpdHksIGludGVuc2l0eSk7XG4gICAgdGhpcy5zaGFrZVRpbWVyID0gTWF0aC5tYXgodGhpcy5zaGFrZVRpbWVyLCBkdXJhdGlvbik7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlckhlcm9IdXJ0KCk6IHZvaWQge1xuICAgIHRoaXMuaGVyb0h1cnRUaW1lciA9IDAuMztcbiAgICB0aGlzLnRyaWdnZXJTaGFrZSgwLjI0LCAwLjI4KTtcbiAgfVxuXG4gIHByaXZhdGUgZmxvYXRTZXEgPSAwO1xuXG4gIHB1YmxpYyBzcGF3bkZsb2F0aW5nVGV4dCh3b3JsZFBvczogVEhSRUUuVmVjdG9yMywgdGV4dDogc3RyaW5nLCBjb2xvcjogc3RyaW5nLCBzY2FsZSA9IDEuMCk6IHZvaWQge1xuICAgIGNvbnN0IGVsID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgZWwuY2xhc3NOYW1lID0gJ2Zsb2F0LWRtZyc7XG4gICAgZWwudGV4dENvbnRlbnQgPSB0ZXh0O1xuICAgIGVsLnN0eWxlLmNvbG9yID0gY29sb3I7XG4gICAgZWwuc3R5bGUuZm9udFNpemUgPSBgJHtNYXRoLnJvdW5kKDE0ICogc2NhbGUpfXB4YDtcbiAgICB0aGlzLm92ZXJsYXkuYXBwZW5kQ2hpbGQoZWwpO1xuXG4gICAgY29uc3Qgc2xvdCA9IHRoaXMuZmxvYXRTZXErKyAlIDQ7XG4gICAgY29uc3QgeE9mZnNldHMgPSBbLTAuNTUsIDAuNTUsIC0wLjM1LCAwLjM1XTtcbiAgICBjb25zdCB5T2Zmc2V0cyA9IFswLjU1LCAwLjc4LCAwLjQyLCAwLjkyXTtcblxuICAgIGNvbnN0IGZkOiBGbG9hdGluZ0RhbWFnZSA9IHtcbiAgICAgIGlkOiBNYXRoLnJhbmRvbSgpLFxuICAgICAgd29ybGRYOiB3b3JsZFBvcy54ICsgeE9mZnNldHNbc2xvdF0sXG4gICAgICB3b3JsZFk6IHlPZmZzZXRzW3Nsb3RdLFxuICAgICAgd29ybGRaOiB3b3JsZFBvcy56LFxuICAgICAgdGV4dCxcbiAgICAgIGNvbG9yLFxuICAgICAgc2NhbGUsXG4gICAgICBsaWZlOiAwLjc1LFxuICAgICAgbWF4TGlmZTogMC43NSxcbiAgICB9O1xuXG4gICAgY29uc3Qgc3RhcnQgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICBjb25zdCB0aWNrRmxvYXQgPSAoKSA9PiB7XG4gICAgICBjb25zdCBlbGFwc2VkID0gKHBlcmZvcm1hbmNlLm5vdygpIC0gc3RhcnQpIC8gMTAwMDtcbiAgICAgIGlmIChlbGFwc2VkID49IGZkLm1heExpZmUgfHwgIWVsLmlzQ29ubmVjdGVkKSB7XG4gICAgICAgIGVsLnJlbW92ZSgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBwID0gbmV3IFRIUkVFLlZlY3RvcjMoZmQud29ybGRYLCBmZC53b3JsZFkgKyBlbGFwc2VkICogMC40NSwgZmQud29ybGRaKTtcbiAgICAgIGNvbnN0IHByb2ogPSB0aGlzLnByb2plY3RUb092ZXJsYXkocCk7XG4gICAgICBlbC5zdHlsZS5sZWZ0ID0gYCR7cHJvai54fXB4YDtcbiAgICAgIGVsLnN0eWxlLnRvcCA9IGAke3Byb2oueX1weGA7XG4gICAgICBlbC5zdHlsZS5vcGFjaXR5ID0gYCR7TWF0aC5tYXgoMCwgMSAtIE1hdGgucG93KGVsYXBzZWQgLyBmZC5tYXhMaWZlLCAxLjgpKX1gO1xuICAgICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRpY2tGbG9hdCk7XG4gICAgfTtcbiAgICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGlja0Zsb2F0KTtcbiAgfVxuXG4gIHByaXZhdGUgcHJvamVjdFRvT3ZlcmxheSh3b3JsZFBvczogVEhSRUUuVmVjdG9yMyk6IHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IHZpc2libGU6IGJvb2xlYW4gfSB7XG4gICAgY29uc3QgdiA9IHdvcmxkUG9zLmNsb25lKCkucHJvamVjdCh0aGlzLmNhbWVyYSk7XG4gICAgY29uc3QgdyA9IHRoaXMub3ZlcmxheS5jbGllbnRXaWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5vdmVybGF5LmNsaWVudEhlaWdodDtcbiAgICByZXR1cm4ge1xuICAgICAgeDogKHYueCAqIDAuNSArIDAuNSkgKiB3LFxuICAgICAgeTogKC12LnkgKiAwLjUgKyAwLjUpICogaCxcbiAgICAgIHZpc2libGU6IHYueiA8IDEsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgZW5zdXJlVHJvb3BWaXN1YWwodHJvb3A6IFRyb29wU3F1YWRTdGF0ZSk6IFRyb29wVmlzdWFsR3JvdXAge1xuICAgIGxldCBncnAgPSB0aGlzLnRyb29wVmlzdWFscy5nZXQodHJvb3AudHlwZSk7XG4gICAgY29uc3QgdHBsID0gdGhpcy5tb2RlbFRlbXBsYXRlcy5nZXQodHJvb3AudHlwZSk7XG4gICAgY29uc3QgZGVzaXJlZENvdW50ID0gdHJvb3Auc3F1YWRTaXplO1xuXG4gICAgaWYgKCFncnApIHtcbiAgICAgIGNvbnN0IHRhZ0VsID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICB0YWdFbC5jbGFzc05hbWUgPSAndHJvb3AtdGFnJztcbiAgICAgIHRhZ0VsLmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cInRyb29wLW5hbWUtcm93XCI+PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ0cm9vcC1ocC10cmFja1wiPjxkaXYgY2xhc3M9XCJ0cm9vcC1ocC1maWxsXCI+PC9kaXY+PC9kaXY+XG4gICAgICBgO1xuICAgICAgdGhpcy5vdmVybGF5LmFwcGVuZENoaWxkKHRhZ0VsKTtcbiAgICAgIGdycCA9IHtcbiAgICAgICAgdHlwZTogdHJvb3AudHlwZSxcbiAgICAgICAgdW5pdHM6IFtdLFxuICAgICAgICBhdXJhUmluZ3M6IFtdLFxuICAgICAgICB0YWdFbCxcbiAgICAgICAgYnVpbHRDb3VudDogMCxcbiAgICAgIH07XG4gICAgICB0aGlzLnRyb29wVmlzdWFscy5zZXQodHJvb3AudHlwZSwgZ3JwKTtcbiAgICB9XG5cbiAgICBpZiAoZ3JwLmJ1aWx0Q291bnQgIT09IGRlc2lyZWRDb3VudCAmJiB0cGwpIHtcbiAgICAgIC8vIFJlYnVpbGQgdW5pdCBtb2RlbHMgZm9yIGN1cnJlbnQgc3F1YWQgc2l6ZSBvbmNlIHRlbXBsYXRlIGlzIGxvYWRlZFxuICAgICAgZm9yIChjb25zdCB1IG9mIGdycC51bml0cykgdGhpcy5zY2VuZS5yZW1vdmUodSk7XG4gICAgICBncnAudW5pdHMgPSBbXTtcbiAgICAgIGdycC5hdXJhUmluZ3MgPSBbXTtcblxuICAgICAgY29uc3QgYXJjaCA9IFRST09QX0FSQ0hFVFlQRVNbdHJvb3AudHlwZV07XG4gICAgICBjb25zdCBmb3JtYXRpb24gPSBUUk9PUF9GT1JNQVRJT05TW3Ryb29wLnR5cGVdW01hdGgubWluKDIsIE1hdGgubWF4KDAsIGRlc2lyZWRDb3VudCAtIDEpKV07XG4gICAgICBmb3IgKGNvbnN0IHNsb3Qgb2YgZm9ybWF0aW9uKSB7XG4gICAgICAgIGNvbnN0IHVSb290ID0gbmV3IFRIUkVFLkdyb3VwKCk7XG4gICAgICAgIHVSb290LnBvc2l0aW9uLnNldChzbG90LngsIDAsIHNsb3Queik7XG4gICAgICAgIHVSb290LnJvdGF0aW9uLnkgPSBNYXRoLlBJOyAvLyBmYWNlIC1aIHRvd2FyZCBpbmNvbWluZyBtb25zdGVycyFcblxuICAgICAgICBjb25zdCBtb2RlbCA9IHRwbC5jbG9uZSh0cnVlKTtcbiAgICAgICAgbW9kZWwuc2NhbGUuc2V0U2NhbGFyKGFyY2guc2NhbGUpO1xuICAgICAgICB1Um9vdC5hZGQobW9kZWwpO1xuXG4gICAgICAgIGNvbnN0IHJpbmdHZW8gPSBuZXcgVEhSRUUuUmluZ0dlb21ldHJ5KDAuMzYsIDAuNDgsIDE2KTtcbiAgICAgICAgcmluZ0dlby5yb3RhdGVYKC1NYXRoLlBJIC8gMik7XG4gICAgICAgIGNvbnN0IGF1cmEgPSBuZXcgVEhSRUUuTWVzaChcbiAgICAgICAgICByaW5nR2VvLFxuICAgICAgICAgIG5ldyBUSFJFRS5NZXNoQmFzaWNNYXRlcmlhbCh7IGNvbG9yOiAnI2ZmZDU2NicsIHNpZGU6IFRIUkVFLkRvdWJsZVNpZGUsIHRyYW5zcGFyZW50OiB0cnVlLCBvcGFjaXR5OiAwLjMgfSlcbiAgICAgICAgKTtcbiAgICAgICAgYXVyYS5wb3NpdGlvbi55ID0gMC4wNDtcbiAgICAgICAgdVJvb3QuYWRkKGF1cmEpO1xuXG4gICAgICAgIHRoaXMuc2NlbmUuYWRkKHVSb290KTtcbiAgICAgICAgZ3JwLnVuaXRzLnB1c2godVJvb3QpO1xuICAgICAgICBncnAuYXVyYVJpbmdzLnB1c2goYXVyYSk7XG4gICAgICB9XG4gICAgICBncnAuYnVpbHRDb3VudCA9IGRlc2lyZWRDb3VudDtcbiAgICB9XG5cbiAgICByZXR1cm4gZ3JwO1xuICB9XG5cbiAgcHVibGljIHN5bmNUcm9vcHModHJvb3BzOiBUcm9vcFNxdWFkU3RhdGVbXSwgZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAoY29uc3QgdCBvZiB0cm9vcHMpIHtcbiAgICAgIGNvbnN0IGdycCA9IHRoaXMuZW5zdXJlVHJvb3BWaXN1YWwodCk7XG4gICAgICBjb25zdCBpc0Rvd24gPSB0LmhwIDw9IDA7XG4gICAgICBjb25zdCBmb3JtYXRpb24gPSBUUk9PUF9GT1JNQVRJT05TW3QudHlwZV1bTWF0aC5taW4oMiwgTWF0aC5tYXgoMCwgZ3JwLnVuaXRzLmxlbmd0aCAtIDEpKV07XG5cbiAgICAgIGdycC51bml0cy5mb3JFYWNoKCh1LCBpZHgpID0+IHtcbiAgICAgICAgY29uc3Qgc2xvdCA9IGZvcm1hdGlvbltpZHhdID8/IGZvcm1hdGlvblswXTtcbiAgICAgICAgaWYgKGlzRG93bikge1xuICAgICAgICAgIHUucG9zaXRpb24uc2V0KHNsb3QueCwgMC4wNCwgc2xvdC56ICsgMC4xNSk7XG4gICAgICAgICAgdS5yb3RhdGlvbi54ID0gMC43O1xuICAgICAgICAgIHUuc2NhbGUuc2V0U2NhbGFyKDAuNzUpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGNvbnN0IGx1bmdlID0gdC5hdHRhY2tBbmltID4gMCA/IE1hdGguc2luKHQuYXR0YWNrQW5pbSAqIE1hdGguUEkpICogMC4zMiA6IDA7XG4gICAgICAgICAgY29uc3QgaWRsZUJvYiA9IE1hdGguc2luKHRoaXMudGltZSAqIDMuNCArIGlkeCAqIDEuMykgKiAwLjAyO1xuICAgICAgICAgIHUucG9zaXRpb24uc2V0KHNsb3QueCwgaWRsZUJvYiwgc2xvdC56IC0gbHVuZ2UpO1xuICAgICAgICAgIHUucm90YXRpb24ueCA9IHQuaGl0Rmxhc2ggPiAwID8gLTAuMTggOiAwO1xuICAgICAgICAgIHUuc2NhbGUuc2V0U2NhbGFyKDEuMCArIE1hdGgubWluKDAuMTQsICh0LmxldmVsIC0gMSkgKiAwLjAyKSk7XG4gICAgICAgIH1cblxuICAgICAgICBjb25zdCBhdXJhID0gZ3JwLmF1cmFSaW5nc1tpZHhdO1xuICAgICAgICBpZiAoYXVyYSkge1xuICAgICAgICAgIGNvbnN0IG1hdCA9IGF1cmEubWF0ZXJpYWwgYXMgVEhSRUUuTWVzaEJhc2ljTWF0ZXJpYWw7XG4gICAgICAgICAgaWYgKGlzRG93bikge1xuICAgICAgICAgICAgbWF0Lm9wYWNpdHkgPSAwO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBtYXQuY29sb3Iuc2V0KHQubGV2ZWwgPj0gNSA/ICcjZmZkZjZiJyA6IHQubGV2ZWwgPj0gMyA/ICcjN2FmNWI4JyA6ICcjNzNjNmZmJyk7XG4gICAgICAgICAgICBtYXQub3BhY2l0eSA9IE1hdGgubWluKDAuNzgsIDAuMjIgKyAodC5sZXZlbCAtIDEpICogMC4wOSk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgLy8gUHJvamVjdCBjb21wYWN0IHRyb29wIHN0YXR1cyBiYWRnZVxuICAgICAgY29uc3QgYW5jaG9yID0gZm9ybWF0aW9uWzBdO1xuICAgICAgY29uc3QgcHJvaiA9IHRoaXMucHJvamVjdFRvT3ZlcmxheShuZXcgVEhSRUUuVmVjdG9yMyhhbmNob3IueCwgMS41NSwgYW5jaG9yLnopKTtcbiAgICAgIGdycC50YWdFbC5zdHlsZS5kaXNwbGF5ID0gcHJvai52aXNpYmxlID8gJ2ZsZXgnIDogJ25vbmUnO1xuICAgICAgZ3JwLnRhZ0VsLnN0eWxlLmxlZnQgPSBgJHtwcm9qLnh9cHhgO1xuICAgICAgZ3JwLnRhZ0VsLnN0eWxlLnRvcCA9IGAke3Byb2oueX1weGA7XG5cbiAgICAgIGNvbnN0IG5hbWVSb3cgPSBncnAudGFnRWwucXVlcnlTZWxlY3RvcignLnRyb29wLW5hbWUtcm93JykgYXMgSFRNTEVsZW1lbnQ7XG4gICAgICBjb25zdCBocEZpbGwgPSBncnAudGFnRWwucXVlcnlTZWxlY3RvcignLnRyb29wLWhwLWZpbGwnKSBhcyBIVE1MRWxlbWVudDtcbiAgICAgIGlmIChpc0Rvd24pIHtcbiAgICAgICAgbmFtZVJvdy50ZXh0Q29udGVudCA9IGAke3QubmFtZX0gXHU0RjExXHU2NTc0JHtNYXRoLmNlaWwodC5yZXNwYXduVGltZXIpfXNgO1xuICAgICAgICBuYW1lUm93LnN0eWxlLmNvbG9yID0gJyNmZmIwOWUnO1xuICAgICAgICBocEZpbGwuc3R5bGUud2lkdGggPSAnMCUnO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgbmFtZVJvdy50ZXh0Q29udGVudCA9IGAke3QubmFtZX0gTHYuJHt0LmxldmVsfSR7dC5zcXVhZFNpemUgPiAxID8gYCBcdTAwRDcke3Quc3F1YWRTaXplfWAgOiAnJ31gO1xuICAgICAgICBuYW1lUm93LnN0eWxlLmNvbG9yID0gdC5sZXZlbCA+PSAzID8gJyNmZmU4ODUnIDogJyNhZWY3ZDEnO1xuICAgICAgICBocEZpbGwuc3R5bGUud2lkdGggPSBgJHtNYXRoLm1heCgwLCAodC5ocCAvIHQubWF4SHApICogMTAwKX0lYDtcbiAgICAgIH1cbiAgICB9XG4gICAgdm9pZCBkdDtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlRW5lbXlWaXN1YWwoZW5lbXk6IEVuZW15U3RhdGUpOiBFbmVteVZpc3VhbCB7XG4gICAgY29uc3Qgcm9vdCA9IG5ldyBUSFJFRS5Hcm91cCgpO1xuICAgIGNvbnN0IHRwbCA9IHRoaXMubW9kZWxUZW1wbGF0ZXMuZ2V0KGVuZW15LnR5cGUpO1xuICAgIGNvbnN0IGFyY2ggPSBFTkVNWV9BUkNIRVRZUEVTW2VuZW15LnR5cGVdO1xuICAgIGNvbnN0IG1vZGVsID0gdHBsXG4gICAgICA/IHRwbC5jbG9uZSh0cnVlKVxuICAgICAgOiBuZXcgVEhSRUUuTWVzaChuZXcgVEhSRUUuQm94R2VvbWV0cnkoMC42LCAxLjEsIDAuNiksIG5ldyBUSFJFRS5NZXNoU3RhbmRhcmRNYXRlcmlhbCh7IGNvbG9yOiAnI2M0NCcgfSkpO1xuICAgIGNvbnN0IHMgPSBhcmNoLnNjYWxlICogKGVuZW15LmlzRWxpdGUgPyAxLjE4IDogMS4wKTtcbiAgICBtb2RlbC5zY2FsZS5zZXRTY2FsYXIocyk7XG4gICAgcm9vdC5hZGQobW9kZWwpO1xuXG4gICAgY29uc3QgaWNlU2hlbGwgPSBuZXcgVEhSRUUuTWVzaChcbiAgICAgIG5ldyBUSFJFRS5PY3RhaGVkcm9uR2VvbWV0cnkoMC42MiAqIHMsIDApLFxuICAgICAgbmV3IFRIUkVFLk1lc2hTdGFuZGFyZE1hdGVyaWFsKHsgY29sb3I6ICcjNzhlM2ZmJywgdHJhbnNwYXJlbnQ6IHRydWUsIG9wYWNpdHk6IDAuNTIsIHJvdWdobmVzczogMC4yIH0pXG4gICAgKTtcbiAgICBpY2VTaGVsbC5wb3NpdGlvbi55ID0gMC43ICogcztcbiAgICBpY2VTaGVsbC52aXNpYmxlID0gZmFsc2U7XG4gICAgcm9vdC5hZGQoaWNlU2hlbGwpO1xuXG4gICAgY29uc3Qgc2hpZWxkRG9tZSA9IG5ldyBUSFJFRS5NZXNoKFxuICAgICAgbmV3IFRIUkVFLlNwaGVyZUdlb21ldHJ5KDAuNzUgKiBzLCAxMiwgOCwgMCwgTWF0aC5QSSAqIDIsIDAsIE1hdGguUEkgKiAwLjY1KSxcbiAgICAgIG5ldyBUSFJFRS5NZXNoQmFzaWNNYXRlcmlhbCh7IGNvbG9yOiAnIzY0YzJmZicsIHRyYW5zcGFyZW50OiB0cnVlLCBvcGFjaXR5OiAwLjM1LCB3aXJlZnJhbWU6IHRydWUgfSlcbiAgICApO1xuICAgIHNoaWVsZERvbWUucG9zaXRpb24ueSA9IDAuMjU7XG4gICAgc2hpZWxkRG9tZS52aXNpYmxlID0gZmFsc2U7XG4gICAgcm9vdC5hZGQoc2hpZWxkRG9tZSk7XG5cbiAgICBjb25zdCBidXJuR2VvID0gbmV3IFRIUkVFLlJpbmdHZW9tZXRyeSgwLjM4ICogcywgMC41MiAqIHMsIDEyKTtcbiAgICBidXJuR2VvLnJvdGF0ZVgoLU1hdGguUEkgLyAyKTtcbiAgICBjb25zdCBidXJuUmluZyA9IG5ldyBUSFJFRS5NZXNoKFxuICAgICAgYnVybkdlbyxcbiAgICAgIG5ldyBUSFJFRS5NZXNoQmFzaWNNYXRlcmlhbCh7IGNvbG9yOiAnI2ZmNmEyYicsIHNpZGU6IFRIUkVFLkRvdWJsZVNpZGUsIHRyYW5zcGFyZW50OiB0cnVlLCBvcGFjaXR5OiAwLjc1IH0pXG4gICAgKTtcbiAgICBidXJuUmluZy5wb3NpdGlvbi55ID0gMC4wNjtcbiAgICBidXJuUmluZy52aXNpYmxlID0gZmFsc2U7XG4gICAgcm9vdC5hZGQoYnVyblJpbmcpO1xuXG4gICAgY29uc3QgaGl0U3BoZXJlID0gbmV3IFRIUkVFLk1lc2goXG4gICAgICBuZXcgVEhSRUUuU3BoZXJlR2VvbWV0cnkoMC44NSAqIHMsIDgsIDgpLFxuICAgICAgbmV3IFRIUkVFLk1lc2hCYXNpY01hdGVyaWFsKHsgdmlzaWJsZTogZmFsc2UgfSlcbiAgICApO1xuICAgIGhpdFNwaGVyZS5wb3NpdGlvbi55ID0gMC43NSAqIHM7XG4gICAgaGl0U3BoZXJlLnVzZXJEYXRhLmVuZW15SWQgPSBlbmVteS5pZDtcbiAgICByb290LmFkZChoaXRTcGhlcmUpO1xuXG4gICAgdGhpcy5zY2VuZS5hZGQocm9vdCk7XG4gICAgcmV0dXJuIHsgcm9vdCwgbW9kZWwsIGljZVNoZWxsLCBzaGllbGREb21lLCBidXJuUmluZywgaGl0U3BoZXJlLCB3YWxrUGhhc2U6IE1hdGgucmFuZG9tKCkgKiA2IH07XG4gIH1cblxuICBwdWJsaWMgc3luY0VuZW1pZXMoXG4gICAgZW5lbWllczogRW5lbXlTdGF0ZVtdLFxuICAgIHRyb29wczogVHJvb3BTcXVhZFN0YXRlW10sXG4gICAgZm9jdXNFbmVteUlkOiBudW1iZXIgfCBudWxsLFxuICAgIHVsdEFjdGl2ZVRpbWVyOiBudW1iZXIsXG4gICAgZHQ6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICB0aGlzLnRpbWUgKz0gZHQ7XG4gICAgY29uc3QgYWxpdmVJZHMgPSBuZXcgU2V0PG51bWJlcj4oKTtcblxuICAgIGlmICh0aGlzLmhlcm9Cb3dQdWxsID4gMCkgdGhpcy5oZXJvQm93UHVsbCA9IE1hdGgubWF4KDAsIHRoaXMuaGVyb0Jvd1B1bGwgLSBkdCAqIDUuMCk7XG4gICAgaWYgKHRoaXMuaGVyb0h1cnRUaW1lciA+IDApIHRoaXMuaGVyb0h1cnRUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuaGVyb0h1cnRUaW1lciAtIGR0KTtcbiAgICBpZiAodGhpcy5oZXJvTW9kZWwpIHtcbiAgICAgIGNvbnN0IGJyZWF0aCA9IE1hdGguc2luKHRoaXMudGltZSAqIDMuMikgKiAwLjAyNTtcbiAgICAgIHRoaXMuaGVyb01vZGVsLnBvc2l0aW9uLnkgPSBicmVhdGg7XG4gICAgICB0aGlzLmhlcm9Nb2RlbC5yb3RhdGlvbi54ID0gLXRoaXMuaGVyb0Jvd1B1bGwgKiAwLjE0ICsgKHRoaXMuaGVyb0h1cnRUaW1lciA+IDAgPyAwLjIyIDogMCk7XG4gICAgfVxuICAgIGNvbnN0IHVsdE1hdCA9IHRoaXMuaGVyb1VsdFJpbmcubWF0ZXJpYWwgYXMgVEhSRUUuTWVzaEJhc2ljTWF0ZXJpYWw7XG4gICAgaWYgKHVsdEFjdGl2ZVRpbWVyID4gMCkge1xuICAgICAgdWx0TWF0Lm9wYWNpdHkgPSAwLjU1ICsgMC4zICogTWF0aC5zaW4odGhpcy50aW1lICogOCk7XG4gICAgICB0aGlzLmhlcm9VbHRSaW5nLnJvdGF0aW9uLnkgKz0gZHQgKiAzO1xuICAgIH0gZWxzZSB7XG4gICAgICB1bHRNYXQub3BhY2l0eSA9IDA7XG4gICAgfVxuXG4gICAgdGhpcy5zeW5jVHJvb3BzKHRyb29wcywgZHQpO1xuXG4gICAgLy8gRmxvYXRpbmcgcGV0YWxzXG4gICAgY29uc3QgcEFyciA9IHRoaXMucGV0YWxzLmdlb21ldHJ5LmF0dHJpYnV0ZXMucG9zaXRpb24gYXMgVEhSRUUuQnVmZmVyQXR0cmlidXRlO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgcEFyci5jb3VudDsgaSsrKSB7XG4gICAgICBsZXQgeCA9IHBBcnIuZ2V0WChpKSArIE1hdGguc2luKHRoaXMudGltZSArIGkpICogZHQgKiAwLjM1O1xuICAgICAgbGV0IHkgPSBwQXJyLmdldFkoaSkgLSBkdCAqIDAuNDU7XG4gICAgICBsZXQgeiA9IHBBcnIuZ2V0WihpKSArIGR0ICogMC4yO1xuICAgICAgaWYgKHkgPCAwLjA1KSB7XG4gICAgICAgIHkgPSA1LjA7XG4gICAgICAgIHggPSAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxNDtcbiAgICAgICAgeiA9IC04ICsgTWF0aC5yYW5kb20oKSAqIDEyO1xuICAgICAgfVxuICAgICAgcEFyci5zZXRYWVooaSwgeCwgeSwgeik7XG4gICAgfVxuICAgIHBBcnIubmVlZHNVcGRhdGUgPSB0cnVlO1xuXG4gICAgbGV0IGZvY3VzUG9zOiBUSFJFRS5WZWN0b3IzIHwgbnVsbCA9IG51bGw7XG5cbiAgICBmb3IgKGNvbnN0IGUgb2YgZW5lbWllcykge1xuICAgICAgYWxpdmVJZHMuYWRkKGUuaWQpO1xuICAgICAgbGV0IHZpcyA9IHRoaXMuZW5lbXlWaXN1YWxzLmdldChlLmlkKTtcbiAgICAgIGlmICghdmlzKSB7XG4gICAgICAgIHZpcyA9IHRoaXMuY3JlYXRlRW5lbXlWaXN1YWwoZSk7XG4gICAgICAgIHRoaXMuZW5lbXlWaXN1YWxzLnNldChlLmlkLCB2aXMpO1xuICAgICAgfVxuXG4gICAgICB2aXMucm9vdC5wb3NpdGlvbi5zZXQoZS54LCAwLCBlLnopO1xuICAgICAgaWYgKGUuZnJlZXplVGltZXIgPD0gMCkge1xuICAgICAgICB2aXMud2Fsa1BoYXNlICs9IGR0ICogKGUudHlwZSA9PT0gJ3dvbGYnID8gOSA6IDYpO1xuICAgICAgICB2aXMubW9kZWwucG9zaXRpb24ueSA9IE1hdGguYWJzKE1hdGguc2luKHZpcy53YWxrUGhhc2UpKSAqIDAuMDk7XG4gICAgICAgIHZpcy5tb2RlbC5yb3RhdGlvbi56ID0gTWF0aC5zaW4odmlzLndhbGtQaGFzZSkgKiAwLjA1O1xuICAgICAgfVxuICAgICAgY29uc3QgbHVuZ2UgPSBlLmJyZWFjaEFuaW0gPiAwID8gTWF0aC5zaW4oZS5icmVhY2hBbmltICogTWF0aC5QSSkgKiAwLjQ1IDogMDtcbiAgICAgIHZpcy5tb2RlbC5wb3NpdGlvbi56ID0gbHVuZ2U7XG5cbiAgICAgIHZpcy5pY2VTaGVsbC52aXNpYmxlID0gZS5mcmVlemVUaW1lciA+IDA7XG4gICAgICB2aXMuc2hpZWxkRG9tZS52aXNpYmxlID0gZS5zaGllbGQgPiAwIHx8IGUuYm9zc0NoYXJnaW5nID4gMDtcbiAgICAgIHZpcy5idXJuUmluZy52aXNpYmxlID0gZS5idXJuU3RhY2tzID4gMDtcbiAgICAgIGlmIChlLmJ1cm5TdGFja3MgPiAwKSB2aXMuYnVyblJpbmcucm90YXRpb24ueiArPSBkdCAqIDQ7XG5cbiAgICAgIGlmIChlLmlkID09PSBmb2N1c0VuZW15SWQpIHtcbiAgICAgICAgZm9jdXNQb3MgPSB2aXMucm9vdC5wb3NpdGlvbjtcbiAgICAgIH1cblxuICAgICAgbGV0IHRhZyA9IHRoaXMuZW5lbXlEb21NYXAuZ2V0KGUuaWQpO1xuICAgICAgaWYgKCF0YWcpIHtcbiAgICAgICAgdGFnID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICAgIHRhZy5jbGFzc05hbWUgPSAnZW5lbXktdGFnJztcbiAgICAgICAgdGFnLmlubmVySFRNTCA9IGBcbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZW5lbXktbmFtZS1yb3dcIj48L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZW5lbXktaHAtdHJhY2tcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJlbmVteS1ocC1maWxsXCI+PC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZW5lbXktc2hpZWxkLWZpbGxcIj48L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZW5lbXktdGVsZWdyYXBoXCI+PGRpdiBjbGFzcz1cImVuZW15LXRlbGVncmFwaC1maWxsXCI+PC9kaXY+PC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImVuZW15LXN0YXR1c2VzXCI+PC9kaXY+XG4gICAgICAgIGA7XG4gICAgICAgIHRoaXMub3ZlcmxheS5hcHBlbmRDaGlsZCh0YWcpO1xuICAgICAgICB0aGlzLmVuZW15RG9tTWFwLnNldChlLmlkLCB0YWcpO1xuICAgICAgfVxuXG4gICAgICBjb25zdCBoZWFkV29ybGQgPSBuZXcgVEhSRUUuVmVjdG9yMyhlLngsIGUuaXNCb3NzID8gMi40NSA6IGUuaXNFbGl0ZSA/IDEuODUgOiAxLjU1LCBlLnopO1xuICAgICAgY29uc3QgcHJvaiA9IHRoaXMucHJvamVjdFRvT3ZlcmxheShoZWFkV29ybGQpO1xuICAgICAgdGFnLnN0eWxlLmRpc3BsYXkgPSBwcm9qLnZpc2libGUgPyAnZmxleCcgOiAnbm9uZSc7XG4gICAgICB0YWcuc3R5bGUubGVmdCA9IGAke3Byb2oueH1weGA7XG4gICAgICB0YWcuc3R5bGUudG9wID0gYCR7cHJvai55fXB4YDtcblxuICAgICAgY29uc3QgbmFtZVJvdyA9IHRhZy5xdWVyeVNlbGVjdG9yKCcuZW5lbXktbmFtZS1yb3cnKSBhcyBIVE1MRWxlbWVudDtcbiAgICAgIGNvbnN0IGZvY3VzQmFkZ2UgPSBlLmlkID09PSBmb2N1c0VuZW15SWQgPyAnXHVEODNDXHVERkFGJyA6ICcnO1xuICAgICAgY29uc3QgcHJlZml4ID0gZS5pc0Jvc3MgPyAnXHVEODNEXHVEQzUxJyA6IGUuaXNFbGl0ZSA/ICdcdTI2MDUnIDogJyc7XG4gICAgICBuYW1lUm93LnRleHRDb250ZW50ID0gYCR7Zm9jdXNCYWRnZX0ke3ByZWZpeH0ke2UubmFtZX1gO1xuICAgICAgbmFtZVJvdy5zdHlsZS5jb2xvciA9IGUuaWQgPT09IGZvY3VzRW5lbXlJZCA/ICcjZmZlNTY2JyA6IGUuaXNCb3NzID8gJyNmZjlkN2EnIDogJyNmZmY4ZWEnO1xuXG4gICAgICBjb25zdCBocEZpbGwgPSB0YWcucXVlcnlTZWxlY3RvcignLmVuZW15LWhwLWZpbGwnKSBhcyBIVE1MRWxlbWVudDtcbiAgICAgIGhwRmlsbC5zdHlsZS53aWR0aCA9IGAke01hdGgubWF4KDAsIChlLmhwIC8gZS5tYXhIcCkgKiAxMDApfSVgO1xuXG4gICAgICBjb25zdCBzaGllbGRGaWxsID0gdGFnLnF1ZXJ5U2VsZWN0b3IoJy5lbmVteS1zaGllbGQtZmlsbCcpIGFzIEhUTUxFbGVtZW50O1xuICAgICAgaWYgKGUuc2hpZWxkID4gMCAmJiBlLm1heFNoaWVsZCA+IDApIHtcbiAgICAgICAgc2hpZWxkRmlsbC5zdHlsZS5kaXNwbGF5ID0gJ2Jsb2NrJztcbiAgICAgICAgc2hpZWxkRmlsbC5zdHlsZS53aWR0aCA9IGAke01hdGgubWluKDEwMCwgKGUuc2hpZWxkIC8gZS5tYXhTaGllbGQpICogMTAwKX0lYDtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNoaWVsZEZpbGwuc3R5bGUuZGlzcGxheSA9ICdub25lJztcbiAgICAgIH1cblxuICAgICAgY29uc3QgdGVsZVJvdyA9IHRhZy5xdWVyeVNlbGVjdG9yKCcuZW5lbXktdGVsZWdyYXBoJykgYXMgSFRNTEVsZW1lbnQ7XG4gICAgICBjb25zdCB0ZWxlRmlsbCA9IHRhZy5xdWVyeVNlbGVjdG9yKCcuZW5lbXktdGVsZWdyYXBoLWZpbGwnKSBhcyBIVE1MRWxlbWVudDtcbiAgICAgIGNvbnN0IHJhdGlvID1cbiAgICAgICAgZS5pc0Jvc3MgJiYgZS5ib3NzQ2hhcmdpbmcgPiAwXG4gICAgICAgICAgPyAxIC0gZS5ib3NzQ2hhcmdpbmcgLyBlLmJvc3NNYXhDaGFyZ2VcbiAgICAgICAgICA6IGUubWF4VGVsZWdyYXBoID4gMFxuICAgICAgICAgICAgPyAxIC0gZS5hdHRhY2tUZWxlZ3JhcGggLyBlLm1heFRlbGVncmFwaFxuICAgICAgICAgICAgOiAwO1xuICAgICAgdGVsZVJvdy5zdHlsZS5kaXNwbGF5ID0gcmF0aW8gPiAwLjAyID8gJ2Jsb2NrJyA6ICdub25lJztcbiAgICAgIHRlbGVGaWxsLnN0eWxlLndpZHRoID0gYCR7TWF0aC5taW4oMTAwLCBNYXRoLm1heCgwLCByYXRpbyAqIDEwMCkpfSVgO1xuICAgICAgdGVsZUZpbGwuc3R5bGUuYmFja2dyb3VuZCA9IGUuaXNCb3NzICYmIGUuYm9zc0NoYXJnaW5nID4gMCA/ICcjZmYzZDJlJyA6ICcjZjNiMjNhJztcblxuICAgICAgY29uc3Qgc3RhdHVzUm93ID0gdGFnLnF1ZXJ5U2VsZWN0b3IoJy5lbmVteS1zdGF0dXNlcycpIGFzIEhUTUxFbGVtZW50O1xuICAgICAgY29uc3QgY2hpcHM6IHN0cmluZ1tdID0gW107XG4gICAgICBpZiAoZS5idXJuU3RhY2tzID4gMCkgY2hpcHMucHVzaChgPHNwYW4gY2xhc3M9XCJzdGF0dXMtY2hpcFwiIHN0eWxlPVwiYmFja2dyb3VuZDojZDk0ODFlO1wiPlx1NzA3Q1x1NzBFN1x1MDBENyR7ZS5idXJuU3RhY2tzfTwvc3Bhbj5gKTtcbiAgICAgIGlmIChlLmZyZWV6ZVRpbWVyID4gMCkgY2hpcHMucHVzaChgPHNwYW4gY2xhc3M9XCJzdGF0dXMtY2hpcFwiIHN0eWxlPVwiYmFja2dyb3VuZDojMWM4YWQ5O1wiPlx1NTFCQlx1N0VEMzwvc3Bhbj5gKTtcbiAgICAgIGlmIChlLnNob2NrVGltZXIgPiAwKSBjaGlwcy5wdXNoKGA8c3BhbiBjbGFzcz1cInN0YXR1cy1jaGlwXCIgc3R5bGU9XCJiYWNrZ3JvdW5kOiNiODg2MGI7XCI+XHU2MTFGXHU3NTM1PC9zcGFuPmApO1xuICAgICAgaWYgKGUuYXJtb3JCcmVha1RpbWVyID4gMCkgY2hpcHMucHVzaChgPHNwYW4gY2xhc3M9XCJzdGF0dXMtY2hpcFwiIHN0eWxlPVwiYmFja2dyb3VuZDojN2E0NGE4O1wiPlx1NzgzNFx1NzUzMjwvc3Bhbj5gKTtcbiAgICAgIHN0YXR1c1Jvdy5pbm5lckhUTUwgPSBjaGlwcy5qb2luKCcnKTtcbiAgICB9XG5cbiAgICBmb3IgKGNvbnN0IFtpZCwgdmlzXSBvZiB0aGlzLmVuZW15VmlzdWFscy5lbnRyaWVzKCkpIHtcbiAgICAgIGlmICghYWxpdmVJZHMuaGFzKGlkKSkge1xuICAgICAgICB0aGlzLnNjZW5lLnJlbW92ZSh2aXMucm9vdCk7XG4gICAgICAgIHRoaXMuZW5lbXlWaXN1YWxzLmRlbGV0ZShpZCk7XG4gICAgICB9XG4gICAgfVxuICAgIGZvciAoY29uc3QgW2lkLCBkb21dIG9mIHRoaXMuZW5lbXlEb21NYXAuZW50cmllcygpKSB7XG4gICAgICBpZiAoIWFsaXZlSWRzLmhhcyhpZCkpIHtcbiAgICAgICAgZG9tLnJlbW92ZSgpO1xuICAgICAgICB0aGlzLmVuZW15RG9tTWFwLmRlbGV0ZShpZCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKGZvY3VzUG9zKSB7XG4gICAgICB0aGlzLmZvY3VzUmluZy52aXNpYmxlID0gdHJ1ZTtcbiAgICAgIHRoaXMuZm9jdXNSaW5nLnBvc2l0aW9uLnNldChmb2N1c1Bvcy54LCAwLjA2LCBmb2N1c1Bvcy56KTtcbiAgICAgIHRoaXMuZm9jdXNSaW5nLnJvdGF0aW9uLnogKz0gZHQgKiAyLjQ7XG4gICAgICBjb25zdCBzID0gMSArIDAuMDggKiBNYXRoLnNpbih0aGlzLnRpbWUgKiA2KTtcbiAgICAgIHRoaXMuZm9jdXNSaW5nLnNjYWxlLnNldChzLCBzLCAxKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5mb2N1c1JpbmcudmlzaWJsZSA9IGZhbHNlO1xuICAgIH1cblxuICAgIC8vIFByb2plY3RpbGVzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucHJvamVjdGlsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnByb2plY3RpbGVzW2ldO1xuICAgICAgcC5wcm9ncmVzcyArPSBkdCAqIHAuc3BlZWQ7XG4gICAgICBpZiAocC5wcm9ncmVzcyA+PSAxKSB7XG4gICAgICAgIHRoaXMuc2NlbmUucmVtb3ZlKHAubWVzaCk7XG4gICAgICAgIHRoaXMudHJpZ2dlckhpdEJ1cnN0KHAuZW5kLCBwLmNvbG9yLCBwLnBpZXJjaW5nID8gMS4yIDogMC44NSk7XG4gICAgICAgIGlmIChwLm9uQXJyaXZlKSBwLm9uQXJyaXZlKCk7XG4gICAgICAgIHRoaXMucHJvamVjdGlsZXMuc3BsaWNlKGksIDEpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcC5tZXNoLnBvc2l0aW9uLmxlcnBWZWN0b3JzKHAuc3RhcnQsIHAuZW5kLCBwLnByb2dyZXNzKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBCdXJzdHNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5idXJzdHMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGIgPSB0aGlzLmJ1cnN0c1tpXTtcbiAgICAgIGIubGlmZSAtPSBkdDtcbiAgICAgIGlmIChiLmxpZmUgPD0gMCkge1xuICAgICAgICB0aGlzLnNjZW5lLnJlbW92ZShiLm1lc2gpO1xuICAgICAgICB0aGlzLmJ1cnN0cy5zcGxpY2UoaSwgMSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCB0ID0gMSAtIGIubGlmZSAvIGIubWF4TGlmZTtcbiAgICAgICAgYi5tZXNoLnNjYWxlLnNldFNjYWxhcigxICsgdCAqIGIuc2NhbGVSYXRlKTtcbiAgICAgICAgY29uc3QgbSA9IChiLm1lc2ggYXMgVEhSRUUuTWVzaCkubWF0ZXJpYWwgYXMgVEhSRUUuTWVzaEJhc2ljTWF0ZXJpYWw7XG4gICAgICAgIG0ub3BhY2l0eSA9IDEgLSB0O1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEV4cGFuZGluZyBSaW5nIFdhdmVzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucmluZ1dhdmVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBydyA9IHRoaXMucmluZ1dhdmVzW2ldO1xuICAgICAgcncubGlmZSAtPSBkdDtcbiAgICAgIGlmIChydy5saWZlIDw9IDApIHtcbiAgICAgICAgdGhpcy5zY2VuZS5yZW1vdmUocncubWVzaCk7XG4gICAgICAgIHJ3Lm1lc2guZ2VvbWV0cnkuZGlzcG9zZSgpO1xuICAgICAgICB0aGlzLnJpbmdXYXZlcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCB0ID0gMSAtIHJ3LmxpZmUgLyBydy5tYXhMaWZlO1xuICAgICAgICBydy5tZXNoLnNjYWxlLnNldFNjYWxhcigxICsgdCAqIHJ3Lm1heFNjYWxlKTtcbiAgICAgICAgKHJ3Lm1lc2gubWF0ZXJpYWwgYXMgVEhSRUUuTWVzaEJhc2ljTWF0ZXJpYWwpLm9wYWNpdHkgPSAoMSAtIHQpICogMC45O1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIExpZ2h0bmluZyBhcmNzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuYXJjcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgYSA9IHRoaXMuYXJjc1tpXTtcbiAgICAgIGEubGlmZSAtPSBkdDtcbiAgICAgIGlmIChhLmxpZmUgPD0gMCkge1xuICAgICAgICB0aGlzLnNjZW5lLnJlbW92ZShhLmxpbmUpO1xuICAgICAgICBhLmxpbmUuZ2VvbWV0cnkuZGlzcG9zZSgpO1xuICAgICAgICB0aGlzLmFyY3Muc3BsaWNlKGksIDEpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgKGEubGluZS5tYXRlcmlhbCBhcyBUSFJFRS5MaW5lQmFzaWNNYXRlcmlhbCkub3BhY2l0eSA9IGEubGlmZSAvIGEubWF4TGlmZTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDYW1lcmEgc2hha2VcbiAgICBpZiAodGhpcy5zaGFrZVRpbWVyID4gMCkge1xuICAgICAgdGhpcy5zaGFrZVRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5zaGFrZVRpbWVyIC0gZHQpO1xuICAgICAgY29uc3Qgc3ggPSAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiB0aGlzLnNoYWtlSW50ZW5zaXR5O1xuICAgICAgY29uc3Qgc3kgPSAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiB0aGlzLnNoYWtlSW50ZW5zaXR5O1xuICAgICAgdGhpcy5jYW1lcmEucG9zaXRpb24uc2V0KHRoaXMuYmFzZUNhbVBvcy54ICsgc3gsIHRoaXMuYmFzZUNhbVBvcy55ICsgc3ksIHRoaXMuYmFzZUNhbVBvcy56KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zaGFrZUludGVuc2l0eSA9IDA7XG4gICAgICB0aGlzLmNhbWVyYS5wb3NpdGlvbi5jb3B5KHRoaXMuYmFzZUNhbVBvcyk7XG4gICAgfVxuICAgIHRoaXMuY2FtZXJhLmxvb2tBdCh0aGlzLmNhbUxvb2tBdCk7XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmNvbnRleHRMb3N0KSByZXR1cm47XG4gICAgdGhpcy5jb21wb3Nlci5yZW5kZXIoKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IEJ1aWxkVHlwZSwgRW5lbXlUeXBlLCBHZW1Db2xvciwgUnVuTW9kaWZpZXJzLCBTdGFnZU5vZGUsIFRyb29wVHlwZSwgVXBncmFkZURlZiB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBFbGVtZW50TWV0YSB7XG4gIGNvbG9yOiBHZW1Db2xvcjtcbiAgbmFtZTogc3RyaW5nO1xuICBzaG9ydE5hbWU6IHN0cmluZztcbiAgc2tpbGxOYW1lOiBzdHJpbmc7XG4gIHNraWxsU2hvcnQ6IHN0cmluZztcbiAgaGV4OiBzdHJpbmc7XG4gIGdsb3dIZXg6IHN0cmluZztcbiAgaWNvblBhdGg6IHN0cmluZztcbiAgc3VtbWFyeTogc3RyaW5nO1xufVxuXG5leHBvcnQgY29uc3QgRUxFTUVOVFM6IFJlY29yZDxHZW1Db2xvciwgRWxlbWVudE1ldGE+ID0ge1xuICBmaXJlOiB7XG4gICAgY29sb3I6ICdmaXJlJyxcbiAgICBuYW1lOiAnXHU3MEM4XHU3MTMwJyxcbiAgICBzaG9ydE5hbWU6ICdcdTcwNkInLFxuICAgIHNraWxsTmFtZTogJ1x1NzA4RVx1OTY2OFx1N0JBRFx1OTZFOCcsXG4gICAgc2tpbGxTaG9ydDogJ1x1NzA2Qlx1MDBCN1x1NzA4RVx1OTY2OCcsXG4gICAgaGV4OiAnI2ZmNTIzOCcsXG4gICAgZ2xvd0hleDogJyNmZjk2NDAnLFxuICAgIGljb25QYXRoOiAnYXNzZXRzL2dlbXMvZ2VtX2ZpcmUucG5nJyxcbiAgICBzdW1tYXJ5OiAnXHU1MTQ1XHU4MEZEXHU4MkYxXHU5NkM0XHU2MjgwXHU4MEZEXHUzMDEwXHU3MDhFXHU5NjY4XHU3QkFEXHU5NkU4XHUzMDExXHVGRjFBXHU4MzAzXHU1NkY0XHU3MDZCXHU5NkU4XHU4RjcwXHU3MEI4XHU1RTc2XHU1M0UwXHU1MkEwXHU3MDdDXHU3MEU3JyxcbiAgfSxcbiAgcGllcmNlOiB7XG4gICAgY29sb3I6ICdwaWVyY2UnLFxuICAgIG5hbWU6ICdcdTdBN0ZcdTY3OTcnLFxuICAgIHNob3J0TmFtZTogJ1x1Njc5NycsXG4gICAgc2tpbGxOYW1lOiAnXHU1MzQzXHU3RkJEXHU3QTdGXHU0RTkxJyxcbiAgICBza2lsbFNob3J0OiAnXHU2Nzk3XHUwMEI3XHU3QTdGXHU0RTkxJyxcbiAgICBoZXg6ICcjMmVjYzcxJyxcbiAgICBnbG93SGV4OiAnIzdlZjVhNicsXG4gICAgaWNvblBhdGg6ICdhc3NldHMvZ2Vtcy9nZW1fcGllcmNlLnBuZycsXG4gICAgc3VtbWFyeTogJ1x1NTE0NVx1ODBGRFx1ODJGMVx1OTZDNFx1NjI4MFx1ODBGRFx1MzAxMFx1NTM0M1x1N0ZCRFx1N0E3Rlx1NEU5MVx1MzAxMVx1RkYxQVx1NEUwOVx1NTIxN1x1OEQyRlx1N0E3Rlx1NzgzNFx1NzZGRVx1NUU3Nlx1OTY0NFx1NTJBMFx1NzgzNFx1NzUzMicsXG4gIH0sXG4gIGZyb3N0OiB7XG4gICAgY29sb3I6ICdmcm9zdCcsXG4gICAgbmFtZTogJ1x1NUJEMlx1OTcxQycsXG4gICAgc2hvcnROYW1lOiAnXHU5NzFDJyxcbiAgICBza2lsbE5hbWU6ICdcdTczODRcdTUxQjBcdTVDMDFcdTc1NEMnLFxuICAgIHNraWxsU2hvcnQ6ICdcdTk3MUNcdTAwQjdcdTUxQjBcdTVDMDEnLFxuICAgIGhleDogJyMyZWE4ZmYnLFxuICAgIGdsb3dIZXg6ICcjOGVlNmZmJyxcbiAgICBpY29uUGF0aDogJ2Fzc2V0cy9nZW1zL2dlbV9mcm9zdC5wbmcnLFxuICAgIHN1bW1hcnk6ICdcdTUxNDVcdTgwRkRcdTgyRjFcdTk2QzRcdTYyODBcdTgwRkRcdTMwMTBcdTczODRcdTUxQjBcdTVDMDFcdTc1NENcdTMwMTFcdUZGMUFcdTUxQjBcdTczQUZcdTgzMDNcdTU2RjRcdTcyMDZcdTUzRDFcdTVFNzZcdTc2RjRcdTYzQTVcdTUxQkJcdTdFRDNcdTY1NENcdTUxOUInLFxuICB9LFxuICBsaWdodG5pbmc6IHtcbiAgICBjb2xvcjogJ2xpZ2h0bmluZycsXG4gICAgbmFtZTogJ1x1OTZGN1x1OTcwNicsXG4gICAgc2hvcnROYW1lOiAnXHU5NkY3JyxcbiAgICBza2lsbE5hbWU6ICdcdTRFNURcdTk3MDRcdTc5NUVcdTk2RjcnLFxuICAgIHNraWxsU2hvcnQ6ICdcdTk2RjdcdTAwQjdcdTc5NUVcdTk2RjcnLFxuICAgIGhleDogJyNmNWI5MjInLFxuICAgIGdsb3dIZXg6ICcjZmZmMDgyJyxcbiAgICBpY29uUGF0aDogJ2Fzc2V0cy9nZW1zL2dlbV9saWdodG5pbmcucG5nJyxcbiAgICBzdW1tYXJ5OiAnXHU1MTQ1XHU4MEZEXHU4MkYxXHU5NkM0XHU2MjgwXHU4MEZEXHUzMDEwXHU0RTVEXHU5NzA0XHU3OTVFXHU5NkY3XHUzMDExXHVGRjFBXHU4NDNEXHU5NkY3XHU1OTFBXHU2QkI1XHU1RjM5XHU1QzA0XHU1RTc2XHU5NjQ0XHU1MkEwXHU2MTFGXHU3NTM1XHU1ODlFXHU0RjI0JyxcbiAgfSxcbiAgc3Bpcml0OiB7XG4gICAgY29sb3I6ICdzcGlyaXQnLFxuICAgIG5hbWU6ICdcdTcwNzVcdTgwRkQnLFxuICAgIHNob3J0TmFtZTogJ1x1NzA3NScsXG4gICAgc2tpbGxOYW1lOiAnXHU1Qjg4XHU1QzcxXHU0RTRCXHU1RkQ3JyxcbiAgICBza2lsbFNob3J0OiAnXHU3MDc1XHUwMEI3XHU1OTY1XHU0RTQ5JyxcbiAgICBoZXg6ICcjYjA0Y2ZmJyxcbiAgICBnbG93SGV4OiAnI2VlOWVmZicsXG4gICAgaWNvblBhdGg6ICdhc3NldHMvZ2Vtcy9nZW1fc3Bpcml0LnBuZycsXG4gICAgc3VtbWFyeTogJ1x1NTE0NVx1ODBGRFx1ODJGMVx1OTZDNFx1NTk2NVx1NEU0OVx1MzAxMFx1NUI4OFx1NUM3MVx1NEU0Qlx1NUZEN1x1MzAxMVx1RkYxQVx1NTE2OFx1NTE5Qlx1NTZERVx1ODg0MFx1NUYzQVx1NTMxNlx1NUU3Nlx1NEUwN1x1N0JBRFx1OUY1MFx1NTNEMScsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgR0VNX0NPTE9SUzogR2VtQ29sb3JbXSA9IFsnZmlyZScsICdwaWVyY2UnLCAnZnJvc3QnLCAnbGlnaHRuaW5nJywgJ3NwaXJpdCddO1xuXG5leHBvcnQgY29uc3QgQlVJTERfTEFCRUxTOiBSZWNvcmQ8QnVpbGRUeXBlLCB7IHRpdGxlOiBzdHJpbmc7IGNvbG9yOiBzdHJpbmcgfT4gPSB7XG4gIGZpcmU6IHsgdGl0bGU6ICdcdTcwOEVcdTk2NjhcdTcyMDZcdTUzRDFcdTZENDEnLCBjb2xvcjogJyNmZjdiNTknIH0sXG4gIHBpZXJjZTogeyB0aXRsZTogJ1x1N0E3Rlx1NEU5MVx1NzgzNFx1NzZGRVx1NkQ0MScsIGNvbG9yOiAnIzY5ZTM4YycgfSxcbiAgZnJvc3Q6IHsgdGl0bGU6ICdcdTczODRcdTUxQjBcdTYzQTdcdTUyMzZcdTZENDEnLCBjb2xvcjogJyM2YWQxZmYnIH0sXG4gIGxpZ2h0bmluZzogeyB0aXRsZTogJ1x1Nzk1RVx1OTZGN1x1OEZERVx1OTUwMVx1NkQ0MScsIGNvbG9yOiAnI2ZmZDg1OScgfSxcbiAgc3Bpcml0OiB7IHRpdGxlOiAnXHU1Qjg4XHU5NUU4XHU1MTlCXHU1NkUyXHU2RDQxJywgY29sb3I6ICcjZDg4Y2ZmJyB9LFxufTtcblxuZXhwb3J0IGludGVyZmFjZSBUcm9vcEFyY2hldHlwZSB7XG4gIHR5cGU6IFRyb29wVHlwZTtcbiAgbmFtZTogc3RyaW5nO1xuICByb2xlTGFiZWw6IHN0cmluZztcbiAgaWNvbjogc3RyaW5nO1xuICBiYXNlSHA6IG51bWJlcjtcbiAgYmFzZUF0azogbnVtYmVyO1xuICBiYXNlQ29vbGRvd246IG51bWJlcjtcbiAgYmFzZUNvc3Q6IG51bWJlcjtcbiAgY29zdFN0ZXA6IG51bWJlcjtcbiAgbWF4TGV2ZWw6IG51bWJlcjtcbiAgbW9kZWxQYXRoOiBzdHJpbmc7XG4gIHNjYWxlOiBudW1iZXI7XG4gIGRlc2M6IHN0cmluZztcbn1cblxuZXhwb3J0IGNvbnN0IFRST09QX1RZUEVTOiBUcm9vcFR5cGVbXSA9IFsnc3BlYXJtYW4nLCAnY3Jvc3Nib3cnLCAnc2hpZWxkJ107XG5cbmV4cG9ydCBjb25zdCBUUk9PUF9BUkNIRVRZUEVTOiBSZWNvcmQ8VHJvb3BUeXBlLCBUcm9vcEFyY2hldHlwZT4gPSB7XG4gIHNwZWFybWFuOiB7XG4gICAgdHlwZTogJ3NwZWFybWFuJyxcbiAgICBuYW1lOiAnXHU1QzcxXHU5NUU4XHU3N0RCXHU1MTc1JyxcbiAgICByb2xlTGFiZWw6ICdcdThGRDFcdTYyMThcdThGQ0VcdTUxRkInLFxuICAgIGljb246ICdcdUQ4M0RcdUREMzEnLFxuICAgIGJhc2VIcDogMTg1LFxuICAgIGJhc2VBdGs6IDE5LFxuICAgIGJhc2VDb29sZG93bjogMS4zNSxcbiAgICBiYXNlQ29zdDogMzUsXG4gICAgY29zdFN0ZXA6IDI1LFxuICAgIG1heExldmVsOiA4LFxuICAgIG1vZGVsUGF0aDogJ2Fzc2V0cy9tb2RlbHMvZ3VhcmRfc3BlYXJtYW4uZ2xiJyxcbiAgICBzY2FsZTogMC45NixcbiAgICBkZXNjOiAnXHU5QTdCXHU1Qjg4XHU5NUU4XHU1MjREXHU4RkNFXHU1MUZCXHU3QTgxXHU4RkRCXHU2NTRDXHU1MTlCXHVGRjBDM1x1N0VBNy81XHU3RUE3XHU1ODlFXHU2M0Y0XHU5ODlEXHU1OTE2XHU3N0RCXHU1MTc1XHUzMDAyJyxcbiAgfSxcbiAgY3Jvc3Nib3c6IHtcbiAgICB0eXBlOiAnY3Jvc3Nib3cnLFxuICAgIG5hbWU6ICdcdTVDNzFcdTk1RThcdTVGMjlcdTYyNEInLFxuICAgIHJvbGVMYWJlbDogJ1x1OEZEQ1x1N0EwQlx1OEZERVx1NUMwNCcsXG4gICAgaWNvbjogJ1x1RDgzQ1x1REZGOScsXG4gICAgYmFzZUhwOiAxMjUsXG4gICAgYmFzZUF0azogMTUsXG4gICAgYmFzZUNvb2xkb3duOiAxLjQ1LFxuICAgIGJhc2VDb3N0OiA0MCxcbiAgICBjb3N0U3RlcDogMjgsXG4gICAgbWF4TGV2ZWw6IDgsXG4gICAgbW9kZWxQYXRoOiAnYXNzZXRzL21vZGVscy9ndWFyZF9jcm9zc2Jvdy5nbGInLFxuICAgIHNjYWxlOiAwLjk1LFxuICAgIGRlc2M6ICdcdTU3MjhcdTk1RThcdTU0RThcdTU0MEVcdTY1QjlcdTYzMDFcdTdFRURcdTVDMDRcdTUxRkFcdThGREVcdTVGMjlcdTdCQURcdTc3RTJcdUZGMEMzXHU3RUE3LzVcdTdFQTdcdTU4OUVcdTZEM0VcdTk4OURcdTU5MTZcdTVGMjlcdTYyNEJcdTMwMDInLFxuICB9LFxuICBzaGllbGQ6IHtcbiAgICB0eXBlOiAnc2hpZWxkJyxcbiAgICBuYW1lOiAnXHU5NEMxXHU3NkZFXHU1Qjg4XHU1MzZCJyxcbiAgICByb2xlTGFiZWw6ICdcdTkxQ0RcdTc2RkVcdTYyQTRcdTk1RTgnLFxuICAgIGljb246ICdcdUQ4M0RcdURFRTFcdUZFMEYnLFxuICAgIGJhc2VIcDogMzEwLFxuICAgIGJhc2VBdGs6IDE0LFxuICAgIGJhc2VDb29sZG93bjogMS43NSxcbiAgICBiYXNlQ29zdDogNDUsXG4gICAgY29zdFN0ZXA6IDMwLFxuICAgIG1heExldmVsOiA4LFxuICAgIG1vZGVsUGF0aDogJ2Fzc2V0cy9tb2RlbHMvZ3VhcmRfc2hpZWxkLmdsYicsXG4gICAgc2NhbGU6IDEuMDIsXG4gICAgZGVzYzogJ1x1NzdEN1x1N0FDQlx1NUM3MVx1OTVFOFx1NkI2M1x1NEUyRFx1NTQzOFx1NjUzNlx1NEYyNFx1NUJCM1x1NUU3Nlx1OTcwN1x1NTFGQlx1NjU0Q1x1NEVCQVx1RkYwQ1x1NEZERFx1NjJBNFx1NzdGM1x1NUYyNlx1NEUwRVx1NTQwRVx1NjM5Mlx1MzAwMicsXG4gIH0sXG59O1xuXG5leHBvcnQgZnVuY3Rpb24gZ2V0VHJvb3BVcGdyYWRlQ29zdCh0eXBlOiBUcm9vcFR5cGUsIGN1cnJlbnRMZXZlbDogbnVtYmVyKTogbnVtYmVyIHtcbiAgY29uc3QgYXJjaCA9IFRST09QX0FSQ0hFVFlQRVNbdHlwZV07XG4gIHJldHVybiBhcmNoLmJhc2VDb3N0ICsgKGN1cnJlbnRMZXZlbCAtIDEpICogYXJjaC5jb3N0U3RlcDtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBFbmVteUFyY2hldHlwZSB7XG4gIHR5cGU6IEVuZW15VHlwZTtcbiAgbmFtZTogc3RyaW5nO1xuICBtYXhIcDogbnVtYmVyO1xuICBzaGllbGQ6IG51bWJlcjtcbiAgYXRrOiBudW1iZXI7XG4gIGdvbGRSZXdhcmQ6IG51bWJlcjtcbiAgbW92ZUNvb2xkb3duOiBudW1iZXI7XG4gIG1heFRlbGVncmFwaDogbnVtYmVyO1xuICBtb2RlbFBhdGg6IHN0cmluZztcbiAgc2NhbGU6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNvbnN0IEVORU1ZX0FSQ0hFVFlQRVM6IFJlY29yZDxFbmVteVR5cGUsIEVuZW15QXJjaGV0eXBlPiA9IHtcbiAgYmFuZGl0OiB7XG4gICAgdHlwZTogJ2JhbmRpdCcsXG4gICAgbmFtZTogJ1x1NUM3MVx1OEQzQ1x1NTIwMFx1NjI0QicsXG4gICAgbWF4SHA6IDEwNSxcbiAgICBzaGllbGQ6IDAsXG4gICAgYXRrOiAyNCxcbiAgICBnb2xkUmV3YXJkOiAxNixcbiAgICBtb3ZlQ29vbGRvd246IDQuNSxcbiAgICBtYXhUZWxlZ3JhcGg6IDIuMixcbiAgICBtb2RlbFBhdGg6ICdhc3NldHMvbW9kZWxzL2VuZW15X2JhbmRpdC5nbGInLFxuICAgIHNjYWxlOiAxLjAsXG4gIH0sXG4gIGFyY2hlcjoge1xuICAgIHR5cGU6ICdhcmNoZXInLFxuICAgIG5hbWU6ICdcdTY1NENcdTY1QjlcdTVGMTNcdTYyNEInLFxuICAgIG1heEhwOiA4NCxcbiAgICBzaGllbGQ6IDAsXG4gICAgYXRrOiAxOSxcbiAgICBnb2xkUmV3YXJkOiAxOCxcbiAgICBtb3ZlQ29vbGRvd246IDUuOCxcbiAgICBtYXhUZWxlZ3JhcGg6IDMuMyxcbiAgICBtb2RlbFBhdGg6ICdhc3NldHMvbW9kZWxzL2VuZW15X2FyY2hlci5nbGInLFxuICAgIHNjYWxlOiAxLjAsXG4gIH0sXG4gIHdvbGY6IHtcbiAgICB0eXBlOiAnd29sZicsXG4gICAgbmFtZTogJ1x1NTk5Nlx1NzJGQycsXG4gICAgbWF4SHA6IDc1LFxuICAgIHNoaWVsZDogMCxcbiAgICBhdGs6IDIxLFxuICAgIGdvbGRSZXdhcmQ6IDE0LFxuICAgIG1vdmVDb29sZG93bjogMy4zLFxuICAgIG1heFRlbGVncmFwaDogMS45LFxuICAgIG1vZGVsUGF0aDogJ2Fzc2V0cy9tb2RlbHMvZW5lbXlfd29sZi5nbGInLFxuICAgIHNjYWxlOiAxLjAyLFxuICB9LFxuICBoZWF2eToge1xuICAgIHR5cGU6ICdoZWF2eScsXG4gICAgbmFtZTogJ1x1OTFDRFx1NzUzMlx1NTM2Qlx1NThFQicsXG4gICAgbWF4SHA6IDIxNSxcbiAgICBzaGllbGQ6IDYwLFxuICAgIGF0azogMzIsXG4gICAgZ29sZFJld2FyZDogMzAsXG4gICAgbW92ZUNvb2xkb3duOiA1LjksXG4gICAgbWF4VGVsZWdyYXBoOiAyLjYsXG4gICAgbW9kZWxQYXRoOiAnYXNzZXRzL21vZGVscy9lbmVteV9oZWF2eS5nbGInLFxuICAgIHNjYWxlOiAxLjE2LFxuICB9LFxuICBib3NzOiB7XG4gICAgdHlwZTogJ2Jvc3MnLFxuICAgIG5hbWU6ICdcdThENjRcdTVDQTlcdTVDMDZcdTUxOUInLFxuICAgIG1heEhwOiA3NjAsXG4gICAgc2hpZWxkOiAxNDAsXG4gICAgYXRrOiA0NCxcbiAgICBnb2xkUmV3YXJkOiAxMjAsXG4gICAgbW92ZUNvb2xkb3duOiA2LjQsXG4gICAgbWF4VGVsZWdyYXBoOiAzLjAsXG4gICAgbW9kZWxQYXRoOiAnYXNzZXRzL21vZGVscy9ib3NzX2NoaXlhbi5nbGInLFxuICAgIHNjYWxlOiAxLjMyLFxuICB9LFxufTtcblxuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZURlZmF1bHRNb2RpZmllcnMoKTogUnVuTW9kaWZpZXJzIHtcbiAgcmV0dXJuIHtcbiAgICBhdGtNdWx0OiAxLjAsXG4gICAgc2tpbGxDaGFyZ2VNdWx0OiAxLjAsXG4gICAgZmlyZURtZ011bHQ6IDEuMCxcbiAgICBidXJuRG1nQm9udXM6IDAsXG4gICAgYnVybkV4cGxvc2lvbk9uTWF4OiBmYWxzZSxcbiAgICBwaWVyY2VEbWdNdWx0OiAxLjAsXG4gICAgcGllcmNlU3BsaXRBcnJvd3M6IDAsXG4gICAgcGllcmNlQXJtb3JCcmVhazogZmFsc2UsXG4gICAgZnJvc3REbWdNdWx0OiAxLjAsXG4gICAgZnJlZXplRHVyYXRpb25Cb251czogMCxcbiAgICBmcm9zdFNoYXR0ZXJCb251czogMCxcbiAgICBsaWdodG5pbmdEbWdNdWx0OiAxLjAsXG4gICAgbGlnaHRuaW5nQm91bmNlczogNCxcbiAgICBzaG9ja1Z1bG5lcmFiaWxpdHk6IDAuMjgsXG4gICAgc3Bpcml0Q2hhcmdlTXVsdDogMS4wLFxuICAgIHVsdEhlYWxNdWx0OiAxLjAsXG4gICAgdWx0UmVmdW5kUGN0OiAwLFxuICAgIHVsdER1cmF0aW9uQm9udXM6IDAsXG4gICAgY29tYm9NdWx0Qm9udXM6IDAsXG4gICAgZ3JlZW5IZWFsT25Ta2lsbDogMCxcbiAgICBzcGVjaWFsU3Bhd25Cb251czogMCxcbiAgICBnb2xkTXVsdDogMS4wLFxuICAgIHRyb29wQXRrTXVsdDogMS4wLFxuICAgIHRyb29wSHBNdWx0OiAxLjAsXG4gIH07XG59XG5cbmV4cG9ydCBjb25zdCBVUEdSQURFX1BPT0w6IFVwZ3JhZGVEZWZbXSA9IFtcbiAgLy8gXHU3MDhFXHU5NjY4XHU3MjA2XHU1M0QxXHU2RDQxIChGaXJlIFNraWxsKVxuICB7XG4gICAgaWQ6ICdmaXJlX2VtYmVyX2Fycm93JyxcbiAgICBuYW1lOiAnXHU4RDY0XHU3RkJEXHU3MDZCXHU5NkU4JyxcbiAgICBidWlsZDogJ2ZpcmUnLFxuICAgIHJhcml0eTogJ1x1NjY2RVx1OTAxQScsXG4gICAgdHJpZ2dlcjogJ1x1OTFDQVx1NjUzRVx1NzBDOFx1NzEzMFx1NjI4MFx1MzAxMFx1NzA4RVx1OTY2OFx1N0JBRFx1OTZFOFx1MzAxMVx1NjVGNicsXG4gICAgZGVzYzogJ1x1NzA4RVx1OTY2OFx1N0JBRFx1OTZFOFx1NEYyNFx1NUJCM1x1NjNEMFx1NTM0NyAzNSVcdUZGMENcdTZCQ0ZcdTZCMjFcdTcwN0NcdTcwRTdcdThERjNcdTRGMjRcdTk4OURcdTU5MTYgKzUgXHU3MEI5XHUzMDAyJyxcbiAgICBhcHBseTogKG0pID0+IHtcbiAgICAgIG0uZmlyZURtZ011bHQgKz0gMC4zNTtcbiAgICAgIG0uYnVybkRtZ0JvbnVzICs9IDU7XG4gICAgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAnZmlyZV93aWxkZmlyZScsXG4gICAgbmFtZTogJ1x1NzFDRVx1NTM5Rlx1NzBDOFx1NzA2QicsXG4gICAgYnVpbGQ6ICdmaXJlJyxcbiAgICByYXJpdHk6ICdcdTdBMDBcdTY3MDknLFxuICAgIHRyaWdnZXI6ICdcdTZEODhcdTk2NjRcdTdFQTJcdTgyNzJcdTcwQzhcdTcxMzBcdTVCOURcdTc3RjNcdTY1RjYnLFxuICAgIGRlc2M6ICdcdTUxNjhcdTgyRjFcdTk2QzRcdTYyODBcdTgwRkRcdTUxNDVcdTgwRkRcdTkwMUZcdTVFQTZcdTYzRDBcdTlBRDggMjAlXHVGRjBDXHU2QkNGXHU1QzQyXHU3MDdDXHU3MEU3XHU0RjI0XHU1QkIzXHU5ODlEXHU1OTE2XHU2M0QwXHU5QUQ4IDggXHU3MEI5XHUzMDAyJyxcbiAgICBhcHBseTogKG0pID0+IHtcbiAgICAgIG0uc2tpbGxDaGFyZ2VNdWx0ICs9IDAuMjtcbiAgICAgIG0uYnVybkRtZ0JvbnVzICs9IDg7XG4gICAgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAnZmlyZV9kZXRvbmF0ZScsXG4gICAgbmFtZTogJ1x1NzA2Qlx1NjgzOFx1NzIwNlx1ODhDMicsXG4gICAgYnVpbGQ6ICdmaXJlJyxcbiAgICByYXJpdHk6ICdcdTUzRjJcdThCRDcnLFxuICAgIHRyaWdnZXI6ICdcdTc2RUVcdTY4MDdcdTcwN0NcdTcwRTdcdThGQkVcdTUyMzAgNCBcdTVDNDJcdTY1RjYnLFxuICAgIGRlc2M6ICdcdTVGMTVcdTcyMDZcdTUxNjhcdTkwRThcdTcwN0NcdTcwRTdcdTVDNDJcdTY1NzBcdTkwMjBcdTYyMTBcdTlBRDhcdTk4OURcdTcwNkJcdTcxMzBcdTgzMDNcdTU2RjRcdTcyMDZcdTcwQjhcdUZGMENcdTcwQzhcdTcxMzBcdTYyODBcdTRGMjRcdTVCQjMgKzI1JVx1MzAwMicsXG4gICAgYXBwbHk6IChtKSA9PiB7XG4gICAgICBtLmJ1cm5FeHBsb3Npb25Pbk1heCA9IHRydWU7XG4gICAgICBtLmZpcmVEbWdNdWx0ICs9IDAuMjU7XG4gICAgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAnZmlyZV9jb21ib19ibGF6ZScsXG4gICAgbmFtZTogJ1x1OEZERVx1NkQ4OFx1NzBCRFx1OUI0MicsXG4gICAgYnVpbGQ6ICdmaXJlJyxcbiAgICByYXJpdHk6ICdcdTdBMDBcdTY3MDknLFxuICAgIHRyaWdnZXI6ICdcdTg5RTZcdTUzRDEgMiBcdThGREVcdTZEODhcdTUzQ0FcdTRFRTVcdTRFMEFcdTY1RjYnLFxuICAgIGRlc2M6ICdcdThGREVcdTUxRkJcdTUxNDVcdTgwRkRcdTUyQTBcdTYyMTBcdTYzRDBcdTlBRDggMTglXHVGRjBDXHU3MEM4XHU3MTMwXHU2MjgwXHU0RjI0XHU1QkIzXHU2M0QwXHU5QUQ4IDI1JVx1MzAwMicsXG4gICAgYXBwbHk6IChtKSA9PiB7XG4gICAgICBtLmNvbWJvTXVsdEJvbnVzICs9IDAuMTg7XG4gICAgICBtLmZpcmVEbWdNdWx0ICs9IDAuMjU7XG4gICAgfSxcbiAgfSxcblxuICAvLyBcdTdBN0ZcdTRFOTFcdTc4MzRcdTc2RkVcdTZENDEgKFBpZXJjZSBTa2lsbClcbiAge1xuICAgIGlkOiAncGllcmNlX3dpbmRfYXJyb3cnLFxuICAgIG5hbWU6ICdcdTc1QkVcdTk4Q0VcdTdBN0ZcdTRFOTEnLFxuICAgIGJ1aWxkOiAncGllcmNlJyxcbiAgICByYXJpdHk6ICdcdTY2NkVcdTkwMUEnLFxuICAgIHRyaWdnZXI6ICdcdTkxQ0FcdTY1M0VcdTdBN0ZcdTY3OTdcdTYyODBcdTMwMTBcdTUzNDNcdTdGQkRcdTdBN0ZcdTRFOTFcdTMwMTFcdTY1RjYnLFxuICAgIGRlc2M6ICdcdTdBN0ZcdTY3OTdcdTYyODBcdTRGMjRcdTVCQjNcdTYzRDBcdTlBRDggMzUlXHVGRjBDXHU3ODM0XHU3NkZFXHU2NTQ4XHU3Mzg3XHU1OTI3XHU1RTQ1XHU2M0QwXHU1MzQ3XHUzMDAyJyxcbiAgICBhcHBseTogKG0pID0+IHtcbiAgICAgIG0ucGllcmNlRG1nTXVsdCArPSAwLjM1O1xuICAgIH0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3BpZXJjZV9zcGxpdCcsXG4gICAgbmFtZTogJ1x1ODhDMlx1N0ZCRFx1OEZGRFx1NTFGQicsXG4gICAgYnVpbGQ6ICdwaWVyY2UnLFxuICAgIHJhcml0eTogJ1x1NTNGMlx1OEJENycsXG4gICAgdHJpZ2dlcjogJ1x1OTFDQVx1NjUzRVx1MzAxMFx1NTM0M1x1N0ZCRFx1N0E3Rlx1NEU5MVx1MzAxMVx1NTQwRScsXG4gICAgZGVzYzogJ1x1OTg5RFx1NTkxNlx1NUMwNFx1NTFGQSAyIFx1NjUyRlx1OEZGRFx1OEUyQVx1N0E3Rlx1NEU5MVx1N0ZCRFx1N0JBRFx1NjI1M1x1NTFGQlx1NTE3Nlx1NEY1OVx1NjU0Q1x1NEVCQVx1RkYwQ1x1N0E3Rlx1Njc5N1x1NEYyNFx1NUJCMyArMjAlXHUzMDAyJyxcbiAgICBhcHBseTogKG0pID0+IHtcbiAgICAgIG0ucGllcmNlU3BsaXRBcnJvd3MgKz0gMjtcbiAgICAgIG0ucGllcmNlRG1nTXVsdCArPSAwLjI7XG4gICAgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAncGllcmNlX3N1bmRlcicsXG4gICAgbmFtZTogJ1x1NzgzNFx1NzUzMlx1OTFDRFx1OTU1RScsXG4gICAgYnVpbGQ6ICdwaWVyY2UnLFxuICAgIHJhcml0eTogJ1x1N0EwMFx1NjcwOScsXG4gICAgdHJpZ2dlcjogJ1x1MzAxMFx1NTM0M1x1N0ZCRFx1N0E3Rlx1NEU5MVx1MzAxMVx1NTQ3RFx1NEUyRFx1NjVGNicsXG4gICAgZGVzYzogJ1x1NzgzNFx1NzUzMlx1NjMwMVx1N0VFRFx1NjcxRlx1OTVGNFx1NzZFRVx1NjgwN1x1NTE2OFx1NEYyNFx1NUJCM1x1NjNEMFx1NTM0N1x1ODFGMyAzNSVcdUZGMENcdTgyRjFcdTk2QzRcdTRFMEVcdTYyODBcdTgwRkRcdTU3RkFcdTc4NDBcdTY1M0JcdTUxRkIgKzE1JVx1MzAwMicsXG4gICAgYXBwbHk6IChtKSA9PiB7XG4gICAgICBtLnBpZXJjZUFybW9yQnJlYWsgPSB0cnVlO1xuICAgICAgbS5hdGtNdWx0ICs9IDAuMTU7XG4gICAgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAncGllcmNlX3ZpdGFsaXR5JyxcbiAgICBuYW1lOiAnXHU2Nzk3XHU2MDZGXHU1NkRFXHU2NjI1JyxcbiAgICBidWlsZDogJ3BpZXJjZScsXG4gICAgcmFyaXR5OiAnXHU2NjZFXHU5MDFBJyxcbiAgICB0cmlnZ2VyOiAnXHU2QkNGXHU2QjIxXHU5MUNBXHU2NTNFXHUzMDEwXHU1MzQzXHU3RkJEXHU3QTdGXHU0RTkxXHUzMDExXHU2NUY2JyxcbiAgICBkZXNjOiAnXHU3N0YzXHU1RjI2XHU1NkRFXHU1OTBEIDI0IFx1NzBCOVx1NzUxRlx1NTQ3RFx1NUU3Nlx1NkNCQlx1NzU5N1x1NUM3MVx1OTVFOFx1NTE3NVx1NzlDRFx1RkYwQ1x1NTE2OFx1NjUzQlx1NTFGQlx1NTI5Qlx1NjNEMFx1OUFEOCAxMiVcdTMwMDInLFxuICAgIGFwcGx5OiAobSkgPT4ge1xuICAgICAgbS5ncmVlbkhlYWxPblNraWxsICs9IDI0O1xuICAgICAgbS5hdGtNdWx0ICs9IDAuMTI7XG4gICAgfSxcbiAgfSxcblxuICAvLyBcdTczODRcdTUxQjBcdTYzQTdcdTUyMzZcdTZENDEgKEZyb3N0IFNraWxsKVxuICB7XG4gICAgaWQ6ICdmcm9zdF9jaGlsbCcsXG4gICAgbmFtZTogJ1x1NTFERFx1NTFCMFx1ODA1QVx1ODBGRCcsXG4gICAgYnVpbGQ6ICdmcm9zdCcsXG4gICAgcmFyaXR5OiAnXHU2NjZFXHU5MDFBJyxcbiAgICB0cmlnZ2VyOiAnXHU2RDg4XHU5NjY0XHU1QjlEXHU3N0YzXHU1MTQ1XHU4MEZEXHU2MjgwXHU4MEZEXHU2NUY2JyxcbiAgICBkZXNjOiAnXHU4MkYxXHU5NkM0XHU2MjgwXHU4MEZEXHU1MTQ1XHU4MEZEXHU5MDFGXHU1RUE2XHU2M0QwXHU5QUQ4IDI1JVx1RkYwQ1x1NUJEMlx1OTcxQ1x1NjI4MFx1NEYyNFx1NUJCM1x1NjNEMFx1NTM0NyAyNSVcdTMwMDInLFxuICAgIGFwcGx5OiAobSkgPT4ge1xuICAgICAgbS5za2lsbENoYXJnZU11bHQgKz0gMC4yNTtcbiAgICAgIG0uZnJvc3REbWdNdWx0ICs9IDAuMjU7XG4gICAgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAnZnJvc3RfZ2xhY2llcicsXG4gICAgbmFtZTogJ1x1Njc4MVx1NUJEMlx1NkMzOFx1NTFCQicsXG4gICAgYnVpbGQ6ICdmcm9zdCcsXG4gICAgcmFyaXR5OiAnXHU3QTAwXHU2NzA5JyxcbiAgICB0cmlnZ2VyOiAnXHU5MUNBXHU2NTNFXHU1QkQyXHU5NzFDXHU2MjgwXHUzMDEwXHU3Mzg0XHU1MUIwXHU1QzAxXHU3NTRDXHUzMDExXHU2NUY2JyxcbiAgICBkZXNjOiAnXHU1MUJCXHU3RUQzXHU2MzAxXHU3RUVEXHU2NUY2XHU5NUY0XHU1RUY2XHU5NTdGIDEuNiBcdTc5RDJcdUZGMENcdTVCRDJcdTk3MUNcdTYyODBcdTgzMDNcdTU2RjRcdTRGMjRcdTVCQjNcdTYzRDBcdTlBRDggMjUlXHUzMDAyJyxcbiAgICBhcHBseTogKG0pID0+IHtcbiAgICAgIG0uZnJlZXplRHVyYXRpb25Cb251cyArPSAxLjY7XG4gICAgICBtLmZyb3N0RG1nTXVsdCArPSAwLjI1O1xuICAgIH0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2Zyb3N0X3NoYXR0ZXInLFxuICAgIG5hbWU6ICdcdTc4OEVcdTUxQjBcdTc4MzRcdTY1NEMnLFxuICAgIGJ1aWxkOiAnZnJvc3QnLFxuICAgIHJhcml0eTogJ1x1NTNGMlx1OEJENycsXG4gICAgdHJpZ2dlcjogJ1x1NjUzQlx1NTFGQlx1NTkwNFx1NEU4RVx1NTFCQlx1N0VEM1x1NzJCNlx1NjAwMVx1NzY4NFx1NjU0Q1x1NEVCQScsXG4gICAgZGVzYzogJ1x1NUJGOVx1NTFCQlx1N0VEM1x1NzZFRVx1NjgwN1x1OTAyMFx1NjIxMFx1OTg5RFx1NTkxNiA1NSUgXHU3ODhFXHU1MUIwXHU2NkI0XHU1MUZCXHU0RjI0XHU1QkIzXHVGRjA4XHU1MTc1XHU3OUNEXHU2NjZFXHU2NTNCXHU1NDBDXHU2ODM3XHU3NTFGXHU2NTQ4XHVGRjA5XHVGRjAxJyxcbiAgICBhcHBseTogKG0pID0+IHtcbiAgICAgIG0uZnJvc3RTaGF0dGVyQm9udXMgKz0gMC41NTtcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdmcm9zdF93YXJkJyxcbiAgICBuYW1lOiAnXHU3Mzg0XHU1MUIwXHU3QjI2XHU1MzcwJyxcbiAgICBidWlsZDogJ2Zyb3N0JyxcbiAgICByYXJpdHk6ICdcdTY2NkVcdTkwMUEnLFxuICAgIHRyaWdnZXI6ICdcdTg5RTZcdTUzRDFcdTcyNzlcdTZCOEFcdTY4Q0JcdTVCNTBcdTY1RjYnLFxuICAgIGRlc2M6ICdcdTcyNzlcdTZCOEFcdTY4Q0JcdTVCNTBcdTVFMjZcdTY3NjVcdTc2ODRcdTYyODBcdTgwRkRcdTUxNDVcdTgwRkRcdTYzRDBcdTlBRDggMzUlXHVGRjBDXHU1QkQyXHU5NzFDXHU0RjI0XHU1QkIzXHU2M0QwXHU5QUQ4IDIwJVx1MzAwMicsXG4gICAgYXBwbHk6IChtKSA9PiB7XG4gICAgICBtLnNwZWNpYWxTcGF3bkJvbnVzICs9IDAuMzU7XG4gICAgICBtLmZyb3N0RG1nTXVsdCArPSAwLjI7XG4gICAgfSxcbiAgfSxcblxuICAvLyBcdTc5NUVcdTk2RjdcdThGREVcdTk1MDFcdTZENDEgKExpZ2h0bmluZyBTa2lsbClcbiAge1xuICAgIGlkOiAnbGlnaHRuaW5nX2FyYycsXG4gICAgbmFtZTogJ1x1NEU1RFx1OTcwNFx1Nzk1RVx1OTZGNycsXG4gICAgYnVpbGQ6ICdsaWdodG5pbmcnLFxuICAgIHJhcml0eTogJ1x1NjY2RVx1OTAxQScsXG4gICAgdHJpZ2dlcjogJ1x1OTFDQVx1NjUzRVx1OTZGN1x1OTcwNlx1NjI4MFx1MzAxMFx1NEU1RFx1OTcwNFx1Nzk1RVx1OTZGN1x1MzAxMVx1NjVGNicsXG4gICAgZGVzYzogJ1x1NTkyOVx1OTZGN1x1OTg5RFx1NTkxNlx1NUYzOVx1NUMwNCArMiBcdTRFMkFcdTc2RUVcdTY4MDdcdUZGMENcdTk2RjdcdTk3MDZcdTYyODBcdTRGMjRcdTVCQjNcdTYzRDBcdTlBRDggMjUlXHUzMDAyJyxcbiAgICBhcHBseTogKG0pID0+IHtcbiAgICAgIG0ubGlnaHRuaW5nQm91bmNlcyArPSAyO1xuICAgICAgbS5saWdodG5pbmdEbWdNdWx0ICs9IDAuMjU7XG4gICAgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAnbGlnaHRuaW5nX3Nob2NrJyxcbiAgICBuYW1lOiAnXHU5QUQ4XHU1MzhCXHU2MTFGXHU3NTM1JyxcbiAgICBidWlsZDogJ2xpZ2h0bmluZycsXG4gICAgcmFyaXR5OiAnXHU3QTAwXHU2NzA5JyxcbiAgICB0cmlnZ2VyOiAnXHU1OTI5XHU5NkY3XHU1NDdEXHU0RTJEXHU2NTRDXHU0RUJBXHU1NDBFJyxcbiAgICBkZXNjOiAnXHU2MTFGXHU3NTM1XHU1ODlFXHU0RjI0XHU5ODlEXHU1OTE2XHU2M0QwXHU1MzQ3IDMwJVx1RkYwQ1x1NEVFNFx1NTQwRVx1N0VFRFx1ODQzRFx1OTZGN1x1NUEwMVx1NTI5Qlx1NTAwRFx1NTg5RVx1MzAwMicsXG4gICAgYXBwbHk6IChtKSA9PiB7XG4gICAgICBtLnNob2NrVnVsbmVyYWJpbGl0eSArPSAwLjM7XG4gICAgICBtLmxpZ2h0bmluZ0RtZ011bHQgKz0gMC4yO1xuICAgIH0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2xpZ2h0bmluZ190ZW1wZXN0JyxcbiAgICBuYW1lOiAnXHU5NkY3XHU2NkI0XHU4RkRFXHU2NDNBJyxcbiAgICBidWlsZDogJ2xpZ2h0bmluZycsXG4gICAgcmFyaXR5OiAnXHU1M0YyXHU4QkQ3JyxcbiAgICB0cmlnZ2VyOiAnXHU1M0QxXHU3NTFGXHU4RkRFXHU5NTAxXHU2RDg4XHU5NjY0XHU2NUY2JyxcbiAgICBkZXNjOiAnXHU4RkRFXHU1MUZCXHU1MTQ1XHU4MEZEXHU1MDBEXHU3Mzg3XHU1OTI3XHU1RTQ1XHU2M0QwXHU1MzQ3IDIyJVx1RkYwQ1x1OTZGN1x1OTcwNlx1NUYzOVx1NUMwNFx1NkIyMVx1NjU3MCArMlx1MzAwMicsXG4gICAgYXBwbHk6IChtKSA9PiB7XG4gICAgICBtLmNvbWJvTXVsdEJvbnVzICs9IDAuMjI7XG4gICAgICBtLmxpZ2h0bmluZ0JvdW5jZXMgKz0gMjtcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdsaWdodG5pbmdfc3dpZnQnLFxuICAgIG5hbWU6ICdcdTU5NTRcdTk2RjdcdTYwMjVcdTVGMjYnLFxuICAgIGJ1aWxkOiAnbGlnaHRuaW5nJyxcbiAgICByYXJpdHk6ICdcdTY2NkVcdTkwMUEnLFxuICAgIHRyaWdnZXI6ICdcdTgyRjFcdTk2QzRcdTY2NkVcdTY1M0JcdTRFMEVcdTYyODBcdTgwRkRcdTU0N0RcdTRFMkRcdTY1RjYnLFxuICAgIGRlc2M6ICdcdTc3RjNcdTVGMjZcdTU3RkFcdTc4NDBcdTY1M0JcdTUxRkJcdTUyOUJcdTYzRDBcdTUzNDcgMjAlXHVGRjBDXHU5NkY3XHU5NzA2XHU2MjgwXHU0RjI0XHU1QkIzXHU2M0QwXHU5QUQ4IDE1JVx1MzAwMicsXG4gICAgYXBwbHk6IChtKSA9PiB7XG4gICAgICBtLmF0a011bHQgKz0gMC4yO1xuICAgICAgbS5saWdodG5pbmdEbWdNdWx0ICs9IDAuMTU7XG4gICAgfSxcbiAgfSxcblxuICAvLyBcdTVCODhcdTk1RThcdTUxOUJcdTU2RTIgJiBcdTcwNzVcdTgwRkRcdTU5NjVcdTRFNDlcdTZENDEgKFNwaXJpdCArIEdhcnJpc29uKVxuICB7XG4gICAgaWQ6ICdzcGlyaXRfZm9jdXMnLFxuICAgIG5hbWU6ICdcdTVDNzFcdTk1RThcdTUxOUJcdTk5NzcnLFxuICAgIGJ1aWxkOiAnc3Bpcml0JyxcbiAgICByYXJpdHk6ICdcdTY2NkVcdTkwMUEnLFxuICAgIHRyaWdnZXI6ICdcdTUxRkJcdTY3NDBcdTY1NENcdTUxOUJcdTRFMEVcdTUxNjhcdTUxOUJcdTRGNUNcdTYyMThcdTY1RjYnLFxuICAgIGRlc2M6ICdcdTUxRkJcdTY3NDBcdTgzQjdcdTVGOTdcdTkxRDFcdTVFMDEgKzQ1JVx1RkYwQ1x1NTE2OFx1OTBFOFx1OUE3Qlx1NUI4OFx1NTE3NVx1NzlDRFx1NjUzQlx1NTFGQlx1NTI5Qlx1NjNEMFx1NTM0NyAyNSVcdUZGMDEnLFxuICAgIGFwcGx5OiAobSkgPT4ge1xuICAgICAgbS5nb2xkTXVsdCArPSAwLjQ1O1xuICAgICAgbS50cm9vcEF0a011bHQgKz0gMC4yNTtcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdzcGlyaXRfaXJvbl93YWxsJyxcbiAgICBuYW1lOiAnXHU5NERDXHU1ODk5XHU5NEMxXHU1OEMxJyxcbiAgICBidWlsZDogJ3NwaXJpdCcsXG4gICAgcmFyaXR5OiAnXHU3QTAwXHU2NzA5JyxcbiAgICB0cmlnZ2VyOiAnXHU1QzcxXHU5NUU4XHU1MTc1XHU3OUNEXHU5QTdCXHU1Qjg4XHU4RkNFXHU2NTRDXHU2NUY2JyxcbiAgICBkZXNjOiAnXHU1MTY4XHU5MEU4XHU5QTdCXHU1Qjg4XHU1MTc1XHU3OUNEXHU3NTFGXHU1NDdEXHU0RTBBXHU5NjUwICs0NSVcdUZGMENcdTY1M0JcdTUxRkJcdTUyOUIgKzIwJVx1RkYwMScsXG4gICAgYXBwbHk6IChtKSA9PiB7XG4gICAgICBtLnRyb29wSHBNdWx0ICs9IDAuNDU7XG4gICAgICBtLnRyb29wQXRrTXVsdCArPSAwLjI7XG4gICAgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAnc3Bpcml0X21lbmQnLFxuICAgIG5hbWU6ICdcdTVCODhcdTVDNzFcdTc1MUZcdTYwNkYnLFxuICAgIGJ1aWxkOiAnc3Bpcml0JyxcbiAgICByYXJpdHk6ICdcdTdBMDBcdTY3MDknLFxuICAgIHRyaWdnZXI6ICdcdTY1QkRcdTY1M0VcdTU5NjVcdTRFNDlcdTMwMTBcdTVCODhcdTVDNzFcdTRFNEJcdTVGRDdcdTMwMTFcdTY1RjYnLFxuICAgIGRlc2M6ICdcdTU5NjVcdTRFNDlcdTZDQkJcdTc1OTdcdTkxQ0ZcdTYzRDBcdTUzNDcgNjAlXHVGRjBDXHU1RjNBXHU1MzE2XHU3MkI2XHU2MDAxXHU2MzAxXHU3RUVEXHU1RUY2XHU5NTdGIDMgXHU3OUQyXHVGRjBDXHU1OTY1XHU0RTQ5XHU1MTQ1XHU4MEZEICszMCVcdTMwMDInLFxuICAgIGFwcGx5OiAobSkgPT4ge1xuICAgICAgbS51bHRIZWFsTXVsdCArPSAwLjY7XG4gICAgICBtLnVsdER1cmF0aW9uQm9udXMgKz0gMy4wO1xuICAgICAgbS5zcGlyaXRDaGFyZ2VNdWx0ICs9IDAuMztcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdzcGlyaXRfZWNobycsXG4gICAgbmFtZTogJ1x1NzA3NVx1NjgzOFx1NTZERVx1NTRDRCcsXG4gICAgYnVpbGQ6ICdzcGlyaXQnLFxuICAgIHJhcml0eTogJ1x1NTNGMlx1OEJENycsXG4gICAgdHJpZ2dlcjogJ1x1NjVCRFx1NjUzRVx1NTk2NVx1NEU0OVx1NTQwRScsXG4gICAgZGVzYzogJ1x1OEZENFx1OEZEOCAzNSUgXHU1OTY1XHU0RTQ5XHU4MEZEXHU5MUNGXHVGRjBDXHU0RTE0XHU1MTY4XHU4MkYxXHU5NkM0XHU2MjgwXHU4MEZEXHU1MTQ1XHU4MEZEXHU5MDFGXHU1RUE2XHU5ODlEXHU1OTE2XHU2M0QwXHU5QUQ4IDI1JVx1RkYwMScsXG4gICAgYXBwbHk6IChtKSA9PiB7XG4gICAgICBtLnVsdFJlZnVuZFBjdCArPSAwLjM1O1xuICAgICAgbS5za2lsbENoYXJnZU11bHQgKz0gMC4yNTtcbiAgICB9LFxuICB9LFxuXTtcblxuLy8gQ2hhcHRlciAxOiBcdTVDNzFcdTk1RThcdTUzNzFcdTY3M0EgKDUtc3RlcCBicmFuY2hpbmcgY2FtcGFpZ24pXG5leHBvcnQgY29uc3QgQ0hBUFRFUl9OT0RFUzogUmVjb3JkPG51bWJlciwgU3RhZ2VOb2RlPiA9IHtcbiAgMDoge1xuICAgIGlkOiAwLFxuICAgIG5hbWU6ICdcdTVDNzFcdTk1RThcdTUyNERcdTU0RTgnLFxuICAgIHNjZW5lVGFnOiAnXHU3QjJDXHU0RTAwXHU4MjgyXHU3MEI5IFx1MDBCNyBcdTY2NkVcdTkwMUFcdTkwNkRcdTkwNDcnLFxuICAgIGtpbmQ6ICdub3JtYWwnLFxuICAgIGRlc2NyaXB0aW9uOiAnXHU1QzcxXHU4RDNDXHU1MTQ4XHU5NTBCXHU5MDNDXHU4RkQxXHU0RTkxXHU1Q0FEXHU1QzcxXHU5NUU4XHVGRjAxXHU1QzcxXHU5NUU4XHU1Qjg4XHU1MTlCXHU4MUVBXHU1MkE4XHU1RkExXHU2NTRDXHVGRjBDXHU2RDg4XHU5NjY0XHU1QjlEXHU3N0YzXHU0RTNBXHU3N0YzXHU1RjI2XHU2MjgwXHU4MEZEXHU1MTQ1XHU4MEZEXHVGRjAxJyxcbiAgICB3YXZlczogW1xuICAgICAge1xuICAgICAgICBlbnRyaWVzOiBbXG4gICAgICAgICAgeyB0eXBlOiAnYmFuZGl0JywgbGFuZTogMSwgZGVsYXk6IDAuMiB9LFxuICAgICAgICAgIHsgdHlwZTogJ2JhbmRpdCcsIGxhbmU6IDMsIGRlbGF5OiAwLjUgfSxcbiAgICAgICAgICB7IHR5cGU6ICd3b2xmJywgbGFuZTogMiwgZGVsYXk6IDEuMSB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgZW50cmllczogW1xuICAgICAgICAgIHsgdHlwZTogJ2JhbmRpdCcsIGxhbmU6IDAsIGRlbGF5OiAwLjIgfSxcbiAgICAgICAgICB7IHR5cGU6ICdhcmNoZXInLCBsYW5lOiA0LCBkZWxheTogMC43IH0sXG4gICAgICAgICAgeyB0eXBlOiAnd29sZicsIGxhbmU6IDIsIGRlbGF5OiAxLjIgfSxcbiAgICAgICAgICB7IHR5cGU6ICdiYW5kaXQnLCBsYW5lOiAzLCBkZWxheTogMS42IH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgIF0sXG4gICAgbmV4dElkczogWzFdLFxuICB9LFxuICAxOiB7XG4gICAgaWQ6IDEsXG4gICAgbmFtZTogJ1x1NUM3MVx1OTA1M1x1NEYwRlx1NTFGQicsXG4gICAgc2NlbmVUYWc6ICdcdTdCMkNcdTRFOENcdTgyODJcdTcwQjkgXHUwMEI3IFx1NTk5Nlx1NTE3RFx1N0ZBNFx1ODhBRCcsXG4gICAga2luZDogJ25vcm1hbCcsXG4gICAgZGVzY3JpcHRpb246ICdcdTU5OTZcdTcyRkNcdTRFMEVcdTVDNzFcdThEM0NcdTVGMTNcdTYyNEJcdTZDQkZcdTVDNzFcdTkwNTNcdTUzMDVcdTYyODRcdTgwMENcdTY3NjVcdUZGMENcdThCQjBcdTVGOTdcdTc1MjhcdTY3NDBcdTYwMkFcdTkxRDFcdTVFMDFcdTUzNDdcdTdFQTdcdTVDNzFcdTk1RThcdTUxNzVcdTc5Q0RcdUZGMDEnLFxuICAgIHdhdmVzOiBbXG4gICAgICB7XG4gICAgICAgIGVudHJpZXM6IFtcbiAgICAgICAgICB7IHR5cGU6ICd3b2xmJywgbGFuZTogMSwgZGVsYXk6IDAuMiB9LFxuICAgICAgICAgIHsgdHlwZTogJ3dvbGYnLCBsYW5lOiAzLCBkZWxheTogMC41IH0sXG4gICAgICAgICAgeyB0eXBlOiAnYXJjaGVyJywgbGFuZTogMCwgZGVsYXk6IDAuOSB9LFxuICAgICAgICAgIHsgdHlwZTogJ2JhbmRpdCcsIGxhbmU6IDIsIGRlbGF5OiAxLjMgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGVudHJpZXM6IFtcbiAgICAgICAgICB7IHR5cGU6ICdoZWF2eScsIGxhbmU6IDIsIGRlbGF5OiAwLjIgfSxcbiAgICAgICAgICB7IHR5cGU6ICdhcmNoZXInLCBsYW5lOiAxLCBkZWxheTogMC42IH0sXG4gICAgICAgICAgeyB0eXBlOiAnYXJjaGVyJywgbGFuZTogMywgZGVsYXk6IDAuOSB9LFxuICAgICAgICAgIHsgdHlwZTogJ3dvbGYnLCBsYW5lOiA0LCBkZWxheTogMS41IH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgIF0sXG4gICAgbmV4dElkczogWzIsIDNdLFxuICB9LFxuICAyOiB7XG4gICAgaWQ6IDIsXG4gICAgbmFtZTogJ1x1N0FGOVx1Njc5N1x1NUM5NFx1OERFRicsXG4gICAgc2NlbmVUYWc6ICdcdTdCMkNcdTRFMDlcdTgyODJcdTcwQjkgXHUwMEI3IFx1NEYxMVx1NjU3NFx1OERFRlx1N0VCRicsXG4gICAga2luZDogJ2NhbXAnLFxuICAgIGRlc2NyaXB0aW9uOiAnXHU3QTdGXHU4RkM3XHU3RkUwXHU3QUY5XHU2Nzk3XHU2Q0M5XHU1M0VGXHU1NkRFXHU1OTBEIDM1JSBcdTc1MUZcdTU0N0RcdTVFNzZcdTkxQ0RcdTY1NzRcdTVCODhcdTUxOUJcdUZGMENcdTY1NENcdTUyQkZcdThGODNcdTdGMTNcdTMwMDInLFxuICAgIGhlYWxPbkVudGVyOiAwLjM1LFxuICAgIHdhdmVzOiBbXG4gICAgICB7XG4gICAgICAgIGVudHJpZXM6IFtcbiAgICAgICAgICB7IHR5cGU6ICdiYW5kaXQnLCBsYW5lOiAxLCBkZWxheTogMC4yIH0sXG4gICAgICAgICAgeyB0eXBlOiAnd29sZicsIGxhbmU6IDIsIGRlbGF5OiAwLjUgfSxcbiAgICAgICAgICB7IHR5cGU6ICdhcmNoZXInLCBsYW5lOiAzLCBkZWxheTogMC45IH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBlbnRyaWVzOiBbXG4gICAgICAgICAgeyB0eXBlOiAnd29sZicsIGxhbmU6IDAsIGRlbGF5OiAwLjIgfSxcbiAgICAgICAgICB7IHR5cGU6ICd3b2xmJywgbGFuZTogNCwgZGVsYXk6IDAuNSB9LFxuICAgICAgICAgIHsgdHlwZTogJ2hlYXZ5JywgbGFuZTogMiwgZGVsYXk6IDAuOSB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICBdLFxuICAgIG5leHRJZHM6IFs0XSxcbiAgfSxcbiAgMzoge1xuICAgIGlkOiAzLFxuICAgIG5hbWU6ICdcdTY1RTdcdTcwRkRcdTcwNkJcdTUzRjAnLFxuICAgIHNjZW5lVGFnOiAnXHU3QjJDXHU0RTA5XHU4MjgyXHU3MEI5IFx1MDBCNyBcdTdDQkVcdTgyRjFcdTVGM0FcdTY1NEMnLFxuICAgIGtpbmQ6ICdlbGl0ZScsXG4gICAgZGVzY3JpcHRpb246ICdcdTkxQ0RcdTc1MzJcdTdDQkVcdTgyRjFcdTczODdcdTk2MUZcdTk1NDdcdTVCODhcdTcwRkRcdTcwNkJcdTUzRjBcdUZGMDFcdTlBRDhcdTk4Q0VcdTk2NjlcdTYzMTFcdTYyMThcdUZGMENcdTgwRENcdTUyMjlcdTU0MEVcdTU3RkFcdTc4NDBcdTY1M0JcdTUxRkJcdTRFMEVcdTUxOUJcdTk5NzdcdTY1MzZcdTc2Q0FcdTUzRUZcdTg5QzJcdTMwMDInLFxuICAgIHdhdmVzOiBbXG4gICAgICB7XG4gICAgICAgIGVudHJpZXM6IFtcbiAgICAgICAgICB7IHR5cGU6ICdoZWF2eScsIGxhbmU6IDIsIGRlbGF5OiAwLjIsIGlzRWxpdGU6IHRydWUgfSxcbiAgICAgICAgICB7IHR5cGU6ICdhcmNoZXInLCBsYW5lOiAwLCBkZWxheTogMC42IH0sXG4gICAgICAgICAgeyB0eXBlOiAnYXJjaGVyJywgbGFuZTogNCwgZGVsYXk6IDAuOSB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgZW50cmllczogW1xuICAgICAgICAgIHsgdHlwZTogJ2hlYXZ5JywgbGFuZTogMSwgZGVsYXk6IDAuMiB9LFxuICAgICAgICAgIHsgdHlwZTogJ2hlYXZ5JywgbGFuZTogMywgZGVsYXk6IDAuNSwgaXNFbGl0ZTogdHJ1ZSB9LFxuICAgICAgICAgIHsgdHlwZTogJ3dvbGYnLCBsYW5lOiAyLCBkZWxheTogMS4wIH0sXG4gICAgICAgICAgeyB0eXBlOiAnYmFuZGl0JywgbGFuZTogMCwgZGVsYXk6IDEuNCB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICBdLFxuICAgIG5leHRJZHM6IFs0XSxcbiAgfSxcbiAgNDoge1xuICAgIGlkOiA0LFxuICAgIG5hbWU6ICdcdThENjRcdTVDQTlcdTg0MjVcdTU3MzAnLFxuICAgIHNjZW5lVGFnOiAnXHU2NzAwXHU3RUM4XHU1MUIzXHU2MjE4IFx1MDBCNyBcdTdBRTBcdTgyODJcdTk5OTZcdTk4ODYnLFxuICAgIGtpbmQ6ICdib3NzJyxcbiAgICBkZXNjcmlwdGlvbjogJ1x1OEQ2NFx1NUNBOVx1NUMwNlx1NTE5Qlx1NEVCMlx1ODFFQVx1NTc1MFx1OTU0N1x1NUJFOFx1OTVFOFx1RkYwMVx1ODRDNFx1NTI5Qlx1NjcxRlx1OTVGNFx1NzUyOFx1MzAxMFx1NTM0M1x1N0ZCRFx1N0E3Rlx1NEU5MVx1MzAxMVx1NzgzNFx1NzZGRVx1NjIxNlx1MzAxMFx1NzM4NFx1NTFCMFx1NUMwMVx1NzU0Q1x1MzAxMVx1NTFCQlx1N0VEM1x1NjI1M1x1NjVBRFx1RkYwMScsXG4gICAgaGVhbE9uRW50ZXI6IDAuMjUsXG4gICAgd2F2ZXM6IFtcbiAgICAgIHtcbiAgICAgICAgZW50cmllczogW1xuICAgICAgICAgIHsgdHlwZTogJ2JhbmRpdCcsIGxhbmU6IDEsIGRlbGF5OiAwLjIgfSxcbiAgICAgICAgICB7IHR5cGU6ICdhcmNoZXInLCBsYW5lOiAzLCBkZWxheTogMC41IH0sXG4gICAgICAgICAgeyB0eXBlOiAnd29sZicsIGxhbmU6IDAsIGRlbGF5OiAwLjkgfSxcbiAgICAgICAgICB7IHR5cGU6ICdoZWF2eScsIGxhbmU6IDIsIGRlbGF5OiAxLjMgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGVudHJpZXM6IFtcbiAgICAgICAgICB7IHR5cGU6ICdib3NzJywgbGFuZTogMiwgZGVsYXk6IDAuMiB9LFxuICAgICAgICAgIHsgdHlwZTogJ2FyY2hlcicsIGxhbmU6IDAsIGRlbGF5OiAxLjAgfSxcbiAgICAgICAgICB7IHR5cGU6ICdiYW5kaXQnLCBsYW5lOiA0LCBkZWxheTogMS40IH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgIF0sXG4gICAgbmV4dElkczogW10sXG4gIH0sXG59O1xuIiwgImltcG9ydCAqIGFzIFRIUkVFIGZyb20gJ3RocmVlJztcbmltcG9ydCB7XG4gIENIQVBURVJfTk9ERVMsXG4gIEVMRU1FTlRTLFxuICBFTkVNWV9BUkNIRVRZUEVTLFxuICBHRU1fQ09MT1JTLFxuICBUUk9PUF9BUkNIRVRZUEVTLFxuICBUUk9PUF9UWVBFUyxcbiAgVVBHUkFERV9QT09MLFxuICBjcmVhdGVEZWZhdWx0TW9kaWZpZXJzLFxuICBnZXRUcm9vcFVwZ3JhZGVDb3N0LFxufSBmcm9tICcuLi9kYXRhL2NvbnRlbnQnO1xuaW1wb3J0IHtcbiAgRW5lbXlTdGF0ZSxcbiAgR2VtQ29sb3IsXG4gIEhlcm9Ta2lsbFN0YXRlLFxuICBNYXRjaFJlc29sdXRpb24sXG4gIFJ1bk1vZGlmaWVycyxcbiAgU3RhZ2VOb2RlLFxuICBUcm9vcFNxdWFkU3RhdGUsXG4gIFRyb29wVHlwZSxcbiAgVXBncmFkZURlZixcbiAgV2F2ZUVudHJ5LFxufSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQgeyBBdWRpb1N5c3RlbSB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgQmF0dGxlZmllbGQzRCwgSEVST19QT1MsIExBTkVfWCwgZ2V0VHJvb3BBbmNob3JQb3MgfSBmcm9tICcuL2JhdHRsZWZpZWxkM2QnO1xuXG5leHBvcnQgaW50ZXJmYWNlIENvbWJhdENhbGxiYWNrcyB7XG4gIG9uSHVkVXBkYXRlOiAoKSA9PiB2b2lkO1xuICBvbk9mZmVyVXBncmFkZXM6IChjaG9pY2VzOiBVcGdyYWRlRGVmW10pID0+IHZvaWQ7XG4gIG9uT2ZmZXJSb3V0ZTogKG5leHROb2RlczogU3RhZ2VOb2RlW10pID0+IHZvaWQ7XG4gIG9uR2FtZU92ZXI6ICh2aWN0b3J5OiBib29sZWFuKSA9PiB2b2lkO1xuICBvbkJhbm5lcjogKHRleHQ6IHN0cmluZyB8IG51bGwpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBDb21iYXRTeXN0ZW0ge1xuICBwcml2YXRlIGJmOiBCYXR0bGVmaWVsZDNEO1xuICBwcml2YXRlIGF1ZGlvOiBBdWRpb1N5c3RlbTtcbiAgcHJpdmF0ZSBjYjogQ29tYmF0Q2FsbGJhY2tzO1xuXG4gIHB1YmxpYyBoZXJvSHAgPSAzMjA7XG4gIHB1YmxpYyBoZXJvTWF4SHAgPSAzMjA7XG4gIHB1YmxpYyBiYXNlQXRrID0gMjI7XG4gIHB1YmxpYyBnb2xkID0gMjU7XG4gIHB1YmxpYyB0b3RhbEdvbGRFYXJuZWQgPSAyNTtcblxuICBwdWJsaWMgdWx0RW5lcmd5ID0gMDtcbiAgcHVibGljIHVsdEFjdGl2ZVRpbWVyID0gMDtcblxuICBwdWJsaWMgc2NvcmUgPSAwO1xuICBwdWJsaWMgbWF4Q29tYm8gPSAxO1xuICBwdWJsaWMgY3VycmVudENvbWJvID0gMTtcblxuICBwdWJsaWMgbm9kZUlkID0gMDtcbiAgcHVibGljIG5vZGVzQ2xlYXJlZCA9IDA7XG4gIHB1YmxpYyB0b3RhbE5vZGVzID0gNTtcbiAgcHVibGljIHdhdmVJbmRleCA9IDA7XG5cbiAgcHVibGljIG1vZGlmaWVyczogUnVuTW9kaWZpZXJzID0gY3JlYXRlRGVmYXVsdE1vZGlmaWVycygpO1xuICBwdWJsaWMgYWN0aXZlVXBncmFkZXM6IFVwZ3JhZGVEZWZbXSA9IFtdO1xuICBwdWJsaWMgZW5lbWllczogRW5lbXlTdGF0ZVtdID0gW107XG4gIHB1YmxpYyBmb2N1c0VuZW15SWQ6IG51bWJlciB8IG51bGwgPSBudWxsO1xuXG4gIHB1YmxpYyBza2lsbHM6IFJlY29yZDxHZW1Db2xvciwgSGVyb1NraWxsU3RhdGU+O1xuICBwdWJsaWMgdHJvb3BzOiBSZWNvcmQ8VHJvb3BUeXBlLCBUcm9vcFNxdWFkU3RhdGU+O1xuXG4gIHByaXZhdGUgaGVyb0F1dG9UaW1lciA9IDAuODtcbiAgcHJpdmF0ZSBwZW5kaW5nU3Bhd25zOiB7IGVudHJ5OiBXYXZlRW50cnk7IHRpbWVyOiBudW1iZXIgfVtdID0gW107XG4gIHByaXZhdGUgbmV4dEVuZW15SWQgPSAxO1xuICBwcml2YXRlIHdhdmVDbGVhckRlbGF5ID0gMDtcbiAgcHJpdmF0ZSBub2RlVHJhbnNpdGlvbmluZyA9IGZhbHNlO1xuICBwcml2YXRlIGJhbm5lclRpbWVyID0gMDtcblxuICBjb25zdHJ1Y3RvcihiZjogQmF0dGxlZmllbGQzRCwgYXVkaW86IEF1ZGlvU3lzdGVtLCBjYjogQ29tYmF0Q2FsbGJhY2tzKSB7XG4gICAgdGhpcy5iZiA9IGJmO1xuICAgIHRoaXMuYXVkaW8gPSBhdWRpbztcbiAgICB0aGlzLmNiID0gY2I7XG4gICAgdGhpcy5za2lsbHMgPSB0aGlzLmNyZWF0ZUluaXRpYWxTa2lsbHMoKTtcbiAgICB0aGlzLnRyb29wcyA9IHRoaXMuY3JlYXRlSW5pdGlhbFRyb29wcygpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVJbml0aWFsU2tpbGxzKCk6IFJlY29yZDxHZW1Db2xvciwgSGVyb1NraWxsU3RhdGU+IHtcbiAgICBjb25zdCBvdXQgPSB7fSBhcyBSZWNvcmQ8R2VtQ29sb3IsIEhlcm9Ta2lsbFN0YXRlPjtcbiAgICBmb3IgKGNvbnN0IGMgb2YgR0VNX0NPTE9SUykge1xuICAgICAgb3V0W2NdID0ge1xuICAgICAgICBpZDogYyxcbiAgICAgICAgbmFtZTogRUxFTUVOVFNbY10uc2tpbGxOYW1lLFxuICAgICAgICBlbmVyZ3k6IDAsXG4gICAgICAgIG1heEVuZXJneTogMTAwLFxuICAgICAgICByZWFkeTogZmFsc2UsXG4gICAgICAgIGNhc3RzOiAwLFxuICAgICAgICBmbGFzaFRpbWVyOiAwLFxuICAgICAgfTtcbiAgICB9XG4gICAgcmV0dXJuIG91dDtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlSW5pdGlhbFRyb29wcygpOiBSZWNvcmQ8VHJvb3BUeXBlLCBUcm9vcFNxdWFkU3RhdGU+IHtcbiAgICBjb25zdCBvdXQgPSB7fSBhcyBSZWNvcmQ8VHJvb3BUeXBlLCBUcm9vcFNxdWFkU3RhdGU+O1xuICAgIGZvciAoY29uc3QgdCBvZiBUUk9PUF9UWVBFUykge1xuICAgICAgY29uc3QgYXJjaCA9IFRST09QX0FSQ0hFVFlQRVNbdF07XG4gICAgICBvdXRbdF0gPSB7XG4gICAgICAgIHR5cGU6IHQsXG4gICAgICAgIG5hbWU6IGFyY2gubmFtZSxcbiAgICAgICAgcm9sZUxhYmVsOiBhcmNoLnJvbGVMYWJlbCxcbiAgICAgICAgbGV2ZWw6IDEsXG4gICAgICAgIG1heExldmVsOiBhcmNoLm1heExldmVsLFxuICAgICAgICBocDogYXJjaC5iYXNlSHAsXG4gICAgICAgIG1heEhwOiBhcmNoLmJhc2VIcCxcbiAgICAgICAgYXRrOiBhcmNoLmJhc2VBdGssXG4gICAgICAgIGF0dGFja0Nvb2xkb3duOiAwLjQgKyBNYXRoLnJhbmRvbSgpICogMC40LFxuICAgICAgICBtYXhBdHRhY2tDb29sZG93bjogYXJjaC5iYXNlQ29vbGRvd24sXG4gICAgICAgIHNxdWFkU2l6ZTogMSxcbiAgICAgICAgcmVzcGF3blRpbWVyOiAwLFxuICAgICAgICBhdHRhY2tBbmltOiAwLFxuICAgICAgICBoaXRGbGFzaDogMCxcbiAgICAgIH07XG4gICAgfVxuICAgIHJldHVybiBvdXQ7XG4gIH1cblxuICBwdWJsaWMgZ2V0VHJvb3BMaXN0KCk6IFRyb29wU3F1YWRTdGF0ZVtdIHtcbiAgICByZXR1cm4gVFJPT1BfVFlQRVMubWFwKCh0KSA9PiB0aGlzLnRyb29wc1t0XSk7XG4gIH1cblxuICBwcml2YXRlIHNob3dCYW5uZXIodGV4dDogc3RyaW5nIHwgbnVsbCwgZHVyYXRpb24gPSAyLjApOiB2b2lkIHtcbiAgICB0aGlzLmNiLm9uQmFubmVyKHRleHQpO1xuICAgIHRoaXMuYmFubmVyVGltZXIgPSB0ZXh0ID8gZHVyYXRpb24gOiAwO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0TmV3UnVuKCk6IHZvaWQge1xuICAgIHRoaXMuaGVyb01heEhwID0gMzIwO1xuICAgIHRoaXMuaGVyb0hwID0gMzIwO1xuICAgIHRoaXMuYmFzZUF0ayA9IDIyO1xuICAgIHRoaXMuZ29sZCA9IDI1O1xuICAgIHRoaXMudG90YWxHb2xkRWFybmVkID0gMjU7XG4gICAgdGhpcy51bHRFbmVyZ3kgPSAwO1xuICAgIHRoaXMudWx0QWN0aXZlVGltZXIgPSAwO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMubWF4Q29tYm8gPSAxO1xuICAgIHRoaXMuY3VycmVudENvbWJvID0gMTtcbiAgICB0aGlzLm5vZGVJZCA9IDA7XG4gICAgdGhpcy5ub2Rlc0NsZWFyZWQgPSAwO1xuICAgIHRoaXMubW9kaWZpZXJzID0gY3JlYXRlRGVmYXVsdE1vZGlmaWVycygpO1xuICAgIHRoaXMuYWN0aXZlVXBncmFkZXMgPSBbXTtcbiAgICB0aGlzLmVuZW1pZXMgPSBbXTtcbiAgICB0aGlzLnBlbmRpbmdTcGF3bnMgPSBbXTtcbiAgICB0aGlzLmZvY3VzRW5lbXlJZCA9IG51bGw7XG4gICAgdGhpcy5ub2RlVHJhbnNpdGlvbmluZyA9IGZhbHNlO1xuICAgIHRoaXMuaGVyb0F1dG9UaW1lciA9IDAuODtcbiAgICB0aGlzLnNraWxscyA9IHRoaXMuY3JlYXRlSW5pdGlhbFNraWxscygpO1xuICAgIHRoaXMudHJvb3BzID0gdGhpcy5jcmVhdGVJbml0aWFsVHJvb3BzKCk7XG4gICAgdGhpcy5lbnRlck5vZGUoMCk7XG4gIH1cblxuICBwdWJsaWMgZ2V0Q3VycmVudE5vZGUoKTogU3RhZ2VOb2RlIHtcbiAgICByZXR1cm4gQ0hBUFRFUl9OT0RFU1t0aGlzLm5vZGVJZF0gPz8gQ0hBUFRFUl9OT0RFU1swXTtcbiAgfVxuXG4gIHB1YmxpYyBlbnRlck5vZGUobm9kZUlkOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLm5vZGVJZCA9IG5vZGVJZDtcbiAgICB0aGlzLndhdmVJbmRleCA9IDA7XG4gICAgdGhpcy5lbmVtaWVzID0gW107XG4gICAgdGhpcy5wZW5kaW5nU3Bhd25zID0gW107XG4gICAgdGhpcy5mb2N1c0VuZW15SWQgPSBudWxsO1xuICAgIHRoaXMubm9kZVRyYW5zaXRpb25pbmcgPSBmYWxzZTtcbiAgICBjb25zdCBub2RlID0gdGhpcy5nZXRDdXJyZW50Tm9kZSgpO1xuICAgIGlmIChub2RlLmhlYWxPbkVudGVyKSB7XG4gICAgICBjb25zdCBoZWFsQW10ID0gTWF0aC5yb3VuZCh0aGlzLmhlcm9NYXhIcCAqIG5vZGUuaGVhbE9uRW50ZXIpO1xuICAgICAgdGhpcy5oZWFsSGVybyhoZWFsQW10KTtcbiAgICAgIHRoaXMuaGVhbEFsbFRyb29wcygwLjYpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBSYWxseS9yZXN0b3JlIDM1JSB0cm9vcCBIUCBiZXR3ZWVuIHN0YWdlc1xuICAgICAgdGhpcy5oZWFsQWxsVHJvb3BzKDAuMzUpO1xuICAgIH1cbiAgICB0aGlzLnNob3dCYW5uZXIoXG4gICAgICBub2RlLmtpbmQgPT09ICdib3NzJyA/ICdcdTk5OTZcdTk4ODZcdTk2NERcdTRFMzRcdUZGMUFcdThENjRcdTVDQTlcdTVDMDZcdTUxOUJcdUZGMDFcdTVGRUJcdTUxNDVcdTgwRkRcdTYyODBcdTgwRkRcdTc4MzRcdTc2RkVcdUZGMDEnIDogYCR7bm9kZS5uYW1lfSBcdTAwQjcgJHtub2RlLnNjZW5lVGFnfWAsXG4gICAgICAxLjlcbiAgICApO1xuICAgIHRoaXMuc3RhcnRXYXZlKDApO1xuICAgIHRoaXMuY2Iub25IdWRVcGRhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3RhcnRXYXZlKGluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBub2RlID0gdGhpcy5nZXRDdXJyZW50Tm9kZSgpO1xuICAgIHRoaXMud2F2ZUluZGV4ID0gaW5kZXg7XG4gICAgY29uc3Qgd2F2ZSA9IG5vZGUud2F2ZXNbaW5kZXhdO1xuICAgIGlmICghd2F2ZSkgcmV0dXJuO1xuICAgIHRoaXMucGVuZGluZ1NwYXducyA9IHdhdmUuZW50cmllcy5tYXAoKGVudHJ5KSA9PiAoeyBlbnRyeSwgdGltZXI6IGVudHJ5LmRlbGF5IH0pKTtcbiAgICB0aGlzLmNiLm9uSHVkVXBkYXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduRW5lbXkoZW50cnk6IFdhdmVFbnRyeSk6IHZvaWQge1xuICAgIGNvbnN0IGFyY2ggPSBFTkVNWV9BUkNIRVRZUEVTW2VudHJ5LnR5cGVdO1xuICAgIGNvbnN0IHNjYWxlTXVsdCA9IDEgKyB0aGlzLm5vZGVzQ2xlYXJlZCAqIDAuMTYgKyAoZW50cnkuaXNFbGl0ZSA/IDAuNTUgOiAwKTtcbiAgICBjb25zdCBtYXhIcCA9IE1hdGgucm91bmQoYXJjaC5tYXhIcCAqIHNjYWxlTXVsdCk7XG4gICAgY29uc3QgbWF4U2hpZWxkID0gTWF0aC5yb3VuZChhcmNoLnNoaWVsZCAqIChlbnRyeS5pc0VsaXRlID8gMS40IDogMSkpO1xuICAgIGNvbnN0IHpTdGFydCA9IC0zLjggLSAoZW50cnkubGFuZSAlIDIpICogMC43NSAtIE1hdGgucmFuZG9tKCkgKiAwLjI7XG4gICAgY29uc3QgeCA9IExBTkVfWFtNYXRoLm1heCgwLCBNYXRoLm1pbihMQU5FX1gubGVuZ3RoIC0gMSwgZW50cnkubGFuZSkpXTtcbiAgICBjb25zdCBnb2xkUmV3YXJkID0gTWF0aC5yb3VuZChhcmNoLmdvbGRSZXdhcmQgKiAoZW50cnkuaXNFbGl0ZSA/IDIuMCA6IDEuMCkpO1xuICAgIGNvbnN0IGU6IEVuZW15U3RhdGUgPSB7XG4gICAgICBpZDogdGhpcy5uZXh0RW5lbXlJZCsrLFxuICAgICAgdHlwZTogZW50cnkudHlwZSxcbiAgICAgIG5hbWU6IGVudHJ5LmlzRWxpdGUgPyBgXHU3Q0JFXHU4MkYxJHthcmNoLm5hbWV9YCA6IGFyY2gubmFtZSxcbiAgICAgIGxhbmU6IGVudHJ5LmxhbmUsXG4gICAgICByb3c6IDAsXG4gICAgICB4LFxuICAgICAgejogelN0YXJ0LFxuICAgICAgdGFyZ2V0WjogelN0YXJ0LFxuICAgICAgaHA6IG1heEhwLFxuICAgICAgbWF4SHAsXG4gICAgICBzaGllbGQ6IG1heFNoaWVsZCxcbiAgICAgIG1heFNoaWVsZCxcbiAgICAgIGF0azogTWF0aC5yb3VuZChhcmNoLmF0ayAqICgxICsgdGhpcy5ub2Rlc0NsZWFyZWQgKiAwLjEpICogKGVudHJ5LmlzRWxpdGUgPyAxLjI1IDogMSkpLFxuICAgICAgZ29sZFJld2FyZCxcbiAgICAgIG1vdmVDb29sZG93bjogYXJjaC5tb3ZlQ29vbGRvd24gKiAwLjcyLFxuICAgICAgbWF4TW92ZUNvb2xkb3duOiBhcmNoLm1vdmVDb29sZG93bixcbiAgICAgIGF0dGFja1RlbGVncmFwaDogYXJjaC5tYXhUZWxlZ3JhcGgsXG4gICAgICBtYXhUZWxlZ3JhcGg6IGFyY2gubWF4VGVsZWdyYXBoLFxuICAgICAgYnVyblN0YWNrczogMCxcbiAgICAgIGJ1cm5UaW1lcjogMCxcbiAgICAgIGZyb3N0U3RhY2tzOiAwLFxuICAgICAgZnJlZXplVGltZXI6IDAsXG4gICAgICBzaG9ja1RpbWVyOiAwLFxuICAgICAgYXJtb3JCcmVha1RpbWVyOiAwLFxuICAgICAgaGl0Rmxhc2g6IDAsXG4gICAgICBpc0VsaXRlOiBCb29sZWFuKGVudHJ5LmlzRWxpdGUpLFxuICAgICAgaXNCb3NzOiBlbnRyeS50eXBlID09PSAnYm9zcycsXG4gICAgICBib3NzUGhhc2U6IDEsXG4gICAgICBib3NzQ2hhcmdpbmc6IDAsXG4gICAgICBib3NzTWF4Q2hhcmdlOiA4LjUsXG4gICAgICBicmVhY2hBbmltOiAwLFxuICAgIH07XG4gICAgdGhpcy5lbmVtaWVzLnB1c2goZSk7XG4gICAgaWYgKHRoaXMuZm9jdXNFbmVteUlkID09PSBudWxsKSB7XG4gICAgICB0aGlzLnBpY2tEZWZhdWx0VGFyZ2V0KCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNldEZvY3VzVGFyZ2V0KGVuZW15SWQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLmVuZW1pZXMuc29tZSgoZSkgPT4gZS5pZCA9PT0gZW5lbXlJZCAmJiBlLmhwID4gMCkpIHtcbiAgICAgIHRoaXMuZm9jdXNFbmVteUlkID0gZW5lbXlJZDtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmNiLm9uSHVkVXBkYXRlKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwaWNrRGVmYXVsdFRhcmdldCgpOiBFbmVteVN0YXRlIHwgbnVsbCB7XG4gICAgY29uc3QgYWxpdmUgPSB0aGlzLmVuZW1pZXMuZmlsdGVyKChlKSA9PiBlLmhwID4gMCk7XG4gICAgaWYgKGFsaXZlLmxlbmd0aCA9PT0gMCkge1xuICAgICAgdGhpcy5mb2N1c0VuZW15SWQgPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICAgIGlmICh0aGlzLmZvY3VzRW5lbXlJZCAhPT0gbnVsbCkge1xuICAgICAgY29uc3QgZm9jdXNlZCA9IGFsaXZlLmZpbmQoKGUpID0+IGUuaWQgPT09IHRoaXMuZm9jdXNFbmVteUlkKTtcbiAgICAgIGlmIChmb2N1c2VkKSByZXR1cm4gZm9jdXNlZDtcbiAgICB9XG4gICAgYWxpdmUuc29ydCgoYSwgYikgPT4ge1xuICAgICAgaWYgKGEuYm9zc0NoYXJnaW5nID4gMCAmJiBiLmJvc3NDaGFyZ2luZyA8PSAwKSByZXR1cm4gLTE7XG4gICAgICBpZiAoYi5ib3NzQ2hhcmdpbmcgPiAwICYmIGEuYm9zc0NoYXJnaW5nIDw9IDApIHJldHVybiAxO1xuICAgICAgcmV0dXJuIGIueiAtIGEuejtcbiAgICB9KTtcbiAgICB0aGlzLmZvY3VzRW5lbXlJZCA9IGFsaXZlWzBdLmlkO1xuICAgIHJldHVybiBhbGl2ZVswXTtcbiAgfVxuXG4gIHB1YmxpYyBoZWFsSGVybyhhbW91bnQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHByZXYgPSB0aGlzLmhlcm9IcDtcbiAgICB0aGlzLmhlcm9IcCA9IE1hdGgubWluKHRoaXMuaGVyb01heEhwLCB0aGlzLmhlcm9IcCArIGFtb3VudCk7XG4gICAgY29uc3QgYWN0dWFsID0gTWF0aC5yb3VuZCh0aGlzLmhlcm9IcCAtIHByZXYpO1xuICAgIGlmIChhY3R1YWwgPiAwKSB7XG4gICAgICB0aGlzLmJmLnNwYXduRmxvYXRpbmdUZXh0KEhFUk9fUE9TLCBgKyR7YWN0dWFsfSBcdTc1MUZcdTU0N0RgLCAnIzVlZmY5MicsIDEuMTIpO1xuICAgIH1cbiAgICB0aGlzLmNiLm9uSHVkVXBkYXRlKCk7XG4gIH1cblxuICBwdWJsaWMgaGVhbEFsbFRyb29wcyhwY3Q6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAoY29uc3QgdCBvZiBUUk9PUF9UWVBFUykge1xuICAgICAgY29uc3QgdHIgPSB0aGlzLnRyb29wc1t0XTtcbiAgICAgIGNvbnN0IHdhc0Rvd24gPSB0ci5ocCA8PSAwO1xuICAgICAgY29uc3QgaGVhbCA9IE1hdGgucm91bmQodHIubWF4SHAgKiBwY3QpO1xuICAgICAgdHIuaHAgPSBNYXRoLm1pbih0ci5tYXhIcCwgdHIuaHAgKyBoZWFsKTtcbiAgICAgIGlmICh3YXNEb3duICYmIHRyLmhwID4gMCkge1xuICAgICAgICB0ci5yZXNwYXduVGltZXIgPSAwO1xuICAgICAgICB0aGlzLmJmLnNwYXduRmxvYXRpbmdUZXh0KGdldFRyb29wQW5jaG9yUG9zKHQpLCBgJHt0ci5uYW1lfVx1OTFDRFx1NjMyRiFgLCAnIzhlZmZiMicsIDEuMCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGNhbkNhc3RVbHRpbWF0ZSgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy51bHRFbmVyZ3kgPj0gMTAwICYmIHRoaXMuaGVyb0hwID4gMDtcbiAgfVxuXG4gIHB1YmxpYyBjYXN0VWx0aW1hdGUoKTogYm9vbGVhbiB7XG4gICAgaWYgKCF0aGlzLmNhbkNhc3RVbHRpbWF0ZSgpKSByZXR1cm4gZmFsc2U7XG4gICAgdGhpcy51bHRFbmVyZ3kgPSBNYXRoLnJvdW5kKDEwMCAqIHRoaXMubW9kaWZpZXJzLnVsdFJlZnVuZFBjdCk7XG4gICAgdGhpcy5za2lsbHMuc3Bpcml0LmVuZXJneSA9IHRoaXMudWx0RW5lcmd5O1xuICAgIHRoaXMuc2tpbGxzLnNwaXJpdC5yZWFkeSA9IHRoaXMudWx0RW5lcmd5ID49IDEwMDtcbiAgICB0aGlzLnNraWxscy5zcGlyaXQuY2FzdHMrKztcbiAgICB0aGlzLnNraWxscy5zcGlyaXQuZmxhc2hUaW1lciA9IDAuNztcblxuICAgIHRoaXMudWx0QWN0aXZlVGltZXIgPSA3LjUgKyB0aGlzLm1vZGlmaWVycy51bHREdXJhdGlvbkJvbnVzO1xuICAgIHRoaXMuYXVkaW8ucGxheVVsdGltYXRlKCk7XG4gICAgdGhpcy5iZi50cmlnZ2VyU2hha2UoMC4yLCAwLjI4KTtcbiAgICB0aGlzLmJmLnRyaWdnZXJTa2lsbFZGWCgnc3Bpcml0JywgSEVST19QT1MpO1xuXG4gICAgY29uc3QgaGVhbEFtdCA9IE1hdGgucm91bmQodGhpcy5oZXJvTWF4SHAgKiAwLjMgKiB0aGlzLm1vZGlmaWVycy51bHRIZWFsTXVsdCk7XG4gICAgdGhpcy5oZWFsSGVybyhoZWFsQW10KTtcbiAgICB0aGlzLmhlYWxBbGxUcm9vcHMoMC41KTtcbiAgICB0aGlzLmJmLnNwYXduRmxvYXRpbmdUZXh0KEhFUk9fUE9TLCAnXHU1OTY1XHU0RTQ5XHUwMEI3XHU1Qjg4XHU1QzcxXHU0RTRCXHU1RkQ3IScsICcjZjBhNmZmJywgMS4zNSk7XG5cbiAgICBjb25zdCB0YXJnZXRzID0gdGhpcy5lbmVtaWVzLmZpbHRlcigoZSkgPT4gZS5ocCA+IDApO1xuICAgIGZvciAoY29uc3QgdCBvZiB0YXJnZXRzKSB7XG4gICAgICBjb25zdCBkbWcgPSBNYXRoLnJvdW5kKHRoaXMuYmFzZUF0ayAqIDEuOTUgKiB0aGlzLm1vZGlmaWVycy5hdGtNdWx0KTtcbiAgICAgIGNvbnN0IHBvcyA9IG5ldyBUSFJFRS5WZWN0b3IzKHQueCwgMCwgdC56KTtcbiAgICAgIHRoaXMuYmYudHJpZ2dlckhlcm9TaG9vdChwb3MsICdzcGlyaXQnLCB0cnVlLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuZGFtYWdlRW5lbXkodCwgZG1nLCAnc3Bpcml0JywgZmFsc2UpO1xuICAgICAgfSk7XG4gICAgfVxuICAgIHRoaXMuY2Iub25IdWRVcGRhdGUoKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIC8qKlxuICAgKiBNYXRjaC0zIE9OTFkgYWZmZWN0cyBIZXJvIFNraWxsczogY2hhcmdlcyB0aGUgY29ycmVzcG9uZGluZyBlbGVtZW50YWwgSGVybyBTa2lsbHNcbiAgICogYW5kIGltbWVkaWF0ZWx5IHRyaWdnZXJzIGFueSBza2lsbCB0aGF0IHJlYWNoZXMgMTAwJSBlbmVyZ3kgKHdoZW4gdGFyZ2V0cyBleGlzdCkuXG4gICAqL1xuICBwdWJsaWMgcmVzb2x2ZU1hdGNoKHJlczogTWF0Y2hSZXNvbHV0aW9uKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuaGVyb0hwIDw9IDAgfHwgdGhpcy5ub2RlVHJhbnNpdGlvbmluZykgcmV0dXJuO1xuXG4gICAgdGhpcy5jdXJyZW50Q29tYm8gPSByZXMuY29tYm87XG4gICAgaWYgKHJlcy5jb21ibyA+IHRoaXMubWF4Q29tYm8pIHRoaXMubWF4Q29tYm8gPSByZXMuY29tYm87XG5cbiAgICBjb25zdCBjb21ib011bHQgPSAxICsgKHJlcy5jb21ibyAtIDEpICogKDAuMjggKyB0aGlzLm1vZGlmaWVycy5jb21ib011bHRCb251cyk7XG4gICAgY29uc3Qgc3BlY2lhbEJvbnVzID1cbiAgICAgIHJlcy5zcGVjaWFsVHJpZ2dlcnMubGVuZ3RoID4gMFxuICAgICAgICA/IDEgKyAoMC4zICsgdGhpcy5tb2RpZmllcnMuc3BlY2lhbFNwYXduQm9udXMpICogcmVzLnNwZWNpYWxUcmlnZ2Vycy5sZW5ndGhcbiAgICAgICAgOiAxLjA7XG5cbiAgICB0aGlzLnNjb3JlICs9IE1hdGgucm91bmQocmVzLnRvdGFsQ2xlYXJlZCAqIDE1ICogY29tYm9NdWx0ICogc3BlY2lhbEJvbnVzKTtcblxuICAgIC8vIENoYXJnZSBIZXJvIFNraWxscyBwZXIgbWF0Y2hlZCBnZW0gY29sb3IgKE5PIGJhc2ljIGFycm93IGF0dGFja3MgZmlyZWQgYnkgbWF0Y2gtMylcbiAgICBmb3IgKGNvbnN0IGNvbG9yIG9mIEdFTV9DT0xPUlMpIHtcbiAgICAgIGNvbnN0IGNvdW50ID0gcmVzLmNvbG9yQ291bnRzW2NvbG9yXTtcbiAgICAgIGlmIChjb3VudCA8PSAwKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IHNraWxsID0gdGhpcy5za2lsbHNbY29sb3JdO1xuICAgICAgaWYgKGNvbG9yID09PSAnc3Bpcml0Jykge1xuICAgICAgICBjb25zdCBnYWluID0gY291bnQgKiAxMyAqIHRoaXMubW9kaWZpZXJzLnNwaXJpdENoYXJnZU11bHQgKiBjb21ib011bHQgKiBzcGVjaWFsQm9udXM7XG4gICAgICAgIHRoaXMudWx0RW5lcmd5ID0gTWF0aC5taW4oMTAwLCB0aGlzLnVsdEVuZXJneSArIGdhaW4pO1xuICAgICAgICBza2lsbC5lbmVyZ3kgPSB0aGlzLnVsdEVuZXJneTtcbiAgICAgICAgc2tpbGwucmVhZHkgPSB0aGlzLnVsdEVuZXJneSA+PSAxMDA7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCBnYWluID0gY291bnQgKiAxMi41ICogdGhpcy5tb2RpZmllcnMuc2tpbGxDaGFyZ2VNdWx0ICogY29tYm9NdWx0ICogc3BlY2lhbEJvbnVzO1xuICAgICAgICBza2lsbC5lbmVyZ3kgPSBNYXRoLm1pbigxODAsIHNraWxsLmVuZXJneSArIGdhaW4pO1xuICAgICAgICBza2lsbC5yZWFkeSA9IHNraWxsLmVuZXJneSA+PSAxMDA7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU21hbGwgZ2xvYmFsIHRyaWNrbGUgdG93YXJkIFVsdGltYXRlIGZyb20gYW55IG1hdGNoXG4gICAgY29uc3QgZ2xvYmFsVWx0VHJpY2tsZSA9IHJlcy50b3RhbENsZWFyZWQgKiAyLjIgKiB0aGlzLm1vZGlmaWVycy5zcGlyaXRDaGFyZ2VNdWx0O1xuICAgIHRoaXMudWx0RW5lcmd5ID0gTWF0aC5taW4oMTAwLCB0aGlzLnVsdEVuZXJneSArIGdsb2JhbFVsdFRyaWNrbGUpO1xuICAgIHRoaXMuc2tpbGxzLnNwaXJpdC5lbmVyZ3kgPSB0aGlzLnVsdEVuZXJneTtcbiAgICB0aGlzLnNraWxscy5zcGlyaXQucmVhZHkgPSB0aGlzLnVsdEVuZXJneSA+PSAxMDA7XG5cbiAgICAvLyBUcmlnZ2VyIGFueSBlbGVtZW50YWwgc2tpbGwgdGhhdCBoaXQgPj0gMTAwJSBpZiBlbmVtaWVzIGFyZSBhbGl2ZVxuICAgIGNvbnN0IGhhc0VuZW1pZXMgPSB0aGlzLmVuZW1pZXMuc29tZSgoZSkgPT4gZS5ocCA+IDApO1xuICAgIGlmIChoYXNFbmVtaWVzKSB7XG4gICAgICB0aGlzLnRyeVRyaWdnZXJSZWFkeUVsZW1lbnRhbFNraWxscygpO1xuICAgIH1cblxuICAgIHRoaXMuY2Iub25IdWRVcGRhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgdHJ5VHJpZ2dlclJlYWR5RWxlbWVudGFsU2tpbGxzKCk6IHZvaWQge1xuICAgIGNvbnN0IGVsZW1Ta2lsbHM6IEdlbUNvbG9yW10gPSBbJ2ZpcmUnLCAncGllcmNlJywgJ2Zyb3N0JywgJ2xpZ2h0bmluZyddO1xuICAgIGZvciAoY29uc3QgYyBvZiBlbGVtU2tpbGxzKSB7XG4gICAgICBpZiAodGhpcy5za2lsbHNbY10uZW5lcmd5ID49IDEwMCAmJiB0aGlzLmVuZW1pZXMuc29tZSgoZSkgPT4gZS5ocCA+IDApKSB7XG4gICAgICAgIHRoaXMuY2FzdEhlcm9Ta2lsbChjKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgY2FzdEhlcm9Ta2lsbChjb2xvcjogR2VtQ29sb3IpOiBib29sZWFuIHtcbiAgICBpZiAoY29sb3IgPT09ICdzcGlyaXQnKSByZXR1cm4gdGhpcy5jYXN0VWx0aW1hdGUoKTtcbiAgICBjb25zdCBza2lsbCA9IHRoaXMuc2tpbGxzW2NvbG9yXTtcbiAgICBpZiAoc2tpbGwuZW5lcmd5IDwgMTAwIHx8IHRoaXMuaGVyb0hwIDw9IDApIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCB0YXJnZXQgPSB0aGlzLnBpY2tEZWZhdWx0VGFyZ2V0KCk7XG4gICAgaWYgKCF0YXJnZXQpIHJldHVybiBmYWxzZTtcblxuICAgIHNraWxsLmVuZXJneSA9IE1hdGgubWF4KDAsIHNraWxsLmVuZXJneSAtIDEwMCk7XG4gICAgc2tpbGwucmVhZHkgPSBza2lsbC5lbmVyZ3kgPj0gMTAwO1xuICAgIHNraWxsLmNhc3RzKys7XG4gICAgc2tpbGwuZmxhc2hUaW1lciA9IDAuNjU7XG5cbiAgICBjb25zdCB1bHRCb251cyA9IHRoaXMudWx0QWN0aXZlVGltZXIgPiAwID8gMS40NSA6IDEuMDtcbiAgICBjb25zdCB0UG9zID0gbmV3IFRIUkVFLlZlY3RvcjModGFyZ2V0LngsIDAsIHRhcmdldC56KTtcblxuICAgIGlmIChjb2xvciA9PT0gJ2ZpcmUnKSB7XG4gICAgICAvLyBcdTcwQzhcdTcxMzBcdTYyODBcdTMwMTBcdTcwOEVcdTk2NjhcdTdCQURcdTk2RThcdTMwMTE6IEhpZ2ggQW9FIGZpcmUgZXhwbG9zaW9uICsgMyBCdXJuIHN0YWNrc1xuICAgICAgY29uc3QgZG1nID0gTWF0aC5yb3VuZCh0aGlzLmJhc2VBdGsgKiAzLjEgKiB0aGlzLm1vZGlmaWVycy5hdGtNdWx0ICogdGhpcy5tb2RpZmllcnMuZmlyZURtZ011bHQgKiB1bHRCb251cyk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCb3dTaG9vdCgpO1xuICAgICAgdGhpcy5iZi5zcGF3bkZsb2F0aW5nVGV4dChIRVJPX1BPUywgJ1x1NjI4MFx1ODBGRFx1MDBCN1x1NzA4RVx1OTY2OFx1N0JBRFx1OTZFOCEnLCAnI2ZmOTY0MCcsIDEuMjUpO1xuICAgICAgdGhpcy5iZi50cmlnZ2VySGVyb1Nob290KHRQb3MsICdmaXJlJywgdHJ1ZSwgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlFbGVtZW50SGl0KCdmaXJlJyk7XG4gICAgICAgIHRoaXMuYmYudHJpZ2dlclNraWxsVkZYKCdmaXJlJywgdFBvcyk7XG4gICAgICAgIHRoaXMuYmYudHJpZ2dlclNoYWtlKDAuMTgsIDAuMjIpO1xuICAgICAgICBjb25zdCBzcGxhc2hUYXJnZXRzID0gdGhpcy5lbmVtaWVzLmZpbHRlcigoZSkgPT4gZS5ocCA+IDAgJiYgTWF0aC5hYnMoZS5sYW5lIC0gdGFyZ2V0LmxhbmUpIDw9IDEgJiYgTWF0aC5hYnMoZS56IC0gdGFyZ2V0LnopIDw9IDIuMik7XG4gICAgICAgIGNvbnN0IGhpdExpc3QgPSBzcGxhc2hUYXJnZXRzLmxlbmd0aCA+IDAgPyBzcGxhc2hUYXJnZXRzIDogW3RhcmdldF07XG4gICAgICAgIGZvciAoY29uc3QgZSBvZiBoaXRMaXN0KSB7XG4gICAgICAgICAgY29uc3QgZmFjdG9yID0gZS5pZCA9PT0gdGFyZ2V0LmlkID8gMS4wIDogMC43MjtcbiAgICAgICAgICB0aGlzLmRhbWFnZUVuZW15KGUsIE1hdGgucm91bmQoZG1nICogZmFjdG9yKSwgJ2ZpcmUnLCBmYWxzZSk7XG4gICAgICAgICAgaWYgKGUuaHAgPiAwKSB7XG4gICAgICAgICAgICBlLmJ1cm5TdGFja3MgKz0gMztcbiAgICAgICAgICAgIGUuYnVyblRpbWVyID0gMC45O1xuICAgICAgICAgICAgaWYgKHRoaXMubW9kaWZpZXJzLmJ1cm5FeHBsb3Npb25Pbk1heCAmJiBlLmJ1cm5TdGFja3MgPj0gNCkge1xuICAgICAgICAgICAgICBlLmJ1cm5TdGFja3MgPSAwO1xuICAgICAgICAgICAgICBjb25zdCBib29tRG1nID0gTWF0aC5yb3VuZCh0aGlzLmJhc2VBdGsgKiAyLjggKiB0aGlzLm1vZGlmaWVycy5maXJlRG1nTXVsdCk7XG4gICAgICAgICAgICAgIHRoaXMuYmYuc3Bhd25GbG9hdGluZ1RleHQobmV3IFRIUkVFLlZlY3RvcjMoZS54LCAwLCBlLnopLCAnXHU3MDZCXHU2ODM4XHU3MjA2XHU4OEMyIScsICcjZmY3NzM4JywgMS4yNSk7XG4gICAgICAgICAgICAgIGZvciAoY29uc3Qgb3RoZXIgb2YgdGhpcy5lbmVtaWVzKSB7XG4gICAgICAgICAgICAgICAgaWYgKG90aGVyLmhwID4gMCAmJiBNYXRoLmFicyhvdGhlci5sYW5lIC0gZS5sYW5lKSA8PSAxKSB7XG4gICAgICAgICAgICAgICAgICB0aGlzLmRhbWFnZUVuZW15KG90aGVyLCBib29tRG1nLCAnZmlyZScsIHRydWUpO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgfSBlbHNlIGlmIChjb2xvciA9PT0gJ3BpZXJjZScpIHtcbiAgICAgIC8vIFx1N0E3Rlx1Njc5N1x1NjI4MFx1MzAxMFx1NTM0M1x1N0ZCRFx1N0E3Rlx1NEU5MVx1MzAxMTogUGllcmNlcyB0YXJnZXQgbGFuZSArIGFkamFjZW50IGxhbmVzLCBicmVha3MgYXJtb3IgJiBzaGllbGRzXG4gICAgICBpZiAodGhpcy5tb2RpZmllcnMuZ3JlZW5IZWFsT25Ta2lsbCA+IDApIHtcbiAgICAgICAgdGhpcy5oZWFsSGVybyh0aGlzLm1vZGlmaWVycy5ncmVlbkhlYWxPblNraWxsKTtcbiAgICAgICAgdGhpcy5oZWFsQWxsVHJvb3BzKDAuMTgpO1xuICAgICAgfVxuICAgICAgY29uc3QgZG1nID0gTWF0aC5yb3VuZCh0aGlzLmJhc2VBdGsgKiAyLjg1ICogdGhpcy5tb2RpZmllcnMuYXRrTXVsdCAqIHRoaXMubW9kaWZpZXJzLnBpZXJjZURtZ011bHQgKiB1bHRCb251cyk7XG4gICAgICBjb25zdCBsYW5lU2V0ID0gbmV3IFNldChbdGFyZ2V0LmxhbmUsIE1hdGgubWF4KDAsIHRhcmdldC5sYW5lIC0gMSksIE1hdGgubWluKDQsIHRhcmdldC5sYW5lICsgMSldKTtcbiAgICAgIGNvbnN0IGZhclBvcyA9IG5ldyBUSFJFRS5WZWN0b3IzKExBTkVfWFt0YXJnZXQubGFuZV0sIDAsIC03LjIpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5Qm93U2hvb3QoKTtcbiAgICAgIHRoaXMuYmYuc3Bhd25GbG9hdGluZ1RleHQoSEVST19QT1MsICdcdTYyODBcdTgwRkRcdTAwQjdcdTUzNDNcdTdGQkRcdTdBN0ZcdTRFOTEhJywgJyM3ZWY1YTYnLCAxLjI1KTtcbiAgICAgIHRoaXMuYmYudHJpZ2dlckhlcm9TaG9vdChmYXJQb3MsICdwaWVyY2UnLCB0cnVlLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheUVsZW1lbnRIaXQoJ3BpZXJjZScpO1xuICAgICAgICB0aGlzLmJmLnRyaWdnZXJTa2lsbFZGWCgncGllcmNlJywgdFBvcyk7XG4gICAgICAgIGZvciAoY29uc3QgZSBvZiB0aGlzLmVuZW1pZXMpIHtcbiAgICAgICAgICBpZiAoZS5ocCA+IDAgJiYgbGFuZVNldC5oYXMoZS5sYW5lKSkge1xuICAgICAgICAgICAgZS5hcm1vckJyZWFrVGltZXIgPSB0aGlzLm1vZGlmaWVycy5waWVyY2VBcm1vckJyZWFrID8gNi41IDogNS4wO1xuICAgICAgICAgICAgY29uc3QgZmFjdG9yID0gZS5sYW5lID09PSB0YXJnZXQubGFuZSA/IDEuMCA6IDAuNzI7XG4gICAgICAgICAgICB0aGlzLmRhbWFnZUVuZW15KGUsIE1hdGgucm91bmQoZG1nICogZmFjdG9yKSwgJ3BpZXJjZScsIGZhbHNlLCB0cnVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgaWYgKHRoaXMubW9kaWZpZXJzLnBpZXJjZVNwbGl0QXJyb3dzID4gMCkge1xuICAgICAgICAgIGNvbnN0IG90aGVycyA9IHRoaXMuZW5lbWllcy5maWx0ZXIoKGUpID0+IGUuaHAgPiAwICYmIGUuaWQgIT09IHRhcmdldC5pZCkuc2xpY2UoMCwgdGhpcy5tb2RpZmllcnMucGllcmNlU3BsaXRBcnJvd3MpO1xuICAgICAgICAgIGZvciAoY29uc3Qgb2Ugb2Ygb3RoZXJzKSB7XG4gICAgICAgICAgICB0aGlzLmRhbWFnZUVuZW15KG9lLCBNYXRoLnJvdW5kKGRtZyAqIDAuNTUpLCAncGllcmNlJywgZmFsc2UsIHRydWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgfSBlbHNlIGlmIChjb2xvciA9PT0gJ2Zyb3N0Jykge1xuICAgICAgLy8gXHU1QkQyXHU5NzFDXHU2MjgwXHUzMDEwXHU3Mzg0XHU1MUIwXHU1QzAxXHU3NTRDXHUzMDExOiBJbnN0YW50IEFvRSBGcm9zdCBOb3ZhICsgRnJlZXplIGFsbCBuZWFyYnkgZm9lc1xuICAgICAgY29uc3QgZG1nID0gTWF0aC5yb3VuZCh0aGlzLmJhc2VBdGsgKiAyLjQgKiB0aGlzLm1vZGlmaWVycy5hdGtNdWx0ICogdGhpcy5tb2RpZmllcnMuZnJvc3REbWdNdWx0ICogdWx0Qm9udXMpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5Qm93U2hvb3QoKTtcbiAgICAgIHRoaXMuYmYuc3Bhd25GbG9hdGluZ1RleHQoSEVST19QT1MsICdcdTYyODBcdTgwRkRcdTAwQjdcdTczODRcdTUxQjBcdTVDMDFcdTc1NEMhJywgJyM4ZWU2ZmYnLCAxLjI1KTtcbiAgICAgIHRoaXMuYmYudHJpZ2dlckhlcm9TaG9vdCh0UG9zLCAnZnJvc3QnLCB0cnVlLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheUVsZW1lbnRIaXQoJ2Zyb3N0Jyk7XG4gICAgICAgIHRoaXMuYmYudHJpZ2dlclNraWxsVkZYKCdmcm9zdCcsIHRQb3MpO1xuICAgICAgICBjb25zdCBmcmVlemVEdXIgPSAzLjAgKyB0aGlzLm1vZGlmaWVycy5mcmVlemVEdXJhdGlvbkJvbnVzO1xuICAgICAgICBjb25zdCB6b25lRW5lbWllcyA9IHRoaXMuZW5lbWllcy5maWx0ZXIoXG4gICAgICAgICAgKGUpID0+IGUuaHAgPiAwICYmIE1hdGguaHlwb3QoZS54IC0gdGFyZ2V0LngsIGUueiAtIHRhcmdldC56KSA8PSAyLjhcbiAgICAgICAgKTtcbiAgICAgICAgY29uc3QgaGl0TGlzdCA9IHpvbmVFbmVtaWVzLmxlbmd0aCA+IDAgPyB6b25lRW5lbWllcyA6IFt0YXJnZXRdO1xuICAgICAgICBmb3IgKGNvbnN0IGUgb2YgaGl0TGlzdCkge1xuICAgICAgICAgIHRoaXMuZGFtYWdlRW5lbXkoZSwgZG1nLCAnZnJvc3QnLCBmYWxzZSk7XG4gICAgICAgICAgaWYgKGUuaHAgPiAwKSB7XG4gICAgICAgICAgICBlLmZyZWV6ZVRpbWVyID0gTWF0aC5tYXgoZS5mcmVlemVUaW1lciwgZnJlZXplRHVyKTtcbiAgICAgICAgICAgIGlmIChlLmJvc3NDaGFyZ2luZyA+IDApIHtcbiAgICAgICAgICAgICAgZS5ib3NzQ2hhcmdpbmcgPSAwO1xuICAgICAgICAgICAgICB0aGlzLnNob3dCYW5uZXIoJ1x1NzM4NFx1NTFCMFx1NUMwMVx1NzU0Q1x1NTFCQlx1N0VEM1x1NjI1M1x1NjVBRFx1NEU4Nlx1OEQ2NFx1NUNBOVx1NUMwNlx1NTE5Qlx1ODRDNFx1NTI5QiEnLCAyLjApO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgICB0aGlzLmJmLnNwYXduRmxvYXRpbmdUZXh0KHRQb3MsICdcdTczODRcdTUxQjBcdTUxQkJcdTdFRDMhJywgJyM3ZWU0ZmYnLCAxLjIpO1xuICAgICAgfSk7XG4gICAgfSBlbHNlIGlmIChjb2xvciA9PT0gJ2xpZ2h0bmluZycpIHtcbiAgICAgIC8vIFx1OTZGN1x1OTcwNlx1NjI4MFx1MzAxMFx1NEU1RFx1OTcwNFx1Nzk1RVx1OTZGN1x1MzAxMTogU2t5IGxpZ2h0bmluZyBjaGFpbiBhY3Jvc3MgdXAgdG8gTiBlbmVtaWVzICsgU2hvY2tcbiAgICAgIGNvbnN0IGRtZyA9IE1hdGgucm91bmQodGhpcy5iYXNlQXRrICogMi43ICogdGhpcy5tb2RpZmllcnMuYXRrTXVsdCAqIHRoaXMubW9kaWZpZXJzLmxpZ2h0bmluZ0RtZ011bHQgKiB1bHRCb251cyk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCb3dTaG9vdCgpO1xuICAgICAgdGhpcy5iZi5zcGF3bkZsb2F0aW5nVGV4dChIRVJPX1BPUywgJ1x1NjI4MFx1ODBGRFx1MDBCN1x1NEU1RFx1OTcwNFx1Nzk1RVx1OTZGNyEnLCAnI2ZmZjA4MicsIDEuMjUpO1xuICAgICAgdGhpcy5iZi50cmlnZ2VySGVyb1Nob290KHRQb3MsICdsaWdodG5pbmcnLCBmYWxzZSwgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlFbGVtZW50SGl0KCdsaWdodG5pbmcnKTtcbiAgICAgICAgdGhpcy5iZi50cmlnZ2VyU2tpbGxWRlgoJ2xpZ2h0bmluZycsIHRQb3MpO1xuICAgICAgICBjb25zdCBhbGl2ZSA9IHRoaXMuZW5lbWllcy5maWx0ZXIoKGUpID0+IGUuaHAgPiAwKTtcbiAgICAgICAgaWYgKGFsaXZlLmxlbmd0aCA9PT0gMCkgcmV0dXJuO1xuICAgICAgICBjb25zdCBjaGFpblRhcmdldHM6IEVuZW15U3RhdGVbXSA9IFt0YXJnZXRdO1xuICAgICAgICBjb25zdCByZW1haW5pbmcgPSBhbGl2ZS5maWx0ZXIoKGUpID0+IGUuaWQgIT09IHRhcmdldC5pZCk7XG4gICAgICAgIGZvciAobGV0IGIgPSAwOyBiIDwgdGhpcy5tb2RpZmllcnMubGlnaHRuaW5nQm91bmNlcyAtIDE7IGIrKykge1xuICAgICAgICAgIGlmIChyZW1haW5pbmcubGVuZ3RoID4gMCkge1xuICAgICAgICAgICAgY2hhaW5UYXJnZXRzLnB1c2gocmVtYWluaW5nW2IgJSByZW1haW5pbmcubGVuZ3RoXSk7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhcmNQdHMgPSBjaGFpblRhcmdldHMubWFwKCh0KSA9PiBuZXcgVEhSRUUuVmVjdG9yMyh0LngsIDAsIHQueikpO1xuICAgICAgICBpZiAoYXJjUHRzLmxlbmd0aCA+PSAyKSB0aGlzLmJmLnRyaWdnZXJMaWdodG5pbmdDaGFpbihhcmNQdHMpO1xuXG4gICAgICAgIGNoYWluVGFyZ2V0cy5mb3JFYWNoKChjdCwgaWR4KSA9PiB7XG4gICAgICAgICAgY29uc3QgYm91bmNlRG1nID0gTWF0aC5yb3VuZChkbWcgKiBNYXRoLnBvdygwLjg0LCBpZHgpKTtcbiAgICAgICAgICB0aGlzLmRhbWFnZUVuZW15KGN0LCBib3VuY2VEbWcsICdsaWdodG5pbmcnLCBmYWxzZSk7XG4gICAgICAgICAgaWYgKGN0LmhwID4gMCkgY3Quc2hvY2tUaW1lciA9IDUuNTtcbiAgICAgICAgfSk7XG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLmNiLm9uSHVkVXBkYXRlKCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgdXBncmFkZVRyb29wKHR5cGU6IFRyb29wVHlwZSk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IHRyb29wID0gdGhpcy50cm9vcHNbdHlwZV07XG4gICAgaWYgKCF0cm9vcCB8fCB0cm9vcC5sZXZlbCA+PSB0cm9vcC5tYXhMZXZlbCB8fCB0aGlzLmhlcm9IcCA8PSAwKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgY29zdCA9IGdldFRyb29wVXBncmFkZUNvc3QodHlwZSwgdHJvb3AubGV2ZWwpO1xuICAgIGlmICh0aGlzLmdvbGQgPCBjb3N0KSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlJbnZhbGlkKCk7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuXG4gICAgdGhpcy5nb2xkIC09IGNvc3Q7XG4gICAgdHJvb3AubGV2ZWwrKztcbiAgICBjb25zdCBhcmNoID0gVFJPT1BfQVJDSEVUWVBFU1t0eXBlXTtcbiAgICB0cm9vcC5tYXhIcCA9IE1hdGgucm91bmQoYXJjaC5iYXNlSHAgKiAoMSArICh0cm9vcC5sZXZlbCAtIDEpICogMC4zNSkgKiB0aGlzLm1vZGlmaWVycy50cm9vcEhwTXVsdCk7XG4gICAgdHJvb3AuaHAgPSB0cm9vcC5tYXhIcDsgLy8gRnVsbCBoZWFsIC8gaW5zdGFudCByZXZpdmUhXG4gICAgdHJvb3AucmVzcGF3blRpbWVyID0gMDtcbiAgICB0cm9vcC5hdGsgPSBNYXRoLnJvdW5kKGFyY2guYmFzZUF0ayAqICgxICsgKHRyb29wLmxldmVsIC0gMSkgKiAwLjMyKSk7XG4gICAgdHJvb3AubWF4QXR0YWNrQ29vbGRvd24gPSBNYXRoLm1heCgwLjc1LCBhcmNoLmJhc2VDb29sZG93biAqIE1hdGgucG93KDAuOTQsIHRyb29wLmxldmVsIC0gMSkpO1xuICAgIHRyb29wLnNxdWFkU2l6ZSA9IHRyb29wLmxldmVsID49IDUgPyAzIDogdHJvb3AubGV2ZWwgPj0gMyA/IDIgOiAxO1xuXG4gICAgdGhpcy5hdWRpby5wbGF5VHJvb3BVcGdyYWRlKCk7XG4gICAgdGhpcy5iZi50cmlnZ2VyVHJvb3BVcGdyYWRlVkZYKHR5cGUpO1xuICAgIGNvbnN0IGxhYmVsID0gdHJvb3AubGV2ZWwgPT09IDMgfHwgdHJvb3AubGV2ZWwgPT09IDUgPyBgJHt0cm9vcC5uYW1lfSBMdi4ke3Ryb29wLmxldmVsfSBcdTU4OUVcdTYzRjQhYCA6IGAke3Ryb29wLm5hbWV9IEx2LiR7dHJvb3AubGV2ZWx9IWA7XG4gICAgdGhpcy5iZi5zcGF3bkZsb2F0aW5nVGV4dChnZXRUcm9vcEFuY2hvclBvcyh0eXBlKSwgbGFiZWwsICcjZmZkOTVlJywgMS4yKTtcbiAgICB0aGlzLmNiLm9uSHVkVXBkYXRlKCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwcml2YXRlIGRhbWFnZUVuZW15KFxuICAgIGVuZW15OiBFbmVteVN0YXRlLFxuICAgIHJhd0Ftb3VudDogbnVtYmVyLFxuICAgIGVsZW06IEdlbUNvbG9yIHwgJ2dvbGQnLFxuICAgIGlzU2lsZW50OiBib29sZWFuLFxuICAgIGJvbnVzU2hpZWxkQnJlYWsgPSBmYWxzZVxuICApOiB2b2lkIHtcbiAgICBpZiAoZW5lbXkuaHAgPD0gMCkgcmV0dXJuO1xuICAgIGxldCBkbWcgPSByYXdBbW91bnQ7XG4gICAgaWYgKGVuZW15LmFybW9yQnJlYWtUaW1lciA+IDApIGRtZyA9IE1hdGgucm91bmQoZG1nICogKHRoaXMubW9kaWZpZXJzLnBpZXJjZUFybW9yQnJlYWsgPyAxLjM1IDogMS4yNSkpO1xuICAgIGlmIChlbmVteS5zaG9ja1RpbWVyID4gMCAmJiBlbGVtID09PSAnbGlnaHRuaW5nJykgZG1nID0gTWF0aC5yb3VuZChkbWcgKiAoMSArIHRoaXMubW9kaWZpZXJzLnNob2NrVnVsbmVyYWJpbGl0eSkpO1xuICAgIGlmIChlbmVteS5mcmVlemVUaW1lciA+IDAgJiYgdGhpcy5tb2RpZmllcnMuZnJvc3RTaGF0dGVyQm9udXMgPiAwKSB7XG4gICAgICBkbWcgPSBNYXRoLnJvdW5kKGRtZyAqICgxICsgdGhpcy5tb2RpZmllcnMuZnJvc3RTaGF0dGVyQm9udXMpKTtcbiAgICB9XG5cbiAgICBsZXQgcmVtYWluaW5nID0gZG1nO1xuICAgIGlmIChlbmVteS5zaGllbGQgPiAwKSB7XG4gICAgICBjb25zdCBzaGllbGREbWcgPSBib251c1NoaWVsZEJyZWFrID8gTWF0aC5yb3VuZChyZW1haW5pbmcgKiAxLjg1KSA6IHJlbWFpbmluZztcbiAgICAgIGlmIChzaGllbGREbWcgPj0gZW5lbXkuc2hpZWxkKSB7XG4gICAgICAgIGNvbnN0IGxlZnRvdmVyID0gTWF0aC5tYXgoMCwgTWF0aC5yb3VuZChyZW1haW5pbmcgLSBlbmVteS5zaGllbGQgLyAoYm9udXNTaGllbGRCcmVhayA/IDEuODUgOiAxKSkpO1xuICAgICAgICBlbmVteS5zaGllbGQgPSAwO1xuICAgICAgICByZW1haW5pbmcgPSBsZWZ0b3ZlcjtcbiAgICAgICAgdGhpcy5iZi5zcGF3bkZsb2F0aW5nVGV4dChuZXcgVEhSRUUuVmVjdG9yMyhlbmVteS54LCAwLCBlbmVteS56KSwgJ1x1NzgzNFx1NzZGRSEnLCAnIzgyZDhmZicsIDEuMik7XG4gICAgICAgIGlmIChlbmVteS5pc0Jvc3MgJiYgZW5lbXkuYm9zc0NoYXJnaW5nID4gMCkge1xuICAgICAgICAgIGVuZW15LmJvc3NDaGFyZ2luZyA9IDA7XG4gICAgICAgICAgdGhpcy5zaG93QmFubmVyKCdcdTYyMTBcdTUyOUZcdTUxRkJcdTc4OEVcdTYyQTRcdTc2RkVcdUZGMENcdTYyNTNcdTY1QURcdThENjRcdTVDQTlcdTVDMDZcdTUxOUJcdTg0QzRcdTUyOUIhJywgMi4wKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZW5lbXkuc2hpZWxkIC09IHNoaWVsZERtZztcbiAgICAgICAgcmVtYWluaW5nID0gMDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAocmVtYWluaW5nID4gMCkge1xuICAgICAgZW5lbXkuaHAgPSBNYXRoLm1heCgwLCBlbmVteS5ocCAtIHJlbWFpbmluZyk7XG4gICAgICBpZiAoIWlzU2lsZW50KSB7XG4gICAgICAgIGNvbnN0IGNvbG9yTWFwOiBSZWNvcmQ8R2VtQ29sb3IgfCAnZ29sZCcsIHN0cmluZz4gPSB7XG4gICAgICAgICAgZmlyZTogJyNmZjdkNGQnLFxuICAgICAgICAgIHBpZXJjZTogJyM3MGY1OWInLFxuICAgICAgICAgIGZyb3N0OiAnIzczZGNmZicsXG4gICAgICAgICAgbGlnaHRuaW5nOiAnI2ZmZTg1YycsXG4gICAgICAgICAgc3Bpcml0OiAnI2U0OTlmZicsXG4gICAgICAgICAgZ29sZDogJyNmZmU0OGYnLFxuICAgICAgICB9O1xuICAgICAgICB0aGlzLmJmLnNwYXduRmxvYXRpbmdUZXh0KG5ldyBUSFJFRS5WZWN0b3IzKGVuZW15LngsIDAsIGVuZW15LnopLCBgLSR7cmVtYWluaW5nfWAsIGNvbG9yTWFwW2VsZW1dLCAxLjApO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoIWlzU2lsZW50KSB7XG4gICAgICB0aGlzLmJmLnNwYXduRmxvYXRpbmdUZXh0KG5ldyBUSFJFRS5WZWN0b3IzKGVuZW15LngsIDAsIGVuZW15LnopLCBgXHU2MkE0XHU3NkZFLSR7ZG1nfWAsICcjOGJkOGZmJywgMC45KTtcbiAgICB9XG5cbiAgICBpZiAoZW5lbXkuaHAgPD0gMCkge1xuICAgICAgY29uc3QgZ29sZEdhaW4gPSBNYXRoLnJvdW5kKGVuZW15LmdvbGRSZXdhcmQgKiB0aGlzLm1vZGlmaWVycy5nb2xkTXVsdCk7XG4gICAgICB0aGlzLmdvbGQgKz0gZ29sZEdhaW47XG4gICAgICB0aGlzLnRvdGFsR29sZEVhcm5lZCArPSBnb2xkR2FpbjtcbiAgICAgIHRoaXMuc2NvcmUgKz0gZW5lbXkuaXNCb3NzID8gODAwIDogZW5lbXkuaXNFbGl0ZSA/IDI2MCA6IDEyMDtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNvaW4oKTtcbiAgICAgIHRoaXMuYmYudHJpZ2dlckhpdEJ1cnN0KG5ldyBUSFJFRS5WZWN0b3IzKGVuZW15LngsIDAsIGVuZW15LnopLCBlbGVtLCBlbmVteS5pc0Jvc3MgPyAyLjIgOiAxLjQpO1xuICAgICAgdGhpcy5iZi5zcGF3bkZsb2F0aW5nVGV4dChuZXcgVEhSRUUuVmVjdG9yMyhlbmVteS54LCAwLjQsIGVuZW15LnopLCBgKyR7Z29sZEdhaW59IFx1OTFEMVx1NUUwMWAsICcjZmZkODRkJywgMS4wOCk7XG4gICAgICBpZiAodGhpcy5mb2N1c0VuZW15SWQgPT09IGVuZW15LmlkKSB7XG4gICAgICAgIHRoaXMuZm9jdXNFbmVteUlkID0gbnVsbDtcbiAgICAgICAgdGhpcy5waWNrRGVmYXVsdFRhcmdldCgpO1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLmNiLm9uSHVkVXBkYXRlKCk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5oZXJvSHAgPD0gMCB8fCB0aGlzLm5vZGVUcmFuc2l0aW9uaW5nKSByZXR1cm47XG5cbiAgICBpZiAodGhpcy5iYW5uZXJUaW1lciA+IDApIHtcbiAgICAgIHRoaXMuYmFubmVyVGltZXIgLT0gZHQ7XG4gICAgICBpZiAodGhpcy5iYW5uZXJUaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMuYmFubmVyVGltZXIgPSAwO1xuICAgICAgICB0aGlzLmNiLm9uQmFubmVyKG51bGwpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmICh0aGlzLnVsdEFjdGl2ZVRpbWVyID4gMCkge1xuICAgICAgdGhpcy51bHRBY3RpdmVUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMudWx0QWN0aXZlVGltZXIgLSBkdCk7XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBjIG9mIEdFTV9DT0xPUlMpIHtcbiAgICAgIGlmICh0aGlzLnNraWxsc1tjXS5mbGFzaFRpbWVyID4gMCkge1xuICAgICAgICB0aGlzLnNraWxsc1tjXS5mbGFzaFRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5za2lsbHNbY10uZmxhc2hUaW1lciAtIGR0KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBTcGF3biBxdWV1ZWQgd2F2ZSBlbnRyaWVzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucGVuZGluZ1NwYXducy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgdGhpcy5wZW5kaW5nU3Bhd25zW2ldLnRpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMucGVuZGluZ1NwYXduc1tpXS50aW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMuc3Bhd25FbmVteSh0aGlzLnBlbmRpbmdTcGF3bnNbaV0uZW50cnkpO1xuICAgICAgICB0aGlzLnBlbmRpbmdTcGF3bnMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFRyaWdnZXIgYW55IHF1ZXVlZCAxMDAlIGhlcm8gc2tpbGwgb25jZSBhbiBlbmVteSBzcGF3bnNcbiAgICBpZiAodGhpcy5lbmVtaWVzLnNvbWUoKGUpID0+IGUuaHAgPiAwKSkge1xuICAgICAgdGhpcy50cnlUcmlnZ2VyUmVhZHlFbGVtZW50YWxTa2lsbHMoKTtcbiAgICB9XG5cbiAgICAvLyBIZXJvIFNoaXhpYW4gc3RlYWR5IGJhc2ljIGJvdyBhdHRhY2sgKGluZGVwZW5kZW50IG9mIE1hdGNoLTMpXG4gICAgY29uc3QgYWxpdmVFbmVtaWVzID0gdGhpcy5lbmVtaWVzLmZpbHRlcigoZSkgPT4gZS5ocCA+IDApO1xuICAgIGlmIChhbGl2ZUVuZW1pZXMubGVuZ3RoID4gMCkge1xuICAgICAgdGhpcy5oZXJvQXV0b1RpbWVyIC09IGR0ICogKHRoaXMudWx0QWN0aXZlVGltZXIgPiAwID8gMS4zNSA6IDEuMCk7XG4gICAgICBpZiAodGhpcy5oZXJvQXV0b1RpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy5oZXJvQXV0b1RpbWVyID0gMS42NTtcbiAgICAgICAgY29uc3QgdGFyZ2V0ID0gdGhpcy5waWNrRGVmYXVsdFRhcmdldCgpO1xuICAgICAgICBpZiAodGFyZ2V0KSB7XG4gICAgICAgICAgY29uc3QgYmFzaWNEbWcgPSBNYXRoLnJvdW5kKHRoaXMuYmFzZUF0ayAqIHRoaXMubW9kaWZpZXJzLmF0a011bHQgKiAodGhpcy51bHRBY3RpdmVUaW1lciA+IDAgPyAxLjMgOiAxLjApKTtcbiAgICAgICAgICBjb25zdCBwb3MgPSBuZXcgVEhSRUUuVmVjdG9yMyh0YXJnZXQueCwgMCwgdGFyZ2V0LnopO1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheUJvd1Nob290KCk7XG4gICAgICAgICAgdGhpcy5iZi50cmlnZ2VySGVyb1Nob290KHBvcywgJ2dvbGQnLCBmYWxzZSwgKCkgPT4ge1xuICAgICAgICAgICAgdGhpcy5kYW1hZ2VFbmVteSh0YXJnZXQsIGJhc2ljRG1nLCAnZ29sZCcsIGZhbHNlKTtcbiAgICAgICAgICB9KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBHYXJyaXNvbiBUcm9vcHMgKE9yaWdpbmFsIGdhdGUgZGVmZW5kZXJzKVxuICAgIHRoaXMudXBkYXRlVHJvb3BzKGR0LCBhbGl2ZUVuZW1pZXMpO1xuXG4gICAgLy8gVXBkYXRlIGVuZW1pZXNcbiAgICBmb3IgKGNvbnN0IGUgb2YgdGhpcy5lbmVtaWVzKSB7XG4gICAgICBpZiAoZS5ocCA8PSAwKSBjb250aW51ZTtcbiAgICAgIGlmIChlLmJyZWFjaEFuaW0gPiAwKSBlLmJyZWFjaEFuaW0gPSBNYXRoLm1heCgwLCBlLmJyZWFjaEFuaW0gLSBkdCAqIDIuNSk7XG4gICAgICBpZiAoZS5zaG9ja1RpbWVyID4gMCkgZS5zaG9ja1RpbWVyID0gTWF0aC5tYXgoMCwgZS5zaG9ja1RpbWVyIC0gZHQpO1xuICAgICAgaWYgKGUuYXJtb3JCcmVha1RpbWVyID4gMCkgZS5hcm1vckJyZWFrVGltZXIgPSBNYXRoLm1heCgwLCBlLmFybW9yQnJlYWtUaW1lciAtIGR0KTtcblxuICAgICAgaWYgKGUuYnVyblN0YWNrcyA+IDApIHtcbiAgICAgICAgZS5idXJuVGltZXIgLT0gZHQ7XG4gICAgICAgIGlmIChlLmJ1cm5UaW1lciA8PSAwKSB7XG4gICAgICAgICAgZS5idXJuVGltZXIgPSAxLjA7XG4gICAgICAgICAgY29uc3QgYnVybkRtZyA9IGUuYnVyblN0YWNrcyAqICg3ICsgdGhpcy5tb2RpZmllcnMuYnVybkRtZ0JvbnVzKTtcbiAgICAgICAgICB0aGlzLmRhbWFnZUVuZW15KGUsIGJ1cm5EbWcsICdmaXJlJywgZmFsc2UpO1xuICAgICAgICAgIGlmIChlLmhwIDw9IDApIGNvbnRpbnVlO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmIChlLmZyZWV6ZVRpbWVyID4gMCkge1xuICAgICAgICBlLmZyZWV6ZVRpbWVyID0gTWF0aC5tYXgoMCwgZS5mcmVlemVUaW1lciAtIGR0KTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG5cbiAgICAgIGlmIChlLmlzQm9zcykge1xuICAgICAgICBjb25zdCBocFJhdGlvID0gZS5ocCAvIGUubWF4SHA7XG4gICAgICAgIGlmIChlLmJvc3NQaGFzZSA9PT0gMSAmJiBocFJhdGlvIDw9IDAuNjgpIHtcbiAgICAgICAgICBlLmJvc3NQaGFzZSA9IDI7XG4gICAgICAgICAgZS5zaGllbGQgPSAxNzU7XG4gICAgICAgICAgZS5tYXhTaGllbGQgPSAxNzU7XG4gICAgICAgICAgZS5ib3NzQ2hhcmdpbmcgPSBlLmJvc3NNYXhDaGFyZ2U7XG4gICAgICAgICAgdGhpcy5zaG93QmFubmVyKCdcdThENjRcdTVDQTlcdTVDMDZcdTUxOUJcdTRFM0VcdTc2RkVcdTg0QzRcdTUyOUJcdUZGMDFcdTVGRUJcdTc1MjhcdTMwMTBcdTUzNDNcdTdGQkRcdTdBN0ZcdTRFOTFcdTMwMTFcdTc4MzRcdTc2RkVcdTYyMTZcdTMwMTBcdTczODRcdTUxQjBcdTVDMDFcdTc1NENcdTMwMTFcdTYyNTNcdTY1QURcdUZGMDEnLCA0LjApO1xuICAgICAgICB9IGVsc2UgaWYgKGUuYm9zc1BoYXNlID09PSAyICYmIGhwUmF0aW8gPD0gMC4zNCkge1xuICAgICAgICAgIGUuYm9zc1BoYXNlID0gMztcbiAgICAgICAgICBlLm1heFRlbGVncmFwaCA9IDIuMjtcbiAgICAgICAgICB0aGlzLnNob3dCYW5uZXIoJ1x1OEQ2NFx1NUNBOVx1NUMwNlx1NTE5Qlx1OEZEQlx1NTE2NVx1NzJDMlx1NjZCNFx1NzJCNlx1NjAwMVx1RkYwMVx1NUI4OFx1OTVFOFx1NTE3NVx1NzlDRFx1N0EzM1x1NEY0Rlx1OTYzMlx1N0VCRlx1RkYwMScsIDIuNCk7XG4gICAgICAgIH1cblxuICAgICAgICBpZiAoZS5ib3NzQ2hhcmdpbmcgPiAwKSB7XG4gICAgICAgICAgZS5ib3NzQ2hhcmdpbmcgLT0gZHQ7XG4gICAgICAgICAgaWYgKGUuYm9zc0NoYXJnaW5nIDw9IDApIHtcbiAgICAgICAgICAgIGUuYm9zc0NoYXJnaW5nID0gMDtcbiAgICAgICAgICAgIHRoaXMucmVzb2x2ZUVuZW15QXR0YWNrKGUsIE1hdGgucm91bmQoZS5hdGsgKiAxLjU1KSwgJ1x1OEQ2NFx1NUNBOVx1OTFDRFx1NTI4OCEnKTtcbiAgICAgICAgICAgIGUuYnJlYWNoQW5pbSA9IDEuMDtcbiAgICAgICAgICAgIHRoaXMuc2hvd0Jhbm5lcihudWxsKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gTWFyY2ggZm9yd2FyZCByb3cgYnkgcm93IHRvd2FyZCB0aGUgZ2F0ZSBkZWZlbnNlIGxpbmUgKHogPSAwLjQ4KVxuICAgICAgY29uc3Qgb3V0cG9zdFogPSAwLjQ4O1xuICAgICAgaWYgKGUueiA8IG91dHBvc3RaKSB7XG4gICAgICAgIGUubW92ZUNvb2xkb3duIC09IGR0O1xuICAgICAgICBpZiAoZS5tb3ZlQ29vbGRvd24gPD0gMCkge1xuICAgICAgICAgIGUubW92ZUNvb2xkb3duID0gZS5tYXhNb3ZlQ29vbGRvd247XG4gICAgICAgICAgZS50YXJnZXRaID0gTWF0aC5taW4ob3V0cG9zdFosIGUudGFyZ2V0WiArIDEuMDUpO1xuICAgICAgICB9XG4gICAgICAgIGUueiArPSAoZS50YXJnZXRaIC0gZS56KSAqIE1hdGgubWluKDEsIGR0ICogNC41KTtcbiAgICAgIH1cblxuICAgICAgY29uc3QgaW5BdHRhY2tSYW5nZSA9IGUudHlwZSA9PT0gJ2FyY2hlcicgfHwgZS5pc0Jvc3MgfHwgZS56ID49IDAuMzI7XG4gICAgICBpZiAoaW5BdHRhY2tSYW5nZSkge1xuICAgICAgICBlLmF0dGFja1RlbGVncmFwaCAtPSBkdDtcbiAgICAgICAgaWYgKGUuYXR0YWNrVGVsZWdyYXBoIDw9IDApIHtcbiAgICAgICAgICBlLmF0dGFja1RlbGVncmFwaCA9IGUubWF4VGVsZWdyYXBoO1xuICAgICAgICAgIGUuYnJlYWNoQW5pbSA9IDEuMDtcbiAgICAgICAgICBjb25zdCBpc0JyZWFjaCA9IGUueiA+PSAwLjMyICYmIGUudHlwZSAhPT0gJ2FyY2hlcic7XG4gICAgICAgICAgY29uc3QgZG1nID0gaXNCcmVhY2ggPyBNYXRoLnJvdW5kKGUuYXRrICogMS4xNSkgOiBlLmF0aztcbiAgICAgICAgICB0aGlzLnJlc29sdmVFbmVteUF0dGFjayhlLCBkbWcsIGlzQnJlYWNoID8gJ1x1NjUzQlx1OTVFOCEnIDogdW5kZWZpbmVkKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENoZWNrIHdhdmUgY29tcGxldGlvblxuICAgIGNvbnN0IGFsaXZlQ291bnQgPSB0aGlzLmVuZW1pZXMuZmlsdGVyKChlKSA9PiBlLmhwID4gMCkubGVuZ3RoO1xuICAgIGlmIChhbGl2ZUNvdW50ID09PSAwICYmIHRoaXMucGVuZGluZ1NwYXducy5sZW5ndGggPT09IDApIHtcbiAgICAgIHRoaXMud2F2ZUNsZWFyRGVsYXkgKz0gZHQ7XG4gICAgICBpZiAodGhpcy53YXZlQ2xlYXJEZWxheSA+PSAwLjQ1KSB7XG4gICAgICAgIHRoaXMud2F2ZUNsZWFyRGVsYXkgPSAwO1xuICAgICAgICBjb25zdCB3YXZlQm9udXMgPSBNYXRoLnJvdW5kKDI1ICogdGhpcy5tb2RpZmllcnMuZ29sZE11bHQpO1xuICAgICAgICB0aGlzLmdvbGQgKz0gd2F2ZUJvbnVzO1xuICAgICAgICB0aGlzLnRvdGFsR29sZEVhcm5lZCArPSB3YXZlQm9udXM7XG4gICAgICAgIHRoaXMuYmYuc3Bhd25GbG9hdGluZ1RleHQoSEVST19QT1MsIGBcdTZDRTJcdTZCMjFcdTZFMDVcdTUyN0YgKyR7d2F2ZUJvbnVzfVx1OTFEMVx1NUUwMWAsICcjZmZkOTVlJywgMS4xKTtcbiAgICAgICAgY29uc3Qgbm9kZSA9IHRoaXMuZ2V0Q3VycmVudE5vZGUoKTtcbiAgICAgICAgaWYgKHRoaXMud2F2ZUluZGV4ICsgMSA8IG5vZGUud2F2ZXMubGVuZ3RoKSB7XG4gICAgICAgICAgdGhpcy5zdGFydFdhdmUodGhpcy53YXZlSW5kZXggKyAxKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLm9uTm9kZUNsZWFyZWQoKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLndhdmVDbGVhckRlbGF5ID0gMDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVRyb29wcyhkdDogbnVtYmVyLCBhbGl2ZUVuZW1pZXM6IEVuZW15U3RhdGVbXSk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgdHlwZSBvZiBUUk9PUF9UWVBFUykge1xuICAgICAgY29uc3QgdHIgPSB0aGlzLnRyb29wc1t0eXBlXTtcbiAgICAgIGlmICh0ci5hdHRhY2tBbmltID4gMCkgdHIuYXR0YWNrQW5pbSA9IE1hdGgubWF4KDAsIHRyLmF0dGFja0FuaW0gLSBkdCAqIDQuMik7XG4gICAgICBpZiAodHIuaGl0Rmxhc2ggPiAwKSB0ci5oaXRGbGFzaCA9IE1hdGgubWF4KDAsIHRyLmhpdEZsYXNoIC0gZHQgKiA0LjApO1xuXG4gICAgICBpZiAodHIuaHAgPD0gMCkge1xuICAgICAgICB0ci5yZXNwYXduVGltZXIgLT0gZHQ7XG4gICAgICAgIGlmICh0ci5yZXNwYXduVGltZXIgPD0gMCkge1xuICAgICAgICAgIHRyLmhwID0gTWF0aC5yb3VuZCh0ci5tYXhIcCAqIDAuNjUpO1xuICAgICAgICAgIHRyLnJlc3Bhd25UaW1lciA9IDA7XG4gICAgICAgICAgdGhpcy5iZi5zcGF3bkZsb2F0aW5nVGV4dChnZXRUcm9vcEFuY2hvclBvcyh0eXBlKSwgYCR7dHIubmFtZX1cdTVGNTJcdTRGNEQhYCwgJyM3ZGYyYjInLCAxLjA1KTtcbiAgICAgICAgICB0aGlzLmNiLm9uSHVkVXBkYXRlKCk7XG4gICAgICAgIH1cbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG5cbiAgICAgIGlmIChhbGl2ZUVuZW1pZXMubGVuZ3RoID09PSAwKSBjb250aW51ZTtcblxuICAgICAgdHIuYXR0YWNrQ29vbGRvd24gLT0gZHQ7XG4gICAgICBpZiAodHIuYXR0YWNrQ29vbGRvd24gPD0gMCkge1xuICAgICAgICBpZiAodHlwZSA9PT0gJ2Nyb3NzYm93Jykge1xuICAgICAgICAgIHRyLmF0dGFja0Nvb2xkb3duID0gdHIubWF4QXR0YWNrQ29vbGRvd247XG4gICAgICAgICAgdHIuYXR0YWNrQW5pbSA9IDEuMDtcbiAgICAgICAgICBjb25zdCB0YXJnZXQgPSB0aGlzLnBpY2tEZWZhdWx0VGFyZ2V0KCkgPz8gYWxpdmVFbmVtaWVzWzBdO1xuICAgICAgICAgIGNvbnN0IGRtZ1BlckJvbHQgPSBNYXRoLnJvdW5kKHRyLmF0ayAqIHRoaXMubW9kaWZpZXJzLnRyb29wQXRrTXVsdCk7XG4gICAgICAgICAgY29uc3Qgc3RhcnQgPSBnZXRUcm9vcEFuY2hvclBvcygnY3Jvc3Nib3cnKTtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlDcm9zc2JvdygpO1xuICAgICAgICAgIGZvciAobGV0IGIgPSAwOyBiIDwgdHIuc3F1YWRTaXplOyBiKyspIHtcbiAgICAgICAgICAgIGNvbnN0IHNob3RUYXJnZXQgPSBhbGl2ZUVuZW1pZXNbYiAlIGFsaXZlRW5lbWllcy5sZW5ndGhdID8/IHRhcmdldDtcbiAgICAgICAgICAgIGNvbnN0IG9mZnNldFN0YXJ0ID0gbmV3IFRIUkVFLlZlY3RvcjMoc3RhcnQueCArIChiIC0gKHRyLnNxdWFkU2l6ZSAtIDEpICogMC41KSAqIDAuNiwgMCwgc3RhcnQueik7XG4gICAgICAgICAgICB0aGlzLmJmLnRyaWdnZXJUcm9vcEJvbHQob2Zmc2V0U3RhcnQsIG5ldyBUSFJFRS5WZWN0b3IzKHNob3RUYXJnZXQueCwgMCwgc2hvdFRhcmdldC56KSwgKCkgPT4ge1xuICAgICAgICAgICAgICB0aGlzLmRhbWFnZUVuZW15KHNob3RUYXJnZXQsIGRtZ1BlckJvbHQsICdnb2xkJywgZmFsc2UpO1xuICAgICAgICAgICAgfSk7XG4gICAgICAgICAgfVxuICAgICAgICB9IGVsc2UgaWYgKHR5cGUgPT09ICdzcGVhcm1hbicpIHtcbiAgICAgICAgICBjb25zdCBtZWxlZVRhcmdldHMgPSBhbGl2ZUVuZW1pZXMuZmlsdGVyKChlKSA9PiBlLnogPj0gLTEuNDUpLnNvcnQoKGEsIGIpID0+IGIueiAtIGEueik7XG4gICAgICAgICAgaWYgKG1lbGVlVGFyZ2V0cy5sZW5ndGggPiAwKSB7XG4gICAgICAgICAgICB0ci5hdHRhY2tDb29sZG93biA9IHRyLm1heEF0dGFja0Nvb2xkb3duO1xuICAgICAgICAgICAgdHIuYXR0YWNrQW5pbSA9IDEuMDtcbiAgICAgICAgICAgIHRoaXMuYXVkaW8ucGxheVNwZWFyKCk7XG4gICAgICAgICAgICBjb25zdCBkbWcgPSBNYXRoLnJvdW5kKHRyLmF0ayAqIHRyLnNxdWFkU2l6ZSAqIHRoaXMubW9kaWZpZXJzLnRyb29wQXRrTXVsdCk7XG4gICAgICAgICAgICB0aGlzLmRhbWFnZUVuZW15KG1lbGVlVGFyZ2V0c1swXSwgZG1nLCAnZ29sZCcsIGZhbHNlKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgdHIuYXR0YWNrQ29vbGRvd24gPSAwLjI1O1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIGlmICh0eXBlID09PSAnc2hpZWxkJykge1xuICAgICAgICAgIGNvbnN0IGdhdGVUYXJnZXRzID0gYWxpdmVFbmVtaWVzLmZpbHRlcigoZSkgPT4gZS56ID49IC0wLjc1KS5zb3J0KChhLCBiKSA9PiBiLnogLSBhLnopO1xuICAgICAgICAgIGlmIChnYXRlVGFyZ2V0cy5sZW5ndGggPiAwKSB7XG4gICAgICAgICAgICB0ci5hdHRhY2tDb29sZG93biA9IHRyLm1heEF0dGFja0Nvb2xkb3duO1xuICAgICAgICAgICAgdHIuYXR0YWNrQW5pbSA9IDEuMDtcbiAgICAgICAgICAgIHRoaXMuYXVkaW8ucGxheVNwZWFyKCk7XG4gICAgICAgICAgICBjb25zdCBkbWcgPSBNYXRoLnJvdW5kKHRyLmF0ayAqIHRyLnNxdWFkU2l6ZSAqIHRoaXMubW9kaWZpZXJzLnRyb29wQXRrTXVsdCk7XG4gICAgICAgICAgICBmb3IgKGNvbnN0IGd0IG9mIGdhdGVUYXJnZXRzLnNsaWNlKDAsIDIpKSB7XG4gICAgICAgICAgICAgIHRoaXMuZGFtYWdlRW5lbXkoZ3QsIGRtZywgJ2dvbGQnLCBmYWxzZSk7XG4gICAgICAgICAgICAgIGlmIChndC5ocCA+IDAgJiYgIWd0LmlzQm9zcykge1xuICAgICAgICAgICAgICAgIGd0LnogPSBNYXRoLm1heCgtMS4wLCBndC56IC0gMC4yOCk7XG4gICAgICAgICAgICAgICAgZ3QudGFyZ2V0WiA9IE1hdGgubWluKGd0LnRhcmdldFosIGd0LnopO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHRyLmF0dGFja0Nvb2xkb3duID0gMC4yNTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlc29sdmVFbmVteUF0dGFjayhlbmVteTogRW5lbXlTdGF0ZSwgYW1vdW50OiBudW1iZXIsIGxhYmVsPzogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3Qgc2hpZWxkID0gdGhpcy50cm9vcHMuc2hpZWxkO1xuICAgIGNvbnN0IHNwZWFybWFuID0gdGhpcy50cm9vcHMuc3BlYXJtYW47XG5cbiAgICAvLyBGcm9udGxpbmUgR2Fycmlzb24gaW50ZXJjZXB0cyBhdHRhY2tzIGF0IHRoZSBnYXRlIVxuICAgIGlmIChlbmVteS50eXBlID09PSAnYXJjaGVyJykge1xuICAgICAgaWYgKHNoaWVsZC5ocCA+IDAgJiYgTWF0aC5yYW5kb20oKSA8IDAuNykge1xuICAgICAgICB0aGlzLmRhbWFnZVRyb29wKHNoaWVsZCwgTWF0aC5yb3VuZChhbW91bnQgKiAwLjc1KSwgJ1x1NjgzQ1x1NjMyMScpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICB0aGlzLmRlYWxEYW1hZ2VUb0hlcm8oYW1vdW50LCBsYWJlbCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHNoaWVsZC5ocCA+IDApIHtcbiAgICAgIHRoaXMuZGFtYWdlVHJvb3Aoc2hpZWxkLCBNYXRoLnJvdW5kKGFtb3VudCAqIDAuOCksIGxhYmVsKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKHNwZWFybWFuLmhwID4gMCkge1xuICAgICAgdGhpcy5kYW1hZ2VUcm9vcChzcGVhcm1hbiwgYW1vdW50LCBsYWJlbCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gQWxsIG1lbGVlIGdhcnJpc29uIGRvd25lZCAtPiBlbmVteSBzdHJpa2VzIEhlcm8gZGlyZWN0bHkhXG4gICAgdGhpcy5kZWFsRGFtYWdlVG9IZXJvKGFtb3VudCwgbGFiZWwgPz8gJ1x1N0E4MVx1NzgzNCEnKTtcbiAgfVxuXG4gIHByaXZhdGUgZGFtYWdlVHJvb3AodHJvb3A6IFRyb29wU3F1YWRTdGF0ZSwgYW1vdW50OiBudW1iZXIsIGxhYmVsPzogc3RyaW5nKTogdm9pZCB7XG4gICAgaWYgKHRyb29wLmhwIDw9IDApIHJldHVybjtcbiAgICB0cm9vcC5ocCA9IE1hdGgubWF4KDAsIHRyb29wLmhwIC0gYW1vdW50KTtcbiAgICB0cm9vcC5oaXRGbGFzaCA9IDEuMDtcbiAgICB0aGlzLmF1ZGlvLnBsYXlFbmVteUF0dGFjaygpO1xuICAgIGNvbnN0IHBvcyA9IGdldFRyb29wQW5jaG9yUG9zKHRyb29wLnR5cGUpO1xuICAgIHRoaXMuYmYuc3Bhd25GbG9hdGluZ1RleHQocG9zLCBgJHtsYWJlbCA/IGxhYmVsICsgJyAnIDogJyd9LSR7YW1vdW50fWAsICcjZmZhYTY2JywgMC45NSk7XG4gICAgaWYgKHRyb29wLmhwIDw9IDApIHtcbiAgICAgIHRyb29wLnJlc3Bhd25UaW1lciA9IDguMDtcbiAgICAgIHRoaXMuYmYuc3Bhd25GbG9hdGluZ1RleHQocG9zLCBgJHt0cm9vcC5uYW1lfVx1NjRBNFx1OTAwMFx1NEYxMVx1NjU3NCFgLCAnI2ZmNjg1NCcsIDEuMSk7XG4gICAgfVxuICAgIHRoaXMuY2Iub25IdWRVcGRhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZGVhbERhbWFnZVRvSGVybyhhbW91bnQ6IG51bWJlciwgbGFiZWw/OiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5oZXJvSHAgPD0gMCkgcmV0dXJuO1xuICAgIHRoaXMuaGVyb0hwID0gTWF0aC5tYXgoMCwgdGhpcy5oZXJvSHAgLSBhbW91bnQpO1xuICAgIHRoaXMuYXVkaW8ucGxheUVuZW15QXR0YWNrKCk7XG4gICAgdGhpcy5iZi50cmlnZ2VySGVyb0h1cnQoKTtcbiAgICB0aGlzLmJmLnNwYXduRmxvYXRpbmdUZXh0KEhFUk9fUE9TLCBgJHtsYWJlbCA/IGxhYmVsICsgJyAnIDogJyd9LSR7YW1vdW50fWAsICcjZmY1NDQyJywgMS4yKTtcbiAgICB0aGlzLmNiLm9uSHVkVXBkYXRlKCk7XG5cbiAgICBpZiAodGhpcy5oZXJvSHAgPD0gMCkge1xuICAgICAgdGhpcy5hdWRpby5wbGF5RGVmZWF0KCk7XG4gICAgICB0aGlzLmNiLm9uR2FtZU92ZXIoZmFsc2UpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgb25Ob2RlQ2xlYXJlZCgpOiB2b2lkIHtcbiAgICB0aGlzLm5vZGVUcmFuc2l0aW9uaW5nID0gdHJ1ZTtcbiAgICB0aGlzLm5vZGVzQ2xlYXJlZCsrO1xuICAgIHRoaXMuc2NvcmUgKz0gMzAwO1xuICAgIGNvbnN0IG5vZGUgPSB0aGlzLmdldEN1cnJlbnROb2RlKCk7XG5cbiAgICBpZiAobm9kZS5raW5kID09PSAnZWxpdGUnKSB7XG4gICAgICB0aGlzLmJhc2VBdGsgKz0gNTtcbiAgICAgIHRoaXMuZ29sZCArPSA1NTtcbiAgICAgIHRoaXMudG90YWxHb2xkRWFybmVkICs9IDU1O1xuICAgIH1cblxuICAgIGlmIChub2RlLmtpbmQgPT09ICdib3NzJyB8fCBub2RlLm5leHRJZHMubGVuZ3RoID09PSAwKSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlWaWN0b3J5KCk7XG4gICAgICB0aGlzLmNiLm9uR2FtZU92ZXIodHJ1ZSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5hdWRpby5wbGF5VmljdG9yeSgpO1xuICAgIGNvbnN0IG93bmVkSWRzID0gbmV3IFNldCh0aGlzLmFjdGl2ZVVwZ3JhZGVzLm1hcCgodSkgPT4gdS5pZCkpO1xuICAgIGxldCBjYW5kaWRhdGVzID0gVVBHUkFERV9QT09MLmZpbHRlcigodSkgPT4gIW93bmVkSWRzLmhhcyh1LmlkKSk7XG4gICAgaWYgKGNhbmRpZGF0ZXMubGVuZ3RoIDwgMykgY2FuZGlkYXRlcyA9IFsuLi5VUEdSQURFX1BPT0xdO1xuXG4gICAgY29uc3Qgc2h1ZmZsZWQgPSBbLi4uY2FuZGlkYXRlc10uc29ydCgoKSA9PiBNYXRoLnJhbmRvbSgpIC0gMC41KTtcbiAgICB0aGlzLmNiLm9uT2ZmZXJVcGdyYWRlcyhzaHVmZmxlZC5zbGljZSgwLCAzKSk7XG4gIH1cblxuICBwdWJsaWMgYXBwbHlVcGdyYWRlQW5kQWR2YW5jZSh1cGc6IFVwZ3JhZGVEZWYpOiB2b2lkIHtcbiAgICB1cGcuYXBwbHkodGhpcy5tb2RpZmllcnMpO1xuICAgIHRoaXMuYWN0aXZlVXBncmFkZXMucHVzaCh1cGcpO1xuICAgIC8vIFN5bmMgdHJvb3AgSFAvbWF4SHAgaWYgdHJvb3BIcE11bHQgY2hhbmdlZFxuICAgIGZvciAoY29uc3QgdCBvZiBUUk9PUF9UWVBFUykge1xuICAgICAgY29uc3QgdHIgPSB0aGlzLnRyb29wc1t0XTtcbiAgICAgIGNvbnN0IGFyY2ggPSBUUk9PUF9BUkNIRVRZUEVTW3RdO1xuICAgICAgY29uc3QgbmV3TWF4ID0gTWF0aC5yb3VuZChhcmNoLmJhc2VIcCAqICgxICsgKHRyLmxldmVsIC0gMSkgKiAwLjM1KSAqIHRoaXMubW9kaWZpZXJzLnRyb29wSHBNdWx0KTtcbiAgICAgIGlmIChuZXdNYXggPiB0ci5tYXhIcCkge1xuICAgICAgICB0ci5ocCArPSBuZXdNYXggLSB0ci5tYXhIcDtcbiAgICAgICAgdHIubWF4SHAgPSBuZXdNYXg7XG4gICAgICB9XG4gICAgfVxuICAgIGNvbnN0IG5vZGUgPSB0aGlzLmdldEN1cnJlbnROb2RlKCk7XG4gICAgaWYgKG5vZGUubmV4dElkcy5sZW5ndGggPT09IDEpIHtcbiAgICAgIHRoaXMuZW50ZXJOb2RlKG5vZGUubmV4dElkc1swXSk7XG4gICAgfSBlbHNlIGlmIChub2RlLm5leHRJZHMubGVuZ3RoID4gMSkge1xuICAgICAgY29uc3QgbmV4dE5vZGVzID0gbm9kZS5uZXh0SWRzLm1hcCgoaWQpID0+IENIQVBURVJfTk9ERVNbaWRdKS5maWx0ZXIoQm9vbGVhbik7XG4gICAgICB0aGlzLmNiLm9uT2ZmZXJSb3V0ZShuZXh0Tm9kZXMpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmNiLm9uR2FtZU92ZXIodHJ1ZSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGdldEFjdGl2ZUJ1aWxkc1N1bW1hcnkoKTogUmVjb3JkPHN0cmluZywgbnVtYmVyPiB7XG4gICAgY29uc3QgY291bnRzOiBSZWNvcmQ8c3RyaW5nLCBudW1iZXI+ID0ge307XG4gICAgZm9yIChjb25zdCB1IG9mIHRoaXMuYWN0aXZlVXBncmFkZXMpIHtcbiAgICAgIGNvdW50c1t1LmJ1aWxkXSA9IChjb3VudHNbdS5idWlsZF0gfHwgMCkgKyAxO1xuICAgIH1cbiAgICByZXR1cm4gY291bnRzO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgRUxFTUVOVFMgfSBmcm9tICcuLi9kYXRhL2NvbnRlbnQnO1xuaW1wb3J0IHsgR2VtQ29sb3IgfSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBFbmVyZ3lPcmIge1xuICBwaGFzZTogJ3RvX3NraWxsJyB8ICd0b19oZXJvJztcbiAgY29sb3I6IEdlbUNvbG9yO1xuICBzeDogbnVtYmVyO1xuICBzeTogbnVtYmVyO1xuICBjeDogbnVtYmVyO1xuICBjeTogbnVtYmVyO1xuICB0eDogbnVtYmVyO1xuICB0eTogbnVtYmVyO1xuICBkZWxheTogbnVtYmVyO1xuICBwcm9ncmVzczogbnVtYmVyO1xuICBkdXJhdGlvbjogbnVtYmVyO1xuICB0cmFpbDogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9W107XG4gIHNwYXduSGVyb0JlYW06IGJvb2xlYW47XG59XG5cbmludGVyZmFjZSBMaW5rU3Bhcmsge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgY29sb3I6IHN0cmluZztcbiAgc2l6ZTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIEVuZXJneUxpbmtGWCB7XG4gIHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgcHJpdmF0ZSB3aWR0aCA9IDEyODA7XG4gIHByaXZhdGUgaGVpZ2h0ID0gNzIwO1xuICBwcml2YXRlIG9yYnM6IEVuZXJneU9yYltdID0gW107XG4gIHByaXZhdGUgc3BhcmtzOiBMaW5rU3BhcmtbXSA9IFtdO1xuXG4gIGNvbnN0cnVjdG9yKGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQpIHtcbiAgICB0aGlzLmNhbnZhcyA9IGNhbnZhcztcbiAgICBjb25zdCBjdHggPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIWN0eCkgdGhyb3cgbmV3IEVycm9yKCcyRCBjb250ZXh0IHVuYXZhaWxhYmxlIGZvciBmeC1vdmVybGF5LWNhbnZhcycpO1xuICAgIHRoaXMuY3R4ID0gY3R4O1xuICAgIHRoaXMucmVzaXplKCk7XG4gIH1cblxuICBwdWJsaWMgcmVzaXplKCk6IHZvaWQge1xuICAgIGNvbnN0IHBhcmVudCA9IHRoaXMuY2FudmFzLnBhcmVudEVsZW1lbnQ7XG4gICAgY29uc3QgdyA9IE1hdGgubWF4KDI0MCwgcGFyZW50Py5jbGllbnRXaWR0aCB8fCB3aW5kb3cuaW5uZXJXaWR0aCk7XG4gICAgY29uc3QgaCA9IE1hdGgubWF4KDI0MCwgcGFyZW50Py5jbGllbnRIZWlnaHQgfHwgd2luZG93LmlubmVySGVpZ2h0KTtcbiAgICBjb25zdCBkcHIgPSBNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKTtcbiAgICB0aGlzLndpZHRoID0gdztcbiAgICB0aGlzLmhlaWdodCA9IGg7XG4gICAgdGhpcy5jYW52YXMuc3R5bGUud2lkdGggPSBgJHt3fXB4YDtcbiAgICB0aGlzLmNhbnZhcy5zdHlsZS5oZWlnaHQgPSBgJHtofXB4YDtcbiAgICB0aGlzLmNhbnZhcy53aWR0aCA9IE1hdGgucm91bmQodyAqIGRwcik7XG4gICAgdGhpcy5jYW52YXMuaGVpZ2h0ID0gTWF0aC5yb3VuZChoICogZHByKTtcbiAgICB0aGlzLmN0eC5zZXRUcmFuc2Zvcm0oZHByLCAwLCAwLCBkcHIsIDAsIDApO1xuICB9XG5cbiAgcHVibGljIHNwYXduTWF0Y2hMaW5rcyhcbiAgICBvcmlnaW5zOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyOyBjb2xvcjogR2VtQ29sb3IgfVtdLFxuICAgIGJvYXJkQ2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCxcbiAgICBnZXRTa2lsbFRhcmdldDogKGNvbG9yOiBHZW1Db2xvcikgPT4geyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHwgbnVsbCxcbiAgICBnZXRIZXJvVGFyZ2V0OiAoKSA9PiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0sXG4gICAgb25BcnJpdmVTa2lsbD86IChjb2xvcjogR2VtQ29sb3IpID0+IHZvaWQsXG4gICAgb25BcnJpdmVIZXJvPzogKGNvbG9yOiBHZW1Db2xvcikgPT4gdm9pZFxuICApOiB2b2lkIHtcbiAgICBjb25zdCByZWN0ID0gYm9hcmRDYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgaWYgKHJlY3Qud2lkdGggPD0gMCB8fCByZWN0LmhlaWdodCA8PSAwKSByZXR1cm47XG5cbiAgICBjb25zdCBzY2FsZVggPSByZWN0LndpZHRoIC8gKHBhcnNlRmxvYXQoYm9hcmRDYW52YXMuc3R5bGUud2lkdGgpIHx8IHJlY3Qud2lkdGgpO1xuICAgIGNvbnN0IHNjYWxlWSA9IHJlY3QuaGVpZ2h0IC8gKHBhcnNlRmxvYXQoYm9hcmRDYW52YXMuc3R5bGUuaGVpZ2h0KSB8fCByZWN0LmhlaWdodCk7XG4gICAgY29uc3QgYm9hcmRDZW50ZXJYID0gcmVjdC5sZWZ0ICsgcmVjdC53aWR0aCAqIDAuNTtcbiAgICBjb25zdCBoZXJvUG9zID0gZ2V0SGVyb1RhcmdldCgpO1xuXG4gICAgLy8gTGltaXQgaGVybyBiZWFtIHNwYXducyBwZXIgY29sb3Igc28gbGFyZ2UgY2FzY2FkZXMgc3RheSBjcmlzcCBhbmQgbGVnaWJsZVxuICAgIGNvbnN0IGhlcm9CZWFtUXVvdGEgPSBuZXcgTWFwPEdlbUNvbG9yLCBudW1iZXI+KCk7XG5cbiAgICBvcmlnaW5zLmZvckVhY2goKG9yaWdpbiwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBzeCA9IHJlY3QubGVmdCArIG9yaWdpbi54ICogc2NhbGVYO1xuICAgICAgY29uc3Qgc3kgPSByZWN0LnRvcCArIG9yaWdpbi55ICogc2NhbGVZO1xuICAgICAgY29uc3Qgc2tpbGxQb3MgPSBnZXRTa2lsbFRhcmdldChvcmlnaW4uY29sb3IpID8/IGhlcm9Qb3M7XG4gICAgICBjb25zdCBkeCA9IHN4IC0gYm9hcmRDZW50ZXJYO1xuICAgICAgY29uc3QgY3ggPSAoc3ggKyBza2lsbFBvcy54KSAqIDAuNSArIGR4ICogMC4yNTtcbiAgICAgIGNvbnN0IGN5ID0gKHN5ICsgc2tpbGxQb3MueSkgKiAwLjUgLSAyODtcblxuICAgICAgY29uc3QgY291bnRGb3JDb2xvciA9IGhlcm9CZWFtUXVvdGEuZ2V0KG9yaWdpbi5jb2xvcikgPz8gMDtcbiAgICAgIGNvbnN0IHNwYXduSGVyb0JlYW0gPSBjb3VudEZvckNvbG9yIDwgMjtcbiAgICAgIGlmIChzcGF3bkhlcm9CZWFtKSB7XG4gICAgICAgIGhlcm9CZWFtUXVvdGEuc2V0KG9yaWdpbi5jb2xvciwgY291bnRGb3JDb2xvciArIDEpO1xuICAgICAgICBjb25zdCBtaWRYID0gKHNraWxsUG9zLnggKyBoZXJvUG9zLngpICogMC41ICsgKHNraWxsUG9zLnggPCBoZXJvUG9zLnggPyAtMjYgOiAyNik7XG4gICAgICAgIGNvbnN0IG1pZFkgPSAoc2tpbGxQb3MueSArIGhlcm9Qb3MueSkgKiAwLjUgLSAxMjtcbiAgICAgICAgdGhpcy5vcmJzLnB1c2goe1xuICAgICAgICAgIHBoYXNlOiAndG9faGVybycsXG4gICAgICAgICAgY29sb3I6IG9yaWdpbi5jb2xvcixcbiAgICAgICAgICBzeDogc2tpbGxQb3MueCxcbiAgICAgICAgICBzeTogc2tpbGxQb3MueSxcbiAgICAgICAgICBjeDogbWlkWCxcbiAgICAgICAgICBjeTogbWlkWSxcbiAgICAgICAgICB0eDogaGVyb1Bvcy54LFxuICAgICAgICAgIHR5OiBoZXJvUG9zLnksXG4gICAgICAgICAgZGVsYXk6IDAuMDggKyBpZHggKiAwLjAzLFxuICAgICAgICAgIHByb2dyZXNzOiAwLFxuICAgICAgICAgIGR1cmF0aW9uOiAwLjIyLFxuICAgICAgICAgIHRyYWlsOiBbXSxcbiAgICAgICAgICBzcGF3bkhlcm9CZWFtOiBmYWxzZSxcbiAgICAgICAgfSk7XG4gICAgICB9XG5cbiAgICAgIHRoaXMub3Jicy5wdXNoKHtcbiAgICAgICAgcGhhc2U6ICd0b19za2lsbCcsXG4gICAgICAgIGNvbG9yOiBvcmlnaW4uY29sb3IsXG4gICAgICAgIHN4LFxuICAgICAgICBzeSxcbiAgICAgICAgY3gsXG4gICAgICAgIGN5LFxuICAgICAgICB0eDogc2tpbGxQb3MueCxcbiAgICAgICAgdHk6IHNraWxsUG9zLnksXG4gICAgICAgIGRlbGF5OiBpZHggKiAwLjAyLFxuICAgICAgICBwcm9ncmVzczogMCxcbiAgICAgICAgZHVyYXRpb246IDAuMjIsXG4gICAgICAgIHRyYWlsOiBbXSxcbiAgICAgICAgc3Bhd25IZXJvQmVhbTogZmFsc2UsXG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMub25BcnJpdmVTa2lsbENiID0gb25BcnJpdmVTa2lsbDtcbiAgICB0aGlzLm9uQXJyaXZlSGVyb0NiID0gb25BcnJpdmVIZXJvO1xuICAgIHRoaXMuZ2V0SGVyb1RhcmdldEZuID0gZ2V0SGVyb1RhcmdldDtcbiAgfVxuXG4gIHByaXZhdGUgb25BcnJpdmVTa2lsbENiPzogKGNvbG9yOiBHZW1Db2xvcikgPT4gdm9pZDtcbiAgcHJpdmF0ZSBvbkFycml2ZUhlcm9DYj86IChjb2xvcjogR2VtQ29sb3IpID0+IHZvaWQ7XG4gIHByaXZhdGUgZ2V0SGVyb1RhcmdldEZuPzogKCkgPT4geyB4OiBudW1iZXI7IHk6IG51bWJlciB9O1xuXG4gIHByaXZhdGUgc3Bhd25CdXJzdCh4OiBudW1iZXIsIHk6IG51bWJlciwgY29sb3JIZXg6IHN0cmluZywgY291bnQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgYW5nID0gKE1hdGguUEkgKiAyICogaSkgLyBjb3VudCArIE1hdGgucmFuZG9tKCkgKiAwLjU7XG4gICAgICBjb25zdCBzcGQgPSA0NSArIE1hdGgucmFuZG9tKCkgKiA4NTtcbiAgICAgIHRoaXMuc3BhcmtzLnB1c2goe1xuICAgICAgICB4LFxuICAgICAgICB5LFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nKSAqIHNwZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGFuZykgKiBzcGQgLSAxOCxcbiAgICAgICAgY29sb3I6IGNvbG9ySGV4LFxuICAgICAgICBzaXplOiAyLjIgKyBNYXRoLnJhbmRvbSgpICogMi4yLFxuICAgICAgICBsaWZlOiAwLjI4LFxuICAgICAgICBtYXhMaWZlOiAwLjI4LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBldmFsUXVhZChvcmI6IEVuZXJneU9yYiwgdDogbnVtYmVyKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICBjb25zdCB1ID0gMSAtIHQ7XG4gICAgcmV0dXJuIHtcbiAgICAgIHg6IHUgKiB1ICogb3JiLnN4ICsgMiAqIHUgKiB0ICogb3JiLmN4ICsgdCAqIHQgKiBvcmIudHgsXG4gICAgICB5OiB1ICogdSAqIG9yYi5zeSArIDIgKiB1ICogdCAqIG9yYi5jeSArIHQgKiB0ICogb3JiLnR5LFxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gdGhpcy5vcmJzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBvcmIgPSB0aGlzLm9yYnNbaV07XG4gICAgICBpZiAob3JiLmRlbGF5ID4gMCkge1xuICAgICAgICBvcmIuZGVsYXkgLT0gZHQ7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICBpZiAob3JiLnBoYXNlID09PSAndG9faGVybycgJiYgdGhpcy5nZXRIZXJvVGFyZ2V0Rm4pIHtcbiAgICAgICAgY29uc3QgaHAgPSB0aGlzLmdldEhlcm9UYXJnZXRGbigpO1xuICAgICAgICBvcmIudHggPSBocC54O1xuICAgICAgICBvcmIudHkgPSBocC55O1xuICAgICAgfVxuXG4gICAgICBvcmIucHJvZ3Jlc3MgKz0gZHQgLyBvcmIuZHVyYXRpb247XG4gICAgICBjb25zdCB0ID0gTWF0aC5taW4oMSwgb3JiLnByb2dyZXNzKTtcbiAgICAgIGNvbnN0IGVhc2UgPSAxIC0gTWF0aC5wb3coMSAtIHQsIDIpO1xuICAgICAgY29uc3QgcG9zID0gdGhpcy5ldmFsUXVhZChvcmIsIGVhc2UpO1xuICAgICAgb3JiLnRyYWlsLnB1c2gocG9zKTtcbiAgICAgIGlmIChvcmIudHJhaWwubGVuZ3RoID4gOSkgb3JiLnRyYWlsLnNoaWZ0KCk7XG5cbiAgICAgIGlmIChvcmIucHJvZ3Jlc3MgPj0gMSkge1xuICAgICAgICBjb25zdCBoZXggPSBFTEVNRU5UU1tvcmIuY29sb3JdLmdsb3dIZXg7XG4gICAgICAgIGlmIChvcmIucGhhc2UgPT09ICd0b19za2lsbCcpIHtcbiAgICAgICAgICB0aGlzLnNwYXduQnVyc3Qob3JiLnR4LCBvcmIudHksIGhleCwgNSk7XG4gICAgICAgICAgdGhpcy5vbkFycml2ZVNraWxsQ2I/LihvcmIuY29sb3IpO1xuXG4gICAgICAgICAgaWYgKG9yYi5zcGF3bkhlcm9CZWFtICYmIHRoaXMuZ2V0SGVyb1RhcmdldEZuKSB7XG4gICAgICAgICAgICBjb25zdCBoZXJvID0gdGhpcy5nZXRIZXJvVGFyZ2V0Rm4oKTtcbiAgICAgICAgICAgIGNvbnN0IG1pZFggPSAob3JiLnR4ICsgaGVyby54KSAqIDAuNSArIChvcmIudHggPCBoZXJvLnggPyAtMjIgOiAyMik7XG4gICAgICAgICAgICBjb25zdCBtaWRZID0gKG9yYi50eSArIGhlcm8ueSkgKiAwLjU7XG4gICAgICAgICAgICB0aGlzLm9yYnMucHVzaCh7XG4gICAgICAgICAgICAgIHBoYXNlOiAndG9faGVybycsXG4gICAgICAgICAgICAgIGNvbG9yOiBvcmIuY29sb3IsXG4gICAgICAgICAgICAgIHN4OiBvcmIudHgsXG4gICAgICAgICAgICAgIHN5OiBvcmIudHksXG4gICAgICAgICAgICAgIGN4OiBtaWRYLFxuICAgICAgICAgICAgICBjeTogbWlkWSxcbiAgICAgICAgICAgICAgdHg6IGhlcm8ueCxcbiAgICAgICAgICAgICAgdHk6IGhlcm8ueSxcbiAgICAgICAgICAgICAgZGVsYXk6IDAsXG4gICAgICAgICAgICAgIHByb2dyZXNzOiAwLFxuICAgICAgICAgICAgICBkdXJhdGlvbjogMC4xOSxcbiAgICAgICAgICAgICAgdHJhaWw6IFt7IHg6IG9yYi50eCwgeTogb3JiLnR5IH1dLFxuICAgICAgICAgICAgICBzcGF3bkhlcm9CZWFtOiBmYWxzZSxcbiAgICAgICAgICAgIH0pO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLnNwYXduQnVyc3Qob3JiLnR4LCBvcmIudHksIGhleCwgNyk7XG4gICAgICAgICAgdGhpcy5vbkFycml2ZUhlcm9DYj8uKG9yYi5jb2xvcik7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5vcmJzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5zcGFya3MubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHMgPSB0aGlzLnNwYXJrc1tpXTtcbiAgICAgIHMueCArPSBzLnZ4ICogZHQ7XG4gICAgICBzLnkgKz0gcy52eSAqIGR0O1xuICAgICAgcy52eCAqPSAwLjk0O1xuICAgICAgcy52eSAqPSAwLjk0O1xuICAgICAgcy5saWZlIC09IGR0O1xuICAgICAgaWYgKHMubGlmZSA8PSAwKSB0aGlzLnNwYXJrcy5zcGxpY2UoaSwgMSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHJlbmRlcigpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjdHguY2xlYXJSZWN0KDAsIDAsIHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0KTtcbiAgICBpZiAodGhpcy5vcmJzLmxlbmd0aCA9PT0gMCAmJiB0aGlzLnNwYXJrcy5sZW5ndGggPT09IDApIHJldHVybjtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4Lmdsb2JhbENvbXBvc2l0ZU9wZXJhdGlvbiA9ICdsaWdodGVyJztcblxuICAgIGZvciAoY29uc3Qgb3JiIG9mIHRoaXMub3Jicykge1xuICAgICAgaWYgKG9yYi5kZWxheSA+IDAgfHwgb3JiLnRyYWlsLmxlbmd0aCA9PT0gMCkgY29udGludWU7XG4gICAgICBjb25zdCBtZXRhID0gRUxFTUVOVFNbb3JiLmNvbG9yXTtcblxuICAgICAgLy8gVGFwZXJlZCBnbG93aW5nIHJpYmJvbiB0cmFpbFxuICAgICAgaWYgKG9yYi50cmFpbC5sZW5ndGggPj0gMikge1xuICAgICAgICBmb3IgKGxldCBpID0gMTsgaSA8IG9yYi50cmFpbC5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIGNvbnN0IHAwID0gb3JiLnRyYWlsW2kgLSAxXTtcbiAgICAgICAgICBjb25zdCBwMSA9IG9yYi50cmFpbFtpXTtcbiAgICAgICAgICBjb25zdCByYXRpbyA9IGkgLyBvcmIudHJhaWwubGVuZ3RoO1xuICAgICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IG1ldGEuZ2xvd0hleDtcbiAgICAgICAgICBjdHguZ2xvYmFsQWxwaGEgPSByYXRpbyAqIDAuNzI7XG4gICAgICAgICAgY3R4LmxpbmVXaWR0aCA9IChvcmIucGhhc2UgPT09ICd0b19oZXJvJyA/IDYuNSA6IDUuMikgKiByYXRpbztcbiAgICAgICAgICBjdHgubGluZUNhcCA9ICdyb3VuZCc7XG4gICAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICAgIGN0eC5tb3ZlVG8ocDAueCwgcDAueSk7XG4gICAgICAgICAgY3R4LmxpbmVUbyhwMS54LCBwMS55KTtcbiAgICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgY29uc3QgaGVhZCA9IG9yYi50cmFpbFtvcmIudHJhaWwubGVuZ3RoIC0gMV07XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSAwLjg1O1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IG1ldGEuZ2xvd0hleDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoaGVhZC54LCBoZWFkLnksIG9yYi5waGFzZSA9PT0gJ3RvX2hlcm8nID8gNyA6IDUuNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gMTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZmZmZic7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGhlYWQueCwgaGVhZC55LCBvcmIucGhhc2UgPT09ICd0b19oZXJvJyA/IDMuNCA6IDIuNiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG5cbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zcGFya3MpIHtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IE1hdGgubWF4KDAsIHMubGlmZSAvIHMubWF4TGlmZSk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gcy5jb2xvcjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocy54LCBzLnksIHMuc2l6ZSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgRUxFTUVOVFMsIEdFTV9DT0xPUlMgfSBmcm9tICcuLi9kYXRhL2NvbnRlbnQnO1xuaW1wb3J0IHsgR2VtQ2VsbCwgR2VtQ29sb3IsIE1hdGNoUmVzb2x1dGlvbiwgU3BlY2lhbFR5cGUgfSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQgeyBBdWRpb1N5c3RlbSB9IGZyb20gJy4vYXVkaW8nO1xuXG5leHBvcnQgY29uc3QgR1JJRF9TSVpFID0gNztcblxudHlwZSBCb2FyZFBoYXNlID0gJ2lkbGUnIHwgJ3N3YXBwaW5nJyB8ICdyZXZlcnRpbmcnIHwgJ2NsZWFyaW5nJyB8ICdmYWxsaW5nJyB8ICdyZXNodWZmbGluZyc7XG5cbmludGVyZmFjZSBQYXJ0aWNsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBjb2xvcjogc3RyaW5nO1xuICBzaXplOiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgQm9hcmRCYW5uZXIge1xuICB0ZXh0OiBzdHJpbmc7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICBjb2xvcjogc3RyaW5nO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIEJlYW1FZmZlY3Qge1xuICB4MTogbnVtYmVyO1xuICB5MTogbnVtYmVyO1xuICB4MjogbnVtYmVyO1xuICB5MjogbnVtYmVyO1xuICBjb2xvcjogc3RyaW5nO1xuICB3aWR0aDogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIE1hdGNoM0JvYXJkIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIGF1ZGlvOiBBdWRpb1N5c3RlbTtcbiAgcHJpdmF0ZSBvblJlc29sdmU6IChyZXM6IE1hdGNoUmVzb2x1dGlvbiwgb3JpZ2luczogeyB4OiBudW1iZXI7IHk6IG51bWJlcjsgY29sb3I6IEdlbUNvbG9yIH1bXSkgPT4gdm9pZDtcblxuICBwcml2YXRlIGdyaWQ6IChHZW1DZWxsIHwgbnVsbClbXVtdID0gW107XG4gIHByaXZhdGUgbmV4dElkID0gMTtcbiAgcHJpdmF0ZSBwaGFzZTogQm9hcmRQaGFzZSA9ICdpZGxlJztcbiAgcHJpdmF0ZSBwaGFzZVRpbWVyID0gMDtcblxuICBwcml2YXRlIGNlbGxTaXplID0gNTY7XG4gIHByaXZhdGUgcGFkID0gNjtcbiAgcHJpdmF0ZSBib2FyZFB4ID0gNDAwO1xuXG4gIHByaXZhdGUgc2VsZWN0ZWQ6IHsgcjogbnVtYmVyOyBjOiBudW1iZXIgfSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGRyYWdTdGFydDogeyByOiBudW1iZXI7IGM6IG51bWJlcjsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHN3YXBQYWlyOiB7IHIxOiBudW1iZXI7IGMxOiBudW1iZXI7IHIyOiBudW1iZXI7IGMyOiBudW1iZXIgfSB8IG51bGwgPSBudWxsO1xuXG4gIHByaXZhdGUgY29tYm8gPSAwO1xuICBwcml2YXRlIGlkbGVUaW1lciA9IDA7XG4gIHByaXZhdGUgaGludFBhaXI6IFt7IHI6IG51bWJlcjsgYzogbnVtYmVyIH0sIHsgcjogbnVtYmVyOyBjOiBudW1iZXIgfV0gfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBpbnB1dExvY2tlZEV4dGVybmFsID0gZmFsc2U7XG5cbiAgcHJpdmF0ZSBnZW1JbWFnZXMgPSBuZXcgTWFwPEdlbUNvbG9yLCBIVE1MSW1hZ2VFbGVtZW50PigpO1xuICBwcml2YXRlIHBhcnRpY2xlczogUGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIGJhbm5lcnM6IEJvYXJkQmFubmVyW10gPSBbXTtcbiAgcHJpdmF0ZSBiZWFtczogQmVhbUVmZmVjdFtdID0gW107XG5cbiAgcHJpdmF0ZSBwZW5kaW5nQ2xlYXJTZXQgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgcHJpdmF0ZSBwZW5kaW5nU3Bhd25RdWV1ZTogeyByOiBudW1iZXI7IGM6IG51bWJlcjsgY29sb3I6IEdlbUNvbG9yOyBzcGVjaWFsOiBTcGVjaWFsVHlwZSB9W10gPSBbXTtcbiAgcHJpdmF0ZSB0b3RhbFRpbWUgPSAwO1xuXG4gIGNvbnN0cnVjdG9yKFxuICAgIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQsXG4gICAgYXVkaW86IEF1ZGlvU3lzdGVtLFxuICAgIG9uUmVzb2x2ZTogKHJlczogTWF0Y2hSZXNvbHV0aW9uLCBvcmlnaW5zOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyOyBjb2xvcjogR2VtQ29sb3IgfVtdKSA9PiB2b2lkXG4gICkge1xuICAgIHRoaXMuY2FudmFzID0gY2FudmFzO1xuICAgIGNvbnN0IGNvbnRleHQgPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIWNvbnRleHQpIHRocm93IG5ldyBFcnJvcignMkQgY29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgIHRoaXMuY3R4ID0gY29udGV4dDtcbiAgICB0aGlzLmF1ZGlvID0gYXVkaW87XG4gICAgdGhpcy5vblJlc29sdmUgPSBvblJlc29sdmU7XG5cbiAgICB0aGlzLnByZWxvYWRHZW1JbWFnZXMoKTtcbiAgICB0aGlzLmluaXRHcmlkKCk7XG4gICAgdGhpcy5iaW5kSW5wdXQoKTtcbiAgICB0aGlzLnJlc2l6ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBwcmVsb2FkR2VtSW1hZ2VzKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgY29sb3Igb2YgR0VNX0NPTE9SUykge1xuICAgICAgY29uc3QgaW1nID0gbmV3IEltYWdlKCk7XG4gICAgICBpbWcuc3JjID0gRUxFTUVOVFNbY29sb3JdLmljb25QYXRoO1xuICAgICAgdGhpcy5nZW1JbWFnZXMuc2V0KGNvbG9yLCBpbWcpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXRFeHRlcm5hbExvY2sobG9ja2VkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5pbnB1dExvY2tlZEV4dGVybmFsID0gbG9ja2VkO1xuICAgIGlmIChsb2NrZWQpIHtcbiAgICAgIHRoaXMuc2VsZWN0ZWQgPSBudWxsO1xuICAgICAgdGhpcy5kcmFnU3RhcnQgPSBudWxsO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBpc0J1c3koKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMucGhhc2UgIT09ICdpZGxlJztcbiAgfVxuXG4gIHB1YmxpYyByZXNpemUoKTogdm9pZCB7XG4gICAgY29uc3Qgc3RhZ2VDb2wgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhZ2UtY29sdW1uJyk7XG4gICAgY29uc3QgY29sVyA9IHN0YWdlQ29sID8gc3RhZ2VDb2wuY2xpZW50V2lkdGggOiB3aW5kb3cuaW5uZXJXaWR0aDtcbiAgICBjb25zdCBhdmFpbFcgPSBNYXRoLm1heCgyMDAsIE1hdGgubWluKGNvbFcgLSAyOCwgMzkyKSk7XG4gICAgY29uc3QgbWF4QnlIID0gTWF0aC5tYXgoMTk2LCBNYXRoLmZsb29yKHdpbmRvdy5pbm5lckhlaWdodCAqIDAuMzU1KSk7XG4gICAgY29uc3Qgc2lkZSA9IE1hdGguZmxvb3IoTWF0aC5taW4oYXZhaWxXLCBtYXhCeUgpKTtcbiAgICB0aGlzLnBhZCA9IDY7XG4gICAgdGhpcy5jZWxsU2l6ZSA9IE1hdGguZmxvb3IoKHNpZGUgLSB0aGlzLnBhZCAqIDIpIC8gR1JJRF9TSVpFKTtcbiAgICB0aGlzLmJvYXJkUHggPSB0aGlzLmNlbGxTaXplICogR1JJRF9TSVpFICsgdGhpcy5wYWQgKiAyO1xuXG4gICAgY29uc3QgZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgdGhpcy5jYW52YXMuc3R5bGUud2lkdGggPSBgJHt0aGlzLmJvYXJkUHh9cHhgO1xuICAgIHRoaXMuY2FudmFzLnN0eWxlLmhlaWdodCA9IGAke3RoaXMuYm9hcmRQeH1weGA7XG4gICAgdGhpcy5jYW52YXMud2lkdGggPSBNYXRoLnJvdW5kKHRoaXMuYm9hcmRQeCAqIGRwcik7XG4gICAgdGhpcy5jYW52YXMuaGVpZ2h0ID0gTWF0aC5yb3VuZCh0aGlzLmJvYXJkUHggKiBkcHIpO1xuICAgIHRoaXMuY3R4LnNldFRyYW5zZm9ybShkcHIsIDAsIDAsIGRwciwgMCwgMCk7XG5cbiAgICBmb3IgKGxldCByID0gMDsgciA8IEdSSURfU0laRTsgcisrKSB7XG4gICAgICBmb3IgKGxldCBjID0gMDsgYyA8IEdSSURfU0laRTsgYysrKSB7XG4gICAgICAgIGNvbnN0IGNlbGwgPSB0aGlzLmdyaWRbcl0/LltjXTtcbiAgICAgICAgaWYgKGNlbGwpIHtcbiAgICAgICAgICBjb25zdCBwID0gdGhpcy5jZWxsQ2VudGVyKHIsIGMpO1xuICAgICAgICAgIGNlbGwudGFyZ2V0WCA9IHAueDtcbiAgICAgICAgICBjZWxsLnRhcmdldFkgPSBwLnk7XG4gICAgICAgICAgaWYgKHRoaXMucGhhc2UgPT09ICdpZGxlJykge1xuICAgICAgICAgICAgY2VsbC54ID0gcC54O1xuICAgICAgICAgICAgY2VsbC55ID0gcC55O1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY2VsbENlbnRlcihyOiBudW1iZXIsIGM6IG51bWJlcik6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHg6IHRoaXMucGFkICsgYyAqIHRoaXMuY2VsbFNpemUgKyB0aGlzLmNlbGxTaXplICogMC41LFxuICAgICAgeTogdGhpcy5wYWQgKyByICogdGhpcy5jZWxsU2l6ZSArIHRoaXMuY2VsbFNpemUgKiAwLjUsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgcmFuZG9tQ29sb3IoKTogR2VtQ29sb3Ige1xuICAgIHJldHVybiBHRU1fQ09MT1JTW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIEdFTV9DT0xPUlMubGVuZ3RoKV07XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUNlbGwocjogbnVtYmVyLCBjOiBudW1iZXIsIGNvbG9yOiBHZW1Db2xvciwgc3BlY2lhbDogU3BlY2lhbFR5cGUgPSAnbm9uZScsIHNwYXduUm93T2Zmc2V0ID0gMCk6IEdlbUNlbGwge1xuICAgIGNvbnN0IHAgPSB0aGlzLmNlbGxDZW50ZXIociwgYyk7XG4gICAgcmV0dXJuIHtcbiAgICAgIGlkOiB0aGlzLm5leHRJZCsrLFxuICAgICAgY29sb3IsXG4gICAgICBzcGVjaWFsLFxuICAgICAgcm93OiByLFxuICAgICAgY29sOiBjLFxuICAgICAgeDogcC54LFxuICAgICAgeTogcC55IC0gc3Bhd25Sb3dPZmZzZXQgKiB0aGlzLmNlbGxTaXplLFxuICAgICAgdGFyZ2V0WDogcC54LFxuICAgICAgdGFyZ2V0WTogcC55LFxuICAgICAgc2NhbGU6IDEsXG4gICAgICBhbHBoYTogMSxcbiAgICAgIGZsYXNoOiAwLFxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgaW5pdEdyaWQoKTogdm9pZCB7XG4gICAgdGhpcy5ncmlkID0gQXJyYXkuZnJvbSh7IGxlbmd0aDogR1JJRF9TSVpFIH0sICgpID0+IEFycmF5PEdlbUNlbGwgfCBudWxsPihHUklEX1NJWkUpLmZpbGwobnVsbCkpO1xuICAgIGZvciAobGV0IHIgPSAwOyByIDwgR1JJRF9TSVpFOyByKyspIHtcbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgR1JJRF9TSVpFOyBjKyspIHtcbiAgICAgICAgbGV0IGNvbG9yID0gdGhpcy5yYW5kb21Db2xvcigpO1xuICAgICAgICBsZXQgZ3VhcmQgPSAwO1xuICAgICAgICB3aGlsZSAoZ3VhcmQgPCAyNSkge1xuICAgICAgICAgIGNvbnN0IG1hdGNoSCA9IGMgPj0gMiAmJiB0aGlzLmdyaWRbcl1bYyAtIDFdPy5jb2xvciA9PT0gY29sb3IgJiYgdGhpcy5ncmlkW3JdW2MgLSAyXT8uY29sb3IgPT09IGNvbG9yO1xuICAgICAgICAgIGNvbnN0IG1hdGNoViA9IHIgPj0gMiAmJiB0aGlzLmdyaWRbciAtIDFdW2NdPy5jb2xvciA9PT0gY29sb3IgJiYgdGhpcy5ncmlkW3IgLSAyXVtjXT8uY29sb3IgPT09IGNvbG9yO1xuICAgICAgICAgIGlmICghbWF0Y2hIICYmICFtYXRjaFYpIGJyZWFrO1xuICAgICAgICAgIGNvbG9yID0gdGhpcy5yYW5kb21Db2xvcigpO1xuICAgICAgICAgIGd1YXJkKys7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5ncmlkW3JdW2NdID0gdGhpcy5jcmVhdGVDZWxsKHIsIGMsIGNvbG9yKTtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKCF0aGlzLmZpbmRWYWxpZE1vdmUoKSkge1xuICAgICAgdGhpcy5zaHVmZmxlV2l0aG91dE1hdGNoZXMoKTtcbiAgICB9XG4gICAgdGhpcy5waGFzZSA9ICdpZGxlJztcbiAgICB0aGlzLmNvbWJvID0gMDtcbiAgICB0aGlzLmlkbGVUaW1lciA9IDA7XG4gICAgdGhpcy5oaW50UGFpciA9IG51bGw7XG4gIH1cblxuICBwcml2YXRlIGJpbmRJbnB1dCgpOiB2b2lkIHtcbiAgICBjb25zdCBnZXRDZWxsRnJvbVBvaW50ZXIgPSAoZXY6IFBvaW50ZXJFdmVudCk6IHsgcjogbnVtYmVyOyBjOiBudW1iZXI7IGx4OiBudW1iZXI7IGx5OiBudW1iZXIgfSB8IG51bGwgPT4ge1xuICAgICAgY29uc3QgcmVjdCA9IHRoaXMuY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgICAgY29uc3QgbHggPSBldi5jbGllbnRYIC0gcmVjdC5sZWZ0O1xuICAgICAgY29uc3QgbHkgPSBldi5jbGllbnRZIC0gcmVjdC50b3A7XG4gICAgICBjb25zdCBjID0gTWF0aC5mbG9vcigobHggLSB0aGlzLnBhZCkgLyB0aGlzLmNlbGxTaXplKTtcbiAgICAgIGNvbnN0IHIgPSBNYXRoLmZsb29yKChseSAtIHRoaXMucGFkKSAvIHRoaXMuY2VsbFNpemUpO1xuICAgICAgaWYgKHIgPCAwIHx8IHIgPj0gR1JJRF9TSVpFIHx8IGMgPCAwIHx8IGMgPj0gR1JJRF9TSVpFKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiB7IHIsIGMsIGx4LCBseSB9O1xuICAgIH07XG5cbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChldikgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgIGlmICh0aGlzLmlucHV0TG9ja2VkRXh0ZXJuYWwgfHwgdGhpcy5waGFzZSAhPT0gJ2lkbGUnKSByZXR1cm47XG4gICAgICBjb25zdCBoaXQgPSBnZXRDZWxsRnJvbVBvaW50ZXIoZXYpO1xuICAgICAgaWYgKCFoaXQpIHJldHVybjtcblxuICAgICAgdHJ5IHtcbiAgICAgICAgdGhpcy5jYW52YXMuc2V0UG9pbnRlckNhcHR1cmUoZXYucG9pbnRlcklkKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICAvLyBpZ25vcmVcbiAgICAgIH1cblxuICAgICAgaWYgKHRoaXMuc2VsZWN0ZWQpIHtcbiAgICAgICAgY29uc3QgZHIgPSBNYXRoLmFicyh0aGlzLnNlbGVjdGVkLnIgLSBoaXQucik7XG4gICAgICAgIGNvbnN0IGRjID0gTWF0aC5hYnModGhpcy5zZWxlY3RlZC5jIC0gaGl0LmMpO1xuICAgICAgICBpZiAoZHIgKyBkYyA9PT0gMSkge1xuICAgICAgICAgIGNvbnN0IHByZXYgPSB0aGlzLnNlbGVjdGVkO1xuICAgICAgICAgIHRoaXMuc2VsZWN0ZWQgPSBudWxsO1xuICAgICAgICAgIHRoaXMuZHJhZ1N0YXJ0ID0gbnVsbDtcbiAgICAgICAgICB0aGlzLmF0dGVtcHRTd2FwKHByZXYuciwgcHJldi5jLCBoaXQuciwgaGl0LmMpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgICBpZiAoZHIgPT09IDAgJiYgZGMgPT09IDApIHtcbiAgICAgICAgICB0aGlzLnNlbGVjdGVkID0gbnVsbDtcbiAgICAgICAgICB0aGlzLmRyYWdTdGFydCA9IG51bGw7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHRoaXMuc2VsZWN0ZWQgPSB7IHI6IGhpdC5yLCBjOiBoaXQuYyB9O1xuICAgICAgdGhpcy5kcmFnU3RhcnQgPSB7IHI6IGhpdC5yLCBjOiBoaXQuYywgeDogaGl0Lmx4LCB5OiBoaXQubHkgfTtcbiAgICAgIHRoaXMuaWRsZVRpbWVyID0gMDtcbiAgICAgIHRoaXMuaGludFBhaXIgPSBudWxsO1xuICAgIH0pO1xuXG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcm1vdmUnLCAoZXYpID0+IHtcbiAgICAgIGlmICh0aGlzLmlucHV0TG9ja2VkRXh0ZXJuYWwgfHwgdGhpcy5waGFzZSAhPT0gJ2lkbGUnIHx8ICF0aGlzLmRyYWdTdGFydCkgcmV0dXJuO1xuICAgICAgY29uc3QgcmVjdCA9IHRoaXMuY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgICAgY29uc3QgbHggPSBldi5jbGllbnRYIC0gcmVjdC5sZWZ0O1xuICAgICAgY29uc3QgbHkgPSBldi5jbGllbnRZIC0gcmVjdC50b3A7XG4gICAgICBjb25zdCBkeCA9IGx4IC0gdGhpcy5kcmFnU3RhcnQueDtcbiAgICAgIGNvbnN0IGR5ID0gbHkgLSB0aGlzLmRyYWdTdGFydC55O1xuICAgICAgY29uc3QgdGhyZXNob2xkID0gTWF0aC5tYXgoMTYsIHRoaXMuY2VsbFNpemUgKiAwLjM0KTtcbiAgICAgIGlmIChNYXRoLmh5cG90KGR4LCBkeSkgPj0gdGhyZXNob2xkKSB7XG4gICAgICAgIGxldCBuciA9IHRoaXMuZHJhZ1N0YXJ0LnI7XG4gICAgICAgIGxldCBuYyA9IHRoaXMuZHJhZ1N0YXJ0LmM7XG4gICAgICAgIGlmIChNYXRoLmFicyhkeCkgPiBNYXRoLmFicyhkeSkpIG5jICs9IGR4ID4gMCA/IDEgOiAtMTtcbiAgICAgICAgZWxzZSBuciArPSBkeSA+IDAgPyAxIDogLTE7XG5cbiAgICAgICAgY29uc3Qgc3IgPSB0aGlzLmRyYWdTdGFydC5yO1xuICAgICAgICBjb25zdCBzYyA9IHRoaXMuZHJhZ1N0YXJ0LmM7XG4gICAgICAgIHRoaXMuZHJhZ1N0YXJ0ID0gbnVsbDtcbiAgICAgICAgdGhpcy5zZWxlY3RlZCA9IG51bGw7XG4gICAgICAgIGlmIChuciA+PSAwICYmIG5yIDwgR1JJRF9TSVpFICYmIG5jID49IDAgJiYgbmMgPCBHUklEX1NJWkUpIHtcbiAgICAgICAgICB0aGlzLmF0dGVtcHRTd2FwKHNyLCBzYywgbnIsIG5jKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuXG4gICAgY29uc3QgZW5kRHJhZyA9ICgpID0+IHtcbiAgICAgIHRoaXMuZHJhZ1N0YXJ0ID0gbnVsbDtcbiAgICB9O1xuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJ1cCcsIGVuZERyYWcpO1xuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJjYW5jZWwnLCBlbmREcmFnKTtcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VySGludE1vdmUoKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMucGhhc2UgIT09ICdpZGxlJyB8fCB0aGlzLmlucHV0TG9ja2VkRXh0ZXJuYWwpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBtdiA9IHRoaXMuZmluZFZhbGlkTW92ZSgpO1xuICAgIGlmICghbXYpIHJldHVybiBmYWxzZTtcbiAgICB0aGlzLmF0dGVtcHRTd2FwKG12WzBdLnIsIG12WzBdLmMsIG12WzFdLnIsIG12WzFdLmMpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHJpdmF0ZSBhdHRlbXB0U3dhcChyMTogbnVtYmVyLCBjMTogbnVtYmVyLCByMjogbnVtYmVyLCBjMjogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgYSA9IHRoaXMuZ3JpZFtyMV0/LltjMV07XG4gICAgY29uc3QgYiA9IHRoaXMuZ3JpZFtyMl0/LltjMl07XG4gICAgaWYgKCFhIHx8ICFiKSByZXR1cm47XG5cbiAgICB0aGlzLmF1ZGlvLnBsYXlTd2FwKCk7XG4gICAgdGhpcy5zd2FwQ2VsbHNJbkdyaWQocjEsIGMxLCByMiwgYzIpO1xuICAgIHRoaXMuc3dhcFBhaXIgPSB7IHIxLCBjMSwgcjIsIGMyIH07XG4gICAgdGhpcy5waGFzZSA9ICdzd2FwcGluZyc7XG4gICAgdGhpcy5waGFzZVRpbWVyID0gMC4xNDtcbiAgICB0aGlzLmNvbWJvID0gMDtcbiAgICB0aGlzLmlkbGVUaW1lciA9IDA7XG4gICAgdGhpcy5oaW50UGFpciA9IG51bGw7XG4gIH1cblxuICBwcml2YXRlIHN3YXBDZWxsc0luR3JpZChyMTogbnVtYmVyLCBjMTogbnVtYmVyLCByMjogbnVtYmVyLCBjMjogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgYSA9IHRoaXMuZ3JpZFtyMV1bYzFdO1xuICAgIGNvbnN0IGIgPSB0aGlzLmdyaWRbcjJdW2MyXTtcbiAgICB0aGlzLmdyaWRbcjFdW2MxXSA9IGI7XG4gICAgdGhpcy5ncmlkW3IyXVtjMl0gPSBhO1xuICAgIGlmIChhKSB7XG4gICAgICBhLnJvdyA9IHIyO1xuICAgICAgYS5jb2wgPSBjMjtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLmNlbGxDZW50ZXIocjIsIGMyKTtcbiAgICAgIGEudGFyZ2V0WCA9IHAueDtcbiAgICAgIGEudGFyZ2V0WSA9IHAueTtcbiAgICB9XG4gICAgaWYgKGIpIHtcbiAgICAgIGIucm93ID0gcjE7XG4gICAgICBiLmNvbCA9IGMxO1xuICAgICAgY29uc3QgcCA9IHRoaXMuY2VsbENlbnRlcihyMSwgYzEpO1xuICAgICAgYi50YXJnZXRYID0gcC54O1xuICAgICAgYi50YXJnZXRZID0gcC55O1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY2hlY2tBZnRlclN3YXAoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnN3YXBQYWlyKSByZXR1cm47XG4gICAgY29uc3QgeyByMSwgYzEsIHIyLCBjMiB9ID0gdGhpcy5zd2FwUGFpcjtcbiAgICBjb25zdCBhID0gdGhpcy5ncmlkW3IxXVtjMV07XG4gICAgY29uc3QgYiA9IHRoaXMuZ3JpZFtyMl1bYzJdO1xuXG4gICAgLy8gU3BlY2lhbCBjYXNlOiBTd2FwcGluZyBhIFx1NzA3NVx1NjgzOCAoY29yZSkgd2l0aCBBTlkgZ2VtIHRyaWdnZXJzIGNvbG9yLXdpcGUhXG4gICAgaWYgKGEgJiYgYiAmJiAoYS5zcGVjaWFsID09PSAnY29yZScgfHwgYi5zcGVjaWFsID09PSAnY29yZScpKSB7XG4gICAgICB0aGlzLmNvbWJvID0gMTtcbiAgICAgIGNvbnN0IGNsZWFyU2V0ID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gICAgICBjb25zdCBzcGVjaWFsVHJpZ2dlcnM6IHsgY29sb3I6IEdlbUNvbG9yOyB0eXBlOiBTcGVjaWFsVHlwZTsgcm93OiBudW1iZXI7IGNvbDogbnVtYmVyIH1bXSA9IFtdO1xuXG4gICAgICBpZiAoYS5zcGVjaWFsID09PSAnY29yZScgJiYgYi5zcGVjaWFsID09PSAnY29yZScpIHtcbiAgICAgICAgZm9yIChsZXQgciA9IDA7IHIgPCBHUklEX1NJWkU7IHIrKykge1xuICAgICAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgR1JJRF9TSVpFOyBjKyspIGNsZWFyU2V0LmFkZChgJHtyfSwke2N9YCk7XG4gICAgICAgIH1cbiAgICAgICAgc3BlY2lhbFRyaWdnZXJzLnB1c2goeyBjb2xvcjogJ3NwaXJpdCcsIHR5cGU6ICdjb3JlJywgcm93OiByMSwgY29sOiBjMSB9KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IGNvcmVDZWxsID0gYS5zcGVjaWFsID09PSAnY29yZScgPyBhIDogYjtcbiAgICAgICAgY29uc3Qgb3RoZXJDZWxsID0gYS5zcGVjaWFsID09PSAnY29yZScgPyBiIDogYTtcbiAgICAgICAgY2xlYXJTZXQuYWRkKGAke2NvcmVDZWxsLnJvd30sJHtjb3JlQ2VsbC5jb2x9YCk7XG4gICAgICAgIHNwZWNpYWxUcmlnZ2Vycy5wdXNoKHsgY29sb3I6IG90aGVyQ2VsbC5jb2xvciwgdHlwZTogJ2NvcmUnLCByb3c6IGNvcmVDZWxsLnJvdywgY29sOiBjb3JlQ2VsbC5jb2wgfSk7XG4gICAgICAgIGZvciAobGV0IHIgPSAwOyByIDwgR1JJRF9TSVpFOyByKyspIHtcbiAgICAgICAgICBmb3IgKGxldCBjID0gMDsgYyA8IEdSSURfU0laRTsgYysrKSB7XG4gICAgICAgICAgICBpZiAodGhpcy5ncmlkW3JdW2NdPy5jb2xvciA9PT0gb3RoZXJDZWxsLmNvbG9yKSB7XG4gICAgICAgICAgICAgIGNsZWFyU2V0LmFkZChgJHtyfSwke2N9YCk7XG4gICAgICAgICAgICAgIGNvbnN0IHAxID0gdGhpcy5jZWxsQ2VudGVyKGNvcmVDZWxsLnJvdywgY29yZUNlbGwuY29sKTtcbiAgICAgICAgICAgICAgY29uc3QgcDIgPSB0aGlzLmNlbGxDZW50ZXIociwgYyk7XG4gICAgICAgICAgICAgIHRoaXMuYmVhbXMucHVzaCh7XG4gICAgICAgICAgICAgICAgeDE6IHAxLngsXG4gICAgICAgICAgICAgICAgeTE6IHAxLnksXG4gICAgICAgICAgICAgICAgeDI6IHAyLngsXG4gICAgICAgICAgICAgICAgeTI6IHAyLnksXG4gICAgICAgICAgICAgICAgY29sb3I6IEVMRU1FTlRTW290aGVyQ2VsbC5jb2xvcl0uZ2xvd0hleCxcbiAgICAgICAgICAgICAgICB3aWR0aDogNCxcbiAgICAgICAgICAgICAgICBsaWZlOiAwLjI1LFxuICAgICAgICAgICAgICAgIG1heExpZmU6IDAuMjUsXG4gICAgICAgICAgICAgIH0pO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgdGhpcy5zd2FwUGFpciA9IG51bGw7XG4gICAgICB0aGlzLmJlZ2luQ2xlYXIoY2xlYXJTZXQsIFtdLCBzcGVjaWFsVHJpZ2dlcnMpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IG1hdGNoZXMgPSB0aGlzLmZpbmRNYXRjaGVzKHRoaXMuc3dhcFBhaXIpO1xuICAgIGlmIChtYXRjaGVzLmNsZWFyU2V0LnNpemUgPT09IDApIHtcbiAgICAgIC8vIEludmFsaWQgc3dhcCAtPiBib3VuY2UgYmFja1xuICAgICAgdGhpcy5hdWRpby5wbGF5SW52YWxpZCgpO1xuICAgICAgdGhpcy5zd2FwQ2VsbHNJbkdyaWQocjEsIGMxLCByMiwgYzIpO1xuICAgICAgdGhpcy5zd2FwUGFpciA9IG51bGw7XG4gICAgICB0aGlzLnBoYXNlID0gJ3JldmVydGluZyc7XG4gICAgICB0aGlzLnBoYXNlVGltZXIgPSAwLjE0O1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMuc3dhcFBhaXIgPSBudWxsO1xuICAgIHRoaXMuY29tYm8gPSAxO1xuICAgIHRoaXMuYmVnaW5DbGVhcihtYXRjaGVzLmNsZWFyU2V0LCBtYXRjaGVzLnNwYXducywgW10pO1xuICB9XG5cbiAgcHJpdmF0ZSBmaW5kTWF0Y2hlcyhzd2FwSGludD86IHsgcjE6IG51bWJlcjsgYzE6IG51bWJlcjsgcjI6IG51bWJlcjsgYzI6IG51bWJlciB9IHwgbnVsbCk6IHtcbiAgICBjbGVhclNldDogU2V0PHN0cmluZz47XG4gICAgc3Bhd25zOiB7IHI6IG51bWJlcjsgYzogbnVtYmVyOyBjb2xvcjogR2VtQ29sb3I7IHNwZWNpYWw6IFNwZWNpYWxUeXBlIH1bXTtcbiAgfSB7XG4gICAgaW50ZXJmYWNlIFJ1biB7XG4gICAgICBjZWxsczogeyByOiBudW1iZXI7IGM6IG51bWJlciB9W107XG4gICAgICBjb2xvcjogR2VtQ29sb3I7XG4gICAgICBkaXI6ICdoJyB8ICd2JztcbiAgICB9XG4gICAgY29uc3QgcnVuczogUnVuW10gPSBbXTtcblxuICAgIC8vIEhvcml6b250YWwgcnVuc1xuICAgIGZvciAobGV0IHIgPSAwOyByIDwgR1JJRF9TSVpFOyByKyspIHtcbiAgICAgIGxldCBjID0gMDtcbiAgICAgIHdoaWxlIChjIDwgR1JJRF9TSVpFKSB7XG4gICAgICAgIGNvbnN0IGNlbGwgPSB0aGlzLmdyaWRbcl1bY107XG4gICAgICAgIGlmICghY2VsbCkge1xuICAgICAgICAgIGMrKztcbiAgICAgICAgICBjb250aW51ZTtcbiAgICAgICAgfVxuICAgICAgICBsZXQgZW5kID0gYyArIDE7XG4gICAgICAgIHdoaWxlIChlbmQgPCBHUklEX1NJWkUgJiYgdGhpcy5ncmlkW3JdW2VuZF0/LmNvbG9yID09PSBjZWxsLmNvbG9yKSBlbmQrKztcbiAgICAgICAgaWYgKGVuZCAtIGMgPj0gMykge1xuICAgICAgICAgIGNvbnN0IGNlbGxzOiB7IHI6IG51bWJlcjsgYzogbnVtYmVyIH1bXSA9IFtdO1xuICAgICAgICAgIGZvciAobGV0IGsgPSBjOyBrIDwgZW5kOyBrKyspIGNlbGxzLnB1c2goeyByLCBjOiBrIH0pO1xuICAgICAgICAgIHJ1bnMucHVzaCh7IGNlbGxzLCBjb2xvcjogY2VsbC5jb2xvciwgZGlyOiAnaCcgfSk7XG4gICAgICAgIH1cbiAgICAgICAgYyA9IGVuZDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBWZXJ0aWNhbCBydW5zXG4gICAgZm9yIChsZXQgYyA9IDA7IGMgPCBHUklEX1NJWkU7IGMrKykge1xuICAgICAgbGV0IHIgPSAwO1xuICAgICAgd2hpbGUgKHIgPCBHUklEX1NJWkUpIHtcbiAgICAgICAgY29uc3QgY2VsbCA9IHRoaXMuZ3JpZFtyXVtjXTtcbiAgICAgICAgaWYgKCFjZWxsKSB7XG4gICAgICAgICAgcisrO1xuICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICB9XG4gICAgICAgIGxldCBlbmQgPSByICsgMTtcbiAgICAgICAgd2hpbGUgKGVuZCA8IEdSSURfU0laRSAmJiB0aGlzLmdyaWRbZW5kXVtjXT8uY29sb3IgPT09IGNlbGwuY29sb3IpIGVuZCsrO1xuICAgICAgICBpZiAoZW5kIC0gciA+PSAzKSB7XG4gICAgICAgICAgY29uc3QgY2VsbHM6IHsgcjogbnVtYmVyOyBjOiBudW1iZXIgfVtdID0gW107XG4gICAgICAgICAgZm9yIChsZXQgayA9IHI7IGsgPCBlbmQ7IGsrKykgY2VsbHMucHVzaCh7IHI6IGssIGMgfSk7XG4gICAgICAgICAgcnVucy5wdXNoKHsgY2VsbHMsIGNvbG9yOiBjZWxsLmNvbG9yLCBkaXI6ICd2JyB9KTtcbiAgICAgICAgfVxuICAgICAgICByID0gZW5kO1xuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IGNsZWFyU2V0ID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gICAgY29uc3Qgc3Bhd25zOiB7IHI6IG51bWJlcjsgYzogbnVtYmVyOyBjb2xvcjogR2VtQ29sb3I7IHNwZWNpYWw6IFNwZWNpYWxUeXBlIH1bXSA9IFtdO1xuICAgIGlmIChydW5zLmxlbmd0aCA9PT0gMCkgcmV0dXJuIHsgY2xlYXJTZXQsIHNwYXducyB9O1xuXG4gICAgLy8gTWVyZ2Ugb3ZlcmxhcHBpbmcgcnVucyBvZiBzYW1lIGNvbG9yIGludG8gY29ubmVjdGVkIGNsdXN0ZXJzXG4gICAgY29uc3QgdmlzaXRlZCA9IG5ldyBBcnJheShydW5zLmxlbmd0aCkuZmlsbChmYWxzZSk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBydW5zLmxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAodmlzaXRlZFtpXSkgY29udGludWU7XG4gICAgICB2aXNpdGVkW2ldID0gdHJ1ZTtcbiAgICAgIGNvbnN0IGNsdXN0ZXJSdW5zOiBSdW5bXSA9IFtydW5zW2ldXTtcbiAgICAgIGNvbnN0IGNsdXN0ZXJLZXlzID0gbmV3IFNldChydW5zW2ldLmNlbGxzLm1hcCgocCkgPT4gYCR7cC5yfSwke3AuY31gKSk7XG4gICAgICBsZXQgY2hhbmdlZCA9IHRydWU7XG4gICAgICB3aGlsZSAoY2hhbmdlZCkge1xuICAgICAgICBjaGFuZ2VkID0gZmFsc2U7XG4gICAgICAgIGZvciAobGV0IGogPSAwOyBqIDwgcnVucy5sZW5ndGg7IGorKykge1xuICAgICAgICAgIGlmICh2aXNpdGVkW2pdIHx8IHJ1bnNbal0uY29sb3IgIT09IHJ1bnNbaV0uY29sb3IpIGNvbnRpbnVlO1xuICAgICAgICAgIGlmIChydW5zW2pdLmNlbGxzLnNvbWUoKHApID0+IGNsdXN0ZXJLZXlzLmhhcyhgJHtwLnJ9LCR7cC5jfWApKSkge1xuICAgICAgICAgICAgdmlzaXRlZFtqXSA9IHRydWU7XG4gICAgICAgICAgICBjbHVzdGVyUnVucy5wdXNoKHJ1bnNbal0pO1xuICAgICAgICAgICAgcnVuc1tqXS5jZWxscy5mb3JFYWNoKChwKSA9PiBjbHVzdGVyS2V5cy5hZGQoYCR7cC5yfSwke3AuY31gKSk7XG4gICAgICAgICAgICBjaGFuZ2VkID0gdHJ1ZTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgY2x1c3RlcktleXMuZm9yRWFjaCgoaykgPT4gY2xlYXJTZXQuYWRkKGspKTtcblxuICAgICAgLy8gRGV0ZXJtaW5lIHNwZWNpYWwgc3Bhd24gaWYgY2x1c3RlciBxdWFsaWZpZXNcbiAgICAgIGNvbnN0IGhhc0ggPSBjbHVzdGVyUnVucy5zb21lKCh4KSA9PiB4LmRpciA9PT0gJ2gnKTtcbiAgICAgIGNvbnN0IGhhc1YgPSBjbHVzdGVyUnVucy5zb21lKCh4KSA9PiB4LmRpciA9PT0gJ3YnKTtcbiAgICAgIGNvbnN0IG1heExlbiA9IE1hdGgubWF4KC4uLmNsdXN0ZXJSdW5zLm1hcCgoeCkgPT4geC5jZWxscy5sZW5ndGgpKTtcblxuICAgICAgbGV0IHNwZWNpYWw6IFNwZWNpYWxUeXBlID0gJ25vbmUnO1xuICAgICAgaWYgKG1heExlbiA+PSA1KSBzcGVjaWFsID0gJ2NvcmUnO1xuICAgICAgZWxzZSBpZiAoaGFzSCAmJiBoYXNWKSBzcGVjaWFsID0gJ2JvbWInO1xuICAgICAgZWxzZSBpZiAobWF4TGVuID09PSA0KSB7XG4gICAgICAgIGNvbnN0IHJ1bjQgPSBjbHVzdGVyUnVucy5maW5kKCh4KSA9PiB4LmNlbGxzLmxlbmd0aCA9PT0gNCkhO1xuICAgICAgICBzcGVjaWFsID0gcnVuNC5kaXIgPT09ICdoJyA/ICdsaW5lX3YnIDogJ2xpbmVfaCc7XG4gICAgICB9XG5cbiAgICAgIGlmIChzcGVjaWFsICE9PSAnbm9uZScpIHtcbiAgICAgICAgLy8gQ2hvb3NlIGFuY2hvciBjZWxsOiBwcmVmZXIgc3dhcHBlZCB0YXJnZXQgaW5zaWRlIGNsdXN0ZXIsIGVsc2UgaW50ZXJzZWN0aW9uLCBlbHNlIGNlbnRlclxuICAgICAgICBsZXQgYW5jaG9yOiB7IHI6IG51bWJlcjsgYzogbnVtYmVyIH0gfCBudWxsID0gbnVsbDtcbiAgICAgICAgaWYgKHN3YXBIaW50KSB7XG4gICAgICAgICAgZm9yIChjb25zdCBjYW5kIG9mIFtcbiAgICAgICAgICAgIHsgcjogc3dhcEhpbnQucjEsIGM6IHN3YXBIaW50LmMxIH0sXG4gICAgICAgICAgICB7IHI6IHN3YXBIaW50LnIyLCBjOiBzd2FwSGludC5jMiB9LFxuICAgICAgICAgIF0pIHtcbiAgICAgICAgICAgIGlmIChjbHVzdGVyS2V5cy5oYXMoYCR7Y2FuZC5yfSwke2NhbmQuY31gKSkge1xuICAgICAgICAgICAgICBhbmNob3IgPSBjYW5kO1xuICAgICAgICAgICAgICBicmVhaztcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgaWYgKCFhbmNob3IpIHtcbiAgICAgICAgICBjb25zdCBhbGxQdHMgPSBBcnJheS5mcm9tKGNsdXN0ZXJLZXlzKS5tYXAoKGspID0+IHtcbiAgICAgICAgICAgIGNvbnN0IFtycywgY3NdID0gay5zcGxpdCgnLCcpLm1hcChOdW1iZXIpO1xuICAgICAgICAgICAgcmV0dXJuIHsgcjogcnMsIGM6IGNzIH07XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgYW5jaG9yID0gYWxsUHRzW01hdGguZmxvb3IoYWxsUHRzLmxlbmd0aCAvIDIpXTtcbiAgICAgICAgfVxuICAgICAgICBzcGF3bnMucHVzaCh7IHI6IGFuY2hvci5yLCBjOiBhbmNob3IuYywgY29sb3I6IHJ1bnNbaV0uY29sb3IsIHNwZWNpYWwgfSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHsgY2xlYXJTZXQsIHNwYXducyB9O1xuICB9XG5cbiAgcHJpdmF0ZSBiZWdpbkNsZWFyKFxuICAgIGluaXRpYWxTZXQ6IFNldDxzdHJpbmc+LFxuICAgIHNwYXduczogeyByOiBudW1iZXI7IGM6IG51bWJlcjsgY29sb3I6IEdlbUNvbG9yOyBzcGVjaWFsOiBTcGVjaWFsVHlwZSB9W10sXG4gICAgcHJlVHJpZ2dlcmVkU3BlY2lhbHM6IHsgY29sb3I6IEdlbUNvbG9yOyB0eXBlOiBTcGVjaWFsVHlwZTsgcm93OiBudW1iZXI7IGNvbDogbnVtYmVyIH1bXVxuICApOiB2b2lkIHtcbiAgICAvLyBFeHBhbmQgc3BlY2lhbCB0aWxlcyBjYXVnaHQgaW4gY2xlYXJTZXQgKGNoYWluIHJlYWN0aW9ucyEpXG4gICAgY29uc3QgZXhwYW5kZWQgPSBuZXcgU2V0PHN0cmluZz4oaW5pdGlhbFNldCk7XG4gICAgY29uc3QgdHJpZ2dlcmVkU3BlY2lhbHMgPSBbLi4ucHJlVHJpZ2dlcmVkU3BlY2lhbHNdO1xuICAgIGNvbnN0IHByb2Nlc3NlZFNwZWNpYWwgPSBuZXcgU2V0PHN0cmluZz4oKTtcblxuICAgIGxldCBhZGRlZCA9IHRydWU7XG4gICAgd2hpbGUgKGFkZGVkKSB7XG4gICAgICBhZGRlZCA9IGZhbHNlO1xuICAgICAgZm9yIChjb25zdCBrZXkgb2YgQXJyYXkuZnJvbShleHBhbmRlZCkpIHtcbiAgICAgICAgaWYgKHByb2Nlc3NlZFNwZWNpYWwuaGFzKGtleSkpIGNvbnRpbnVlO1xuICAgICAgICBjb25zdCBbciwgY10gPSBrZXkuc3BsaXQoJywnKS5tYXAoTnVtYmVyKTtcbiAgICAgICAgY29uc3QgY2VsbCA9IHRoaXMuZ3JpZFtyXT8uW2NdO1xuICAgICAgICBpZiAoIWNlbGwgfHwgY2VsbC5zcGVjaWFsID09PSAnbm9uZScpIGNvbnRpbnVlO1xuICAgICAgICAvLyBTa2lwIGlmIHRoaXMgZXhhY3QgY2VsbCBpcyBnb2luZyB0byBiZSByZXBsYWNlZCBieSBhIGJyYW5kLW5ldyBzcGVjaWFsPyBObywgZXhpc3Rpbmcgc3BlY2lhbCBzaG91bGQgdHJpZ2dlciFcbiAgICAgICAgcHJvY2Vzc2VkU3BlY2lhbC5hZGQoa2V5KTtcbiAgICAgICAgdHJpZ2dlcmVkU3BlY2lhbHMucHVzaCh7IGNvbG9yOiBjZWxsLmNvbG9yLCB0eXBlOiBjZWxsLnNwZWNpYWwsIHJvdzogciwgY29sOiBjIH0pO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTcGVjaWFsKGNlbGwuc3BlY2lhbCk7XG5cbiAgICAgICAgaWYgKGNlbGwuc3BlY2lhbCA9PT0gJ2xpbmVfaCcpIHtcbiAgICAgICAgICBjb25zdCBwMSA9IHRoaXMuY2VsbENlbnRlcihyLCAwKTtcbiAgICAgICAgICBjb25zdCBwMiA9IHRoaXMuY2VsbENlbnRlcihyLCBHUklEX1NJWkUgLSAxKTtcbiAgICAgICAgICB0aGlzLmJlYW1zLnB1c2goeyB4MTogcDEueCAtIDE4LCB5MTogcDEueSwgeDI6IHAyLnggKyAxOCwgeTI6IHAyLnksIGNvbG9yOiBFTEVNRU5UU1tjZWxsLmNvbG9yXS5nbG93SGV4LCB3aWR0aDogMTQsIGxpZmU6IDAuMjgsIG1heExpZmU6IDAuMjggfSk7XG4gICAgICAgICAgZm9yIChsZXQgY2MgPSAwOyBjYyA8IEdSSURfU0laRTsgY2MrKykge1xuICAgICAgICAgICAgY29uc3QgayA9IGAke3J9LCR7Y2N9YDtcbiAgICAgICAgICAgIGlmICghZXhwYW5kZWQuaGFzKGspKSB7XG4gICAgICAgICAgICAgIGV4cGFuZGVkLmFkZChrKTtcbiAgICAgICAgICAgICAgYWRkZWQgPSB0cnVlO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIGlmIChjZWxsLnNwZWNpYWwgPT09ICdsaW5lX3YnKSB7XG4gICAgICAgICAgY29uc3QgcDEgPSB0aGlzLmNlbGxDZW50ZXIoMCwgYyk7XG4gICAgICAgICAgY29uc3QgcDIgPSB0aGlzLmNlbGxDZW50ZXIoR1JJRF9TSVpFIC0gMSwgYyk7XG4gICAgICAgICAgdGhpcy5iZWFtcy5wdXNoKHsgeDE6IHAxLngsIHkxOiBwMS55IC0gMTgsIHgyOiBwMi54LCB5MjogcDIueSArIDE4LCBjb2xvcjogRUxFTUVOVFNbY2VsbC5jb2xvcl0uZ2xvd0hleCwgd2lkdGg6IDE0LCBsaWZlOiAwLjI4LCBtYXhMaWZlOiAwLjI4IH0pO1xuICAgICAgICAgIGZvciAobGV0IHJyID0gMDsgcnIgPCBHUklEX1NJWkU7IHJyKyspIHtcbiAgICAgICAgICAgIGNvbnN0IGsgPSBgJHtycn0sJHtjfWA7XG4gICAgICAgICAgICBpZiAoIWV4cGFuZGVkLmhhcyhrKSkge1xuICAgICAgICAgICAgICBleHBhbmRlZC5hZGQoayk7XG4gICAgICAgICAgICAgIGFkZGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSBpZiAoY2VsbC5zcGVjaWFsID09PSAnYm9tYicpIHtcbiAgICAgICAgICBjb25zdCBjZW50ZXIgPSB0aGlzLmNlbGxDZW50ZXIociwgYyk7XG4gICAgICAgICAgdGhpcy5iYW5uZXJzLnB1c2goeyB0ZXh0OiAnXHU3MjA2XHU4OEMyXHU3QjI2IScsIHg6IGNlbnRlci54LCB5OiBjZW50ZXIueSAtIDEwLCBjb2xvcjogJyNmZmNmNWMnLCBsaWZlOiAwLjc1LCBtYXhMaWZlOiAwLjc1IH0pO1xuICAgICAgICAgIGZvciAobGV0IGRyID0gLTE7IGRyIDw9IDE7IGRyKyspIHtcbiAgICAgICAgICAgIGZvciAobGV0IGRjID0gLTE7IGRjIDw9IDE7IGRjKyspIHtcbiAgICAgICAgICAgICAgY29uc3QgcnIgPSByICsgZHI7XG4gICAgICAgICAgICAgIGNvbnN0IGNjID0gYyArIGRjO1xuICAgICAgICAgICAgICBpZiAocnIgPj0gMCAmJiByciA8IEdSSURfU0laRSAmJiBjYyA+PSAwICYmIGNjIDwgR1JJRF9TSVpFKSB7XG4gICAgICAgICAgICAgICAgY29uc3QgayA9IGAke3JyfSwke2NjfWA7XG4gICAgICAgICAgICAgICAgaWYgKCFleHBhbmRlZC5oYXMoaykpIHtcbiAgICAgICAgICAgICAgICAgIGV4cGFuZGVkLmFkZChrKTtcbiAgICAgICAgICAgICAgICAgIGFkZGVkID0gdHJ1ZTtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSBpZiAoY2VsbC5zcGVjaWFsID09PSAnY29yZScpIHtcbiAgICAgICAgICBjb25zdCBjZW50ZXIgPSB0aGlzLmNlbGxDZW50ZXIociwgYyk7XG4gICAgICAgICAgdGhpcy5iYW5uZXJzLnB1c2goeyB0ZXh0OiAnXHU3MDc1XHU2ODM4XHU1MTcxXHU5RTIzIScsIHg6IGNlbnRlci54LCB5OiBjZW50ZXIueSAtIDEwLCBjb2xvcjogJyNmMzllZmYnLCBsaWZlOiAwLjg1LCBtYXhMaWZlOiAwLjg1IH0pO1xuICAgICAgICAgIGZvciAobGV0IHJyID0gMDsgcnIgPCBHUklEX1NJWkU7IHJyKyspIHtcbiAgICAgICAgICAgIGZvciAobGV0IGNjID0gMDsgY2MgPCBHUklEX1NJWkU7IGNjKyspIHtcbiAgICAgICAgICAgICAgaWYgKHRoaXMuZ3JpZFtycl1bY2NdPy5jb2xvciA9PT0gY2VsbC5jb2xvcikge1xuICAgICAgICAgICAgICAgIGNvbnN0IGsgPSBgJHtycn0sJHtjY31gO1xuICAgICAgICAgICAgICAgIGlmICghZXhwYW5kZWQuaGFzKGspKSB7XG4gICAgICAgICAgICAgICAgICBleHBhbmRlZC5hZGQoayk7XG4gICAgICAgICAgICAgICAgICBhZGRlZCA9IHRydWU7XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5wZW5kaW5nQ2xlYXJTZXQgPSBleHBhbmRlZDtcbiAgICB0aGlzLnBlbmRpbmdTcGF3blF1ZXVlID0gc3Bhd25zO1xuXG4gICAgLy8gQ291bnQgY29sb3JzICYgZW1pdCBjb21iYXQgZXZlbnQgaW1tZWRpYXRlbHkgZm9yIHJlc3BvbnNpdmUgZmVlZGJhY2tcbiAgICBjb25zdCBjb2xvckNvdW50czogUmVjb3JkPEdlbUNvbG9yLCBudW1iZXI+ID0ge1xuICAgICAgZmlyZTogMCxcbiAgICAgIHBpZXJjZTogMCxcbiAgICAgIGZyb3N0OiAwLFxuICAgICAgbGlnaHRuaW5nOiAwLFxuICAgICAgc3Bpcml0OiAwLFxuICAgIH07XG4gICAgY29uc3Qgb3JpZ2luczogeyB4OiBudW1iZXI7IHk6IG51bWJlcjsgY29sb3I6IEdlbUNvbG9yIH1bXSA9IFtdO1xuICAgIGxldCBzdW1YID0gMDtcbiAgICBsZXQgc3VtWSA9IDA7XG4gICAgbGV0IGNvdW50ID0gMDtcblxuICAgIGZvciAoY29uc3Qga2V5IG9mIGV4cGFuZGVkKSB7XG4gICAgICBjb25zdCBbciwgY10gPSBrZXkuc3BsaXQoJywnKS5tYXAoTnVtYmVyKTtcbiAgICAgIGNvbnN0IGNlbGwgPSB0aGlzLmdyaWRbcl0/LltjXTtcbiAgICAgIGlmICghY2VsbCkgY29udGludWU7XG4gICAgICBjb2xvckNvdW50c1tjZWxsLmNvbG9yXSsrO1xuICAgICAgY2VsbC5mbGFzaCA9IDE7XG4gICAgICBjb25zdCBwID0gdGhpcy5jZWxsQ2VudGVyKHIsIGMpO1xuICAgICAgc3VtWCArPSBwLng7XG4gICAgICBzdW1ZICs9IHAueTtcbiAgICAgIGNvdW50Kys7XG4gICAgICBpZiAob3JpZ2lucy5sZW5ndGggPCAxMCkgb3JpZ2lucy5wdXNoKHsgeDogcC54LCB5OiBwLnksIGNvbG9yOiBjZWxsLmNvbG9yIH0pO1xuXG4gICAgICAvLyBCdXJzdCBwYXJ0aWNsZXNcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNjsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGFuZyA9IChNYXRoLlBJICogMiAqIGkpIC8gNiArIE1hdGgucmFuZG9tKCkgKiAwLjU7XG4gICAgICAgIGNvbnN0IHNwZCA9IDQ1ICsgTWF0aC5yYW5kb20oKSAqIDc1O1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgICB4OiBwLngsXG4gICAgICAgICAgeTogcC55LFxuICAgICAgICAgIHZ4OiBNYXRoLmNvcyhhbmcpICogc3BkLFxuICAgICAgICAgIHZ5OiBNYXRoLnNpbihhbmcpICogc3BkLFxuICAgICAgICAgIGNvbG9yOiBFTEVNRU5UU1tjZWxsLmNvbG9yXS5nbG93SGV4LFxuICAgICAgICAgIHNpemU6IDMgKyBNYXRoLnJhbmRvbSgpICogMyxcbiAgICAgICAgICBsaWZlOiAwLjM2LFxuICAgICAgICAgIG1heExpZmU6IDAuMzYsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuYXVkaW8ucGxheU1hdGNoKHRoaXMuY29tYm8pO1xuICAgIGlmIChjb3VudCA+IDAgJiYgKHRoaXMuY29tYm8gPj0gMiB8fCBzcGF3bnMubGVuZ3RoID4gMCkpIHtcbiAgICAgIGNvbnN0IGN4ID0gc3VtWCAvIGNvdW50O1xuICAgICAgY29uc3QgY3kgPSBzdW1ZIC8gY291bnQ7XG4gICAgICBjb25zdCBsYWJlbCA9XG4gICAgICAgIHNwYXducy5sZW5ndGggPiAwXG4gICAgICAgICAgPyBzcGF3bnNbMF0uc3BlY2lhbCA9PT0gJ2NvcmUnXG4gICAgICAgICAgICA/ICdcdTRFOTRcdThGREVcdTAwQjdcdTcwNzVcdTY4MzghJ1xuICAgICAgICAgICAgOiBzcGF3bnNbMF0uc3BlY2lhbCA9PT0gJ2JvbWInXG4gICAgICAgICAgICAgID8gJ1x1NzIwNlx1ODhDMlx1N0IyNiEnXG4gICAgICAgICAgICAgIDogJ1x1NTZEQlx1OEZERVx1MDBCN1x1OEQyRlx1N0E3Rlx1N0JBRCEnXG4gICAgICAgICAgOiBgJHt0aGlzLmNvbWJvfVx1OEZERVx1NTFGQiFgO1xuICAgICAgdGhpcy5iYW5uZXJzLnB1c2goe1xuICAgICAgICB0ZXh0OiBsYWJlbCxcbiAgICAgICAgeDogTWF0aC5tYXgoNTUsIE1hdGgubWluKHRoaXMuYm9hcmRQeCAtIDU1LCBjeCkpLFxuICAgICAgICB5OiBNYXRoLm1heCgyNCwgY3kgLSA4KSxcbiAgICAgICAgY29sb3I6IHRoaXMuY29tYm8gPj0gMyA/ICcjZmY5ZDQyJyA6ICcjZmZlNjc1JyxcbiAgICAgICAgbGlmZTogMC44NSxcbiAgICAgICAgbWF4TGlmZTogMC44NSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMub25SZXNvbHZlKFxuICAgICAge1xuICAgICAgICBjb2xvckNvdW50cyxcbiAgICAgICAgc3BlY2lhbFRyaWdnZXJzOiB0cmlnZ2VyZWRTcGVjaWFscyxcbiAgICAgICAgY29tYm86IHRoaXMuY29tYm8sXG4gICAgICAgIHRvdGFsQ2xlYXJlZDogY291bnQsXG4gICAgICB9LFxuICAgICAgb3JpZ2luc1xuICAgICk7XG5cbiAgICB0aGlzLnBoYXNlID0gJ2NsZWFyaW5nJztcbiAgICB0aGlzLnBoYXNlVGltZXIgPSAwLjE2O1xuICB9XG5cbiAgcHJpdmF0ZSBmaW5pc2hDbGVhckFuZENvbGxhcHNlKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3Qga2V5IG9mIHRoaXMucGVuZGluZ0NsZWFyU2V0KSB7XG4gICAgICBjb25zdCBbciwgY10gPSBrZXkuc3BsaXQoJywnKS5tYXAoTnVtYmVyKTtcbiAgICAgIHRoaXMuZ3JpZFtyXVtjXSA9IG51bGw7XG4gICAgfVxuICAgIGZvciAoY29uc3Qgc3Agb2YgdGhpcy5wZW5kaW5nU3Bhd25RdWV1ZSkge1xuICAgICAgdGhpcy5ncmlkW3NwLnJdW3NwLmNdID0gdGhpcy5jcmVhdGVDZWxsKHNwLnIsIHNwLmMsIHNwLmNvbG9yLCBzcC5zcGVjaWFsKTtcbiAgICB9XG4gICAgdGhpcy5wZW5kaW5nQ2xlYXJTZXQuY2xlYXIoKTtcbiAgICB0aGlzLnBlbmRpbmdTcGF3blF1ZXVlID0gW107XG5cbiAgICAvLyBDb2xsYXBzZSBjb2x1bW5zIGRvd253YXJkXG4gICAgZm9yIChsZXQgYyA9IDA7IGMgPCBHUklEX1NJWkU7IGMrKykge1xuICAgICAgbGV0IHdyaXRlUiA9IEdSSURfU0laRSAtIDE7XG4gICAgICBmb3IgKGxldCByID0gR1JJRF9TSVpFIC0gMTsgciA+PSAwOyByLS0pIHtcbiAgICAgICAgY29uc3QgY2VsbCA9IHRoaXMuZ3JpZFtyXVtjXTtcbiAgICAgICAgaWYgKGNlbGwpIHtcbiAgICAgICAgICBpZiAociAhPT0gd3JpdGVSKSB7XG4gICAgICAgICAgICB0aGlzLmdyaWRbd3JpdGVSXVtjXSA9IGNlbGw7XG4gICAgICAgICAgICB0aGlzLmdyaWRbcl1bY10gPSBudWxsO1xuICAgICAgICAgICAgY2VsbC5yb3cgPSB3cml0ZVI7XG4gICAgICAgICAgICBjb25zdCBwID0gdGhpcy5jZWxsQ2VudGVyKHdyaXRlUiwgYyk7XG4gICAgICAgICAgICBjZWxsLnRhcmdldFggPSBwLng7XG4gICAgICAgICAgICBjZWxsLnRhcmdldFkgPSBwLnk7XG4gICAgICAgICAgfVxuICAgICAgICAgIHdyaXRlUi0tO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICAvLyBTcGF3biBuZXcgY2VsbHMgYWJvdmUgdG9wXG4gICAgICBsZXQgc3Bhd25PZmZzZXQgPSAxO1xuICAgICAgZm9yIChsZXQgciA9IHdyaXRlUjsgciA+PSAwOyByLS0pIHtcbiAgICAgICAgdGhpcy5ncmlkW3JdW2NdID0gdGhpcy5jcmVhdGVDZWxsKHIsIGMsIHRoaXMucmFuZG9tQ29sb3IoKSwgJ25vbmUnLCB3cml0ZVIgKyAxICsgKHdyaXRlUiAtIHIpICogMC4yNSk7XG4gICAgICAgIHNwYXduT2Zmc2V0Kys7XG4gICAgICB9XG4gICAgICB2b2lkIHNwYXduT2Zmc2V0O1xuICAgIH1cblxuICAgIHRoaXMucGhhc2UgPSAnZmFsbGluZyc7XG4gICAgdGhpcy5waGFzZVRpbWVyID0gMC4xODtcbiAgfVxuXG4gIHByaXZhdGUgY2hlY2tDYXNjYWRlcygpOiB2b2lkIHtcbiAgICBjb25zdCBtYXRjaGVzID0gdGhpcy5maW5kTWF0Y2hlcyhudWxsKTtcbiAgICBpZiAobWF0Y2hlcy5jbGVhclNldC5zaXplID4gMCkge1xuICAgICAgdGhpcy5jb21ibysrO1xuICAgICAgdGhpcy5iZWdpbkNsZWFyKG1hdGNoZXMuY2xlYXJTZXQsIG1hdGNoZXMuc3Bhd25zLCBbXSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgaWYgYW55IHZhbGlkIG1vdmUgZXhpc3RzXG4gICAgaWYgKCF0aGlzLmZpbmRWYWxpZE1vdmUoKSkge1xuICAgICAgdGhpcy5iYW5uZXJzLnB1c2goe1xuICAgICAgICB0ZXh0OiAnXHU3MDc1XHU4MTA5XHU5MUNEXHU2MzkyIScsXG4gICAgICAgIHg6IHRoaXMuYm9hcmRQeCAqIDAuNSxcbiAgICAgICAgeTogdGhpcy5ib2FyZFB4ICogMC41LFxuICAgICAgICBjb2xvcjogJyM5ZWU4ZmYnLFxuICAgICAgICBsaWZlOiAwLjksXG4gICAgICAgIG1heExpZmU6IDAuOSxcbiAgICAgIH0pO1xuICAgICAgdGhpcy5zaHVmZmxlV2l0aG91dE1hdGNoZXMoKTtcbiAgICAgIHRoaXMucGhhc2UgPSAncmVzaHVmZmxpbmcnO1xuICAgICAgdGhpcy5waGFzZVRpbWVyID0gMC4yNTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLnBoYXNlID0gJ2lkbGUnO1xuICAgIHRoaXMuaWRsZVRpbWVyID0gMDtcbiAgfVxuXG4gIHByaXZhdGUgc2h1ZmZsZVdpdGhvdXRNYXRjaGVzKCk6IHZvaWQge1xuICAgIGNvbnN0IGNvbG9yczogR2VtQ29sb3JbXSA9IFtdO1xuICAgIGZvciAobGV0IHIgPSAwOyByIDwgR1JJRF9TSVpFOyByKyspIHtcbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgR1JJRF9TSVpFOyBjKyspIHtcbiAgICAgICAgY29sb3JzLnB1c2godGhpcy5ncmlkW3JdW2NdPy5jb2xvciA/PyB0aGlzLnJhbmRvbUNvbG9yKCkpO1xuICAgICAgfVxuICAgIH1cbiAgICBsZXQgYXR0ZW1wdCA9IDA7XG4gICAgd2hpbGUgKGF0dGVtcHQgPCAyMCkge1xuICAgICAgZm9yIChsZXQgaSA9IGNvbG9ycy5sZW5ndGggLSAxOyBpID4gMDsgaS0tKSB7XG4gICAgICAgIGNvbnN0IGogPSBNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiAoaSArIDEpKTtcbiAgICAgICAgW2NvbG9yc1tpXSwgY29sb3JzW2pdXSA9IFtjb2xvcnNbal0sIGNvbG9yc1tpXV07XG4gICAgICB9XG4gICAgICBsZXQgaWR4ID0gMDtcbiAgICAgIGZvciAobGV0IHIgPSAwOyByIDwgR1JJRF9TSVpFOyByKyspIHtcbiAgICAgICAgZm9yIChsZXQgYyA9IDA7IGMgPCBHUklEX1NJWkU7IGMrKykge1xuICAgICAgICAgIGNvbnN0IHByZXZTcGVjaWFsID0gdGhpcy5ncmlkW3JdW2NdPy5zcGVjaWFsID8/ICdub25lJztcbiAgICAgICAgICB0aGlzLmdyaWRbcl1bY10gPSB0aGlzLmNyZWF0ZUNlbGwociwgYywgY29sb3JzW2lkeCsrXSwgcHJldlNwZWNpYWwpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5maW5kTWF0Y2hlcyhudWxsKS5jbGVhclNldC5zaXplID09PSAwICYmIHRoaXMuZmluZFZhbGlkTW92ZSgpKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGF0dGVtcHQrKztcbiAgICB9XG4gICAgdGhpcy5pbml0R3JpZCgpO1xuICB9XG5cbiAgcHVibGljIGZpbmRWYWxpZE1vdmUoKTogW3sgcjogbnVtYmVyOyBjOiBudW1iZXIgfSwgeyByOiBudW1iZXI7IGM6IG51bWJlciB9XSB8IG51bGwge1xuICAgIGNvbnN0IHRlc3RTd2FwID0gKHIxOiBudW1iZXIsIGMxOiBudW1iZXIsIHIyOiBudW1iZXIsIGMyOiBudW1iZXIpOiBib29sZWFuID0+IHtcbiAgICAgIGNvbnN0IGEgPSB0aGlzLmdyaWRbcjFdPy5bYzFdO1xuICAgICAgY29uc3QgYiA9IHRoaXMuZ3JpZFtyMl0/LltjMl07XG4gICAgICBpZiAoIWEgfHwgIWIpIHJldHVybiBmYWxzZTtcbiAgICAgIGlmIChhLnNwZWNpYWwgPT09ICdjb3JlJyB8fCBiLnNwZWNpYWwgPT09ICdjb3JlJykgcmV0dXJuIHRydWU7XG4gICAgICB0aGlzLmdyaWRbcjFdW2MxXSA9IGI7XG4gICAgICB0aGlzLmdyaWRbcjJdW2MyXSA9IGE7XG4gICAgICBjb25zdCBoYXNNYXRjaCA9IHRoaXMuaGFzTG9jYWxNYXRjaChyMSwgYzEpIHx8IHRoaXMuaGFzTG9jYWxNYXRjaChyMiwgYzIpO1xuICAgICAgdGhpcy5ncmlkW3IxXVtjMV0gPSBhO1xuICAgICAgdGhpcy5ncmlkW3IyXVtjMl0gPSBiO1xuICAgICAgcmV0dXJuIGhhc01hdGNoO1xuICAgIH07XG5cbiAgICBmb3IgKGxldCByID0gMDsgciA8IEdSSURfU0laRTsgcisrKSB7XG4gICAgICBmb3IgKGxldCBjID0gMDsgYyA8IEdSSURfU0laRTsgYysrKSB7XG4gICAgICAgIGlmIChjICsgMSA8IEdSSURfU0laRSAmJiB0ZXN0U3dhcChyLCBjLCByLCBjICsgMSkpIHtcbiAgICAgICAgICByZXR1cm4gW1xuICAgICAgICAgICAgeyByLCBjIH0sXG4gICAgICAgICAgICB7IHIsIGM6IGMgKyAxIH0sXG4gICAgICAgICAgXTtcbiAgICAgICAgfVxuICAgICAgICBpZiAociArIDEgPCBHUklEX1NJWkUgJiYgdGVzdFN3YXAociwgYywgciArIDEsIGMpKSB7XG4gICAgICAgICAgcmV0dXJuIFtcbiAgICAgICAgICAgIHsgciwgYyB9LFxuICAgICAgICAgICAgeyByOiByICsgMSwgYyB9LFxuICAgICAgICAgIF07XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIG51bGw7XG4gIH1cblxuICBwcml2YXRlIGhhc0xvY2FsTWF0Y2gocjogbnVtYmVyLCBjOiBudW1iZXIpOiBib29sZWFuIHtcbiAgICBjb25zdCBjb2xvciA9IHRoaXMuZ3JpZFtyXVtjXT8uY29sb3I7XG4gICAgaWYgKCFjb2xvcikgcmV0dXJuIGZhbHNlO1xuICAgIGxldCBoID0gMTtcbiAgICBmb3IgKGxldCBjYyA9IGMgLSAxOyBjYyA+PSAwICYmIHRoaXMuZ3JpZFtyXVtjY10/LmNvbG9yID09PSBjb2xvcjsgY2MtLSkgaCsrO1xuICAgIGZvciAobGV0IGNjID0gYyArIDE7IGNjIDwgR1JJRF9TSVpFICYmIHRoaXMuZ3JpZFtyXVtjY10/LmNvbG9yID09PSBjb2xvcjsgY2MrKykgaCsrO1xuICAgIGlmIChoID49IDMpIHJldHVybiB0cnVlO1xuXG4gICAgbGV0IHYgPSAxO1xuICAgIGZvciAobGV0IHJyID0gciAtIDE7IHJyID49IDAgJiYgdGhpcy5ncmlkW3JyXVtjXT8uY29sb3IgPT09IGNvbG9yOyByci0tKSB2Kys7XG4gICAgZm9yIChsZXQgcnIgPSByICsgMTsgcnIgPCBHUklEX1NJWkUgJiYgdGhpcy5ncmlkW3JyXVtjXT8uY29sb3IgPT09IGNvbG9yOyBycisrKSB2Kys7XG4gICAgcmV0dXJuIHYgPj0gMztcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMudG90YWxUaW1lICs9IGR0O1xuXG4gICAgLy8gU21vb3RobHkgaW50ZXJwb2xhdGUgY2VsbCBwb3NpdGlvbnNcbiAgICBjb25zdCBsZXJwU3BlZWQgPSBNYXRoLm1pbigxLCBkdCAqIDE4KTtcbiAgICBmb3IgKGxldCByID0gMDsgciA8IEdSSURfU0laRTsgcisrKSB7XG4gICAgICBmb3IgKGxldCBjID0gMDsgYyA8IEdSSURfU0laRTsgYysrKSB7XG4gICAgICAgIGNvbnN0IGNlbGwgPSB0aGlzLmdyaWRbcl1bY107XG4gICAgICAgIGlmICghY2VsbCkgY29udGludWU7XG4gICAgICAgIGNlbGwueCArPSAoY2VsbC50YXJnZXRYIC0gY2VsbC54KSAqIGxlcnBTcGVlZDtcbiAgICAgICAgY2VsbC55ICs9IChjZWxsLnRhcmdldFkgLSBjZWxsLnkpICogbGVycFNwZWVkO1xuICAgICAgICBpZiAodGhpcy5waGFzZSA9PT0gJ2NsZWFyaW5nJyAmJiB0aGlzLnBlbmRpbmdDbGVhclNldC5oYXMoYCR7cn0sJHtjfWApKSB7XG4gICAgICAgICAgY2VsbC5zY2FsZSA9IE1hdGgubWF4KDAuMTUsIGNlbGwuc2NhbGUgLSBkdCAqIDUuMik7XG4gICAgICAgICAgY2VsbC5hbHBoYSA9IE1hdGgubWF4KDAsIGNlbGwuYWxwaGEgLSBkdCAqIDYpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGNlbGwuc2NhbGUgKz0gKDEgLSBjZWxsLnNjYWxlKSAqIGxlcnBTcGVlZDtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBwYXJ0aWNsZXMsIGJlYW1zLCBiYW5uZXJzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucGFydGljbGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5wYXJ0aWNsZXNbaV07XG4gICAgICBwLnggKz0gcC52eCAqIGR0O1xuICAgICAgcC55ICs9IHAudnkgKiBkdDtcbiAgICAgIHAudnkgKz0gMTIwICogZHQ7XG4gICAgICBwLmxpZmUgLT0gZHQ7XG4gICAgICBpZiAocC5saWZlIDw9IDApIHRoaXMucGFydGljbGVzLnNwbGljZShpLCAxKTtcbiAgICB9XG4gICAgZm9yIChsZXQgaSA9IHRoaXMuYmVhbXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIHRoaXMuYmVhbXNbaV0ubGlmZSAtPSBkdDtcbiAgICAgIGlmICh0aGlzLmJlYW1zW2ldLmxpZmUgPD0gMCkgdGhpcy5iZWFtcy5zcGxpY2UoaSwgMSk7XG4gICAgfVxuICAgIGZvciAobGV0IGkgPSB0aGlzLmJhbm5lcnMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIHRoaXMuYmFubmVyc1tpXS55IC09IDI0ICogZHQ7XG4gICAgICB0aGlzLmJhbm5lcnNbaV0ubGlmZSAtPSBkdDtcbiAgICAgIGlmICh0aGlzLmJhbm5lcnNbaV0ubGlmZSA8PSAwKSB0aGlzLmJhbm5lcnMuc3BsaWNlKGksIDEpO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnBoYXNlID09PSAnaWRsZScpIHtcbiAgICAgIGlmICghdGhpcy5pbnB1dExvY2tlZEV4dGVybmFsKSB7XG4gICAgICAgIHRoaXMuaWRsZVRpbWVyICs9IGR0O1xuICAgICAgICBpZiAodGhpcy5pZGxlVGltZXIgPiA0LjIgJiYgIXRoaXMuaGludFBhaXIpIHtcbiAgICAgICAgICB0aGlzLmhpbnRQYWlyID0gdGhpcy5maW5kVmFsaWRNb3ZlKCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLnBoYXNlVGltZXIgLT0gZHQ7XG4gICAgaWYgKHRoaXMucGhhc2VUaW1lciA8PSAwKSB7XG4gICAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3N3YXBwaW5nJykge1xuICAgICAgICB0aGlzLmNoZWNrQWZ0ZXJTd2FwKCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICdyZXZlcnRpbmcnKSB7XG4gICAgICAgIHRoaXMucGhhc2UgPSAnaWRsZSc7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICdjbGVhcmluZycpIHtcbiAgICAgICAgdGhpcy5maW5pc2hDbGVhckFuZENvbGxhcHNlKCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICdmYWxsaW5nJyB8fCB0aGlzLnBoYXNlID09PSAncmVzaHVmZmxpbmcnKSB7XG4gICAgICAgIHRoaXMuY2hlY2tDYXNjYWRlcygpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyByZW5kZXIoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY3R4LmNsZWFyUmVjdCgwLCAwLCB0aGlzLmJvYXJkUHgsIHRoaXMuYm9hcmRQeCk7XG5cbiAgICAvLyBEcmF3IHRyYW5zbHVjZW50IGZyb3N0ZWQgZ2xhc3MgY2hlY2tlciBzb2NrZXRzXG4gICAgZm9yIChsZXQgciA9IDA7IHIgPCBHUklEX1NJWkU7IHIrKykge1xuICAgICAgZm9yIChsZXQgYyA9IDA7IGMgPCBHUklEX1NJWkU7IGMrKykge1xuICAgICAgICBjb25zdCB4ID0gdGhpcy5wYWQgKyBjICogdGhpcy5jZWxsU2l6ZTtcbiAgICAgICAgY29uc3QgeSA9IHRoaXMucGFkICsgciAqIHRoaXMuY2VsbFNpemU7XG4gICAgICAgIGNvbnN0IGRhcmsgPSAociArIGMpICUgMiA9PT0gMDtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGRhcmsgPyAncmdiYSgxNiwgMTEsIDgsIDAuMzQpJyA6ICdyZ2JhKDMyLCAyMiwgMTYsIDAuMjApJztcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgucm91bmRSZWN0KHggKyAyLCB5ICsgMiwgdGhpcy5jZWxsU2l6ZSAtIDQsIHRoaXMuY2VsbFNpemUgLSA0LCA3KTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjM1LCAxOTIsIDExMiwgMC4yNiknO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEhpbnQgZ2xvd1xuICAgIGlmICh0aGlzLmhpbnRQYWlyICYmIHRoaXMucGhhc2UgPT09ICdpZGxlJykge1xuICAgICAgY29uc3QgcHVsc2UgPSAwLjQ1ICsgMC4zNSAqIE1hdGguc2luKHRoaXMudG90YWxUaW1lICogNik7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gYHJnYmEoMjU1LCAyMjQsIDEwMiwgJHtwdWxzZX0pYDtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAzO1xuICAgICAgZm9yIChjb25zdCBoIG9mIHRoaXMuaGludFBhaXIpIHtcbiAgICAgICAgY29uc3QgeCA9IHRoaXMucGFkICsgaC5jICogdGhpcy5jZWxsU2l6ZSArIDM7XG4gICAgICAgIGNvbnN0IHkgPSB0aGlzLnBhZCArIGguciAqIHRoaXMuY2VsbFNpemUgKyAzO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5yb3VuZFJlY3QoeCwgeSwgdGhpcy5jZWxsU2l6ZSAtIDYsIHRoaXMuY2VsbFNpemUgLSA2LCA3KTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfVxuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyBEcmF3IGdlbXNcbiAgICBjb25zdCBpY29uUGFkID0gTWF0aC5tYXgoMywgTWF0aC5mbG9vcih0aGlzLmNlbGxTaXplICogMC4wOCkpO1xuICAgIGNvbnN0IGRyYXdTaXplID0gdGhpcy5jZWxsU2l6ZSAtIGljb25QYWQgKiAyO1xuICAgIGZvciAobGV0IHIgPSAwOyByIDwgR1JJRF9TSVpFOyByKyspIHtcbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgR1JJRF9TSVpFOyBjKyspIHtcbiAgICAgICAgY29uc3QgY2VsbCA9IHRoaXMuZ3JpZFtyXVtjXTtcbiAgICAgICAgaWYgKCFjZWxsKSBjb250aW51ZTtcbiAgICAgICAgY29uc3QgbWV0YSA9IEVMRU1FTlRTW2NlbGwuY29sb3JdO1xuICAgICAgICBjb25zdCBpbWcgPSB0aGlzLmdlbUltYWdlcy5nZXQoY2VsbC5jb2xvcik7XG5cbiAgICAgICAgY3R4LnNhdmUoKTtcbiAgICAgICAgY3R4Lmdsb2JhbEFscGhhID0gY2VsbC5hbHBoYTtcbiAgICAgICAgY3R4LnRyYW5zbGF0ZShjZWxsLngsIGNlbGwueSk7XG4gICAgICAgIGN0eC5zY2FsZShjZWxsLnNjYWxlLCBjZWxsLnNjYWxlKTtcblxuICAgICAgICAvLyBTcGVjaWFsIHRpbGUgaGFsbyBiZWhpbmQgZ2VtXG4gICAgICAgIGlmIChjZWxsLnNwZWNpYWwgIT09ICdub25lJykge1xuICAgICAgICAgIGNvbnN0IGdsb3cgPSAwLjcgKyAwLjMgKiBNYXRoLnNpbih0aGlzLnRvdGFsVGltZSAqIDcpO1xuICAgICAgICAgIGN0eC5zYXZlKCk7XG4gICAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gY2VsbC5zcGVjaWFsID09PSAnY29yZScgPyAnI2ZmZTY4MCcgOiBtZXRhLmdsb3dIZXg7XG4gICAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDM7XG4gICAgICAgICAgY3R4Lmdsb2JhbEFscGhhID0gZ2xvdyAqIGNlbGwuYWxwaGE7XG4gICAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICAgIGlmIChjZWxsLnNwZWNpYWwgPT09ICdib21iJykge1xuICAgICAgICAgICAgY3R4LnJlY3QoLWRyYXdTaXplICogMC40OCwgLWRyYXdTaXplICogMC40OCwgZHJhd1NpemUgKiAwLjk2LCBkcmF3U2l6ZSAqIDAuOTYpO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBjdHguYXJjKDAsIDAsIGRyYXdTaXplICogMC41LCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgICAgfVxuICAgICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgICAgICBjdHgucmVzdG9yZSgpO1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKGltZyAmJiBpbWcuY29tcGxldGUgJiYgaW1nLm5hdHVyYWxXaWR0aCA+IDApIHtcbiAgICAgICAgICBjdHguc2F2ZSgpO1xuICAgICAgICAgIGN0eC5zaGFkb3dDb2xvciA9ICdyZ2JhKDAsIDAsIDAsIDAuNzIpJztcbiAgICAgICAgICBjdHguc2hhZG93Qmx1ciA9IDU7XG4gICAgICAgICAgY3R4LnNoYWRvd09mZnNldFkgPSAyO1xuICAgICAgICAgIGN0eC5kcmF3SW1hZ2UoaW1nLCAtZHJhd1NpemUgKiAwLjUsIC1kcmF3U2l6ZSAqIDAuNSwgZHJhd1NpemUsIGRyYXdTaXplKTtcbiAgICAgICAgICBjdHgucmVzdG9yZSgpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGN0eC5maWxsU3R5bGUgPSBtZXRhLmhleDtcbiAgICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgICAgY3R4LmFyYygwLCAwLCBkcmF3U2l6ZSAqIDAuNDIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gU3BlY2lhbCBiYWRnZSBvdmVybGF5XG4gICAgICAgIGlmIChjZWxsLnNwZWNpYWwgPT09ICdsaW5lX2gnIHx8IGNlbGwuc3BlY2lhbCA9PT0gJ2xpbmVfdicpIHtcbiAgICAgICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjU1LCAyNTUsIDI1NSwgMC45NSknO1xuICAgICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjMjQxNDBjJztcbiAgICAgICAgICBjdHgubGluZVdpZHRoID0gMi41O1xuICAgICAgICAgIGNvbnN0IGxlbiA9IGRyYXdTaXplICogMC40NjtcbiAgICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgICAgaWYgKGNlbGwuc3BlY2lhbCA9PT0gJ2xpbmVfaCcpIHtcbiAgICAgICAgICAgIGN0eC5tb3ZlVG8oLWxlbiwgMCk7XG4gICAgICAgICAgICBjdHgubGluZVRvKC1sZW4gKyA3LCAtNSk7XG4gICAgICAgICAgICBjdHgubGluZVRvKC1sZW4gKyA3LCA1KTtcbiAgICAgICAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgICAgICAgIGN0eC5tb3ZlVG8obGVuLCAwKTtcbiAgICAgICAgICAgIGN0eC5saW5lVG8obGVuIC0gNywgLTUpO1xuICAgICAgICAgICAgY3R4LmxpbmVUbyhsZW4gLSA3LCA1KTtcbiAgICAgICAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgY3R4Lm1vdmVUbygwLCAtbGVuKTtcbiAgICAgICAgICAgIGN0eC5saW5lVG8oLTUsIC1sZW4gKyA3KTtcbiAgICAgICAgICAgIGN0eC5saW5lVG8oNSwgLWxlbiArIDcpO1xuICAgICAgICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgICAgICAgY3R4Lm1vdmVUbygwLCBsZW4pO1xuICAgICAgICAgICAgY3R4LmxpbmVUbygtNSwgbGVuIC0gNyk7XG4gICAgICAgICAgICBjdHgubGluZVRvKDUsIGxlbiAtIDcpO1xuICAgICAgICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgICAgIH1cbiAgICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgfSBlbHNlIGlmIChjZWxsLnNwZWNpYWwgPT09ICdib21iJykge1xuICAgICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZmZkZjcwJztcbiAgICAgICAgICBjdHgubGluZVdpZHRoID0gMi41O1xuICAgICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgICBjdHguYXJjKDAsIDAsIGRyYXdTaXplICogMC4zNCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgICAgfSBlbHNlIGlmIChjZWxsLnNwZWNpYWwgPT09ICdjb3JlJykge1xuICAgICAgICAgIGN0eC5zYXZlKCk7XG4gICAgICAgICAgY3R4LnJvdGF0ZSh0aGlzLnRvdGFsVGltZSAqIDIuNSk7XG4gICAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyNmZmY1YWEnO1xuICAgICAgICAgIGN0eC5saW5lV2lkdGggPSAyLjU7XG4gICAgICAgICAgY29uc3QgcyA9IGRyYXdTaXplICogMC4zNjtcbiAgICAgICAgICBjdHguc3Ryb2tlUmVjdCgtcyAqIDAuNywgLXMgKiAwLjcsIHMgKiAxLjQsIHMgKiAxLjQpO1xuICAgICAgICAgIGN0eC5yb3RhdGUoTWF0aC5QSSAvIDQpO1xuICAgICAgICAgIGN0eC5zdHJva2VSZWN0KC1zICogMC43LCAtcyAqIDAuNywgcyAqIDEuNCwgcyAqIDEuNCk7XG4gICAgICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICAgICAgfVxuXG4gICAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU2VsZWN0ZWQgY2VsbCBoaWdobGlnaHRcbiAgICBpZiAodGhpcy5zZWxlY3RlZCkge1xuICAgICAgY29uc3QgeCA9IHRoaXMucGFkICsgdGhpcy5zZWxlY3RlZC5jICogdGhpcy5jZWxsU2l6ZSArIDM7XG4gICAgICBjb25zdCB5ID0gdGhpcy5wYWQgKyB0aGlzLnNlbGVjdGVkLnIgKiB0aGlzLmNlbGxTaXplICsgMztcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjU1LCAyMzIsIDEyOCwgMC4xOCknO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyNmZmYyOWUnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDM7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgucm91bmRSZWN0KHgsIHksIHRoaXMuY2VsbFNpemUgLSA2LCB0aGlzLmNlbGxTaXplIC0gNiwgOCk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyBCZWFtc1xuICAgIGZvciAoY29uc3QgYiBvZiB0aGlzLmJlYW1zKSB7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gTWF0aC5tYXgoMCwgYi5saWZlIC8gYi5tYXhMaWZlKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGIuY29sb3I7XG4gICAgICBjdHgubGluZVdpZHRoID0gYi53aWR0aDtcbiAgICAgIGN0eC5saW5lQ2FwID0gJ3JvdW5kJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oYi54MSwgYi55MSk7XG4gICAgICBjdHgubGluZVRvKGIueDIsIGIueTIpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyBQYXJ0aWNsZXNcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wYXJ0aWNsZXMpIHtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSBNYXRoLm1heCgwLCBwLmxpZmUgLyBwLm1heExpZmUpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHAuY29sb3I7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHAueCwgcC55LCBwLnNpemUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIEZsb2F0aW5nIEJhbm5lcnNcbiAgICBmb3IgKGNvbnN0IGIgb2YgdGhpcy5iYW5uZXJzKSB7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gTWF0aC5taW4oMSwgKGIubGlmZSAvIGIubWF4TGlmZSkgKiAxLjUpO1xuICAgICAgY3R4LmZvbnQgPSAnYm9sZCAxN3B4IFwiTGlsaXRhT25lXCIsIFwiV2VuUXVhbllpIFplbiBIZWlcIiwgc2Fucy1zZXJpZic7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICBjdHgubGluZVdpZHRoID0gNDtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjMjAxMDA4JztcbiAgICAgIGN0eC5zdHJva2VUZXh0KGIudGV4dCwgYi54LCBiLnkpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGIuY29sb3I7XG4gICAgICBjdHguZmlsbFRleHQoYi50ZXh0LCBiLngsIGIueSk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB7XG4gIEJVSUxEX0xBQkVMUyxcbiAgQ0hBUFRFUl9OT0RFUyxcbiAgRUxFTUVOVFMsXG4gIEdFTV9DT0xPUlMsXG4gIFRST09QX0FSQ0hFVFlQRVMsXG4gIFRST09QX1RZUEVTLFxuICBnZXRUcm9vcFVwZ3JhZGVDb3N0LFxufSBmcm9tICcuLi9kYXRhL2NvbnRlbnQnO1xuaW1wb3J0IHsgQXVkaW9TeXN0ZW0gfSBmcm9tICcuLi9zeXN0ZW1zL2F1ZGlvJztcbmltcG9ydCB7IENvbWJhdFN5c3RlbSB9IGZyb20gJy4uL3N5c3RlbXMvY29tYmF0JztcbmltcG9ydCB7IEdlbUNvbG9yLCBTdGFnZU5vZGUsIFRyb29wVHlwZSwgVXBncmFkZURlZiB9IGZyb20gJy4uL3R5cGVzJztcblxuY29uc3QgRUxFTV9TS0lMTFM6IEdlbUNvbG9yW10gPSBbJ2ZpcmUnLCAncGllcmNlJywgJ2Zyb3N0JywgJ2xpZ2h0bmluZyddO1xuXG5leHBvcnQgY2xhc3MgSHVkQ29udHJvbGxlciB7XG4gIHByaXZhdGUgaHVkU3RhZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXN0YWdlJykhO1xuICBwcml2YXRlIGh1ZEdvbGQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWdvbGQnKSE7XG4gIHByaXZhdGUgaHVkU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNjb3JlJykhO1xuICBwcml2YXRlIGh1ZEhwVGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtaHAtdGV4dCcpITtcbiAgcHJpdmF0ZSBodWRIcEZpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWhwLWZpbGwnKSE7XG4gIHByaXZhdGUgaHVkQnVmZkxpbmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWJ1ZmYtbGluZScpITtcbiAgcHJpdmF0ZSBodWRDb21ibyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtY29tYm8nKSE7XG4gIHByaXZhdGUgYnRuVWx0aW1hdGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXVsdGltYXRlJykhO1xuICBwcml2YXRlIHVsdExhYmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3VsdC1sYWJlbCcpITtcbiAgcHJpdmF0ZSB1bHRGaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3VsdC1maWxsJykhO1xuICBwcml2YXRlIGJhdHRsZUJhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYXR0bGUtYmFubmVyJykhO1xuICBwcml2YXRlIHNraWxsQmFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NraWxsLWJhcicpITtcbiAgcHJpdmF0ZSBnYXJyaXNvbkJhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYXJyaXNvbi1iYXInKSE7XG5cbiAgcHJpdmF0ZSB0aXRsZVNjcmVlbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1zY3JlZW4nKSE7XG4gIHByaXZhdGUgdGl0bGVCZXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLWJlc3QnKSE7XG4gIHByaXZhdGUgdXBncmFkZU1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3VwZ3JhZGUtbW9kYWwnKSE7XG4gIHByaXZhdGUgdXBncmFkZUxpc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndXBncmFkZS1saXN0JykhO1xuICBwcml2YXRlIHJvdXRlTW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncm91dGUtbW9kYWwnKSE7XG4gIHByaXZhdGUgcm91dGVMaXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JvdXRlLWxpc3QnKSE7XG4gIHByaXZhdGUgcGF1c2VNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwYXVzZS1tb2RhbCcpITtcbiAgcHJpdmF0ZSBwYXVzZVRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BhdXNlLXRpdGxlJykhO1xuICBwcml2YXRlIHBhdXNlQm9keSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwYXVzZS1ib2R5JykhO1xuICBwcml2YXRlIGVuZE1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC1tb2RhbCcpITtcbiAgcHJpdmF0ZSBlbmRCYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtYmFkZ2UnKSE7XG4gIHByaXZhdGUgZW5kVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLXRpdGxlJykhO1xuICBwcml2YXRlIGVuZERlc2MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLWRlc2MnKSE7XG4gIHByaXZhdGUgZW5kU3RhdHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLXN0YXRzJykhO1xuXG4gIHByaXZhdGUgd2luZ0hlcm9TdGF0cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd3aW5nLWhlcm8tc3RhdHMnKSE7XG4gIHByaXZhdGUgd2luZ0VsZW1HdWlkZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd3aW5nLWVsZW0tZ3VpZGUnKSE7XG4gIHByaXZhdGUgd2luZ0dvbGRCYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd3aW5nLWdvbGQtYmFkZ2UnKSE7XG4gIHByaXZhdGUgd2luZ1Ryb29wcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd3aW5nLXRyb29wcycpITtcbiAgcHJpdmF0ZSB3aW5nUm91dGVNYXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnd2luZy1yb3V0ZS1tYXAnKSE7XG4gIHByaXZhdGUgd2luZ05vZGVQcm9ncmVzcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd3aW5nLW5vZGUtcHJvZ3Jlc3MnKSE7XG4gIHByaXZhdGUgd2luZ01vZENvdW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3dpbmctbW9kLWNvdW50JykhO1xuICBwcml2YXRlIHdpbmdNb2RMaXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3dpbmctbW9kLWxpc3QnKSE7XG4gIHByaXZhdGUgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpITtcblxuICBwcml2YXRlIHNraWxsU2xvdHMgPSBuZXcgTWFwPEdlbUNvbG9yLCB7IGJ0bjogSFRNTEJ1dHRvbkVsZW1lbnQ7IHBjdDogSFRNTEVsZW1lbnQ7IGZpbGw6IEhUTUxFbGVtZW50IH0+KCk7XG4gIHByaXZhdGUgdHJvb3BCdXR0b25zID0gbmV3IE1hcDxcbiAgICBUcm9vcFR5cGUsXG4gICAgeyBidG46IEhUTUxCdXR0b25FbGVtZW50OyBsdkVsOiBIVE1MRWxlbWVudDsgaHBFbDogSFRNTEVsZW1lbnQ7IGNvc3RFbDogSFRNTEVsZW1lbnQgfVxuICA+KCk7XG5cbiAgcHJpdmF0ZSBvblVwZ3JhZGVUcm9vcDogKHR5cGU6IFRyb29wVHlwZSkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcihvblVwZ3JhZGVUcm9vcDogKHR5cGU6IFRyb29wVHlwZSkgPT4gdm9pZCwgb25DYXN0U2tpbGw6IChjb2xvcjogR2VtQ29sb3IpID0+IHZvaWQpIHtcbiAgICB0aGlzLm9uVXBncmFkZVRyb29wID0gb25VcGdyYWRlVHJvb3A7XG4gICAgdGhpcy5idWlsZFNraWxsQmFyKG9uQ2FzdFNraWxsKTtcbiAgICB0aGlzLmJ1aWxkR2Fycmlzb25CYXIob25VcGdyYWRlVHJvb3ApO1xuICAgIHRoaXMucmVuZGVyRWxlbWVudEd1aWRlKCk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkU2tpbGxCYXIob25DYXN0U2tpbGw6IChjb2xvcjogR2VtQ29sb3IpID0+IHZvaWQpOiB2b2lkIHtcbiAgICB0aGlzLnNraWxsQmFyLmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgYyBvZiBFTEVNX1NLSUxMUykge1xuICAgICAgY29uc3QgZWwgPSBFTEVNRU5UU1tjXTtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSAnc2tpbGwtc2xvdCc7XG4gICAgICBidG4uaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwic2tpbGwtdG9wXCI+XG4gICAgICAgICAgPHNwYW4gc3R5bGU9XCJjb2xvcjoke2VsLmdsb3dIZXh9O1wiPiR7ZWwuc2tpbGxTaG9ydH08L3NwYW4+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJza2lsbC1wY3RcIj4wJTwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJza2lsbC1tZXRlclwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJza2lsbC1maWxsXCIgc3R5bGU9XCJ3aWR0aDowJTsgYmFja2dyb3VuZDoke2VsLmdsb3dIZXh9O1wiPjwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiBvbkNhc3RTa2lsbChjKSk7XG4gICAgICB0aGlzLnNraWxsQmFyLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgICB0aGlzLnNraWxsU2xvdHMuc2V0KGMsIHtcbiAgICAgICAgYnRuLFxuICAgICAgICBwY3Q6IGJ0bi5xdWVyeVNlbGVjdG9yKCcuc2tpbGwtcGN0JykgYXMgSFRNTEVsZW1lbnQsXG4gICAgICAgIGZpbGw6IGJ0bi5xdWVyeVNlbGVjdG9yKCcuc2tpbGwtZmlsbCcpIGFzIEhUTUxFbGVtZW50LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBidWlsZEdhcnJpc29uQmFyKG9uVXBncmFkZVRyb29wOiAodHlwZTogVHJvb3BUeXBlKSA9PiB2b2lkKTogdm9pZCB7XG4gICAgdGhpcy5nYXJyaXNvbkJhci5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IHR5cGUgb2YgVFJPT1BfVFlQRVMpIHtcbiAgICAgIGNvbnN0IGFyY2ggPSBUUk9PUF9BUkNIRVRZUEVTW3R5cGVdO1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9ICd0cm9vcC1idG4nO1xuICAgICAgYnRuLmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cInRyb29wLWluZm9cIj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cInRyb29wLWx2XCI+JHthcmNoLmljb259ICR7YXJjaC5uYW1lLnJlcGxhY2UoJ1x1NUM3MVx1OTVFOCcsICcnKS5yZXBsYWNlKCdcdTk0QzFcdTc2RkUnLCAnXHU3NkZFXHU1MzZCJyl9IEx2LjE8L3NwYW4+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJ0cm9vcC1ocFwiIHN0eWxlPVwiZm9udC1zaXplOjlweDsgY29sb3I6IzljZWNiODtcIj5IUCAxMDAlPC9zcGFuPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJ0cm9vcC1jb3N0LXBpbGxcIj5cdUQ4M0RcdURDQjAke2FyY2guYmFzZUNvc3R9PC9zcGFuPlxuICAgICAgYDtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IG9uVXBncmFkZVRyb29wKHR5cGUpKTtcbiAgICAgIHRoaXMuZ2Fycmlzb25CYXIuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICAgIHRoaXMudHJvb3BCdXR0b25zLnNldCh0eXBlLCB7XG4gICAgICAgIGJ0bixcbiAgICAgICAgbHZFbDogYnRuLnF1ZXJ5U2VsZWN0b3IoJy50cm9vcC1sdicpIGFzIEhUTUxFbGVtZW50LFxuICAgICAgICBocEVsOiBidG4ucXVlcnlTZWxlY3RvcignLnRyb29wLWhwJykgYXMgSFRNTEVsZW1lbnQsXG4gICAgICAgIGNvc3RFbDogYnRuLnF1ZXJ5U2VsZWN0b3IoJy50cm9vcC1jb3N0LXBpbGwnKSBhcyBIVE1MRWxlbWVudCxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyRWxlbWVudEd1aWRlKCk6IHZvaWQge1xuICAgIHRoaXMud2luZ0VsZW1HdWlkZS5pbm5lckhUTUwgPSBHRU1fQ09MT1JTLm1hcCgoYykgPT4ge1xuICAgICAgY29uc3QgZWwgPSBFTEVNRU5UU1tjXTtcbiAgICAgIHJldHVybiBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJlbGVtLXJvd1wiPlxuICAgICAgICAgIDxpbWcgY2xhc3M9XCJlbGVtLWljb24tc21cIiBzcmM9XCIke2VsLmljb25QYXRofVwiIGFsdD1cIiR7ZWwubmFtZX1cIiAvPlxuICAgICAgICAgIDxkaXY+XG4gICAgICAgICAgICA8ZGl2IHN0eWxlPVwiZm9udC13ZWlnaHQ6NzAwOyBjb2xvcjoke2VsLmdsb3dIZXh9O1wiPiR7ZWwubmFtZX0gXHUyMTkyICR7ZWwuc2tpbGxOYW1lfTwvZGl2PlxuICAgICAgICAgICAgPGRpdiBzdHlsZT1cImNvbG9yOiNkNmMyYTI7IGZvbnQtc2l6ZToxMXB4O1wiPiR7ZWwuc3VtbWFyeX08L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuICAgIH0pLmpvaW4oJycpO1xuICB9XG5cbiAgcHVibGljIHNldFRpdGxlVmlzaWJsZSh2aXNpYmxlOiBib29sZWFuLCBiZXN0U2NvcmU6IG51bWJlciwgdmljdG9yaWVzOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlU2NyZWVuLmNsYXNzTGlzdC50b2dnbGUoJ29wZW4nLCB2aXNpYmxlKTtcbiAgICB0aGlzLnRpdGxlQmVzdC50ZXh0Q29udGVudCA9XG4gICAgICBiZXN0U2NvcmUgPiAwIHx8IHZpY3RvcmllcyA+IDBcbiAgICAgICAgPyBgXHU2NzAwXHU5QUQ4XHU2MjE4XHU1MjlGXHVGRjFBJHtiZXN0U2NvcmV9IFx1MDBCNyBcdTVCODhcdTk1RThcdTUxRUZcdTY1Q0JcdUZGMUEke3ZpY3Rvcmllc30gXHU2QjIxYFxuICAgICAgICA6ICdcdTU2REJcdThGREVcdTMwMTBcdThEMkZcdTdBN0ZcdTdCQURcdTMwMTFcdTAwQjcgVC9MXHUzMDEwXHU3MjA2XHU4OEMyXHU3QjI2XHUzMDExXHUwMEI3IFx1NEU5NFx1OEZERVx1MzAxMFx1NzA3NVx1NjgzOFx1MzAxMVx1MDBCNyBcdTZFRTFcdTgwRkRcdTgxRUFcdTUyQThcdTg5RTZcdTUzRDFcdTdFRERcdTYyODAnO1xuICB9XG5cbiAgcHVibGljIHNldE11dGVJY29uKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnXHUyNjZBXHU1MTczJyA6ICdcdTI2NkFcdTVGMDAnO1xuICB9XG5cbiAgcHVibGljIGdldFNraWxsVGFyZ2V0UG9zKGNvbG9yOiBHZW1Db2xvcik6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSB8IG51bGwge1xuICAgIGNvbnN0IGVsID0gY29sb3IgPT09ICdzcGlyaXQnID8gdGhpcy5idG5VbHRpbWF0ZSA6IHRoaXMuc2tpbGxTbG90cy5nZXQoY29sb3IpPy5idG47XG4gICAgaWYgKCFlbCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgciA9IGVsLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIGlmIChyLndpZHRoIDw9IDAgfHwgci5oZWlnaHQgPD0gMCkgcmV0dXJuIG51bGw7XG4gICAgcmV0dXJuIHsgeDogci5sZWZ0ICsgci53aWR0aCAqIDAuNSwgeTogci50b3AgKyByLmhlaWdodCAqIDAuNSB9O1xuICB9XG5cbiAgcHVibGljIGZsYXNoU2tpbGxTbG90KGNvbG9yOiBHZW1Db2xvcik6IHZvaWQge1xuICAgIGNvbnN0IGVsID0gY29sb3IgPT09ICdzcGlyaXQnID8gdGhpcy5idG5VbHRpbWF0ZSA6IHRoaXMuc2tpbGxTbG90cy5nZXQoY29sb3IpPy5idG47XG4gICAgaWYgKCFlbCkgcmV0dXJuO1xuICAgIGVsLmNsYXNzTGlzdC5yZW1vdmUoJ2VuZXJneS1oaXQnKTtcbiAgICB2b2lkIGVsLm9mZnNldFdpZHRoO1xuICAgIGVsLmNsYXNzTGlzdC5hZGQoJ2VuZXJneS1oaXQnKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRCYW5uZXIodGV4dDogc3RyaW5nIHwgbnVsbCk6IHZvaWQge1xuICAgIGlmICghdGV4dCkge1xuICAgICAgdGhpcy5iYXR0bGVCYW5uZXIuc3R5bGUuZGlzcGxheSA9ICdub25lJztcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy5iYXR0bGVCYW5uZXIudGV4dENvbnRlbnQgPSB0ZXh0O1xuICAgIHRoaXMuYmF0dGxlQmFubmVyLnN0eWxlLmRpc3BsYXkgPSAnYmxvY2snO1xuICB9XG5cbiAgcHVibGljIHN5bmMoY29tYmF0OiBDb21iYXRTeXN0ZW0pOiB2b2lkIHtcbiAgICBjb25zdCBub2RlID0gY29tYmF0LmdldEN1cnJlbnROb2RlKCk7XG4gICAgdGhpcy5odWRTdGFnZS50ZXh0Q29udGVudCA9IGAke25vZGUubmFtZX0gfCBcdTZDRTJcdTZCMjEgJHtjb21iYXQud2F2ZUluZGV4ICsgMX0vJHtub2RlLndhdmVzLmxlbmd0aH1gO1xuICAgIHRoaXMuaHVkR29sZC50ZXh0Q29udGVudCA9IGBcdUQ4M0RcdURDQjAgJHtjb21iYXQuZ29sZH1gO1xuICAgIHRoaXMuaHVkU2NvcmUudGV4dENvbnRlbnQgPSBgXHU2MjE4XHU1MjlGICR7Y29tYmF0LnNjb3JlfWA7XG4gICAgdGhpcy5odWRIcFRleHQudGV4dENvbnRlbnQgPSBgJHtNYXRoLmNlaWwoY29tYmF0Lmhlcm9IcCl9IC8gJHtjb21iYXQuaGVyb01heEhwfWA7XG4gICAgdGhpcy5odWRIcEZpbGwuc3R5bGUud2lkdGggPSBgJHtNYXRoLm1heCgwLCAoY29tYmF0Lmhlcm9IcCAvIGNvbWJhdC5oZXJvTWF4SHApICogMTAwKX0lYDtcblxuICAgIGNvbnN0IHVsdFBjdCA9IE1hdGgubWluKDEwMCwgTWF0aC5mbG9vcihjb21iYXQudWx0RW5lcmd5KSk7XG4gICAgdGhpcy51bHRGaWxsLnN0eWxlLndpZHRoID0gYCR7dWx0UGN0fSVgO1xuICAgIGNvbnN0IHJlYWR5ID0gY29tYmF0LmNhbkNhc3RVbHRpbWF0ZSgpO1xuICAgIHRoaXMuYnRuVWx0aW1hdGUuY2xhc3NMaXN0LnRvZ2dsZSgncmVhZHknLCByZWFkeSk7XG4gICAgaWYgKGNvbWJhdC51bHRBY3RpdmVUaW1lciA+IDApIHtcbiAgICAgIHRoaXMudWx0TGFiZWwudGV4dENvbnRlbnQgPSBgXHU1Qjg4XHU1QzcxXHU0RTRCXHU1RkQ3ICgke2NvbWJhdC51bHRBY3RpdmVUaW1lci50b0ZpeGVkKDEpfXMpYDtcbiAgICB9IGVsc2UgaWYgKHJlYWR5KSB7XG4gICAgICB0aGlzLnVsdExhYmVsLnRleHRDb250ZW50ID0gJ1x1OTFDQVx1NjUzRVx1NTk2NVx1NEU0OSBcdTAwQjcgXHU1Qjg4XHU1QzcxXHU0RTRCXHU1RkQ3ISc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudWx0TGFiZWwudGV4dENvbnRlbnQgPSBgXHU1OTY1XHU0RTQ5XHUwMEI3XHU1Qjg4XHU1QzcxXHU0RTRCXHU1RkQ3ICgke3VsdFBjdH0lKWA7XG4gICAgfVxuXG4gICAgLy8gU3luYyA0IEVsZW1lbnRhbCBIZXJvIFNraWxsc1xuICAgIGZvciAoY29uc3QgYyBvZiBFTEVNX1NLSUxMUykge1xuICAgICAgY29uc3Qgc2xvdCA9IHRoaXMuc2tpbGxTbG90cy5nZXQoYyk7XG4gICAgICBjb25zdCBzayA9IGNvbWJhdC5za2lsbHNbY107XG4gICAgICBpZiAoIXNsb3QgfHwgIXNrKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IHBjdCA9IE1hdGgubWluKDEwMCwgTWF0aC5mbG9vcihzay5lbmVyZ3kpKTtcbiAgICAgIHNsb3QucGN0LnRleHRDb250ZW50ID0gc2suZmxhc2hUaW1lciA+IDAgPyAnXHU5MUNBXHU2NTNFIScgOiBgJHtwY3R9JWA7XG4gICAgICBzbG90LmZpbGwuc3R5bGUud2lkdGggPSBgJHtwY3R9JWA7XG4gICAgICBzbG90LmJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdyZWFkeScsIHNrLnJlYWR5KTtcbiAgICAgIHNsb3QuYnRuLmNsYXNzTGlzdC50b2dnbGUoJ2Nhc3RpbmcnLCBzay5mbGFzaFRpbWVyID4gMCk7XG4gICAgfVxuXG4gICAgLy8gU3luYyAzIEdhdGUgR2Fycmlzb24gVHJvb3BzICYgR29sZCBVcGdyYWRlIENvc3RzXG4gICAgZm9yIChjb25zdCB0eXBlIG9mIFRST09QX1RZUEVTKSB7XG4gICAgICBjb25zdCB1aSA9IHRoaXMudHJvb3BCdXR0b25zLmdldCh0eXBlKTtcbiAgICAgIGNvbnN0IHRyID0gY29tYmF0LnRyb29wc1t0eXBlXTtcbiAgICAgIGNvbnN0IGFyY2ggPSBUUk9PUF9BUkNIRVRZUEVTW3R5cGVdO1xuICAgICAgaWYgKCF1aSB8fCAhdHIpIGNvbnRpbnVlO1xuICAgICAgY29uc3Qgc2hvcnROYW1lID0gYXJjaC5uYW1lLnJlcGxhY2UoJ1x1NUM3MVx1OTVFOCcsICcnKS5yZXBsYWNlKCdcdTk0QzFcdTc2RkVcdTVCODhcdTUzNkInLCAnXHU3NkZFXHU1MzZCJyk7XG4gICAgICB1aS5sdkVsLnRleHRDb250ZW50ID0gYCR7YXJjaC5pY29ufSAke3Nob3J0TmFtZX0gTHYuJHt0ci5sZXZlbH0ke3RyLnNxdWFkU2l6ZSA+IDEgPyBgXHUwMEQ3JHt0ci5zcXVhZFNpemV9YCA6ICcnfWA7XG5cbiAgICAgIGlmICh0ci5ocCA8PSAwKSB7XG4gICAgICAgIHVpLmhwRWwudGV4dENvbnRlbnQgPSBgXHU0RjExXHU2NTc0ICR7TWF0aC5jZWlsKHRyLnJlc3Bhd25UaW1lcil9c2A7XG4gICAgICAgIHVpLmhwRWwuc3R5bGUuY29sb3IgPSAnI2ZmOTg4MCc7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCBocFBjdCA9IE1hdGgucm91bmQoKHRyLmhwIC8gdHIubWF4SHApICogMTAwKTtcbiAgICAgICAgdWkuaHBFbC50ZXh0Q29udGVudCA9IGBIUCAke2hwUGN0fSVgO1xuICAgICAgICB1aS5ocEVsLnN0eWxlLmNvbG9yID0gaHBQY3QgPiA0NSA/ICcjOWNlY2I4JyA6ICcjZmZkMjdhJztcbiAgICAgIH1cblxuICAgICAgaWYgKHRyLmxldmVsID49IHRyLm1heExldmVsKSB7XG4gICAgICAgIHVpLmNvc3RFbC50ZXh0Q29udGVudCA9ICdcdTZFRTFcdTdFQTcnO1xuICAgICAgICB1aS5idG4uY2xhc3NMaXN0LnJlbW92ZSgnYWZmb3JkYWJsZScpO1xuICAgICAgICB1aS5idG4uY2xhc3NMaXN0LmFkZCgnbG9ja2VkJyk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCBjb3N0ID0gZ2V0VHJvb3BVcGdyYWRlQ29zdCh0eXBlLCB0ci5sZXZlbCk7XG4gICAgICAgIGNvbnN0IGNhbkJ1eSA9IGNvbWJhdC5nb2xkID49IGNvc3Q7XG4gICAgICAgIHVpLmNvc3RFbC50ZXh0Q29udGVudCA9IGBcdUQ4M0RcdURDQjAke2Nvc3R9YDtcbiAgICAgICAgdWkuYnRuLmNsYXNzTGlzdC50b2dnbGUoJ2FmZm9yZGFibGUnLCBjYW5CdXkpO1xuICAgICAgICB1aS5idG4uY2xhc3NMaXN0LnRvZ2dsZSgnbG9ja2VkJywgIWNhbkJ1eSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5odWRDb21iby50ZXh0Q29udGVudCA9IGNvbWJhdC5jdXJyZW50Q29tYm8gPiAxID8gYFx1OEZERVx1NTFGQiB4JHtjb21iYXQuY3VycmVudENvbWJvfSFgIDogYFx1NjcwMFx1OUFEOFx1OEZERVx1NTFGQiB4JHtjb21iYXQubWF4Q29tYm99YDtcbiAgICBpZiAoY29tYmF0LnVsdEFjdGl2ZVRpbWVyID4gMCkge1xuICAgICAgdGhpcy5odWRCdWZmTGluZS50ZXh0Q29udGVudCA9IGBcdTU5NjVcdTRFNDlcdTVGM0FcdTUzMTZcdTRFMkRcdUZGMUFcdTUxNjhcdTRGMjRcdTVCQjMgKzQ1JSBcdTAwQjcgXHU1Qjg4XHU1MTlCXHU1REYyXHU5MUNEXHU2MzJGXHVGRjAxYDtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgYWZmb3JkYWJsZUNvdW50ID0gVFJPT1BfVFlQRVMuZmlsdGVyKFxuICAgICAgICAodCkgPT4gY29tYmF0LnRyb29wc1t0XS5sZXZlbCA8IGNvbWJhdC50cm9vcHNbdF0ubWF4TGV2ZWwgJiYgY29tYmF0LmdvbGQgPj0gZ2V0VHJvb3BVcGdyYWRlQ29zdCh0LCBjb21iYXQudHJvb3BzW3RdLmxldmVsKVxuICAgICAgKS5sZW5ndGg7XG4gICAgICBpZiAoYWZmb3JkYWJsZUNvdW50ID4gMCkge1xuICAgICAgICB0aGlzLmh1ZEJ1ZmZMaW5lLnRleHRDb250ZW50ID0gYFx1RDgzRFx1RENCMCBcdTkxRDFcdTVFMDFcdTUxNDVcdThEQjNcdUZGMDFcdTcwQjlcdTUxRkJcdTRFMEJcdTY1QjlcdTUxNzVcdTc5Q0RcdTUzRUZcdTdBQ0JcdTUzNzNcdTUzNDdcdTdFQTdcdTlBN0JcdTVCODhcdTUxNzVcdTU2RTJcdUZGMDFgO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5odWRCdWZmTGluZS50ZXh0Q29udGVudCA9ICdcdTRFMDlcdTZEODhcdTUxNDVcdTgwRkRcdTgyRjFcdTk2QzRcdTYyODBcdTgwRkQgXHUwMEI3IFx1Njc0MFx1NjAyQVx1NUY5N1x1OTFEMVx1NUUwMVx1NTM0N1x1N0VBN1x1NUI4OFx1NTE5Qic7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gRGVza3RvcCB3aW5nc1xuICAgIGNvbnN0IGF0a0VmZiA9IE1hdGgucm91bmQoY29tYmF0LmJhc2VBdGsgKiBjb21iYXQubW9kaWZpZXJzLmF0a011bHQpO1xuICAgIHRoaXMud2luZ0hlcm9TdGF0cy5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2Plx1ODFFQVx1NTJBOFx1NjY2RVx1NjUzQlx1N0JBRFx1NEYyNFx1RkYxQTxiIHN0eWxlPVwiY29sb3I6I2ZmZDg2NjtcIj4ke2F0a0VmZn08L2I+IFx1MDBCNyBcdTYyODBcdTgwRkRcdTUxNDVcdTgwRkRcdUZGMUE8YiBzdHlsZT1cImNvbG9yOiM3ZWY1YTY7XCI+JHtNYXRoLnJvdW5kKGNvbWJhdC5tb2RpZmllcnMuc2tpbGxDaGFyZ2VNdWx0ICogMTAwKX0lPC9iPjwvZGl2PlxuICAgICAgPGRpdj5cdTkxRDFcdTVFMDFcdTY1MzZcdTc2Q0FcdTUwMERcdTczODdcdUZGMUEke01hdGgucm91bmQoY29tYmF0Lm1vZGlmaWVycy5nb2xkTXVsdCAqIDEwMCl9JSBcdTAwQjcgXHU5NkY3XHU5NzA2XHU1RjM5XHU1QzA0XHVGRjFBJHtjb21iYXQubW9kaWZpZXJzLmxpZ2h0bmluZ0JvdW5jZXN9IFx1NkIyMTwvZGl2PlxuICAgICAgPGRpdj5cdTcwNkJcdTRGMjRcdUZGMUEke01hdGgucm91bmQoY29tYmF0Lm1vZGlmaWVycy5maXJlRG1nTXVsdCAqIDEwMCl9JSBcdTAwQjcgXHU3QTdGXHU2Nzk3XHVGRjFBJHtNYXRoLnJvdW5kKGNvbWJhdC5tb2RpZmllcnMucGllcmNlRG1nTXVsdCAqIDEwMCl9JSBcdTAwQjcgXHU1QkQyXHU5NzFDXHVGRjFBJHtNYXRoLnJvdW5kKGNvbWJhdC5tb2RpZmllcnMuZnJvc3REbWdNdWx0ICogMTAwKX0lPC9kaXY+XG4gICAgYDtcblxuICAgIHRoaXMud2luZ0dvbGRCYWRnZS50ZXh0Q29udGVudCA9IGBcdUQ4M0RcdURDQjAgJHtjb21iYXQuZ29sZH1gO1xuICAgIHRoaXMud2luZ1Ryb29wcy5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IHQgb2YgVFJPT1BfVFlQRVMpIHtcbiAgICAgIGNvbnN0IHRyID0gY29tYmF0LnRyb29wc1t0XTtcbiAgICAgIGNvbnN0IGFyY2ggPSBUUk9PUF9BUkNIRVRZUEVTW3RdO1xuICAgICAgY29uc3QgY29zdCA9IGdldFRyb29wVXBncmFkZUNvc3QodCwgdHIubGV2ZWwpO1xuICAgICAgY29uc3QgYXRrVG90YWwgPSBNYXRoLnJvdW5kKHRyLmF0ayAqIHRyLnNxdWFkU2l6ZSAqIGNvbWJhdC5tb2RpZmllcnMudHJvb3BBdGtNdWx0KTtcbiAgICAgIGNvbnN0IGNhbkJ1eSA9IHRyLmxldmVsIDwgdHIubWF4TGV2ZWwgJiYgY29tYmF0LmdvbGQgPj0gY29zdDtcblxuICAgICAgY29uc3Qgcm93ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICByb3cudHlwZSA9ICdidXR0b24nO1xuICAgICAgcm93LnN0eWxlLmNzc1RleHQgPVxuICAgICAgICAnd2lkdGg6MTAwJTsgZGlzcGxheTpmbGV4OyBqdXN0aWZ5LWNvbnRlbnQ6c3BhY2UtYmV0d2VlbjsgYWxpZ24taXRlbXM6Y2VudGVyOyBwYWRkaW5nOjVweCA0cHg7IGJhY2tncm91bmQ6dHJhbnNwYXJlbnQ7IGJvcmRlcjpub25lOyBib3JkZXItYm90dG9tOjFweCBzb2xpZCByZ2JhKDI1NSwyNTUsMjU1LDAuMDgpOyBjb2xvcjppbmhlcml0OyBmb250LWZhbWlseTppbmhlcml0OyB0ZXh0LWFsaWduOmxlZnQ7IGN1cnNvcjpwb2ludGVyOyc7XG4gICAgICByb3cuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2PlxuICAgICAgICAgIDxiIHN0eWxlPVwiY29sb3I6I2ZmZTI4YTtcIj4ke2FyY2guaWNvbn0gJHt0ci5uYW1lfSBMdi4ke3RyLmxldmVsfTwvYj4gPHNwYW4gc3R5bGU9XCJjb2xvcjojOWNlY2I4O1wiPihcdTAwRDcke3RyLnNxdWFkU2l6ZX1cdTRFQkEpPC9zcGFuPlxuICAgICAgICAgIDxkaXYgc3R5bGU9XCJmb250LXNpemU6MTFweDsgY29sb3I6I2Q2YzJhMjtcIj5cdTc1MUZcdTU0N0QgJHtNYXRoLmNlaWwodHIuaHApfS8ke3RyLm1heEhwfSBcdTAwQjcgXHU2NTNCXHU1MUZCICR7YXRrVG90YWx9PC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8c3BhbiBzdHlsZT1cImZvbnQtc2l6ZToxMXB4OyBwYWRkaW5nOjJweCA3cHg7IGJvcmRlci1yYWRpdXM6OTk5cHg7IGJvcmRlcjoxcHggc29saWQgJHtjYW5CdXkgPyAnI2ZmZTA2NicgOiAncmdiYSgyNTUsMjU1LDI1NSwwLjE4KSd9OyBiYWNrZ3JvdW5kOiR7Y2FuQnV5ID8gJyM3YTRkMDknIDogJ3JnYmEoMCwwLDAsMC4zKSd9OyBjb2xvcjoke2NhbkJ1eSA/ICcjZmZmM2M0JyA6ICcjOWM4Yjc2J307XCI+JHt0ci5sZXZlbCA+PSB0ci5tYXhMZXZlbCA/ICdcdTZFRTFcdTdFQTcnIDogYFx1NTM0N1x1N0VBNyBcdUQ4M0RcdURDQjAke2Nvc3R9YH08L3NwYW4+XG4gICAgICBgO1xuICAgICAgcm93LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5vblVwZ3JhZGVUcm9vcCh0KSk7XG4gICAgICB0aGlzLndpbmdUcm9vcHMuYXBwZW5kQ2hpbGQocm93KTtcbiAgICB9XG5cbiAgICB0aGlzLndpbmdOb2RlUHJvZ3Jlc3MudGV4dENvbnRlbnQgPSBgXHU1REYyXHU3ODM0ICR7Y29tYmF0Lm5vZGVzQ2xlYXJlZH0vNCBcdTUxNzNgO1xuICAgIGNvbnN0IG9yZGVyZWRJZHMgPSBbMCwgMSwgMiwgMywgNF07XG4gICAgdGhpcy53aW5nUm91dGVNYXAuaW5uZXJIVE1MID0gb3JkZXJlZElkc1xuICAgICAgLm1hcCgoaWQpID0+IHtcbiAgICAgICAgY29uc3QgbiA9IENIQVBURVJfTk9ERVNbaWRdO1xuICAgICAgICBjb25zdCBpc0N1cnIgPSBpZCA9PT0gY29tYmF0Lm5vZGVJZDtcbiAgICAgICAgY29uc3QgcHJlZml4ID0gaXNDdXJyID8gJ1x1MjVCNiAnIDogJ1x1MjAyMiAnO1xuICAgICAgICBjb25zdCBjb2xvciA9IGlzQ3VyciA/ICcjZmZkODY2JyA6ICcjYmRhODg4JztcbiAgICAgICAgcmV0dXJuIGA8ZGl2IHN0eWxlPVwiY29sb3I6JHtjb2xvcn07IGZvbnQtd2VpZ2h0OiR7aXNDdXJyID8gJzcwMCcgOiAnNDAwJ307XCI+JHtwcmVmaXh9JHtuLm5hbWV9ICgke24ua2luZCA9PT0gJ2Jvc3MnID8gJ1x1OTk5Nlx1OTg4NicgOiBuLmtpbmQgPT09ICdlbGl0ZScgPyAnXHU3Q0JFXHU4MkYxJyA6IG4ua2luZCA9PT0gJ2NhbXAnID8gJ1x1NEYxMVx1NjU3NCcgOiAnXHU2NjZFXHU5MDFBJ30pPC9kaXY+YDtcbiAgICAgIH0pXG4gICAgICAuam9pbignJyk7XG5cbiAgICB0aGlzLndpbmdNb2RDb3VudC50ZXh0Q29udGVudCA9IGAke2NvbWJhdC5hY3RpdmVVcGdyYWRlcy5sZW5ndGh9YDtcbiAgICBpZiAoY29tYmF0LmFjdGl2ZVVwZ3JhZGVzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgdGhpcy53aW5nTW9kTGlzdC5pbm5lckhUTUwgPSAnPGRpdiBzdHlsZT1cImNvbG9yOiNiZGE4ODg7XCI+XHU5MDFBXHU1MTczXHU2MjE4XHU2NTk3XHU4MjgyXHU3MEI5XHU1NDBFXHU1M0VGXHU0RTA5XHU5MDA5XHU0RTAwXHU4M0I3XHU1M0Q2XHU1RjNBXHU1MzE2XHUzMDAyPC9kaXY+JztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy53aW5nTW9kTGlzdC5pbm5lckhUTUwgPSBjb21iYXQuYWN0aXZlVXBncmFkZXNcbiAgICAgICAgLm1hcCgodSkgPT4ge1xuICAgICAgICAgIGNvbnN0IGIgPSBCVUlMRF9MQUJFTFNbdS5idWlsZF07XG4gICAgICAgICAgcmV0dXJuIGBcbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJhY3RpdmUtbW9kLWNoaXBcIj5cbiAgICAgICAgICAgICAgPGRpdiBzdHlsZT1cImZvbnQtd2VpZ2h0OjcwMDsgY29sb3I6JHtiLmNvbG9yfTtcIj4ke3UubmFtZX0gPHNwYW4gc3R5bGU9XCJmb250LXNpemU6MTBweDsgb3BhY2l0eTowLjg7XCI+WyR7dS5yYXJpdHl9XTwvc3Bhbj48L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdiBzdHlsZT1cImZvbnQtc2l6ZToxMXB4OyBjb2xvcjojZTZkNWI4O1wiPiR7dS5kZXNjfTwvZGl2PlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgYDtcbiAgICAgICAgfSlcbiAgICAgICAgLmpvaW4oJycpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzaG93VXBncmFkZUNob2ljZXMoXG4gICAgY2hvaWNlczogVXBncmFkZURlZltdLFxuICAgIGNvbWJhdDogQ29tYmF0U3lzdGVtLFxuICAgIGF1ZGlvOiBBdWRpb1N5c3RlbSxcbiAgICBvblBpY2s6ICh1OiBVcGdyYWRlRGVmKSA9PiB2b2lkXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGJ1aWxkU3VtbWFyeSA9IGNvbWJhdC5nZXRBY3RpdmVCdWlsZHNTdW1tYXJ5KCk7XG4gICAgdGhpcy51cGdyYWRlTGlzdC5pbm5lckhUTUwgPSAnJztcblxuICAgIGZvciAoY29uc3QgdSBvZiBjaG9pY2VzKSB7XG4gICAgICBjb25zdCBiID0gQlVJTERfTEFCRUxTW3UuYnVpbGRdO1xuICAgICAgY29uc3Qgc3luZXJneUNvdW50ID0gYnVpbGRTdW1tYXJ5W3UuYnVpbGRdIHx8IDA7XG4gICAgICBjb25zdCByYXJpdHlDb2xvciA9IHUucmFyaXR5ID09PSAnXHU1M0YyXHU4QkQ3JyA/ICcjZTc4Y2ZmJyA6IHUucmFyaXR5ID09PSAnXHU3QTAwXHU2NzA5JyA/ICcjNmFkMWZmJyA6ICcjYzhiNDkwJztcbiAgICAgIGNvbnN0IGNhcmQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGNhcmQudHlwZSA9ICdidXR0b24nO1xuICAgICAgY2FyZC5jbGFzc05hbWUgPSAndXBncmFkZS1jYXJkJztcbiAgICAgIGNhcmQuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwidXBncmFkZS1oZWFkXCI+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJ1cGdyYWRlLW5hbWVcIj4ke3UubmFtZX08L3NwYW4+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJyYXJpdHktYmFkZ2VcIiBzdHlsZT1cImNvbG9yOiR7cmFyaXR5Q29sb3J9O1wiPiR7dS5yYXJpdHl9IFx1MDBCNyAke2IudGl0bGV9PC9zcGFuPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInVwZ3JhZGUtZGVzY1wiPiR7dS5kZXNjfTwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwidXBncmFkZS1tZXRhXCI+XG4gICAgICAgICAgPHNwYW4+XHU4OUU2XHU1M0QxXHVGRjFBJHt1LnRyaWdnZXJ9PC9zcGFuPlxuICAgICAgICAgICR7c3luZXJneUNvdW50ID4gMCA/IGA8c3BhbiBjbGFzcz1cInN5bmVyZ3ktaGludFwiPlx1NkQ0MVx1NkQzRVx1NTE3MVx1OUUyMyBcdTAwRDcke3N5bmVyZ3lDb3VudH08L3NwYW4+YCA6ICcnfVxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG4gICAgICBjYXJkLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBhdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgICAgdGhpcy51cGdyYWRlTW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnb3BlbicpO1xuICAgICAgICBvblBpY2sodSk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMudXBncmFkZUxpc3QuYXBwZW5kQ2hpbGQoY2FyZCk7XG4gICAgfVxuXG4gICAgdGhpcy51cGdyYWRlTW9kYWwuY2xhc3NMaXN0LmFkZCgnb3BlbicpO1xuICB9XG5cbiAgcHVibGljIHNob3dSb3V0ZUNob2ljZXMobmV4dE5vZGVzOiBTdGFnZU5vZGVbXSwgYXVkaW86IEF1ZGlvU3lzdGVtLCBvblBpY2s6IChuOiBTdGFnZU5vZGUpID0+IHZvaWQpOiB2b2lkIHtcbiAgICB0aGlzLnJvdXRlTGlzdC5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IG4gb2YgbmV4dE5vZGVzKSB7XG4gICAgICBjb25zdCBjYXJkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBjYXJkLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGNhcmQuY2xhc3NOYW1lID0gJ3VwZ3JhZGUtY2FyZCc7XG4gICAgICBjb25zdCB0YWdDb2xvciA9IG4ua2luZCA9PT0gJ2VsaXRlJyA/ICcjZmY5MTVjJyA6ICcjNmVlN2E4JztcbiAgICAgIGNhcmQuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwidXBncmFkZS1oZWFkXCI+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJ1cGdyYWRlLW5hbWVcIj4ke24ubmFtZX08L3NwYW4+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJyYXJpdHktYmFkZ2VcIiBzdHlsZT1cImNvbG9yOiR7dGFnQ29sb3J9O1wiPiR7bi5zY2VuZVRhZ308L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwidXBncmFkZS1kZXNjXCI+JHtuLmRlc2NyaXB0aW9ufTwvZGl2PlxuICAgICAgYDtcbiAgICAgIGNhcmQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgICB0aGlzLnJvdXRlTW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnb3BlbicpO1xuICAgICAgICBvblBpY2sobik7XG4gICAgICB9KTtcbiAgICAgIHRoaXMucm91dGVMaXN0LmFwcGVuZENoaWxkKGNhcmQpO1xuICAgIH1cbiAgICB0aGlzLnJvdXRlTW9kYWwuY2xhc3NMaXN0LmFkZCgnb3BlbicpO1xuICB9XG5cbiAgcHVibGljIHNob3dQYXVzZU9yR3VpZGUobW9kZTogJ3BhdXNlJyB8ICdndWlkZScsIGNvbWJhdDogQ29tYmF0U3lzdGVtKTogdm9pZCB7XG4gICAgdGhpcy5wYXVzZVRpdGxlLnRleHRDb250ZW50ID0gbW9kZSA9PT0gJ2d1aWRlJyA/ICdcdTYyODBcdTgwRkRcdTRFMEVcdTVCODhcdTUxOUJcdTU2RkVcdTkyNzQnIDogJ1x1NjIxOFx1NUM0MFx1NjY4Mlx1NTA1Qyc7XG4gICAgY29uc3QgZWxlbUh0bWwgPSBHRU1fQ09MT1JTLm1hcCgoYykgPT4ge1xuICAgICAgY29uc3QgZWwgPSBFTEVNRU5UU1tjXTtcbiAgICAgIHJldHVybiBgPGRpdiBzdHlsZT1cIm1hcmdpbi1ib3R0b206NHB4O1wiPjxiIHN0eWxlPVwiY29sb3I6JHtlbC5nbG93SGV4fTtcIj4ke2VsLm5hbWV9IFx1MjE5MiAke2VsLnNraWxsTmFtZX1cdUZGMUE8L2I+JHtlbC5zdW1tYXJ5fTwvZGl2PmA7XG4gICAgfSkuam9pbignJyk7XG4gICAgY29uc3QgdHJvb3BIdG1sID0gVFJPT1BfVFlQRVMubWFwKCh0KSA9PiB7XG4gICAgICBjb25zdCBhcmNoID0gVFJPT1BfQVJDSEVUWVBFU1t0XTtcbiAgICAgIGNvbnN0IHRyID0gY29tYmF0LnRyb29wc1t0XTtcbiAgICAgIHJldHVybiBgPGRpdiBzdHlsZT1cIm1hcmdpbi1ib3R0b206M3B4O1wiPjxiIHN0eWxlPVwiY29sb3I6I2ZmZDg2NjtcIj4ke2FyY2guaWNvbn0gJHt0ci5uYW1lfSBMdi4ke3RyLmxldmVsfVx1RkYxQTwvYj4ke2FyY2guZGVzY308L2Rpdj5gO1xuICAgIH0pLmpvaW4oJycpO1xuICAgIGNvbnN0IG1vZHNIdG1sID1cbiAgICAgIGNvbWJhdC5hY3RpdmVVcGdyYWRlcy5sZW5ndGggPiAwXG4gICAgICAgID8gY29tYmF0LmFjdGl2ZVVwZ3JhZGVzLm1hcCgodSkgPT4gYDxkaXY+XHUyMDIyIDxiPiR7dS5uYW1lfTwvYj5cdUZGMUEke3UuZGVzY308L2Rpdj5gKS5qb2luKCcnKVxuICAgICAgICA6ICc8ZGl2IHN0eWxlPVwiY29sb3I6I2JjYTc4YTtcIj5cdTY2ODJcdTY3MkFcdTgzQjdcdTVGOTdcdTVGM0FcdTUzMTY8L2Rpdj4nO1xuXG4gICAgdGhpcy5wYXVzZUJvZHkuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBzdHlsZT1cIm1hcmdpbi1ib3R0b206NnB4OyBjb2xvcjojZjJjODZiOyBmb250LXdlaWdodDo3MDA7XCI+XHU0RTA5XHU2RDg4XHU1MTQ1XHU4MEZEXHU4MkYxXHU5NkM0XHU2MjgwXHU4MEZEPC9kaXY+XG4gICAgICAke2VsZW1IdG1sfVxuICAgICAgPGRpdiBzdHlsZT1cIm1hcmdpbjo2cHggMCA4cHggMDsgY29sb3I6I2YyYzg2YjsgZm9udC13ZWlnaHQ6NzAwO1wiPlx1NUM3MVx1OTVFOFx1OUE3Qlx1NUI4OFx1NTE3NVx1NzlDRFx1RkYwOFx1NUY1M1x1NTI0RFx1OTFEMVx1NUUwMVx1RkYxQVx1RDgzRFx1RENCMCR7Y29tYmF0LmdvbGR9XHVGRjA5PC9kaXY+XG4gICAgICAke3Ryb29wSHRtbH1cbiAgICAgIDxkaXYgc3R5bGU9XCJtYXJnaW46NnB4IDAgNHB4IDA7IGNvbG9yOiNmMmM4NmI7IGZvbnQtd2VpZ2h0OjcwMDtcIj5cdTVERjJcdTgzQjdcdTVGM0FcdTUzMTYgKCR7Y29tYmF0LmFjdGl2ZVVwZ3JhZGVzLmxlbmd0aH0pPC9kaXY+XG4gICAgICAke21vZHNIdG1sfVxuICAgIGA7XG4gICAgdGhpcy5wYXVzZU1vZGFsLmNsYXNzTGlzdC5hZGQoJ29wZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyBoaWRlUGF1c2UoKTogdm9pZCB7XG4gICAgdGhpcy5wYXVzZU1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ29wZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93R2FtZU92ZXIodmljdG9yeTogYm9vbGVhbiwgY29tYmF0OiBDb21iYXRTeXN0ZW0sIGJlc3RTY29yZTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5lbmRCYWRnZS50ZXh0Q29udGVudCA9IHZpY3RvcnkgPyAnXHU1QzcxXHU5NUU4XHU5MUNEXHU1RjUyXHU1Qjg5XHU1QjgxJyA6ICdcdTRFOTFcdTVDQURcdTk2MzJcdTdFQkZcdTU0NEFcdTc4MzQnO1xuICAgIHRoaXMuZW5kQmFkZ2Uuc3R5bGUuYmFja2dyb3VuZCA9IHZpY3RvcnkgPyAnIzFlNjI2MicgOiAnIzliMjIxOSc7XG4gICAgdGhpcy5lbmRUaXRsZS50ZXh0Q29udGVudCA9IHZpY3RvcnkgPyAnXHU2NUE5XHU1QzA2XHU1MUVGXHU2NUNCXHVGRjAxJyA6ICdcdTYwRENcdThEMjVcdTVDNzFcdTk1RTgnO1xuICAgIHRoaXMuZW5kRGVzYy50ZXh0Q29udGVudCA9IHZpY3RvcnlcbiAgICAgID8gJ1x1NzdGM1x1NUYyNlx1NjQzQVx1NUM3MVx1OTVFOFx1NUI4OFx1NTE5Qlx1NTFGQlx1NkU4M1x1OEQ2NFx1NUNBOVx1NUMwNlx1NTE5Qlx1NEUwRVx1NTk5Nlx1NTE3RFx1NTkyN1x1NTE5Qlx1RkYwQ1x1NUI4OFx1NEY0Rlx1NEU4Nlx1NEU5MVx1NUNBRFx1NzA3NVx1ODEwOVx1RkYwMSdcbiAgICAgIDogJ1x1NjU0Q1x1NTE5Qlx1NjUzQlx1NTJCRlx1NTFGNlx1NzMxQlx1RkYwQ1x1NTQwOFx1NzQwNlx1NTIyOVx1NzUyOFx1OTFEMVx1NUUwMVx1NTM0N1x1N0VBN1x1NTE3NVx1NzlDRFx1NEUwRVx1NEUwOVx1NkQ4OFx1NjI4MFx1ODBGRFx1OEZERVx1NjQzQVx1NTE4RFx1Njc2NVx1NjMxMVx1NjIxOFx1RkYwMSc7XG4gICAgdGhpcy5lbmRTdGF0cy5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2Plx1NjcyQ1x1NUM0MFx1NjIxOFx1NTI5Rlx1RkYxQTxiIHN0eWxlPVwiY29sb3I6I2ZmZDg2NjtcIj4ke2NvbWJhdC5zY29yZX08L2I+XHVGRjA4XHU1Mzg2XHU1M0YyXHU2NzAwXHU5QUQ4XHVGRjFBJHtiZXN0U2NvcmV9XHVGRjA5IFx1MDBCNyBcdTdEMkZcdThCQTFcdTkxRDFcdTVFMDFcdUZGMUFcdUQ4M0RcdURDQjAke2NvbWJhdC50b3RhbEdvbGRFYXJuZWR9PC9kaXY+XG4gICAgICA8ZGl2Plx1NjNBOFx1OEZEQlx1ODI4Mlx1NzBCOVx1RkYxQSR7Y29tYmF0Lm5vZGVzQ2xlYXJlZH0gXHU1MTczIFx1MDBCNyBcdTY3MDBcdTlBRDhcdThGREVcdTUxRkJcdUZGMUF4JHtjb21iYXQubWF4Q29tYm99PC9kaXY+XG4gICAgICA8ZGl2Plx1NTE3NVx1NzlDRFx1N0I0OVx1N0VBN1x1RkYxQVx1NzdEQlx1NTE3NUx2LiR7Y29tYmF0LnRyb29wcy5zcGVhcm1hbi5sZXZlbH0gXHUwMEI3IFx1NUYyOVx1NjI0Qkx2LiR7Y29tYmF0LnRyb29wcy5jcm9zc2Jvdy5sZXZlbH0gXHUwMEI3IFx1NzZGRVx1NTM2Qkx2LiR7Y29tYmF0LnRyb29wcy5zaGllbGQubGV2ZWx9PC9kaXY+XG4gICAgICA8ZGl2Plx1NkQ0MVx1NkQzRVx1NUYzQVx1NTMxNlx1RkYxQSR7Y29tYmF0LmFjdGl2ZVVwZ3JhZGVzLm1hcCgodSkgPT4gdS5uYW1lKS5qb2luKCdcdTMwMDEnKSB8fCAnXHU2NUUwJ308L2Rpdj5cbiAgICBgO1xuICAgIHRoaXMuZW5kTW9kYWwuY2xhc3NMaXN0LmFkZCgnb3BlbicpO1xuICB9XG5cbiAgcHVibGljIGhpZGVFbmRNb2RhbCgpOiB2b2lkIHtcbiAgICB0aGlzLmVuZE1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ29wZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyBoaWRlTW9kYWxzKCk6IHZvaWQge1xuICAgIHRoaXMudXBncmFkZU1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ29wZW4nKTtcbiAgICB0aGlzLnJvdXRlTW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnb3BlbicpO1xuICAgIHRoaXMucGF1c2VNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdvcGVuJyk7XG4gICAgdGhpcy5lbmRNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdvcGVuJyk7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7QUFBQSxZQUFZQSxZQUFXOzs7QUNBdkIsSUFBTSxpQkFBaUIsb0JBQUksSUFBb0I7QUFTL0MsSUFBTSxtQkFBaUM7QUFBQSxFQUNyQyxlQUFlO0FBQUEsRUFDZixXQUFXO0FBQUEsRUFDWCxXQUFXO0FBQUEsRUFDWCxPQUFPO0FBQ1Q7QUFFQSxJQUFNLGNBQWM7QUFFcEIsU0FBUyxrQkFBa0IsS0FBc0I7QUFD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
