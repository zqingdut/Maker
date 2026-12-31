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

  // ../tmp/pf-build-phaser-shim-YSyZJ9/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-YSyZJ9/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var MAJOR_SCALE_HZ = [523.25, 587.33, 659.25, 698.46, 783.99, 880, 987.77, 1046.5, 1174.66, 1318.51];
  var SoundManager = class {
    ctx = null;
    bgmAudio = null;
    buffers = /* @__PURE__ */ new Map();
    buffersLoading = false;
    bgmEnabled = true;
    sfxEnabled = true;
    unlocked = false;
    setSettings(bgmEnabled, sfxEnabled) {
      this.bgmEnabled = bgmEnabled;
      this.sfxEnabled = sfxEnabled;
      if (this.bgmAudio) {
        if (bgmEnabled && this.unlocked) {
          this.bgmAudio.play().catch(() => {
          });
        } else {
          this.bgmAudio.pause();
        }
      }
    }
    unlock() {
      if (!this.ctx) {
        try {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (AudioCtx) {
            this.ctx = new AudioCtx();
          }
        } catch {
          this.ctx = null;
        }
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {
        });
      }
      if (!this.buffersLoading && this.ctx) {
        this.buffersLoading = true;
        this.preloadWavs();
      }
      if (!this.bgmAudio) {
        try {
          const audio = new Audio("assets/audio/bgm.mp3");
          audio.loop = true;
          audio.volume = 0.28;
          this.bgmAudio = audio;
        } catch {
          this.bgmAudio = null;
        }
      }
      this.unlocked = true;
      if (this.bgmEnabled && this.bgmAudio) {
        this.bgmAudio.play().catch(() => {
        });
      }
    }
    preloadWavs() {
      const keys = ["tap", "slide", "bonk", "powerup", "win"];
      keys.forEach((key) => {
        fetch(`assets/audio/${key}.wav`).then((r) => r.ok ? r.arrayBuffer() : null).then((buf) => buf && this.ctx ? this.ctx.decodeAudioData(buf) : null).then((decoded) => {
          if (decoded) this.buffers.set(key, decoded);
        }).catch(() => {
        });
      });
    }
    playBuffer(key, volume = 0.55) {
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
    playTone(freq, endFreq, duration, type = "sine", gainPeak = 0.16, delay = 0) {
      if (!this.sfxEnabled || !this.ctx) return;
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== freq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
      }
      gain.gain.setValueAtTime(1e-4, now);
      gain.gain.linearRampToValueAtTime(gainPeak, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(1e-4, now + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }
    playClick() {
      if (!this.playBuffer("tap", 0.45)) {
        this.playTone(620, 820, 0.06, "triangle", 0.11);
      }
    }
    playSlide(combo, skin) {
      this.playBuffer("slide", 0.38);
      const idx = Math.min(MAJOR_SCALE_HZ.length - 1, Math.max(0, combo - 1));
      const note = MAJOR_SCALE_HZ[idx];
      this.playTone(note, note * 1.02, 0.22, "sine", 0.18);
      this.playTone(note * 1.5, note * 2, 0.16, "triangle", 0.09, 0.04);
      if (skin === "luckycat") {
        this.playTone(1320, 1580, 0.14, "sine", 0.08, 0.03);
      } else if (skin === "neon") {
        this.playTone(440, 1280, 0.13, "sawtooth", 0.05, 0.02);
      } else if (skin === "dragon") {
        this.playTone(note * 2, note * 2.5, 0.2, "triangle", 0.08, 0.05);
      }
    }
    playBonk() {
      if (!this.playBuffer("bonk", 0.58)) {
        this.playTone(210, 95, 0.16, "sawtooth", 0.14);
        this.playTone(150, 75, 0.18, "triangle", 0.16, 0.04);
      }
    }
    playIceCrack() {
      this.playTone(1450, 720, 0.12, "triangle", 0.12);
      this.playTone(1980, 1100, 0.08, "sine", 0.08, 0.03);
    }
    playUnlock() {
      this.playTone(659.25, 659.25, 0.1, "triangle", 0.14);
      this.playTone(987.77, 1318.51, 0.18, "sine", 0.15, 0.08);
    }
    playUnwrap() {
      this.playBuffer("tap", 0.4);
      this.playTone(523.25, 783.99, 0.12, "triangle", 0.14);
      this.playTone(1046.5, 1318.51, 0.15, "sine", 0.12, 0.06);
    }
    playAlarmRing() {
      for (let i = 0; i < 4; i++) {
        this.playTone(880, 960, 0.06, "square", 0.08, i * 0.07);
      }
    }
    playPowerUp() {
      if (!this.playBuffer("powerup", 0.55)) {
        this.playTone(523.25, 659.25, 0.1, "sine", 0.14, 0);
        this.playTone(659.25, 783.99, 0.1, "sine", 0.14, 0.07);
        this.playTone(783.99, 1046.5, 0.18, "triangle", 0.15, 0.14);
      }
    }
    playWin() {
      if (!this.playBuffer("win", 0.6)) {
        const notes = [523.25, 659.25, 783.99, 1046.5];
        notes.forEach((f, i) => {
          this.playTone(f, f, 0.22, "triangle", 0.15, i * 0.09);
        });
      }
    }
    playFail() {
      this.playTone(392, 349.23, 0.18, "triangle", 0.14, 0);
      this.playTone(329.63, 246.94, 0.32, "triangle", 0.15, 0.16);
    }
  };

  // src/constants.ts
  var MAX_HEARTS = 3;
  var COMBO_WINDOW_MS = 2500;
  var SCAN_DURATION_MS = 5e3;
  var OUTLINE_COLOR = 3810360;
  var MACARON_COLORS = {
    pink: {
      name: "\u8349\u8393\u7C89",
      main: 16743070,
      mainHex: "#FF7A9E",
      dark: 14832764,
      highlight: 16760785,
      cheek: 16731774,
      belly: 16766947
    },
    yellow: {
      name: "\u8292\u679C\u9EC4",
      main: 16765276,
      mainHex: "#FFD15C",
      dark: 15117100,
      highlight: 16773299,
      cheek: 16747868,
      belly: 16774351
    },
    green: {
      name: "\u9752\u63D0\u7EFF",
      main: 8183946,
      mainHex: "#7CE08A",
      dark: 4962397,
      highlight: 13170639,
      cheek: 16744600,
      belly: 14875878
    },
    purple: {
      name: "\u84DD\u8393\u7D2B",
      main: 10717439,
      mainHex: "#A388FF",
      dark: 7888096,
      highlight: 14208255,
      cheek: 16747699,
      belly: 15459839
    },
    orange: {
      name: "\u871C\u6843\u6A59",
      main: 16753763,
      mainHex: "#FFA463",
      dark: 15104565,
      highlight: 16766906,
      cheek: 16736893,
      belly: 16771286
    }
  };
  var COLOR_ORDER = ["pink", "yellow", "green", "purple", "orange"];
  var THEMES = {
    dessert: {
      id: "dessert",
      name: "\u5976\u6CB9\u751C\u54C1\u5C4B",
      subtitle: "\u534E\u592B\u997C\u68CB\u76D8 \xB7 \u6CBB\u6108\u9A6C\u5361\u9F99",
      unlockHint: "1~20\u5173\u7AE0\u8282",
      bgKey: "bg_dessert",
      bgPath: "assets/backgrounds/theme_dessert.png",
      boardFrameFill: 16771025,
      boardBaseFill: 16775406,
      cellFill: 16773600,
      cellAltFill: 16771540,
      grooveColor: 15257013,
      borderRim: 16757702,
      isDark: false,
      trailColor: 16777215
    },
    moss: {
      id: "moss",
      name: "\u5947\u5E7B\u82D4\u85D3\u6797",
      subtitle: "\u6728\u8D28\u62FC\u56FE \xB7 \u6797\u95F4\u5149\u6591",
      unlockHint: "21~40\u5173\u7AE0\u8282",
      bgKey: "bg_moss",
      bgPath: "assets/backgrounds/theme_moss.png",
      boardFrameFill: 13954e3,
      boardBaseFill: 15661547,
      cellFill: 14742235,
      cellAltFill: 13888457,
      grooveColor: 11457186,
      borderRim: 8112511,
      isDark: false,
      trailColor: 15400921
    },
    cyber: {
      id: "cyber",
      name: "\u8D5B\u535A\u6E38\u4E50\u573A",
      subtitle: "\u78E8\u7802\u9713\u8679 \xB7 \u7535\u5B50\u6D41\u5149",
      unlockHint: "41~60\u5173\u7AE0\u8282",
      bgKey: "bg_cyber",
      bgPath: "assets/backgrounds/theme_cyber.png",
      boardFrameFill: 3089752,
      boardBaseFill: 2235202,
      cellFill: 2826834,
      cellAltFill: 3287134,
      grooveColor: 5325709,
      borderRim: 6222591,
      isDark: true,
      trailColor: 6485503
    },
    star: {
      id: "star",
      name: "\u661F\u9645\u7CD6\u679C\u7AD9",
      subtitle: "\u661F\u7A7A\u6E10\u53D8 \xB7 \u661F\u5C18\u62D6\u5C3E",
      unlockHint: "61\u5173+\u7AE0\u8282",
      bgKey: "bg_star",
      bgPath: "assets/backgrounds/theme_star.png",
      boardFrameFill: 3484515,
      boardBaseFill: 2367050,
      cellFill: 2958937,
      cellAltFill: 3419238,
      grooveColor: 5720980,
      borderRim: 16758497,
      isDark: true,
      trailColor: 16770688
    }
  };
  var SKINS = {
    pudding: {
      id: "pudding",
      name: "\u5E03\u4E01\u5C0F\u86C7",
      desc: "\u8F6F\u840C\u679C\u51BB\u5149\u6CFD\uFF0C\u7ECF\u5178\u767D\u8272\u901F\u5EA6\u7EBF",
      badgeEmoji: "\u{1F36E}",
      swatchBg: "linear-gradient(135deg, #FF9BB6 0%, #FFE184 100%)"
    },
    luckycat: {
      id: "luckycat",
      name: "\u62DB\u8D22\u732B\u732B\u866B",
      desc: "Q\u840C\u732B\u8033+\u91D1\u8272\u5C0F\u94C3\u94DB+\u7FD8\u5C3E",
      badgeEmoji: "\u{1F431}",
      swatchBg: "linear-gradient(135deg, #FFF3D1 0%, #FFB067 100%)"
    },
    neon: {
      id: "neon",
      name: "\u673A\u68B0\u9713\u8679\u86C7",
      desc: "\u8D5B\u535A\u91D1\u5C5E\u7535\u8DEF\u7EB9+\u53D1\u5149\u7535\u5B50\u773C",
      badgeEmoji: "\u{1F916}",
      swatchBg: "linear-gradient(135deg, #56F0FF 0%, #A388FF 100%)"
    },
    hotdog: {
      id: "hotdog",
      name: "\u8D2A\u5403\u70ED\u72D7\u80A0",
      desc: "\u677E\u8F6F\u9762\u5305\u5939\u9999\u80A0+\u756A\u8304\u82A5\u672B\u9171",
      badgeEmoji: "\u{1F32D}",
      swatchBg: "linear-gradient(135deg, #F5B971 0%, #FF6B6B 100%)"
    },
    dragon: {
      id: "dragon",
      name: "\u4E1C\u65B9\u5C0F\u9752\u9F99",
      desc: "\u840C\u5316\u9F99\u89D2\u9F99\u987B+\u7965\u4E91\u91D1\u5149\u9CDE\u7247",
      badgeEmoji: "\u{1F409}",
      swatchBg: "linear-gradient(135deg, #7CE08A 0%, #FFD15C 100%)"
    }
  };
  var PROP_COSTS = {
    hint: 40,
    vacuum: 70,
    heal: 60,
    scan: 50
  };
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    currentLevel: 1,
    highestLevel: 1,
    coins: 120,
    selectedTheme: "auto",
    selectedSkin: "pudding",
    props: {
      hint: 2,
      vacuum: 1,
      heal: 1,
      scan: 1
    },
    bgmEnabled: true,
    sfxEnabled: true,
    vibrateEnabled: true,
    bestCombo: 0,
    totalCleared: 0,
    checkInDay: 0,
    lastCheckInDate: ""
  };
  function getThemeForLevel(level, selected) {
    if (selected !== "auto") return selected;
    if (level <= 20) return "dessert";
    if (level <= 40) return "moss";
    if (level <= 60) return "cyber";
    return "star";
  }

  // src/platform.ts
  var SAVE_KEY = "snake_escape_save_v1";
  var memoryFallback = /* @__PURE__ */ new Map();
  function readLocalFallback() {
    try {
      if (typeof window !== "undefined" && window.localStorage) {
        return window.localStorage.getItem(SAVE_KEY);
      }
    } catch {
    }
    return memoryFallback.get(SAVE_KEY) ?? null;
  }
  function writeLocalFallback(json) {
    memoryFallback.set(SAVE_KEY, json);
    try {
      if (typeof window !== "undefined" && window.localStorage) {
        window.localStorage.setItem(SAVE_KEY, json);
      }
    } catch {
    }
  }
  function sanitizeSave(raw) {
    if (!raw || typeof raw !== "object") {
      return structuredClone(DEFAULT_SAVE);
    }
    const r = raw;
    const validTheme = r.selectedTheme === "auto" || r.selectedTheme && r.selectedTheme in THEMES ? r.selectedTheme : DEFAULT_SAVE.selectedTheme;
    const validSkin = r.selectedSkin && r.selectedSkin in SKINS ? r.selectedSkin : DEFAULT_SAVE.selectedSkin;
    const props = r.props && typeof r.props === "object" ? r.props : DEFAULT_SAVE.props;
    return {
      ...structuredClone(DEFAULT_SAVE),
      ...r,
      currentLevel: Number.isFinite(r.currentLevel) && r.currentLevel >= 1 ? Math.floor(r.currentLevel) : 1,
      highestLevel: Number.isFinite(r.highestLevel) && r.highestLevel >= 1 ? Math.floor(r.highestLevel) : 1,
      coins: Number.isFinite(r.coins) && r.coins >= 0 ? Math.floor(r.coins) : DEFAULT_SAVE.coins,
      selectedTheme: validTheme,
      selectedSkin: validSkin,
      props: {
        hint: Number.isFinite(props.hint) ? Math.max(0, Math.floor(props.hint)) : DEFAULT_SAVE.props.hint,
        vacuum: Number.isFinite(props.vacuum) ? Math.max(0, Math.floor(props.vacuum)) : DEFAULT_SAVE.props.vacuum,
        heal: Number.isFinite(props.heal) ? Math.max(0, Math.floor(props.heal)) : DEFAULT_SAVE.props.heal,
        scan: Number.isFinite(props.scan) ? Math.max(0, Math.floor(props.scan)) : DEFAULT_SAVE.props.scan
      },
      bgmEnabled: typeof r.bgmEnabled === "boolean" ? r.bgmEnabled : DEFAULT_SAVE.bgmEnabled,
      sfxEnabled: typeof r.sfxEnabled === "boolean" ? r.sfxEnabled : DEFAULT_SAVE.sfxEnabled,
      vibrateEnabled: typeof r.vibrateEnabled === "boolean" ? r.vibrateEnabled : DEFAULT_SAVE.vibrateEnabled,
      bestCombo: Number.isFinite(r.bestCombo) ? Math.max(0, Math.floor(r.bestCombo)) : 0,
      totalCleared: Number.isFinite(r.totalCleared) ? Math.max(0, Math.floor(r.totalCleared)) : 0,
      checkInDay: Number.isFinite(r.checkInDay) ? Math.max(0, Math.floor(r.checkInDay)) : 0,
      lastCheckInDate: typeof r.lastCheckInDate === "string" ? r.lastCheckInDate : ""
    };
  }
  async function loadSaveData() {
    const storage = window.pillowfort?.storage;
    if (storage) {
      try {
        const timeout = new Promise((resolve) => setTimeout(() => resolve(null), 600));
        const raw = await Promise.race([storage.get(SAVE_KEY, null), timeout]);
        if (raw) return sanitizeSave(raw);
      } catch {
      }
    }
    const localRaw = readLocalFallback();
    if (localRaw) {
      try {
        return sanitizeSave(JSON.parse(localRaw));
      } catch {
      }
    }
    return structuredClone(DEFAULT_SAVE);
  }
  async function persistSaveData(save) {
    const snapshot = sanitizeSave(save);
    const storage = window.pillowfort?.storage;
    if (storage) {
      try {
        await storage.set(SAVE_KEY, snapshot);
      } catch {
      }
    }
    writeLocalFallback(JSON.stringify(snapshot));
  }
  function registerAutoSave(getSave) {
    const storage = window.pillowfort?.storage;
    if (storage?.onAutoSave) {
      return storage.onAutoSave(() => ({ [SAVE_KEY]: sanitizeSave(getSave()) }), {
        intervalMs: 1e4
      });
    }
    return () => {
    };
  }
  function triggerHaptic(enabled, durationMs = 24) {
    if (!enabled) return;
    try {
      if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
        navigator.vibrate(durationMs);
      }
    } catch {
    }
  }

  // src/scenes/GameScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/levelGenerator.ts
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function() {
      a |= 0;
      a = a + 1831565813 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function dirDelta(dir) {
    switch (dir) {
      case "up":
        return { x: 0, y: -1 };
      case "down":
        return { x: 0, y: 1 };
      case "left":
        return { x: -1, y: 0 };
      case "right":
        return { x: 1, y: 0 };
    }
  }
  function getExitRay(head, dir, width, height) {
    const { x: dx, y: dy } = dirDelta(dir);
    const ray = [];
    let cx = head.x + dx;
    let cy = head.y + dy;
    while (cx >= 0 && cx < width && cy >= 0 && cy < height) {
      ray.push({ x: cx, y: cy });
      cx += dx;
      cy += dy;
    }
    return ray;
  }
  function getFirstBlocker(snake, snakes, width, height) {
    const occupied = /* @__PURE__ */ new Map();
    for (const s of snakes) {
      if (s.removed || s.id === snake.id) continue;
      for (const c of s.cells) {
        occupied.set(`${c.x},${c.y}`, s);
      }
    }
    const ownSet = new Set(snake.cells.slice(1).map((c) => `${c.x},${c.y}`));
    const { x: dx, y: dy } = dirDelta(snake.dir);
    const head = snake.cells[0];
    let cx = head.x + dx;
    let cy = head.y + dy;
    let steps = 0;
    while (cx >= 0 && cx < width && cy >= 0 && cy < height) {
      const key = `${cx},${cy}`;
      const hit = occupied.get(key);
      if (hit) {
        return {
          blocker: hit,
          stopCell: { x: cx - dx, y: cy - dy },
          steps
        };
      }
      if (ownSet.has(key)) {
        return {
          blocker: snake,
          stopCell: { x: cx - dx, y: cy - dy },
          steps
        };
      }
      steps++;
      cx += dx;
      cy += dy;
    }
    return { blocker: null, stopCell: { x: cx, y: cy }, steps };
  }
  function isSnakeUnlockable(snake, snakes) {
    if (snake.removed) return false;
    if (snake.iceCount > 0) return false;
    if (snake.isLocked) {
      const anyKeyRemaining = snakes.some((s) => !s.removed && s.isKey);
      if (anyKeyRemaining) return false;
    }
    return true;
  }
  function isSnakeClearable(snake, snakes, width, height) {
    if (!isSnakeUnlockable(snake, snakes)) return false;
    const { blocker } = getFirstBlocker(snake, snakes, width, height);
    return blocker === null;
  }
  function findClearableSnakes(snakes, width, height) {
    return snakes.filter((s) => isSnakeClearable(s, snakes, width, height));
  }
  function getBoardSpec(levelNumber) {
    if (levelNumber <= 3) {
      return {
        width: 6,
        height: 8,
        targetFill: 0.44,
        minLen: 2,
        maxLen: 4,
        isBoss: false,
        tierLabel: "\u65B0\u624B\u6559\u5B66"
      };
    }
    let width = 6;
    let height = 8;
    let chapterBonus = 0;
    if (levelNumber >= 6 && levelNumber <= 19) {
      width = 8;
      height = 12;
      chapterBonus = 0.02;
    } else if (levelNumber >= 20 && levelNumber <= 44) {
      width = 10;
      height = 14;
      chapterBonus = 0.04;
    } else if (levelNumber >= 45) {
      width = 12;
      height = 16;
      chapterBonus = 0.06;
    }
    const mod = (levelNumber - 1) % 5 + 1;
    const isBoss = mod === 5;
    const lenBump = levelNumber >= 20 ? 1 : 0;
    if (mod === 1 || mod === 2) {
      return {
        width,
        height,
        targetFill: Math.min(0.72, 0.62 + chapterBonus),
        minLen: 2 + (levelNumber >= 35 ? 1 : 0),
        maxLen: 4 + lenBump,
        isBoss: false,
        tierLabel: "\u8F7B\u677E\u89E3\u538B"
      };
    }
    if (mod === 3 || mod === 4) {
      return {
        width,
        height,
        targetFill: Math.min(0.82, 0.74 + chapterBonus),
        minLen: 3,
        maxLen: 5 + lenBump,
        isBoss: false,
        tierLabel: "\u6807\u51C6\u601D\u8003"
      };
    }
    return {
      width,
      height,
      targetFill: Math.min(0.9, 0.84 + chapterBonus),
      minLen: 3,
      maxLen: 6 + lenBump,
      isBoss: true,
      tierLabel: "Boss \u6311\u6218"
    };
  }
  function makeSnake(id, cells, dir, color, opts) {
    return {
      id,
      cells,
      dir,
      color,
      iceCount: opts?.iceCount ?? 0,
      isKey: opts?.isKey ?? false,
      isLocked: opts?.isLocked ?? false,
      isMystery: opts?.isMystery ?? false,
      alarmSteps: opts?.alarmSteps ?? null,
      alarmMax: opts?.alarmMax ?? 0,
      removed: false
    };
  }
  function buildHandcraftedLevel(levelNumber, theme) {
    if (levelNumber === 1) {
      const snakes = [
        makeSnake(1, [{ x: 3, y: 1 }, { x: 2, y: 1 }, { x: 1, y: 1 }], "right", "pink"),
        makeSnake(2, [{ x: 2, y: 2 }, { x: 2, y: 3 }, { x: 2, y: 4 }, { x: 3, y: 4 }], "up", "yellow"),
        makeSnake(3, [{ x: 4, y: 4 }, { x: 4, y: 5 }, { x: 3, y: 5 }, { x: 2, y: 5 }], "up", "green"),
        makeSnake(4, [{ x: 1, y: 6 }, { x: 2, y: 6 }, { x: 3, y: 6 }, { x: 4, y: 6 }], "left", "purple")
      ];
      return {
        levelNumber: 1,
        width: 6,
        height: 8,
        isBoss: false,
        theme,
        snakes,
        solutionOrder: [1, 4, 2, 3],
        mechanicHints: ["\u70B9\u51FB\u5C0F\u86C7\uFF0C\u5B83\u4F1A\u6CBF\u7740\u86C7\u5934\u65B9\u5411\u6ED1\u51FA\u68CB\u76D8\uFF01"]
      };
    }
    if (levelNumber === 2) {
      const cleanSnakes = [
        makeSnake(1, [{ x: 1, y: 1 }, { x: 2, y: 1 }, { x: 2, y: 2 }], "left", "pink"),
        makeSnake(2, [{ x: 4, y: 1 }, { x: 4, y: 2 }, { x: 3, y: 2 }, { x: 3, y: 3 }], "up", "yellow"),
        makeSnake(3, [{ x: 1, y: 3 }, { x: 1, y: 4 }, { x: 2, y: 4 }], "up", "green"),
        makeSnake(4, [{ x: 4, y: 4 }, { x: 3, y: 4 }, { x: 3, y: 5 }, { x: 3, y: 6 }], "right", "purple"),
        makeSnake(5, [{ x: 1, y: 6 }, { x: 1, y: 5 }, { x: 2, y: 5 }, { x: 2, y: 6 }], "down", "orange"),
        makeSnake(6, [{ x: 5, y: 5 }, { x: 5, y: 6 }, { x: 4, y: 6 }], "up", "pink")
      ];
      return {
        levelNumber: 2,
        width: 6,
        height: 8,
        isBoss: false,
        theme,
        snakes: cleanSnakes,
        solutionOrder: [1, 2, 3, 4, 5, 6],
        mechanicHints: ["\u5F2F\u6298\u7684\u5C0F\u86C7\u4E5F\u4F1A\u6CBF\u7740\u86C7\u5934\u671D\u5411\u76F4\u884C\u6ED1\u51FA\u54E6\uFF01"]
      };
    }
    if (levelNumber === 3) {
      const l3Snakes = [
        makeSnake(1, [{ x: 2, y: 0 }, { x: 3, y: 0 }, { x: 3, y: 1 }], "left", "yellow"),
        makeSnake(2, [{ x: 2, y: 2 }, { x: 2, y: 3 }, { x: 1, y: 3 }, { x: 1, y: 4 }], "up", "pink"),
        makeSnake(3, [{ x: 4, y: 2 }, { x: 4, y: 3 }, { x: 3, y: 3 }, { x: 3, y: 4 }], "up", "green"),
        makeSnake(4, [{ x: 0, y: 2 }, { x: 0, y: 3 }, { x: 0, y: 4 }, { x: 0, y: 5 }], "up", "purple"),
        makeSnake(5, [{ x: 4, y: 5 }, { x: 3, y: 5 }, { x: 2, y: 5 }, { x: 1, y: 5 }], "right", "orange"),
        makeSnake(6, [{ x: 2, y: 6 }, { x: 3, y: 6 }, { x: 4, y: 6 }, { x: 5, y: 6 }], "left", "pink"),
        makeSnake(7, [{ x: 5, y: 2 }, { x: 5, y: 3 }, { x: 5, y: 4 }, { x: 5, y: 5 }], "up", "yellow")
      ];
      return {
        levelNumber: 3,
        width: 6,
        height: 8,
        isBoss: false,
        theme,
        snakes: l3Snakes,
        solutionOrder: [1, 4, 2, 3, 7, 5, 6],
        mechanicHints: ["\u89C2\u5BDF\u963B\u6321\u5173\u7CFB\uFF0C\u5148\u9001\u8D70\u6321\u5728\u524D\u9762\u7684\u5C0F\u86C7\uFF01"]
      };
    }
    if (levelNumber === 5) {
      const l5Snakes = [
        makeSnake(1, [{ x: 1, y: 0 }, { x: 2, y: 0 }, { x: 3, y: 0 }, { x: 4, y: 0 }], "left", "pink"),
        makeSnake(2, [{ x: 1, y: 1 }, { x: 1, y: 2 }, { x: 0, y: 2 }, { x: 0, y: 1 }], "up", "purple"),
        makeSnake(3, [{ x: 0, y: 7 }, { x: 0, y: 6 }, { x: 0, y: 5 }], "down", "yellow"),
        makeSnake(4, [{ x: 0, y: 4 }, { x: 0, y: 3 }, { x: 1, y: 3 }, { x: 1, y: 4 }], "down", "pink"),
        makeSnake(5, [{ x: 1, y: 5 }, { x: 1, y: 6 }, { x: 1, y: 7 }, { x: 2, y: 7 }, { x: 3, y: 7 }], "up", "orange"),
        makeSnake(6, [{ x: 3, y: 6 }, { x: 4, y: 6 }, { x: 5, y: 6 }, { x: 5, y: 7 }], "left", "green"),
        makeSnake(7, [{ x: 5, y: 4 }, { x: 5, y: 3 }, { x: 5, y: 2 }, { x: 5, y: 1 }, { x: 5, y: 0 }], "down", "yellow"),
        makeSnake(8, [{ x: 4, y: 1 }, { x: 3, y: 1 }, { x: 2, y: 1 }, { x: 2, y: 2 }], "right", "pink"),
        makeSnake(
          9,
          [
            { x: 2, y: 3 },
            { x: 2, y: 4 },
            { x: 3, y: 4 },
            { x: 3, y: 5 },
            { x: 4, y: 5 },
            { x: 4, y: 4 },
            { x: 4, y: 3 }
          ],
          "up",
          "purple"
        )
      ];
      return {
        levelNumber: 5,
        width: 6,
        height: 8,
        isBoss: true,
        theme,
        snakes: l5Snakes,
        solutionOrder: [1, 2, 3, 4, 5, 6, 7, 8, 9],
        mechanicHints: ["\u{1F525} \u56DE\u65CB Boss \u5173\uFF1A\u6CBF\u7740\u87BA\u65CB\u7F3A\u53E3\u62BD\u4E1D\u5265\u8327\uFF0C\u4E00\u6B65\u6B65\u89E3\u5F00\u5305\u56F4\u5708\uFF01"]
      };
    }
    if (levelNumber === 8) {
      const l8Snakes = [
        makeSnake(1, [{ x: 1, y: 0 }, { x: 2, y: 0 }, { x: 3, y: 0 }, { x: 3, y: 1 }], "left", "pink"),
        makeSnake(2, [{ x: 6, y: 1 }, { x: 6, y: 2 }, { x: 6, y: 3 }, { x: 7, y: 3 }], "up", "yellow"),
        makeSnake(
          3,
          [{ x: 2, y: 2 }, { x: 3, y: 2 }, { x: 4, y: 2 }, { x: 5, y: 2 }],
          "left",
          "purple",
          { iceCount: 2 }
        ),
        makeSnake(4, [{ x: 2, y: 4 }, { x: 2, y: 5 }, { x: 1, y: 5 }, { x: 1, y: 6 }], "up", "green"),
        makeSnake(5, [{ x: 4, y: 4 }, { x: 4, y: 5 }, { x: 5, y: 5 }, { x: 5, y: 6 }], "up", "orange"),
        makeSnake(6, [{ x: 5, y: 3 }, { x: 5, y: 4 }, { x: 6, y: 4 }, { x: 7, y: 4 }], "up", "pink"),
        makeSnake(7, [{ x: 1, y: 7 }, { x: 2, y: 7 }, { x: 3, y: 7 }, { x: 3, y: 8 }], "up", "yellow"),
        makeSnake(8, [{ x: 5, y: 7 }, { x: 4, y: 7 }, { x: 4, y: 8 }, { x: 4, y: 9 }], "up", "purple"),
        makeSnake(14, [{ x: 0, y: 4 }, { x: 0, y: 5 }, { x: 0, y: 6 }, { x: 0, y: 7 }], "right", "green"),
        makeSnake(9, [{ x: 0, y: 8 }, { x: 0, y: 9 }, { x: 1, y: 9 }, { x: 2, y: 9 }], "up", "orange"),
        makeSnake(10, [{ x: 6, y: 8 }, { x: 6, y: 9 }, { x: 7, y: 9 }, { x: 7, y: 8 }], "left", "pink"),
        makeSnake(11, [{ x: 3, y: 10 }, { x: 4, y: 10 }, { x: 5, y: 10 }, { x: 5, y: 11 }], "up", "yellow"),
        makeSnake(12, [{ x: 2, y: 10 }, { x: 1, y: 10 }, { x: 1, y: 11 }, { x: 2, y: 11 }], "right", "green"),
        makeSnake(13, [{ x: 6, y: 6 }, { x: 7, y: 6 }, { x: 7, y: 7 }, { x: 6, y: 7 }], "left", "purple")
      ];
      return {
        levelNumber: 8,
        width: 8,
        height: 12,
        isBoss: false,
        theme,
        snakes: l8Snakes,
        solutionOrder: [1, 2, 3, 4, 5, 6, 7, 8, 14, 9, 10, 11, 12, 13],
        mechanicHints: ["\u2744\uFE0F \u51B0\u51BB\u5C0F\u86C7\u767B\u573A\uFF1A\u5148\u9001\u8D70 2 \u6761\u5916\u56F4\u5C0F\u86C7\uFF0C\u878D\u5316\u51B0\u5757\u540E\u624D\u80FD\u70B9\u51FB\u5B83\uFF01"]
      };
    }
    if (levelNumber === 16) {
      const l16Snakes = [
        makeSnake(1, [{ x: 0, y: 0 }, { x: 0, y: 1 }, { x: 0, y: 2 }, { x: 0, y: 3 }], "left", "green"),
        makeSnake(2, [{ x: 1, y: 2 }, { x: 1, y: 1 }, { x: 1, y: 0 }, { x: 2, y: 0 }], "left", "pink"),
        makeSnake(
          3,
          [{ x: 2, y: 1 }, { x: 3, y: 1 }, { x: 4, y: 1 }, { x: 4, y: 0 }],
          "left",
          "yellow",
          { isKey: true }
        ),
        makeSnake(
          4,
          [{ x: 6, y: 3 }, { x: 5, y: 3 }, { x: 4, y: 3 }, { x: 3, y: 3 }],
          "right",
          "purple",
          { isLocked: true }
        ),
        makeSnake(5, [{ x: 3, y: 4 }, { x: 3, y: 5 }, { x: 2, y: 5 }, { x: 2, y: 4 }], "up", "orange"),
        makeSnake(6, [{ x: 5, y: 4 }, { x: 5, y: 5 }, { x: 4, y: 5 }, { x: 4, y: 6 }], "up", "pink"),
        makeSnake(7, [{ x: 6, y: 4 }, { x: 6, y: 5 }, { x: 7, y: 5 }, { x: 7, y: 6 }], "up", "green"),
        makeSnake(8, [{ x: 4, y: 7 }, { x: 4, y: 8 }, { x: 3, y: 8 }, { x: 3, y: 7 }], "up", "yellow"),
        makeSnake(9, [{ x: 2, y: 6 }, { x: 2, y: 7 }, { x: 1, y: 7 }, { x: 1, y: 6 }], "up", "purple"),
        makeSnake(10, [{ x: 5, y: 6 }, { x: 5, y: 7 }, { x: 6, y: 7 }, { x: 6, y: 6 }], "up", "orange"),
        makeSnake(11, [{ x: 1, y: 8 }, { x: 2, y: 8 }, { x: 2, y: 9 }, { x: 1, y: 9 }], "up", "pink"),
        makeSnake(12, [{ x: 5, y: 8 }, { x: 6, y: 8 }, { x: 6, y: 9 }, { x: 5, y: 9 }], "up", "green"),
        makeSnake(13, [{ x: 3, y: 9 }, { x: 4, y: 9 }, { x: 4, y: 10 }, { x: 3, y: 10 }], "up", "yellow"),
        makeSnake(14, [{ x: 7, y: 7 }, { x: 7, y: 8 }, { x: 7, y: 9 }, { x: 7, y: 10 }], "left", "purple"),
        makeSnake(15, [{ x: 0, y: 5 }, { x: 0, y: 6 }, { x: 0, y: 7 }, { x: 0, y: 8 }], "right", "orange"),
        makeSnake(16, [{ x: 5, y: 10 }, { x: 6, y: 10 }, { x: 6, y: 11 }, { x: 5, y: 11 }], "left", "pink")
      ];
      return {
        levelNumber: 16,
        width: 8,
        height: 12,
        isBoss: false,
        theme,
        snakes: l16Snakes,
        solutionOrder: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15, 14, 16],
        mechanicHints: ["\u{1F511} \u94A5\u5319\u4E0E\u9501\u94FE\u767B\u573A\uFF1A\u5148\u6551\u51FA\u88AB\u6321\u4F4F\u7684\u91D1\u94A5\u5319\u5C0F\u86C7\uFF0C\u624D\u80FD\u89E3\u9501\u94C1\u94FE\u5927\u95E8\uFF01"]
      };
    }
    return null;
  }
  function shuffleInPlace(arr, rand) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }
  function analyzeSolutionDag(snakes, width, height) {
    const n = snakes.length;
    const outDegree = new Array(n).fill(0);
    const depth = new Array(n).fill(1);
    const cellOwner = /* @__PURE__ */ new Map();
    for (let i = 0; i < n; i++) {
      for (const c of snakes[i].cells) {
        cellOwner.set(`${c.x},${c.y}`, i);
      }
    }
    const blockedByAny = new Array(n).fill(false);
    for (let j = 0; j < n; j++) {
      const ray = getExitRay(snakes[j].cells[0], snakes[j].dir, width, height);
      const blockers = /* @__PURE__ */ new Set();
      for (const rp of ray) {
        const owner = cellOwner.get(`${rp.x},${rp.y}`);
        if (owner !== void 0 && owner < j) {
          blockers.add(owner);
        }
      }
      if (blockers.size > 0) {
        blockedByAny[j] = true;
        for (const b of blockers) {
          outDegree[b]++;
          depth[j] = Math.max(depth[j], depth[b] + 1);
        }
      }
    }
    let initialClearables = 0;
    let maxDepth = 1;
    for (let i = 0; i < n; i++) {
      if (!blockedByAny[i]) initialClearables++;
      if (depth[i] > maxDepth) maxDepth = depth[i];
    }
    return { initialClearables, maxDepth, outDegree };
  }
  function generateReverseDAGSnakes(levelNumber, width, height, targetFill, minLen, maxLen, seedOffset) {
    const rand = mulberry32(levelNumber * 9973 + seedOffset * 131 + 42);
    const totalCells = width * height;
    const targetCells = Math.floor(totalCells * targetFill);
    const occupied = Array.from({ length: height }, () => Array(width).fill(0));
    const rayWaiters = Array.from(
      { length: height },
      () => Array.from({ length: width }, () => [])
    );
    const reverseDepth = /* @__PURE__ */ new Map();
    const reversePlaced = [];
    let nextId = 1;
    let filledCells = 0;
    const dirs = ["up", "down", "left", "right"];
    let failStreak = 0;
    const maxSnakes = Math.floor(totalCells / 2);
    while (filledCells < targetCells && reversePlaced.length < maxSnakes && failStreak < 28) {
      const candidates = [];
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          if (occupied[y][x] !== 0) continue;
          for (const dir of dirs) {
            const { x: dx, y: dy } = dirDelta(dir);
            const nx = x - dx;
            const ny = y - dy;
            if (nx < 0 || nx >= width || ny < 0 || ny >= height) continue;
            if (occupied[ny][nx] !== 0) continue;
            const ray2 = getExitRay({ x, y }, dir, width, height);
            let clear = true;
            const raySet = /* @__PURE__ */ new Set();
            for (const rp of ray2) {
              if (occupied[rp.y][rp.x] !== 0) {
                clear = false;
                break;
              }
              raySet.add(`${rp.x},${rp.y}`);
            }
            if (!clear) continue;
            candidates.push({ hx: x, hy: y, dir, nx, ny, raySet, rayLen: ray2.length });
          }
        }
      }
      if (candidates.length === 0) {
        break;
      }
      shuffleInPlace(candidates, rand);
      const sampleSize = Math.min(candidates.length, 72);
      let bestPlacement = null;
      const desiredLen = filledCells > targetCells * 0.85 ? Math.max(2, minLen) : minLen + Math.floor(rand() * (maxLen - minLen + 1));
      for (let i = 0; i < sampleSize; i++) {
        const cand = candidates[i];
        const cells = [
          { x: cand.hx, y: cand.hy },
          { x: cand.nx, y: cand.ny }
        ];
        const usedLocal = /* @__PURE__ */ new Set([
          `${cand.hx},${cand.hy}`,
          `${cand.nx},${cand.ny}`
        ]);
        let curX = cand.nx;
        let curY = cand.ny;
        while (cells.length < desiredLen) {
          const neighbors = [];
          for (const ndir of dirs) {
            const { x: ndx, y: ndy } = dirDelta(ndir);
            const tx = curX + ndx;
            const ty = curY + ndy;
            if (tx < 0 || tx >= width || ty < 0 || ty >= height) continue;
            if (occupied[ty][tx] !== 0) continue;
            const key = `${tx},${ty}`;
            if (usedLocal.has(key) || cand.raySet.has(key)) continue;
            const waiters = rayWaiters[ty][tx];
            let maxWDepth = 0;
            for (const wid of waiters) {
              const wd = reverseDepth.get(wid) ?? 1;
              if (wd > maxWDepth) maxWDepth = wd;
            }
            const rayBonus = waiters.length > 0 ? 3.5 + maxWDepth * 1.6 : 0;
            neighbors.push({ x: tx, y: ty, weight: 1 + rayBonus + rand() * 1.4 });
          }
          if (neighbors.length === 0) break;
          neighbors.sort((a, b) => b.weight - a.weight);
          const pick = neighbors[0];
          cells.push({ x: pick.x, y: pick.y });
          usedLocal.add(`${pick.x},${pick.y}`);
          curX = pick.x;
          curY = pick.y;
        }
        if (cells.length < 2) continue;
        const blockedWaiters = /* @__PURE__ */ new Set();
        let maxWaiterDepth = 0;
        for (const c of cells) {
          for (const wid of rayWaiters[c.y][c.x]) {
            blockedWaiters.add(wid);
            const wd = reverseDepth.get(wid) ?? 1;
            if (wd > maxWaiterDepth) maxWaiterDepth = wd;
          }
        }
        const chainDepth = blockedWaiters.size > 0 ? 1 + maxWaiterDepth : 1;
        let bends = 0;
        for (let k = 2; k < cells.length; k++) {
          const dx1 = cells[k - 1].x - cells[k - 2].x;
          const dy1 = cells[k - 1].y - cells[k - 2].y;
          const dx2 = cells[k].x - cells[k - 1].x;
          const dy2 = cells[k].y - cells[k - 1].y;
          if (dx1 !== dx2 || dy1 !== dy2) bends++;
        }
        let score = chainDepth * 5.5 + blockedWaiters.size * 4.5 + bends * 1.3 + cells.length * 1.1;
        if (cand.rayLen > 0) score += 1.5;
        if (reversePlaced.length > 0 && blockedWaiters.size === 0) {
          score -= 4;
        }
        if (!bestPlacement || score > bestPlacement.score) {
          bestPlacement = { cells, dir: cand.dir, score, depth: chainDepth };
        }
      }
      if (!bestPlacement) {
        failStreak++;
        continue;
      }
      failStreak = 0;
      const snakeId = nextId++;
      const color = COLOR_ORDER[(snakeId + Math.floor(rand() * COLOR_ORDER.length)) % COLOR_ORDER.length];
      const snake = makeSnake(snakeId, bestPlacement.cells, bestPlacement.dir, color);
      for (const c of snake.cells) {
        occupied[c.y][c.x] = snake.id;
      }
      const ray = getExitRay(snake.cells[0], snake.dir, width, height);
      for (const rp of ray) {
        rayWaiters[rp.y][rp.x].push(snake.id);
      }
      reverseDepth.set(snake.id, bestPlacement.depth);
      reversePlaced.push(snake);
      filledCells += snake.cells.length;
    }
    const forwardSnakes = [...reversePlaced].reverse();
    const solutionOrder = forwardSnakes.map((s) => s.id);
    const stats = analyzeSolutionDag(forwardSnakes, width, height);
    return { snakes: forwardSnakes, solutionOrder, stats };
  }
  function applyAdvancedMechanics(levelNumber, snakes, stats, isBoss) {
    const hints = [];
    const count = snakes.length;
    if (count < 3) return hints;
    if (levelNumber >= 8) {
      const useFrozen = levelNumber <= 12 || isBoss || levelNumber % 2 === 0 || levelNumber >= 20;
      if (useFrozen) {
        const targetFrozen = levelNumber <= 9 ? 1 : levelNumber === 10 ? Math.min(3, Math.max(2, Math.floor(count * 0.22))) : isBoss ? Math.min(4, Math.max(2, Math.floor(count * 0.24))) : Math.min(3, Math.max(1, Math.floor(count * 0.16)));
        const minIdx = Math.max(2, Math.floor(count * 0.22));
        const candidateIndices = [];
        for (let i = minIdx; i < count; i++) {
          candidateIndices.push(i);
        }
        candidateIndices.sort((a, b) => {
          const diffOut = stats.outDegree[b] - stats.outDegree[a];
          if (diffOut !== 0) return diffOut;
          return a - b;
        });
        const maxIceCap = levelNumber <= 12 ? 3 : levelNumber <= 24 ? 5 : 6;
        let applied = 0;
        for (const idx of candidateIndices) {
          if (applied >= targetFrozen) break;
          const s = snakes[idx];
          if (!s.isKey && !s.isLocked && s.iceCount === 0) {
            const desired = Math.min(maxIceCap, 2 + applied * 2);
            s.iceCount = Math.max(1, Math.min(idx, desired));
            applied++;
          }
        }
        if (applied > 0 && (levelNumber <= 10 || isBoss)) {
          hints.push("\u2744\uFE0F \u51B0\u51BB\u86C7\uFF1A\u6BCF\u9001\u8D701\u6761\u5176\u4ED6\u5C0F\u86C7\uFF0C\u51B0\u5C42\u8BA1\u6570-1\uFF0C\u5F52\u96F6\u540E\u89E3\u51BB\uFF01");
        }
      }
    }
    if (levelNumber >= 16 && count >= 5) {
      const useKeyLock = levelNumber === 16 || levelNumber === 18 || levelNumber === 20 || levelNumber === 25 || isBoss || levelNumber % 2 === 0;
      if (useKeyLock) {
        let keyIndex = -1;
        const maxKeyIdx = Math.max(2, Math.floor(count * 0.45));
        for (let i = Math.min(2, maxKeyIdx - 1); i >= 1; i--) {
          if (snakes[i].iceCount === 0 && !snakes[i].isLocked) {
            keyIndex = i;
            break;
          }
        }
        if (keyIndex < 0) {
          for (let i = 0; i < maxKeyIdx; i++) {
            if (snakes[i].iceCount === 0 && !snakes[i].isLocked) {
              keyIndex = i;
              break;
            }
          }
        }
        if (keyIndex >= 0) {
          snakes[keyIndex].isKey = true;
          const lockCandidates = [];
          for (let i = keyIndex + 2; i < count; i++) {
            if (snakes[i].iceCount === 0 && !snakes[i].isKey) {
              lockCandidates.push(i);
            }
          }
          lockCandidates.sort((a, b) => stats.outDegree[b] - stats.outDegree[a]);
          const lockTargetCount = isBoss || levelNumber >= 30 ? 2 : 1;
          let locked = 0;
          for (const idx of lockCandidates) {
            if (locked >= lockTargetCount) break;
            snakes[idx].isLocked = true;
            locked++;
          }
          if (locked === 0) {
            snakes[keyIndex].isKey = false;
          } else if (levelNumber === 16 || levelNumber === 20 || levelNumber === 25 || isBoss) {
            hints.push("\u{1F511} \u94A5\u5319\u4E0E\u9501\u94FE\uFF1A\u5148\u6551\u51FA\u91D1\u94A5\u5319\u5C0F\u86C7\uFF0C\u94C1\u94FE\u5C0F\u86C7\u4F1A\u81EA\u52A8\u89E3\u9501\uFF01");
          }
        }
      }
    }
    if (levelNumber >= 32 && count >= 5) {
      const useMystery = levelNumber === 32 || levelNumber === 40 || isBoss || levelNumber % 3 === 2;
      if (useMystery) {
        const mysteryTarget = isBoss ? 3 : 2;
        let wrapped = 0;
        const startIdx = levelNumber >= 50 ? 2 : 1;
        for (let i = startIdx; i < count && wrapped < mysteryTarget; i += 2) {
          const s = snakes[i];
          if (s.iceCount === 0 && !s.isLocked && !s.isKey) {
            s.isMystery = true;
            wrapped++;
          }
        }
        if (wrapped > 0 && (levelNumber === 32 || levelNumber === 40 || isBoss)) {
          hints.push("\u{1F381} \u76F2\u76D2\u86C7\uFF1A\u70B9\u51FB\u6495\u5F00\u793C\u76D2\u663E\u9732\u671D\u5411\uFF08\u4E0D\u6263\u7EA2\u5FC3\uFF09\uFF0C\u524D\u65B9\u7545\u901A\u76F4\u63A5\u6E9C\u8D70\uFF01");
        }
      }
    }
    if (levelNumber >= 50 && count >= 5) {
      const useAlarm = levelNumber === 50 || levelNumber === 60 || isBoss || levelNumber % 2 === 0;
      if (useAlarm) {
        const alarmTarget = isBoss ? 2 : 1;
        let added = 0;
        for (let i = 1; i < Math.min(count, 8) && added < alarmTarget; i++) {
          const s = snakes[i];
          if (s.iceCount === 0 && !s.isLocked && !s.isMystery) {
            const steps = Math.max(5, i + 3);
            s.alarmSteps = steps;
            s.alarmMax = steps;
            added++;
          }
        }
        if (added > 0 && (levelNumber === 50 || levelNumber === 60 || isBoss)) {
          hints.push("\u23F0 \u95F9\u949F\u86C7\uFF1A\u5728\u5012\u8BA1\u65F6\u6B65\u6570\u5F52\u96F6\u524D\u9001\u8D70\u5B83\uFF0C\u5426\u5219\u6263\u96641\u9897\u7EA2\u5FC3\u5E76\u91CD\u7F6E\uFF01");
        }
      }
    }
    return hints;
  }
  function verifyLevelSolvable(level) {
    const seen = /* @__PURE__ */ new Set();
    for (const s of level.snakes) {
      if (s.cells.length < 2) return false;
      for (let i = 0; i < s.cells.length; i++) {
        const c = s.cells[i];
        if (c.x < 0 || c.x >= level.width || c.y < 0 || c.y >= level.height) return false;
        const k = `${c.x},${c.y}`;
        if (seen.has(k)) return false;
        seen.add(k);
        if (i > 0) {
          const dist = Math.abs(c.x - s.cells[i - 1].x) + Math.abs(c.y - s.cells[i - 1].y);
          if (dist !== 1) return false;
        }
      }
    }
    const sim = level.snakes.map((s) => ({ ...s, cells: [...s.cells], removed: false }));
    const byId = new Map(sim.map((s) => [s.id, s]));
    for (const id of level.solutionOrder) {
      const target = byId.get(id);
      if (!target || target.removed) return false;
      if (!isSnakeClearable(target, sim, level.width, level.height)) {
        return false;
      }
      if (target.alarmSteps !== null && target.alarmSteps <= 0) return false;
      for (const other of sim) {
        if (!other.removed && other.id !== target.id && other.alarmSteps !== null) {
          other.alarmSteps--;
          if (other.alarmSteps <= 0) return false;
        }
      }
      target.removed = true;
      for (const other of sim) {
        if (!other.removed && other.iceCount > 0) {
          other.iceCount = Math.max(0, other.iceCount - 1);
        }
      }
    }
    return sim.every((s) => s.removed);
  }
  function generateLevel(levelNumber, selectedTheme = "auto") {
    const safeLevel = Math.max(1, Math.floor(levelNumber));
    const theme = getThemeForLevel(safeLevel, selectedTheme);
    const handcrafted = buildHandcraftedLevel(safeLevel, theme);
    if (handcrafted) {
      return handcrafted;
    }
    const spec = getBoardSpec(safeLevel);
    let bestConfig = null;
    let bestQuality = -Infinity;
    const attemptBudget = spec.isBoss ? 8 : 5;
    for (let attempt = 0; attempt < attemptBudget + 6; attempt++) {
      const { snakes: snakes2, solutionOrder: solutionOrder2, stats } = generateReverseDAGSnakes(
        safeLevel,
        spec.width,
        spec.height,
        spec.targetFill,
        spec.minLen,
        spec.maxLen,
        attempt
      );
      const mechanicHints = applyAdvancedMechanics(safeLevel, snakes2, stats, spec.isBoss);
      const config = {
        levelNumber: safeLevel,
        width: spec.width,
        height: spec.height,
        isBoss: spec.isBoss,
        theme,
        snakes: snakes2,
        solutionOrder: solutionOrder2,
        mechanicHints
      };
      if (snakes2.length >= 3 && verifyLevelSolvable(config)) {
        const filled = snakes2.reduce((acc, s) => acc + s.cells.length, 0);
        const quality = stats.maxDepth * 12 + (snakes2.length - stats.initialClearables * 2) * 3 + filled * 0.6;
        if (quality > bestQuality) {
          bestQuality = quality;
          bestConfig = config;
        }
        if (attempt >= attemptBudget - 1 && bestConfig) {
          break;
        }
      }
    }
    if (bestConfig) {
      return bestConfig;
    }
    const { snakes, solutionOrder } = generateReverseDAGSnakes(
      safeLevel,
      spec.width,
      spec.height,
      0.55,
      2,
      4,
      999
    );
    return {
      levelNumber: safeLevel,
      width: spec.width,
      height: spec.height,
      isBoss: spec.isBoss,
      theme,
      snakes,
      solutionOrder,
      mechanicHints: []
    };
  }

  // src/snakeRenderer.ts
  function sampleExtendedPolyline(extended, dist) {
    const maxIdx = extended.length - 1;
    const clamped = Math.max(0, Math.min(maxIdx, dist));
    const idx = Math.min(maxIdx - 1, Math.floor(clamped));
    const frac = clamped - idx;
    const a = extended[idx];
    const b = extended[idx + 1];
    return {
      x: a.x + (b.x - a.x) * frac,
      y: a.y + (b.y - a.y) * frac,
      angle: Math.atan2(b.y - a.y, b.x - a.x)
    };
  }
  function dirToAngle(dir) {
    switch (dir) {
      case "right":
        return 0;
      case "down":
        return Math.PI / 2;
      case "left":
        return Math.PI;
      case "up":
        return -Math.PI / 2;
    }
  }
  var SnakeVisual = class {
    id;
    state;
    container;
    gfx;
    badgeIcon = null;
    alarmText = null;
    iceText = null;
    currentBadgeKey = "";
    constructor(scene, entity, seedIndex) {
      this.id = entity.id;
      this.state = {
        entity,
        slideProgress: 0,
        squashX: 1,
        squashY: 1,
        expression: "idle",
        blinkTimer: 1.5 + seedIndex * 1.37 % 3.2,
        isBlinking: false,
        tongueTimer: 2.2 + seedIndex * 0.91 % 3.5,
        isTongueOut: false,
        wigglePhase: seedIndex * 1.1,
        dizzyPhase: 0,
        hinted: false,
        scanned: false,
        opacity: 1,
        swirlAngle: 0,
        swirlScale: 1
      };
      this.container = scene.add.container(0, 0);
      this.gfx = scene.add.graphics();
      this.container.add(this.gfx);
      this.badgeIcon = scene.add.image(0, 0, "prop_gift");
      this.badgeIcon.setVisible(false);
      this.container.add(this.badgeIcon);
      this.iceText = scene.add.text(0, 0, "", {
        fontFamily: "'LilitaOne', 'VarelaRound', 'Microsoft YaHei', sans-serif",
        fontSize: "15px",
        fontStyle: "bold",
        color: "#FFFFFF",
        stroke: "#245B7A",
        strokeThickness: 4
      }).setOrigin(0.5);
      this.iceText.setVisible(false);
      this.container.add(this.iceText);
      this.alarmText = scene.add.text(0, 0, "", {
        fontFamily: "'LilitaOne', 'VarelaRound', 'Microsoft YaHei', sans-serif",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#FFFFFF",
        stroke: "#3A2438",
        strokeThickness: 4
      }).setOrigin(0.5);
      this.alarmText.setVisible(false);
      this.container.add(this.alarmText);
    }
    updateIdle(dt) {
      const s = this.state;
      s.wigglePhase += dt * 2.4;
      if (s.expression === "dizzy") {
        s.dizzyPhase += dt * 6.5;
      }
      s.blinkTimer -= dt;
      if (s.blinkTimer <= 0) {
        if (s.isBlinking) {
          s.isBlinking = false;
          s.blinkTimer = 2.6 + Math.random() * 2.4;
        } else {
          s.isBlinking = true;
          s.blinkTimer = 0.13;
        }
      }
      s.tongueTimer -= dt;
      if (s.tongueTimer <= 0) {
        if (s.isTongueOut) {
          s.isTongueOut = false;
          s.tongueTimer = 2.8 + Math.random() * 2.8;
        } else {
          s.isTongueOut = true;
          s.tongueTimer = 0.28;
        }
      }
    }
    destroy() {
      this.container.destroy(true);
    }
    render(cellSize, boardOriginX, boardOriginY, boardWidth, boardHeight, skin, timeSec) {
      const st = this.state;
      const entity = st.entity;
      if (entity.removed && st.opacity <= 0.01) {
        this.container.setVisible(false);
        return;
      }
      this.container.setVisible(true);
      this.container.setAlpha(st.opacity);
      const g = this.gfx;
      g.clear();
      const palette = MACARON_COLORS[entity.color];
      const len = entity.cells.length;
      const bodyWidth = cellSize * 0.56;
      const outlineWidth = Math.max(2.6, cellSize * 0.085);
      const { x: dx, y: dy } = dirDelta(entity.dir);
      const reversed = [...entity.cells].reverse();
      const maxExtra = Math.max(boardWidth, boardHeight) + len + 4;
      const headCell = entity.cells[0];
      const extended = [...reversed];
      for (let step = 1; step <= maxExtra; step++) {
        extended.push({ x: headCell.x + dx * step, y: headCell.y + dy * step });
      }
      const startDist = Math.max(0, st.slideProgress);
      const endDist = Math.max(startDist + 0.15, st.slideProgress + (len - 1));
      const toPx = (gx, gy) => ({
        x: boardOriginX + (gx + 0.5) * cellSize,
        y: boardOriginY + (gy + 0.5) * cellSize
      });
      const tailSample = sampleExtendedPolyline(extended, startDist);
      const headSample = sampleExtendedPolyline(extended, endDist);
      const rawPts = [toPx(tailSample.x, tailSample.y)];
      const firstInt = Math.floor(startDist) + 1;
      const lastInt = Math.floor(endDist);
      for (let i = firstInt; i <= lastInt; i++) {
        if (i >= 0 && i < extended.length) {
          rawPts.push(toPx(extended[i].x, extended[i].y));
        }
      }
      rawPts.push(toPx(headSample.x, headSample.y));
      const wiggle = st.slideProgress === 0 && !entity.iceCount && !entity.isLocked ? Math.sin(st.wigglePhase) * cellSize * 0.022 : 0;
      if (st.swirlScale < 0.99 || st.swirlAngle !== 0) {
        const headPx2 = rawPts[rawPts.length - 1];
        this.container.setPosition(headPx2.x, headPx2.y);
        this.container.setRotation(st.swirlAngle);
        this.container.setScale(st.swirlScale);
        for (const p of rawPts) {
          p.x -= headPx2.x;
          p.y -= headPx2.y;
        }
      } else {
        this.container.setPosition(0, 0);
        this.container.setRotation(0);
        this.container.setScale(1);
      }
      const strokeSpineWithRoundJoins = (width, color, alpha = 1, offsetY = 0) => {
        g.lineStyle(width, color, alpha);
        g.beginPath();
        g.moveTo(rawPts[0].x, rawPts[0].y + offsetY);
        for (let i = 1; i < rawPts.length; i++) {
          g.lineTo(rawPts[i].x, rawPts[i].y + offsetY);
        }
        g.strokePath();
        g.fillStyle(color, alpha);
        for (let i = 0; i < rawPts.length - 1; i++) {
          g.fillCircle(rawPts[i].x, rawPts[i].y + offsetY, width / 2);
        }
      };
      const drawCapCircle = (x, y, r, color, alpha = 1) => {
        g.fillStyle(color, alpha);
        g.fillCircle(x, y, r);
      };
      if (st.scanned || st.hinted) {
        const pulse = 0.65 + 0.35 * Math.sin(timeSec * 7);
        const auraColor = st.hinted ? 16765276 : 4124821;
        const auraW = bodyWidth + outlineWidth * 2 + cellSize * (0.16 + 0.06 * pulse);
        strokeSpineWithRoundJoins(auraW, auraColor, 0.55 + 0.25 * pulse);
        drawCapCircle(
          rawPts[rawPts.length - 1].x,
          rawPts[rawPts.length - 1].y,
          (bodyWidth * 1.15 + outlineWidth * 2 + cellSize * 0.18) / 2,
          auraColor,
          0.65
        );
      }
      const shadowOffset = Math.max(3, cellSize * 0.07);
      strokeSpineWithRoundJoins(bodyWidth + outlineWidth * 2, 2758697, 0.2, shadowOffset);
      const outerW = bodyWidth + outlineWidth * 2;
      strokeSpineWithRoundJoins(outerW, OUTLINE_COLOR, 1);
      if (skin === "hotdog") {
        strokeSpineWithRoundJoins(bodyWidth, 15907444, 1);
        strokeSpineWithRoundJoins(bodyWidth * 0.62, palette.main, 1);
        strokeSpineWithRoundJoins(bodyWidth * 0.16, 16769126, 0.95, -bodyWidth * 0.05);
      } else if (skin === "neon") {
        strokeSpineWithRoundJoins(bodyWidth, 2959442, 1);
        strokeSpineWithRoundJoins(bodyWidth * 0.78, palette.main, 0.9);
        strokeSpineWithRoundJoins(bodyWidth * 0.2, 10287359, 0.95);
      } else {
        strokeSpineWithRoundJoins(bodyWidth, palette.main, 1);
        strokeSpineWithRoundJoins(bodyWidth * 0.34, palette.highlight, 0.72, -bodyWidth * 0.14);
      }
      if (skin === "luckycat" || skin === "dragon" || skin === "pudding") {
        const segStep = 0.75;
        for (let d = startDist + 0.55; d < endDist - 0.35; d += segStep) {
          const sp = sampleExtendedPolyline(extended, d);
          const px = toPx(sp.x, sp.y);
          const adjX = st.swirlScale < 0.99 ? px.x - rawPts[rawPts.length - 1].x : px.x;
          const adjY = st.swirlScale < 0.99 ? px.y - rawPts[rawPts.length - 1].y : px.y;
          if (skin === "luckycat") {
            g.fillStyle(palette.dark, 0.45);
            g.fillCircle(adjX, adjY, bodyWidth * 0.16);
          } else if (skin === "dragon") {
            g.fillStyle(16769400, 0.85);
            g.fillCircle(adjX, adjY, bodyWidth * 0.16);
          } else {
            g.fillStyle(16777215, 0.42);
            g.fillCircle(adjX - bodyWidth * 0.1, adjY - bodyWidth * 0.18, bodyWidth * 0.08);
          }
        }
      }
      const tailPx = rawPts[0];
      if (skin === "luckycat") {
        const tipX = tailPx.x - Math.cos(tailSample.angle) * cellSize * 0.18;
        const tipY = tailPx.y - Math.sin(tailSample.angle) * cellSize * 0.18;
        g.fillStyle(OUTLINE_COLOR, 1);
        g.fillCircle(tipX, tipY, bodyWidth * 0.36 + outlineWidth);
        g.fillStyle(palette.highlight, 1);
        g.fillCircle(tipX, tipY, bodyWidth * 0.36);
      } else if (skin === "dragon") {
        const tipX = tailPx.x - Math.cos(tailSample.angle) * cellSize * 0.16;
        const tipY = tailPx.y - Math.sin(tailSample.angle) * cellSize * 0.16;
        g.fillStyle(OUTLINE_COLOR, 1);
        g.fillCircle(tipX, tipY, bodyWidth * 0.32 + outlineWidth);
        g.fillStyle(16765276, 1);
        g.fillCircle(tipX, tipY, bodyWidth * 0.32);
      }
      if (entity.isLocked) {
        for (let d = startDist + 0.35; d < endDist - 0.15; d += 0.65) {
          const sp = sampleExtendedPolyline(extended, d);
          const rawPx = toPx(sp.x, sp.y);
          const px = st.swirlScale < 0.99 ? { x: rawPx.x - rawPts[rawPts.length - 1].x, y: rawPx.y - rawPts[rawPts.length - 1].y } : rawPx;
          const perpX = -Math.sin(sp.angle) * bodyWidth * 0.52;
          const perpY = Math.cos(sp.angle) * bodyWidth * 0.52;
          const slantX = Math.cos(sp.angle) * bodyWidth * 0.14;
          const slantY = Math.sin(sp.angle) * bodyWidth * 0.14;
          g.lineStyle(Math.max(3.5, cellSize * 0.095), 2898506, 0.98);
          g.beginPath();
          g.moveTo(px.x - perpX - slantX, px.y - perpY - slantY);
          g.lineTo(px.x + perpX + slantX, px.y + perpY + slantY);
          g.strokePath();
          g.lineStyle(Math.max(1.8, cellSize * 0.045), 12966122, 0.98);
          g.beginPath();
          g.moveTo(px.x - perpX - slantX, px.y - perpY - slantY);
          g.lineTo(px.x + perpX + slantX, px.y + perpY + slantY);
          g.strokePath();
          g.fillStyle(2898506, 1);
          g.fillCircle(px.x, px.y, Math.max(2.5, cellSize * 0.07));
          g.fillStyle(14412278, 1);
          g.fillCircle(px.x, px.y, Math.max(1.3, cellSize * 0.036));
        }
      }
      const headPx = rawPts[rawPts.length - 1];
      const headAngle = dirToAngle(entity.dir);
      const headRadius = bodyWidth * 0.62 * Math.max(st.squashX, 0.85);
      if (!entity.isMystery) {
        this.drawHead(
          g,
          headPx.x + Math.cos(headAngle) * wiggle,
          headPx.y + Math.sin(headAngle) * wiggle,
          headRadius,
          outlineWidth,
          headAngle,
          palette,
          skin,
          st,
          cellSize
        );
      } else {
        g.fillStyle(OUTLINE_COLOR, 1);
        g.fillCircle(headPx.x, headPx.y, headRadius + outlineWidth);
        g.fillStyle(palette.main, 1);
        g.fillCircle(headPx.x, headPx.y, headRadius);
      }
      if (entity.iceCount > 0) {
        strokeSpineWithRoundJoins(bodyWidth + outlineWidth * 2.2, 2389158, 0.82);
        drawCapCircle(headPx.x, headPx.y, headRadius + outlineWidth * 1.9, 2389158, 0.82);
        strokeSpineWithRoundJoins(bodyWidth + outlineWidth * 0.8, 8381183, 0.46);
        drawCapCircle(headPx.x, headPx.y, headRadius + outlineWidth * 0.6, 8381183, 0.46);
        strokeSpineWithRoundJoins(bodyWidth * 0.42, 15268863, 0.58, -bodyWidth * 0.14);
        g.lineStyle(Math.max(1.8, cellSize * 0.045), 16777215, 0.82);
        for (let d = startDist + 0.4; d < endDist - 0.15; d += 0.85) {
          const sp = sampleExtendedPolyline(extended, d);
          const rawPx = toPx(sp.x, sp.y);
          const px = st.swirlScale < 0.99 ? { x: rawPx.x - headPx.x, y: rawPx.y - headPx.y } : rawPx;
          const tick = cellSize * 0.13;
          g.beginPath();
          g.moveTo(px.x - tick, px.y + tick * 0.6);
          g.lineTo(px.x + tick * 0.6, px.y - tick);
          g.strokePath();
        }
      }
      if (st.hinted && !entity.removed) {
        const bounce = Math.sin(timeSec * 8) * cellSize * 0.12;
        const ax = headPx.x + dx * (cellSize * 0.72 + bounce);
        const ay = headPx.y + dy * (cellSize * 0.72 + bounce);
        this.drawArrow(g, ax, ay, headAngle, cellSize * 0.28);
      }
      this.updateOverlays(g, rawPts, headPx, cellSize, entity, timeSec, dx, dy);
    }
    drawArrow(g, x, y, angle, size) {
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const tipX = x + cos * size;
      const tipY = y + sin * size;
      const leftX = x - cos * size * 0.5 - sin * size * 0.85;
      const leftY = y - sin * size * 0.5 + cos * size * 0.85;
      const rightX = x - cos * size * 0.5 + sin * size * 0.85;
      const rightY = y - sin * size * 0.5 - cos * size * 0.85;
      g.fillStyle(OUTLINE_COLOR, 1);
      g.fillTriangle(tipX + cos * 3, tipY + sin * 3, leftX - sin * 3, leftY + cos * 3, rightX + sin * 3, rightY - cos * 3);
      g.fillStyle(16765276, 1);
      g.fillTriangle(tipX, tipY, leftX, leftY, rightX, rightY);
    }
    drawSnowflakeIcon(g, cx, cy, r) {
      g.lineStyle(Math.max(1.6, r * 0.28), 1797288, 1);
      for (let k = 0; k < 3; k++) {
        const a = Math.PI / 3 * k;
        const cos = Math.cos(a) * r;
        const sin = Math.sin(a) * r;
        g.beginPath();
        g.moveTo(cx - cos, cy - sin);
        g.lineTo(cx + cos, cy + sin);
        g.strokePath();
      }
      g.fillStyle(16777215, 1);
      g.fillCircle(cx, cy, Math.max(1.5, r * 0.26));
    }
    drawHead(g, hx, hy, r, outline, angle, palette, skin, st, cellSize) {
      const fwdX = Math.cos(angle);
      const fwdY = Math.sin(angle);
      const sideX = -fwdY;
      const sideY = fwdX;
      if (skin === "luckycat") {
        for (const s of [-1, 1]) {
          const earBaseX = hx - fwdX * r * 0.1 + sideX * s * r * 0.78;
          const earBaseY = hy - fwdY * r * 0.1 + sideY * s * r * 0.78;
          const earTipX = earBaseX - fwdX * r * 0.35 + sideX * s * r * 0.45;
          const earTipY = earBaseY - fwdY * r * 0.35 + sideY * s * r * 0.45;
          g.fillStyle(OUTLINE_COLOR, 1);
          g.fillCircle(earTipX, earTipY, r * 0.34 + outline);
          g.fillStyle(palette.main, 1);
          g.fillCircle(earTipX, earTipY, r * 0.34);
          g.fillStyle(16754882, 1);
          g.fillCircle(earTipX, earTipY, r * 0.18);
        }
      } else if (skin === "dragon") {
        for (const s of [-1, 1]) {
          const hornX = hx - fwdX * r * 0.25 + sideX * s * r * 0.72;
          const hornY = hy - fwdY * r * 0.25 + sideY * s * r * 0.72;
          const tipX = hornX - fwdX * r * 0.45 + sideX * s * r * 0.28;
          const tipY = hornY - fwdY * r * 0.45 + sideY * s * r * 0.28;
          g.lineStyle(r * 0.26 + outline * 1.4, OUTLINE_COLOR, 1);
          g.beginPath();
          g.moveTo(hornX, hornY);
          g.lineTo(tipX, tipY);
          g.strokePath();
          g.lineStyle(r * 0.26, 16765276, 1);
          g.beginPath();
          g.moveTo(hornX, hornY);
          g.lineTo(tipX, tipY);
          g.strokePath();
        }
      }
      if (st.isTongueOut && st.expression === "idle" || st.expression === "happy") {
        const tLen = r * 0.55;
        const tx = hx + fwdX * (r + tLen);
        const ty = hy + fwdY * (r + tLen);
        g.lineStyle(Math.max(2.5, r * 0.18), 16731262, 1);
        g.beginPath();
        g.moveTo(hx + fwdX * r * 0.7, hy + fwdY * r * 0.7);
        g.lineTo(tx, ty);
        g.strokePath();
      }
      const rx = r * st.squashX;
      const ry = r * st.squashY;
      const headR = (rx + ry) * 0.5;
      g.fillStyle(OUTLINE_COLOR, 1);
      g.fillCircle(hx, hy, headR + outline);
      const headFill = skin === "neon" ? 3880299 : palette.main;
      g.fillStyle(headFill, 1);
      g.fillCircle(hx, hy, headR);
      g.fillStyle(skin === "neon" ? 9370111 : palette.highlight, skin === "neon" ? 0.55 : 0.75);
      g.fillCircle(hx - fwdX * headR * 0.22 - sideX * headR * 0.15, hy - fwdY * headR * 0.22 - sideY * headR * 0.15, headR * 0.34);
      if (skin === "luckycat") {
        const bellX = hx - fwdX * headR * 0.75;
        const bellY = hy - fwdY * headR * 0.75;
        g.fillStyle(OUTLINE_COLOR, 1);
        g.fillCircle(bellX, bellY, headR * 0.26 + 2);
        g.fillStyle(16765276, 1);
        g.fillCircle(bellX, bellY, headR * 0.26);
      }
      for (const s of [-1, 1]) {
        const cx = hx + fwdX * headR * 0.08 + sideX * s * headR * 0.58;
        const cy = hy + fwdY * headR * 0.08 + sideY * s * headR * 0.58;
        g.fillStyle(palette.cheek, 0.72);
        g.fillCircle(cx, cy, headR * 0.2);
      }
      const eyeFwd = headR * 0.26;
      const eyeSpread = headR * 0.42;
      const eyeR = Math.max(2.6, headR * 0.22);
      for (const s of [-1, 1]) {
        const ex = hx + fwdX * eyeFwd + sideX * s * eyeSpread;
        const ey = hy + fwdY * eyeFwd + sideY * s * eyeSpread;
        if (st.expression === "happy") {
          g.lineStyle(Math.max(2.2, eyeR * 0.65), OUTLINE_COLOR, 1);
          g.beginPath();
          g.arc(ex, ey + eyeR * 0.2, eyeR * 0.9, Math.PI * 1.15, Math.PI * 1.85);
          g.strokePath();
        } else if (st.expression === "dizzy") {
          const sz = eyeR * 0.85;
          g.lineStyle(Math.max(2.2, eyeR * 0.6), OUTLINE_COLOR, 1);
          g.beginPath();
          g.moveTo(ex - sz, ey - sz);
          g.lineTo(ex + sz, ey + sz);
          g.moveTo(ex + sz, ey - sz);
          g.lineTo(ex - sz, ey + sz);
          g.strokePath();
          g.fillStyle(7001855, 0.95);
          g.fillCircle(ex + sideX * s * eyeR * 0.7, ey + sideY * s * eyeR * 0.7 + 2, eyeR * 0.45);
        } else if (st.expression === "starry" || st.hinted) {
          g.fillStyle(OUTLINE_COLOR, 1);
          g.fillCircle(ex, ey, eyeR * 1.25);
          g.fillStyle(16769372, 1);
          g.fillCircle(ex, ey, eyeR * 0.88);
          g.fillStyle(16777215, 1);
          g.fillCircle(ex - eyeR * 0.25, ey - eyeR * 0.25, eyeR * 0.35);
        } else if (st.isBlinking) {
          g.lineStyle(Math.max(2, eyeR * 0.55), OUTLINE_COLOR, 1);
          g.beginPath();
          g.moveTo(ex - sideX * eyeR, ey - sideY * eyeR);
          g.lineTo(ex + sideX * eyeR, ey + sideY * eyeR);
          g.strokePath();
        } else {
          const eyeBg = skin === "neon" ? 5175551 : OUTLINE_COLOR;
          g.fillStyle(eyeBg, 1);
          g.fillCircle(ex, ey, eyeR);
          g.fillStyle(16777215, 1);
          g.fillCircle(ex - eyeR * 0.28 + fwdX * eyeR * 0.2, ey - eyeR * 0.28 + fwdY * eyeR * 0.2, eyeR * 0.38);
        }
      }
      const noseX = hx + fwdX * headR * 0.68;
      const noseY = hy + fwdY * headR * 0.68;
      g.fillStyle(16777215, 0.82);
      g.fillCircle(noseX, noseY, Math.max(2, cellSize * 0.045));
      if (st.expression === "dizzy") {
        for (let k = 0; k < 3; k++) {
          const a = st.dizzyPhase + k * Math.PI * 2 / 3;
          const sx = hx + Math.cos(a) * headR * 0.95;
          const sy = hy - headR * 0.75 + Math.sin(a) * headR * 0.3;
          g.fillStyle(OUTLINE_COLOR, 1);
          g.fillCircle(sx, sy, Math.max(4, cellSize * 0.095));
          g.fillStyle(16769372, 1);
          g.fillCircle(sx, sy, Math.max(2.8, cellSize * 0.068));
        }
      }
    }
    updateOverlays(g, rawPts, headPx, cellSize, entity, timeSec, dx, dy) {
      const midPt = rawPts[Math.floor(rawPts.length / 2)];
      const bob = Math.sin(timeSec * 4 + entity.id) * cellSize * 0.06;
      let badgeKey = "";
      let bx = headPx.x;
      let by = headPx.y;
      let bSize = cellSize * 0.66;
      if (entity.isMystery) {
        badgeKey = "prop_gift";
        bx = headPx.x;
        by = headPx.y + bob * 0.5;
        bSize = cellSize * 0.84;
      } else if (entity.isLocked) {
        badgeKey = "prop_lock";
        bx = midPt.x;
        by = midPt.y + bob * 0.4;
        bSize = cellSize * 0.64;
        g.fillStyle(OUTLINE_COLOR, 0.9);
        g.fillCircle(bx, by, bSize * 0.46 + 2);
        g.fillStyle(16777215, 0.92);
        g.fillCircle(bx, by, bSize * 0.46);
      } else if (entity.isKey) {
        badgeKey = "prop_key";
        bx = midPt.x;
        by = midPt.y - cellSize * 0.14 + bob;
        bSize = cellSize * 0.72;
        const halo = 0.55 + 0.35 * Math.sin(timeSec * 5 + entity.id);
        g.fillStyle(16770170, halo * 0.65);
        g.fillCircle(bx, by, bSize * 0.58);
        g.fillStyle(OUTLINE_COLOR, 0.9);
        g.fillCircle(bx, by, bSize * 0.42 + 2);
        g.fillStyle(16775654, 0.95);
        g.fillCircle(bx, by, bSize * 0.42);
      } else if (entity.alarmSteps !== null) {
        badgeKey = "prop_clock";
        bx = headPx.x - dx * cellSize * 0.08;
        by = headPx.y - dy * cellSize * 0.08 - cellSize * 0.45 + bob;
        bSize = cellSize * 0.56;
      }
      if (this.badgeIcon) {
        if (badgeKey) {
          if (this.currentBadgeKey !== badgeKey) {
            this.badgeIcon.setTexture(badgeKey);
            this.currentBadgeKey = badgeKey;
          }
          this.badgeIcon.setVisible(true);
          this.badgeIcon.setPosition(bx, by);
          this.badgeIcon.setDisplaySize(bSize, bSize);
        } else {
          this.badgeIcon.setVisible(false);
        }
      }
      if (this.iceText) {
        if (entity.iceCount > 0) {
          const iceAnchor = badgeKey ? headPx : midPt;
          const pillW = Math.max(28, cellSize * 0.74);
          const pillH = Math.max(18, cellSize * 0.44);
          const px = iceAnchor.x;
          const py = iceAnchor.y;
          g.fillStyle(1793670, 1);
          g.fillRoundedRect(px - pillW / 2 - 2, py - pillH / 2 - 2, pillW + 4, pillH + 4, pillH / 2 + 2);
          g.fillStyle(14481151, 0.96);
          g.fillRoundedRect(px - pillW / 2, py - pillH / 2, pillW, pillH, pillH / 2);
          this.drawSnowflakeIcon(g, px - pillW * 0.22, py, pillH * 0.28);
          this.iceText.setVisible(true);
          this.iceText.setPosition(px + pillW * 0.18, py);
          this.iceText.setText(`${entity.iceCount}`);
          this.iceText.setColor("#124C73");
          this.iceText.setStroke("#FFFFFF", 3);
          this.iceText.setFontSize(Math.max(12, Math.round(cellSize * 0.32)));
        } else {
          this.iceText.setVisible(false);
        }
      }
      if (this.alarmText) {
        if (entity.alarmSteps !== null && !entity.removed) {
          this.alarmText.setVisible(true);
          this.alarmText.setPosition(bx + cellSize * 0.24, by + cellSize * 0.14);
          this.alarmText.setText(`${entity.alarmSteps}`);
          this.alarmText.setColor(entity.alarmSteps <= 2 ? "#FF4769" : "#FFF8D6");
          this.alarmText.setFontSize(Math.max(12, Math.round(cellSize * 0.32)));
        } else {
          this.alarmText.setVisible(false);
        }
      }
    }
  };

  // src/ui/OverlayUI.ts
  var OverlayUI = class {
    callbacks;
    toastTimer = null;
    titleScreen = document.getElementById("title-screen");
    uiLayer = document.getElementById("ui-layer");
    modalBackdrop = document.getElementById("modal-backdrop");
    modalCard = document.getElementById("modal-card");
    toastBanner = document.getElementById("toast-banner");
    hudLevelText = document.getElementById("hud-level-text");
    hudBossTag = document.getElementById("hud-boss-tag");
    hudRemainingText = document.getElementById("hud-remaining-text");
    hudComboBadge = document.getElementById("hud-combo-badge");
    hudModeBanner = document.getElementById("hud-mode-banner");
    hudMechanicTip = document.getElementById("hud-mechanic-tip");
    hudHearts = document.getElementById("hud-hearts");
    hudCoins = document.getElementById("hud-coins");
    zoomControls = document.getElementById("zoom-controls");
    titleCoins = document.getElementById("title-coins");
    titleThemeName = document.getElementById("title-theme-name");
    badgeSkin = document.getElementById("badge-skin");
    badgeBest = document.getElementById("badge-best");
    startBtnLabel = document.getElementById("start-btn-label");
    propButtons = {
      hint: document.getElementById("prop-hint"),
      vacuum: document.getElementById("prop-vacuum"),
      heal: document.getElementById("prop-heal"),
      scan: document.getElementById("prop-scan")
    };
    propCounts = {
      hint: document.getElementById("count-hint"),
      vacuum: document.getElementById("count-vacuum"),
      heal: document.getElementById("count-heal"),
      scan: document.getElementById("count-scan")
    };
    constructor(callbacks) {
      this.callbacks = callbacks;
      this.bindEvents();
    }
    bindEvents() {
      document.getElementById("btn-start-game").addEventListener("click", () => {
        this.callbacks.onPlayClick();
        this.callbacks.onStartGame();
      });
      document.getElementById("btn-home").addEventListener("click", () => {
        this.callbacks.onPlayClick();
        this.callbacks.onGoHome();
      });
      document.getElementById("btn-restart").addEventListener("click", () => {
        this.callbacks.onPlayClick();
        this.callbacks.onRestartLevel();
      });
      document.getElementById("btn-open-customize").addEventListener("click", () => {
        this.callbacks.onPlayClick();
        this.openCustomizeModal();
      });
      document.getElementById("btn-open-levels").addEventListener("click", () => {
        this.callbacks.onPlayClick();
        this.openLevelSelectModal();
      });
      document.getElementById("btn-levels-ingame").addEventListener("click", () => {
        this.callbacks.onPlayClick();
        this.openLevelSelectModal();
      });
      document.getElementById("btn-title-settings").addEventListener("click", () => {
        this.callbacks.onPlayClick();
        this.openSettingsModal();
      });
      document.getElementById("btn-settings-ingame").addEventListener("click", () => {
        this.callbacks.onPlayClick();
        this.openSettingsModal();
      });
      document.getElementById("btn-title-checkin").addEventListener("click", () => {
        this.callbacks.onPlayClick();
        this.openCheckInModal();
      });
      this.hudModeBanner.addEventListener("click", () => {
        this.callbacks.onPlayClick();
        this.callbacks.onCancelMode();
      });
      document.getElementById("btn-zoom-in").addEventListener("click", () => {
        this.callbacks.onPlayClick();
        this.callbacks.onZoomIn();
      });
      document.getElementById("btn-zoom-out").addEventListener("click", () => {
        this.callbacks.onPlayClick();
        this.callbacks.onZoomOut();
      });
      document.getElementById("btn-zoom-reset").addEventListener("click", () => {
        this.callbacks.onPlayClick();
        this.callbacks.onZoomReset();
      });
      Object.keys(this.propButtons).forEach((prop) => {
        this.propButtons[prop].addEventListener("click", () => {
          this.callbacks.onPlayClick();
          this.callbacks.onUsePowerUp(prop);
        });
      });
      this.modalBackdrop.addEventListener("click", (e) => {
        if (e.target === this.modalBackdrop && !this.modalLocked) {
          this.closeModal();
        }
      });
    }
    latestSave;
    latestLevel = 1;
    modalLocked = false;
    syncState(params) {
      this.latestSave = params.save;
      this.latestLevel = params.levelNumber;
      const isTitle = params.screen === "title";
      this.titleScreen.classList.toggle("hidden", !isTitle);
      this.uiLayer.classList.toggle("hidden", isTitle);
      this.zoomControls.classList.toggle("hidden", isTitle || !params.showZoomControls);
      const startBtn = document.getElementById("btn-start-game");
      if (startBtn) {
        startBtn.setAttribute("data-gate", isTitle ? "ready" : "started");
      }
      this.titleCoins.textContent = `${params.save.coins}`;
      this.titleThemeName.textContent = params.save.selectedTheme === "auto" ? `${THEMES[params.activeTheme].name} (\u81EA\u52A8)` : THEMES[params.activeTheme].name;
      this.badgeSkin.textContent = `${SKINS[params.save.selectedSkin].badgeEmoji} \u76AE\u80A4\uFF1A${SKINS[params.save.selectedSkin].name}`;
      this.badgeBest.textContent = `\u{1F3C6} \u6700\u9AD8\uFF1A\u7B2C ${params.save.highestLevel} \u5173`;
      this.startBtnLabel.textContent = `\u7B2C ${params.save.currentLevel} \u5173 \xB7 \u5F00\u59CB\u6311\u6218`;
      this.hudLevelText.textContent = `\u7B2C ${params.levelNumber} \u5173`;
      this.hudBossTag.classList.toggle("hidden", !params.isBoss);
      this.hudRemainingText.textContent = `\u5269\u4F59\u5C0F\u86C7: ${params.remainingSnakes}/${params.totalSnakes}`;
      this.hudCoins.textContent = `${params.save.coins}`;
      const pips = this.hudHearts.querySelectorAll(".heart-pip");
      pips.forEach((pip, idx) => {
        pip.classList.toggle("lost", idx >= params.hearts);
      });
      if (params.combo >= 2) {
        this.hudComboBadge.classList.remove("hidden");
        this.hudComboBadge.textContent = `\u8FDE\u51FB \xD7${params.combo}!`;
      } else {
        this.hudComboBadge.classList.add("hidden");
      }
      this.hudModeBanner.classList.toggle("hidden", params.activeTool !== "vacuum");
      if (params.mechanicHint && params.activeTool !== "vacuum") {
        this.hudMechanicTip.classList.remove("hidden");
        this.hudMechanicTip.textContent = params.mechanicHint;
      } else {
        this.hudMechanicTip.classList.add("hidden");
      }
      Object.keys(this.propButtons).forEach((prop) => {
        const count = params.save.props[prop];
        const badge = this.propCounts[prop];
        badge.textContent = count > 0 ? `${count}` : "+1";
        badge.classList.toggle("zero", count <= 0);
        this.propButtons[prop].classList.toggle("active-mode", params.activeTool === prop);
        if (prop === "heal") {
          this.propButtons[prop].disabled = params.hearts >= 3;
        } else {
          this.propButtons[prop].disabled = false;
        }
      });
    }
    showToast(message) {
      this.toastBanner.textContent = message;
      this.toastBanner.classList.remove("hidden");
      if (this.toastTimer !== null) {
        window.clearTimeout(this.toastTimer);
      }
      this.toastTimer = window.setTimeout(() => {
        this.toastBanner.classList.add("hidden");
      }, 2200);
    }
    closeModal() {
      this.modalLocked = false;
      this.modalBackdrop.classList.add("hidden");
      this.modalCard.innerHTML = "";
    }
    openWinModal(params) {
      this.modalLocked = true;
      this.modalBackdrop.classList.remove("hidden");
      const title = params.isBoss ? `\u{1F3C6} \u7B2C ${params.levelNumber} \u5173 Boss \u5236\u9738\uFF01` : `\u{1F389} \u7B2C ${params.levelNumber} \u5173\u901A\u5173\u6210\u529F\uFF01`;
      this.modalCard.innerHTML = `
      <div class="modal-header">
        <h2 class="modal-title">${title}</h2>
      </div>
      <div class="modal-body-center">
        <div style="font-size: 46px; line-height: 1;">\u{1F38A}\u{1F40D}\u2728</div>
        <p style="margin:0; font-weight:700; color:#6B4D67;">
          ${params.isBoss ? "\u9AD8\u96BE Boss \u5173\u53CC\u500D\u91D1\u5E01\u5956\u52B1\u5230\u624B\uFF01" : "\u6240\u6709\u5C0F\u86C7\u90FD\u987A\u5229\u9003\u8131\u5566\uFF01"}
        </p>
        <div class="reward-row">
          <div class="reward-chip">\u{1FA99} \u901A\u5173\u91D1\u5E01 +${params.coinsEarned}</div>
          ${params.comboBonus > 0 ? `<div class="reward-chip">\u26A1 \u8FDE\u51FB\u5956\u52B1 +${params.comboBonus}</div>` : ""}
          ${params.maxCombo >= 2 ? `<div class="reward-chip">\u{1F525} \u6700\u9AD8\u8FDE\u51FB \xD7${params.maxCombo}</div>` : ""}
        </div>
      </div>
      <div class="modal-actions">
        <button id="modal-btn-replay" class="acrylic-btn btn-yellow">\u{1F504} \u91CD\u73A9\u672C\u5173</button>
        <button id="modal-btn-next" class="acrylic-btn btn-pink">\u27A1\uFE0F \u4E0B\u4E00\u5173</button>
      </div>
    `;
      document.getElementById("modal-btn-replay").addEventListener("click", () => {
        this.callbacks.onPlayClick();
        this.closeModal();
        this.callbacks.onRestartLevel();
      });
      document.getElementById("modal-btn-next").addEventListener("click", () => {
        this.callbacks.onPlayClick();
        this.closeModal();
        this.callbacks.onNextLevel();
      });
    }
    openDefeatModal(levelNumber) {
      this.modalLocked = true;
      this.modalBackdrop.classList.remove("hidden");
      this.modalCard.innerHTML = `
      <div class="modal-header">
        <h2 class="modal-title">\u{1F4AB} \u4F53\u529B\u7EA2\u5FC3\u8017\u5C3D\u5566</h2>
      </div>
      <div class="modal-body-center">
        <div style="font-size: 44px;">\u{1F635}\u200D\u{1F4AB}\u{1F494}</div>
        <p style="margin:0; font-weight:700; color:#6B4D67;">
          \u7B2C ${levelNumber} \u5173\u5DEE\u4E00\u70B9\u5C31\u6210\u529F\u5566\uFF01<br/>\u6EE1\u8840\u590D\u6D3B\u5C06\u8865\u6EE1 3 \u9897\u7EA2\u5FC3\u5E76\u968F\u673A\u5438\u8D70 1 \u6761\u969C\u788D\u5C0F\u86C7\uFF01
        </p>
      </div>
      <div class="modal-actions">
        <button id="modal-btn-revive" class="acrylic-btn btn-pink">\u{1F496} \u6EE1\u8840\u590D\u6D3B</button>
        <button id="modal-btn-retry" class="acrylic-btn btn-yellow">\u{1F504} \u91CD\u65B0\u5F00\u59CB</button>
        <button id="modal-btn-home" class="acrylic-btn">\u{1F3E0} \u8FD4\u56DE\u4E3B\u9875</button>
      </div>
    `;
      document.getElementById("modal-btn-revive").addEventListener("click", () => {
        this.callbacks.onPlayClick();
        this.closeModal();
        this.callbacks.onRevive();
      });
      document.getElementById("modal-btn-retry").addEventListener("click", () => {
        this.callbacks.onPlayClick();
        this.closeModal();
        this.callbacks.onRestartLevel();
      });
      document.getElementById("modal-btn-home").addEventListener("click", () => {
        this.callbacks.onPlayClick();
        this.closeModal();
        this.callbacks.onGoHome();
      });
    }
    openPropAcquireModal(prop) {
      const names = {
        hint: "\u6307\u8DEF\u660E\u706F\uFF08\u63D0\u793A1\u6761\u53EF\u8D70\u5C0F\u86C7\uFF09",
        vacuum: "\u5F69\u8679\u5438\u5C18\u5668\uFF08\u76F4\u63A5\u79FB\u96641\u6761\u5C0F\u86C7\uFF09",
        heal: "\u65F6\u5149\u56DE\u6EAF\uFF08\u6062\u590D1\u9897\u7EA2\u5FC3\uFF09",
        scan: "\u900F\u89C6\u773C\u955C\uFF085\u79D2\u5168\u5C4F\u9AD8\u4EAE\u53EF\u8D70\u5C0F\u86C7\uFF09"
      };
      const cost = PROP_COSTS[prop];
      const canAfford = this.latestSave.coins >= cost;
      this.modalLocked = false;
      this.modalBackdrop.classList.remove("hidden");
      this.modalCard.innerHTML = `
      <div class="modal-header">
        <h2 class="modal-title">\u2728 \u8865\u5145\u9053\u5177</h2>
        <button id="modal-close-x" class="acrylic-btn btn-icon">\u2715</button>
      </div>
      <div class="modal-body-center">
        <p style="margin:0; font-weight:700;">${names[prop]}</p>
        <p style="margin:0; font-size:13px; color:#70556C;">\u5F53\u524D\u4F59\u989D\uFF1A\u{1FA99} ${this.latestSave.coins}</p>
      </div>
      <div class="modal-actions">
        <button id="modal-buy-coins" class="acrylic-btn btn-yellow" ${canAfford ? "" : "disabled"}>
          \u{1FA99} ${cost} \u91D1\u5E01\u5151\u6362
        </button>
        <button id="modal-watch-ad" class="acrylic-btn btn-mint">
          \u{1F3AC} \u770B\u89C6\u9891\u514D\u8D39\u9886 +1
        </button>
      </div>
    `;
      document.getElementById("modal-close-x").addEventListener("click", () => this.closeModal());
      document.getElementById("modal-buy-coins").addEventListener("click", () => {
        this.callbacks.onPlayClick();
        this.closeModal();
        this.callbacks.onBuyOrWatchAdForProp(prop, "coins");
      });
      document.getElementById("modal-watch-ad").addEventListener("click", () => {
        this.callbacks.onPlayClick();
        this.closeModal();
        this.callbacks.onBuyOrWatchAdForProp(prop, "ad");
      });
    }
    openCustomizeModal() {
      this.modalLocked = false;
      this.modalBackdrop.classList.remove("hidden");
      const themeCards = [
        `<div class="choice-card ${this.latestSave.selectedTheme === "auto" ? "selected" : ""}" data-theme="auto">
        <div class="skin-swatch" style="background: linear-gradient(135deg, #FFE8D6, #D8F5DC, #D6C8FF);">\u2728</div>
        <div class="choice-name">\u968F\u5173\u5361\u81EA\u52A8\u5207\u6362</div>
        <div class="choice-desc">\u6BCF20\u5173\u81EA\u52A8\u6362\u65B0\u573A\u666F</div>
      </div>`,
        ...Object.values(THEMES).map(
          (t) => `
        <div class="choice-card ${this.latestSave.selectedTheme === t.id ? "selected" : ""}" data-theme="${t.id}">
          <img class="choice-thumb" src="${t.bgPath}" alt="${t.name}" />
          <div class="choice-name">${t.name}</div>
          <div class="choice-desc">${t.subtitle}</div>
        </div>`
        )
      ].join("");
      const skinCards = Object.values(SKINS).map(
        (s) => `
      <div class="choice-card ${this.latestSave.selectedSkin === s.id ? "selected" : ""}" data-skin="${s.id}">
        <div class="skin-swatch" style="background:${s.swatchBg};">${s.badgeEmoji}</div>
        <div class="choice-name">${s.name}</div>
        <div class="choice-desc">${s.desc}</div>
      </div>`
      ).join("");
      this.modalCard.innerHTML = `
      <div class="modal-header">
        <h2 class="modal-title">\u{1F3A8} \u4E3B\u9898\u573A\u666F\u4E0E\u5C0F\u86C7\u76AE\u80A4</h2>
        <button id="modal-close-x" class="acrylic-btn btn-icon">\u2715</button>
      </div>
      <div class="section-title">\u7AE0\u8282\u4E3B\u9898\u573A\u666F</div>
      <div class="choice-grid">${themeCards}</div>
      <div class="section-title">\u5C0F\u86C7\u4E13\u5C5E\u76AE\u80A4\uFF08\u5373\u65F6\u751F\u6548\uFF09</div>
      <div class="choice-grid">${skinCards}</div>
    `;
      document.getElementById("modal-close-x").addEventListener("click", () => this.closeModal());
      this.modalCard.querySelectorAll("[data-theme]").forEach((el) => {
        el.addEventListener("click", () => {
          this.callbacks.onPlayClick();
          const theme = el.getAttribute("data-theme");
          this.callbacks.onSelectTheme(theme);
          this.openCustomizeModal();
        });
      });
      this.modalCard.querySelectorAll("[data-skin]").forEach((el) => {
        el.addEventListener("click", () => {
          this.callbacks.onPlayClick();
          const skin = el.getAttribute("data-skin");
          this.callbacks.onSelectSkin(skin);
          this.openCustomizeModal();
        });
      });
    }
    openLevelSelectModal() {
      this.modalLocked = false;
      this.modalBackdrop.classList.remove("hidden");
      const milestones = [
        { lv: 1, label: "\u7B2C1\u5173 \u6559\u5B66" },
        { lv: 5, label: "\u7B2C5\u5173 \u56DE\u65CBBoss" },
        { lv: 8, label: "\u7B2C8\u5173 \u2744\uFE0F\u51B0\u51BB\u86C7" },
        { lv: 16, label: "\u7B2C16\u5173 \u{1F511}\u94A5\u5319\u9501\u94FE" },
        { lv: 25, label: "\u7B2C25\u5173 \u2744\uFE0F\u{1F511}\u53CC\u673A\u5173Boss" },
        { lv: 32, label: "\u7B2C32\u5173 \u{1F381}\u76F2\u76D2\u86C7" },
        { lv: 50, label: "\u7B2C50\u5173 \u23F0\u95F9\u949F\u86C7" }
      ];
      const quickHtml = milestones.map(
        (m) => `<button class="acrylic-btn btn-yellow" style="font-size:12px; padding:7px 10px;" data-jump="${m.lv}">${m.label}</button>`
      ).join("");
      const chapters = [
        { title: "\u{1F370} \u7B2C\u4E00\u7AE0 \xB7 \u5976\u6CB9\u751C\u54C1\u5C4B\uFF081~20\u5173\uFF09", start: 1, end: 20 },
        { title: "\u{1F33F} \u7B2C\u4E8C\u7AE0 \xB7 \u5947\u5E7B\u82D4\u85D3\u6797\uFF0821~40\u5173\uFF09", start: 21, end: 40 },
        { title: "\u{1F579}\uFE0F \u7B2C\u4E09\u7AE0 \xB7 \u8D5B\u535A\u6E38\u4E50\u573A\uFF0841~60\u5173\uFF09", start: 41, end: 60 },
        { title: "\u{1F31F} \u7B2C\u56DB\u7AE0 \xB7 \u661F\u9645\u7CD6\u679C\u7AD9\uFF0861~80\u5173\uFF09", start: 61, end: 80 }
      ];
      const chaptersHtml = chapters.map((ch) => {
        const cells = Array.from({ length: ch.end - ch.start + 1 }, (_, idx) => {
          const lv = ch.start + idx;
          const isBoss = lv >= 4 && lv % 5 === 0;
          const isCur = lv === this.latestLevel;
          let tag = "";
          if (lv === 8) tag = "\u2744\uFE0F\u51B0\u51BB";
          else if (lv === 10) tag = "\u2744\uFE0FBOSS";
          else if (lv === 16) tag = "\u{1F511}\u9501\u94FE";
          else if (lv === 20 || lv === 25) tag = "\u2744\uFE0F\u{1F511}";
          else if (lv === 32 || lv === 40) tag = "\u{1F381}\u76F2\u76D2";
          else if (lv === 50 || lv === 60) tag = "\u23F0\u95F9\u949F";
          else if (isBoss) tag = "BOSS";
          return `<button class="level-cell ${isBoss ? "boss" : ""} ${isCur ? "current" : ""}" data-jump="${lv}">
            <span>${lv}</span>
            ${tag ? `<span class="level-tag">${tag}</span>` : ""}
          </button>`;
        }).join("");
        return `<div class="section-title">${ch.title}</div><div class="level-grid">${cells}</div>`;
      }).join("");
      this.modalCard.innerHTML = `
      <div class="modal-header">
        <h2 class="modal-title">\u{1F5FA}\uFE0F \u5173\u5361\u9009\u62E9\u4E0E\u7279\u8272\u673A\u5236</h2>
        <button id="modal-close-x" class="acrylic-btn btn-icon">\u2715</button>
      </div>
      <div class="section-title">\u7279\u8272\u673A\u5236\u76F4\u8FBE\u4F53\u9A8C</div>
      <div style="display:flex; gap:6px; flex-wrap:wrap;">${quickHtml}</div>
      ${chaptersHtml}
    `;
      document.getElementById("modal-close-x").addEventListener("click", () => this.closeModal());
      this.modalCard.querySelectorAll("[data-jump]").forEach((el) => {
        el.addEventListener("click", () => {
          this.callbacks.onPlayClick();
          const lv = Number(el.getAttribute("data-jump"));
          this.closeModal();
          this.callbacks.onSelectLevel(lv);
        });
      });
    }
    openSettingsModal() {
      this.modalLocked = false;
      this.modalBackdrop.classList.remove("hidden");
      const s = this.latestSave;
      this.modalCard.innerHTML = `
      <div class="modal-header">
        <h2 class="modal-title">\u2699\uFE0F \u6E38\u620F\u8BBE\u7F6E</h2>
        <button id="modal-close-x" class="acrylic-btn btn-icon">\u2715</button>
      </div>
      <div class="setting-row">
        <span>\u{1F3B5} \u80CC\u666F\u97F3\u4E50</span>
        <button id="toggle-bgm" class="acrylic-btn ${s.bgmEnabled ? "btn-mint" : ""}">${s.bgmEnabled ? "\u5DF2\u5F00\u542F" : "\u5DF2\u9759\u97F3"}</button>
      </div>
      <div class="setting-row">
        <span>\u{1F514} \u6E38\u620F\u97F3\u6548</span>
        <button id="toggle-sfx" class="acrylic-btn ${s.sfxEnabled ? "btn-mint" : ""}">${s.sfxEnabled ? "\u5DF2\u5F00\u542F" : "\u5DF2\u9759\u97F3"}</button>
      </div>
      <div class="setting-row">
        <span>\u{1F4F3} \u78B0\u649E\u9707\u52A8</span>
        <button id="toggle-vib" class="acrylic-btn ${s.vibrateEnabled ? "btn-mint" : ""}">${s.vibrateEnabled ? "\u5DF2\u5F00\u542F" : "\u5DF2\u5173\u95ED"}</button>
      </div>
      <div style="font-size:12px; color:#70556C; text-align:center;">
        \u7D2F\u8BA1\u9001\u8D70\u5C0F\u86C7\uFF1A${s.totalCleared} \u6761 \xB7 \u5386\u53F2\u6700\u4F73\u8FDE\u51FB\uFF1A\xD7${s.bestCombo}
      </div>
    `;
      document.getElementById("modal-close-x").addEventListener("click", () => this.closeModal());
      document.getElementById("toggle-bgm").addEventListener("click", () => {
        this.callbacks.onPlayClick();
        this.callbacks.onToggleSetting("bgmEnabled");
        this.openSettingsModal();
      });
      document.getElementById("toggle-sfx").addEventListener("click", () => {
        this.callbacks.onPlayClick();
        this.callbacks.onToggleSetting("sfxEnabled");
        this.openSettingsModal();
      });
      document.getElementById("toggle-vib").addEventListener("click", () => {
        this.callbacks.onPlayClick();
        this.callbacks.onToggleSetting("vibrateEnabled");
        this.openSettingsModal();
      });
    }
    openCheckInModal() {
      this.modalLocked = false;
      this.modalBackdrop.classList.remove("hidden");
      const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
      const alreadyClaimed = this.latestSave.lastCheckInDate === today;
      const nextDay = this.latestSave.checkInDay % 7 + 1;
      this.modalCard.innerHTML = `
      <div class="modal-header">
        <h2 class="modal-title">\u{1F381} \u6BCF\u65E5\u7B7E\u5230\u597D\u793C</h2>
        <button id="modal-close-x" class="acrylic-btn btn-icon">\u2715</button>
      </div>
      <div class="modal-body-center">
        <p style="margin:0; font-weight:700;">\u5DF2\u8FDE\u7EED\u7B7E\u5230 ${this.latestSave.checkInDay} \u5929</p>
        <div class="reward-row">
          <div class="reward-chip">\u{1FA99} \u91D1\u5E01 +60</div>
          <div class="reward-chip">\u{1F4A1} \u6307\u8DEF\u660E\u706F +1</div>
        </div>
      </div>
      <div class="modal-actions">
        <button id="btn-claim-checkin" class="acrylic-btn btn-pink" ${alreadyClaimed ? "disabled" : ""}>
          ${alreadyClaimed ? "\u2705 \u4ECA\u65E5\u5DF2\u7B7E\u5230" : `\u9886\u53D6\u7B2C ${nextDay} \u5929\u5956\u52B1`}
        </button>
      </div>
    `;
      document.getElementById("modal-close-x").addEventListener("click", () => this.closeModal());
      document.getElementById("btn-claim-checkin").addEventListener("click", () => {
        this.callbacks.onPlayClick();
        this.callbacks.onClaimCheckIn();
        this.openCheckInModal();
      });
    }
  };

  // src/scenes/GameScene.ts
  var GameScene = class extends import_phaser.default.Scene {
    saveData;
    soundMgr;
    ui;
    unsubAutoSave = null;
    screen = "title";
    currentLevel;
    visuals = /* @__PURE__ */ new Map();
    busySnakeIds = /* @__PURE__ */ new Set();
    hearts = MAX_HEARTS;
    combo = 0;
    maxComboInLevel = 0;
    lastClearAtMs = -99999;
    simTimeSec = 0;
    scanRemainingMs = 0;
    activeTool = null;
    lastMistakePoint = null;
    mistakeFlashTimer = 0;
    edgeGlowAlpha = 0;
    edgeGlowColor = 16765276;
    // Board geometry & camera pan/zoom
    cellSize = 48;
    boardOriginX = 0;
    boardOriginY = 0;
    userZoom = 1;
    panX = 0;
    panY = 0;
    isPointerDown = false;
    pointerDownX = 0;
    pointerDownY = 0;
    panStartX = 0;
    panStartY = 0;
    pointerDragged = false;
    // Scene display layers
    bgImage;
    boardGfx;
    fxGfx;
    edgeGlowGfx;
    snakeLayer;
    particles = [];
    constructor() {
      super("GameScene");
    }
    init(data) {
      this.saveData = data.saveData ?? this.saveData;
      this.soundMgr = data.soundMgr ?? this.soundMgr ?? new SoundManager();
      this.visuals.clear();
      this.busySnakeIds.clear();
      this.particles = [];
      this.activeTool = null;
      this.scanRemainingMs = 0;
      this.combo = 0;
      this.maxComboInLevel = 0;
      this.hearts = MAX_HEARTS;
      this.edgeGlowAlpha = 0;
      this.mistakeFlashTimer = 0;
      this.isPointerDown = false;
      this.pointerDownX = 0;
      this.pointerDownY = 0;
      this.panStartX = 0;
      this.panStartY = 0;
      this.pointerDragged = false;
      this.userZoom = 1;
      this.panX = 0;
      this.panY = 0;
    }
    preload() {
      Object.values(THEMES).forEach((t) => {
        if (!this.textures.exists(t.bgKey)) {
          this.load.image(t.bgKey, t.bgPath);
        }
      });
      const props = ["prop_clock", "prop_gift", "prop_key", "prop_lock"];
      props.forEach((p) => {
        if (!this.textures.exists(p)) {
          this.load.image(p, `assets/sprites/${p}.png`);
        }
      });
    }
    create() {
      this.soundMgr.setSettings(this.saveData.bgmEnabled, this.saveData.sfxEnabled);
      this.bgImage = this.add.image(0, 0, "bg_dessert").setOrigin(0.5);
      this.boardGfx = this.add.graphics();
      this.snakeLayer = this.add.container(0, 0);
      this.fxGfx = this.add.graphics();
      this.edgeGlowGfx = this.add.graphics().setDepth(100);
      this.ui = new OverlayUI({
        onStartGame: () => this.startPlay(),
        onGoHome: () => this.goToTitle(),
        onRestartLevel: () => this.loadLevel(this.currentLevel.levelNumber, "playing"),
        onNextLevel: () => this.loadLevel(this.currentLevel.levelNumber + 1, "playing"),
        onRevive: () => this.handleRevive(),
        onSelectLevel: (lv) => this.loadLevel(lv, "playing"),
        onSelectTheme: (theme) => this.setTheme(theme),
        onSelectSkin: (skin) => this.setSkin(skin),
        onUsePowerUp: (prop) => this.usePowerUp(prop),
        onBuyOrWatchAdForProp: (prop, method) => this.acquireProp(prop, method),
        onCancelMode: () => {
          this.activeTool = null;
          this.syncUI();
        },
        onToggleSetting: (key) => {
          this.saveData[key] = !this.saveData[key];
          this.soundMgr.setSettings(this.saveData.bgmEnabled, this.saveData.sfxEnabled);
          this.saveProgress();
        },
        onClaimCheckIn: () => this.claimCheckIn(),
        onZoomIn: () => {
          this.userZoom = Math.min(2.2, +(this.userZoom + 0.2).toFixed(2));
          this.recomputeBoardLayout();
        },
        onZoomOut: () => {
          this.userZoom = Math.max(0.75, +(this.userZoom - 0.2).toFixed(2));
          this.recomputeBoardLayout();
        },
        onZoomReset: () => {
          this.userZoom = 1;
          this.panX = 0;
          this.panY = 0;
          this.recomputeBoardLayout();
        },
        onPlayClick: () => {
          this.soundMgr.unlock();
          this.soundMgr.playClick();
        }
      });
      this.bindInput();
      this.scale.on("resize", this.recomputeBoardLayout, this);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.recomputeBoardLayout, this);
        if (this.unsubAutoSave) {
          this.unsubAutoSave();
          this.unsubAutoSave = null;
        }
      });
      this.unsubAutoSave = registerAutoSave(() => this.saveData);
      this.loadLevel(this.saveData.currentLevel, "title");
      this.registerGameHandle();
    }
    bindInput() {
      this.input.on("pointerdown", (pointer) => {
        this.soundMgr.unlock();
        if (this.screen !== "playing") return;
        this.isPointerDown = true;
        this.pointerDownX = pointer.x;
        this.pointerDownY = pointer.y;
        this.panStartX = this.panX;
        this.panStartY = this.panY;
        this.pointerDragged = false;
      });
      this.input.on("pointermove", (pointer) => {
        if (!this.isPointerDown || this.screen !== "playing") return;
        const dx = pointer.x - this.pointerDownX;
        const dy = pointer.y - this.pointerDownY;
        if (Math.hypot(dx, dy) > 10) {
          this.pointerDragged = true;
        }
        if (this.pointerDragged && (this.userZoom > 1.02 || this.currentLevel.width >= 10)) {
          const limitX = Math.max(80, this.currentLevel.width * this.cellSize * 0.35);
          const limitY = Math.max(80, this.currentLevel.height * this.cellSize * 0.35);
          this.panX = import_phaser.default.Math.Clamp(this.panStartX + dx, -limitX, limitX);
          this.panY = import_phaser.default.Math.Clamp(this.panStartY + dy, -limitY, limitY);
          this.recomputeBoardLayout();
        }
      });
      this.input.on("pointerup", (pointer) => {
        if (!this.isPointerDown) return;
        this.isPointerDown = false;
        if (this.screen !== "playing" || this.pointerDragged) return;
        this.handleBoardTap(pointer.x, pointer.y);
      });
      this.input.on(
        "wheel",
        (_pointer, _go, _dx, dy) => {
          if (this.screen !== "playing") return;
          const step = dy > 0 ? -0.12 : 0.12;
          this.userZoom = import_phaser.default.Math.Clamp(+(this.userZoom + step).toFixed(2), 0.75, 2.2);
          this.recomputeBoardLayout();
        }
      );
      if (this.input.keyboard) {
        this.input.keyboard.on("keydown-SPACE", () => {
          if (this.screen === "title") {
            this.startPlay();
          }
        });
        this.input.keyboard.on("keydown-ENTER", () => {
          if (this.screen === "title") {
            this.startPlay();
          }
        });
      }
    }
    startPlay() {
      this.soundMgr.unlock();
      this.screen = "playing";
      this.ui.closeModal();
      this.syncUI();
    }
    goToTitle() {
      this.screen = "title";
      this.activeTool = null;
      this.ui.closeModal();
      this.syncUI();
    }
    loadLevel(levelNum, targetScreen) {
      const safeLevel = Math.max(1, Math.floor(levelNum));
      this.screen = targetScreen;
      this.saveData.currentLevel = safeLevel;
      this.saveData.highestLevel = Math.max(this.saveData.highestLevel, safeLevel);
      this.saveProgress();
      this.currentLevel = generateLevel(safeLevel, this.saveData.selectedTheme);
      this.hearts = MAX_HEARTS;
      this.combo = 0;
      this.maxComboInLevel = 0;
      this.lastClearAtMs = -99999;
      this.scanRemainingMs = 0;
      this.activeTool = null;
      this.lastMistakePoint = null;
      this.mistakeFlashTimer = 0;
      this.busySnakeIds.clear();
      this.userZoom = 1;
      this.panX = 0;
      this.panY = 0;
      for (const v of this.visuals.values()) {
        v.destroy();
      }
      this.visuals.clear();
      this.currentLevel.snakes.forEach((snake, idx) => {
        const vis = new SnakeVisual(this, snake, idx);
        this.snakeLayer.add(vis.container);
        this.visuals.set(snake.id, vis);
      });
      if (safeLevel === 1) {
        const clearables = findClearableSnakes(
          this.currentLevel.snakes,
          this.currentLevel.width,
          this.currentLevel.height
        );
        if (clearables.length > 0) {
          const firstVis = this.visuals.get(clearables[0].id);
          if (firstVis) firstVis.state.hinted = true;
        }
      }
      this.applyThemeBackdrop();
      this.recomputeBoardLayout();
      this.syncUI();
    }
    applyThemeBackdrop() {
      const theme = THEMES[this.currentLevel.theme];
      if (this.bgImage && this.textures.exists(theme.bgKey)) {
        this.bgImage.setTexture(theme.bgKey);
      }
      this.recomputeBoardLayout();
    }
    recomputeBoardLayout() {
      const w = this.scale.width;
      const h = this.scale.height;
      if (!this.currentLevel || w <= 0 || h <= 0) return;
      if (this.bgImage) {
        this.bgImage.setPosition(w / 2, h / 2);
        const tex = this.bgImage.texture.getSourceImage();
        if (tex && tex.width > 0 && tex.height > 0) {
          const s = Math.max(w / tex.width, h / tex.height);
          this.bgImage.setScale(s);
        }
      }
      const hasTip = this.currentLevel.mechanicHints.length > 0;
      const topSafe = (w < 640 ? 96 : 86) + (hasTip ? 36 : 0);
      const bottomSafe = w < 640 ? 100 : 108;
      const sideSafe = w < 640 ? 18 : 68;
      const availW = Math.max(180, w - sideSafe * 2);
      const availH = Math.max(200, h - topSafe - bottomSafe);
      const baseCell = Math.floor(
        Math.min(availW / this.currentLevel.width, availH / this.currentLevel.height)
      );
      this.cellSize = Math.max(18, baseCell * this.userZoom);
      const boardPxW = this.currentLevel.width * this.cellSize;
      const boardPxH = this.currentLevel.height * this.cellSize;
      this.boardOriginX = (w - boardPxW) / 2 + this.panX;
      this.boardOriginY = topSafe + (availH - boardPxH) / 2 + this.panY;
      this.drawBoard();
    }
    drawBoard() {
      const g = this.boardGfx;
      g.clear();
      if (!this.currentLevel) return;
      const theme = THEMES[this.currentLevel.theme];
      const bw = this.currentLevel.width * this.cellSize;
      const bh = this.currentLevel.height * this.cellSize;
      const pad = Math.max(10, this.cellSize * 0.24);
      const x0 = this.boardOriginX - pad;
      const y0 = this.boardOriginY - pad;
      const frameW = bw + pad * 2;
      const frameH = bh + pad * 2;
      const radius = Math.max(16, this.cellSize * 0.42);
      g.fillStyle(2758697, 0.24);
      g.fillRoundedRect(x0, y0 + 8, frameW, frameH, radius);
      g.lineStyle(4, OUTLINE_COLOR, 1);
      g.fillStyle(theme.boardFrameFill, 0.96);
      g.fillRoundedRect(x0, y0, frameW, frameH, radius);
      g.strokeRoundedRect(x0, y0, frameW, frameH, radius);
      const innerPad = pad * 0.42;
      g.fillStyle(theme.boardBaseFill, 1);
      g.fillRoundedRect(
        this.boardOriginX - innerPad,
        this.boardOriginY - innerPad,
        bw + innerPad * 2,
        bh + innerPad * 2,
        Math.max(10, radius * 0.65)
      );
      g.lineStyle(2.5, theme.borderRim, 0.9);
      g.strokeRoundedRect(
        this.boardOriginX - innerPad,
        this.boardOriginY - innerPad,
        bw + innerPad * 2,
        bh + innerPad * 2,
        Math.max(10, radius * 0.65)
      );
      const gap = Math.max(2, this.cellSize * 0.08);
      const cellRadius = Math.max(5, this.cellSize * 0.2);
      for (let gy = 0; gy < this.currentLevel.height; gy++) {
        for (let gx = 0; gx < this.currentLevel.width; gx++) {
          const cx = this.boardOriginX + gx * this.cellSize + gap / 2;
          const cy = this.boardOriginY + gy * this.cellSize + gap / 2;
          const cw = this.cellSize - gap;
          const ch = this.cellSize - gap;
          const fill = (gx + gy) % 2 === 0 ? theme.cellFill : theme.cellAltFill;
          g.fillStyle(fill, 0.95);
          g.fillRoundedRect(cx, cy, cw, ch, cellRadius);
          g.lineStyle(1, theme.grooveColor, 0.55);
          g.strokeRoundedRect(cx, cy, cw, ch, cellRadius);
        }
      }
    }
    handleBoardTap(px, py) {
      const gx = (px - this.boardOriginX) / this.cellSize;
      const gy = (py - this.boardOriginY) / this.cellSize;
      if (gx < -0.3 || gx >= this.currentLevel.width + 0.3 || gy < -0.3 || gy >= this.currentLevel.height + 0.3) {
        return;
      }
      const cellX = Math.floor(gx);
      const cellY = Math.floor(gy);
      let target = this.currentLevel.snakes.find(
        (s) => !s.removed && s.cells.some((c) => c.x === cellX && c.y === cellY)
      );
      if (!target) {
        let bestDist = 0.62;
        for (const s of this.currentLevel.snakes) {
          if (s.removed) continue;
          for (const c of s.cells) {
            const d = Math.hypot(gx - (c.x + 0.5), gy - (c.y + 0.5));
            if (d < bestDist) {
              bestDist = d;
              target = s;
            }
          }
        }
      }
      if (target) {
        this.tapSnake(target.id);
      }
    }
    tapSnake(snakeId) {
      if (this.screen !== "playing") return false;
      const snake = this.currentLevel.snakes.find((s) => s.id === snakeId);
      if (!snake || snake.removed || this.busySnakeIds.has(snakeId)) return false;
      const vis = this.visuals.get(snakeId);
      if (!vis) return false;
      if (this.activeTool === "vacuum") {
        if (this.saveData.props.vacuum <= 0) return false;
        this.saveData.props.vacuum--;
        this.activeTool = null;
        this.saveProgress();
        this.vacuumRemoveSnake(snake, vis);
        return true;
      }
      if (snake.iceCount > 0) {
        this.soundMgr.playIceCrack();
        this.nudgeVisual(vis);
        this.ui.showToast(`\u2744\uFE0F \u51B0\u51BB\u4E2D\uFF1A\u8FD8\u9700\u5148\u9001\u8D70 ${snake.iceCount} \u6761\u5176\u4ED6\u5C0F\u86C7\uFF01`);
        return false;
      }
      if (!isSnakeUnlockable(snake, this.currentLevel.snakes)) {
        this.soundMgr.playBonk();
        this.nudgeVisual(vis);
        this.ui.showToast("\u{1F512} \u94C1\u94FE\u9501\u4F4F\u5566\uFF1A\u8BF7\u5148\u9001\u8D70\u643A\u5E26\u91D1\u94A5\u5319\u7684\u5C0F\u86C7\uFF01");
        return false;
      }
      if (snake.isMystery) {
        snake.isMystery = false;
        this.soundMgr.playUnwrap();
        const head = snake.cells[0];
        this.spawnSparkleBurst(
          this.boardOriginX + (head.x + 0.5) * this.cellSize,
          this.boardOriginY + (head.y + 0.5) * this.cellSize,
          16765276,
          14
        );
        const { blocker: blocker2 } = getFirstBlocker(snake, this.currentLevel.snakes, this.currentLevel.width, this.currentLevel.height);
        if (blocker2 !== null) {
          this.nudgeVisual(vis);
          this.ui.showToast("\u{1F381} \u62C6\u5F00\u793C\u76D2\u5566\uFF01\u524D\u65B9\u8FD8\u6709\u969C\u788D\uFF0C\u5148\u6E05\u7406\u524D\u9762\u5427~");
          this.syncUI();
          return true;
        }
      }
      this.tickAlarms(snake.id);
      const { blocker, steps } = getFirstBlocker(
        snake,
        this.currentLevel.snakes,
        this.currentLevel.width,
        this.currentLevel.height
      );
      if (blocker === null) {
        this.executeEscape(snake, vis, steps);
      } else {
        this.executeCollisionBounce(snake, vis, steps);
      }
      return true;
    }
    nudgeVisual(vis) {
      this.tweens.add({
        targets: vis.state,
        squashX: 1.18,
        squashY: 0.84,
        duration: 85,
        yoyo: true,
        ease: "Quad.easeOut"
      });
    }
    tickAlarms(exceptId) {
      let triggeredPenalty = false;
      for (const s of this.currentLevel.snakes) {
        if (s.removed || s.id === exceptId || s.alarmSteps === null) continue;
        s.alarmSteps--;
        if (s.alarmSteps <= 0) {
          triggeredPenalty = true;
          s.alarmSteps = s.alarmMax;
          const head = s.cells[0];
          this.spawnSparkleBurst(
            this.boardOriginX + (head.x + 0.5) * this.cellSize,
            this.boardOriginY + (head.y + 0.5) * this.cellSize,
            16729961,
            16
          );
        }
      }
      if (triggeredPenalty) {
        this.soundMgr.playAlarmRing();
        this.cameras.main.shake(180, 8e-3);
        triggerHaptic(this.saveData.vibrateEnabled, 45);
        this.deductHeart("\u23F0 \u95F9\u949F\u5012\u8BA1\u65F6\u5F52\u96F6\uFF01\u6263\u9664 1 \u9897\u7EA2\u5FC3\u5E76\u91CD\u7F6E\u5012\u8BA1\u65F6");
      }
    }
    executeEscape(snake, vis, stepsToEdge) {
      this.busySnakeIds.add(snake.id);
      vis.state.hinted = false;
      vis.state.expression = "happy";
      const now = this.simTimeSec * 1e3;
      if (now - this.lastClearAtMs <= COMBO_WINDOW_MS) {
        this.combo++;
      } else {
        this.combo = 1;
      }
      this.lastClearAtMs = now;
      this.maxComboInLevel = Math.max(this.maxComboInLevel, this.combo);
      this.saveData.bestCombo = Math.max(this.saveData.bestCombo, this.combo);
      this.saveData.totalCleared++;
      this.soundMgr.playSlide(this.combo, this.saveData.selectedSkin);
      if (this.combo >= 2) {
        this.edgeGlowAlpha = 0.75;
        this.edgeGlowColor = this.combo >= 4 ? 16743070 : 16765276;
        this.saveData.coins += 5;
      }
      const totalSlide = stepsToEdge + snake.cells.length + 1.5;
      const trailColor = THEMES[this.currentLevel.theme].trailColor;
      const { x: dx, y: dy } = dirDelta(snake.dir);
      this.tweens.add({
        targets: vis.state,
        slideProgress: -0.14,
        squashX: 1.14,
        squashY: 0.86,
        duration: 55,
        ease: "Quad.easeOut",
        onComplete: () => {
          this.tweens.add({
            targets: vis.state,
            slideProgress: totalSlide,
            squashX: 0.88,
            squashY: 1.16,
            opacity: 0,
            duration: Math.min(460, 210 + totalSlide * 22),
            ease: "Cubic.easeIn",
            onUpdate: () => {
              if (Math.random() < 0.7) {
                const head = snake.cells[0];
                const hx = this.boardOriginX + (head.x + 0.5 + dx * vis.state.slideProgress) * this.cellSize;
                const hy = this.boardOriginY + (head.y + 0.5 + dy * vis.state.slideProgress) * this.cellSize;
                this.particles.push({
                  x: hx + (Math.random() - 0.5) * this.cellSize * 0.45,
                  y: hy + (Math.random() - 0.5) * this.cellSize * 0.45,
                  vx: -dx * (60 + Math.random() * 80),
                  vy: -dy * (60 + Math.random() * 80),
                  life: 0.35,
                  maxLife: 0.35,
                  size: Math.max(3, this.cellSize * 0.1),
                  color: Math.random() < 0.5 ? trailColor : 16774056,
                  kind: Math.random() < 0.45 ? "line" : "sparkle",
                  angle: Math.atan2(dy, dx),
                  vAngle: (Math.random() - 0.5) * 6
                });
              }
            },
            onComplete: () => {
              this.finishSnakeRemoval(snake);
            }
          });
        }
      });
    }
    vacuumRemoveSnake(snake, vis) {
      this.busySnakeIds.add(snake.id);
      this.soundMgr.playPowerUp();
      vis.state.expression = "happy";
      const head = snake.cells[0];
      this.spawnSparkleBurst(
        this.boardOriginX + (head.x + 0.5) * this.cellSize,
        this.boardOriginY + (head.y + 0.5) * this.cellSize,
        10717439,
        20
      );
      this.tweens.add({
        targets: vis.state,
        swirlAngle: Math.PI * 4,
        swirlScale: 0.05,
        opacity: 0,
        duration: 380,
        ease: "Back.easeIn",
        onComplete: () => {
          this.finishSnakeRemoval(snake);
        }
      });
    }
    finishSnakeRemoval(snake) {
      snake.removed = true;
      this.busySnakeIds.delete(snake.id);
      let thawedAny = false;
      for (const other of this.currentLevel.snakes) {
        if (!other.removed && other.iceCount > 0) {
          other.iceCount = Math.max(0, other.iceCount - 1);
          const mid = other.cells[Math.floor(other.cells.length / 2)];
          const mx = this.boardOriginX + (mid.x + 0.5) * this.cellSize;
          const my = this.boardOriginY + (mid.y + 0.5) * this.cellSize;
          const otherVis = this.visuals.get(other.id);
          if (otherVis) this.nudgeVisual(otherVis);
          if (other.iceCount === 0) {
            thawedAny = true;
            this.spawnSparkleBurst(mx, my, 14219007, 16);
          } else {
            this.spawnSparkleBurst(mx, my, 8381183, 6);
          }
        }
      }
      if (thawedAny) {
        this.soundMgr.playIceCrack();
      }
      let unlockedAny = false;
      if (snake.isKey && !this.currentLevel.snakes.some((s) => !s.removed && s.isKey)) {
        for (const other of this.currentLevel.snakes) {
          if (!other.removed && other.isLocked) {
            other.isLocked = false;
            unlockedAny = true;
            const mid = other.cells[Math.floor(other.cells.length / 2)];
            this.spawnSparkleBurst(
              this.boardOriginX + (mid.x + 0.5) * this.cellSize,
              this.boardOriginY + (mid.y + 0.5) * this.cellSize,
              16765276,
              18
            );
            const otherVis = this.visuals.get(other.id);
            if (otherVis) this.nudgeVisual(otherVis);
          }
        }
        if (unlockedAny) {
          this.soundMgr.playUnlock();
          this.ui.showToast("\u{1F511} \u91D1\u94A5\u5319\u5DF2\u751F\u6548\uFF01\u94C1\u94FE\u5C0F\u86C7\u89E3\u9501\u5566\uFF01");
        }
      }
      if (thawedAny && !unlockedAny) {
        this.ui.showToast("\u2744\uFE0F \u51B0\u5757\u788E\u88C2\uFF01\u51B0\u51BB\u5C0F\u86C7\u89E3\u51BB\u5566\uFF01");
      }
      this.syncUI();
      this.checkWinCondition();
    }
    executeCollisionBounce(snake, vis, stepsBeforeHit) {
      this.busySnakeIds.add(snake.id);
      const { x: dx, y: dy } = dirDelta(snake.dir);
      const hitCellX = snake.cells[0].x + dx * (stepsBeforeHit + 1);
      const hitCellY = snake.cells[0].y + dy * (stepsBeforeHit + 1);
      this.lastMistakePoint = { x: hitCellX, y: hitCellY };
      const slideDist = Math.max(0.28, stepsBeforeHit + 0.18);
      this.tweens.add({
        targets: vis.state,
        slideProgress: -0.1,
        squashX: 1.1,
        squashY: 0.9,
        duration: 45,
        onComplete: () => {
          this.tweens.add({
            targets: vis.state,
            slideProgress: slideDist,
            duration: 85 + stepsBeforeHit * 24,
            ease: "Quad.easeIn",
            onComplete: () => {
              vis.state.expression = "dizzy";
              this.soundMgr.playBonk();
              this.cameras.main.shake(120, 5e-3);
              triggerHaptic(this.saveData.vibrateEnabled, 28);
              this.spawnSparkleBurst(
                this.boardOriginX + (hitCellX + 0.5) * this.cellSize,
                this.boardOriginY + (hitCellY + 0.5) * this.cellSize,
                16743070,
                10
              );
              this.tweens.add({
                targets: vis.state,
                squashX: 1.32,
                squashY: 0.7,
                duration: 90,
                yoyo: true,
                ease: "Quad.easeOut",
                onComplete: () => {
                  this.tweens.add({
                    targets: vis.state,
                    slideProgress: 0,
                    squashX: 1,
                    squashY: 1,
                    duration: 210,
                    ease: "Back.easeOut",
                    onComplete: () => {
                      this.busySnakeIds.delete(snake.id);
                      this.deductHeart("\u{1F4A5} \u649E\u5230\u969C\u788D\u5566\uFF01\u7EA2\u5FC3 -1");
                      this.time.delayedCall(900, () => {
                        if (!snake.removed && vis.state.expression === "dizzy") {
                          vis.state.expression = "idle";
                        }
                      });
                    }
                  });
                }
              });
            }
          });
        }
      });
    }
    deductHeart(toastMsg) {
      this.hearts = Math.max(0, this.hearts - 1);
      this.combo = 0;
      this.syncUI();
      if (this.hearts <= 0) {
        this.screen = "gameover";
        this.soundMgr.playFail();
        this.ui.openDefeatModal(this.currentLevel.levelNumber);
        this.syncUI();
      } else {
        this.ui.showToast(toastMsg);
      }
    }
    handleRevive() {
      this.hearts = MAX_HEARTS;
      this.screen = "playing";
      this.soundMgr.playPowerUp();
      const remaining = this.currentLevel.snakes.filter((s) => !s.removed);
      if (remaining.length > 0) {
        const clearables = findClearableSnakes(
          this.currentLevel.snakes,
          this.currentLevel.width,
          this.currentLevel.height
        );
        const target = clearables[0] ?? remaining[0];
        const vis = this.visuals.get(target.id);
        if (vis) {
          this.vacuumRemoveSnake(target, vis);
        }
      }
      this.ui.showToast("\u{1F496} \u6EE1\u8840\u590D\u6D3B\uFF01\u7EA2\u5FC3\u5DF2\u8865\u6EE1\u5E76\u6E05\u9664\u4E861\u6761\u969C\u788D\u5C0F\u86C7\uFF01");
      this.syncUI();
    }
    checkWinCondition() {
      const remaining = this.currentLevel.snakes.filter((s) => !s.removed).length;
      if (remaining > 0 || this.screen !== "playing") return;
      this.screen = "win";
      this.soundMgr.playWin();
      this.spawnConfettiExplosion();
      const baseCoins = this.currentLevel.isBoss ? 60 : 30;
      const comboBonus = this.maxComboInLevel >= 2 ? this.maxComboInLevel * 5 : 0;
      this.saveData.coins += baseCoins + comboBonus;
      this.saveData.highestLevel = Math.max(
        this.saveData.highestLevel,
        this.currentLevel.levelNumber + 1
      );
      this.saveProgress();
      this.syncUI();
      this.time.delayedCall(520, () => {
        if (this.screen === "win") {
          this.ui.openWinModal({
            levelNumber: this.currentLevel.levelNumber,
            isBoss: this.currentLevel.isBoss,
            coinsEarned: baseCoins,
            comboBonus,
            maxCombo: this.maxComboInLevel
          });
        }
      });
    }
    usePowerUp(type) {
      if (this.screen !== "playing") return false;
      if (type === "heal" && this.hearts >= MAX_HEARTS) {
        this.ui.showToast("\u2764\uFE0F \u5F53\u524D\u7EA2\u5FC3\u5DF2\u6EE1\uFF0C\u65E0\u9700\u56DE\u6EAF\u54E6\uFF01");
        return false;
      }
      if (this.saveData.props[type] <= 0) {
        this.ui.openPropAcquireModal(type);
        return false;
      }
      if (type === "hint") {
        const clearables = findClearableSnakes(
          this.currentLevel.snakes,
          this.currentLevel.width,
          this.currentLevel.height
        );
        if (clearables.length === 0) {
          this.ui.showToast("\u{1F300} \u6682\u65E0\u53EF\u76F4\u63A5\u6ED1\u51FA\u7684\u5C0F\u86C7\uFF0C\u8BD5\u8BD5\u5438\u5C18\u5668\u5427\uFF01");
          return false;
        }
        const pick = clearables.find((s) => !this.visuals.get(s.id)?.state.hinted) ?? clearables[0];
        const vis = this.visuals.get(pick.id);
        if (vis) {
          vis.state.hinted = true;
          vis.state.expression = "starry";
          const head = pick.cells[0];
          this.spawnSparkleBurst(
            this.boardOriginX + (head.x + 0.5) * this.cellSize,
            this.boardOriginY + (head.y + 0.5) * this.cellSize,
            16765276,
            14
          );
        }
        this.saveData.props.hint--;
        this.soundMgr.playPowerUp();
        this.ui.showToast("\u{1F4A1} \u6307\u8DEF\u660E\u706F\u5DF2\u4E3A\u4F60\u6807\u51FA\u53EF\u5B89\u5168\u9003\u8131\u7684\u5C0F\u86C7\uFF01");
        this.saveProgress();
        this.syncUI();
        return true;
      }
      if (type === "vacuum") {
        this.activeTool = this.activeTool === "vacuum" ? null : "vacuum";
        this.syncUI();
        return true;
      }
      if (type === "heal") {
        this.saveData.props.heal--;
        this.hearts = Math.min(MAX_HEARTS, this.hearts + 1);
        if (this.lastMistakePoint) {
          this.mistakeFlashTimer = 2.2;
        }
        this.soundMgr.playPowerUp();
        this.ui.showToast("\u23F0 \u65F6\u5149\u56DE\u6EAF\u6210\u529F\uFF01\u6062\u590D 1 \u9897\u7EA2\u5FC3");
        this.saveProgress();
        this.syncUI();
        return true;
      }
      if (type === "scan") {
        this.saveData.props.scan--;
        this.scanRemainingMs = SCAN_DURATION_MS;
        this.soundMgr.playPowerUp();
        this.ui.showToast("\u{1F576}\uFE0F \u900F\u89C6\u773C\u955C\u5DF2\u5F00\u542F\uFF1A\u7EFF\u8272\u53D1\u5149\u7684\u5C0F\u86C7\u53EF\u76F4\u63A5\u6ED1\u51FA\uFF01");
        this.saveProgress();
        this.syncUI();
        return true;
      }
      return false;
    }
    acquireProp(prop, method) {
      if (method === "coins") {
        const cost = PROP_COSTS[prop];
        if (this.saveData.coins < cost) {
          this.ui.showToast("\u{1FA99} \u91D1\u5E01\u4E0D\u8DB3\uFF0C\u8BD5\u8BD5\u514D\u8D39\u89C6\u9891\u9886\u53D6\u5427\uFF01");
          return;
        }
        this.saveData.coins -= cost;
      }
      this.saveData.props[prop]++;
      this.soundMgr.playPowerUp();
      this.ui.showToast(method === "ad" ? "\u{1F3AC} \u9886\u53D6\u6210\u529F\uFF01\u9053\u5177 +1" : "\u{1FA99} \u5151\u6362\u6210\u529F\uFF01\u9053\u5177 +1");
      this.saveProgress();
      this.syncUI();
    }
    claimCheckIn() {
      const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
      if (this.saveData.lastCheckInDate === today) return;
      this.saveData.lastCheckInDate = today;
      this.saveData.checkInDay++;
      this.saveData.coins += 60;
      this.saveData.props.hint++;
      this.soundMgr.playWin();
      this.ui.showToast("\u{1F381} \u7B7E\u5230\u6210\u529F\uFF01\u83B7\u5F97 \u{1FA99}60 + \u{1F4A1}\u6307\u8DEF\u660E\u706F\xD71");
      this.saveProgress();
      this.syncUI();
    }
    setTheme(theme) {
      this.saveData.selectedTheme = theme;
      this.currentLevel.theme = getThemeForLevel(this.currentLevel.levelNumber, theme);
      this.applyThemeBackdrop();
      this.saveProgress();
      this.syncUI();
    }
    setSkin(skin) {
      this.saveData.selectedSkin = skin;
      this.saveProgress();
      this.ui.showToast(`\u{1F40D} \u5DF2\u5207\u6362\u76AE\u80A4\uFF1A${SKINS[skin].name}`);
      this.syncUI();
    }
    saveProgress() {
      persistSaveData(this.saveData).catch(() => {
      });
    }
    spawnSparkleBurst(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const a = Math.PI * 2 * i / count + Math.random() * 0.4;
        const spd = 70 + Math.random() * 140;
        this.particles.push({
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          life: 0.45 + Math.random() * 0.25,
          maxLife: 0.7,
          size: 4 + Math.random() * 4,
          color,
          kind: "sparkle",
          angle: a,
          vAngle: (Math.random() - 0.5) * 8
        });
      }
    }
    spawnConfettiExplosion() {
      const w = this.scale.width;
      const h = this.scale.height;
      const colors = [16743070, 16765276, 8183946, 10717439, 16753763];
      for (let i = 0; i < 64; i++) {
        this.particles.push({
          x: w * 0.2 + Math.random() * w * 0.6,
          y: h * 0.45 + (Math.random() - 0.5) * 120,
          vx: (Math.random() - 0.5) * 340,
          vy: -160 - Math.random() * 260,
          life: 1.4 + Math.random() * 0.7,
          maxLife: 2.1,
          size: 6 + Math.random() * 6,
          color: colors[i % colors.length],
          kind: "confetti",
          angle: Math.random() * Math.PI * 2,
          vAngle: (Math.random() - 0.5) * 10
        });
      }
    }
    update(_time, delta) {
      const dt = Math.min(0.05, delta / 1e3);
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      this.simTimeSec += dt;
      if (this.combo > 0 && this.simTimeSec * 1e3 - this.lastClearAtMs > COMBO_WINDOW_MS) {
        this.combo = 0;
        this.syncUI();
      }
      if (this.scanRemainingMs > 0) {
        this.scanRemainingMs = Math.max(0, this.scanRemainingMs - dt * 1e3);
      }
      if (this.edgeGlowAlpha > 0) {
        this.edgeGlowAlpha = Math.max(0, this.edgeGlowAlpha - dt * 1.4);
      }
      this.drawEdgeGlow();
      const clearableSet = this.scanRemainingMs > 0 ? new Set(
        findClearableSnakes(
          this.currentLevel.snakes,
          this.currentLevel.width,
          this.currentLevel.height
        ).map((s) => s.id)
      ) : null;
      for (const vis of this.visuals.values()) {
        vis.updateIdle(dt);
        vis.state.scanned = clearableSet ? clearableSet.has(vis.id) : false;
        vis.render(
          this.cellSize,
          this.boardOriginX,
          this.boardOriginY,
          this.currentLevel.width,
          this.currentLevel.height,
          this.saveData.selectedSkin,
          this.simTimeSec
        );
      }
      this.updateAndDrawFX(dt);
    }
    drawEdgeGlow() {
      const g = this.edgeGlowGfx;
      g.clear();
      if (this.edgeGlowAlpha <= 0.01) return;
      const w = this.scale.width;
      const h = this.scale.height;
      const thickness = 18;
      g.lineStyle(thickness, this.edgeGlowColor, this.edgeGlowAlpha * 0.65);
      g.strokeRect(thickness / 2, thickness / 2, w - thickness, h - thickness);
    }
    updateAndDrawFX(dt) {
      const g = this.fxGfx;
      g.clear();
      if (this.mistakeFlashTimer > 0 && this.lastMistakePoint) {
        this.mistakeFlashTimer = Math.max(0, this.mistakeFlashTimer - dt);
        const cx = this.boardOriginX + (this.lastMistakePoint.x + 0.5) * this.cellSize;
        const cy = this.boardOriginY + (this.lastMistakePoint.y + 0.5) * this.cellSize;
        const pulse = 0.5 + 0.5 * Math.sin(this.simTimeSec * 12);
        g.lineStyle(4, 16729961, 0.85 * pulse);
        g.strokeCircle(cx, cy, this.cellSize * 0.48);
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life -= dt;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
          continue;
        }
        if (p.kind === "confetti") {
          p.vy += 380 * dt;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.angle += p.vAngle * dt;
        const alpha = Math.min(1, p.life / (p.maxLife * 0.4));
        if (p.kind === "line") {
          g.lineStyle(Math.max(2, p.size * 0.45), p.color, alpha * 0.9);
          g.beginPath();
          g.moveTo(p.x, p.y);
          g.lineTo(p.x - Math.cos(p.angle) * p.size * 3.2, p.y - Math.sin(p.angle) * p.size * 3.2);
          g.strokePath();
        } else if (p.kind === "confetti") {
          g.fillStyle(p.color, alpha);
          g.fillRect(p.x - p.size / 2, p.y - p.size * 0.35, p.size, p.size * 0.7);
        } else {
          g.fillStyle(p.color, alpha);
          g.fillCircle(p.x, p.y, p.size * (0.5 + 0.5 * alpha));
        }
      }
    }
    syncUI() {
      const remaining = this.currentLevel.snakes.filter((s) => !s.removed).length;
      const total = this.currentLevel.snakes.length;
      const hintText = this.currentLevel.mechanicHints.join("  \xB7  ");
      this.ui.syncState({
        screen: this.screen,
        save: this.saveData,
        levelNumber: this.currentLevel.levelNumber,
        isBoss: this.currentLevel.isBoss,
        activeTheme: this.currentLevel.theme,
        remainingSnakes: remaining,
        totalSnakes: total,
        hearts: this.hearts,
        combo: this.combo,
        activeTool: this.activeTool,
        mechanicHint: hintText,
        showZoomControls: this.currentLevel.width >= 8 || this.userZoom !== 1
      });
    }
    registerGameHandle() {
      const handle = {
        state: {
          screen: this.screen,
          score: this.saveData.coins,
          lives: this.hearts,
          level: this.currentLevel.levelNumber,
          remainingSnakes: this.currentLevel.snakes.filter((s) => !s.removed).length,
          totalSnakes: this.currentLevel.snakes.length,
          combo: this.combo,
          coins: this.saveData.coins,
          theme: this.currentLevel.theme,
          skin: this.saveData.selectedSkin,
          player: {
            activeTool: this.activeTool,
            scanRemainingSec: +(this.scanRemainingMs / 1e3).toFixed(2),
            boardWidth: this.currentLevel.width,
            boardHeight: this.currentLevel.height
          }
        },
        sim: (seconds) => {
          const steps = Math.max(1, Math.round(seconds / (1 / 60)));
          for (let i = 0; i < steps; i++) {
            this.stepSimulation(1 / 60);
          }
        },
        pause: () => this.scene.pause(),
        resume: () => this.scene.resume(),
        jumpToLevel: (lv) => this.loadLevel(lv, "playing"),
        getSolvableSnakeIds: () => findClearableSnakes(
          this.currentLevel.snakes,
          this.currentLevel.width,
          this.currentLevel.height
        ).map((s) => s.id),
        getSnakesSnapshot: () => this.currentLevel.snakes.map((s) => ({
          id: s.id,
          iceCount: s.iceCount,
          isKey: s.isKey,
          isLocked: s.isLocked,
          isMystery: s.isMystery,
          alarmSteps: s.alarmSteps,
          removed: s.removed
        })),
        tapSnake: (id) => this.tapSnake(id),
        usePowerUp: (type) => this.usePowerUp(type),
        setTheme: (theme) => this.setTheme(theme),
        setSkin: (skin) => this.setSkin(skin)
      };
      Object.defineProperty(handle, "state", {
        get: () => ({
          screen: this.screen,
          score: this.saveData.coins,
          lives: this.hearts,
          level: this.currentLevel.levelNumber,
          remainingSnakes: this.currentLevel.snakes.filter((s) => !s.removed).length,
          totalSnakes: this.currentLevel.snakes.length,
          combo: this.combo,
          coins: this.saveData.coins,
          theme: this.currentLevel.theme,
          skin: this.saveData.selectedSkin,
          player: {
            activeTool: this.activeTool,
            scanRemainingSec: +(this.scanRemainingMs / 1e3).toFixed(2),
            boardWidth: this.currentLevel.width,
            boardHeight: this.currentLevel.height
          }
        })
      });
      window.game = handle;
    }
  };

  // src/main.ts
  async function bootstrap() {
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 600))
      ]);
    } catch {
    }
    const saveData = await loadSaveData();
    const soundMgr = new SoundManager();
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-root",
      backgroundColor: "#FFF3E8",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight,
        autoCenter: import_phaser2.default.Scale.CENTER_BOTH
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [GameScene]
    });
    game.scene.start("GameScene", { saveData, soundMgr });
  }
  bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVlTeVpKOS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvY29uc3RhbnRzLnRzIiwgIi4uL3NyYy9wbGF0Zm9ybS50cyIsICIuLi9zcmMvc2NlbmVzL0dhbWVTY2VuZS50cyIsICIuLi9zcmMvbGV2ZWxHZW5lcmF0b3IudHMiLCAiLi4vc3JjL3NuYWtlUmVuZGVyZXIudHMiLCAiLi4vc3JjL3VpL092ZXJsYXlVSS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBTb3VuZE1hbmFnZXIgfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IGxvYWRTYXZlRGF0YSB9IGZyb20gJy4vcGxhdGZvcm0nO1xuaW1wb3J0IHsgR2FtZVNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvR2FtZVNjZW5lJztcblxuYXN5bmMgZnVuY3Rpb24gYm9vdHN0cmFwKCk6IFByb21pc2U8dm9pZD4ge1xuICAvLyBXYWl0IGJyaWVmbHkgZm9yIE9GTCB3ZWIgZm9udHMgc28gY2FudmFzIHRleHQgdXNlcyBsb2FkZWQgZm9udHNcbiAgdHJ5IHtcbiAgICBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgZG9jdW1lbnQuZm9udHMucmVhZHksXG4gICAgICBuZXcgUHJvbWlzZSgocmVzb2x2ZSkgPT4gc2V0VGltZW91dChyZXNvbHZlLCA2MDApKSxcbiAgICBdKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gQ29udGludWUgaWYgRm9udEZhY2VTZXQgdW5hdmFpbGFibGVcbiAgfVxuXG4gIGNvbnN0IHNhdmVEYXRhID0gYXdhaXQgbG9hZFNhdmVEYXRhKCk7XG4gIGNvbnN0IHNvdW5kTWdyID0gbmV3IFNvdW5kTWFuYWdlcigpO1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtcm9vdCcsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnI0ZGRjNFOCcsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5DRU5URVJfQk9USCxcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgc2NlbmU6IFtHYW1lU2NlbmVdLFxuICB9KTtcblxuICBnYW1lLnNjZW5lLnN0YXJ0KCdHYW1lU2NlbmUnLCB7IHNhdmVEYXRhLCBzb3VuZE1nciB9KTtcbn1cblxuYm9vdHN0cmFwKCk7XG4iLCAiaW1wb3J0IHsgU2tpbklkIH0gZnJvbSAnLi90eXBlcyc7XG5cbi8vIE1ham9yIHNjYWxlIGZyZXF1ZW5jaWVzIHN0YXJ0aW5nIGF0IEM1IChEbywgUmUsIE1pLCBGYSwgU29sLCBMYSwgVGksIERvNiwgUmU2LCBNaTYpXG5jb25zdCBNQUpPUl9TQ0FMRV9IWiA9IFs1MjMuMjUsIDU4Ny4zMywgNjU5LjI1LCA2OTguNDYsIDc4My45OSwgODgwLjAsIDk4Ny43NywgMTA0Ni41LCAxMTc0LjY2LCAxMzE4LjUxXTtcblxudHlwZSBTZnhLZXkgPSAndGFwJyB8ICdzbGlkZScgfCAnYm9uaycgfCAncG93ZXJ1cCcgfCAnd2luJztcblxuZXhwb3J0IGNsYXNzIFNvdW5kTWFuYWdlciB7XG4gIHByaXZhdGUgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBiZ21BdWRpbzogSFRNTEF1ZGlvRWxlbWVudCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGJ1ZmZlcnM6IE1hcDxTZnhLZXksIEF1ZGlvQnVmZmVyPiA9IG5ldyBNYXAoKTtcbiAgcHJpdmF0ZSBidWZmZXJzTG9hZGluZyA9IGZhbHNlO1xuICBwcml2YXRlIGJnbUVuYWJsZWQgPSB0cnVlO1xuICBwcml2YXRlIHNmeEVuYWJsZWQgPSB0cnVlO1xuICBwcml2YXRlIHVubG9ja2VkID0gZmFsc2U7XG5cbiAgcHVibGljIHNldFNldHRpbmdzKGJnbUVuYWJsZWQ6IGJvb2xlYW4sIHNmeEVuYWJsZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmJnbUVuYWJsZWQgPSBiZ21FbmFibGVkO1xuICAgIHRoaXMuc2Z4RW5hYmxlZCA9IHNmeEVuYWJsZWQ7XG4gICAgaWYgKHRoaXMuYmdtQXVkaW8pIHtcbiAgICAgIGlmIChiZ21FbmFibGVkICYmIHRoaXMudW5sb2NrZWQpIHtcbiAgICAgICAgdGhpcy5iZ21BdWRpby5wbGF5KCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5iZ21BdWRpby5wYXVzZSgpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2soKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmN0eCkge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIHdpbmRvdy5BdWRpb0NvbnRleHQgfHxcbiAgICAgICAgICAod2luZG93IGFzIHVua25vd24gYXMgeyB3ZWJraXRBdWRpb0NvbnRleHQ6IHR5cGVvZiBBdWRpb0NvbnRleHQgfSkud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoQXVkaW9DdHgpIHtcbiAgICAgICAgICB0aGlzLmN0eCA9IG5ldyBBdWRpb0N0eCgpO1xuICAgICAgICB9XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgdGhpcy5jdHggPSBudWxsO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAodGhpcy5jdHggJiYgdGhpcy5jdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0aGlzLmN0eC5yZXN1bWUoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfVxuXG4gICAgaWYgKCF0aGlzLmJ1ZmZlcnNMb2FkaW5nICYmIHRoaXMuY3R4KSB7XG4gICAgICB0aGlzLmJ1ZmZlcnNMb2FkaW5nID0gdHJ1ZTtcbiAgICAgIHRoaXMucHJlbG9hZFdhdnMoKTtcbiAgICB9XG5cbiAgICBpZiAoIXRoaXMuYmdtQXVkaW8pIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IGF1ZGlvID0gbmV3IEF1ZGlvKCdhc3NldHMvYXVkaW8vYmdtLm1wMycpO1xuICAgICAgICBhdWRpby5sb29wID0gdHJ1ZTtcbiAgICAgICAgYXVkaW8udm9sdW1lID0gMC4yODtcbiAgICAgICAgdGhpcy5iZ21BdWRpbyA9IGF1ZGlvO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHRoaXMuYmdtQXVkaW8gPSBudWxsO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMudW5sb2NrZWQgPSB0cnVlO1xuICAgIGlmICh0aGlzLmJnbUVuYWJsZWQgJiYgdGhpcy5iZ21BdWRpbykge1xuICAgICAgdGhpcy5iZ21BdWRpby5wbGF5KCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcHJlbG9hZFdhdnMoKTogdm9pZCB7XG4gICAgY29uc3Qga2V5czogU2Z4S2V5W10gPSBbJ3RhcCcsICdzbGlkZScsICdib25rJywgJ3Bvd2VydXAnLCAnd2luJ107XG4gICAga2V5cy5mb3JFYWNoKChrZXkpID0+IHtcbiAgICAgIGZldGNoKGBhc3NldHMvYXVkaW8vJHtrZXl9LndhdmApXG4gICAgICAgIC50aGVuKChyKSA9PiAoci5vayA/IHIuYXJyYXlCdWZmZXIoKSA6IG51bGwpKVxuICAgICAgICAudGhlbigoYnVmKSA9PiAoYnVmICYmIHRoaXMuY3R4ID8gdGhpcy5jdHguZGVjb2RlQXVkaW9EYXRhKGJ1ZikgOiBudWxsKSlcbiAgICAgICAgLnRoZW4oKGRlY29kZWQpID0+IHtcbiAgICAgICAgICBpZiAoZGVjb2RlZCkgdGhpcy5idWZmZXJzLnNldChrZXksIGRlY29kZWQpO1xuICAgICAgICB9KVxuICAgICAgICAuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBwbGF5QnVmZmVyKGtleTogU2Z4S2V5LCB2b2x1bWUgPSAwLjU1KTogYm9vbGVhbiB7XG4gICAgaWYgKCF0aGlzLnNmeEVuYWJsZWQgfHwgIXRoaXMuY3R4KSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgYnVmID0gdGhpcy5idWZmZXJzLmdldChrZXkpO1xuICAgIGlmICghYnVmKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3Qgc3JjID0gdGhpcy5jdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgc3JjLmJ1ZmZlciA9IGJ1ZjtcbiAgICBjb25zdCBnYWluID0gdGhpcy5jdHguY3JlYXRlR2FpbigpO1xuICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHZvbHVtZTtcbiAgICBzcmMuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3QodGhpcy5jdHguZGVzdGluYXRpb24pO1xuICAgIHNyYy5zdGFydCgpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHJpdmF0ZSBwbGF5VG9uZShcbiAgICBmcmVxOiBudW1iZXIsXG4gICAgZW5kRnJlcTogbnVtYmVyLFxuICAgIGR1cmF0aW9uOiBudW1iZXIsXG4gICAgdHlwZTogT3NjaWxsYXRvclR5cGUgPSAnc2luZScsXG4gICAgZ2FpblBlYWsgPSAwLjE2LFxuICAgIGRlbGF5ID0gMFxuICApOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuc2Z4RW5hYmxlZCB8fCAhdGhpcy5jdHgpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSB0aGlzLmN0eC5jdXJyZW50VGltZSArIGRlbGF5O1xuICAgIGNvbnN0IG9zYyA9IHRoaXMuY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gdGhpcy5jdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gdHlwZTtcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIG5vdyk7XG4gICAgaWYgKGVuZEZyZXEgIT09IGZyZXEpIHtcbiAgICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZShNYXRoLm1heCgyMCwgZW5kRnJlcSksIG5vdyArIGR1cmF0aW9uKTtcbiAgICB9XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAwMSwgbm93KTtcbiAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoZ2FpblBlYWssIG5vdyArIDAuMDEyKTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMDEsIG5vdyArIGR1cmF0aW9uKTtcbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3QodGhpcy5jdHguZGVzdGluYXRpb24pO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIGR1cmF0aW9uICsgMC4wMik7XG4gIH1cblxuICBwdWJsaWMgcGxheUNsaWNrKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5wbGF5QnVmZmVyKCd0YXAnLCAwLjQ1KSkge1xuICAgICAgdGhpcy5wbGF5VG9uZSg2MjAsIDgyMCwgMC4wNiwgJ3RyaWFuZ2xlJywgMC4xMSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYXlTbGlkZShjb21ibzogbnVtYmVyLCBza2luOiBTa2luSWQpOiB2b2lkIHtcbiAgICB0aGlzLnBsYXlCdWZmZXIoJ3NsaWRlJywgMC4zOCk7XG4gICAgY29uc3QgaWR4ID0gTWF0aC5taW4oTUFKT1JfU0NBTEVfSFoubGVuZ3RoIC0gMSwgTWF0aC5tYXgoMCwgY29tYm8gLSAxKSk7XG4gICAgY29uc3Qgbm90ZSA9IE1BSk9SX1NDQUxFX0haW2lkeF07XG4gICAgLy8gUmlzaW5nIG1ham9yLXNjYWxlIGNoaW1lICsgc3BhcmtsZSBvdmVydG9uZVxuICAgIHRoaXMucGxheVRvbmUobm90ZSwgbm90ZSAqIDEuMDIsIDAuMjIsICdzaW5lJywgMC4xOCk7XG4gICAgdGhpcy5wbGF5VG9uZShub3RlICogMS41LCBub3RlICogMiwgMC4xNiwgJ3RyaWFuZ2xlJywgMC4wOSwgMC4wNCk7XG5cbiAgICBpZiAoc2tpbiA9PT0gJ2x1Y2t5Y2F0Jykge1xuICAgICAgdGhpcy5wbGF5VG9uZSgxMzIwLCAxNTgwLCAwLjE0LCAnc2luZScsIDAuMDgsIDAuMDMpO1xuICAgIH0gZWxzZSBpZiAoc2tpbiA9PT0gJ25lb24nKSB7XG4gICAgICB0aGlzLnBsYXlUb25lKDQ0MCwgMTI4MCwgMC4xMywgJ3Nhd3Rvb3RoJywgMC4wNSwgMC4wMik7XG4gICAgfSBlbHNlIGlmIChza2luID09PSAnZHJhZ29uJykge1xuICAgICAgdGhpcy5wbGF5VG9uZShub3RlICogMiwgbm90ZSAqIDIuNSwgMC4yLCAndHJpYW5nbGUnLCAwLjA4LCAwLjA1KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheUJvbmsoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnBsYXlCdWZmZXIoJ2JvbmsnLCAwLjU4KSkge1xuICAgICAgdGhpcy5wbGF5VG9uZSgyMTAsIDk1LCAwLjE2LCAnc2F3dG9vdGgnLCAwLjE0KTtcbiAgICAgIHRoaXMucGxheVRvbmUoMTUwLCA3NSwgMC4xOCwgJ3RyaWFuZ2xlJywgMC4xNiwgMC4wNCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYXlJY2VDcmFjaygpOiB2b2lkIHtcbiAgICB0aGlzLnBsYXlUb25lKDE0NTAsIDcyMCwgMC4xMiwgJ3RyaWFuZ2xlJywgMC4xMik7XG4gICAgdGhpcy5wbGF5VG9uZSgxOTgwLCAxMTAwLCAwLjA4LCAnc2luZScsIDAuMDgsIDAuMDMpO1xuICB9XG5cbiAgcHVibGljIHBsYXlVbmxvY2soKTogdm9pZCB7XG4gICAgdGhpcy5wbGF5VG9uZSg2NTkuMjUsIDY1OS4yNSwgMC4xLCAndHJpYW5nbGUnLCAwLjE0KTtcbiAgICB0aGlzLnBsYXlUb25lKDk4Ny43NywgMTMxOC41MSwgMC4xOCwgJ3NpbmUnLCAwLjE1LCAwLjA4KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5VW53cmFwKCk6IHZvaWQge1xuICAgIHRoaXMucGxheUJ1ZmZlcigndGFwJywgMC40KTtcbiAgICB0aGlzLnBsYXlUb25lKDUyMy4yNSwgNzgzLjk5LCAwLjEyLCAndHJpYW5nbGUnLCAwLjE0KTtcbiAgICB0aGlzLnBsYXlUb25lKDEwNDYuNSwgMTMxOC41MSwgMC4xNSwgJ3NpbmUnLCAwLjEyLCAwLjA2KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5QWxhcm1SaW5nKCk6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNDsgaSsrKSB7XG4gICAgICB0aGlzLnBsYXlUb25lKDg4MCwgOTYwLCAwLjA2LCAnc3F1YXJlJywgMC4wOCwgaSAqIDAuMDcpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5UG93ZXJVcCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMucGxheUJ1ZmZlcigncG93ZXJ1cCcsIDAuNTUpKSB7XG4gICAgICB0aGlzLnBsYXlUb25lKDUyMy4yNSwgNjU5LjI1LCAwLjEsICdzaW5lJywgMC4xNCwgMCk7XG4gICAgICB0aGlzLnBsYXlUb25lKDY1OS4yNSwgNzgzLjk5LCAwLjEsICdzaW5lJywgMC4xNCwgMC4wNyk7XG4gICAgICB0aGlzLnBsYXlUb25lKDc4My45OSwgMTA0Ni41LCAwLjE4LCAndHJpYW5nbGUnLCAwLjE1LCAwLjE0KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheVdpbigpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMucGxheUJ1ZmZlcignd2luJywgMC42KSkge1xuICAgICAgY29uc3Qgbm90ZXMgPSBbNTIzLjI1LCA2NTkuMjUsIDc4My45OSwgMTA0Ni41XTtcbiAgICAgIG5vdGVzLmZvckVhY2goKGYsIGkpID0+IHtcbiAgICAgICAgdGhpcy5wbGF5VG9uZShmLCBmLCAwLjIyLCAndHJpYW5nbGUnLCAwLjE1LCBpICogMC4wOSk7XG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheUZhaWwoKTogdm9pZCB7XG4gICAgdGhpcy5wbGF5VG9uZSgzOTIsIDM0OS4yMywgMC4xOCwgJ3RyaWFuZ2xlJywgMC4xNCwgMCk7XG4gICAgdGhpcy5wbGF5VG9uZSgzMjkuNjMsIDI0Ni45NCwgMC4zMiwgJ3RyaWFuZ2xlJywgMC4xNSwgMC4xNik7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBNYWNhcm9uQ29sb3IsIFNhdmVEYXRhLCBTa2luSWQsIFRoZW1lSWQgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IE1BWF9IRUFSVFMgPSAzO1xuZXhwb3J0IGNvbnN0IENPTUJPX1dJTkRPV19NUyA9IDI1MDA7XG5leHBvcnQgY29uc3QgU0NBTl9EVVJBVElPTl9NUyA9IDUwMDA7XG5leHBvcnQgY29uc3QgT1VUTElORV9DT0xPUiA9IDB4M2EyNDM4O1xuZXhwb3J0IGNvbnN0IE9VVExJTkVfSEVYID0gJyMzQTI0MzgnO1xuXG5leHBvcnQgaW50ZXJmYWNlIE1hY2Fyb25QYWxldHRlIHtcbiAgbmFtZTogc3RyaW5nO1xuICBtYWluOiBudW1iZXI7XG4gIG1haW5IZXg6IHN0cmluZztcbiAgZGFyazogbnVtYmVyO1xuICBoaWdobGlnaHQ6IG51bWJlcjtcbiAgY2hlZWs6IG51bWJlcjtcbiAgYmVsbHk6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNvbnN0IE1BQ0FST05fQ09MT1JTOiBSZWNvcmQ8TWFjYXJvbkNvbG9yLCBNYWNhcm9uUGFsZXR0ZT4gPSB7XG4gIHBpbms6IHtcbiAgICBuYW1lOiAnXHU4MzQ5XHU4MzkzXHU3Qzg5JyxcbiAgICBtYWluOiAweGZmN2E5ZSxcbiAgICBtYWluSGV4OiAnI0ZGN0E5RScsXG4gICAgZGFyazogMHhlMjU0N2MsXG4gICAgaGlnaGxpZ2h0OiAweGZmYmZkMSxcbiAgICBjaGVlazogMHhmZjRlN2UsXG4gICAgYmVsbHk6IDB4ZmZkN2UzLFxuICB9LFxuICB5ZWxsb3c6IHtcbiAgICBuYW1lOiAnXHU4MjkyXHU2NzlDXHU5RUM0JyxcbiAgICBtYWluOiAweGZmZDE1YyxcbiAgICBtYWluSGV4OiAnI0ZGRDE1QycsXG4gICAgZGFyazogMHhlNmFiMmMsXG4gICAgaGlnaGxpZ2h0OiAweGZmZjBiMyxcbiAgICBjaGVlazogMHhmZjhkNWMsXG4gICAgYmVsbHk6IDB4ZmZmNGNmLFxuICB9LFxuICBncmVlbjoge1xuICAgIG5hbWU6ICdcdTk3NTJcdTYzRDBcdTdFRkYnLFxuICAgIG1haW46IDB4N2NlMDhhLFxuICAgIG1haW5IZXg6ICcjN0NFMDhBJyxcbiAgICBkYXJrOiAweDRiYjg1ZCxcbiAgICBoaWdobGlnaHQ6IDB4YzhmN2NmLFxuICAgIGNoZWVrOiAweGZmODA5OCxcbiAgICBiZWxseTogMHhlMmZjZTYsXG4gIH0sXG4gIHB1cnBsZToge1xuICAgIG5hbWU6ICdcdTg0RERcdTgzOTNcdTdEMkInLFxuICAgIG1haW46IDB4YTM4OGZmLFxuICAgIG1haW5IZXg6ICcjQTM4OEZGJyxcbiAgICBkYXJrOiAweDc4NWNlMCxcbiAgICBoaWdobGlnaHQ6IDB4ZDhjY2ZmLFxuICAgIGNoZWVrOiAweGZmOGNiMyxcbiAgICBiZWxseTogMHhlYmU1ZmYsXG4gIH0sXG4gIG9yYW5nZToge1xuICAgIG5hbWU6ICdcdTg3MUNcdTY4NDNcdTZBNTknLFxuICAgIG1haW46IDB4ZmZhNDYzLFxuICAgIG1haW5IZXg6ICcjRkZBNDYzJyxcbiAgICBkYXJrOiAweGU2N2EzNSxcbiAgICBoaWdobGlnaHQ6IDB4ZmZkN2JhLFxuICAgIGNoZWVrOiAweGZmNjI3ZCxcbiAgICBiZWxseTogMHhmZmU4ZDYsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgQ09MT1JfT1JERVI6IE1hY2Fyb25Db2xvcltdID0gWydwaW5rJywgJ3llbGxvdycsICdncmVlbicsICdwdXJwbGUnLCAnb3JhbmdlJ107XG5cbmV4cG9ydCBpbnRlcmZhY2UgVGhlbWVDb25maWcge1xuICBpZDogVGhlbWVJZDtcbiAgbmFtZTogc3RyaW5nO1xuICBzdWJ0aXRsZTogc3RyaW5nO1xuICB1bmxvY2tIaW50OiBzdHJpbmc7XG4gIGJnS2V5OiBzdHJpbmc7XG4gIGJnUGF0aDogc3RyaW5nO1xuICBib2FyZEZyYW1lRmlsbDogbnVtYmVyO1xuICBib2FyZEJhc2VGaWxsOiBudW1iZXI7XG4gIGNlbGxGaWxsOiBudW1iZXI7XG4gIGNlbGxBbHRGaWxsOiBudW1iZXI7XG4gIGdyb292ZUNvbG9yOiBudW1iZXI7XG4gIGJvcmRlclJpbTogbnVtYmVyO1xuICBpc0Rhcms6IGJvb2xlYW47XG4gIHRyYWlsQ29sb3I6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNvbnN0IFRIRU1FUzogUmVjb3JkPFRoZW1lSWQsIFRoZW1lQ29uZmlnPiA9IHtcbiAgZGVzc2VydDoge1xuICAgIGlkOiAnZGVzc2VydCcsXG4gICAgbmFtZTogJ1x1NTk3Nlx1NkNCOVx1NzUxQ1x1NTRDMVx1NUM0QicsXG4gICAgc3VidGl0bGU6ICdcdTUzNEVcdTU5MkJcdTk5N0NcdTY4Q0JcdTc2RDggXHUwMEI3IFx1NkNCQlx1NjEwOFx1OUE2Q1x1NTM2MVx1OUY5OScsXG4gICAgdW5sb2NrSGludDogJzF+MjBcdTUxNzNcdTdBRTBcdTgyODInLFxuICAgIGJnS2V5OiAnYmdfZGVzc2VydCcsXG4gICAgYmdQYXRoOiAnYXNzZXRzL2JhY2tncm91bmRzL3RoZW1lX2Rlc3NlcnQucG5nJyxcbiAgICBib2FyZEZyYW1lRmlsbDogMHhmZmU3ZDEsXG4gICAgYm9hcmRCYXNlRmlsbDogMHhmZmY4ZWUsXG4gICAgY2VsbEZpbGw6IDB4ZmZmMWUwLFxuICAgIGNlbGxBbHRGaWxsOiAweGZmZTlkNCxcbiAgICBncm9vdmVDb2xvcjogMHhlOGNkYjUsXG4gICAgYm9yZGVyUmltOiAweGZmYjNjNixcbiAgICBpc0Rhcms6IGZhbHNlLFxuICAgIHRyYWlsQ29sb3I6IDB4ZmZmZmZmLFxuICB9LFxuICBtb3NzOiB7XG4gICAgaWQ6ICdtb3NzJyxcbiAgICBuYW1lOiAnXHU1OTQ3XHU1RTdCXHU4MkQ0XHU4NUQzXHU2Nzk3JyxcbiAgICBzdWJ0aXRsZTogJ1x1NjcyOFx1OEQyOFx1NjJGQ1x1NTZGRSBcdTAwQjcgXHU2Nzk3XHU5NUY0XHU1MTQ5XHU2NTkxJyxcbiAgICB1bmxvY2tIaW50OiAnMjF+NDBcdTUxNzNcdTdBRTBcdTgyODInLFxuICAgIGJnS2V5OiAnYmdfbW9zcycsXG4gICAgYmdQYXRoOiAnYXNzZXRzL2JhY2tncm91bmRzL3RoZW1lX21vc3MucG5nJyxcbiAgICBib2FyZEZyYW1lRmlsbDogMHhkNGViZDAsXG4gICAgYm9hcmRCYXNlRmlsbDogMHhlZWY5ZWIsXG4gICAgY2VsbEZpbGw6IDB4ZTBmMmRiLFxuICAgIGNlbGxBbHRGaWxsOiAweGQzZWJjOSxcbiAgICBncm9vdmVDb2xvcjogMHhhZWQyYTIsXG4gICAgYm9yZGVyUmltOiAweDdiYzk3ZixcbiAgICBpc0Rhcms6IGZhbHNlLFxuICAgIHRyYWlsQ29sb3I6IDB4ZWFmZmQ5LFxuICB9LFxuICBjeWJlcjoge1xuICAgIGlkOiAnY3liZXInLFxuICAgIG5hbWU6ICdcdThENUJcdTUzNUFcdTZFMzhcdTRFNTBcdTU3M0EnLFxuICAgIHN1YnRpdGxlOiAnXHU3OEU4XHU3ODAyXHU5NzEzXHU4Njc5IFx1MDBCNyBcdTc1MzVcdTVCNTBcdTZENDFcdTUxNDknLFxuICAgIHVubG9ja0hpbnQ6ICc0MX42MFx1NTE3M1x1N0FFMFx1ODI4MicsXG4gICAgYmdLZXk6ICdiZ19jeWJlcicsXG4gICAgYmdQYXRoOiAnYXNzZXRzL2JhY2tncm91bmRzL3RoZW1lX2N5YmVyLnBuZycsXG4gICAgYm9hcmRGcmFtZUZpbGw6IDB4MmYyNTU4LFxuICAgIGJvYXJkQmFzZUZpbGw6IDB4MjIxYjQyLFxuICAgIGNlbGxGaWxsOiAweDJiMjI1MixcbiAgICBjZWxsQWx0RmlsbDogMHgzMjI4NWUsXG4gICAgZ3Jvb3ZlQ29sb3I6IDB4NTE0MzhkLFxuICAgIGJvcmRlclJpbTogMHg1ZWYyZmYsXG4gICAgaXNEYXJrOiB0cnVlLFxuICAgIHRyYWlsQ29sb3I6IDB4NjJmNWZmLFxuICB9LFxuICBzdGFyOiB7XG4gICAgaWQ6ICdzdGFyJyxcbiAgICBuYW1lOiAnXHU2NjFGXHU5NjQ1XHU3Q0Q2XHU2NzlDXHU3QUQ5JyxcbiAgICBzdWJ0aXRsZTogJ1x1NjYxRlx1N0E3QVx1NkUxMFx1NTNEOCBcdTAwQjcgXHU2NjFGXHU1QzE4XHU2MkQ2XHU1QzNFJyxcbiAgICB1bmxvY2tIaW50OiAnNjFcdTUxNzMrXHU3QUUwXHU4MjgyJyxcbiAgICBiZ0tleTogJ2JnX3N0YXInLFxuICAgIGJnUGF0aDogJ2Fzc2V0cy9iYWNrZ3JvdW5kcy90aGVtZV9zdGFyLnBuZycsXG4gICAgYm9hcmRGcmFtZUZpbGw6IDB4MzUyYjYzLFxuICAgIGJvYXJkQmFzZUZpbGw6IDB4MjQxZTRhLFxuICAgIGNlbGxGaWxsOiAweDJkMjY1OSxcbiAgICBjZWxsQWx0RmlsbDogMHgzNDJjNjYsXG4gICAgZ3Jvb3ZlQ29sb3I6IDB4NTc0Yjk0LFxuICAgIGJvcmRlclJpbTogMHhmZmI2ZTEsXG4gICAgaXNEYXJrOiB0cnVlLFxuICAgIHRyYWlsQ29sb3I6IDB4ZmZlNjgwLFxuICB9LFxufTtcblxuZXhwb3J0IGludGVyZmFjZSBTa2luQ29uZmlnIHtcbiAgaWQ6IFNraW5JZDtcbiAgbmFtZTogc3RyaW5nO1xuICBkZXNjOiBzdHJpbmc7XG4gIGJhZGdlRW1vamk6IHN0cmluZztcbiAgc3dhdGNoQmc6IHN0cmluZztcbn1cblxuZXhwb3J0IGNvbnN0IFNLSU5TOiBSZWNvcmQ8U2tpbklkLCBTa2luQ29uZmlnPiA9IHtcbiAgcHVkZGluZzoge1xuICAgIGlkOiAncHVkZGluZycsXG4gICAgbmFtZTogJ1x1NUUwM1x1NEUwMVx1NUMwRlx1ODZDNycsXG4gICAgZGVzYzogJ1x1OEY2Rlx1ODQwQ1x1Njc5Q1x1NTFCQlx1NTE0OVx1NkNGRFx1RkYwQ1x1N0VDRlx1NTE3OFx1NzY3RFx1ODI3Mlx1OTAxRlx1NUVBNlx1N0VCRicsXG4gICAgYmFkZ2VFbW9qaTogJ1x1RDgzQ1x1REY2RScsXG4gICAgc3dhdGNoQmc6ICdsaW5lYXItZ3JhZGllbnQoMTM1ZGVnLCAjRkY5QkI2IDAlLCAjRkZFMTg0IDEwMCUpJyxcbiAgfSxcbiAgbHVja3ljYXQ6IHtcbiAgICBpZDogJ2x1Y2t5Y2F0JyxcbiAgICBuYW1lOiAnXHU2MkRCXHU4RDIyXHU3MzJCXHU3MzJCXHU4NjZCJyxcbiAgICBkZXNjOiAnUVx1ODQwQ1x1NzMyQlx1ODAzMytcdTkxRDFcdTgyNzJcdTVDMEZcdTk0QzNcdTk0REIrXHU3RkQ4XHU1QzNFJyxcbiAgICBiYWRnZUVtb2ppOiAnXHVEODNEXHVEQzMxJyxcbiAgICBzd2F0Y2hCZzogJ2xpbmVhci1ncmFkaWVudCgxMzVkZWcsICNGRkYzRDEgMCUsICNGRkIwNjcgMTAwJSknLFxuICB9LFxuICBuZW9uOiB7XG4gICAgaWQ6ICduZW9uJyxcbiAgICBuYW1lOiAnXHU2NzNBXHU2OEIwXHU5NzEzXHU4Njc5XHU4NkM3JyxcbiAgICBkZXNjOiAnXHU4RDVCXHU1MzVBXHU5MUQxXHU1QzVFXHU3NTM1XHU4REVGXHU3RUI5K1x1NTNEMVx1NTE0OVx1NzUzNVx1NUI1MFx1NzczQycsXG4gICAgYmFkZ2VFbW9qaTogJ1x1RDgzRVx1REQxNicsXG4gICAgc3dhdGNoQmc6ICdsaW5lYXItZ3JhZGllbnQoMTM1ZGVnLCAjNTZGMEZGIDAlLCAjQTM4OEZGIDEwMCUpJyxcbiAgfSxcbiAgaG90ZG9nOiB7XG4gICAgaWQ6ICdob3Rkb2cnLFxuICAgIG5hbWU6ICdcdThEMkFcdTU0MDNcdTcwRURcdTcyRDdcdTgwQTAnLFxuICAgIGRlc2M6ICdcdTY3N0VcdThGNkZcdTk3NjJcdTUzMDVcdTU5MzlcdTk5OTlcdTgwQTArXHU3NTZBXHU4MzA0XHU4MkE1XHU2NzJCXHU5MTcxJyxcbiAgICBiYWRnZUVtb2ppOiAnXHVEODNDXHVERjJEJyxcbiAgICBzd2F0Y2hCZzogJ2xpbmVhci1ncmFkaWVudCgxMzVkZWcsICNGNUI5NzEgMCUsICNGRjZCNkIgMTAwJSknLFxuICB9LFxuICBkcmFnb246IHtcbiAgICBpZDogJ2RyYWdvbicsXG4gICAgbmFtZTogJ1x1NEUxQ1x1NjVCOVx1NUMwRlx1OTc1Mlx1OUY5OScsXG4gICAgZGVzYzogJ1x1ODQwQ1x1NTMxNlx1OUY5OVx1ODlEMlx1OUY5OVx1OTg3QitcdTc5NjVcdTRFOTFcdTkxRDFcdTUxNDlcdTlDREVcdTcyNDcnLFxuICAgIGJhZGdlRW1vamk6ICdcdUQ4M0RcdURDMDknLFxuICAgIHN3YXRjaEJnOiAnbGluZWFyLWdyYWRpZW50KDEzNWRlZywgIzdDRTA4QSAwJSwgI0ZGRDE1QyAxMDAlKScsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgUFJPUF9DT1NUUyA9IHtcbiAgaGludDogNDAsXG4gIHZhY3V1bTogNzAsXG4gIGhlYWw6IDYwLFxuICBzY2FuOiA1MCxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBjdXJyZW50TGV2ZWw6IDEsXG4gIGhpZ2hlc3RMZXZlbDogMSxcbiAgY29pbnM6IDEyMCxcbiAgc2VsZWN0ZWRUaGVtZTogJ2F1dG8nLFxuICBzZWxlY3RlZFNraW46ICdwdWRkaW5nJyxcbiAgcHJvcHM6IHtcbiAgICBoaW50OiAyLFxuICAgIHZhY3V1bTogMSxcbiAgICBoZWFsOiAxLFxuICAgIHNjYW46IDEsXG4gIH0sXG4gIGJnbUVuYWJsZWQ6IHRydWUsXG4gIHNmeEVuYWJsZWQ6IHRydWUsXG4gIHZpYnJhdGVFbmFibGVkOiB0cnVlLFxuICBiZXN0Q29tYm86IDAsXG4gIHRvdGFsQ2xlYXJlZDogMCxcbiAgY2hlY2tJbkRheTogMCxcbiAgbGFzdENoZWNrSW5EYXRlOiAnJyxcbn07XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRUaGVtZUZvckxldmVsKGxldmVsOiBudW1iZXIsIHNlbGVjdGVkOiBUaGVtZUlkIHwgJ2F1dG8nKTogVGhlbWVJZCB7XG4gIGlmIChzZWxlY3RlZCAhPT0gJ2F1dG8nKSByZXR1cm4gc2VsZWN0ZWQ7XG4gIGlmIChsZXZlbCA8PSAyMCkgcmV0dXJuICdkZXNzZXJ0JztcbiAgaWYgKGxldmVsIDw9IDQwKSByZXR1cm4gJ21vc3MnO1xuICBpZiAobGV2ZWwgPD0gNjApIHJldHVybiAnY3liZXInO1xuICByZXR1cm4gJ3N0YXInO1xufVxuIiwgImltcG9ydCB7IERFRkFVTFRfU0FWRSwgU0tJTlMsIFRIRU1FUyB9IGZyb20gJy4vY29uc3RhbnRzJztcbmltcG9ydCB7IFNhdmVEYXRhLCBTa2luSWQsIFRoZW1lSWQgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgU0FWRV9LRVkgPSAnc25ha2VfZXNjYXBlX3NhdmVfdjEnO1xuY29uc3QgbWVtb3J5RmFsbGJhY2sgPSBuZXcgTWFwPHN0cmluZywgc3RyaW5nPigpO1xuXG5mdW5jdGlvbiByZWFkTG9jYWxGYWxsYmFjaygpOiBzdHJpbmcgfCBudWxsIHtcbiAgdHJ5IHtcbiAgICBpZiAodHlwZW9mIHdpbmRvdyAhPT0gJ3VuZGVmaW5lZCcgJiYgd2luZG93LmxvY2FsU3RvcmFnZSkge1xuICAgICAgcmV0dXJuIHdpbmRvdy5sb2NhbFN0b3JhZ2UuZ2V0SXRlbShTQVZFX0tFWSk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBTYW5kYm94ZWQgaWZyYW1lIGRlbmllcyBsb2NhbFN0b3JhZ2VcbiAgfVxuICByZXR1cm4gbWVtb3J5RmFsbGJhY2suZ2V0KFNBVkVfS0VZKSA/PyBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsRmFsbGJhY2soanNvbjogc3RyaW5nKTogdm9pZCB7XG4gIG1lbW9yeUZhbGxiYWNrLnNldChTQVZFX0tFWSwganNvbik7XG4gIHRyeSB7XG4gICAgaWYgKHR5cGVvZiB3aW5kb3cgIT09ICd1bmRlZmluZWQnICYmIHdpbmRvdy5sb2NhbFN0b3JhZ2UpIHtcbiAgICAgIHdpbmRvdy5sb2NhbFN0b3JhZ2Uuc2V0SXRlbShTQVZFX0tFWSwganNvbik7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBTYW5kYm94ZWQgaWZyYW1lIGRlbmllcyBsb2NhbFN0b3JhZ2VcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gc2FuaXRpemVTYXZlKHJhdzogdW5rbm93bik6IFNhdmVEYXRhIHtcbiAgaWYgKCFyYXcgfHwgdHlwZW9mIHJhdyAhPT0gJ29iamVjdCcpIHtcbiAgICByZXR1cm4gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG4gIH1cbiAgY29uc3QgciA9IHJhdyBhcyBQYXJ0aWFsPFNhdmVEYXRhPjtcbiAgY29uc3QgdmFsaWRUaGVtZSA9XG4gICAgci5zZWxlY3RlZFRoZW1lID09PSAnYXV0bycgfHwgKHIuc2VsZWN0ZWRUaGVtZSAmJiByLnNlbGVjdGVkVGhlbWUgaW4gVEhFTUVTKVxuICAgICAgPyAoci5zZWxlY3RlZFRoZW1lIGFzIFRoZW1lSWQgfCAnYXV0bycpXG4gICAgICA6IERFRkFVTFRfU0FWRS5zZWxlY3RlZFRoZW1lO1xuICBjb25zdCB2YWxpZFNraW4gPVxuICAgIHIuc2VsZWN0ZWRTa2luICYmIHIuc2VsZWN0ZWRTa2luIGluIFNLSU5TID8gKHIuc2VsZWN0ZWRTa2luIGFzIFNraW5JZCkgOiBERUZBVUxUX1NBVkUuc2VsZWN0ZWRTa2luO1xuXG4gIGNvbnN0IHByb3BzID0gci5wcm9wcyAmJiB0eXBlb2Ygci5wcm9wcyA9PT0gJ29iamVjdCcgPyByLnByb3BzIDogREVGQVVMVF9TQVZFLnByb3BzO1xuXG4gIHJldHVybiB7XG4gICAgLi4uc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSksXG4gICAgLi4ucixcbiAgICBjdXJyZW50TGV2ZWw6IE51bWJlci5pc0Zpbml0ZShyLmN1cnJlbnRMZXZlbCkgJiYgKHIuY3VycmVudExldmVsIGFzIG51bWJlcikgPj0gMSA/IE1hdGguZmxvb3Ioci5jdXJyZW50TGV2ZWwgYXMgbnVtYmVyKSA6IDEsXG4gICAgaGlnaGVzdExldmVsOiBOdW1iZXIuaXNGaW5pdGUoci5oaWdoZXN0TGV2ZWwpICYmIChyLmhpZ2hlc3RMZXZlbCBhcyBudW1iZXIpID49IDEgPyBNYXRoLmZsb29yKHIuaGlnaGVzdExldmVsIGFzIG51bWJlcikgOiAxLFxuICAgIGNvaW5zOiBOdW1iZXIuaXNGaW5pdGUoci5jb2lucykgJiYgKHIuY29pbnMgYXMgbnVtYmVyKSA+PSAwID8gTWF0aC5mbG9vcihyLmNvaW5zIGFzIG51bWJlcikgOiBERUZBVUxUX1NBVkUuY29pbnMsXG4gICAgc2VsZWN0ZWRUaGVtZTogdmFsaWRUaGVtZSxcbiAgICBzZWxlY3RlZFNraW46IHZhbGlkU2tpbixcbiAgICBwcm9wczoge1xuICAgICAgaGludDogTnVtYmVyLmlzRmluaXRlKHByb3BzLmhpbnQpID8gTWF0aC5tYXgoMCwgTWF0aC5mbG9vcihwcm9wcy5oaW50KSkgOiBERUZBVUxUX1NBVkUucHJvcHMuaGludCxcbiAgICAgIHZhY3V1bTogTnVtYmVyLmlzRmluaXRlKHByb3BzLnZhY3V1bSkgPyBNYXRoLm1heCgwLCBNYXRoLmZsb29yKHByb3BzLnZhY3V1bSkpIDogREVGQVVMVF9TQVZFLnByb3BzLnZhY3V1bSxcbiAgICAgIGhlYWw6IE51bWJlci5pc0Zpbml0ZShwcm9wcy5oZWFsKSA/IE1hdGgubWF4KDAsIE1hdGguZmxvb3IocHJvcHMuaGVhbCkpIDogREVGQVVMVF9TQVZFLnByb3BzLmhlYWwsXG4gICAgICBzY2FuOiBOdW1iZXIuaXNGaW5pdGUocHJvcHMuc2NhbikgPyBNYXRoLm1heCgwLCBNYXRoLmZsb29yKHByb3BzLnNjYW4pKSA6IERFRkFVTFRfU0FWRS5wcm9wcy5zY2FuLFxuICAgIH0sXG4gICAgYmdtRW5hYmxlZDogdHlwZW9mIHIuYmdtRW5hYmxlZCA9PT0gJ2Jvb2xlYW4nID8gci5iZ21FbmFibGVkIDogREVGQVVMVF9TQVZFLmJnbUVuYWJsZWQsXG4gICAgc2Z4RW5hYmxlZDogdHlwZW9mIHIuc2Z4RW5hYmxlZCA9PT0gJ2Jvb2xlYW4nID8gci5zZnhFbmFibGVkIDogREVGQVVMVF9TQVZFLnNmeEVuYWJsZWQsXG4gICAgdmlicmF0ZUVuYWJsZWQ6IHR5cGVvZiByLnZpYnJhdGVFbmFibGVkID09PSAnYm9vbGVhbicgPyByLnZpYnJhdGVFbmFibGVkIDogREVGQVVMVF9TQVZFLnZpYnJhdGVFbmFibGVkLFxuICAgIGJlc3RDb21ibzogTnVtYmVyLmlzRmluaXRlKHIuYmVzdENvbWJvKSA/IE1hdGgubWF4KDAsIE1hdGguZmxvb3Ioci5iZXN0Q29tYm8gYXMgbnVtYmVyKSkgOiAwLFxuICAgIHRvdGFsQ2xlYXJlZDogTnVtYmVyLmlzRmluaXRlKHIudG90YWxDbGVhcmVkKSA/IE1hdGgubWF4KDAsIE1hdGguZmxvb3Ioci50b3RhbENsZWFyZWQgYXMgbnVtYmVyKSkgOiAwLFxuICAgIGNoZWNrSW5EYXk6IE51bWJlci5pc0Zpbml0ZShyLmNoZWNrSW5EYXkpID8gTWF0aC5tYXgoMCwgTWF0aC5mbG9vcihyLmNoZWNrSW5EYXkgYXMgbnVtYmVyKSkgOiAwLFxuICAgIGxhc3RDaGVja0luRGF0ZTogdHlwZW9mIHIubGFzdENoZWNrSW5EYXRlID09PSAnc3RyaW5nJyA/IHIubGFzdENoZWNrSW5EYXRlIDogJycsXG4gIH07XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU2F2ZURhdGEoKTogUHJvbWlzZTxTYXZlRGF0YT4ge1xuICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHRpbWVvdXQgPSBuZXcgUHJvbWlzZTxudWxsPigocmVzb2x2ZSkgPT4gc2V0VGltZW91dCgoKSA9PiByZXNvbHZlKG51bGwpLCA2MDApKTtcbiAgICAgIGNvbnN0IHJhdyA9IGF3YWl0IFByb21pc2UucmFjZShbc3RvcmFnZS5nZXQoU0FWRV9LRVksIG51bGwpLCB0aW1lb3V0XSk7XG4gICAgICBpZiAocmF3KSByZXR1cm4gc2FuaXRpemVTYXZlKHJhdyk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsYmFjayBiZWxvd1xuICAgIH1cbiAgfVxuICBjb25zdCBsb2NhbFJhdyA9IHJlYWRMb2NhbEZhbGxiYWNrKCk7XG4gIGlmIChsb2NhbFJhdykge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gc2FuaXRpemVTYXZlKEpTT04ucGFyc2UobG9jYWxSYXcpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBtYWxmb3JtZWQgSlNPTlxuICAgIH1cbiAgfVxuICByZXR1cm4gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBwZXJzaXN0U2F2ZURhdGEoc2F2ZTogU2F2ZURhdGEpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc25hcHNob3QgPSBzYW5pdGl6ZVNhdmUoc2F2ZSk7XG4gIGNvbnN0IHN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2UpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgc3RvcmFnZS5zZXQoU0FWRV9LRVksIHNuYXBzaG90KTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSB0cmFuc2llbnQgZXJyb3JzXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxGYWxsYmFjayhKU09OLnN0cmluZ2lmeShzbmFwc2hvdCkpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShnZXRTYXZlOiAoKSA9PiBTYXZlRGF0YSk6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZSgoKSA9PiAoeyBbU0FWRV9LRVldOiBzYW5pdGl6ZVNhdmUoZ2V0U2F2ZSgpKSB9KSwge1xuICAgICAgaW50ZXJ2YWxNczogMTAwMDAsXG4gICAgfSk7XG4gIH1cbiAgcmV0dXJuICgpID0+IHt9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gdHJpZ2dlckhhcHRpYyhlbmFibGVkOiBib29sZWFuLCBkdXJhdGlvbk1zID0gMjQpOiB2b2lkIHtcbiAgaWYgKCFlbmFibGVkKSByZXR1cm47XG4gIHRyeSB7XG4gICAgaWYgKHR5cGVvZiBuYXZpZ2F0b3IgIT09ICd1bmRlZmluZWQnICYmIHR5cGVvZiBuYXZpZ2F0b3IudmlicmF0ZSA9PT0gJ2Z1bmN0aW9uJykge1xuICAgICAgbmF2aWdhdG9yLnZpYnJhdGUoZHVyYXRpb25Ncyk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgdW5zdXBwb3J0ZWQgZW52aXJvbm1lbnRzXG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBTb3VuZE1hbmFnZXIgfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQge1xuICBDT01CT19XSU5ET1dfTVMsXG4gIE1BWF9IRUFSVFMsXG4gIE9VVExJTkVfQ09MT1IsXG4gIFBST1BfQ09TVFMsXG4gIFNDQU5fRFVSQVRJT05fTVMsXG4gIFNLSU5TLFxuICBUSEVNRVMsXG4gIGdldFRoZW1lRm9yTGV2ZWwsXG59IGZyb20gJy4uL2NvbnN0YW50cyc7XG5pbXBvcnQge1xuICBkaXJEZWx0YSxcbiAgZmluZENsZWFyYWJsZVNuYWtlcyxcbiAgZ2VuZXJhdGVMZXZlbCxcbiAgZ2V0Rmlyc3RCbG9ja2VyLFxuICBpc1NuYWtlVW5sb2NrYWJsZSxcbn0gZnJvbSAnLi4vbGV2ZWxHZW5lcmF0b3InO1xuaW1wb3J0IHsgcGVyc2lzdFNhdmVEYXRhLCByZWdpc3RlckF1dG9TYXZlLCB0cmlnZ2VySGFwdGljIH0gZnJvbSAnLi4vcGxhdGZvcm0nO1xuaW1wb3J0IHsgU25ha2VWaXN1YWwgfSBmcm9tICcuLi9zbmFrZVJlbmRlcmVyJztcbmltcG9ydCB7XG4gIEdhbWVIYW5kbGUsXG4gIEdhbWVTY3JlZW4sXG4gIExldmVsQ29uZmlnLFxuICBQb3dlclVwVHlwZSxcbiAgU2F2ZURhdGEsXG4gIFNraW5JZCxcbiAgU25ha2VFbnRpdHksXG4gIFRoZW1lSWQsXG59IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7IE92ZXJsYXlVSSB9IGZyb20gJy4uL3VpL092ZXJsYXlVSSc7XG5cbmludGVyZmFjZSBGbG9hdGluZ1BhcnRpY2xlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG4gIGtpbmQ6ICdzcGFya2xlJyB8ICdjb25mZXR0aScgfCAnbGluZSc7XG4gIGFuZ2xlOiBudW1iZXI7XG4gIHZBbmdsZTogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgR2FtZVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBzYXZlRGF0YSE6IFNhdmVEYXRhO1xuICBwcml2YXRlIHNvdW5kTWdyITogU291bmRNYW5hZ2VyO1xuICBwcml2YXRlIHVpITogT3ZlcmxheVVJO1xuICBwcml2YXRlIHVuc3ViQXV0b1NhdmU6ICgoKSA9PiB2b2lkKSB8IG51bGwgPSBudWxsO1xuXG4gIHByaXZhdGUgc2NyZWVuOiBHYW1lU2NyZWVuID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBjdXJyZW50TGV2ZWwhOiBMZXZlbENvbmZpZztcbiAgcHJpdmF0ZSB2aXN1YWxzOiBNYXA8bnVtYmVyLCBTbmFrZVZpc3VhbD4gPSBuZXcgTWFwKCk7XG4gIHByaXZhdGUgYnVzeVNuYWtlSWRzOiBTZXQ8bnVtYmVyPiA9IG5ldyBTZXQoKTtcblxuICBwcml2YXRlIGhlYXJ0cyA9IE1BWF9IRUFSVFM7XG4gIHByaXZhdGUgY29tYm8gPSAwO1xuICBwcml2YXRlIG1heENvbWJvSW5MZXZlbCA9IDA7XG4gIHByaXZhdGUgbGFzdENsZWFyQXRNcyA9IC05OTk5OTtcbiAgcHJpdmF0ZSBzaW1UaW1lU2VjID0gMDtcbiAgcHJpdmF0ZSBzY2FuUmVtYWluaW5nTXMgPSAwO1xuICBwcml2YXRlIGFjdGl2ZVRvb2w6IFBvd2VyVXBUeXBlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgbGFzdE1pc3Rha2VQb2ludDogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgbWlzdGFrZUZsYXNoVGltZXIgPSAwO1xuICBwcml2YXRlIGVkZ2VHbG93QWxwaGEgPSAwO1xuICBwcml2YXRlIGVkZ2VHbG93Q29sb3IgPSAweGZmZDE1YztcblxuICAvLyBCb2FyZCBnZW9tZXRyeSAmIGNhbWVyYSBwYW4vem9vbVxuICBwcml2YXRlIGNlbGxTaXplID0gNDg7XG4gIHByaXZhdGUgYm9hcmRPcmlnaW5YID0gMDtcbiAgcHJpdmF0ZSBib2FyZE9yaWdpblkgPSAwO1xuICBwcml2YXRlIHVzZXJab29tID0gMTtcbiAgcHJpdmF0ZSBwYW5YID0gMDtcbiAgcHJpdmF0ZSBwYW5ZID0gMDtcbiAgcHJpdmF0ZSBpc1BvaW50ZXJEb3duID0gZmFsc2U7XG4gIHByaXZhdGUgcG9pbnRlckRvd25YID0gMDtcbiAgcHJpdmF0ZSBwb2ludGVyRG93blkgPSAwO1xuICBwcml2YXRlIHBhblN0YXJ0WCA9IDA7XG4gIHByaXZhdGUgcGFuU3RhcnRZID0gMDtcbiAgcHJpdmF0ZSBwb2ludGVyRHJhZ2dlZCA9IGZhbHNlO1xuXG4gIC8vIFNjZW5lIGRpc3BsYXkgbGF5ZXJzXG4gIHByaXZhdGUgYmdJbWFnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBib2FyZEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBmeEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBlZGdlR2xvd0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBzbmFrZUxheWVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBwYXJ0aWNsZXM6IEZsb2F0aW5nUGFydGljbGVbXSA9IFtdO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKCdHYW1lU2NlbmUnKTtcbiAgfVxuXG4gIHB1YmxpYyBpbml0KGRhdGE6IHsgc2F2ZURhdGE/OiBTYXZlRGF0YTsgc291bmRNZ3I/OiBTb3VuZE1hbmFnZXIgfSk6IHZvaWQge1xuICAgIHRoaXMuc2F2ZURhdGEgPSBkYXRhLnNhdmVEYXRhID8/IHRoaXMuc2F2ZURhdGE7XG4gICAgdGhpcy5zb3VuZE1nciA9IGRhdGEuc291bmRNZ3IgPz8gdGhpcy5zb3VuZE1nciA/PyBuZXcgU291bmRNYW5hZ2VyKCk7XG4gICAgdGhpcy52aXN1YWxzLmNsZWFyKCk7XG4gICAgdGhpcy5idXN5U25ha2VJZHMuY2xlYXIoKTtcbiAgICB0aGlzLnBhcnRpY2xlcyA9IFtdO1xuICAgIHRoaXMuYWN0aXZlVG9vbCA9IG51bGw7XG4gICAgdGhpcy5zY2FuUmVtYWluaW5nTXMgPSAwO1xuICAgIHRoaXMuY29tYm8gPSAwO1xuICAgIHRoaXMubWF4Q29tYm9JbkxldmVsID0gMDtcbiAgICB0aGlzLmhlYXJ0cyA9IE1BWF9IRUFSVFM7XG4gICAgdGhpcy5lZGdlR2xvd0FscGhhID0gMDtcbiAgICB0aGlzLm1pc3Rha2VGbGFzaFRpbWVyID0gMDtcbiAgICB0aGlzLmlzUG9pbnRlckRvd24gPSBmYWxzZTtcbiAgICB0aGlzLnBvaW50ZXJEb3duWCA9IDA7XG4gICAgdGhpcy5wb2ludGVyRG93blkgPSAwO1xuICAgIHRoaXMucGFuU3RhcnRYID0gMDtcbiAgICB0aGlzLnBhblN0YXJ0WSA9IDA7XG4gICAgdGhpcy5wb2ludGVyRHJhZ2dlZCA9IGZhbHNlO1xuICAgIHRoaXMudXNlclpvb20gPSAxO1xuICAgIHRoaXMucGFuWCA9IDA7XG4gICAgdGhpcy5wYW5ZID0gMDtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIE9iamVjdC52YWx1ZXMoVEhFTUVTKS5mb3JFYWNoKCh0KSA9PiB7XG4gICAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKHQuYmdLZXkpKSB7XG4gICAgICAgIHRoaXMubG9hZC5pbWFnZSh0LmJnS2V5LCB0LmJnUGF0aCk7XG4gICAgICB9XG4gICAgfSk7XG4gICAgY29uc3QgcHJvcHMgPSBbJ3Byb3BfY2xvY2snLCAncHJvcF9naWZ0JywgJ3Byb3Bfa2V5JywgJ3Byb3BfbG9jayddO1xuICAgIHByb3BzLmZvckVhY2goKHApID0+IHtcbiAgICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMocCkpIHtcbiAgICAgICAgdGhpcy5sb2FkLmltYWdlKHAsIGBhc3NldHMvc3ByaXRlcy8ke3B9LnBuZ2ApO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLnNvdW5kTWdyLnNldFNldHRpbmdzKHRoaXMuc2F2ZURhdGEuYmdtRW5hYmxlZCwgdGhpcy5zYXZlRGF0YS5zZnhFbmFibGVkKTtcblxuICAgIHRoaXMuYmdJbWFnZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdiZ19kZXNzZXJ0Jykuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5ib2FyZEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5zbmFrZUxheWVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIHRoaXMuZnhHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuZWRnZUdsb3dHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEwMCk7XG5cbiAgICB0aGlzLnVpID0gbmV3IE92ZXJsYXlVSSh7XG4gICAgICBvblN0YXJ0R2FtZTogKCkgPT4gdGhpcy5zdGFydFBsYXkoKSxcbiAgICAgIG9uR29Ib21lOiAoKSA9PiB0aGlzLmdvVG9UaXRsZSgpLFxuICAgICAgb25SZXN0YXJ0TGV2ZWw6ICgpID0+IHRoaXMubG9hZExldmVsKHRoaXMuY3VycmVudExldmVsLmxldmVsTnVtYmVyLCAncGxheWluZycpLFxuICAgICAgb25OZXh0TGV2ZWw6ICgpID0+IHRoaXMubG9hZExldmVsKHRoaXMuY3VycmVudExldmVsLmxldmVsTnVtYmVyICsgMSwgJ3BsYXlpbmcnKSxcbiAgICAgIG9uUmV2aXZlOiAoKSA9PiB0aGlzLmhhbmRsZVJldml2ZSgpLFxuICAgICAgb25TZWxlY3RMZXZlbDogKGx2KSA9PiB0aGlzLmxvYWRMZXZlbChsdiwgJ3BsYXlpbmcnKSxcbiAgICAgIG9uU2VsZWN0VGhlbWU6ICh0aGVtZSkgPT4gdGhpcy5zZXRUaGVtZSh0aGVtZSksXG4gICAgICBvblNlbGVjdFNraW46IChza2luKSA9PiB0aGlzLnNldFNraW4oc2tpbiksXG4gICAgICBvblVzZVBvd2VyVXA6IChwcm9wKSA9PiB0aGlzLnVzZVBvd2VyVXAocHJvcCksXG4gICAgICBvbkJ1eU9yV2F0Y2hBZEZvclByb3A6IChwcm9wLCBtZXRob2QpID0+IHRoaXMuYWNxdWlyZVByb3AocHJvcCwgbWV0aG9kKSxcbiAgICAgIG9uQ2FuY2VsTW9kZTogKCkgPT4ge1xuICAgICAgICB0aGlzLmFjdGl2ZVRvb2wgPSBudWxsO1xuICAgICAgICB0aGlzLnN5bmNVSSgpO1xuICAgICAgfSxcbiAgICAgIG9uVG9nZ2xlU2V0dGluZzogKGtleSkgPT4ge1xuICAgICAgICB0aGlzLnNhdmVEYXRhW2tleV0gPSAhdGhpcy5zYXZlRGF0YVtrZXldO1xuICAgICAgICB0aGlzLnNvdW5kTWdyLnNldFNldHRpbmdzKHRoaXMuc2F2ZURhdGEuYmdtRW5hYmxlZCwgdGhpcy5zYXZlRGF0YS5zZnhFbmFibGVkKTtcbiAgICAgICAgdGhpcy5zYXZlUHJvZ3Jlc3MoKTtcbiAgICAgIH0sXG4gICAgICBvbkNsYWltQ2hlY2tJbjogKCkgPT4gdGhpcy5jbGFpbUNoZWNrSW4oKSxcbiAgICAgIG9uWm9vbUluOiAoKSA9PiB7XG4gICAgICAgIHRoaXMudXNlclpvb20gPSBNYXRoLm1pbigyLjIsICsodGhpcy51c2VyWm9vbSArIDAuMikudG9GaXhlZCgyKSk7XG4gICAgICAgIHRoaXMucmVjb21wdXRlQm9hcmRMYXlvdXQoKTtcbiAgICAgIH0sXG4gICAgICBvblpvb21PdXQ6ICgpID0+IHtcbiAgICAgICAgdGhpcy51c2VyWm9vbSA9IE1hdGgubWF4KDAuNzUsICsodGhpcy51c2VyWm9vbSAtIDAuMikudG9GaXhlZCgyKSk7XG4gICAgICAgIHRoaXMucmVjb21wdXRlQm9hcmRMYXlvdXQoKTtcbiAgICAgIH0sXG4gICAgICBvblpvb21SZXNldDogKCkgPT4ge1xuICAgICAgICB0aGlzLnVzZXJab29tID0gMTtcbiAgICAgICAgdGhpcy5wYW5YID0gMDtcbiAgICAgICAgdGhpcy5wYW5ZID0gMDtcbiAgICAgICAgdGhpcy5yZWNvbXB1dGVCb2FyZExheW91dCgpO1xuICAgICAgfSxcbiAgICAgIG9uUGxheUNsaWNrOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuc291bmRNZ3IudW5sb2NrKCk7XG4gICAgICAgIHRoaXMuc291bmRNZ3IucGxheUNsaWNrKCk7XG4gICAgICB9LFxuICAgIH0pO1xuXG4gICAgdGhpcy5iaW5kSW5wdXQoKTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLnJlY29tcHV0ZUJvYXJkTGF5b3V0LCB0aGlzKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlY29tcHV0ZUJvYXJkTGF5b3V0LCB0aGlzKTtcbiAgICAgIGlmICh0aGlzLnVuc3ViQXV0b1NhdmUpIHtcbiAgICAgICAgdGhpcy51bnN1YkF1dG9TYXZlKCk7XG4gICAgICAgIHRoaXMudW5zdWJBdXRvU2F2ZSA9IG51bGw7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLnVuc3ViQXV0b1NhdmUgPSByZWdpc3RlckF1dG9TYXZlKCgpID0+IHRoaXMuc2F2ZURhdGEpO1xuXG4gICAgLy8gTG9hZCBpbml0aWFsIGxldmVsIG9udG8gdGhlIGxpdmUgYmFja2dyb3VuZCBib2FyZFxuICAgIHRoaXMubG9hZExldmVsKHRoaXMuc2F2ZURhdGEuY3VycmVudExldmVsLCAndGl0bGUnKTtcbiAgICB0aGlzLnJlZ2lzdGVyR2FtZUhhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kSW5wdXQoKTogdm9pZCB7XG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIHRoaXMuc291bmRNZ3IudW5sb2NrKCk7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgdGhpcy5pc1BvaW50ZXJEb3duID0gdHJ1ZTtcbiAgICAgIHRoaXMucG9pbnRlckRvd25YID0gcG9pbnRlci54O1xuICAgICAgdGhpcy5wb2ludGVyRG93blkgPSBwb2ludGVyLnk7XG4gICAgICB0aGlzLnBhblN0YXJ0WCA9IHRoaXMucGFuWDtcbiAgICAgIHRoaXMucGFuU3RhcnRZID0gdGhpcy5wYW5ZO1xuICAgICAgdGhpcy5wb2ludGVyRHJhZ2dlZCA9IGZhbHNlO1xuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcm1vdmUnLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICghdGhpcy5pc1BvaW50ZXJEb3duIHx8IHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIGNvbnN0IGR4ID0gcG9pbnRlci54IC0gdGhpcy5wb2ludGVyRG93blg7XG4gICAgICBjb25zdCBkeSA9IHBvaW50ZXIueSAtIHRoaXMucG9pbnRlckRvd25ZO1xuICAgICAgaWYgKE1hdGguaHlwb3QoZHgsIGR5KSA+IDEwKSB7XG4gICAgICAgIHRoaXMucG9pbnRlckRyYWdnZWQgPSB0cnVlO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMucG9pbnRlckRyYWdnZWQgJiYgKHRoaXMudXNlclpvb20gPiAxLjAyIHx8IHRoaXMuY3VycmVudExldmVsLndpZHRoID49IDEwKSkge1xuICAgICAgICBjb25zdCBsaW1pdFggPSBNYXRoLm1heCg4MCwgdGhpcy5jdXJyZW50TGV2ZWwud2lkdGggKiB0aGlzLmNlbGxTaXplICogMC4zNSk7XG4gICAgICAgIGNvbnN0IGxpbWl0WSA9IE1hdGgubWF4KDgwLCB0aGlzLmN1cnJlbnRMZXZlbC5oZWlnaHQgKiB0aGlzLmNlbGxTaXplICogMC4zNSk7XG4gICAgICAgIHRoaXMucGFuWCA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMucGFuU3RhcnRYICsgZHgsIC1saW1pdFgsIGxpbWl0WCk7XG4gICAgICAgIHRoaXMucGFuWSA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMucGFuU3RhcnRZICsgZHksIC1saW1pdFksIGxpbWl0WSk7XG4gICAgICAgIHRoaXMucmVjb21wdXRlQm9hcmRMYXlvdXQoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKCF0aGlzLmlzUG9pbnRlckRvd24pIHJldHVybjtcbiAgICAgIHRoaXMuaXNQb2ludGVyRG93biA9IGZhbHNlO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wb2ludGVyRHJhZ2dlZCkgcmV0dXJuO1xuICAgICAgdGhpcy5oYW5kbGVCb2FyZFRhcChwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKFxuICAgICAgJ3doZWVsJyxcbiAgICAgIChfcG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIsIF9nbzogdW5rbm93biwgX2R4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgICAgY29uc3Qgc3RlcCA9IGR5ID4gMCA/IC0wLjEyIDogMC4xMjtcbiAgICAgICAgdGhpcy51c2VyWm9vbSA9IFBoYXNlci5NYXRoLkNsYW1wKCsodGhpcy51c2VyWm9vbSArIHN0ZXApLnRvRml4ZWQoMiksIDAuNzUsIDIuMik7XG4gICAgICAgIHRoaXMucmVjb21wdXRlQm9hcmRMYXlvdXQoKTtcbiAgICAgIH1cbiAgICApO1xuXG4gICAgaWYgKHRoaXMuaW5wdXQua2V5Ym9hcmQpIHtcbiAgICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQub24oJ2tleWRvd24tU1BBQ0UnLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgICAgIHRoaXMuc3RhcnRQbGF5KCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgICAgdGhpcy5pbnB1dC5rZXlib2FyZC5vbigna2V5ZG93bi1FTlRFUicsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICAgICAgdGhpcy5zdGFydFBsYXkoKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzdGFydFBsYXkoKTogdm9pZCB7XG4gICAgdGhpcy5zb3VuZE1nci51bmxvY2soKTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnVpLmNsb3NlTW9kYWwoKTtcbiAgICB0aGlzLnN5bmNVSSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBnb1RvVGl0bGUoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAndGl0bGUnO1xuICAgIHRoaXMuYWN0aXZlVG9vbCA9IG51bGw7XG4gICAgdGhpcy51aS5jbG9zZU1vZGFsKCk7XG4gICAgdGhpcy5zeW5jVUkoKTtcbiAgfVxuXG4gIHB1YmxpYyBsb2FkTGV2ZWwobGV2ZWxOdW06IG51bWJlciwgdGFyZ2V0U2NyZWVuOiBHYW1lU2NyZWVuKTogdm9pZCB7XG4gICAgY29uc3Qgc2FmZUxldmVsID0gTWF0aC5tYXgoMSwgTWF0aC5mbG9vcihsZXZlbE51bSkpO1xuICAgIHRoaXMuc2NyZWVuID0gdGFyZ2V0U2NyZWVuO1xuICAgIHRoaXMuc2F2ZURhdGEuY3VycmVudExldmVsID0gc2FmZUxldmVsO1xuICAgIHRoaXMuc2F2ZURhdGEuaGlnaGVzdExldmVsID0gTWF0aC5tYXgodGhpcy5zYXZlRGF0YS5oaWdoZXN0TGV2ZWwsIHNhZmVMZXZlbCk7XG4gICAgdGhpcy5zYXZlUHJvZ3Jlc3MoKTtcblxuICAgIHRoaXMuY3VycmVudExldmVsID0gZ2VuZXJhdGVMZXZlbChzYWZlTGV2ZWwsIHRoaXMuc2F2ZURhdGEuc2VsZWN0ZWRUaGVtZSk7XG4gICAgdGhpcy5oZWFydHMgPSBNQVhfSEVBUlRTO1xuICAgIHRoaXMuY29tYm8gPSAwO1xuICAgIHRoaXMubWF4Q29tYm9JbkxldmVsID0gMDtcbiAgICB0aGlzLmxhc3RDbGVhckF0TXMgPSAtOTk5OTk7XG4gICAgdGhpcy5zY2FuUmVtYWluaW5nTXMgPSAwO1xuICAgIHRoaXMuYWN0aXZlVG9vbCA9IG51bGw7XG4gICAgdGhpcy5sYXN0TWlzdGFrZVBvaW50ID0gbnVsbDtcbiAgICB0aGlzLm1pc3Rha2VGbGFzaFRpbWVyID0gMDtcbiAgICB0aGlzLmJ1c3lTbmFrZUlkcy5jbGVhcigpO1xuICAgIHRoaXMudXNlclpvb20gPSAxO1xuICAgIHRoaXMucGFuWCA9IDA7XG4gICAgdGhpcy5wYW5ZID0gMDtcblxuICAgIC8vIERlc3Ryb3kgb2xkIHNuYWtlIHZpc3VhbHMgY2xlYW5seVxuICAgIGZvciAoY29uc3QgdiBvZiB0aGlzLnZpc3VhbHMudmFsdWVzKCkpIHtcbiAgICAgIHYuZGVzdHJveSgpO1xuICAgIH1cbiAgICB0aGlzLnZpc3VhbHMuY2xlYXIoKTtcblxuICAgIHRoaXMuY3VycmVudExldmVsLnNuYWtlcy5mb3JFYWNoKChzbmFrZSwgaWR4KSA9PiB7XG4gICAgICBjb25zdCB2aXMgPSBuZXcgU25ha2VWaXN1YWwodGhpcywgc25ha2UsIGlkeCk7XG4gICAgICB0aGlzLnNuYWtlTGF5ZXIuYWRkKHZpcy5jb250YWluZXIpO1xuICAgICAgdGhpcy52aXN1YWxzLnNldChzbmFrZS5pZCwgdmlzKTtcbiAgICB9KTtcblxuICAgIC8vIExldmVsIDEgZ2VudGxlIGhpbnQgaGlnaGxpZ2h0IG9uIGZpcnN0IGNsZWFyYWJsZSBzbmFrZVxuICAgIGlmIChzYWZlTGV2ZWwgPT09IDEpIHtcbiAgICAgIGNvbnN0IGNsZWFyYWJsZXMgPSBmaW5kQ2xlYXJhYmxlU25ha2VzKFxuICAgICAgICB0aGlzLmN1cnJlbnRMZXZlbC5zbmFrZXMsXG4gICAgICAgIHRoaXMuY3VycmVudExldmVsLndpZHRoLFxuICAgICAgICB0aGlzLmN1cnJlbnRMZXZlbC5oZWlnaHRcbiAgICAgICk7XG4gICAgICBpZiAoY2xlYXJhYmxlcy5sZW5ndGggPiAwKSB7XG4gICAgICAgIGNvbnN0IGZpcnN0VmlzID0gdGhpcy52aXN1YWxzLmdldChjbGVhcmFibGVzWzBdLmlkKTtcbiAgICAgICAgaWYgKGZpcnN0VmlzKSBmaXJzdFZpcy5zdGF0ZS5oaW50ZWQgPSB0cnVlO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuYXBwbHlUaGVtZUJhY2tkcm9wKCk7XG4gICAgdGhpcy5yZWNvbXB1dGVCb2FyZExheW91dCgpO1xuICAgIHRoaXMuc3luY1VJKCk7XG4gIH1cblxuICBwcml2YXRlIGFwcGx5VGhlbWVCYWNrZHJvcCgpOiB2b2lkIHtcbiAgICBjb25zdCB0aGVtZSA9IFRIRU1FU1t0aGlzLmN1cnJlbnRMZXZlbC50aGVtZV07XG4gICAgaWYgKHRoaXMuYmdJbWFnZSAmJiB0aGlzLnRleHR1cmVzLmV4aXN0cyh0aGVtZS5iZ0tleSkpIHtcbiAgICAgIHRoaXMuYmdJbWFnZS5zZXRUZXh0dXJlKHRoZW1lLmJnS2V5KTtcbiAgICB9XG4gICAgdGhpcy5yZWNvbXB1dGVCb2FyZExheW91dCgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWNvbXB1dGVCb2FyZExheW91dCgpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgaWYgKCF0aGlzLmN1cnJlbnRMZXZlbCB8fCB3IDw9IDAgfHwgaCA8PSAwKSByZXR1cm47XG5cbiAgICAvLyBDb3Zlci1zY2FsZSBiYWNrZ3JvdW5kIGltYWdlXG4gICAgaWYgKHRoaXMuYmdJbWFnZSkge1xuICAgICAgdGhpcy5iZ0ltYWdlLnNldFBvc2l0aW9uKHcgLyAyLCBoIC8gMik7XG4gICAgICBjb25zdCB0ZXggPSB0aGlzLmJnSW1hZ2UudGV4dHVyZS5nZXRTb3VyY2VJbWFnZSgpO1xuICAgICAgaWYgKHRleCAmJiB0ZXgud2lkdGggPiAwICYmIHRleC5oZWlnaHQgPiAwKSB7XG4gICAgICAgIGNvbnN0IHMgPSBNYXRoLm1heCh3IC8gdGV4LndpZHRoLCBoIC8gdGV4LmhlaWdodCk7XG4gICAgICAgIHRoaXMuYmdJbWFnZS5zZXRTY2FsZShzKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBjb25zdCBoYXNUaXAgPSB0aGlzLmN1cnJlbnRMZXZlbC5tZWNoYW5pY0hpbnRzLmxlbmd0aCA+IDA7XG4gICAgY29uc3QgdG9wU2FmZSA9ICh3IDwgNjQwID8gOTYgOiA4NikgKyAoaGFzVGlwID8gMzYgOiAwKTtcbiAgICBjb25zdCBib3R0b21TYWZlID0gdyA8IDY0MCA/IDEwMCA6IDEwODtcbiAgICBjb25zdCBzaWRlU2FmZSA9IHcgPCA2NDAgPyAxOCA6IDY4O1xuICAgIGNvbnN0IGF2YWlsVyA9IE1hdGgubWF4KDE4MCwgdyAtIHNpZGVTYWZlICogMik7XG4gICAgY29uc3QgYXZhaWxIID0gTWF0aC5tYXgoMjAwLCBoIC0gdG9wU2FmZSAtIGJvdHRvbVNhZmUpO1xuXG4gICAgY29uc3QgYmFzZUNlbGwgPSBNYXRoLmZsb29yKFxuICAgICAgTWF0aC5taW4oYXZhaWxXIC8gdGhpcy5jdXJyZW50TGV2ZWwud2lkdGgsIGF2YWlsSCAvIHRoaXMuY3VycmVudExldmVsLmhlaWdodClcbiAgICApO1xuICAgIHRoaXMuY2VsbFNpemUgPSBNYXRoLm1heCgxOCwgYmFzZUNlbGwgKiB0aGlzLnVzZXJab29tKTtcblxuICAgIGNvbnN0IGJvYXJkUHhXID0gdGhpcy5jdXJyZW50TGV2ZWwud2lkdGggKiB0aGlzLmNlbGxTaXplO1xuICAgIGNvbnN0IGJvYXJkUHhIID0gdGhpcy5jdXJyZW50TGV2ZWwuaGVpZ2h0ICogdGhpcy5jZWxsU2l6ZTtcbiAgICB0aGlzLmJvYXJkT3JpZ2luWCA9ICh3IC0gYm9hcmRQeFcpIC8gMiArIHRoaXMucGFuWDtcbiAgICB0aGlzLmJvYXJkT3JpZ2luWSA9IHRvcFNhZmUgKyAoYXZhaWxIIC0gYm9hcmRQeEgpIC8gMiArIHRoaXMucGFuWTtcblxuICAgIHRoaXMuZHJhd0JvYXJkKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdCb2FyZCgpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5ib2FyZEdmeDtcbiAgICBnLmNsZWFyKCk7XG4gICAgaWYgKCF0aGlzLmN1cnJlbnRMZXZlbCkgcmV0dXJuO1xuXG4gICAgY29uc3QgdGhlbWUgPSBUSEVNRVNbdGhpcy5jdXJyZW50TGV2ZWwudGhlbWVdO1xuICAgIGNvbnN0IGJ3ID0gdGhpcy5jdXJyZW50TGV2ZWwud2lkdGggKiB0aGlzLmNlbGxTaXplO1xuICAgIGNvbnN0IGJoID0gdGhpcy5jdXJyZW50TGV2ZWwuaGVpZ2h0ICogdGhpcy5jZWxsU2l6ZTtcbiAgICBjb25zdCBwYWQgPSBNYXRoLm1heCgxMCwgdGhpcy5jZWxsU2l6ZSAqIDAuMjQpO1xuICAgIGNvbnN0IHgwID0gdGhpcy5ib2FyZE9yaWdpblggLSBwYWQ7XG4gICAgY29uc3QgeTAgPSB0aGlzLmJvYXJkT3JpZ2luWSAtIHBhZDtcbiAgICBjb25zdCBmcmFtZVcgPSBidyArIHBhZCAqIDI7XG4gICAgY29uc3QgZnJhbWVIID0gYmggKyBwYWQgKiAyO1xuICAgIGNvbnN0IHJhZGl1cyA9IE1hdGgubWF4KDE2LCB0aGlzLmNlbGxTaXplICogMC40Mik7XG5cbiAgICAvLyBPdXRlciBkcm9wIHNoYWRvd1xuICAgIGcuZmlsbFN0eWxlKDB4MmExODI5LCAwLjI0KTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdCh4MCwgeTAgKyA4LCBmcmFtZVcsIGZyYW1lSCwgcmFkaXVzKTtcblxuICAgIC8vIFRoaWNrIDRweCBhY3J5bGljIGJvYXJkIGZyYW1lXG4gICAgZy5saW5lU3R5bGUoNCwgT1VUTElORV9DT0xPUiwgMSk7XG4gICAgZy5maWxsU3R5bGUodGhlbWUuYm9hcmRGcmFtZUZpbGwsIDAuOTYpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KHgwLCB5MCwgZnJhbWVXLCBmcmFtZUgsIHJhZGl1cyk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdCh4MCwgeTAsIGZyYW1lVywgZnJhbWVILCByYWRpdXMpO1xuXG4gICAgLy8gSW5uZXIgYm9hcmQgd2VsbFxuICAgIGNvbnN0IGlubmVyUGFkID0gcGFkICogMC40MjtcbiAgICBnLmZpbGxTdHlsZSh0aGVtZS5ib2FyZEJhc2VGaWxsLCAxKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChcbiAgICAgIHRoaXMuYm9hcmRPcmlnaW5YIC0gaW5uZXJQYWQsXG4gICAgICB0aGlzLmJvYXJkT3JpZ2luWSAtIGlubmVyUGFkLFxuICAgICAgYncgKyBpbm5lclBhZCAqIDIsXG4gICAgICBiaCArIGlubmVyUGFkICogMixcbiAgICAgIE1hdGgubWF4KDEwLCByYWRpdXMgKiAwLjY1KVxuICAgICk7XG4gICAgZy5saW5lU3R5bGUoMi41LCB0aGVtZS5ib3JkZXJSaW0sIDAuOSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdChcbiAgICAgIHRoaXMuYm9hcmRPcmlnaW5YIC0gaW5uZXJQYWQsXG4gICAgICB0aGlzLmJvYXJkT3JpZ2luWSAtIGlubmVyUGFkLFxuICAgICAgYncgKyBpbm5lclBhZCAqIDIsXG4gICAgICBiaCArIGlubmVyUGFkICogMixcbiAgICAgIE1hdGgubWF4KDEwLCByYWRpdXMgKiAwLjY1KVxuICAgICk7XG5cbiAgICAvLyBSZWNlc3NlZCByb3VuZGVkIGdyaWQgY2VsbHNcbiAgICBjb25zdCBnYXAgPSBNYXRoLm1heCgyLCB0aGlzLmNlbGxTaXplICogMC4wOCk7XG4gICAgY29uc3QgY2VsbFJhZGl1cyA9IE1hdGgubWF4KDUsIHRoaXMuY2VsbFNpemUgKiAwLjIpO1xuICAgIGZvciAobGV0IGd5ID0gMDsgZ3kgPCB0aGlzLmN1cnJlbnRMZXZlbC5oZWlnaHQ7IGd5KyspIHtcbiAgICAgIGZvciAobGV0IGd4ID0gMDsgZ3ggPCB0aGlzLmN1cnJlbnRMZXZlbC53aWR0aDsgZ3grKykge1xuICAgICAgICBjb25zdCBjeCA9IHRoaXMuYm9hcmRPcmlnaW5YICsgZ3ggKiB0aGlzLmNlbGxTaXplICsgZ2FwIC8gMjtcbiAgICAgICAgY29uc3QgY3kgPSB0aGlzLmJvYXJkT3JpZ2luWSArIGd5ICogdGhpcy5jZWxsU2l6ZSArIGdhcCAvIDI7XG4gICAgICAgIGNvbnN0IGN3ID0gdGhpcy5jZWxsU2l6ZSAtIGdhcDtcbiAgICAgICAgY29uc3QgY2ggPSB0aGlzLmNlbGxTaXplIC0gZ2FwO1xuICAgICAgICBjb25zdCBmaWxsID0gKGd4ICsgZ3kpICUgMiA9PT0gMCA/IHRoZW1lLmNlbGxGaWxsIDogdGhlbWUuY2VsbEFsdEZpbGw7XG4gICAgICAgIGcuZmlsbFN0eWxlKGZpbGwsIDAuOTUpO1xuICAgICAgICBnLmZpbGxSb3VuZGVkUmVjdChjeCwgY3ksIGN3LCBjaCwgY2VsbFJhZGl1cyk7XG4gICAgICAgIGcubGluZVN0eWxlKDEsIHRoZW1lLmdyb292ZUNvbG9yLCAwLjU1KTtcbiAgICAgICAgZy5zdHJva2VSb3VuZGVkUmVjdChjeCwgY3ksIGN3LCBjaCwgY2VsbFJhZGl1cyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVCb2FyZFRhcChweDogbnVtYmVyLCBweTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZ3ggPSAocHggLSB0aGlzLmJvYXJkT3JpZ2luWCkgLyB0aGlzLmNlbGxTaXplO1xuICAgIGNvbnN0IGd5ID0gKHB5IC0gdGhpcy5ib2FyZE9yaWdpblkpIC8gdGhpcy5jZWxsU2l6ZTtcbiAgICBpZiAoZ3ggPCAtMC4zIHx8IGd4ID49IHRoaXMuY3VycmVudExldmVsLndpZHRoICsgMC4zIHx8IGd5IDwgLTAuMyB8fCBneSA+PSB0aGlzLmN1cnJlbnRMZXZlbC5oZWlnaHQgKyAwLjMpIHtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBjZWxsWCA9IE1hdGguZmxvb3IoZ3gpO1xuICAgIGNvbnN0IGNlbGxZID0gTWF0aC5mbG9vcihneSk7XG5cbiAgICAvLyBEaXJlY3QgY2VsbCBtYXRjaCBmaXJzdFxuICAgIGxldCB0YXJnZXQ6IFNuYWtlRW50aXR5IHwgdW5kZWZpbmVkID0gdGhpcy5jdXJyZW50TGV2ZWwuc25ha2VzLmZpbmQoXG4gICAgICAocykgPT4gIXMucmVtb3ZlZCAmJiBzLmNlbGxzLnNvbWUoKGMpID0+IGMueCA9PT0gY2VsbFggJiYgYy55ID09PSBjZWxsWSlcbiAgICApO1xuXG4gICAgLy8gR2VuZXJvdXMgdG91Y2ggdG9sZXJhbmNlIHdpdGhpbiAwLjQ1IGNlbGwgb2YgYW55IHNlZ21lbnQgY2VudGVyXG4gICAgaWYgKCF0YXJnZXQpIHtcbiAgICAgIGxldCBiZXN0RGlzdCA9IDAuNjI7XG4gICAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5jdXJyZW50TGV2ZWwuc25ha2VzKSB7XG4gICAgICAgIGlmIChzLnJlbW92ZWQpIGNvbnRpbnVlO1xuICAgICAgICBmb3IgKGNvbnN0IGMgb2Ygcy5jZWxscykge1xuICAgICAgICAgIGNvbnN0IGQgPSBNYXRoLmh5cG90KGd4IC0gKGMueCArIDAuNSksIGd5IC0gKGMueSArIDAuNSkpO1xuICAgICAgICAgIGlmIChkIDwgYmVzdERpc3QpIHtcbiAgICAgICAgICAgIGJlc3REaXN0ID0gZDtcbiAgICAgICAgICAgIHRhcmdldCA9IHM7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHRhcmdldCkge1xuICAgICAgdGhpcy50YXBTbmFrZSh0YXJnZXQuaWQpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB0YXBTbmFrZShzbmFrZUlkOiBudW1iZXIpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IHNuYWtlID0gdGhpcy5jdXJyZW50TGV2ZWwuc25ha2VzLmZpbmQoKHMpID0+IHMuaWQgPT09IHNuYWtlSWQpO1xuICAgIGlmICghc25ha2UgfHwgc25ha2UucmVtb3ZlZCB8fCB0aGlzLmJ1c3lTbmFrZUlkcy5oYXMoc25ha2VJZCkpIHJldHVybiBmYWxzZTtcblxuICAgIGNvbnN0IHZpcyA9IHRoaXMudmlzdWFscy5nZXQoc25ha2VJZCk7XG4gICAgaWYgKCF2aXMpIHJldHVybiBmYWxzZTtcblxuICAgIC8vIDEuIFJhaW5ib3cgVmFjdXVtIHRvb2wgbW9kZVxuICAgIGlmICh0aGlzLmFjdGl2ZVRvb2wgPT09ICd2YWN1dW0nKSB7XG4gICAgICBpZiAodGhpcy5zYXZlRGF0YS5wcm9wcy52YWN1dW0gPD0gMCkgcmV0dXJuIGZhbHNlO1xuICAgICAgdGhpcy5zYXZlRGF0YS5wcm9wcy52YWN1dW0tLTtcbiAgICAgIHRoaXMuYWN0aXZlVG9vbCA9IG51bGw7XG4gICAgICB0aGlzLnNhdmVQcm9ncmVzcygpO1xuICAgICAgdGhpcy52YWN1dW1SZW1vdmVTbmFrZShzbmFrZSwgdmlzKTtcbiAgICAgIHJldHVybiB0cnVlO1xuICAgIH1cblxuICAgIC8vIDIuIENoZWNrIGZyb3plbiBsb2NrXG4gICAgaWYgKHNuYWtlLmljZUNvdW50ID4gMCkge1xuICAgICAgdGhpcy5zb3VuZE1nci5wbGF5SWNlQ3JhY2soKTtcbiAgICAgIHRoaXMubnVkZ2VWaXN1YWwodmlzKTtcbiAgICAgIHRoaXMudWkuc2hvd1RvYXN0KGBcdTI3NDRcdUZFMEYgXHU1MUIwXHU1MUJCXHU0RTJEXHVGRjFBXHU4RkQ4XHU5NzAwXHU1MTQ4XHU5MDAxXHU4RDcwICR7c25ha2UuaWNlQ291bnR9IFx1Njc2MVx1NTE3Nlx1NEVENlx1NUMwRlx1ODZDN1x1RkYwMWApO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cblxuICAgIC8vIDMuIENoZWNrIGNoYWluIGxvY2tcbiAgICBpZiAoIWlzU25ha2VVbmxvY2thYmxlKHNuYWtlLCB0aGlzLmN1cnJlbnRMZXZlbC5zbmFrZXMpKSB7XG4gICAgICB0aGlzLnNvdW5kTWdyLnBsYXlCb25rKCk7XG4gICAgICB0aGlzLm51ZGdlVmlzdWFsKHZpcyk7XG4gICAgICB0aGlzLnVpLnNob3dUb2FzdCgnXHVEODNEXHVERDEyIFx1OTRDMVx1OTRGRVx1OTUwMVx1NEY0Rlx1NTU2Nlx1RkYxQVx1OEJGN1x1NTE0OFx1OTAwMVx1OEQ3MFx1NjQzQVx1NUUyNlx1OTFEMVx1OTRBNVx1NTMxOVx1NzY4NFx1NUMwRlx1ODZDN1x1RkYwMScpO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cblxuICAgIC8vIDQuIE15c3RlcnkgQm94IHVud3JhcCBvbiBmaXJzdCB0YXAgKG5ldmVyIGRlZHVjdHMgaGVhcnQpXG4gICAgaWYgKHNuYWtlLmlzTXlzdGVyeSkge1xuICAgICAgc25ha2UuaXNNeXN0ZXJ5ID0gZmFsc2U7XG4gICAgICB0aGlzLnNvdW5kTWdyLnBsYXlVbndyYXAoKTtcbiAgICAgIGNvbnN0IGhlYWQgPSBzbmFrZS5jZWxsc1swXTtcbiAgICAgIHRoaXMuc3Bhd25TcGFya2xlQnVyc3QoXG4gICAgICAgIHRoaXMuYm9hcmRPcmlnaW5YICsgKGhlYWQueCArIDAuNSkgKiB0aGlzLmNlbGxTaXplLFxuICAgICAgICB0aGlzLmJvYXJkT3JpZ2luWSArIChoZWFkLnkgKyAwLjUpICogdGhpcy5jZWxsU2l6ZSxcbiAgICAgICAgMHhmZmQxNWMsXG4gICAgICAgIDE0XG4gICAgICApO1xuICAgICAgY29uc3QgeyBibG9ja2VyIH0gPSBnZXRGaXJzdEJsb2NrZXIoc25ha2UsIHRoaXMuY3VycmVudExldmVsLnNuYWtlcywgdGhpcy5jdXJyZW50TGV2ZWwud2lkdGgsIHRoaXMuY3VycmVudExldmVsLmhlaWdodCk7XG4gICAgICBpZiAoYmxvY2tlciAhPT0gbnVsbCkge1xuICAgICAgICB0aGlzLm51ZGdlVmlzdWFsKHZpcyk7XG4gICAgICAgIHRoaXMudWkuc2hvd1RvYXN0KCdcdUQ4M0NcdURGODEgXHU2MkM2XHU1RjAwXHU3OTNDXHU3NkQyXHU1NTY2XHVGRjAxXHU1MjREXHU2NUI5XHU4RkQ4XHU2NzA5XHU5NjlDXHU3ODhEXHVGRjBDXHU1MTQ4XHU2RTA1XHU3NDA2XHU1MjREXHU5NzYyXHU1NDI3ficpO1xuICAgICAgICB0aGlzLnN5bmNVSSgpO1xuICAgICAgICByZXR1cm4gdHJ1ZTtcbiAgICAgIH1cbiAgICAgIC8vIElmIGNsZWFyLCBmYWxsIHRocm91Z2ggYW5kIGRhc2ggcmlnaHQgb3V0IVxuICAgIH1cblxuICAgIC8vIDUuIFRpY2sgYWN0aXZlIGFsYXJtIGNsb2NrcyBvbiBPVEhFUiBzbmFrZXNcbiAgICB0aGlzLnRpY2tBbGFybXMoc25ha2UuaWQpO1xuXG4gICAgLy8gNi4gQ2hlY2sgZXNjYXBlIHBhdGhcbiAgICBjb25zdCB7IGJsb2NrZXIsIHN0ZXBzIH0gPSBnZXRGaXJzdEJsb2NrZXIoXG4gICAgICBzbmFrZSxcbiAgICAgIHRoaXMuY3VycmVudExldmVsLnNuYWtlcyxcbiAgICAgIHRoaXMuY3VycmVudExldmVsLndpZHRoLFxuICAgICAgdGhpcy5jdXJyZW50TGV2ZWwuaGVpZ2h0XG4gICAgKTtcblxuICAgIGlmIChibG9ja2VyID09PSBudWxsKSB7XG4gICAgICB0aGlzLmV4ZWN1dGVFc2NhcGUoc25ha2UsIHZpcywgc3RlcHMpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmV4ZWN1dGVDb2xsaXNpb25Cb3VuY2Uoc25ha2UsIHZpcywgc3RlcHMpO1xuICAgIH1cbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHByaXZhdGUgbnVkZ2VWaXN1YWwodmlzOiBTbmFrZVZpc3VhbCk6IHZvaWQge1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB2aXMuc3RhdGUsXG4gICAgICBzcXVhc2hYOiAxLjE4LFxuICAgICAgc3F1YXNoWTogMC44NCxcbiAgICAgIGR1cmF0aW9uOiA4NSxcbiAgICAgIHlveW86IHRydWUsXG4gICAgICBlYXNlOiAnUXVhZC5lYXNlT3V0JyxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgdGlja0FsYXJtcyhleGNlcHRJZDogbnVtYmVyKTogdm9pZCB7XG4gICAgbGV0IHRyaWdnZXJlZFBlbmFsdHkgPSBmYWxzZTtcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5jdXJyZW50TGV2ZWwuc25ha2VzKSB7XG4gICAgICBpZiAocy5yZW1vdmVkIHx8IHMuaWQgPT09IGV4Y2VwdElkIHx8IHMuYWxhcm1TdGVwcyA9PT0gbnVsbCkgY29udGludWU7XG4gICAgICBzLmFsYXJtU3RlcHMtLTtcbiAgICAgIGlmIChzLmFsYXJtU3RlcHMgPD0gMCkge1xuICAgICAgICB0cmlnZ2VyZWRQZW5hbHR5ID0gdHJ1ZTtcbiAgICAgICAgcy5hbGFybVN0ZXBzID0gcy5hbGFybU1heDtcbiAgICAgICAgY29uc3QgaGVhZCA9IHMuY2VsbHNbMF07XG4gICAgICAgIHRoaXMuc3Bhd25TcGFya2xlQnVyc3QoXG4gICAgICAgICAgdGhpcy5ib2FyZE9yaWdpblggKyAoaGVhZC54ICsgMC41KSAqIHRoaXMuY2VsbFNpemUsXG4gICAgICAgICAgdGhpcy5ib2FyZE9yaWdpblkgKyAoaGVhZC55ICsgMC41KSAqIHRoaXMuY2VsbFNpemUsXG4gICAgICAgICAgMHhmZjQ3NjksXG4gICAgICAgICAgMTZcbiAgICAgICAgKTtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKHRyaWdnZXJlZFBlbmFsdHkpIHtcbiAgICAgIHRoaXMuc291bmRNZ3IucGxheUFsYXJtUmluZygpO1xuICAgICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMTgwLCAwLjAwOCk7XG4gICAgICB0cmlnZ2VySGFwdGljKHRoaXMuc2F2ZURhdGEudmlicmF0ZUVuYWJsZWQsIDQ1KTtcbiAgICAgIHRoaXMuZGVkdWN0SGVhcnQoJ1x1MjNGMCBcdTk1RjlcdTk0OUZcdTUwMTJcdThCQTFcdTY1RjZcdTVGNTJcdTk2RjZcdUZGMDFcdTYyNjNcdTk2NjQgMSBcdTk4OTdcdTdFQTJcdTVGQzNcdTVFNzZcdTkxQ0RcdTdGNkVcdTUwMTJcdThCQTFcdTY1RjYnKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGV4ZWN1dGVFc2NhcGUoc25ha2U6IFNuYWtlRW50aXR5LCB2aXM6IFNuYWtlVmlzdWFsLCBzdGVwc1RvRWRnZTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5idXN5U25ha2VJZHMuYWRkKHNuYWtlLmlkKTtcbiAgICB2aXMuc3RhdGUuaGludGVkID0gZmFsc2U7XG4gICAgdmlzLnN0YXRlLmV4cHJlc3Npb24gPSAnaGFwcHknO1xuXG4gICAgLy8gVXBkYXRlIGNvbWJvXG4gICAgY29uc3Qgbm93ID0gdGhpcy5zaW1UaW1lU2VjICogMTAwMDtcbiAgICBpZiAobm93IC0gdGhpcy5sYXN0Q2xlYXJBdE1zIDw9IENPTUJPX1dJTkRPV19NUykge1xuICAgICAgdGhpcy5jb21ibysrO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmNvbWJvID0gMTtcbiAgICB9XG4gICAgdGhpcy5sYXN0Q2xlYXJBdE1zID0gbm93O1xuICAgIHRoaXMubWF4Q29tYm9JbkxldmVsID0gTWF0aC5tYXgodGhpcy5tYXhDb21ib0luTGV2ZWwsIHRoaXMuY29tYm8pO1xuICAgIHRoaXMuc2F2ZURhdGEuYmVzdENvbWJvID0gTWF0aC5tYXgodGhpcy5zYXZlRGF0YS5iZXN0Q29tYm8sIHRoaXMuY29tYm8pO1xuICAgIHRoaXMuc2F2ZURhdGEudG90YWxDbGVhcmVkKys7XG5cbiAgICB0aGlzLnNvdW5kTWdyLnBsYXlTbGlkZSh0aGlzLmNvbWJvLCB0aGlzLnNhdmVEYXRhLnNlbGVjdGVkU2tpbik7XG5cbiAgICBpZiAodGhpcy5jb21ibyA+PSAyKSB7XG4gICAgICB0aGlzLmVkZ2VHbG93QWxwaGEgPSAwLjc1O1xuICAgICAgdGhpcy5lZGdlR2xvd0NvbG9yID0gdGhpcy5jb21ibyA+PSA0ID8gMHhmZjdhOWUgOiAweGZmZDE1YztcbiAgICAgIHRoaXMuc2F2ZURhdGEuY29pbnMgKz0gNTsgLy8gaW1tZWRpYXRlIGNvbWJvIGNvaW4gYm9udXNcbiAgICB9XG5cbiAgICBjb25zdCB0b3RhbFNsaWRlID0gc3RlcHNUb0VkZ2UgKyBzbmFrZS5jZWxscy5sZW5ndGggKyAxLjU7XG4gICAgY29uc3QgdHJhaWxDb2xvciA9IFRIRU1FU1t0aGlzLmN1cnJlbnRMZXZlbC50aGVtZV0udHJhaWxDb2xvcjtcbiAgICBjb25zdCB7IHg6IGR4LCB5OiBkeSB9ID0gZGlyRGVsdGEoc25ha2UuZGlyKTtcblxuICAgIC8vIFN0ZXAgMTogMTAlIEFudGljaXBhdGlvbiBzcXVhc2ggYmFjayAofjU1bXMpXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHZpcy5zdGF0ZSxcbiAgICAgIHNsaWRlUHJvZ3Jlc3M6IC0wLjE0LFxuICAgICAgc3F1YXNoWDogMS4xNCxcbiAgICAgIHNxdWFzaFk6IDAuODYsXG4gICAgICBkdXJhdGlvbjogNTUsXG4gICAgICBlYXNlOiAnUXVhZC5lYXNlT3V0JyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHtcbiAgICAgICAgLy8gU3RlcCAyOiBEYXNoIHN0cmFpZ2h0IG9mZiBib2FyZCB3aXRoIHNwZWVkIGxpbmVzICYgZ2xpdHRlciBzcGFya2xlc1xuICAgICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICAgIHRhcmdldHM6IHZpcy5zdGF0ZSxcbiAgICAgICAgICBzbGlkZVByb2dyZXNzOiB0b3RhbFNsaWRlLFxuICAgICAgICAgIHNxdWFzaFg6IDAuODgsXG4gICAgICAgICAgc3F1YXNoWTogMS4xNixcbiAgICAgICAgICBvcGFjaXR5OiAwLFxuICAgICAgICAgIGR1cmF0aW9uOiBNYXRoLm1pbig0NjAsIDIxMCArIHRvdGFsU2xpZGUgKiAyMiksXG4gICAgICAgICAgZWFzZTogJ0N1YmljLmVhc2VJbicsXG4gICAgICAgICAgb25VcGRhdGU6ICgpID0+IHtcbiAgICAgICAgICAgIGlmIChNYXRoLnJhbmRvbSgpIDwgMC43KSB7XG4gICAgICAgICAgICAgIGNvbnN0IGhlYWQgPSBzbmFrZS5jZWxsc1swXTtcbiAgICAgICAgICAgICAgY29uc3QgaHggPSB0aGlzLmJvYXJkT3JpZ2luWCArIChoZWFkLnggKyAwLjUgKyBkeCAqIHZpcy5zdGF0ZS5zbGlkZVByb2dyZXNzKSAqIHRoaXMuY2VsbFNpemU7XG4gICAgICAgICAgICAgIGNvbnN0IGh5ID0gdGhpcy5ib2FyZE9yaWdpblkgKyAoaGVhZC55ICsgMC41ICsgZHkgKiB2aXMuc3RhdGUuc2xpZGVQcm9ncmVzcykgKiB0aGlzLmNlbGxTaXplO1xuICAgICAgICAgICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgICAgICAgICB4OiBoeCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIHRoaXMuY2VsbFNpemUgKiAwLjQ1LFxuICAgICAgICAgICAgICAgIHk6IGh5ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogdGhpcy5jZWxsU2l6ZSAqIDAuNDUsXG4gICAgICAgICAgICAgICAgdng6IC1keCAqICg2MCArIE1hdGgucmFuZG9tKCkgKiA4MCksXG4gICAgICAgICAgICAgICAgdnk6IC1keSAqICg2MCArIE1hdGgucmFuZG9tKCkgKiA4MCksXG4gICAgICAgICAgICAgICAgbGlmZTogMC4zNSxcbiAgICAgICAgICAgICAgICBtYXhMaWZlOiAwLjM1LFxuICAgICAgICAgICAgICAgIHNpemU6IE1hdGgubWF4KDMsIHRoaXMuY2VsbFNpemUgKiAwLjEpLFxuICAgICAgICAgICAgICAgIGNvbG9yOiBNYXRoLnJhbmRvbSgpIDwgMC41ID8gdHJhaWxDb2xvciA6IDB4ZmZmM2E4LFxuICAgICAgICAgICAgICAgIGtpbmQ6IE1hdGgucmFuZG9tKCkgPCAwLjQ1ID8gJ2xpbmUnIDogJ3NwYXJrbGUnLFxuICAgICAgICAgICAgICAgIGFuZ2xlOiBNYXRoLmF0YW4yKGR5LCBkeCksXG4gICAgICAgICAgICAgICAgdkFuZ2xlOiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA2LFxuICAgICAgICAgICAgICB9KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9LFxuICAgICAgICAgIG9uQ29tcGxldGU6ICgpID0+IHtcbiAgICAgICAgICAgIHRoaXMuZmluaXNoU25ha2VSZW1vdmFsKHNuYWtlKTtcbiAgICAgICAgICB9LFxuICAgICAgICB9KTtcbiAgICAgIH0sXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHZhY3V1bVJlbW92ZVNuYWtlKHNuYWtlOiBTbmFrZUVudGl0eSwgdmlzOiBTbmFrZVZpc3VhbCk6IHZvaWQge1xuICAgIHRoaXMuYnVzeVNuYWtlSWRzLmFkZChzbmFrZS5pZCk7XG4gICAgdGhpcy5zb3VuZE1nci5wbGF5UG93ZXJVcCgpO1xuICAgIHZpcy5zdGF0ZS5leHByZXNzaW9uID0gJ2hhcHB5JztcbiAgICBjb25zdCBoZWFkID0gc25ha2UuY2VsbHNbMF07XG4gICAgdGhpcy5zcGF3blNwYXJrbGVCdXJzdChcbiAgICAgIHRoaXMuYm9hcmRPcmlnaW5YICsgKGhlYWQueCArIDAuNSkgKiB0aGlzLmNlbGxTaXplLFxuICAgICAgdGhpcy5ib2FyZE9yaWdpblkgKyAoaGVhZC55ICsgMC41KSAqIHRoaXMuY2VsbFNpemUsXG4gICAgICAweGEzODhmZixcbiAgICAgIDIwXG4gICAgKTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdmlzLnN0YXRlLFxuICAgICAgc3dpcmxBbmdsZTogTWF0aC5QSSAqIDQsXG4gICAgICBzd2lybFNjYWxlOiAwLjA1LFxuICAgICAgb3BhY2l0eTogMCxcbiAgICAgIGR1cmF0aW9uOiAzODAsXG4gICAgICBlYXNlOiAnQmFjay5lYXNlSW4nLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgICAgICB0aGlzLmZpbmlzaFNuYWtlUmVtb3ZhbChzbmFrZSk7XG4gICAgICB9LFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBmaW5pc2hTbmFrZVJlbW92YWwoc25ha2U6IFNuYWtlRW50aXR5KTogdm9pZCB7XG4gICAgc25ha2UucmVtb3ZlZCA9IHRydWU7XG4gICAgdGhpcy5idXN5U25ha2VJZHMuZGVsZXRlKHNuYWtlLmlkKTtcblxuICAgIC8vIE1lbHQgaWNlIG9uIGZyb3plbiBzbmFrZXMgd2l0aCBmcm9zdCBjcmFjayAvIHNoYXR0ZXIgRlhcbiAgICBsZXQgdGhhd2VkQW55ID0gZmFsc2U7XG4gICAgZm9yIChjb25zdCBvdGhlciBvZiB0aGlzLmN1cnJlbnRMZXZlbC5zbmFrZXMpIHtcbiAgICAgIGlmICghb3RoZXIucmVtb3ZlZCAmJiBvdGhlci5pY2VDb3VudCA+IDApIHtcbiAgICAgICAgb3RoZXIuaWNlQ291bnQgPSBNYXRoLm1heCgwLCBvdGhlci5pY2VDb3VudCAtIDEpO1xuICAgICAgICBjb25zdCBtaWQgPSBvdGhlci5jZWxsc1tNYXRoLmZsb29yKG90aGVyLmNlbGxzLmxlbmd0aCAvIDIpXTtcbiAgICAgICAgY29uc3QgbXggPSB0aGlzLmJvYXJkT3JpZ2luWCArIChtaWQueCArIDAuNSkgKiB0aGlzLmNlbGxTaXplO1xuICAgICAgICBjb25zdCBteSA9IHRoaXMuYm9hcmRPcmlnaW5ZICsgKG1pZC55ICsgMC41KSAqIHRoaXMuY2VsbFNpemU7XG4gICAgICAgIGNvbnN0IG90aGVyVmlzID0gdGhpcy52aXN1YWxzLmdldChvdGhlci5pZCk7XG4gICAgICAgIGlmIChvdGhlclZpcykgdGhpcy5udWRnZVZpc3VhbChvdGhlclZpcyk7XG5cbiAgICAgICAgaWYgKG90aGVyLmljZUNvdW50ID09PSAwKSB7XG4gICAgICAgICAgdGhhd2VkQW55ID0gdHJ1ZTtcbiAgICAgICAgICB0aGlzLnNwYXduU3BhcmtsZUJ1cnN0KG14LCBteSwgMHhkOGY2ZmYsIDE2KTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLnNwYXduU3BhcmtsZUJ1cnN0KG14LCBteSwgMHg3ZmUyZmYsIDYpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICAgIGlmICh0aGF3ZWRBbnkpIHtcbiAgICAgIHRoaXMuc291bmRNZ3IucGxheUljZUNyYWNrKCk7XG4gICAgfVxuXG4gICAgLy8gVW5sb2NrIGNoYWluZWQgc25ha2VzIHdoZW4gdGhlIGxhc3QgS2V5IHNuYWtlIGV4aXRzIVxuICAgIGxldCB1bmxvY2tlZEFueSA9IGZhbHNlO1xuICAgIGlmIChzbmFrZS5pc0tleSAmJiAhdGhpcy5jdXJyZW50TGV2ZWwuc25ha2VzLnNvbWUoKHMpID0+ICFzLnJlbW92ZWQgJiYgcy5pc0tleSkpIHtcbiAgICAgIGZvciAoY29uc3Qgb3RoZXIgb2YgdGhpcy5jdXJyZW50TGV2ZWwuc25ha2VzKSB7XG4gICAgICAgIGlmICghb3RoZXIucmVtb3ZlZCAmJiBvdGhlci5pc0xvY2tlZCkge1xuICAgICAgICAgIG90aGVyLmlzTG9ja2VkID0gZmFsc2U7XG4gICAgICAgICAgdW5sb2NrZWRBbnkgPSB0cnVlO1xuICAgICAgICAgIGNvbnN0IG1pZCA9IG90aGVyLmNlbGxzW01hdGguZmxvb3Iob3RoZXIuY2VsbHMubGVuZ3RoIC8gMildO1xuICAgICAgICAgIHRoaXMuc3Bhd25TcGFya2xlQnVyc3QoXG4gICAgICAgICAgICB0aGlzLmJvYXJkT3JpZ2luWCArIChtaWQueCArIDAuNSkgKiB0aGlzLmNlbGxTaXplLFxuICAgICAgICAgICAgdGhpcy5ib2FyZE9yaWdpblkgKyAobWlkLnkgKyAwLjUpICogdGhpcy5jZWxsU2l6ZSxcbiAgICAgICAgICAgIDB4ZmZkMTVjLFxuICAgICAgICAgICAgMThcbiAgICAgICAgICApO1xuICAgICAgICAgIGNvbnN0IG90aGVyVmlzID0gdGhpcy52aXN1YWxzLmdldChvdGhlci5pZCk7XG4gICAgICAgICAgaWYgKG90aGVyVmlzKSB0aGlzLm51ZGdlVmlzdWFsKG90aGVyVmlzKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgaWYgKHVubG9ja2VkQW55KSB7XG4gICAgICAgIHRoaXMuc291bmRNZ3IucGxheVVubG9jaygpO1xuICAgICAgICB0aGlzLnVpLnNob3dUb2FzdCgnXHVEODNEXHVERDExIFx1OTFEMVx1OTRBNVx1NTMxOVx1NURGMlx1NzUxRlx1NjU0OFx1RkYwMVx1OTRDMVx1OTRGRVx1NUMwRlx1ODZDN1x1ODlFM1x1OTUwMVx1NTU2Nlx1RkYwMScpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmICh0aGF3ZWRBbnkgJiYgIXVubG9ja2VkQW55KSB7XG4gICAgICB0aGlzLnVpLnNob3dUb2FzdCgnXHUyNzQ0XHVGRTBGIFx1NTFCMFx1NTc1N1x1Nzg4RVx1ODhDMlx1RkYwMVx1NTFCMFx1NTFCQlx1NUMwRlx1ODZDN1x1ODlFM1x1NTFCQlx1NTU2Nlx1RkYwMScpO1xuICAgIH1cblxuICAgIHRoaXMuc3luY1VJKCk7XG4gICAgdGhpcy5jaGVja1dpbkNvbmRpdGlvbigpO1xuICB9XG5cbiAgcHJpdmF0ZSBleGVjdXRlQ29sbGlzaW9uQm91bmNlKHNuYWtlOiBTbmFrZUVudGl0eSwgdmlzOiBTbmFrZVZpc3VhbCwgc3RlcHNCZWZvcmVIaXQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuYnVzeVNuYWtlSWRzLmFkZChzbmFrZS5pZCk7XG4gICAgY29uc3QgeyB4OiBkeCwgeTogZHkgfSA9IGRpckRlbHRhKHNuYWtlLmRpcik7XG4gICAgY29uc3QgaGl0Q2VsbFggPSBzbmFrZS5jZWxsc1swXS54ICsgZHggKiAoc3RlcHNCZWZvcmVIaXQgKyAxKTtcbiAgICBjb25zdCBoaXRDZWxsWSA9IHNuYWtlLmNlbGxzWzBdLnkgKyBkeSAqIChzdGVwc0JlZm9yZUhpdCArIDEpO1xuICAgIHRoaXMubGFzdE1pc3Rha2VQb2ludCA9IHsgeDogaGl0Q2VsbFgsIHk6IGhpdENlbGxZIH07XG5cbiAgICBjb25zdCBzbGlkZURpc3QgPSBNYXRoLm1heCgwLjI4LCBzdGVwc0JlZm9yZUhpdCArIDAuMTgpO1xuXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHZpcy5zdGF0ZSxcbiAgICAgIHNsaWRlUHJvZ3Jlc3M6IC0wLjEsXG4gICAgICBzcXVhc2hYOiAxLjEsXG4gICAgICBzcXVhc2hZOiAwLjksXG4gICAgICBkdXJhdGlvbjogNDUsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgICAgdGFyZ2V0czogdmlzLnN0YXRlLFxuICAgICAgICAgIHNsaWRlUHJvZ3Jlc3M6IHNsaWRlRGlzdCxcbiAgICAgICAgICBkdXJhdGlvbjogODUgKyBzdGVwc0JlZm9yZUhpdCAqIDI0LFxuICAgICAgICAgIGVhc2U6ICdRdWFkLmVhc2VJbicsXG4gICAgICAgICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgICAgICAgICAgLy8gSW1wYWN0IHNxdWFzaCAmIGRpenp5IGJvdW5jZSFcbiAgICAgICAgICAgIHZpcy5zdGF0ZS5leHByZXNzaW9uID0gJ2Rpenp5JztcbiAgICAgICAgICAgIHRoaXMuc291bmRNZ3IucGxheUJvbmsoKTtcbiAgICAgICAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDEyMCwgMC4wMDUpO1xuICAgICAgICAgICAgdHJpZ2dlckhhcHRpYyh0aGlzLnNhdmVEYXRhLnZpYnJhdGVFbmFibGVkLCAyOCk7XG5cbiAgICAgICAgICAgIHRoaXMuc3Bhd25TcGFya2xlQnVyc3QoXG4gICAgICAgICAgICAgIHRoaXMuYm9hcmRPcmlnaW5YICsgKGhpdENlbGxYICsgMC41KSAqIHRoaXMuY2VsbFNpemUsXG4gICAgICAgICAgICAgIHRoaXMuYm9hcmRPcmlnaW5ZICsgKGhpdENlbGxZICsgMC41KSAqIHRoaXMuY2VsbFNpemUsXG4gICAgICAgICAgICAgIDB4ZmY3YTllLFxuICAgICAgICAgICAgICAxMFxuICAgICAgICAgICAgKTtcblxuICAgICAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICAgICAgdGFyZ2V0czogdmlzLnN0YXRlLFxuICAgICAgICAgICAgICBzcXVhc2hYOiAxLjMyLFxuICAgICAgICAgICAgICBzcXVhc2hZOiAwLjcsXG4gICAgICAgICAgICAgIGR1cmF0aW9uOiA5MCxcbiAgICAgICAgICAgICAgeW95bzogdHJ1ZSxcbiAgICAgICAgICAgICAgZWFzZTogJ1F1YWQuZWFzZU91dCcsXG4gICAgICAgICAgICAgIG9uQ29tcGxldGU6ICgpID0+IHtcbiAgICAgICAgICAgICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICAgICAgICAgICAgdGFyZ2V0czogdmlzLnN0YXRlLFxuICAgICAgICAgICAgICAgICAgc2xpZGVQcm9ncmVzczogMCxcbiAgICAgICAgICAgICAgICAgIHNxdWFzaFg6IDEsXG4gICAgICAgICAgICAgICAgICBzcXVhc2hZOiAxLFxuICAgICAgICAgICAgICAgICAgZHVyYXRpb246IDIxMCxcbiAgICAgICAgICAgICAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgICAgICAgICAgICAgICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgICAgICAgICAgICAgICAgICB0aGlzLmJ1c3lTbmFrZUlkcy5kZWxldGUoc25ha2UuaWQpO1xuICAgICAgICAgICAgICAgICAgICB0aGlzLmRlZHVjdEhlYXJ0KCdcdUQ4M0RcdURDQTUgXHU2NDlFXHU1MjMwXHU5NjlDXHU3ODhEXHU1NTY2XHVGRjAxXHU3RUEyXHU1RkMzIC0xJyk7XG4gICAgICAgICAgICAgICAgICAgIHRoaXMudGltZS5kZWxheWVkQ2FsbCg5MDAsICgpID0+IHtcbiAgICAgICAgICAgICAgICAgICAgICBpZiAoIXNuYWtlLnJlbW92ZWQgJiYgdmlzLnN0YXRlLmV4cHJlc3Npb24gPT09ICdkaXp6eScpIHtcbiAgICAgICAgICAgICAgICAgICAgICAgIHZpcy5zdGF0ZS5leHByZXNzaW9uID0gJ2lkbGUnO1xuICAgICAgICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICAgICAgfSk7XG4gICAgICAgICAgICAgICAgICB9LFxuICAgICAgICAgICAgICAgIH0pO1xuICAgICAgICAgICAgICB9LFxuICAgICAgICAgICAgfSk7XG4gICAgICAgICAgfSxcbiAgICAgICAgfSk7XG4gICAgICB9LFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBkZWR1Y3RIZWFydCh0b2FzdE1zZzogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5oZWFydHMgPSBNYXRoLm1heCgwLCB0aGlzLmhlYXJ0cyAtIDEpO1xuICAgIHRoaXMuY29tYm8gPSAwO1xuICAgIHRoaXMuc3luY1VJKCk7XG5cbiAgICBpZiAodGhpcy5oZWFydHMgPD0gMCkge1xuICAgICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgICAgdGhpcy5zb3VuZE1nci5wbGF5RmFpbCgpO1xuICAgICAgdGhpcy51aS5vcGVuRGVmZWF0TW9kYWwodGhpcy5jdXJyZW50TGV2ZWwubGV2ZWxOdW1iZXIpO1xuICAgICAgdGhpcy5zeW5jVUkoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy51aS5zaG93VG9hc3QodG9hc3RNc2cpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUmV2aXZlKCk6IHZvaWQge1xuICAgIHRoaXMuaGVhcnRzID0gTUFYX0hFQVJUUztcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnNvdW5kTWdyLnBsYXlQb3dlclVwKCk7XG4gICAgLy8gQm9udXM6IHJlbW92ZSAxIGJsb2NraW5nIHNuYWtlIChwcmVmZXIgZmlyc3QgY2xlYXJhYmxlIG9yIGZpcnN0IG5vbi1yZW1vdmVkIHNuYWtlKVxuICAgIGNvbnN0IHJlbWFpbmluZyA9IHRoaXMuY3VycmVudExldmVsLnNuYWtlcy5maWx0ZXIoKHMpID0+ICFzLnJlbW92ZWQpO1xuICAgIGlmIChyZW1haW5pbmcubGVuZ3RoID4gMCkge1xuICAgICAgY29uc3QgY2xlYXJhYmxlcyA9IGZpbmRDbGVhcmFibGVTbmFrZXMoXG4gICAgICAgIHRoaXMuY3VycmVudExldmVsLnNuYWtlcyxcbiAgICAgICAgdGhpcy5jdXJyZW50TGV2ZWwud2lkdGgsXG4gICAgICAgIHRoaXMuY3VycmVudExldmVsLmhlaWdodFxuICAgICAgKTtcbiAgICAgIGNvbnN0IHRhcmdldCA9IGNsZWFyYWJsZXNbMF0gPz8gcmVtYWluaW5nWzBdO1xuICAgICAgY29uc3QgdmlzID0gdGhpcy52aXN1YWxzLmdldCh0YXJnZXQuaWQpO1xuICAgICAgaWYgKHZpcykge1xuICAgICAgICB0aGlzLnZhY3V1bVJlbW92ZVNuYWtlKHRhcmdldCwgdmlzKTtcbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy51aS5zaG93VG9hc3QoJ1x1RDgzRFx1REM5NiBcdTZFRTFcdTg4NDBcdTU5MERcdTZEM0JcdUZGMDFcdTdFQTJcdTVGQzNcdTVERjJcdTg4NjVcdTZFRTFcdTVFNzZcdTZFMDVcdTk2NjRcdTRFODYxXHU2NzYxXHU5NjlDXHU3ODhEXHU1QzBGXHU4NkM3XHVGRjAxJyk7XG4gICAgdGhpcy5zeW5jVUkoKTtcbiAgfVxuXG4gIHByaXZhdGUgY2hlY2tXaW5Db25kaXRpb24oKTogdm9pZCB7XG4gICAgY29uc3QgcmVtYWluaW5nID0gdGhpcy5jdXJyZW50TGV2ZWwuc25ha2VzLmZpbHRlcigocykgPT4gIXMucmVtb3ZlZCkubGVuZ3RoO1xuICAgIGlmIChyZW1haW5pbmcgPiAwIHx8IHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgIHRoaXMuc2NyZWVuID0gJ3dpbic7XG4gICAgdGhpcy5zb3VuZE1nci5wbGF5V2luKCk7XG4gICAgdGhpcy5zcGF3bkNvbmZldHRpRXhwbG9zaW9uKCk7XG5cbiAgICBjb25zdCBiYXNlQ29pbnMgPSB0aGlzLmN1cnJlbnRMZXZlbC5pc0Jvc3MgPyA2MCA6IDMwO1xuICAgIGNvbnN0IGNvbWJvQm9udXMgPSB0aGlzLm1heENvbWJvSW5MZXZlbCA+PSAyID8gdGhpcy5tYXhDb21ib0luTGV2ZWwgKiA1IDogMDtcbiAgICB0aGlzLnNhdmVEYXRhLmNvaW5zICs9IGJhc2VDb2lucyArIGNvbWJvQm9udXM7XG4gICAgdGhpcy5zYXZlRGF0YS5oaWdoZXN0TGV2ZWwgPSBNYXRoLm1heChcbiAgICAgIHRoaXMuc2F2ZURhdGEuaGlnaGVzdExldmVsLFxuICAgICAgdGhpcy5jdXJyZW50TGV2ZWwubGV2ZWxOdW1iZXIgKyAxXG4gICAgKTtcbiAgICB0aGlzLnNhdmVQcm9ncmVzcygpO1xuICAgIHRoaXMuc3luY1VJKCk7XG5cbiAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoNTIwLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd3aW4nKSB7XG4gICAgICAgIHRoaXMudWkub3Blbldpbk1vZGFsKHtcbiAgICAgICAgICBsZXZlbE51bWJlcjogdGhpcy5jdXJyZW50TGV2ZWwubGV2ZWxOdW1iZXIsXG4gICAgICAgICAgaXNCb3NzOiB0aGlzLmN1cnJlbnRMZXZlbC5pc0Jvc3MsXG4gICAgICAgICAgY29pbnNFYXJuZWQ6IGJhc2VDb2lucyxcbiAgICAgICAgICBjb21ib0JvbnVzLFxuICAgICAgICAgIG1heENvbWJvOiB0aGlzLm1heENvbWJvSW5MZXZlbCxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgdXNlUG93ZXJVcCh0eXBlOiBQb3dlclVwVHlwZSk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm4gZmFsc2U7XG5cbiAgICBpZiAodHlwZSA9PT0gJ2hlYWwnICYmIHRoaXMuaGVhcnRzID49IE1BWF9IRUFSVFMpIHtcbiAgICAgIHRoaXMudWkuc2hvd1RvYXN0KCdcdTI3NjRcdUZFMEYgXHU1RjUzXHU1MjREXHU3RUEyXHU1RkMzXHU1REYyXHU2RUUxXHVGRjBDXHU2NUUwXHU5NzAwXHU1NkRFXHU2RUFGXHU1NEU2XHVGRjAxJyk7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2F2ZURhdGEucHJvcHNbdHlwZV0gPD0gMCkge1xuICAgICAgdGhpcy51aS5vcGVuUHJvcEFjcXVpcmVNb2RhbCh0eXBlKTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG5cbiAgICBpZiAodHlwZSA9PT0gJ2hpbnQnKSB7XG4gICAgICBjb25zdCBjbGVhcmFibGVzID0gZmluZENsZWFyYWJsZVNuYWtlcyhcbiAgICAgICAgdGhpcy5jdXJyZW50TGV2ZWwuc25ha2VzLFxuICAgICAgICB0aGlzLmN1cnJlbnRMZXZlbC53aWR0aCxcbiAgICAgICAgdGhpcy5jdXJyZW50TGV2ZWwuaGVpZ2h0XG4gICAgICApO1xuICAgICAgaWYgKGNsZWFyYWJsZXMubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIHRoaXMudWkuc2hvd1RvYXN0KCdcdUQ4M0NcdURGMDAgXHU2NjgyXHU2NUUwXHU1M0VGXHU3NkY0XHU2M0E1XHU2RUQxXHU1MUZBXHU3Njg0XHU1QzBGXHU4NkM3XHVGRjBDXHU4QkQ1XHU4QkQ1XHU1NDM4XHU1QzE4XHU1NjY4XHU1NDI3XHVGRjAxJyk7XG4gICAgICAgIHJldHVybiBmYWxzZTtcbiAgICAgIH1cbiAgICAgIC8vIFByZWZlciBhIHNuYWtlIG5vdCBhbHJlYWR5IGhpbnRlZFxuICAgICAgY29uc3QgcGljayA9IGNsZWFyYWJsZXMuZmluZCgocykgPT4gIXRoaXMudmlzdWFscy5nZXQocy5pZCk/LnN0YXRlLmhpbnRlZCkgPz8gY2xlYXJhYmxlc1swXTtcbiAgICAgIGNvbnN0IHZpcyA9IHRoaXMudmlzdWFscy5nZXQocGljay5pZCk7XG4gICAgICBpZiAodmlzKSB7XG4gICAgICAgIHZpcy5zdGF0ZS5oaW50ZWQgPSB0cnVlO1xuICAgICAgICB2aXMuc3RhdGUuZXhwcmVzc2lvbiA9ICdzdGFycnknO1xuICAgICAgICBjb25zdCBoZWFkID0gcGljay5jZWxsc1swXTtcbiAgICAgICAgdGhpcy5zcGF3blNwYXJrbGVCdXJzdChcbiAgICAgICAgICB0aGlzLmJvYXJkT3JpZ2luWCArIChoZWFkLnggKyAwLjUpICogdGhpcy5jZWxsU2l6ZSxcbiAgICAgICAgICB0aGlzLmJvYXJkT3JpZ2luWSArIChoZWFkLnkgKyAwLjUpICogdGhpcy5jZWxsU2l6ZSxcbiAgICAgICAgICAweGZmZDE1YyxcbiAgICAgICAgICAxNFxuICAgICAgICApO1xuICAgICAgfVxuICAgICAgdGhpcy5zYXZlRGF0YS5wcm9wcy5oaW50LS07XG4gICAgICB0aGlzLnNvdW5kTWdyLnBsYXlQb3dlclVwKCk7XG4gICAgICB0aGlzLnVpLnNob3dUb2FzdCgnXHVEODNEXHVEQ0ExIFx1NjMwN1x1OERFRlx1NjYwRVx1NzA2Rlx1NURGMlx1NEUzQVx1NEY2MFx1NjgwN1x1NTFGQVx1NTNFRlx1NUI4OVx1NTE2OFx1OTAwM1x1ODEzMVx1NzY4NFx1NUMwRlx1ODZDN1x1RkYwMScpO1xuICAgICAgdGhpcy5zYXZlUHJvZ3Jlc3MoKTtcbiAgICAgIHRoaXMuc3luY1VJKCk7XG4gICAgICByZXR1cm4gdHJ1ZTtcbiAgICB9XG5cbiAgICBpZiAodHlwZSA9PT0gJ3ZhY3V1bScpIHtcbiAgICAgIHRoaXMuYWN0aXZlVG9vbCA9IHRoaXMuYWN0aXZlVG9vbCA9PT0gJ3ZhY3V1bScgPyBudWxsIDogJ3ZhY3V1bSc7XG4gICAgICB0aGlzLnN5bmNVSSgpO1xuICAgICAgcmV0dXJuIHRydWU7XG4gICAgfVxuXG4gICAgaWYgKHR5cGUgPT09ICdoZWFsJykge1xuICAgICAgdGhpcy5zYXZlRGF0YS5wcm9wcy5oZWFsLS07XG4gICAgICB0aGlzLmhlYXJ0cyA9IE1hdGgubWluKE1BWF9IRUFSVFMsIHRoaXMuaGVhcnRzICsgMSk7XG4gICAgICBpZiAodGhpcy5sYXN0TWlzdGFrZVBvaW50KSB7XG4gICAgICAgIHRoaXMubWlzdGFrZUZsYXNoVGltZXIgPSAyLjI7XG4gICAgICB9XG4gICAgICB0aGlzLnNvdW5kTWdyLnBsYXlQb3dlclVwKCk7XG4gICAgICB0aGlzLnVpLnNob3dUb2FzdCgnXHUyM0YwIFx1NjVGNlx1NTE0OVx1NTZERVx1NkVBRlx1NjIxMFx1NTI5Rlx1RkYwMVx1NjA2Mlx1NTkwRCAxIFx1OTg5N1x1N0VBMlx1NUZDMycpO1xuICAgICAgdGhpcy5zYXZlUHJvZ3Jlc3MoKTtcbiAgICAgIHRoaXMuc3luY1VJKCk7XG4gICAgICByZXR1cm4gdHJ1ZTtcbiAgICB9XG5cbiAgICBpZiAodHlwZSA9PT0gJ3NjYW4nKSB7XG4gICAgICB0aGlzLnNhdmVEYXRhLnByb3BzLnNjYW4tLTtcbiAgICAgIHRoaXMuc2NhblJlbWFpbmluZ01zID0gU0NBTl9EVVJBVElPTl9NUztcbiAgICAgIHRoaXMuc291bmRNZ3IucGxheVBvd2VyVXAoKTtcbiAgICAgIHRoaXMudWkuc2hvd1RvYXN0KCdcdUQ4M0RcdURENzZcdUZFMEYgXHU5MDBGXHU4OUM2XHU3NzNDXHU5NTVDXHU1REYyXHU1RjAwXHU1NDJGXHVGRjFBXHU3RUZGXHU4MjcyXHU1M0QxXHU1MTQ5XHU3Njg0XHU1QzBGXHU4NkM3XHU1M0VGXHU3NkY0XHU2M0E1XHU2RUQxXHU1MUZBXHVGRjAxJyk7XG4gICAgICB0aGlzLnNhdmVQcm9ncmVzcygpO1xuICAgICAgdGhpcy5zeW5jVUkoKTtcbiAgICAgIHJldHVybiB0cnVlO1xuICAgIH1cblxuICAgIHJldHVybiBmYWxzZTtcbiAgfVxuXG4gIHByaXZhdGUgYWNxdWlyZVByb3AocHJvcDogUG93ZXJVcFR5cGUsIG1ldGhvZDogJ2NvaW5zJyB8ICdhZCcpOiB2b2lkIHtcbiAgICBpZiAobWV0aG9kID09PSAnY29pbnMnKSB7XG4gICAgICBjb25zdCBjb3N0ID0gUFJPUF9DT1NUU1twcm9wXTtcbiAgICAgIGlmICh0aGlzLnNhdmVEYXRhLmNvaW5zIDwgY29zdCkge1xuICAgICAgICB0aGlzLnVpLnNob3dUb2FzdCgnXHVEODNFXHVERTk5IFx1OTFEMVx1NUUwMVx1NEUwRFx1OERCM1x1RkYwQ1x1OEJENVx1OEJENVx1NTE0RFx1OEQzOVx1ODlDNlx1OTg5MVx1OTg4Nlx1NTNENlx1NTQyN1x1RkYwMScpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICB0aGlzLnNhdmVEYXRhLmNvaW5zIC09IGNvc3Q7XG4gICAgfVxuICAgIHRoaXMuc2F2ZURhdGEucHJvcHNbcHJvcF0rKztcbiAgICB0aGlzLnNvdW5kTWdyLnBsYXlQb3dlclVwKCk7XG4gICAgdGhpcy51aS5zaG93VG9hc3QobWV0aG9kID09PSAnYWQnID8gJ1x1RDgzQ1x1REZBQyBcdTk4ODZcdTUzRDZcdTYyMTBcdTUyOUZcdUZGMDFcdTkwNTNcdTUxNzcgKzEnIDogJ1x1RDgzRVx1REU5OSBcdTUxNTFcdTYzNjJcdTYyMTBcdTUyOUZcdUZGMDFcdTkwNTNcdTUxNzcgKzEnKTtcbiAgICB0aGlzLnNhdmVQcm9ncmVzcygpO1xuICAgIHRoaXMuc3luY1VJKCk7XG4gIH1cblxuICBwcml2YXRlIGNsYWltQ2hlY2tJbigpOiB2b2lkIHtcbiAgICBjb25zdCB0b2RheSA9IG5ldyBEYXRlKCkudG9JU09TdHJpbmcoKS5zbGljZSgwLCAxMCk7XG4gICAgaWYgKHRoaXMuc2F2ZURhdGEubGFzdENoZWNrSW5EYXRlID09PSB0b2RheSkgcmV0dXJuO1xuICAgIHRoaXMuc2F2ZURhdGEubGFzdENoZWNrSW5EYXRlID0gdG9kYXk7XG4gICAgdGhpcy5zYXZlRGF0YS5jaGVja0luRGF5Kys7XG4gICAgdGhpcy5zYXZlRGF0YS5jb2lucyArPSA2MDtcbiAgICB0aGlzLnNhdmVEYXRhLnByb3BzLmhpbnQrKztcbiAgICB0aGlzLnNvdW5kTWdyLnBsYXlXaW4oKTtcbiAgICB0aGlzLnVpLnNob3dUb2FzdCgnXHVEODNDXHVERjgxIFx1N0I3RVx1NTIzMFx1NjIxMFx1NTI5Rlx1RkYwMVx1ODNCN1x1NUY5NyBcdUQ4M0VcdURFOTk2MCArIFx1RDgzRFx1RENBMVx1NjMwN1x1OERFRlx1NjYwRVx1NzA2Rlx1MDBENzEnKTtcbiAgICB0aGlzLnNhdmVQcm9ncmVzcygpO1xuICAgIHRoaXMuc3luY1VJKCk7XG4gIH1cblxuICBwdWJsaWMgc2V0VGhlbWUodGhlbWU6IFRoZW1lSWQgfCAnYXV0bycpOiB2b2lkIHtcbiAgICB0aGlzLnNhdmVEYXRhLnNlbGVjdGVkVGhlbWUgPSB0aGVtZTtcbiAgICB0aGlzLmN1cnJlbnRMZXZlbC50aGVtZSA9IGdldFRoZW1lRm9yTGV2ZWwodGhpcy5jdXJyZW50TGV2ZWwubGV2ZWxOdW1iZXIsIHRoZW1lKTtcbiAgICB0aGlzLmFwcGx5VGhlbWVCYWNrZHJvcCgpO1xuICAgIHRoaXMuc2F2ZVByb2dyZXNzKCk7XG4gICAgdGhpcy5zeW5jVUkoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRTa2luKHNraW46IFNraW5JZCk6IHZvaWQge1xuICAgIHRoaXMuc2F2ZURhdGEuc2VsZWN0ZWRTa2luID0gc2tpbjtcbiAgICB0aGlzLnNhdmVQcm9ncmVzcygpO1xuICAgIHRoaXMudWkuc2hvd1RvYXN0KGBcdUQ4M0RcdURDMEQgXHU1REYyXHU1MjA3XHU2MzYyXHU3NkFFXHU4MEE0XHVGRjFBJHtTS0lOU1tza2luXS5uYW1lfWApO1xuICAgIHRoaXMuc3luY1VJKCk7XG4gIH1cblxuICBwcml2YXRlIHNhdmVQcm9ncmVzcygpOiB2b2lkIHtcbiAgICBwZXJzaXN0U2F2ZURhdGEodGhpcy5zYXZlRGF0YSkuY2F0Y2goKCkgPT4ge30pO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blNwYXJrbGVCdXJzdCh4OiBudW1iZXIsIHk6IG51bWJlciwgY29sb3I6IG51bWJlciwgY291bnQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgYSA9IChNYXRoLlBJICogMiAqIGkpIC8gY291bnQgKyBNYXRoLnJhbmRvbSgpICogMC40O1xuICAgICAgY29uc3Qgc3BkID0gNzAgKyBNYXRoLnJhbmRvbSgpICogMTQwO1xuICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHgsXG4gICAgICAgIHksXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhKSAqIHNwZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGEpICogc3BkLFxuICAgICAgICBsaWZlOiAwLjQ1ICsgTWF0aC5yYW5kb20oKSAqIDAuMjUsXG4gICAgICAgIG1heExpZmU6IDAuNyxcbiAgICAgICAgc2l6ZTogNCArIE1hdGgucmFuZG9tKCkgKiA0LFxuICAgICAgICBjb2xvcixcbiAgICAgICAga2luZDogJ3NwYXJrbGUnLFxuICAgICAgICBhbmdsZTogYSxcbiAgICAgICAgdkFuZ2xlOiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA4LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkNvbmZldHRpRXhwbG9zaW9uKCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICBjb25zdCBjb2xvcnMgPSBbMHhmZjdhOWUsIDB4ZmZkMTVjLCAweDdjZTA4YSwgMHhhMzg4ZmYsIDB4ZmZhNDYzXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDY0OyBpKyspIHtcbiAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICB4OiB3ICogMC4yICsgTWF0aC5yYW5kb20oKSAqIHcgKiAwLjYsXG4gICAgICAgIHk6IGggKiAwLjQ1ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTIwLFxuICAgICAgICB2eDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMzQwLFxuICAgICAgICB2eTogLTE2MCAtIE1hdGgucmFuZG9tKCkgKiAyNjAsXG4gICAgICAgIGxpZmU6IDEuNCArIE1hdGgucmFuZG9tKCkgKiAwLjcsXG4gICAgICAgIG1heExpZmU6IDIuMSxcbiAgICAgICAgc2l6ZTogNiArIE1hdGgucmFuZG9tKCkgKiA2LFxuICAgICAgICBjb2xvcjogY29sb3JzW2kgJSBjb2xvcnMubGVuZ3RoXSxcbiAgICAgICAga2luZDogJ2NvbmZldHRpJyxcbiAgICAgICAgYW5nbGU6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgICAgdkFuZ2xlOiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxMCxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgZGVsdGEgLyAxMDAwKTtcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgfVxuXG4gIHByaXZhdGUgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc2ltVGltZVNlYyArPSBkdDtcblxuICAgIC8vIENvbWJvIGRlY2F5IGNoZWNrXG4gICAgaWYgKHRoaXMuY29tYm8gPiAwICYmIHRoaXMuc2ltVGltZVNlYyAqIDEwMDAgLSB0aGlzLmxhc3RDbGVhckF0TXMgPiBDT01CT19XSU5ET1dfTVMpIHtcbiAgICAgIHRoaXMuY29tYm8gPSAwO1xuICAgICAgdGhpcy5zeW5jVUkoKTtcbiAgICB9XG5cbiAgICAvLyBTY2FuIHRpbWVyXG4gICAgaWYgKHRoaXMuc2NhblJlbWFpbmluZ01zID4gMCkge1xuICAgICAgdGhpcy5zY2FuUmVtYWluaW5nTXMgPSBNYXRoLm1heCgwLCB0aGlzLnNjYW5SZW1haW5pbmdNcyAtIGR0ICogMTAwMCk7XG4gICAgfVxuXG4gICAgLy8gU2NyZWVuIGVkZ2UgZ2xvdyBmYWRlXG4gICAgaWYgKHRoaXMuZWRnZUdsb3dBbHBoYSA+IDApIHtcbiAgICAgIHRoaXMuZWRnZUdsb3dBbHBoYSA9IE1hdGgubWF4KDAsIHRoaXMuZWRnZUdsb3dBbHBoYSAtIGR0ICogMS40KTtcbiAgICB9XG4gICAgdGhpcy5kcmF3RWRnZUdsb3coKTtcblxuICAgIC8vIENsZWFyYWJsZSBzZXQgZm9yIHNjYW4gbW9kZVxuICAgIGNvbnN0IGNsZWFyYWJsZVNldCA9XG4gICAgICB0aGlzLnNjYW5SZW1haW5pbmdNcyA+IDBcbiAgICAgICAgPyBuZXcgU2V0KFxuICAgICAgICAgICAgZmluZENsZWFyYWJsZVNuYWtlcyhcbiAgICAgICAgICAgICAgdGhpcy5jdXJyZW50TGV2ZWwuc25ha2VzLFxuICAgICAgICAgICAgICB0aGlzLmN1cnJlbnRMZXZlbC53aWR0aCxcbiAgICAgICAgICAgICAgdGhpcy5jdXJyZW50TGV2ZWwuaGVpZ2h0XG4gICAgICAgICAgICApLm1hcCgocykgPT4gcy5pZClcbiAgICAgICAgICApXG4gICAgICAgIDogbnVsbDtcblxuICAgIC8vIFVwZGF0ZSAmIHJlbmRlciBldmVyeSBzbmFrZSB2aXN1YWxcbiAgICBmb3IgKGNvbnN0IHZpcyBvZiB0aGlzLnZpc3VhbHMudmFsdWVzKCkpIHtcbiAgICAgIHZpcy51cGRhdGVJZGxlKGR0KTtcbiAgICAgIHZpcy5zdGF0ZS5zY2FubmVkID0gY2xlYXJhYmxlU2V0ID8gY2xlYXJhYmxlU2V0Lmhhcyh2aXMuaWQpIDogZmFsc2U7XG4gICAgICB2aXMucmVuZGVyKFxuICAgICAgICB0aGlzLmNlbGxTaXplLFxuICAgICAgICB0aGlzLmJvYXJkT3JpZ2luWCxcbiAgICAgICAgdGhpcy5ib2FyZE9yaWdpblksXG4gICAgICAgIHRoaXMuY3VycmVudExldmVsLndpZHRoLFxuICAgICAgICB0aGlzLmN1cnJlbnRMZXZlbC5oZWlnaHQsXG4gICAgICAgIHRoaXMuc2F2ZURhdGEuc2VsZWN0ZWRTa2luLFxuICAgICAgICB0aGlzLnNpbVRpbWVTZWNcbiAgICAgICk7XG4gICAgfVxuXG4gICAgLy8gTWlzdGFrZSBoaWdobGlnaHQgKyBwYXJ0aWNsZXNcbiAgICB0aGlzLnVwZGF0ZUFuZERyYXdGWChkdCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdFZGdlR2xvdygpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5lZGdlR2xvd0dmeDtcbiAgICBnLmNsZWFyKCk7XG4gICAgaWYgKHRoaXMuZWRnZUdsb3dBbHBoYSA8PSAwLjAxKSByZXR1cm47XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGNvbnN0IHRoaWNrbmVzcyA9IDE4O1xuICAgIGcubGluZVN0eWxlKHRoaWNrbmVzcywgdGhpcy5lZGdlR2xvd0NvbG9yLCB0aGlzLmVkZ2VHbG93QWxwaGEgKiAwLjY1KTtcbiAgICBnLnN0cm9rZVJlY3QodGhpY2tuZXNzIC8gMiwgdGhpY2tuZXNzIC8gMiwgdyAtIHRoaWNrbmVzcywgaCAtIHRoaWNrbmVzcyk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUFuZERyYXdGWChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuZnhHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgaWYgKHRoaXMubWlzdGFrZUZsYXNoVGltZXIgPiAwICYmIHRoaXMubGFzdE1pc3Rha2VQb2ludCkge1xuICAgICAgdGhpcy5taXN0YWtlRmxhc2hUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMubWlzdGFrZUZsYXNoVGltZXIgLSBkdCk7XG4gICAgICBjb25zdCBjeCA9IHRoaXMuYm9hcmRPcmlnaW5YICsgKHRoaXMubGFzdE1pc3Rha2VQb2ludC54ICsgMC41KSAqIHRoaXMuY2VsbFNpemU7XG4gICAgICBjb25zdCBjeSA9IHRoaXMuYm9hcmRPcmlnaW5ZICsgKHRoaXMubGFzdE1pc3Rha2VQb2ludC55ICsgMC41KSAqIHRoaXMuY2VsbFNpemU7XG4gICAgICBjb25zdCBwdWxzZSA9IDAuNSArIDAuNSAqIE1hdGguc2luKHRoaXMuc2ltVGltZVNlYyAqIDEyKTtcbiAgICAgIGcubGluZVN0eWxlKDQsIDB4ZmY0NzY5LCAwLjg1ICogcHVsc2UpO1xuICAgICAgZy5zdHJva2VDaXJjbGUoY3gsIGN5LCB0aGlzLmNlbGxTaXplICogMC40OCk7XG4gICAgfVxuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucGFydGljbGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5wYXJ0aWNsZXNbaV07XG4gICAgICBwLmxpZmUgLT0gZHQ7XG4gICAgICBpZiAocC5saWZlIDw9IDApIHtcbiAgICAgICAgdGhpcy5wYXJ0aWNsZXMuc3BsaWNlKGksIDEpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIGlmIChwLmtpbmQgPT09ICdjb25mZXR0aScpIHtcbiAgICAgICAgcC52eSArPSAzODAgKiBkdDtcbiAgICAgIH1cbiAgICAgIHAueCArPSBwLnZ4ICogZHQ7XG4gICAgICBwLnkgKz0gcC52eSAqIGR0O1xuICAgICAgcC5hbmdsZSArPSBwLnZBbmdsZSAqIGR0O1xuXG4gICAgICBjb25zdCBhbHBoYSA9IE1hdGgubWluKDEsIHAubGlmZSAvIChwLm1heExpZmUgKiAwLjQpKTtcbiAgICAgIGlmIChwLmtpbmQgPT09ICdsaW5lJykge1xuICAgICAgICBnLmxpbmVTdHlsZShNYXRoLm1heCgyLCBwLnNpemUgKiAwLjQ1KSwgcC5jb2xvciwgYWxwaGEgKiAwLjkpO1xuICAgICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgICBnLm1vdmVUbyhwLngsIHAueSk7XG4gICAgICAgIGcubGluZVRvKHAueCAtIE1hdGguY29zKHAuYW5nbGUpICogcC5zaXplICogMy4yLCBwLnkgLSBNYXRoLnNpbihwLmFuZ2xlKSAqIHAuc2l6ZSAqIDMuMik7XG4gICAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgICAgfSBlbHNlIGlmIChwLmtpbmQgPT09ICdjb25mZXR0aScpIHtcbiAgICAgICAgZy5maWxsU3R5bGUocC5jb2xvciwgYWxwaGEpO1xuICAgICAgICBnLmZpbGxSZWN0KHAueCAtIHAuc2l6ZSAvIDIsIHAueSAtIHAuc2l6ZSAqIDAuMzUsIHAuc2l6ZSwgcC5zaXplICogMC43KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGcuZmlsbFN0eWxlKHAuY29sb3IsIGFscGhhKTtcbiAgICAgICAgZy5maWxsQ2lyY2xlKHAueCwgcC55LCBwLnNpemUgKiAoMC41ICsgMC41ICogYWxwaGEpKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN5bmNVSSgpOiB2b2lkIHtcbiAgICBjb25zdCByZW1haW5pbmcgPSB0aGlzLmN1cnJlbnRMZXZlbC5zbmFrZXMuZmlsdGVyKChzKSA9PiAhcy5yZW1vdmVkKS5sZW5ndGg7XG4gICAgY29uc3QgdG90YWwgPSB0aGlzLmN1cnJlbnRMZXZlbC5zbmFrZXMubGVuZ3RoO1xuICAgIGNvbnN0IGhpbnRUZXh0ID0gdGhpcy5jdXJyZW50TGV2ZWwubWVjaGFuaWNIaW50cy5qb2luKCcgIFx1MDBCNyAgJyk7XG5cbiAgICB0aGlzLnVpLnN5bmNTdGF0ZSh7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgc2F2ZTogdGhpcy5zYXZlRGF0YSxcbiAgICAgIGxldmVsTnVtYmVyOiB0aGlzLmN1cnJlbnRMZXZlbC5sZXZlbE51bWJlcixcbiAgICAgIGlzQm9zczogdGhpcy5jdXJyZW50TGV2ZWwuaXNCb3NzLFxuICAgICAgYWN0aXZlVGhlbWU6IHRoaXMuY3VycmVudExldmVsLnRoZW1lLFxuICAgICAgcmVtYWluaW5nU25ha2VzOiByZW1haW5pbmcsXG4gICAgICB0b3RhbFNuYWtlczogdG90YWwsXG4gICAgICBoZWFydHM6IHRoaXMuaGVhcnRzLFxuICAgICAgY29tYm86IHRoaXMuY29tYm8sXG4gICAgICBhY3RpdmVUb29sOiB0aGlzLmFjdGl2ZVRvb2wsXG4gICAgICBtZWNoYW5pY0hpbnQ6IGhpbnRUZXh0LFxuICAgICAgc2hvd1pvb21Db250cm9sczogdGhpcy5jdXJyZW50TGV2ZWwud2lkdGggPj0gOCB8fCB0aGlzLnVzZXJab29tICE9PSAxLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSByZWdpc3RlckdhbWVIYW5kbGUoKTogdm9pZCB7XG4gICAgY29uc3QgaGFuZGxlOiBHYW1lSGFuZGxlID0ge1xuICAgICAgc3RhdGU6IHtcbiAgICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgICAgc2NvcmU6IHRoaXMuc2F2ZURhdGEuY29pbnMsXG4gICAgICAgIGxpdmVzOiB0aGlzLmhlYXJ0cyxcbiAgICAgICAgbGV2ZWw6IHRoaXMuY3VycmVudExldmVsLmxldmVsTnVtYmVyLFxuICAgICAgICByZW1haW5pbmdTbmFrZXM6IHRoaXMuY3VycmVudExldmVsLnNuYWtlcy5maWx0ZXIoKHMpID0+ICFzLnJlbW92ZWQpLmxlbmd0aCxcbiAgICAgICAgdG90YWxTbmFrZXM6IHRoaXMuY3VycmVudExldmVsLnNuYWtlcy5sZW5ndGgsXG4gICAgICAgIGNvbWJvOiB0aGlzLmNvbWJvLFxuICAgICAgICBjb2luczogdGhpcy5zYXZlRGF0YS5jb2lucyxcbiAgICAgICAgdGhlbWU6IHRoaXMuY3VycmVudExldmVsLnRoZW1lLFxuICAgICAgICBza2luOiB0aGlzLnNhdmVEYXRhLnNlbGVjdGVkU2tpbixcbiAgICAgICAgcGxheWVyOiB7XG4gICAgICAgICAgYWN0aXZlVG9vbDogdGhpcy5hY3RpdmVUb29sLFxuICAgICAgICAgIHNjYW5SZW1haW5pbmdTZWM6ICsodGhpcy5zY2FuUmVtYWluaW5nTXMgLyAxMDAwKS50b0ZpeGVkKDIpLFxuICAgICAgICAgIGJvYXJkV2lkdGg6IHRoaXMuY3VycmVudExldmVsLndpZHRoLFxuICAgICAgICAgIGJvYXJkSGVpZ2h0OiB0aGlzLmN1cnJlbnRMZXZlbC5oZWlnaHQsXG4gICAgICAgIH0sXG4gICAgICB9LFxuICAgICAgc2ltOiAoc2Vjb25kczogbnVtYmVyKSA9PiB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzIC8gKDEgLyA2MCkpKTtcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgdGhpcy5zdGVwU2ltdWxhdGlvbigxIC8gNjApO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgICAgcGF1c2U6ICgpID0+IHRoaXMuc2NlbmUucGF1c2UoKSxcbiAgICAgIHJlc3VtZTogKCkgPT4gdGhpcy5zY2VuZS5yZXN1bWUoKSxcbiAgICAgIGp1bXBUb0xldmVsOiAobHY6IG51bWJlcikgPT4gdGhpcy5sb2FkTGV2ZWwobHYsICdwbGF5aW5nJyksXG4gICAgICBnZXRTb2x2YWJsZVNuYWtlSWRzOiAoKSA9PlxuICAgICAgICBmaW5kQ2xlYXJhYmxlU25ha2VzKFxuICAgICAgICAgIHRoaXMuY3VycmVudExldmVsLnNuYWtlcyxcbiAgICAgICAgICB0aGlzLmN1cnJlbnRMZXZlbC53aWR0aCxcbiAgICAgICAgICB0aGlzLmN1cnJlbnRMZXZlbC5oZWlnaHRcbiAgICAgICAgKS5tYXAoKHMpID0+IHMuaWQpLFxuICAgICAgZ2V0U25ha2VzU25hcHNob3Q6ICgpID0+XG4gICAgICAgIHRoaXMuY3VycmVudExldmVsLnNuYWtlcy5tYXAoKHMpID0+ICh7XG4gICAgICAgICAgaWQ6IHMuaWQsXG4gICAgICAgICAgaWNlQ291bnQ6IHMuaWNlQ291bnQsXG4gICAgICAgICAgaXNLZXk6IHMuaXNLZXksXG4gICAgICAgICAgaXNMb2NrZWQ6IHMuaXNMb2NrZWQsXG4gICAgICAgICAgaXNNeXN0ZXJ5OiBzLmlzTXlzdGVyeSxcbiAgICAgICAgICBhbGFybVN0ZXBzOiBzLmFsYXJtU3RlcHMsXG4gICAgICAgICAgcmVtb3ZlZDogcy5yZW1vdmVkLFxuICAgICAgICB9KSksXG4gICAgICB0YXBTbmFrZTogKGlkOiBudW1iZXIpID0+IHRoaXMudGFwU25ha2UoaWQpLFxuICAgICAgdXNlUG93ZXJVcDogKHR5cGU6IFBvd2VyVXBUeXBlKSA9PiB0aGlzLnVzZVBvd2VyVXAodHlwZSksXG4gICAgICBzZXRUaGVtZTogKHRoZW1lOiBUaGVtZUlkIHwgJ2F1dG8nKSA9PiB0aGlzLnNldFRoZW1lKHRoZW1lKSxcbiAgICAgIHNldFNraW46IChza2luOiBTa2luSWQpID0+IHRoaXMuc2V0U2tpbihza2luKSxcbiAgICB9O1xuXG4gICAgLy8gS2VlcCBzdGF0ZSBnZXR0ZXIgZHluYW1pYyBzbyB3aW5kb3cuZ2FtZS5zdGF0ZSBhbHdheXMgcmVmbGVjdHMgbGl2ZSB2YWx1ZXNcbiAgICBPYmplY3QuZGVmaW5lUHJvcGVydHkoaGFuZGxlLCAnc3RhdGUnLCB7XG4gICAgICBnZXQ6ICgpID0+ICh7XG4gICAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICAgIHNjb3JlOiB0aGlzLnNhdmVEYXRhLmNvaW5zLFxuICAgICAgICBsaXZlczogdGhpcy5oZWFydHMsXG4gICAgICAgIGxldmVsOiB0aGlzLmN1cnJlbnRMZXZlbC5sZXZlbE51bWJlcixcbiAgICAgICAgcmVtYWluaW5nU25ha2VzOiB0aGlzLmN1cnJlbnRMZXZlbC5zbmFrZXMuZmlsdGVyKChzKSA9PiAhcy5yZW1vdmVkKS5sZW5ndGgsXG4gICAgICAgIHRvdGFsU25ha2VzOiB0aGlzLmN1cnJlbnRMZXZlbC5zbmFrZXMubGVuZ3RoLFxuICAgICAgICBjb21ibzogdGhpcy5jb21ibyxcbiAgICAgICAgY29pbnM6IHRoaXMuc2F2ZURhdGEuY29pbnMsXG4gICAgICAgIHRoZW1lOiB0aGlzLmN1cnJlbnRMZXZlbC50aGVtZSxcbiAgICAgICAgc2tpbjogdGhpcy5zYXZlRGF0YS5zZWxlY3RlZFNraW4sXG4gICAgICAgIHBsYXllcjoge1xuICAgICAgICAgIGFjdGl2ZVRvb2w6IHRoaXMuYWN0aXZlVG9vbCxcbiAgICAgICAgICBzY2FuUmVtYWluaW5nU2VjOiArKHRoaXMuc2NhblJlbWFpbmluZ01zIC8gMTAwMCkudG9GaXhlZCgyKSxcbiAgICAgICAgICBib2FyZFdpZHRoOiB0aGlzLmN1cnJlbnRMZXZlbC53aWR0aCxcbiAgICAgICAgICBib2FyZEhlaWdodDogdGhpcy5jdXJyZW50TGV2ZWwuaGVpZ2h0LFxuICAgICAgICB9LFxuICAgICAgfSksXG4gICAgfSk7XG5cbiAgICB3aW5kb3cuZ2FtZSA9IGhhbmRsZTtcbiAgfVxufVxuIiwgImltcG9ydCB7IENPTE9SX09SREVSLCBnZXRUaGVtZUZvckxldmVsIH0gZnJvbSAnLi9jb25zdGFudHMnO1xuaW1wb3J0IHsgRGlyZWN0aW9uLCBHcmlkUG9pbnQsIExldmVsQ29uZmlnLCBNYWNhcm9uQ29sb3IsIFNuYWtlRW50aXR5LCBUaGVtZUlkIH0gZnJvbSAnLi90eXBlcyc7XG5cbmZ1bmN0aW9uIG11bGJlcnJ5MzIoc2VlZDogbnVtYmVyKTogKCkgPT4gbnVtYmVyIHtcbiAgbGV0IGEgPSBzZWVkID4+PiAwO1xuICByZXR1cm4gZnVuY3Rpb24gKCkge1xuICAgIGEgfD0gMDtcbiAgICBhID0gKGEgKyAweDZkMmI3OWY1KSB8IDA7XG4gICAgbGV0IHQgPSBNYXRoLmltdWwoYSBeIChhID4+PiAxNSksIDEgfCBhKTtcbiAgICB0ID0gKHQgKyBNYXRoLmltdWwodCBeICh0ID4+PiA3KSwgNjEgfCB0KSkgXiB0O1xuICAgIHJldHVybiAoKHQgXiAodCA+Pj4gMTQpKSA+Pj4gMCkgLyA0Mjk0OTY3Mjk2O1xuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZGlyRGVsdGEoZGlyOiBEaXJlY3Rpb24pOiBHcmlkUG9pbnQge1xuICBzd2l0Y2ggKGRpcikge1xuICAgIGNhc2UgJ3VwJzpcbiAgICAgIHJldHVybiB7IHg6IDAsIHk6IC0xIH07XG4gICAgY2FzZSAnZG93bic6XG4gICAgICByZXR1cm4geyB4OiAwLCB5OiAxIH07XG4gICAgY2FzZSAnbGVmdCc6XG4gICAgICByZXR1cm4geyB4OiAtMSwgeTogMCB9O1xuICAgIGNhc2UgJ3JpZ2h0JzpcbiAgICAgIHJldHVybiB7IHg6IDEsIHk6IDAgfTtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0RXhpdFJheShoZWFkOiBHcmlkUG9pbnQsIGRpcjogRGlyZWN0aW9uLCB3aWR0aDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlcik6IEdyaWRQb2ludFtdIHtcbiAgY29uc3QgeyB4OiBkeCwgeTogZHkgfSA9IGRpckRlbHRhKGRpcik7XG4gIGNvbnN0IHJheTogR3JpZFBvaW50W10gPSBbXTtcbiAgbGV0IGN4ID0gaGVhZC54ICsgZHg7XG4gIGxldCBjeSA9IGhlYWQueSArIGR5O1xuICB3aGlsZSAoY3ggPj0gMCAmJiBjeCA8IHdpZHRoICYmIGN5ID49IDAgJiYgY3kgPCBoZWlnaHQpIHtcbiAgICByYXkucHVzaCh7IHg6IGN4LCB5OiBjeSB9KTtcbiAgICBjeCArPSBkeDtcbiAgICBjeSArPSBkeTtcbiAgfVxuICByZXR1cm4gcmF5O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0Rmlyc3RCbG9ja2VyKFxuICBzbmFrZTogU25ha2VFbnRpdHksXG4gIHNuYWtlczogU25ha2VFbnRpdHlbXSxcbiAgd2lkdGg6IG51bWJlcixcbiAgaGVpZ2h0OiBudW1iZXJcbik6IHsgYmxvY2tlcjogU25ha2VFbnRpdHkgfCBudWxsOyBzdG9wQ2VsbDogR3JpZFBvaW50OyBzdGVwczogbnVtYmVyIH0ge1xuICBjb25zdCBvY2N1cGllZCA9IG5ldyBNYXA8c3RyaW5nLCBTbmFrZUVudGl0eT4oKTtcbiAgZm9yIChjb25zdCBzIG9mIHNuYWtlcykge1xuICAgIGlmIChzLnJlbW92ZWQgfHwgcy5pZCA9PT0gc25ha2UuaWQpIGNvbnRpbnVlO1xuICAgIGZvciAoY29uc3QgYyBvZiBzLmNlbGxzKSB7XG4gICAgICBvY2N1cGllZC5zZXQoYCR7Yy54fSwke2MueX1gLCBzKTtcbiAgICB9XG4gIH1cbiAgY29uc3Qgb3duU2V0ID0gbmV3IFNldDxzdHJpbmc+KHNuYWtlLmNlbGxzLnNsaWNlKDEpLm1hcCgoYykgPT4gYCR7Yy54fSwke2MueX1gKSk7XG4gIGNvbnN0IHsgeDogZHgsIHk6IGR5IH0gPSBkaXJEZWx0YShzbmFrZS5kaXIpO1xuICBjb25zdCBoZWFkID0gc25ha2UuY2VsbHNbMF07XG4gIGxldCBjeCA9IGhlYWQueCArIGR4O1xuICBsZXQgY3kgPSBoZWFkLnkgKyBkeTtcbiAgbGV0IHN0ZXBzID0gMDtcblxuICB3aGlsZSAoY3ggPj0gMCAmJiBjeCA8IHdpZHRoICYmIGN5ID49IDAgJiYgY3kgPCBoZWlnaHQpIHtcbiAgICBjb25zdCBrZXkgPSBgJHtjeH0sJHtjeX1gO1xuICAgIGNvbnN0IGhpdCA9IG9jY3VwaWVkLmdldChrZXkpO1xuICAgIGlmIChoaXQpIHtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIGJsb2NrZXI6IGhpdCxcbiAgICAgICAgc3RvcENlbGw6IHsgeDogY3ggLSBkeCwgeTogY3kgLSBkeSB9LFxuICAgICAgICBzdGVwcyxcbiAgICAgIH07XG4gICAgfVxuICAgIGlmIChvd25TZXQuaGFzKGtleSkpIHtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIGJsb2NrZXI6IHNuYWtlLFxuICAgICAgICBzdG9wQ2VsbDogeyB4OiBjeCAtIGR4LCB5OiBjeSAtIGR5IH0sXG4gICAgICAgIHN0ZXBzLFxuICAgICAgfTtcbiAgICB9XG4gICAgc3RlcHMrKztcbiAgICBjeCArPSBkeDtcbiAgICBjeSArPSBkeTtcbiAgfVxuXG4gIHJldHVybiB7IGJsb2NrZXI6IG51bGwsIHN0b3BDZWxsOiB7IHg6IGN4LCB5OiBjeSB9LCBzdGVwcyB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gaXNTbmFrZVVubG9ja2FibGUoc25ha2U6IFNuYWtlRW50aXR5LCBzbmFrZXM6IFNuYWtlRW50aXR5W10pOiBib29sZWFuIHtcbiAgaWYgKHNuYWtlLnJlbW92ZWQpIHJldHVybiBmYWxzZTtcbiAgaWYgKHNuYWtlLmljZUNvdW50ID4gMCkgcmV0dXJuIGZhbHNlO1xuICBpZiAoc25ha2UuaXNMb2NrZWQpIHtcbiAgICBjb25zdCBhbnlLZXlSZW1haW5pbmcgPSBzbmFrZXMuc29tZSgocykgPT4gIXMucmVtb3ZlZCAmJiBzLmlzS2V5KTtcbiAgICBpZiAoYW55S2V5UmVtYWluaW5nKSByZXR1cm4gZmFsc2U7XG4gIH1cbiAgcmV0dXJuIHRydWU7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBpc1NuYWtlQ2xlYXJhYmxlKFxuICBzbmFrZTogU25ha2VFbnRpdHksXG4gIHNuYWtlczogU25ha2VFbnRpdHlbXSxcbiAgd2lkdGg6IG51bWJlcixcbiAgaGVpZ2h0OiBudW1iZXJcbik6IGJvb2xlYW4ge1xuICBpZiAoIWlzU25ha2VVbmxvY2thYmxlKHNuYWtlLCBzbmFrZXMpKSByZXR1cm4gZmFsc2U7XG4gIGNvbnN0IHsgYmxvY2tlciB9ID0gZ2V0Rmlyc3RCbG9ja2VyKHNuYWtlLCBzbmFrZXMsIHdpZHRoLCBoZWlnaHQpO1xuICByZXR1cm4gYmxvY2tlciA9PT0gbnVsbDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGZpbmRDbGVhcmFibGVTbmFrZXMoc25ha2VzOiBTbmFrZUVudGl0eVtdLCB3aWR0aDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlcik6IFNuYWtlRW50aXR5W10ge1xuICByZXR1cm4gc25ha2VzLmZpbHRlcigocykgPT4gaXNTbmFrZUNsZWFyYWJsZShzLCBzbmFrZXMsIHdpZHRoLCBoZWlnaHQpKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldEJvYXJkU3BlYyhsZXZlbE51bWJlcjogbnVtYmVyKToge1xuICB3aWR0aDogbnVtYmVyO1xuICBoZWlnaHQ6IG51bWJlcjtcbiAgdGFyZ2V0RmlsbDogbnVtYmVyO1xuICBtaW5MZW46IG51bWJlcjtcbiAgbWF4TGVuOiBudW1iZXI7XG4gIGlzQm9zczogYm9vbGVhbjtcbiAgdGllckxhYmVsOiBzdHJpbmc7XG59IHtcbiAgaWYgKGxldmVsTnVtYmVyIDw9IDMpIHtcbiAgICByZXR1cm4ge1xuICAgICAgd2lkdGg6IDYsXG4gICAgICBoZWlnaHQ6IDgsXG4gICAgICB0YXJnZXRGaWxsOiAwLjQ0LFxuICAgICAgbWluTGVuOiAyLFxuICAgICAgbWF4TGVuOiA0LFxuICAgICAgaXNCb3NzOiBmYWxzZSxcbiAgICAgIHRpZXJMYWJlbDogJ1x1NjVCMFx1NjI0Qlx1NjU1OVx1NUI2NicsXG4gICAgfTtcbiAgfVxuXG4gIGxldCB3aWR0aCA9IDY7XG4gIGxldCBoZWlnaHQgPSA4O1xuICBsZXQgY2hhcHRlckJvbnVzID0gMDtcbiAgaWYgKGxldmVsTnVtYmVyID49IDYgJiYgbGV2ZWxOdW1iZXIgPD0gMTkpIHtcbiAgICB3aWR0aCA9IDg7XG4gICAgaGVpZ2h0ID0gMTI7XG4gICAgY2hhcHRlckJvbnVzID0gMC4wMjtcbiAgfSBlbHNlIGlmIChsZXZlbE51bWJlciA+PSAyMCAmJiBsZXZlbE51bWJlciA8PSA0NCkge1xuICAgIHdpZHRoID0gMTA7XG4gICAgaGVpZ2h0ID0gMTQ7XG4gICAgY2hhcHRlckJvbnVzID0gMC4wNDtcbiAgfSBlbHNlIGlmIChsZXZlbE51bWJlciA+PSA0NSkge1xuICAgIHdpZHRoID0gMTI7XG4gICAgaGVpZ2h0ID0gMTY7XG4gICAgY2hhcHRlckJvbnVzID0gMC4wNjtcbiAgfVxuXG4gIGNvbnN0IG1vZCA9ICgobGV2ZWxOdW1iZXIgLSAxKSAlIDUpICsgMTsgLy8gMS4uNVxuICBjb25zdCBpc0Jvc3MgPSBtb2QgPT09IDU7XG4gIGNvbnN0IGxlbkJ1bXAgPSBsZXZlbE51bWJlciA+PSAyMCA/IDEgOiAwO1xuXG4gIGlmIChtb2QgPT09IDEgfHwgbW9kID09PSAyKSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHdpZHRoLFxuICAgICAgaGVpZ2h0LFxuICAgICAgdGFyZ2V0RmlsbDogTWF0aC5taW4oMC43MiwgMC42MiArIGNoYXB0ZXJCb251cyksXG4gICAgICBtaW5MZW46IDIgKyAobGV2ZWxOdW1iZXIgPj0gMzUgPyAxIDogMCksXG4gICAgICBtYXhMZW46IDQgKyBsZW5CdW1wLFxuICAgICAgaXNCb3NzOiBmYWxzZSxcbiAgICAgIHRpZXJMYWJlbDogJ1x1OEY3Qlx1Njc3RVx1ODlFM1x1NTM4QicsXG4gICAgfTtcbiAgfVxuICBpZiAobW9kID09PSAzIHx8IG1vZCA9PT0gNCkge1xuICAgIHJldHVybiB7XG4gICAgICB3aWR0aCxcbiAgICAgIGhlaWdodCxcbiAgICAgIHRhcmdldEZpbGw6IE1hdGgubWluKDAuODIsIDAuNzQgKyBjaGFwdGVyQm9udXMpLFxuICAgICAgbWluTGVuOiAzLFxuICAgICAgbWF4TGVuOiA1ICsgbGVuQnVtcCxcbiAgICAgIGlzQm9zczogZmFsc2UsXG4gICAgICB0aWVyTGFiZWw6ICdcdTY4MDdcdTUxQzZcdTYwMURcdTgwMDMnLFxuICAgIH07XG4gIH1cbiAgcmV0dXJuIHtcbiAgICB3aWR0aCxcbiAgICBoZWlnaHQsXG4gICAgdGFyZ2V0RmlsbDogTWF0aC5taW4oMC45LCAwLjg0ICsgY2hhcHRlckJvbnVzKSxcbiAgICBtaW5MZW46IDMsXG4gICAgbWF4TGVuOiA2ICsgbGVuQnVtcCxcbiAgICBpc0Jvc3M6IHRydWUsXG4gICAgdGllckxhYmVsOiAnQm9zcyBcdTYzMTFcdTYyMTgnLFxuICB9O1xufVxuXG5mdW5jdGlvbiBtYWtlU25ha2UoXG4gIGlkOiBudW1iZXIsXG4gIGNlbGxzOiBHcmlkUG9pbnRbXSxcbiAgZGlyOiBEaXJlY3Rpb24sXG4gIGNvbG9yOiBNYWNhcm9uQ29sb3IsXG4gIG9wdHM/OiBQYXJ0aWFsPFBpY2s8U25ha2VFbnRpdHksICdpY2VDb3VudCcgfCAnaXNLZXknIHwgJ2lzTG9ja2VkJyB8ICdpc015c3RlcnknIHwgJ2FsYXJtU3RlcHMnIHwgJ2FsYXJtTWF4Jz4+XG4pOiBTbmFrZUVudGl0eSB7XG4gIHJldHVybiB7XG4gICAgaWQsXG4gICAgY2VsbHMsXG4gICAgZGlyLFxuICAgIGNvbG9yLFxuICAgIGljZUNvdW50OiBvcHRzPy5pY2VDb3VudCA/PyAwLFxuICAgIGlzS2V5OiBvcHRzPy5pc0tleSA/PyBmYWxzZSxcbiAgICBpc0xvY2tlZDogb3B0cz8uaXNMb2NrZWQgPz8gZmFsc2UsXG4gICAgaXNNeXN0ZXJ5OiBvcHRzPy5pc015c3RlcnkgPz8gZmFsc2UsXG4gICAgYWxhcm1TdGVwczogb3B0cz8uYWxhcm1TdGVwcyA/PyBudWxsLFxuICAgIGFsYXJtTWF4OiBvcHRzPy5hbGFybU1heCA/PyAwLFxuICAgIHJlbW92ZWQ6IGZhbHNlLFxuICB9O1xufVxuXG5mdW5jdGlvbiBidWlsZEhhbmRjcmFmdGVkTGV2ZWwobGV2ZWxOdW1iZXI6IG51bWJlciwgdGhlbWU6IFRoZW1lSWQpOiBMZXZlbENvbmZpZyB8IG51bGwge1xuICBpZiAobGV2ZWxOdW1iZXIgPT09IDEpIHtcbiAgICBjb25zdCBzbmFrZXM6IFNuYWtlRW50aXR5W10gPSBbXG4gICAgICBtYWtlU25ha2UoMSwgW3sgeDogMywgeTogMSB9LCB7IHg6IDIsIHk6IDEgfSwgeyB4OiAxLCB5OiAxIH1dLCAncmlnaHQnLCAncGluaycpLFxuICAgICAgbWFrZVNuYWtlKDIsIFt7IHg6IDIsIHk6IDIgfSwgeyB4OiAyLCB5OiAzIH0sIHsgeDogMiwgeTogNCB9LCB7IHg6IDMsIHk6IDQgfV0sICd1cCcsICd5ZWxsb3cnKSxcbiAgICAgIG1ha2VTbmFrZSgzLCBbeyB4OiA0LCB5OiA0IH0sIHsgeDogNCwgeTogNSB9LCB7IHg6IDMsIHk6IDUgfSwgeyB4OiAyLCB5OiA1IH1dLCAndXAnLCAnZ3JlZW4nKSxcbiAgICAgIG1ha2VTbmFrZSg0LCBbeyB4OiAxLCB5OiA2IH0sIHsgeDogMiwgeTogNiB9LCB7IHg6IDMsIHk6IDYgfSwgeyB4OiA0LCB5OiA2IH1dLCAnbGVmdCcsICdwdXJwbGUnKSxcbiAgICBdO1xuICAgIHJldHVybiB7XG4gICAgICBsZXZlbE51bWJlcjogMSxcbiAgICAgIHdpZHRoOiA2LFxuICAgICAgaGVpZ2h0OiA4LFxuICAgICAgaXNCb3NzOiBmYWxzZSxcbiAgICAgIHRoZW1lLFxuICAgICAgc25ha2VzLFxuICAgICAgc29sdXRpb25PcmRlcjogWzEsIDQsIDIsIDNdLFxuICAgICAgbWVjaGFuaWNIaW50czogWydcdTcwQjlcdTUxRkJcdTVDMEZcdTg2QzdcdUZGMENcdTVCODNcdTRGMUFcdTZDQkZcdTc3NDBcdTg2QzdcdTU5MzRcdTY1QjlcdTU0MTFcdTZFRDFcdTUxRkFcdTY4Q0JcdTc2RDhcdUZGMDEnXSxcbiAgICB9O1xuICB9XG5cbiAgaWYgKGxldmVsTnVtYmVyID09PSAyKSB7XG4gICAgY29uc3QgY2xlYW5TbmFrZXM6IFNuYWtlRW50aXR5W10gPSBbXG4gICAgICBtYWtlU25ha2UoMSwgW3sgeDogMSwgeTogMSB9LCB7IHg6IDIsIHk6IDEgfSwgeyB4OiAyLCB5OiAyIH1dLCAnbGVmdCcsICdwaW5rJyksXG4gICAgICBtYWtlU25ha2UoMiwgW3sgeDogNCwgeTogMSB9LCB7IHg6IDQsIHk6IDIgfSwgeyB4OiAzLCB5OiAyIH0sIHsgeDogMywgeTogMyB9XSwgJ3VwJywgJ3llbGxvdycpLFxuICAgICAgbWFrZVNuYWtlKDMsIFt7IHg6IDEsIHk6IDMgfSwgeyB4OiAxLCB5OiA0IH0sIHsgeDogMiwgeTogNCB9XSwgJ3VwJywgJ2dyZWVuJyksXG4gICAgICBtYWtlU25ha2UoNCwgW3sgeDogNCwgeTogNCB9LCB7IHg6IDMsIHk6IDQgfSwgeyB4OiAzLCB5OiA1IH0sIHsgeDogMywgeTogNiB9XSwgJ3JpZ2h0JywgJ3B1cnBsZScpLFxuICAgICAgbWFrZVNuYWtlKDUsIFt7IHg6IDEsIHk6IDYgfSwgeyB4OiAxLCB5OiA1IH0sIHsgeDogMiwgeTogNSB9LCB7IHg6IDIsIHk6IDYgfV0sICdkb3duJywgJ29yYW5nZScpLFxuICAgICAgbWFrZVNuYWtlKDYsIFt7IHg6IDUsIHk6IDUgfSwgeyB4OiA1LCB5OiA2IH0sIHsgeDogNCwgeTogNiB9XSwgJ3VwJywgJ3BpbmsnKSxcbiAgICBdO1xuICAgIHJldHVybiB7XG4gICAgICBsZXZlbE51bWJlcjogMixcbiAgICAgIHdpZHRoOiA2LFxuICAgICAgaGVpZ2h0OiA4LFxuICAgICAgaXNCb3NzOiBmYWxzZSxcbiAgICAgIHRoZW1lLFxuICAgICAgc25ha2VzOiBjbGVhblNuYWtlcyxcbiAgICAgIHNvbHV0aW9uT3JkZXI6IFsxLCAyLCAzLCA0LCA1LCA2XSxcbiAgICAgIG1lY2hhbmljSGludHM6IFsnXHU1RjJGXHU2Mjk4XHU3Njg0XHU1QzBGXHU4NkM3XHU0RTVGXHU0RjFBXHU2Q0JGXHU3NzQwXHU4NkM3XHU1OTM0XHU2NzFEXHU1NDExXHU3NkY0XHU4ODRDXHU2RUQxXHU1MUZBXHU1NEU2XHVGRjAxJ10sXG4gICAgfTtcbiAgfVxuXG4gIGlmIChsZXZlbE51bWJlciA9PT0gMykge1xuICAgIGNvbnN0IGwzU25ha2VzOiBTbmFrZUVudGl0eVtdID0gW1xuICAgICAgbWFrZVNuYWtlKDEsIFt7IHg6IDIsIHk6IDAgfSwgeyB4OiAzLCB5OiAwIH0sIHsgeDogMywgeTogMSB9XSwgJ2xlZnQnLCAneWVsbG93JyksXG4gICAgICBtYWtlU25ha2UoMiwgW3sgeDogMiwgeTogMiB9LCB7IHg6IDIsIHk6IDMgfSwgeyB4OiAxLCB5OiAzIH0sIHsgeDogMSwgeTogNCB9XSwgJ3VwJywgJ3BpbmsnKSxcbiAgICAgIG1ha2VTbmFrZSgzLCBbeyB4OiA0LCB5OiAyIH0sIHsgeDogNCwgeTogMyB9LCB7IHg6IDMsIHk6IDMgfSwgeyB4OiAzLCB5OiA0IH1dLCAndXAnLCAnZ3JlZW4nKSxcbiAgICAgIG1ha2VTbmFrZSg0LCBbeyB4OiAwLCB5OiAyIH0sIHsgeDogMCwgeTogMyB9LCB7IHg6IDAsIHk6IDQgfSwgeyB4OiAwLCB5OiA1IH1dLCAndXAnLCAncHVycGxlJyksXG4gICAgICBtYWtlU25ha2UoNSwgW3sgeDogNCwgeTogNSB9LCB7IHg6IDMsIHk6IDUgfSwgeyB4OiAyLCB5OiA1IH0sIHsgeDogMSwgeTogNSB9XSwgJ3JpZ2h0JywgJ29yYW5nZScpLFxuICAgICAgbWFrZVNuYWtlKDYsIFt7IHg6IDIsIHk6IDYgfSwgeyB4OiAzLCB5OiA2IH0sIHsgeDogNCwgeTogNiB9LCB7IHg6IDUsIHk6IDYgfV0sICdsZWZ0JywgJ3BpbmsnKSxcbiAgICAgIG1ha2VTbmFrZSg3LCBbeyB4OiA1LCB5OiAyIH0sIHsgeDogNSwgeTogMyB9LCB7IHg6IDUsIHk6IDQgfSwgeyB4OiA1LCB5OiA1IH1dLCAndXAnLCAneWVsbG93JyksXG4gICAgXTtcbiAgICByZXR1cm4ge1xuICAgICAgbGV2ZWxOdW1iZXI6IDMsXG4gICAgICB3aWR0aDogNixcbiAgICAgIGhlaWdodDogOCxcbiAgICAgIGlzQm9zczogZmFsc2UsXG4gICAgICB0aGVtZSxcbiAgICAgIHNuYWtlczogbDNTbmFrZXMsXG4gICAgICBzb2x1dGlvbk9yZGVyOiBbMSwgNCwgMiwgMywgNywgNSwgNl0sXG4gICAgICBtZWNoYW5pY0hpbnRzOiBbJ1x1ODlDMlx1NUJERlx1OTYzQlx1NjMyMVx1NTE3M1x1N0NGQlx1RkYwQ1x1NTE0OFx1OTAwMVx1OEQ3MFx1NjMyMVx1NTcyOFx1NTI0RFx1OTc2Mlx1NzY4NFx1NUMwRlx1ODZDN1x1RkYwMSddLFxuICAgIH07XG4gIH1cblxuICAvLyBMZXZlbCA1OiA2eDggRmlyc3QgQm9zcyBcdTIwMTQgdGlnaHQgc3BpcmFsIGNhc2NhZGUgKG9ubHkgMiBpbml0aWFsIGV4aXRzLCA3LXN0ZXAgc3BpcmFsIGNoYWluKVxuICBpZiAobGV2ZWxOdW1iZXIgPT09IDUpIHtcbiAgICBjb25zdCBsNVNuYWtlczogU25ha2VFbnRpdHlbXSA9IFtcbiAgICAgIG1ha2VTbmFrZSgxLCBbeyB4OiAxLCB5OiAwIH0sIHsgeDogMiwgeTogMCB9LCB7IHg6IDMsIHk6IDAgfSwgeyB4OiA0LCB5OiAwIH1dLCAnbGVmdCcsICdwaW5rJyksXG4gICAgICBtYWtlU25ha2UoMiwgW3sgeDogMSwgeTogMSB9LCB7IHg6IDEsIHk6IDIgfSwgeyB4OiAwLCB5OiAyIH0sIHsgeDogMCwgeTogMSB9XSwgJ3VwJywgJ3B1cnBsZScpLFxuICAgICAgbWFrZVNuYWtlKDMsIFt7IHg6IDAsIHk6IDcgfSwgeyB4OiAwLCB5OiA2IH0sIHsgeDogMCwgeTogNSB9XSwgJ2Rvd24nLCAneWVsbG93JyksXG4gICAgICBtYWtlU25ha2UoNCwgW3sgeDogMCwgeTogNCB9LCB7IHg6IDAsIHk6IDMgfSwgeyB4OiAxLCB5OiAzIH0sIHsgeDogMSwgeTogNCB9XSwgJ2Rvd24nLCAncGluaycpLFxuICAgICAgbWFrZVNuYWtlKDUsIFt7IHg6IDEsIHk6IDUgfSwgeyB4OiAxLCB5OiA2IH0sIHsgeDogMSwgeTogNyB9LCB7IHg6IDIsIHk6IDcgfSwgeyB4OiAzLCB5OiA3IH1dLCAndXAnLCAnb3JhbmdlJyksXG4gICAgICBtYWtlU25ha2UoNiwgW3sgeDogMywgeTogNiB9LCB7IHg6IDQsIHk6IDYgfSwgeyB4OiA1LCB5OiA2IH0sIHsgeDogNSwgeTogNyB9XSwgJ2xlZnQnLCAnZ3JlZW4nKSxcbiAgICAgIG1ha2VTbmFrZSg3LCBbeyB4OiA1LCB5OiA0IH0sIHsgeDogNSwgeTogMyB9LCB7IHg6IDUsIHk6IDIgfSwgeyB4OiA1LCB5OiAxIH0sIHsgeDogNSwgeTogMCB9XSwgJ2Rvd24nLCAneWVsbG93JyksXG4gICAgICBtYWtlU25ha2UoOCwgW3sgeDogNCwgeTogMSB9LCB7IHg6IDMsIHk6IDEgfSwgeyB4OiAyLCB5OiAxIH0sIHsgeDogMiwgeTogMiB9XSwgJ3JpZ2h0JywgJ3BpbmsnKSxcbiAgICAgIG1ha2VTbmFrZShcbiAgICAgICAgOSxcbiAgICAgICAgW1xuICAgICAgICAgIHsgeDogMiwgeTogMyB9LFxuICAgICAgICAgIHsgeDogMiwgeTogNCB9LFxuICAgICAgICAgIHsgeDogMywgeTogNCB9LFxuICAgICAgICAgIHsgeDogMywgeTogNSB9LFxuICAgICAgICAgIHsgeDogNCwgeTogNSB9LFxuICAgICAgICAgIHsgeDogNCwgeTogNCB9LFxuICAgICAgICAgIHsgeDogNCwgeTogMyB9LFxuICAgICAgICBdLFxuICAgICAgICAndXAnLFxuICAgICAgICAncHVycGxlJ1xuICAgICAgKSxcbiAgICBdO1xuICAgIHJldHVybiB7XG4gICAgICBsZXZlbE51bWJlcjogNSxcbiAgICAgIHdpZHRoOiA2LFxuICAgICAgaGVpZ2h0OiA4LFxuICAgICAgaXNCb3NzOiB0cnVlLFxuICAgICAgdGhlbWUsXG4gICAgICBzbmFrZXM6IGw1U25ha2VzLFxuICAgICAgc29sdXRpb25PcmRlcjogWzEsIDIsIDMsIDQsIDUsIDYsIDcsIDgsIDldLFxuICAgICAgbWVjaGFuaWNIaW50czogWydcdUQ4M0RcdUREMjUgXHU1NkRFXHU2NUNCIEJvc3MgXHU1MTczXHVGRjFBXHU2Q0JGXHU3NzQwXHU4N0JBXHU2NUNCXHU3RjNBXHU1M0UzXHU2MkJEXHU0RTFEXHU1MjY1XHU4MzI3XHVGRjBDXHU0RTAwXHU2QjY1XHU2QjY1XHU4OUUzXHU1RjAwXHU1MzA1XHU1NkY0XHU1NzA4XHVGRjAxJ10sXG4gICAgfTtcbiAgfVxuXG4gIC8vIExldmVsIDg6IDh4MTIgRnJvemVuIFNuYWtlIEludHJvIFx1MjAxNCBpY2UgZ2F0ZWtlZXBlciBibG9ja3MgdGhlIGlubmVyIGNsdXN0ZXJcbiAgaWYgKGxldmVsTnVtYmVyID09PSA4KSB7XG4gICAgY29uc3QgbDhTbmFrZXM6IFNuYWtlRW50aXR5W10gPSBbXG4gICAgICBtYWtlU25ha2UoMSwgW3sgeDogMSwgeTogMCB9LCB7IHg6IDIsIHk6IDAgfSwgeyB4OiAzLCB5OiAwIH0sIHsgeDogMywgeTogMSB9XSwgJ2xlZnQnLCAncGluaycpLFxuICAgICAgbWFrZVNuYWtlKDIsIFt7IHg6IDYsIHk6IDEgfSwgeyB4OiA2LCB5OiAyIH0sIHsgeDogNiwgeTogMyB9LCB7IHg6IDcsIHk6IDMgfV0sICd1cCcsICd5ZWxsb3cnKSxcbiAgICAgIG1ha2VTbmFrZShcbiAgICAgICAgMyxcbiAgICAgICAgW3sgeDogMiwgeTogMiB9LCB7IHg6IDMsIHk6IDIgfSwgeyB4OiA0LCB5OiAyIH0sIHsgeDogNSwgeTogMiB9XSxcbiAgICAgICAgJ2xlZnQnLFxuICAgICAgICAncHVycGxlJyxcbiAgICAgICAgeyBpY2VDb3VudDogMiB9XG4gICAgICApLFxuICAgICAgbWFrZVNuYWtlKDQsIFt7IHg6IDIsIHk6IDQgfSwgeyB4OiAyLCB5OiA1IH0sIHsgeDogMSwgeTogNSB9LCB7IHg6IDEsIHk6IDYgfV0sICd1cCcsICdncmVlbicpLFxuICAgICAgbWFrZVNuYWtlKDUsIFt7IHg6IDQsIHk6IDQgfSwgeyB4OiA0LCB5OiA1IH0sIHsgeDogNSwgeTogNSB9LCB7IHg6IDUsIHk6IDYgfV0sICd1cCcsICdvcmFuZ2UnKSxcbiAgICAgIG1ha2VTbmFrZSg2LCBbeyB4OiA1LCB5OiAzIH0sIHsgeDogNSwgeTogNCB9LCB7IHg6IDYsIHk6IDQgfSwgeyB4OiA3LCB5OiA0IH1dLCAndXAnLCAncGluaycpLFxuICAgICAgbWFrZVNuYWtlKDcsIFt7IHg6IDEsIHk6IDcgfSwgeyB4OiAyLCB5OiA3IH0sIHsgeDogMywgeTogNyB9LCB7IHg6IDMsIHk6IDggfV0sICd1cCcsICd5ZWxsb3cnKSxcbiAgICAgIG1ha2VTbmFrZSg4LCBbeyB4OiA1LCB5OiA3IH0sIHsgeDogNCwgeTogNyB9LCB7IHg6IDQsIHk6IDggfSwgeyB4OiA0LCB5OiA5IH1dLCAndXAnLCAncHVycGxlJyksXG4gICAgICBtYWtlU25ha2UoMTQsIFt7IHg6IDAsIHk6IDQgfSwgeyB4OiAwLCB5OiA1IH0sIHsgeDogMCwgeTogNiB9LCB7IHg6IDAsIHk6IDcgfV0sICdyaWdodCcsICdncmVlbicpLFxuICAgICAgbWFrZVNuYWtlKDksIFt7IHg6IDAsIHk6IDggfSwgeyB4OiAwLCB5OiA5IH0sIHsgeDogMSwgeTogOSB9LCB7IHg6IDIsIHk6IDkgfV0sICd1cCcsICdvcmFuZ2UnKSxcbiAgICAgIG1ha2VTbmFrZSgxMCwgW3sgeDogNiwgeTogOCB9LCB7IHg6IDYsIHk6IDkgfSwgeyB4OiA3LCB5OiA5IH0sIHsgeDogNywgeTogOCB9XSwgJ2xlZnQnLCAncGluaycpLFxuICAgICAgbWFrZVNuYWtlKDExLCBbeyB4OiAzLCB5OiAxMCB9LCB7IHg6IDQsIHk6IDEwIH0sIHsgeDogNSwgeTogMTAgfSwgeyB4OiA1LCB5OiAxMSB9XSwgJ3VwJywgJ3llbGxvdycpLFxuICAgICAgbWFrZVNuYWtlKDEyLCBbeyB4OiAyLCB5OiAxMCB9LCB7IHg6IDEsIHk6IDEwIH0sIHsgeDogMSwgeTogMTEgfSwgeyB4OiAyLCB5OiAxMSB9XSwgJ3JpZ2h0JywgJ2dyZWVuJyksXG4gICAgICBtYWtlU25ha2UoMTMsIFt7IHg6IDYsIHk6IDYgfSwgeyB4OiA3LCB5OiA2IH0sIHsgeDogNywgeTogNyB9LCB7IHg6IDYsIHk6IDcgfV0sICdsZWZ0JywgJ3B1cnBsZScpLFxuICAgIF07XG4gICAgcmV0dXJuIHtcbiAgICAgIGxldmVsTnVtYmVyOiA4LFxuICAgICAgd2lkdGg6IDgsXG4gICAgICBoZWlnaHQ6IDEyLFxuICAgICAgaXNCb3NzOiBmYWxzZSxcbiAgICAgIHRoZW1lLFxuICAgICAgc25ha2VzOiBsOFNuYWtlcyxcbiAgICAgIHNvbHV0aW9uT3JkZXI6IFsxLCAyLCAzLCA0LCA1LCA2LCA3LCA4LCAxNCwgOSwgMTAsIDExLCAxMiwgMTNdLFxuICAgICAgbWVjaGFuaWNIaW50czogWydcdTI3NDRcdUZFMEYgXHU1MUIwXHU1MUJCXHU1QzBGXHU4NkM3XHU3NjdCXHU1NzNBXHVGRjFBXHU1MTQ4XHU5MDAxXHU4RDcwIDIgXHU2NzYxXHU1OTE2XHU1NkY0XHU1QzBGXHU4NkM3XHVGRjBDXHU4NzhEXHU1MzE2XHU1MUIwXHU1NzU3XHU1NDBFXHU2MjREXHU4MEZEXHU3MEI5XHU1MUZCXHU1QjgzXHVGRjAxJ10sXG4gICAgfTtcbiAgfVxuXG4gIC8vIExldmVsIDE2OiA4eDEyIEtleSAmIExvY2sgSW50cm8gXHUyMDE0IGZyZWUgdGhlIGd1YXJkZWQgS2V5IFNuYWtlIHRvIHVubG9jayB0aGUgZ2F0ZWtlZXBlciFcbiAgaWYgKGxldmVsTnVtYmVyID09PSAxNikge1xuICAgIGNvbnN0IGwxNlNuYWtlczogU25ha2VFbnRpdHlbXSA9IFtcbiAgICAgIG1ha2VTbmFrZSgxLCBbeyB4OiAwLCB5OiAwIH0sIHsgeDogMCwgeTogMSB9LCB7IHg6IDAsIHk6IDIgfSwgeyB4OiAwLCB5OiAzIH1dLCAnbGVmdCcsICdncmVlbicpLFxuICAgICAgbWFrZVNuYWtlKDIsIFt7IHg6IDEsIHk6IDIgfSwgeyB4OiAxLCB5OiAxIH0sIHsgeDogMSwgeTogMCB9LCB7IHg6IDIsIHk6IDAgfV0sICdsZWZ0JywgJ3BpbmsnKSxcbiAgICAgIG1ha2VTbmFrZShcbiAgICAgICAgMyxcbiAgICAgICAgW3sgeDogMiwgeTogMSB9LCB7IHg6IDMsIHk6IDEgfSwgeyB4OiA0LCB5OiAxIH0sIHsgeDogNCwgeTogMCB9XSxcbiAgICAgICAgJ2xlZnQnLFxuICAgICAgICAneWVsbG93JyxcbiAgICAgICAgeyBpc0tleTogdHJ1ZSB9XG4gICAgICApLFxuICAgICAgbWFrZVNuYWtlKFxuICAgICAgICA0LFxuICAgICAgICBbeyB4OiA2LCB5OiAzIH0sIHsgeDogNSwgeTogMyB9LCB7IHg6IDQsIHk6IDMgfSwgeyB4OiAzLCB5OiAzIH1dLFxuICAgICAgICAncmlnaHQnLFxuICAgICAgICAncHVycGxlJyxcbiAgICAgICAgeyBpc0xvY2tlZDogdHJ1ZSB9XG4gICAgICApLFxuICAgICAgbWFrZVNuYWtlKDUsIFt7IHg6IDMsIHk6IDQgfSwgeyB4OiAzLCB5OiA1IH0sIHsgeDogMiwgeTogNSB9LCB7IHg6IDIsIHk6IDQgfV0sICd1cCcsICdvcmFuZ2UnKSxcbiAgICAgIG1ha2VTbmFrZSg2LCBbeyB4OiA1LCB5OiA0IH0sIHsgeDogNSwgeTogNSB9LCB7IHg6IDQsIHk6IDUgfSwgeyB4OiA0LCB5OiA2IH1dLCAndXAnLCAncGluaycpLFxuICAgICAgbWFrZVNuYWtlKDcsIFt7IHg6IDYsIHk6IDQgfSwgeyB4OiA2LCB5OiA1IH0sIHsgeDogNywgeTogNSB9LCB7IHg6IDcsIHk6IDYgfV0sICd1cCcsICdncmVlbicpLFxuICAgICAgbWFrZVNuYWtlKDgsIFt7IHg6IDQsIHk6IDcgfSwgeyB4OiA0LCB5OiA4IH0sIHsgeDogMywgeTogOCB9LCB7IHg6IDMsIHk6IDcgfV0sICd1cCcsICd5ZWxsb3cnKSxcbiAgICAgIG1ha2VTbmFrZSg5LCBbeyB4OiAyLCB5OiA2IH0sIHsgeDogMiwgeTogNyB9LCB7IHg6IDEsIHk6IDcgfSwgeyB4OiAxLCB5OiA2IH1dLCAndXAnLCAncHVycGxlJyksXG4gICAgICBtYWtlU25ha2UoMTAsIFt7IHg6IDUsIHk6IDYgfSwgeyB4OiA1LCB5OiA3IH0sIHsgeDogNiwgeTogNyB9LCB7IHg6IDYsIHk6IDYgfV0sICd1cCcsICdvcmFuZ2UnKSxcbiAgICAgIG1ha2VTbmFrZSgxMSwgW3sgeDogMSwgeTogOCB9LCB7IHg6IDIsIHk6IDggfSwgeyB4OiAyLCB5OiA5IH0sIHsgeDogMSwgeTogOSB9XSwgJ3VwJywgJ3BpbmsnKSxcbiAgICAgIG1ha2VTbmFrZSgxMiwgW3sgeDogNSwgeTogOCB9LCB7IHg6IDYsIHk6IDggfSwgeyB4OiA2LCB5OiA5IH0sIHsgeDogNSwgeTogOSB9XSwgJ3VwJywgJ2dyZWVuJyksXG4gICAgICBtYWtlU25ha2UoMTMsIFt7IHg6IDMsIHk6IDkgfSwgeyB4OiA0LCB5OiA5IH0sIHsgeDogNCwgeTogMTAgfSwgeyB4OiAzLCB5OiAxMCB9XSwgJ3VwJywgJ3llbGxvdycpLFxuICAgICAgbWFrZVNuYWtlKDE0LCBbeyB4OiA3LCB5OiA3IH0sIHsgeDogNywgeTogOCB9LCB7IHg6IDcsIHk6IDkgfSwgeyB4OiA3LCB5OiAxMCB9XSwgJ2xlZnQnLCAncHVycGxlJyksXG4gICAgICBtYWtlU25ha2UoMTUsIFt7IHg6IDAsIHk6IDUgfSwgeyB4OiAwLCB5OiA2IH0sIHsgeDogMCwgeTogNyB9LCB7IHg6IDAsIHk6IDggfV0sICdyaWdodCcsICdvcmFuZ2UnKSxcbiAgICAgIG1ha2VTbmFrZSgxNiwgW3sgeDogNSwgeTogMTAgfSwgeyB4OiA2LCB5OiAxMCB9LCB7IHg6IDYsIHk6IDExIH0sIHsgeDogNSwgeTogMTEgfV0sICdsZWZ0JywgJ3BpbmsnKSxcbiAgICBdO1xuICAgIHJldHVybiB7XG4gICAgICBsZXZlbE51bWJlcjogMTYsXG4gICAgICB3aWR0aDogOCxcbiAgICAgIGhlaWdodDogMTIsXG4gICAgICBpc0Jvc3M6IGZhbHNlLFxuICAgICAgdGhlbWUsXG4gICAgICBzbmFrZXM6IGwxNlNuYWtlcyxcbiAgICAgIHNvbHV0aW9uT3JkZXI6IFsxLCAyLCAzLCA0LCA1LCA2LCA3LCA4LCA5LCAxMCwgMTEsIDEyLCAxMywgMTUsIDE0LCAxNl0sXG4gICAgICBtZWNoYW5pY0hpbnRzOiBbJ1x1RDgzRFx1REQxMSBcdTk0QTVcdTUzMTlcdTRFMEVcdTk1MDFcdTk0RkVcdTc2N0JcdTU3M0FcdUZGMUFcdTUxNDhcdTY1NTFcdTUxRkFcdTg4QUJcdTYzMjFcdTRGNEZcdTc2ODRcdTkxRDFcdTk0QTVcdTUzMTlcdTVDMEZcdTg2QzdcdUZGMENcdTYyNERcdTgwRkRcdTg5RTNcdTk1MDFcdTk0QzFcdTk0RkVcdTU5MjdcdTk1RThcdUZGMDEnXSxcbiAgICB9O1xuICB9XG5cbiAgcmV0dXJuIG51bGw7XG59XG5cbmZ1bmN0aW9uIHNodWZmbGVJblBsYWNlPFQ+KGFycjogVFtdLCByYW5kOiAoKSA9PiBudW1iZXIpOiBUW10ge1xuICBmb3IgKGxldCBpID0gYXJyLmxlbmd0aCAtIDE7IGkgPiAwOyBpLS0pIHtcbiAgICBjb25zdCBqID0gTWF0aC5mbG9vcihyYW5kKCkgKiAoaSArIDEpKTtcbiAgICBjb25zdCB0bXAgPSBhcnJbaV07XG4gICAgYXJyW2ldID0gYXJyW2pdO1xuICAgIGFycltqXSA9IHRtcDtcbiAgfVxuICByZXR1cm4gYXJyO1xufVxuXG5pbnRlcmZhY2UgRGFnU3RhdHMge1xuICBpbml0aWFsQ2xlYXJhYmxlczogbnVtYmVyO1xuICBtYXhEZXB0aDogbnVtYmVyO1xuICBvdXREZWdyZWU6IG51bWJlcltdOyAvLyBpbmRleCAtPiBob3cgbWFueSBzbmFrZXMgdGhpcyBzbmFrZSBibG9ja3Ncbn1cblxuZnVuY3Rpb24gYW5hbHl6ZVNvbHV0aW9uRGFnKHNuYWtlczogU25ha2VFbnRpdHlbXSwgd2lkdGg6IG51bWJlciwgaGVpZ2h0OiBudW1iZXIpOiBEYWdTdGF0cyB7XG4gIGNvbnN0IG4gPSBzbmFrZXMubGVuZ3RoO1xuICBjb25zdCBvdXREZWdyZWUgPSBuZXcgQXJyYXk8bnVtYmVyPihuKS5maWxsKDApO1xuICBjb25zdCBkZXB0aCA9IG5ldyBBcnJheTxudW1iZXI+KG4pLmZpbGwoMSk7XG4gIGNvbnN0IGNlbGxPd25lciA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgZm9yIChsZXQgaSA9IDA7IGkgPCBuOyBpKyspIHtcbiAgICBmb3IgKGNvbnN0IGMgb2Ygc25ha2VzW2ldLmNlbGxzKSB7XG4gICAgICBjZWxsT3duZXIuc2V0KGAke2MueH0sJHtjLnl9YCwgaSk7XG4gICAgfVxuICB9XG5cbiAgLy8gRm9yd2FyZCBvcmRlciBpcyAwIC4uIG4tMS5cbiAgLy8gU25ha2UgaSBibG9ja3Mgc25ha2UgaiAoaSA8IGopIGlmIGFueSBjZWxsIG9uIGoncyBleGl0IHJheSBiZWxvbmdzIHRvIGkuXG4gIGNvbnN0IGJsb2NrZWRCeUFueSA9IG5ldyBBcnJheTxib29sZWFuPihuKS5maWxsKGZhbHNlKTtcbiAgZm9yIChsZXQgaiA9IDA7IGogPCBuOyBqKyspIHtcbiAgICBjb25zdCByYXkgPSBnZXRFeGl0UmF5KHNuYWtlc1tqXS5jZWxsc1swXSwgc25ha2VzW2pdLmRpciwgd2lkdGgsIGhlaWdodCk7XG4gICAgY29uc3QgYmxvY2tlcnMgPSBuZXcgU2V0PG51bWJlcj4oKTtcbiAgICBmb3IgKGNvbnN0IHJwIG9mIHJheSkge1xuICAgICAgY29uc3Qgb3duZXIgPSBjZWxsT3duZXIuZ2V0KGAke3JwLnh9LCR7cnAueX1gKTtcbiAgICAgIGlmIChvd25lciAhPT0gdW5kZWZpbmVkICYmIG93bmVyIDwgaikge1xuICAgICAgICBibG9ja2Vycy5hZGQob3duZXIpO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYmxvY2tlcnMuc2l6ZSA+IDApIHtcbiAgICAgIGJsb2NrZWRCeUFueVtqXSA9IHRydWU7XG4gICAgICBmb3IgKGNvbnN0IGIgb2YgYmxvY2tlcnMpIHtcbiAgICAgICAgb3V0RGVncmVlW2JdKys7XG4gICAgICAgIGRlcHRoW2pdID0gTWF0aC5tYXgoZGVwdGhbal0sIGRlcHRoW2JdICsgMSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgbGV0IGluaXRpYWxDbGVhcmFibGVzID0gMDtcbiAgbGV0IG1heERlcHRoID0gMTtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCBuOyBpKyspIHtcbiAgICBpZiAoIWJsb2NrZWRCeUFueVtpXSkgaW5pdGlhbENsZWFyYWJsZXMrKztcbiAgICBpZiAoZGVwdGhbaV0gPiBtYXhEZXB0aCkgbWF4RGVwdGggPSBkZXB0aFtpXTtcbiAgfVxuXG4gIHJldHVybiB7IGluaXRpYWxDbGVhcmFibGVzLCBtYXhEZXB0aCwgb3V0RGVncmVlIH07XG59XG5cbmZ1bmN0aW9uIGdlbmVyYXRlUmV2ZXJzZURBR1NuYWtlcyhcbiAgbGV2ZWxOdW1iZXI6IG51bWJlcixcbiAgd2lkdGg6IG51bWJlcixcbiAgaGVpZ2h0OiBudW1iZXIsXG4gIHRhcmdldEZpbGw6IG51bWJlcixcbiAgbWluTGVuOiBudW1iZXIsXG4gIG1heExlbjogbnVtYmVyLFxuICBzZWVkT2Zmc2V0OiBudW1iZXJcbik6IHsgc25ha2VzOiBTbmFrZUVudGl0eVtdOyBzb2x1dGlvbk9yZGVyOiBudW1iZXJbXTsgc3RhdHM6IERhZ1N0YXRzIH0ge1xuICBjb25zdCByYW5kID0gbXVsYmVycnkzMihsZXZlbE51bWJlciAqIDk5NzMgKyBzZWVkT2Zmc2V0ICogMTMxICsgNDIpO1xuICBjb25zdCB0b3RhbENlbGxzID0gd2lkdGggKiBoZWlnaHQ7XG4gIGNvbnN0IHRhcmdldENlbGxzID0gTWF0aC5mbG9vcih0b3RhbENlbGxzICogdGFyZ2V0RmlsbCk7XG5cbiAgY29uc3Qgb2NjdXBpZWQgPSBBcnJheS5mcm9tKHsgbGVuZ3RoOiBoZWlnaHQgfSwgKCkgPT4gQXJyYXk8bnVtYmVyPih3aWR0aCkuZmlsbCgwKSk7XG4gIC8vIFRyYWNrIHdoaWNoIHJldmVyc2UtcGxhY2VkIHNuYWtlcycgZXhpdCByYXlzIHBhc3MgdGhyb3VnaCBlYWNoIGNlbGxcbiAgY29uc3QgcmF5V2FpdGVyczogbnVtYmVyW11bXVtdID0gQXJyYXkuZnJvbSh7IGxlbmd0aDogaGVpZ2h0IH0sICgpID0+XG4gICAgQXJyYXkuZnJvbSh7IGxlbmd0aDogd2lkdGggfSwgKCkgPT4gW10pXG4gICk7XG4gIGNvbnN0IHJldmVyc2VEZXB0aCA9IG5ldyBNYXA8bnVtYmVyLCBudW1iZXI+KCk7XG5cbiAgY29uc3QgcmV2ZXJzZVBsYWNlZDogU25ha2VFbnRpdHlbXSA9IFtdO1xuICBsZXQgbmV4dElkID0gMTtcbiAgbGV0IGZpbGxlZENlbGxzID0gMDtcblxuICBjb25zdCBkaXJzOiBEaXJlY3Rpb25bXSA9IFsndXAnLCAnZG93bicsICdsZWZ0JywgJ3JpZ2h0J107XG5cbiAgbGV0IGZhaWxTdHJlYWsgPSAwO1xuICBjb25zdCBtYXhTbmFrZXMgPSBNYXRoLmZsb29yKHRvdGFsQ2VsbHMgLyAyKTtcblxuICB3aGlsZSAoZmlsbGVkQ2VsbHMgPCB0YXJnZXRDZWxscyAmJiByZXZlcnNlUGxhY2VkLmxlbmd0aCA8IG1heFNuYWtlcyAmJiBmYWlsU3RyZWFrIDwgMjgpIHtcbiAgICBpbnRlcmZhY2UgQ2FuZGlkYXRlIHtcbiAgICAgIGh4OiBudW1iZXI7XG4gICAgICBoeTogbnVtYmVyO1xuICAgICAgZGlyOiBEaXJlY3Rpb247XG4gICAgICBueDogbnVtYmVyO1xuICAgICAgbnk6IG51bWJlcjtcbiAgICAgIHJheVNldDogU2V0PHN0cmluZz47XG4gICAgICByYXlMZW46IG51bWJlcjtcbiAgICB9XG5cbiAgICBjb25zdCBjYW5kaWRhdGVzOiBDYW5kaWRhdGVbXSA9IFtdO1xuICAgIGZvciAobGV0IHkgPSAwOyB5IDwgaGVpZ2h0OyB5KyspIHtcbiAgICAgIGZvciAobGV0IHggPSAwOyB4IDwgd2lkdGg7IHgrKykge1xuICAgICAgICBpZiAob2NjdXBpZWRbeV1beF0gIT09IDApIGNvbnRpbnVlO1xuICAgICAgICBmb3IgKGNvbnN0IGRpciBvZiBkaXJzKSB7XG4gICAgICAgICAgY29uc3QgeyB4OiBkeCwgeTogZHkgfSA9IGRpckRlbHRhKGRpcik7XG4gICAgICAgICAgY29uc3QgbnggPSB4IC0gZHg7XG4gICAgICAgICAgY29uc3QgbnkgPSB5IC0gZHk7XG4gICAgICAgICAgaWYgKG54IDwgMCB8fCBueCA+PSB3aWR0aCB8fCBueSA8IDAgfHwgbnkgPj0gaGVpZ2h0KSBjb250aW51ZTtcbiAgICAgICAgICBpZiAob2NjdXBpZWRbbnldW254XSAhPT0gMCkgY29udGludWU7XG5cbiAgICAgICAgICBjb25zdCByYXkgPSBnZXRFeGl0UmF5KHsgeCwgeSB9LCBkaXIsIHdpZHRoLCBoZWlnaHQpO1xuICAgICAgICAgIGxldCBjbGVhciA9IHRydWU7XG4gICAgICAgICAgY29uc3QgcmF5U2V0ID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gICAgICAgICAgZm9yIChjb25zdCBycCBvZiByYXkpIHtcbiAgICAgICAgICAgIGlmIChvY2N1cGllZFtycC55XVtycC54XSAhPT0gMCkge1xuICAgICAgICAgICAgICBjbGVhciA9IGZhbHNlO1xuICAgICAgICAgICAgICBicmVhaztcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJheVNldC5hZGQoYCR7cnAueH0sJHtycC55fWApO1xuICAgICAgICAgIH1cbiAgICAgICAgICBpZiAoIWNsZWFyKSBjb250aW51ZTtcblxuICAgICAgICAgIGNhbmRpZGF0ZXMucHVzaCh7IGh4OiB4LCBoeTogeSwgZGlyLCBueCwgbnksIHJheVNldCwgcmF5TGVuOiByYXkubGVuZ3RoIH0pO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKGNhbmRpZGF0ZXMubGVuZ3RoID09PSAwKSB7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBzaHVmZmxlSW5QbGFjZShjYW5kaWRhdGVzLCByYW5kKTtcblxuICAgIGNvbnN0IHNhbXBsZVNpemUgPSBNYXRoLm1pbihjYW5kaWRhdGVzLmxlbmd0aCwgNzIpO1xuICAgIGxldCBiZXN0UGxhY2VtZW50OiB7IGNlbGxzOiBHcmlkUG9pbnRbXTsgZGlyOiBEaXJlY3Rpb247IHNjb3JlOiBudW1iZXI7IGRlcHRoOiBudW1iZXIgfSB8IG51bGwgPSBudWxsO1xuXG4gICAgY29uc3QgZGVzaXJlZExlbiA9XG4gICAgICBmaWxsZWRDZWxscyA+IHRhcmdldENlbGxzICogMC44NVxuICAgICAgICA/IE1hdGgubWF4KDIsIG1pbkxlbilcbiAgICAgICAgOiBtaW5MZW4gKyBNYXRoLmZsb29yKHJhbmQoKSAqIChtYXhMZW4gLSBtaW5MZW4gKyAxKSk7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHNhbXBsZVNpemU7IGkrKykge1xuICAgICAgY29uc3QgY2FuZCA9IGNhbmRpZGF0ZXNbaV07XG4gICAgICBjb25zdCBjZWxsczogR3JpZFBvaW50W10gPSBbXG4gICAgICAgIHsgeDogY2FuZC5oeCwgeTogY2FuZC5oeSB9LFxuICAgICAgICB7IHg6IGNhbmQubngsIHk6IGNhbmQubnkgfSxcbiAgICAgIF07XG4gICAgICBjb25zdCB1c2VkTG9jYWwgPSBuZXcgU2V0PHN0cmluZz4oW1xuICAgICAgICBgJHtjYW5kLmh4fSwke2NhbmQuaHl9YCxcbiAgICAgICAgYCR7Y2FuZC5ueH0sJHtjYW5kLm55fWAsXG4gICAgICBdKTtcblxuICAgICAgbGV0IGN1clggPSBjYW5kLm54O1xuICAgICAgbGV0IGN1clkgPSBjYW5kLm55O1xuICAgICAgd2hpbGUgKGNlbGxzLmxlbmd0aCA8IGRlc2lyZWRMZW4pIHtcbiAgICAgICAgY29uc3QgbmVpZ2hib3JzOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyOyB3ZWlnaHQ6IG51bWJlciB9W10gPSBbXTtcbiAgICAgICAgZm9yIChjb25zdCBuZGlyIG9mIGRpcnMpIHtcbiAgICAgICAgICBjb25zdCB7IHg6IG5keCwgeTogbmR5IH0gPSBkaXJEZWx0YShuZGlyKTtcbiAgICAgICAgICBjb25zdCB0eCA9IGN1clggKyBuZHg7XG4gICAgICAgICAgY29uc3QgdHkgPSBjdXJZICsgbmR5O1xuICAgICAgICAgIGlmICh0eCA8IDAgfHwgdHggPj0gd2lkdGggfHwgdHkgPCAwIHx8IHR5ID49IGhlaWdodCkgY29udGludWU7XG4gICAgICAgICAgaWYgKG9jY3VwaWVkW3R5XVt0eF0gIT09IDApIGNvbnRpbnVlO1xuICAgICAgICAgIGNvbnN0IGtleSA9IGAke3R4fSwke3R5fWA7XG4gICAgICAgICAgaWYgKHVzZWRMb2NhbC5oYXMoa2V5KSB8fCBjYW5kLnJheVNldC5oYXMoa2V5KSkgY29udGludWU7XG5cbiAgICAgICAgICBjb25zdCB3YWl0ZXJzID0gcmF5V2FpdGVyc1t0eV1bdHhdO1xuICAgICAgICAgIGxldCBtYXhXRGVwdGggPSAwO1xuICAgICAgICAgIGZvciAoY29uc3Qgd2lkIG9mIHdhaXRlcnMpIHtcbiAgICAgICAgICAgIGNvbnN0IHdkID0gcmV2ZXJzZURlcHRoLmdldCh3aWQpID8/IDE7XG4gICAgICAgICAgICBpZiAod2QgPiBtYXhXRGVwdGgpIG1heFdEZXB0aCA9IHdkO1xuICAgICAgICAgIH1cbiAgICAgICAgICBjb25zdCByYXlCb251cyA9IHdhaXRlcnMubGVuZ3RoID4gMCA/IDMuNSArIG1heFdEZXB0aCAqIDEuNiA6IDA7XG4gICAgICAgICAgbmVpZ2hib3JzLnB1c2goeyB4OiB0eCwgeTogdHksIHdlaWdodDogMSArIHJheUJvbnVzICsgcmFuZCgpICogMS40IH0pO1xuICAgICAgICB9XG4gICAgICAgIGlmIChuZWlnaGJvcnMubGVuZ3RoID09PSAwKSBicmVhaztcbiAgICAgICAgbmVpZ2hib3JzLnNvcnQoKGEsIGIpID0+IGIud2VpZ2h0IC0gYS53ZWlnaHQpO1xuICAgICAgICBjb25zdCBwaWNrID0gbmVpZ2hib3JzWzBdO1xuICAgICAgICBjZWxscy5wdXNoKHsgeDogcGljay54LCB5OiBwaWNrLnkgfSk7XG4gICAgICAgIHVzZWRMb2NhbC5hZGQoYCR7cGljay54fSwke3BpY2sueX1gKTtcbiAgICAgICAgY3VyWCA9IHBpY2sueDtcbiAgICAgICAgY3VyWSA9IHBpY2sueTtcbiAgICAgIH1cblxuICAgICAgaWYgKGNlbGxzLmxlbmd0aCA8IDIpIGNvbnRpbnVlO1xuXG4gICAgICAvLyBTY29yZSBjYW5kaWRhdGUgYnkgREFHIGRlcHRoIGdhaW4sIG51bWJlciBvZiBibG9ja2VkIGZ1dHVyZSBzbmFrZXMsIGJlbmRzLCBhbmQgbGVuZ3RoXG4gICAgICBjb25zdCBibG9ja2VkV2FpdGVycyA9IG5ldyBTZXQ8bnVtYmVyPigpO1xuICAgICAgbGV0IG1heFdhaXRlckRlcHRoID0gMDtcbiAgICAgIGZvciAoY29uc3QgYyBvZiBjZWxscykge1xuICAgICAgICBmb3IgKGNvbnN0IHdpZCBvZiByYXlXYWl0ZXJzW2MueV1bYy54XSkge1xuICAgICAgICAgIGJsb2NrZWRXYWl0ZXJzLmFkZCh3aWQpO1xuICAgICAgICAgIGNvbnN0IHdkID0gcmV2ZXJzZURlcHRoLmdldCh3aWQpID8/IDE7XG4gICAgICAgICAgaWYgKHdkID4gbWF4V2FpdGVyRGVwdGgpIG1heFdhaXRlckRlcHRoID0gd2Q7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGNvbnN0IGNoYWluRGVwdGggPSBibG9ja2VkV2FpdGVycy5zaXplID4gMCA/IDEgKyBtYXhXYWl0ZXJEZXB0aCA6IDE7XG5cbiAgICAgIGxldCBiZW5kcyA9IDA7XG4gICAgICBmb3IgKGxldCBrID0gMjsgayA8IGNlbGxzLmxlbmd0aDsgaysrKSB7XG4gICAgICAgIGNvbnN0IGR4MSA9IGNlbGxzW2sgLSAxXS54IC0gY2VsbHNbayAtIDJdLng7XG4gICAgICAgIGNvbnN0IGR5MSA9IGNlbGxzW2sgLSAxXS55IC0gY2VsbHNbayAtIDJdLnk7XG4gICAgICAgIGNvbnN0IGR4MiA9IGNlbGxzW2tdLnggLSBjZWxsc1trIC0gMV0ueDtcbiAgICAgICAgY29uc3QgZHkyID0gY2VsbHNba10ueSAtIGNlbGxzW2sgLSAxXS55O1xuICAgICAgICBpZiAoZHgxICE9PSBkeDIgfHwgZHkxICE9PSBkeTIpIGJlbmRzKys7XG4gICAgICB9XG5cbiAgICAgIGxldCBzY29yZSA9XG4gICAgICAgIGNoYWluRGVwdGggKiA1LjUgK1xuICAgICAgICBibG9ja2VkV2FpdGVycy5zaXplICogNC41ICtcbiAgICAgICAgYmVuZHMgKiAxLjMgK1xuICAgICAgICBjZWxscy5sZW5ndGggKiAxLjE7XG4gICAgICBpZiAoY2FuZC5yYXlMZW4gPiAwKSBzY29yZSArPSAxLjU7XG4gICAgICBpZiAocmV2ZXJzZVBsYWNlZC5sZW5ndGggPiAwICYmIGJsb2NrZWRXYWl0ZXJzLnNpemUgPT09IDApIHtcbiAgICAgICAgc2NvcmUgLT0gNC4wO1xuICAgICAgfVxuXG4gICAgICBpZiAoIWJlc3RQbGFjZW1lbnQgfHwgc2NvcmUgPiBiZXN0UGxhY2VtZW50LnNjb3JlKSB7XG4gICAgICAgIGJlc3RQbGFjZW1lbnQgPSB7IGNlbGxzLCBkaXI6IGNhbmQuZGlyLCBzY29yZSwgZGVwdGg6IGNoYWluRGVwdGggfTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAoIWJlc3RQbGFjZW1lbnQpIHtcbiAgICAgIGZhaWxTdHJlYWsrKztcbiAgICAgIGNvbnRpbnVlO1xuICAgIH1cblxuICAgIGZhaWxTdHJlYWsgPSAwO1xuICAgIGNvbnN0IHNuYWtlSWQgPSBuZXh0SWQrKztcbiAgICBjb25zdCBjb2xvciA9IENPTE9SX09SREVSWyhzbmFrZUlkICsgTWF0aC5mbG9vcihyYW5kKCkgKiBDT0xPUl9PUkRFUi5sZW5ndGgpKSAlIENPTE9SX09SREVSLmxlbmd0aF07XG4gICAgY29uc3Qgc25ha2UgPSBtYWtlU25ha2Uoc25ha2VJZCwgYmVzdFBsYWNlbWVudC5jZWxscywgYmVzdFBsYWNlbWVudC5kaXIsIGNvbG9yKTtcblxuICAgIGZvciAoY29uc3QgYyBvZiBzbmFrZS5jZWxscykge1xuICAgICAgb2NjdXBpZWRbYy55XVtjLnhdID0gc25ha2UuaWQ7XG4gICAgfVxuICAgIGNvbnN0IHJheSA9IGdldEV4aXRSYXkoc25ha2UuY2VsbHNbMF0sIHNuYWtlLmRpciwgd2lkdGgsIGhlaWdodCk7XG4gICAgZm9yIChjb25zdCBycCBvZiByYXkpIHtcbiAgICAgIHJheVdhaXRlcnNbcnAueV1bcnAueF0ucHVzaChzbmFrZS5pZCk7XG4gICAgfVxuICAgIHJldmVyc2VEZXB0aC5zZXQoc25ha2UuaWQsIGJlc3RQbGFjZW1lbnQuZGVwdGgpO1xuXG4gICAgcmV2ZXJzZVBsYWNlZC5wdXNoKHNuYWtlKTtcbiAgICBmaWxsZWRDZWxscyArPSBzbmFrZS5jZWxscy5sZW5ndGg7XG4gIH1cblxuICBjb25zdCBmb3J3YXJkU25ha2VzID0gWy4uLnJldmVyc2VQbGFjZWRdLnJldmVyc2UoKTtcbiAgY29uc3Qgc29sdXRpb25PcmRlciA9IGZvcndhcmRTbmFrZXMubWFwKChzKSA9PiBzLmlkKTtcbiAgY29uc3Qgc3RhdHMgPSBhbmFseXplU29sdXRpb25EYWcoZm9yd2FyZFNuYWtlcywgd2lkdGgsIGhlaWdodCk7XG4gIHJldHVybiB7IHNuYWtlczogZm9yd2FyZFNuYWtlcywgc29sdXRpb25PcmRlciwgc3RhdHMgfTtcbn1cblxuZnVuY3Rpb24gYXBwbHlBZHZhbmNlZE1lY2hhbmljcyhcbiAgbGV2ZWxOdW1iZXI6IG51bWJlcixcbiAgc25ha2VzOiBTbmFrZUVudGl0eVtdLFxuICBzdGF0czogRGFnU3RhdHMsXG4gIGlzQm9zczogYm9vbGVhblxuKTogc3RyaW5nW10ge1xuICBjb25zdCBoaW50czogc3RyaW5nW10gPSBbXTtcbiAgY29uc3QgY291bnQgPSBzbmFrZXMubGVuZ3RoO1xuICBpZiAoY291bnQgPCAzKSByZXR1cm4gaGludHM7XG5cbiAgLy8gMS4gRnJvemVuIFNuYWtlczogdW5sb2NrIGF0IExldmVsIDggKGFuZCBmZWF0dXJlZCBzdHJvbmdseSBhdCBMZXZlbCAxMCBCb3NzIG9ud2FyZClcbiAgaWYgKGxldmVsTnVtYmVyID49IDgpIHtcbiAgICBjb25zdCB1c2VGcm96ZW4gPVxuICAgICAgbGV2ZWxOdW1iZXIgPD0gMTIgfHxcbiAgICAgIGlzQm9zcyB8fFxuICAgICAgbGV2ZWxOdW1iZXIgJSAyID09PSAwIHx8XG4gICAgICBsZXZlbE51bWJlciA+PSAyMDtcblxuICAgIGlmICh1c2VGcm96ZW4pIHtcbiAgICAgIGNvbnN0IHRhcmdldEZyb3plbiA9XG4gICAgICAgIGxldmVsTnVtYmVyIDw9IDlcbiAgICAgICAgICA/IDFcbiAgICAgICAgICA6IGxldmVsTnVtYmVyID09PSAxMFxuICAgICAgICAgICAgPyBNYXRoLm1pbigzLCBNYXRoLm1heCgyLCBNYXRoLmZsb29yKGNvdW50ICogMC4yMikpKVxuICAgICAgICAgICAgOiBpc0Jvc3NcbiAgICAgICAgICAgICAgPyBNYXRoLm1pbig0LCBNYXRoLm1heCgyLCBNYXRoLmZsb29yKGNvdW50ICogMC4yNCkpKVxuICAgICAgICAgICAgICA6IE1hdGgubWluKDMsIE1hdGgubWF4KDEsIE1hdGguZmxvb3IoY291bnQgKiAwLjE2KSkpO1xuXG4gICAgICAvLyBQcmVmZXIgZ2F0ZWtlZXBlciBzbmFrZXMgKG91dERlZ3JlZSA+IDApIGF0IGluZGV4ID49IDIgc28gdGhhd2luZyB0aGVtIG9wZW5zIHVwIHRoZSBib2FyZFxuICAgICAgY29uc3QgbWluSWR4ID0gTWF0aC5tYXgoMiwgTWF0aC5mbG9vcihjb3VudCAqIDAuMjIpKTtcbiAgICAgIGNvbnN0IGNhbmRpZGF0ZUluZGljZXM6IG51bWJlcltdID0gW107XG4gICAgICBmb3IgKGxldCBpID0gbWluSWR4OyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgICBjYW5kaWRhdGVJbmRpY2VzLnB1c2goaSk7XG4gICAgICB9XG4gICAgICBjYW5kaWRhdGVJbmRpY2VzLnNvcnQoKGEsIGIpID0+IHtcbiAgICAgICAgY29uc3QgZGlmZk91dCA9IHN0YXRzLm91dERlZ3JlZVtiXSAtIHN0YXRzLm91dERlZ3JlZVthXTtcbiAgICAgICAgaWYgKGRpZmZPdXQgIT09IDApIHJldHVybiBkaWZmT3V0O1xuICAgICAgICByZXR1cm4gYSAtIGI7XG4gICAgICB9KTtcblxuICAgICAgY29uc3QgbWF4SWNlQ2FwID0gbGV2ZWxOdW1iZXIgPD0gMTIgPyAzIDogbGV2ZWxOdW1iZXIgPD0gMjQgPyA1IDogNjtcbiAgICAgIGxldCBhcHBsaWVkID0gMDtcbiAgICAgIGZvciAoY29uc3QgaWR4IG9mIGNhbmRpZGF0ZUluZGljZXMpIHtcbiAgICAgICAgaWYgKGFwcGxpZWQgPj0gdGFyZ2V0RnJvemVuKSBicmVhaztcbiAgICAgICAgY29uc3QgcyA9IHNuYWtlc1tpZHhdO1xuICAgICAgICBpZiAoIXMuaXNLZXkgJiYgIXMuaXNMb2NrZWQgJiYgcy5pY2VDb3VudCA9PT0gMCkge1xuICAgICAgICAgIC8vIFN0YWdnZXIgaWNlIGxheWVycyBtZWFuaW5nZnVsbHksIHN0cmljdGx5IDw9IGlkeCBzbyAxMDAlIGd1YXJhbnRlZWQgc29sdmFibGVcbiAgICAgICAgICBjb25zdCBkZXNpcmVkID0gTWF0aC5taW4obWF4SWNlQ2FwLCAyICsgYXBwbGllZCAqIDIpO1xuICAgICAgICAgIHMuaWNlQ291bnQgPSBNYXRoLm1heCgxLCBNYXRoLm1pbihpZHgsIGRlc2lyZWQpKTtcbiAgICAgICAgICBhcHBsaWVkKys7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKGFwcGxpZWQgPiAwICYmIChsZXZlbE51bWJlciA8PSAxMCB8fCBpc0Jvc3MpKSB7XG4gICAgICAgIGhpbnRzLnB1c2goJ1x1Mjc0NFx1RkUwRiBcdTUxQjBcdTUxQkJcdTg2QzdcdUZGMUFcdTZCQ0ZcdTkwMDFcdThENzAxXHU2NzYxXHU1MTc2XHU0RUQ2XHU1QzBGXHU4NkM3XHVGRjBDXHU1MUIwXHU1QzQyXHU4QkExXHU2NTcwLTFcdUZGMENcdTVGNTJcdTk2RjZcdTU0MEVcdTg5RTNcdTUxQkJcdUZGMDEnKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICAvLyAyLiBLZXkgJiBMb2NrIFNuYWtlczogdW5sb2NrIGF0IExldmVsIDE2IChhbmQgZmVhdHVyZWQgYXQgTHYgMTgsIDIwLCAyMiwgMjUgQm9zcyBvbndhcmQpXG4gIGlmIChsZXZlbE51bWJlciA+PSAxNiAmJiBjb3VudCA+PSA1KSB7XG4gICAgY29uc3QgdXNlS2V5TG9jayA9XG4gICAgICBsZXZlbE51bWJlciA9PT0gMTYgfHxcbiAgICAgIGxldmVsTnVtYmVyID09PSAxOCB8fFxuICAgICAgbGV2ZWxOdW1iZXIgPT09IDIwIHx8XG4gICAgICBsZXZlbE51bWJlciA9PT0gMjUgfHxcbiAgICAgIGlzQm9zcyB8fFxuICAgICAgbGV2ZWxOdW1iZXIgJSAyID09PSAwO1xuXG4gICAgaWYgKHVzZUtleUxvY2spIHtcbiAgICAgIC8vIFBpY2sgYSBLZXkgc25ha2UgdHVja2VkIGJlaGluZCBhdCBsZWFzdCAxLTIgYmxvY2tlcnMgd2hlbiBwb3NzaWJsZSAoaWR4ID49IDEpXG4gICAgICBsZXQga2V5SW5kZXggPSAtMTtcbiAgICAgIGNvbnN0IG1heEtleUlkeCA9IE1hdGgubWF4KDIsIE1hdGguZmxvb3IoY291bnQgKiAwLjQ1KSk7XG4gICAgICBmb3IgKGxldCBpID0gTWF0aC5taW4oMiwgbWF4S2V5SWR4IC0gMSk7IGkgPj0gMTsgaS0tKSB7XG4gICAgICAgIGlmIChzbmFrZXNbaV0uaWNlQ291bnQgPT09IDAgJiYgIXNuYWtlc1tpXS5pc0xvY2tlZCkge1xuICAgICAgICAgIGtleUluZGV4ID0gaTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgaWYgKGtleUluZGV4IDwgMCkge1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IG1heEtleUlkeDsgaSsrKSB7XG4gICAgICAgICAgaWYgKHNuYWtlc1tpXS5pY2VDb3VudCA9PT0gMCAmJiAhc25ha2VzW2ldLmlzTG9ja2VkKSB7XG4gICAgICAgICAgICBrZXlJbmRleCA9IGk7XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKGtleUluZGV4ID49IDApIHtcbiAgICAgICAgc25ha2VzW2tleUluZGV4XS5pc0tleSA9IHRydWU7XG4gICAgICAgIC8vIFByZWZlciBoaWdoLW91dERlZ3JlZSBkb3duc3RyZWFtIHNuYWtlcyBhcyBMb2NrZWQgZ2F0ZWtlZXBlcnNcbiAgICAgICAgY29uc3QgbG9ja0NhbmRpZGF0ZXM6IG51bWJlcltdID0gW107XG4gICAgICAgIGZvciAobGV0IGkgPSBrZXlJbmRleCArIDI7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICAgICAgaWYgKHNuYWtlc1tpXS5pY2VDb3VudCA9PT0gMCAmJiAhc25ha2VzW2ldLmlzS2V5KSB7XG4gICAgICAgICAgICBsb2NrQ2FuZGlkYXRlcy5wdXNoKGkpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgICBsb2NrQ2FuZGlkYXRlcy5zb3J0KChhLCBiKSA9PiBzdGF0cy5vdXREZWdyZWVbYl0gLSBzdGF0cy5vdXREZWdyZWVbYV0pO1xuXG4gICAgICAgIGNvbnN0IGxvY2tUYXJnZXRDb3VudCA9IGlzQm9zcyB8fCBsZXZlbE51bWJlciA+PSAzMCA/IDIgOiAxO1xuICAgICAgICBsZXQgbG9ja2VkID0gMDtcbiAgICAgICAgZm9yIChjb25zdCBpZHggb2YgbG9ja0NhbmRpZGF0ZXMpIHtcbiAgICAgICAgICBpZiAobG9ja2VkID49IGxvY2tUYXJnZXRDb3VudCkgYnJlYWs7XG4gICAgICAgICAgc25ha2VzW2lkeF0uaXNMb2NrZWQgPSB0cnVlO1xuICAgICAgICAgIGxvY2tlZCsrO1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKGxvY2tlZCA9PT0gMCkge1xuICAgICAgICAgIHNuYWtlc1trZXlJbmRleF0uaXNLZXkgPSBmYWxzZTtcbiAgICAgICAgfSBlbHNlIGlmIChsZXZlbE51bWJlciA9PT0gMTYgfHwgbGV2ZWxOdW1iZXIgPT09IDIwIHx8IGxldmVsTnVtYmVyID09PSAyNSB8fCBpc0Jvc3MpIHtcbiAgICAgICAgICBoaW50cy5wdXNoKCdcdUQ4M0RcdUREMTEgXHU5NEE1XHU1MzE5XHU0RTBFXHU5NTAxXHU5NEZFXHVGRjFBXHU1MTQ4XHU2NTUxXHU1MUZBXHU5MUQxXHU5NEE1XHU1MzE5XHU1QzBGXHU4NkM3XHVGRjBDXHU5NEMxXHU5NEZFXHU1QzBGXHU4NkM3XHU0RjFBXHU4MUVBXHU1MkE4XHU4OUUzXHU5NTAxXHVGRjAxJyk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICAvLyAzLiBNeXN0ZXJ5IEJveCBTbmFrZXM6IHVubG9jayBhdCBMZXZlbCAzMiAoYW5kIGFjdGl2ZSBvbiBMdiA0MCBvbndhcmQpXG4gIGlmIChsZXZlbE51bWJlciA+PSAzMiAmJiBjb3VudCA+PSA1KSB7XG4gICAgY29uc3QgdXNlTXlzdGVyeSA9IGxldmVsTnVtYmVyID09PSAzMiB8fCBsZXZlbE51bWJlciA9PT0gNDAgfHwgaXNCb3NzIHx8IGxldmVsTnVtYmVyICUgMyA9PT0gMjtcbiAgICBpZiAodXNlTXlzdGVyeSkge1xuICAgICAgY29uc3QgbXlzdGVyeVRhcmdldCA9IGlzQm9zcyA/IDMgOiAyO1xuICAgICAgbGV0IHdyYXBwZWQgPSAwO1xuICAgICAgY29uc3Qgc3RhcnRJZHggPSBsZXZlbE51bWJlciA+PSA1MCA/IDIgOiAxO1xuICAgICAgZm9yIChsZXQgaSA9IHN0YXJ0SWR4OyBpIDwgY291bnQgJiYgd3JhcHBlZCA8IG15c3RlcnlUYXJnZXQ7IGkgKz0gMikge1xuICAgICAgICBjb25zdCBzID0gc25ha2VzW2ldO1xuICAgICAgICBpZiAocy5pY2VDb3VudCA9PT0gMCAmJiAhcy5pc0xvY2tlZCAmJiAhcy5pc0tleSkge1xuICAgICAgICAgIHMuaXNNeXN0ZXJ5ID0gdHJ1ZTtcbiAgICAgICAgICB3cmFwcGVkKys7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGlmICh3cmFwcGVkID4gMCAmJiAobGV2ZWxOdW1iZXIgPT09IDMyIHx8IGxldmVsTnVtYmVyID09PSA0MCB8fCBpc0Jvc3MpKSB7XG4gICAgICAgIGhpbnRzLnB1c2goJ1x1RDgzQ1x1REY4MSBcdTc2RjJcdTc2RDJcdTg2QzdcdUZGMUFcdTcwQjlcdTUxRkJcdTY0OTVcdTVGMDBcdTc5M0NcdTc2RDJcdTY2M0VcdTk3MzJcdTY3MURcdTU0MTFcdUZGMDhcdTRFMERcdTYyNjNcdTdFQTJcdTVGQzNcdUZGMDlcdUZGMENcdTUyNERcdTY1QjlcdTc1NDVcdTkwMUFcdTc2RjRcdTYzQTVcdTZFOUNcdThENzBcdUZGMDEnKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICAvLyA0LiBUaW1lZCBBbGFybSBDbG9jayBTbmFrZXM6IHVubG9jayBhdCBMZXZlbCA1MCAoYW5kIGFjdGl2ZSBvbiBMdiA2MCBvbndhcmQpXG4gIGlmIChsZXZlbE51bWJlciA+PSA1MCAmJiBjb3VudCA+PSA1KSB7XG4gICAgY29uc3QgdXNlQWxhcm0gPSBsZXZlbE51bWJlciA9PT0gNTAgfHwgbGV2ZWxOdW1iZXIgPT09IDYwIHx8IGlzQm9zcyB8fCBsZXZlbE51bWJlciAlIDIgPT09IDA7XG4gICAgaWYgKHVzZUFsYXJtKSB7XG4gICAgICBjb25zdCBhbGFybVRhcmdldCA9IGlzQm9zcyA/IDIgOiAxO1xuICAgICAgbGV0IGFkZGVkID0gMDtcbiAgICAgIGZvciAobGV0IGkgPSAxOyBpIDwgTWF0aC5taW4oY291bnQsIDgpICYmIGFkZGVkIDwgYWxhcm1UYXJnZXQ7IGkrKykge1xuICAgICAgICBjb25zdCBzID0gc25ha2VzW2ldO1xuICAgICAgICBpZiAocy5pY2VDb3VudCA9PT0gMCAmJiAhcy5pc0xvY2tlZCAmJiAhcy5pc015c3RlcnkpIHtcbiAgICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDUsIGkgKyAzKTtcbiAgICAgICAgICBzLmFsYXJtU3RlcHMgPSBzdGVwcztcbiAgICAgICAgICBzLmFsYXJtTWF4ID0gc3RlcHM7XG4gICAgICAgICAgYWRkZWQrKztcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgaWYgKGFkZGVkID4gMCAmJiAobGV2ZWxOdW1iZXIgPT09IDUwIHx8IGxldmVsTnVtYmVyID09PSA2MCB8fCBpc0Jvc3MpKSB7XG4gICAgICAgIGhpbnRzLnB1c2goJ1x1MjNGMCBcdTk1RjlcdTk0OUZcdTg2QzdcdUZGMUFcdTU3MjhcdTUwMTJcdThCQTFcdTY1RjZcdTZCNjVcdTY1NzBcdTVGNTJcdTk2RjZcdTUyNERcdTkwMDFcdThENzBcdTVCODNcdUZGMENcdTU0MjZcdTUyMTlcdTYyNjNcdTk2NjQxXHU5ODk3XHU3RUEyXHU1RkMzXHU1RTc2XHU5MUNEXHU3RjZFXHVGRjAxJyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIGhpbnRzO1xufVxuXG4vKipcbiAqIFZlcmlmaWVzIGEgZ2VuZXJhdGVkIGxldmVsIGlzIDEwMCUgc29sdmFibGUgd2l0aCAwIGVycm9ycyAoYW5kIG5vIGNlbGwgb3ZlcmxhcHMpLlxuICovXG5leHBvcnQgZnVuY3Rpb24gdmVyaWZ5TGV2ZWxTb2x2YWJsZShsZXZlbDogTGV2ZWxDb25maWcpOiBib29sZWFuIHtcbiAgY29uc3Qgc2VlbiA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBmb3IgKGNvbnN0IHMgb2YgbGV2ZWwuc25ha2VzKSB7XG4gICAgaWYgKHMuY2VsbHMubGVuZ3RoIDwgMikgcmV0dXJuIGZhbHNlO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgcy5jZWxscy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgYyA9IHMuY2VsbHNbaV07XG4gICAgICBpZiAoYy54IDwgMCB8fCBjLnggPj0gbGV2ZWwud2lkdGggfHwgYy55IDwgMCB8fCBjLnkgPj0gbGV2ZWwuaGVpZ2h0KSByZXR1cm4gZmFsc2U7XG4gICAgICBjb25zdCBrID0gYCR7Yy54fSwke2MueX1gO1xuICAgICAgaWYgKHNlZW4uaGFzKGspKSByZXR1cm4gZmFsc2U7XG4gICAgICBzZWVuLmFkZChrKTtcbiAgICAgIGlmIChpID4gMCkge1xuICAgICAgICBjb25zdCBkaXN0ID0gTWF0aC5hYnMoYy54IC0gcy5jZWxsc1tpIC0gMV0ueCkgKyBNYXRoLmFicyhjLnkgLSBzLmNlbGxzW2kgLSAxXS55KTtcbiAgICAgICAgaWYgKGRpc3QgIT09IDEpIHJldHVybiBmYWxzZTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBzaW0gPSBsZXZlbC5zbmFrZXMubWFwKChzKSA9PiAoeyAuLi5zLCBjZWxsczogWy4uLnMuY2VsbHNdLCByZW1vdmVkOiBmYWxzZSB9KSk7XG4gIGNvbnN0IGJ5SWQgPSBuZXcgTWFwPG51bWJlciwgU25ha2VFbnRpdHk+KHNpbS5tYXAoKHMpID0+IFtzLmlkLCBzXSkpO1xuXG4gIGZvciAoY29uc3QgaWQgb2YgbGV2ZWwuc29sdXRpb25PcmRlcikge1xuICAgIGNvbnN0IHRhcmdldCA9IGJ5SWQuZ2V0KGlkKTtcbiAgICBpZiAoIXRhcmdldCB8fCB0YXJnZXQucmVtb3ZlZCkgcmV0dXJuIGZhbHNlO1xuICAgIGlmICghaXNTbmFrZUNsZWFyYWJsZSh0YXJnZXQsIHNpbSwgbGV2ZWwud2lkdGgsIGxldmVsLmhlaWdodCkpIHtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG4gICAgaWYgKHRhcmdldC5hbGFybVN0ZXBzICE9PSBudWxsICYmIHRhcmdldC5hbGFybVN0ZXBzIDw9IDApIHJldHVybiBmYWxzZTtcblxuICAgIGZvciAoY29uc3Qgb3RoZXIgb2Ygc2ltKSB7XG4gICAgICBpZiAoIW90aGVyLnJlbW92ZWQgJiYgb3RoZXIuaWQgIT09IHRhcmdldC5pZCAmJiBvdGhlci5hbGFybVN0ZXBzICE9PSBudWxsKSB7XG4gICAgICAgIG90aGVyLmFsYXJtU3RlcHMtLTtcbiAgICAgICAgaWYgKG90aGVyLmFsYXJtU3RlcHMgPD0gMCkgcmV0dXJuIGZhbHNlO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRhcmdldC5yZW1vdmVkID0gdHJ1ZTtcbiAgICBmb3IgKGNvbnN0IG90aGVyIG9mIHNpbSkge1xuICAgICAgaWYgKCFvdGhlci5yZW1vdmVkICYmIG90aGVyLmljZUNvdW50ID4gMCkge1xuICAgICAgICBvdGhlci5pY2VDb3VudCA9IE1hdGgubWF4KDAsIG90aGVyLmljZUNvdW50IC0gMSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHNpbS5ldmVyeSgocykgPT4gcy5yZW1vdmVkKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdlbmVyYXRlTGV2ZWwobGV2ZWxOdW1iZXI6IG51bWJlciwgc2VsZWN0ZWRUaGVtZTogVGhlbWVJZCB8ICdhdXRvJyA9ICdhdXRvJyk6IExldmVsQ29uZmlnIHtcbiAgY29uc3Qgc2FmZUxldmVsID0gTWF0aC5tYXgoMSwgTWF0aC5mbG9vcihsZXZlbE51bWJlcikpO1xuICBjb25zdCB0aGVtZSA9IGdldFRoZW1lRm9yTGV2ZWwoc2FmZUxldmVsLCBzZWxlY3RlZFRoZW1lKTtcblxuICBjb25zdCBoYW5kY3JhZnRlZCA9IGJ1aWxkSGFuZGNyYWZ0ZWRMZXZlbChzYWZlTGV2ZWwsIHRoZW1lKTtcbiAgaWYgKGhhbmRjcmFmdGVkKSB7XG4gICAgcmV0dXJuIGhhbmRjcmFmdGVkO1xuICB9XG5cbiAgY29uc3Qgc3BlYyA9IGdldEJvYXJkU3BlYyhzYWZlTGV2ZWwpO1xuICBsZXQgYmVzdENvbmZpZzogTGV2ZWxDb25maWcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJlc3RRdWFsaXR5ID0gLUluZmluaXR5O1xuXG4gIGNvbnN0IGF0dGVtcHRCdWRnZXQgPSBzcGVjLmlzQm9zcyA/IDggOiA1O1xuICBmb3IgKGxldCBhdHRlbXB0ID0gMDsgYXR0ZW1wdCA8IGF0dGVtcHRCdWRnZXQgKyA2OyBhdHRlbXB0KyspIHtcbiAgICBjb25zdCB7IHNuYWtlcywgc29sdXRpb25PcmRlciwgc3RhdHMgfSA9IGdlbmVyYXRlUmV2ZXJzZURBR1NuYWtlcyhcbiAgICAgIHNhZmVMZXZlbCxcbiAgICAgIHNwZWMud2lkdGgsXG4gICAgICBzcGVjLmhlaWdodCxcbiAgICAgIHNwZWMudGFyZ2V0RmlsbCxcbiAgICAgIHNwZWMubWluTGVuLFxuICAgICAgc3BlYy5tYXhMZW4sXG4gICAgICBhdHRlbXB0XG4gICAgKTtcbiAgICBjb25zdCBtZWNoYW5pY0hpbnRzID0gYXBwbHlBZHZhbmNlZE1lY2hhbmljcyhzYWZlTGV2ZWwsIHNuYWtlcywgc3RhdHMsIHNwZWMuaXNCb3NzKTtcbiAgICBjb25zdCBjb25maWc6IExldmVsQ29uZmlnID0ge1xuICAgICAgbGV2ZWxOdW1iZXI6IHNhZmVMZXZlbCxcbiAgICAgIHdpZHRoOiBzcGVjLndpZHRoLFxuICAgICAgaGVpZ2h0OiBzcGVjLmhlaWdodCxcbiAgICAgIGlzQm9zczogc3BlYy5pc0Jvc3MsXG4gICAgICB0aGVtZSxcbiAgICAgIHNuYWtlcyxcbiAgICAgIHNvbHV0aW9uT3JkZXIsXG4gICAgICBtZWNoYW5pY0hpbnRzLFxuICAgIH07XG5cbiAgICBpZiAoc25ha2VzLmxlbmd0aCA+PSAzICYmIHZlcmlmeUxldmVsU29sdmFibGUoY29uZmlnKSkge1xuICAgICAgY29uc3QgZmlsbGVkID0gc25ha2VzLnJlZHVjZSgoYWNjLCBzKSA9PiBhY2MgKyBzLmNlbGxzLmxlbmd0aCwgMCk7XG4gICAgICBjb25zdCBxdWFsaXR5ID1cbiAgICAgICAgc3RhdHMubWF4RGVwdGggKiAxMiArXG4gICAgICAgIChzbmFrZXMubGVuZ3RoIC0gc3RhdHMuaW5pdGlhbENsZWFyYWJsZXMgKiAyKSAqIDMgK1xuICAgICAgICBmaWxsZWQgKiAwLjY7XG4gICAgICBpZiAocXVhbGl0eSA+IGJlc3RRdWFsaXR5KSB7XG4gICAgICAgIGJlc3RRdWFsaXR5ID0gcXVhbGl0eTtcbiAgICAgICAgYmVzdENvbmZpZyA9IGNvbmZpZztcbiAgICAgIH1cbiAgICAgIGlmIChhdHRlbXB0ID49IGF0dGVtcHRCdWRnZXQgLSAxICYmIGJlc3RDb25maWcpIHtcbiAgICAgICAgYnJlYWs7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgaWYgKGJlc3RDb25maWcpIHtcbiAgICByZXR1cm4gYmVzdENvbmZpZztcbiAgfVxuXG4gIC8vIEZhbGxiYWNrIHdpdGhvdXQgbWVjaGFuaWNzIGlmIGVkZ2UgY2FzZSBvY2N1cnJlZCAoZ3VhcmFudGVlZCB2YWxpZCBEQUcpXG4gIGNvbnN0IHsgc25ha2VzLCBzb2x1dGlvbk9yZGVyIH0gPSBnZW5lcmF0ZVJldmVyc2VEQUdTbmFrZXMoXG4gICAgc2FmZUxldmVsLFxuICAgIHNwZWMud2lkdGgsXG4gICAgc3BlYy5oZWlnaHQsXG4gICAgMC41NSxcbiAgICAyLFxuICAgIDQsXG4gICAgOTk5XG4gICk7XG4gIHJldHVybiB7XG4gICAgbGV2ZWxOdW1iZXI6IHNhZmVMZXZlbCxcbiAgICB3aWR0aDogc3BlYy53aWR0aCxcbiAgICBoZWlnaHQ6IHNwZWMuaGVpZ2h0LFxuICAgIGlzQm9zczogc3BlYy5pc0Jvc3MsXG4gICAgdGhlbWUsXG4gICAgc25ha2VzLFxuICAgIHNvbHV0aW9uT3JkZXIsXG4gICAgbWVjaGFuaWNIaW50czogW10sXG4gIH07XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgTUFDQVJPTl9DT0xPUlMsIE9VVExJTkVfQ09MT1IgfSBmcm9tICcuL2NvbnN0YW50cyc7XG5pbXBvcnQgeyBkaXJEZWx0YSB9IGZyb20gJy4vbGV2ZWxHZW5lcmF0b3InO1xuaW1wb3J0IHsgRGlyZWN0aW9uLCBHcmlkUG9pbnQsIFNraW5JZCwgU25ha2VFbnRpdHksIFNuYWtlRXhwcmVzc2lvbiB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFNuYWtlVmlzdWFsU3RhdGUge1xuICBlbnRpdHk6IFNuYWtlRW50aXR5O1xuICBzbGlkZVByb2dyZXNzOiBudW1iZXI7IC8vIGluIGdyaWQgY2VsbHM7IDwwIGFudGljaXBhdGlvbiwgPjAgc2xpZGluZyBmb3J3YXJkXG4gIHNxdWFzaFg6IG51bWJlcjtcbiAgc3F1YXNoWTogbnVtYmVyO1xuICBleHByZXNzaW9uOiBTbmFrZUV4cHJlc3Npb247XG4gIGJsaW5rVGltZXI6IG51bWJlcjtcbiAgaXNCbGlua2luZzogYm9vbGVhbjtcbiAgdG9uZ3VlVGltZXI6IG51bWJlcjtcbiAgaXNUb25ndWVPdXQ6IGJvb2xlYW47XG4gIHdpZ2dsZVBoYXNlOiBudW1iZXI7XG4gIGRpenp5UGhhc2U6IG51bWJlcjtcbiAgaGludGVkOiBib29sZWFuO1xuICBzY2FubmVkOiBib29sZWFuO1xuICBvcGFjaXR5OiBudW1iZXI7XG4gIHN3aXJsQW5nbGU6IG51bWJlcjtcbiAgc3dpcmxTY2FsZTogbnVtYmVyO1xufVxuXG5mdW5jdGlvbiBzYW1wbGVFeHRlbmRlZFBvbHlsaW5lKFxuICBleHRlbmRlZDogR3JpZFBvaW50W10sXG4gIGRpc3Q6IG51bWJlclxuKTogeyB4OiBudW1iZXI7IHk6IG51bWJlcjsgYW5nbGU6IG51bWJlciB9IHtcbiAgY29uc3QgbWF4SWR4ID0gZXh0ZW5kZWQubGVuZ3RoIC0gMTtcbiAgY29uc3QgY2xhbXBlZCA9IE1hdGgubWF4KDAsIE1hdGgubWluKG1heElkeCwgZGlzdCkpO1xuICBjb25zdCBpZHggPSBNYXRoLm1pbihtYXhJZHggLSAxLCBNYXRoLmZsb29yKGNsYW1wZWQpKTtcbiAgY29uc3QgZnJhYyA9IGNsYW1wZWQgLSBpZHg7XG4gIGNvbnN0IGEgPSBleHRlbmRlZFtpZHhdO1xuICBjb25zdCBiID0gZXh0ZW5kZWRbaWR4ICsgMV07XG4gIHJldHVybiB7XG4gICAgeDogYS54ICsgKGIueCAtIGEueCkgKiBmcmFjLFxuICAgIHk6IGEueSArIChiLnkgLSBhLnkpICogZnJhYyxcbiAgICBhbmdsZTogTWF0aC5hdGFuMihiLnkgLSBhLnksIGIueCAtIGEueCksXG4gIH07XG59XG5cbmZ1bmN0aW9uIGRpclRvQW5nbGUoZGlyOiBEaXJlY3Rpb24pOiBudW1iZXIge1xuICBzd2l0Y2ggKGRpcikge1xuICAgIGNhc2UgJ3JpZ2h0JzpcbiAgICAgIHJldHVybiAwO1xuICAgIGNhc2UgJ2Rvd24nOlxuICAgICAgcmV0dXJuIE1hdGguUEkgLyAyO1xuICAgIGNhc2UgJ2xlZnQnOlxuICAgICAgcmV0dXJuIE1hdGguUEk7XG4gICAgY2FzZSAndXAnOlxuICAgICAgcmV0dXJuIC1NYXRoLlBJIC8gMjtcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgU25ha2VWaXN1YWwge1xuICBwdWJsaWMgcmVhZG9ubHkgaWQ6IG51bWJlcjtcbiAgcHVibGljIHN0YXRlOiBTbmFrZVZpc3VhbFN0YXRlO1xuICBwdWJsaWMgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGdmeDogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGJhZGdlSWNvbjogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYWxhcm1UZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGljZVRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgY3VycmVudEJhZGdlS2V5ID0gJyc7XG5cbiAgY29uc3RydWN0b3Ioc2NlbmU6IFBoYXNlci5TY2VuZSwgZW50aXR5OiBTbmFrZUVudGl0eSwgc2VlZEluZGV4OiBudW1iZXIpIHtcbiAgICB0aGlzLmlkID0gZW50aXR5LmlkO1xuICAgIHRoaXMuc3RhdGUgPSB7XG4gICAgICBlbnRpdHksXG4gICAgICBzbGlkZVByb2dyZXNzOiAwLFxuICAgICAgc3F1YXNoWDogMSxcbiAgICAgIHNxdWFzaFk6IDEsXG4gICAgICBleHByZXNzaW9uOiAnaWRsZScsXG4gICAgICBibGlua1RpbWVyOiAxLjUgKyAoKHNlZWRJbmRleCAqIDEuMzcpICUgMy4yKSxcbiAgICAgIGlzQmxpbmtpbmc6IGZhbHNlLFxuICAgICAgdG9uZ3VlVGltZXI6IDIuMiArICgoc2VlZEluZGV4ICogMC45MSkgJSAzLjUpLFxuICAgICAgaXNUb25ndWVPdXQ6IGZhbHNlLFxuICAgICAgd2lnZ2xlUGhhc2U6IHNlZWRJbmRleCAqIDEuMSxcbiAgICAgIGRpenp5UGhhc2U6IDAsXG4gICAgICBoaW50ZWQ6IGZhbHNlLFxuICAgICAgc2Nhbm5lZDogZmFsc2UsXG4gICAgICBvcGFjaXR5OiAxLFxuICAgICAgc3dpcmxBbmdsZTogMCxcbiAgICAgIHN3aXJsU2NhbGU6IDEsXG4gICAgfTtcblxuICAgIHRoaXMuY29udGFpbmVyID0gc2NlbmUuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICB0aGlzLmdmeCA9IHNjZW5lLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuY29udGFpbmVyLmFkZCh0aGlzLmdmeCk7XG5cbiAgICB0aGlzLmJhZGdlSWNvbiA9IHNjZW5lLmFkZC5pbWFnZSgwLCAwLCAncHJvcF9naWZ0Jyk7XG4gICAgdGhpcy5iYWRnZUljb24uc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5jb250YWluZXIuYWRkKHRoaXMuYmFkZ2VJY29uKTtcblxuICAgIHRoaXMuaWNlVGV4dCA9IHNjZW5lLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogXCInTGlsaXRhT25lJywgJ1ZhcmVsYVJvdW5kJywgJ01pY3Jvc29mdCBZYUhlaScsIHNhbnMtc2VyaWZcIixcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI0ZGRkZGRicsXG4gICAgICAgIHN0cm9rZTogJyMyNDVCN0EnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuaWNlVGV4dC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmNvbnRhaW5lci5hZGQodGhpcy5pY2VUZXh0KTtcblxuICAgIHRoaXMuYWxhcm1UZXh0ID0gc2NlbmUuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiBcIidMaWxpdGFPbmUnLCAnVmFyZWxhUm91bmQnLCAnTWljcm9zb2Z0IFlhSGVpJywgc2Fucy1zZXJpZlwiLFxuICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjRkZGRkZGJyxcbiAgICAgICAgc3Ryb2tlOiAnIzNBMjQzOCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5hbGFybVRleHQuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5jb250YWluZXIuYWRkKHRoaXMuYWxhcm1UZXh0KTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVJZGxlKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzID0gdGhpcy5zdGF0ZTtcbiAgICBzLndpZ2dsZVBoYXNlICs9IGR0ICogMi40O1xuICAgIGlmIChzLmV4cHJlc3Npb24gPT09ICdkaXp6eScpIHtcbiAgICAgIHMuZGl6enlQaGFzZSArPSBkdCAqIDYuNTtcbiAgICB9XG5cbiAgICBzLmJsaW5rVGltZXIgLT0gZHQ7XG4gICAgaWYgKHMuYmxpbmtUaW1lciA8PSAwKSB7XG4gICAgICBpZiAocy5pc0JsaW5raW5nKSB7XG4gICAgICAgIHMuaXNCbGlua2luZyA9IGZhbHNlO1xuICAgICAgICBzLmJsaW5rVGltZXIgPSAyLjYgKyBNYXRoLnJhbmRvbSgpICogMi40O1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcy5pc0JsaW5raW5nID0gdHJ1ZTtcbiAgICAgICAgcy5ibGlua1RpbWVyID0gMC4xMztcbiAgICAgIH1cbiAgICB9XG5cbiAgICBzLnRvbmd1ZVRpbWVyIC09IGR0O1xuICAgIGlmIChzLnRvbmd1ZVRpbWVyIDw9IDApIHtcbiAgICAgIGlmIChzLmlzVG9uZ3VlT3V0KSB7XG4gICAgICAgIHMuaXNUb25ndWVPdXQgPSBmYWxzZTtcbiAgICAgICAgcy50b25ndWVUaW1lciA9IDIuOCArIE1hdGgucmFuZG9tKCkgKiAyLjg7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzLmlzVG9uZ3VlT3V0ID0gdHJ1ZTtcbiAgICAgICAgcy50b25ndWVUaW1lciA9IDAuMjg7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGRlc3Ryb3koKTogdm9pZCB7XG4gICAgdGhpcy5jb250YWluZXIuZGVzdHJveSh0cnVlKTtcbiAgfVxuXG4gIHB1YmxpYyByZW5kZXIoXG4gICAgY2VsbFNpemU6IG51bWJlcixcbiAgICBib2FyZE9yaWdpblg6IG51bWJlcixcbiAgICBib2FyZE9yaWdpblk6IG51bWJlcixcbiAgICBib2FyZFdpZHRoOiBudW1iZXIsXG4gICAgYm9hcmRIZWlnaHQ6IG51bWJlcixcbiAgICBza2luOiBTa2luSWQsXG4gICAgdGltZVNlYzogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHN0ID0gdGhpcy5zdGF0ZTtcbiAgICBjb25zdCBlbnRpdHkgPSBzdC5lbnRpdHk7XG4gICAgaWYgKGVudGl0eS5yZW1vdmVkICYmIHN0Lm9wYWNpdHkgPD0gMC4wMSkge1xuICAgICAgdGhpcy5jb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMuY29udGFpbmVyLnNldFZpc2libGUodHJ1ZSk7XG4gICAgdGhpcy5jb250YWluZXIuc2V0QWxwaGEoc3Qub3BhY2l0eSk7XG5cbiAgICBjb25zdCBnID0gdGhpcy5nZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgY29uc3QgcGFsZXR0ZSA9IE1BQ0FST05fQ09MT1JTW2VudGl0eS5jb2xvcl07XG4gICAgY29uc3QgbGVuID0gZW50aXR5LmNlbGxzLmxlbmd0aDtcbiAgICBjb25zdCBib2R5V2lkdGggPSBjZWxsU2l6ZSAqIDAuNTY7XG4gICAgY29uc3Qgb3V0bGluZVdpZHRoID0gTWF0aC5tYXgoMi42LCBjZWxsU2l6ZSAqIDAuMDg1KTtcblxuICAgIC8vIEJ1aWxkIGV4dGVuZGVkIHNwaW5lIGZyb20gVGFpbCAtPiBIZWFkIC0+IFJheSBwYXN0IGJvYXJkIGVkZ2VcbiAgICBjb25zdCB7IHg6IGR4LCB5OiBkeSB9ID0gZGlyRGVsdGEoZW50aXR5LmRpcik7XG4gICAgY29uc3QgcmV2ZXJzZWQgPSBbLi4uZW50aXR5LmNlbGxzXS5yZXZlcnNlKCk7XG4gICAgY29uc3QgbWF4RXh0cmEgPSBNYXRoLm1heChib2FyZFdpZHRoLCBib2FyZEhlaWdodCkgKyBsZW4gKyA0O1xuICAgIGNvbnN0IGhlYWRDZWxsID0gZW50aXR5LmNlbGxzWzBdO1xuICAgIGNvbnN0IGV4dGVuZGVkOiBHcmlkUG9pbnRbXSA9IFsuLi5yZXZlcnNlZF07XG4gICAgZm9yIChsZXQgc3RlcCA9IDE7IHN0ZXAgPD0gbWF4RXh0cmE7IHN0ZXArKykge1xuICAgICAgZXh0ZW5kZWQucHVzaCh7IHg6IGhlYWRDZWxsLnggKyBkeCAqIHN0ZXAsIHk6IGhlYWRDZWxsLnkgKyBkeSAqIHN0ZXAgfSk7XG4gICAgfVxuXG4gICAgY29uc3Qgc3RhcnREaXN0ID0gTWF0aC5tYXgoMCwgc3Quc2xpZGVQcm9ncmVzcyk7XG4gICAgY29uc3QgZW5kRGlzdCA9IE1hdGgubWF4KHN0YXJ0RGlzdCArIDAuMTUsIHN0LnNsaWRlUHJvZ3Jlc3MgKyAobGVuIC0gMSkpO1xuXG4gICAgLy8gQ29udmVydCBncmlkIGNvb3JkIHRvIHNjcmVlbiBzcGFjZSAocmVsYXRpdmUgdG8gY29udGFpbmVyIGF0IDAsMCwgb3Igc3dpcmwgcGl2b3QpXG4gICAgY29uc3QgdG9QeCA9IChneDogbnVtYmVyLCBneTogbnVtYmVyKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9ID0+ICh7XG4gICAgICB4OiBib2FyZE9yaWdpblggKyAoZ3ggKyAwLjUpICogY2VsbFNpemUsXG4gICAgICB5OiBib2FyZE9yaWdpblkgKyAoZ3kgKyAwLjUpICogY2VsbFNpemUsXG4gICAgfSk7XG5cbiAgICBjb25zdCB0YWlsU2FtcGxlID0gc2FtcGxlRXh0ZW5kZWRQb2x5bGluZShleHRlbmRlZCwgc3RhcnREaXN0KTtcbiAgICBjb25zdCBoZWFkU2FtcGxlID0gc2FtcGxlRXh0ZW5kZWRQb2x5bGluZShleHRlbmRlZCwgZW5kRGlzdCk7XG5cbiAgICAvLyBCdWlsZCBzYW1wbGVkIHBhdGggdmVydGljZXMgaW4gcGl4ZWwgY29vcmRpbmF0ZXNcbiAgICBjb25zdCByYXdQdHM6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfVtdID0gW3RvUHgodGFpbFNhbXBsZS54LCB0YWlsU2FtcGxlLnkpXTtcbiAgICBjb25zdCBmaXJzdEludCA9IE1hdGguZmxvb3Ioc3RhcnREaXN0KSArIDE7XG4gICAgY29uc3QgbGFzdEludCA9IE1hdGguZmxvb3IoZW5kRGlzdCk7XG4gICAgZm9yIChsZXQgaSA9IGZpcnN0SW50OyBpIDw9IGxhc3RJbnQ7IGkrKykge1xuICAgICAgaWYgKGkgPj0gMCAmJiBpIDwgZXh0ZW5kZWQubGVuZ3RoKSB7XG4gICAgICAgIHJhd1B0cy5wdXNoKHRvUHgoZXh0ZW5kZWRbaV0ueCwgZXh0ZW5kZWRbaV0ueSkpO1xuICAgICAgfVxuICAgIH1cbiAgICByYXdQdHMucHVzaCh0b1B4KGhlYWRTYW1wbGUueCwgaGVhZFNhbXBsZS55KSk7XG5cbiAgICAvLyBTdWJ0bGUgaWRsZSBicmVhdGhpbmcgLyBzcXVhc2ggb2Zmc2V0IG9uIGhlYWRcbiAgICBjb25zdCB3aWdnbGUgPVxuICAgICAgc3Quc2xpZGVQcm9ncmVzcyA9PT0gMCAmJiAhZW50aXR5LmljZUNvdW50ICYmICFlbnRpdHkuaXNMb2NrZWRcbiAgICAgICAgPyBNYXRoLnNpbihzdC53aWdnbGVQaGFzZSkgKiBjZWxsU2l6ZSAqIDAuMDIyXG4gICAgICAgIDogMDtcblxuICAgIC8vIEFwcGx5IHN3aXJsIHRyYW5zZm9ybSBpZiB2YWN1dW1pbmdcbiAgICBpZiAoc3Quc3dpcmxTY2FsZSA8IDAuOTkgfHwgc3Quc3dpcmxBbmdsZSAhPT0gMCkge1xuICAgICAgY29uc3QgaGVhZFB4ID0gcmF3UHRzW3Jhd1B0cy5sZW5ndGggLSAxXTtcbiAgICAgIHRoaXMuY29udGFpbmVyLnNldFBvc2l0aW9uKGhlYWRQeC54LCBoZWFkUHgueSk7XG4gICAgICB0aGlzLmNvbnRhaW5lci5zZXRSb3RhdGlvbihzdC5zd2lybEFuZ2xlKTtcbiAgICAgIHRoaXMuY29udGFpbmVyLnNldFNjYWxlKHN0LnN3aXJsU2NhbGUpO1xuICAgICAgZm9yIChjb25zdCBwIG9mIHJhd1B0cykge1xuICAgICAgICBwLnggLT0gaGVhZFB4Lng7XG4gICAgICAgIHAueSAtPSBoZWFkUHgueTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5jb250YWluZXIuc2V0UG9zaXRpb24oMCwgMCk7XG4gICAgICB0aGlzLmNvbnRhaW5lci5zZXRSb3RhdGlvbigwKTtcbiAgICAgIHRoaXMuY29udGFpbmVyLnNldFNjYWxlKDEpO1xuICAgIH1cblxuICAgIC8vIEhlbHBlciB0byBzdHJva2UgdGhlIHBvbHlsaW5lIHBhdGggQU5EIHJvdW5kIGV2ZXJ5IHZlcnRleCBqb2luXG4gICAgY29uc3Qgc3Ryb2tlU3BpbmVXaXRoUm91bmRKb2lucyA9IChcbiAgICAgIHdpZHRoOiBudW1iZXIsXG4gICAgICBjb2xvcjogbnVtYmVyLFxuICAgICAgYWxwaGEgPSAxLFxuICAgICAgb2Zmc2V0WSA9IDBcbiAgICApID0+IHtcbiAgICAgIGcubGluZVN0eWxlKHdpZHRoLCBjb2xvciwgYWxwaGEpO1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcubW92ZVRvKHJhd1B0c1swXS54LCByYXdQdHNbMF0ueSArIG9mZnNldFkpO1xuICAgICAgZm9yIChsZXQgaSA9IDE7IGkgPCByYXdQdHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgZy5saW5lVG8ocmF3UHRzW2ldLngsIHJhd1B0c1tpXS55ICsgb2Zmc2V0WSk7XG4gICAgICB9XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICAgIGcuZmlsbFN0eWxlKGNvbG9yLCBhbHBoYSk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHJhd1B0cy5sZW5ndGggLSAxOyBpKyspIHtcbiAgICAgICAgZy5maWxsQ2lyY2xlKHJhd1B0c1tpXS54LCByYXdQdHNbaV0ueSArIG9mZnNldFksIHdpZHRoIC8gMik7XG4gICAgICB9XG4gICAgfTtcblxuICAgIGNvbnN0IGRyYXdDYXBDaXJjbGUgPSAoeDogbnVtYmVyLCB5OiBudW1iZXIsIHI6IG51bWJlciwgY29sb3I6IG51bWJlciwgYWxwaGEgPSAxKSA9PiB7XG4gICAgICBnLmZpbGxTdHlsZShjb2xvciwgYWxwaGEpO1xuICAgICAgZy5maWxsQ2lyY2xlKHgsIHksIHIpO1xuICAgIH07XG5cbiAgICAvLyAxLiBTY2FuIC8gSGludCBnbG93aW5nIGF1cmEgdW5kZXJuZWF0aFxuICAgIGlmIChzdC5zY2FubmVkIHx8IHN0LmhpbnRlZCkge1xuICAgICAgY29uc3QgcHVsc2UgPSAwLjY1ICsgMC4zNSAqIE1hdGguc2luKHRpbWVTZWMgKiA3KTtcbiAgICAgIGNvbnN0IGF1cmFDb2xvciA9IHN0LmhpbnRlZCA/IDB4ZmZkMTVjIDogMHgzZWYwOTU7XG4gICAgICBjb25zdCBhdXJhVyA9IGJvZHlXaWR0aCArIG91dGxpbmVXaWR0aCAqIDIgKyBjZWxsU2l6ZSAqICgwLjE2ICsgMC4wNiAqIHB1bHNlKTtcbiAgICAgIHN0cm9rZVNwaW5lV2l0aFJvdW5kSm9pbnMoYXVyYVcsIGF1cmFDb2xvciwgMC41NSArIDAuMjUgKiBwdWxzZSk7XG4gICAgICBkcmF3Q2FwQ2lyY2xlKFxuICAgICAgICByYXdQdHNbcmF3UHRzLmxlbmd0aCAtIDFdLngsXG4gICAgICAgIHJhd1B0c1tyYXdQdHMubGVuZ3RoIC0gMV0ueSxcbiAgICAgICAgKGJvZHlXaWR0aCAqIDEuMTUgKyBvdXRsaW5lV2lkdGggKiAyICsgY2VsbFNpemUgKiAwLjE4KSAvIDIsXG4gICAgICAgIGF1cmFDb2xvcixcbiAgICAgICAgMC42NVxuICAgICAgKTtcbiAgICB9XG5cbiAgICAvLyAyLiBBY3J5bGljIERyb3AgU2hhZG93XG4gICAgY29uc3Qgc2hhZG93T2Zmc2V0ID0gTWF0aC5tYXgoMywgY2VsbFNpemUgKiAwLjA3KTtcbiAgICBzdHJva2VTcGluZVdpdGhSb3VuZEpvaW5zKGJvZHlXaWR0aCArIG91dGxpbmVXaWR0aCAqIDIsIDB4MmExODI5LCAwLjIsIHNoYWRvd09mZnNldCk7XG5cbiAgICAvLyAzLiBUaGljayBEYXJrIE91dGVyIE91dGxpbmUgKDNweCsgYWNyeWxpYyBsb29rKVxuICAgIGNvbnN0IG91dGVyVyA9IGJvZHlXaWR0aCArIG91dGxpbmVXaWR0aCAqIDI7XG4gICAgc3Ryb2tlU3BpbmVXaXRoUm91bmRKb2lucyhvdXRlclcsIE9VVExJTkVfQ09MT1IsIDEpO1xuXG4gICAgLy8gNC4gTWFpbiBNYWNhcm9uIEJvZHkgRmlsbCAoc2tpbi1hd2FyZSlcbiAgICBpZiAoc2tpbiA9PT0gJ2hvdGRvZycpIHtcbiAgICAgIC8vIFRvYXN0ZWQgYnVuIGJhc2UgKyBpbm5lciBzYXVzYWdlXG4gICAgICBzdHJva2VTcGluZVdpdGhSb3VuZEpvaW5zKGJvZHlXaWR0aCwgMHhmMmJhNzQsIDEpO1xuICAgICAgc3Ryb2tlU3BpbmVXaXRoUm91bmRKb2lucyhib2R5V2lkdGggKiAwLjYyLCBwYWxldHRlLm1haW4sIDEpO1xuICAgICAgLy8gTXVzdGFyZCB3YXZlXG4gICAgICBzdHJva2VTcGluZVdpdGhSb3VuZEpvaW5zKGJvZHlXaWR0aCAqIDAuMTYsIDB4ZmZlMDY2LCAwLjk1LCAtYm9keVdpZHRoICogMC4wNSk7XG4gICAgfSBlbHNlIGlmIChza2luID09PSAnbmVvbicpIHtcbiAgICAgIHN0cm9rZVNwaW5lV2l0aFJvdW5kSm9pbnMoYm9keVdpZHRoLCAweDJkMjg1MiwgMSk7XG4gICAgICBzdHJva2VTcGluZVdpdGhSb3VuZEpvaW5zKGJvZHlXaWR0aCAqIDAuNzgsIHBhbGV0dGUubWFpbiwgMC45KTtcbiAgICAgIC8vIEdsb3dpbmcgaW5uZXIgY2lyY3VpdCBsaW5lXG4gICAgICBzdHJva2VTcGluZVdpdGhSb3VuZEpvaW5zKGJvZHlXaWR0aCAqIDAuMiwgMHg5Y2Y4ZmYsIDAuOTUpO1xuICAgIH0gZWxzZSB7XG4gICAgICBzdHJva2VTcGluZVdpdGhSb3VuZEpvaW5zKGJvZHlXaWR0aCwgcGFsZXR0ZS5tYWluLCAxKTtcbiAgICAgIC8vIEdsb3NzeSB0b3Agc3BlY3VsYXIgaGlnaGxpZ2h0IGJhbmRcbiAgICAgIHN0cm9rZVNwaW5lV2l0aFJvdW5kSm9pbnMoYm9keVdpZHRoICogMC4zNCwgcGFsZXR0ZS5oaWdobGlnaHQsIDAuNzIsIC1ib2R5V2lkdGggKiAwLjE0KTtcbiAgICB9XG5cbiAgICAvLyBTa2luIHNlZ21lbnQgcGF0dGVybnMgYWxvbmcgYm9keVxuICAgIGlmIChza2luID09PSAnbHVja3ljYXQnIHx8IHNraW4gPT09ICdkcmFnb24nIHx8IHNraW4gPT09ICdwdWRkaW5nJykge1xuICAgICAgY29uc3Qgc2VnU3RlcCA9IDAuNzU7XG4gICAgICBmb3IgKGxldCBkID0gc3RhcnREaXN0ICsgMC41NTsgZCA8IGVuZERpc3QgLSAwLjM1OyBkICs9IHNlZ1N0ZXApIHtcbiAgICAgICAgY29uc3Qgc3AgPSBzYW1wbGVFeHRlbmRlZFBvbHlsaW5lKGV4dGVuZGVkLCBkKTtcbiAgICAgICAgY29uc3QgcHggPSB0b1B4KHNwLngsIHNwLnkpO1xuICAgICAgICBjb25zdCBhZGpYID0gc3Quc3dpcmxTY2FsZSA8IDAuOTkgPyBweC54IC0gcmF3UHRzW3Jhd1B0cy5sZW5ndGggLSAxXS54IDogcHgueDtcbiAgICAgICAgY29uc3QgYWRqWSA9IHN0LnN3aXJsU2NhbGUgPCAwLjk5ID8gcHgueSAtIHJhd1B0c1tyYXdQdHMubGVuZ3RoIC0gMV0ueSA6IHB4Lnk7XG4gICAgICAgIGlmIChza2luID09PSAnbHVja3ljYXQnKSB7XG4gICAgICAgICAgZy5maWxsU3R5bGUocGFsZXR0ZS5kYXJrLCAwLjQ1KTtcbiAgICAgICAgICBnLmZpbGxDaXJjbGUoYWRqWCwgYWRqWSwgYm9keVdpZHRoICogMC4xNik7XG4gICAgICAgIH0gZWxzZSBpZiAoc2tpbiA9PT0gJ2RyYWdvbicpIHtcbiAgICAgICAgICBnLmZpbGxTdHlsZSgweGZmZTE3OCwgMC44NSk7XG4gICAgICAgICAgZy5maWxsQ2lyY2xlKGFkalgsIGFkalksIGJvZHlXaWR0aCAqIDAuMTYpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGcuZmlsbFN0eWxlKDB4ZmZmZmZmLCAwLjQyKTtcbiAgICAgICAgICBnLmZpbGxDaXJjbGUoYWRqWCAtIGJvZHlXaWR0aCAqIDAuMSwgYWRqWSAtIGJvZHlXaWR0aCAqIDAuMTgsIGJvZHlXaWR0aCAqIDAuMDgpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNS4gUm91bmRlZCBUYWlsIEFjY2VudFxuICAgIGNvbnN0IHRhaWxQeCA9IHJhd1B0c1swXTtcbiAgICBpZiAoc2tpbiA9PT0gJ2x1Y2t5Y2F0Jykge1xuICAgICAgLy8gQ3V0ZSBjdXJsZWQgY2F0IHRhaWwgdGlwXG4gICAgICBjb25zdCB0aXBYID0gdGFpbFB4LnggLSBNYXRoLmNvcyh0YWlsU2FtcGxlLmFuZ2xlKSAqIGNlbGxTaXplICogMC4xODtcbiAgICAgIGNvbnN0IHRpcFkgPSB0YWlsUHgueSAtIE1hdGguc2luKHRhaWxTYW1wbGUuYW5nbGUpICogY2VsbFNpemUgKiAwLjE4O1xuICAgICAgZy5maWxsU3R5bGUoT1VUTElORV9DT0xPUiwgMSk7XG4gICAgICBnLmZpbGxDaXJjbGUodGlwWCwgdGlwWSwgYm9keVdpZHRoICogMC4zNiArIG91dGxpbmVXaWR0aCk7XG4gICAgICBnLmZpbGxTdHlsZShwYWxldHRlLmhpZ2hsaWdodCwgMSk7XG4gICAgICBnLmZpbGxDaXJjbGUodGlwWCwgdGlwWSwgYm9keVdpZHRoICogMC4zNik7XG4gICAgfSBlbHNlIGlmIChza2luID09PSAnZHJhZ29uJykge1xuICAgICAgY29uc3QgdGlwWCA9IHRhaWxQeC54IC0gTWF0aC5jb3ModGFpbFNhbXBsZS5hbmdsZSkgKiBjZWxsU2l6ZSAqIDAuMTY7XG4gICAgICBjb25zdCB0aXBZID0gdGFpbFB4LnkgLSBNYXRoLnNpbih0YWlsU2FtcGxlLmFuZ2xlKSAqIGNlbGxTaXplICogMC4xNjtcbiAgICAgIGcuZmlsbFN0eWxlKE9VVExJTkVfQ09MT1IsIDEpO1xuICAgICAgZy5maWxsQ2lyY2xlKHRpcFgsIHRpcFksIGJvZHlXaWR0aCAqIDAuMzIgKyBvdXRsaW5lV2lkdGgpO1xuICAgICAgZy5maWxsU3R5bGUoMHhmZmQxNWMsIDEpO1xuICAgICAgZy5maWxsQ2lyY2xlKHRpcFgsIHRpcFksIGJvZHlXaWR0aCAqIDAuMzIpO1xuICAgIH1cblxuICAgIC8vIDYuIExvY2tlZCBDaGFpbnMgT3ZlcmxheSAoaXJvbiBjaGFpbnMgd3JhcHBpbmcgc2VnbWVudHMpXG4gICAgaWYgKGVudGl0eS5pc0xvY2tlZCkge1xuICAgICAgZm9yIChsZXQgZCA9IHN0YXJ0RGlzdCArIDAuMzU7IGQgPCBlbmREaXN0IC0gMC4xNTsgZCArPSAwLjY1KSB7XG4gICAgICAgIGNvbnN0IHNwID0gc2FtcGxlRXh0ZW5kZWRQb2x5bGluZShleHRlbmRlZCwgZCk7XG4gICAgICAgIGNvbnN0IHJhd1B4ID0gdG9QeChzcC54LCBzcC55KTtcbiAgICAgICAgY29uc3QgcHggPVxuICAgICAgICAgIHN0LnN3aXJsU2NhbGUgPCAwLjk5XG4gICAgICAgICAgICA/IHsgeDogcmF3UHgueCAtIHJhd1B0c1tyYXdQdHMubGVuZ3RoIC0gMV0ueCwgeTogcmF3UHgueSAtIHJhd1B0c1tyYXdQdHMubGVuZ3RoIC0gMV0ueSB9XG4gICAgICAgICAgICA6IHJhd1B4O1xuICAgICAgICBjb25zdCBwZXJwWCA9IC1NYXRoLnNpbihzcC5hbmdsZSkgKiBib2R5V2lkdGggKiAwLjUyO1xuICAgICAgICBjb25zdCBwZXJwWSA9IE1hdGguY29zKHNwLmFuZ2xlKSAqIGJvZHlXaWR0aCAqIDAuNTI7XG4gICAgICAgIGNvbnN0IHNsYW50WCA9IE1hdGguY29zKHNwLmFuZ2xlKSAqIGJvZHlXaWR0aCAqIDAuMTQ7XG4gICAgICAgIGNvbnN0IHNsYW50WSA9IE1hdGguc2luKHNwLmFuZ2xlKSAqIGJvZHlXaWR0aCAqIDAuMTQ7XG4gICAgICAgIGcubGluZVN0eWxlKE1hdGgubWF4KDMuNSwgY2VsbFNpemUgKiAwLjA5NSksIDB4MmMzYTRhLCAwLjk4KTtcbiAgICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgICAgZy5tb3ZlVG8ocHgueCAtIHBlcnBYIC0gc2xhbnRYLCBweC55IC0gcGVycFkgLSBzbGFudFkpO1xuICAgICAgICBnLmxpbmVUbyhweC54ICsgcGVycFggKyBzbGFudFgsIHB4LnkgKyBwZXJwWSArIHNsYW50WSk7XG4gICAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgICAgICBnLmxpbmVTdHlsZShNYXRoLm1heCgxLjgsIGNlbGxTaXplICogMC4wNDUpLCAweGM1ZDhlYSwgMC45OCk7XG4gICAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICAgIGcubW92ZVRvKHB4LnggLSBwZXJwWCAtIHNsYW50WCwgcHgueSAtIHBlcnBZIC0gc2xhbnRZKTtcbiAgICAgICAgZy5saW5lVG8ocHgueCArIHBlcnBYICsgc2xhbnRYLCBweC55ICsgcGVycFkgKyBzbGFudFkpO1xuICAgICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICAgICAgLy8gU21hbGwgY2hhaW4gbGluayBzdHVkXG4gICAgICAgIGcuZmlsbFN0eWxlKDB4MmMzYTRhLCAxKTtcbiAgICAgICAgZy5maWxsQ2lyY2xlKHB4LngsIHB4LnksIE1hdGgubWF4KDIuNSwgY2VsbFNpemUgKiAwLjA3KSk7XG4gICAgICAgIGcuZmlsbFN0eWxlKDB4ZGJlOWY2LCAxKTtcbiAgICAgICAgZy5maWxsQ2lyY2xlKHB4LngsIHB4LnksIE1hdGgubWF4KDEuMywgY2VsbFNpemUgKiAwLjAzNikpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDcuIEhlYWQgUmVuZGVyaW5nICh1bmxlc3MgaGlkZGVuIGJ5IG15c3RlcnkgZ2lmdCBib3gpXG4gICAgY29uc3QgaGVhZFB4ID0gcmF3UHRzW3Jhd1B0cy5sZW5ndGggLSAxXTtcbiAgICBjb25zdCBoZWFkQW5nbGUgPSBkaXJUb0FuZ2xlKGVudGl0eS5kaXIpO1xuICAgIGNvbnN0IGhlYWRSYWRpdXMgPSAoYm9keVdpZHRoICogMC42MikgKiBNYXRoLm1heChzdC5zcXVhc2hYLCAwLjg1KTtcblxuICAgIGlmICghZW50aXR5LmlzTXlzdGVyeSkge1xuICAgICAgdGhpcy5kcmF3SGVhZChcbiAgICAgICAgZyxcbiAgICAgICAgaGVhZFB4LnggKyBNYXRoLmNvcyhoZWFkQW5nbGUpICogd2lnZ2xlLFxuICAgICAgICBoZWFkUHgueSArIE1hdGguc2luKGhlYWRBbmdsZSkgKiB3aWdnbGUsXG4gICAgICAgIGhlYWRSYWRpdXMsXG4gICAgICAgIG91dGxpbmVXaWR0aCxcbiAgICAgICAgaGVhZEFuZ2xlLFxuICAgICAgICBwYWxldHRlLFxuICAgICAgICBza2luLFxuICAgICAgICBzdCxcbiAgICAgICAgY2VsbFNpemVcbiAgICAgICk7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIERyYXcgbmV1dHJhbCByb3VuZGVkIGNhcCB1bmRlciBnaWZ0IGJveCBzbyBkaXJlY3Rpb24gaXMgaGlkZGVuXG4gICAgICBnLmZpbGxTdHlsZShPVVRMSU5FX0NPTE9SLCAxKTtcbiAgICAgIGcuZmlsbENpcmNsZShoZWFkUHgueCwgaGVhZFB4LnksIGhlYWRSYWRpdXMgKyBvdXRsaW5lV2lkdGgpO1xuICAgICAgZy5maWxsU3R5bGUocGFsZXR0ZS5tYWluLCAxKTtcbiAgICAgIGcuZmlsbENpcmNsZShoZWFkUHgueCwgaGVhZFB4LnksIGhlYWRSYWRpdXMpO1xuICAgIH1cblxuICAgIC8vIDguIEZyb3N0ZWQgSWNlIEJsb2NrIEVuY2FzZW1lbnQgKGRyYXduIG92ZXIgYm90aCBib2R5IGFuZCBoZWFkISlcbiAgICBpZiAoZW50aXR5LmljZUNvdW50ID4gMCkge1xuICAgICAgLy8gT3V0ZXIgaWN5IGJvcmRlclxuICAgICAgc3Ryb2tlU3BpbmVXaXRoUm91bmRKb2lucyhib2R5V2lkdGggKyBvdXRsaW5lV2lkdGggKiAyLjIsIDB4MjQ3NGE2LCAwLjgyKTtcbiAgICAgIGRyYXdDYXBDaXJjbGUoaGVhZFB4LngsIGhlYWRQeC55LCBoZWFkUmFkaXVzICsgb3V0bGluZVdpZHRoICogMS45LCAweDI0NzRhNiwgMC44Mik7XG4gICAgICAvLyBUcmFuc2x1Y2VudCBjeWFuIGljZSBmaWxsXG4gICAgICBzdHJva2VTcGluZVdpdGhSb3VuZEpvaW5zKGJvZHlXaWR0aCArIG91dGxpbmVXaWR0aCAqIDAuOCwgMHg3ZmUyZmYsIDAuNDYpO1xuICAgICAgZHJhd0NhcENpcmNsZShoZWFkUHgueCwgaGVhZFB4LnksIGhlYWRSYWRpdXMgKyBvdXRsaW5lV2lkdGggKiAwLjYsIDB4N2ZlMmZmLCAwLjQ2KTtcbiAgICAgIC8vIEdsb3NzeSBmcm9zdGVkIGhpZ2hsaWdodCBhbG9uZyBzcGluZVxuICAgICAgc3Ryb2tlU3BpbmVXaXRoUm91bmRKb2lucyhib2R5V2lkdGggKiAwLjQyLCAweGU4ZmJmZiwgMC41OCwgLWJvZHlXaWR0aCAqIDAuMTQpO1xuICAgICAgLy8gQ3Jpc3AgZGlhZ29uYWwgaWNlLWNyeXN0YWwgc2hpbmUgdGlja3NcbiAgICAgIGcubGluZVN0eWxlKE1hdGgubWF4KDEuOCwgY2VsbFNpemUgKiAwLjA0NSksIDB4ZmZmZmZmLCAwLjgyKTtcbiAgICAgIGZvciAobGV0IGQgPSBzdGFydERpc3QgKyAwLjQ7IGQgPCBlbmREaXN0IC0gMC4xNTsgZCArPSAwLjg1KSB7XG4gICAgICAgIGNvbnN0IHNwID0gc2FtcGxlRXh0ZW5kZWRQb2x5bGluZShleHRlbmRlZCwgZCk7XG4gICAgICAgIGNvbnN0IHJhd1B4ID0gdG9QeChzcC54LCBzcC55KTtcbiAgICAgICAgY29uc3QgcHggPVxuICAgICAgICAgIHN0LnN3aXJsU2NhbGUgPCAwLjk5XG4gICAgICAgICAgICA/IHsgeDogcmF3UHgueCAtIGhlYWRQeC54LCB5OiByYXdQeC55IC0gaGVhZFB4LnkgfVxuICAgICAgICAgICAgOiByYXdQeDtcbiAgICAgICAgY29uc3QgdGljayA9IGNlbGxTaXplICogMC4xMztcbiAgICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgICAgZy5tb3ZlVG8ocHgueCAtIHRpY2ssIHB4LnkgKyB0aWNrICogMC42KTtcbiAgICAgICAgZy5saW5lVG8ocHgueCArIHRpY2sgKiAwLjYsIHB4LnkgLSB0aWNrKTtcbiAgICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gOS4gSGludCBibGlua2luZyBjaGV2cm9uIGFycm93IGFoZWFkIG9mIGhlYWRcbiAgICBpZiAoc3QuaGludGVkICYmICFlbnRpdHkucmVtb3ZlZCkge1xuICAgICAgY29uc3QgYm91bmNlID0gTWF0aC5zaW4odGltZVNlYyAqIDgpICogY2VsbFNpemUgKiAwLjEyO1xuICAgICAgY29uc3QgYXggPSBoZWFkUHgueCArIGR4ICogKGNlbGxTaXplICogMC43MiArIGJvdW5jZSk7XG4gICAgICBjb25zdCBheSA9IGhlYWRQeC55ICsgZHkgKiAoY2VsbFNpemUgKiAwLjcyICsgYm91bmNlKTtcbiAgICAgIHRoaXMuZHJhd0Fycm93KGcsIGF4LCBheSwgaGVhZEFuZ2xlLCBjZWxsU2l6ZSAqIDAuMjgpO1xuICAgIH1cblxuICAgIC8vIDEwLiBGbG9hdGluZyBSYXN0ZXIgQmFkZ2VzIChHaWZ0LCBLZXksIExvY2ssIEFsYXJtIENsb2NrKSAmIEljZSBDb3VudGVyIFBpbGxcbiAgICB0aGlzLnVwZGF0ZU92ZXJsYXlzKGcsIHJhd1B0cywgaGVhZFB4LCBjZWxsU2l6ZSwgZW50aXR5LCB0aW1lU2VjLCBkeCwgZHkpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3QXJyb3coXG4gICAgZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgYW5nbGU6IG51bWJlcixcbiAgICBzaXplOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgY29zID0gTWF0aC5jb3MoYW5nbGUpO1xuICAgIGNvbnN0IHNpbiA9IE1hdGguc2luKGFuZ2xlKTtcbiAgICBjb25zdCB0aXBYID0geCArIGNvcyAqIHNpemU7XG4gICAgY29uc3QgdGlwWSA9IHkgKyBzaW4gKiBzaXplO1xuICAgIGNvbnN0IGxlZnRYID0geCAtIGNvcyAqIHNpemUgKiAwLjUgLSBzaW4gKiBzaXplICogMC44NTtcbiAgICBjb25zdCBsZWZ0WSA9IHkgLSBzaW4gKiBzaXplICogMC41ICsgY29zICogc2l6ZSAqIDAuODU7XG4gICAgY29uc3QgcmlnaHRYID0geCAtIGNvcyAqIHNpemUgKiAwLjUgKyBzaW4gKiBzaXplICogMC44NTtcbiAgICBjb25zdCByaWdodFkgPSB5IC0gc2luICogc2l6ZSAqIDAuNSAtIGNvcyAqIHNpemUgKiAwLjg1O1xuXG4gICAgZy5maWxsU3R5bGUoT1VUTElORV9DT0xPUiwgMSk7XG4gICAgZy5maWxsVHJpYW5nbGUodGlwWCArIGNvcyAqIDMsIHRpcFkgKyBzaW4gKiAzLCBsZWZ0WCAtIHNpbiAqIDMsIGxlZnRZICsgY29zICogMywgcmlnaHRYICsgc2luICogMywgcmlnaHRZIC0gY29zICogMyk7XG4gICAgZy5maWxsU3R5bGUoMHhmZmQxNWMsIDEpO1xuICAgIGcuZmlsbFRyaWFuZ2xlKHRpcFgsIHRpcFksIGxlZnRYLCBsZWZ0WSwgcmlnaHRYLCByaWdodFkpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U25vd2ZsYWtlSWNvbihnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsIGN4OiBudW1iZXIsIGN5OiBudW1iZXIsIHI6IG51bWJlcik6IHZvaWQge1xuICAgIGcubGluZVN0eWxlKE1hdGgubWF4KDEuNiwgciAqIDAuMjgpLCAweDFiNmNhOCwgMSk7XG4gICAgZm9yIChsZXQgayA9IDA7IGsgPCAzOyBrKyspIHtcbiAgICAgIGNvbnN0IGEgPSAoTWF0aC5QSSAvIDMpICogaztcbiAgICAgIGNvbnN0IGNvcyA9IE1hdGguY29zKGEpICogcjtcbiAgICAgIGNvbnN0IHNpbiA9IE1hdGguc2luKGEpICogcjtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbyhjeCAtIGNvcywgY3kgLSBzaW4pO1xuICAgICAgZy5saW5lVG8oY3ggKyBjb3MsIGN5ICsgc2luKTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgIH1cbiAgICBnLmZpbGxTdHlsZSgweGZmZmZmZiwgMSk7XG4gICAgZy5maWxsQ2lyY2xlKGN4LCBjeSwgTWF0aC5tYXgoMS41LCByICogMC4yNikpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3SGVhZChcbiAgICBnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gICAgaHg6IG51bWJlcixcbiAgICBoeTogbnVtYmVyLFxuICAgIHI6IG51bWJlcixcbiAgICBvdXRsaW5lOiBudW1iZXIsXG4gICAgYW5nbGU6IG51bWJlcixcbiAgICBwYWxldHRlOiAodHlwZW9mIE1BQ0FST05fQ09MT1JTKVsncGluayddLFxuICAgIHNraW46IFNraW5JZCxcbiAgICBzdDogU25ha2VWaXN1YWxTdGF0ZSxcbiAgICBjZWxsU2l6ZTogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGZ3ZFggPSBNYXRoLmNvcyhhbmdsZSk7XG4gICAgY29uc3QgZndkWSA9IE1hdGguc2luKGFuZ2xlKTtcbiAgICBjb25zdCBzaWRlWCA9IC1md2RZO1xuICAgIGNvbnN0IHNpZGVZID0gZndkWDtcblxuICAgIC8vIFNraW4gYXBwZW5kYWdlcyBiZWhpbmQgaGVhZCAoZWFycyAvIGhvcm5zKVxuICAgIGlmIChza2luID09PSAnbHVja3ljYXQnKSB7XG4gICAgICBmb3IgKGNvbnN0IHMgb2YgWy0xLCAxXSkge1xuICAgICAgICBjb25zdCBlYXJCYXNlWCA9IGh4IC0gZndkWCAqIHIgKiAwLjEgKyBzaWRlWCAqIHMgKiByICogMC43ODtcbiAgICAgICAgY29uc3QgZWFyQmFzZVkgPSBoeSAtIGZ3ZFkgKiByICogMC4xICsgc2lkZVkgKiBzICogciAqIDAuNzg7XG4gICAgICAgIGNvbnN0IGVhclRpcFggPSBlYXJCYXNlWCAtIGZ3ZFggKiByICogMC4zNSArIHNpZGVYICogcyAqIHIgKiAwLjQ1O1xuICAgICAgICBjb25zdCBlYXJUaXBZID0gZWFyQmFzZVkgLSBmd2RZICogciAqIDAuMzUgKyBzaWRlWSAqIHMgKiByICogMC40NTtcbiAgICAgICAgZy5maWxsU3R5bGUoT1VUTElORV9DT0xPUiwgMSk7XG4gICAgICAgIGcuZmlsbENpcmNsZShlYXJUaXBYLCBlYXJUaXBZLCByICogMC4zNCArIG91dGxpbmUpO1xuICAgICAgICBnLmZpbGxTdHlsZShwYWxldHRlLm1haW4sIDEpO1xuICAgICAgICBnLmZpbGxDaXJjbGUoZWFyVGlwWCwgZWFyVGlwWSwgciAqIDAuMzQpO1xuICAgICAgICBnLmZpbGxTdHlsZSgweGZmYThjMiwgMSk7XG4gICAgICAgIGcuZmlsbENpcmNsZShlYXJUaXBYLCBlYXJUaXBZLCByICogMC4xOCk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChza2luID09PSAnZHJhZ29uJykge1xuICAgICAgZm9yIChjb25zdCBzIG9mIFstMSwgMV0pIHtcbiAgICAgICAgY29uc3QgaG9yblggPSBoeCAtIGZ3ZFggKiByICogMC4yNSArIHNpZGVYICogcyAqIHIgKiAwLjcyO1xuICAgICAgICBjb25zdCBob3JuWSA9IGh5IC0gZndkWSAqIHIgKiAwLjI1ICsgc2lkZVkgKiBzICogciAqIDAuNzI7XG4gICAgICAgIGNvbnN0IHRpcFggPSBob3JuWCAtIGZ3ZFggKiByICogMC40NSArIHNpZGVYICogcyAqIHIgKiAwLjI4O1xuICAgICAgICBjb25zdCB0aXBZID0gaG9yblkgLSBmd2RZICogciAqIDAuNDUgKyBzaWRlWSAqIHMgKiByICogMC4yODtcbiAgICAgICAgZy5saW5lU3R5bGUociAqIDAuMjYgKyBvdXRsaW5lICogMS40LCBPVVRMSU5FX0NPTE9SLCAxKTtcbiAgICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgICAgZy5tb3ZlVG8oaG9yblgsIGhvcm5ZKTtcbiAgICAgICAgZy5saW5lVG8odGlwWCwgdGlwWSk7XG4gICAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgICAgICBnLmxpbmVTdHlsZShyICogMC4yNiwgMHhmZmQxNWMsIDEpO1xuICAgICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgICBnLm1vdmVUbyhob3JuWCwgaG9yblkpO1xuICAgICAgICBnLmxpbmVUbyh0aXBYLCB0aXBZKTtcbiAgICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVG9uZ3VlIGZsaWNrIChpZGxlIC8gaGFwcHkpXG4gICAgaWYgKChzdC5pc1Rvbmd1ZU91dCAmJiBzdC5leHByZXNzaW9uID09PSAnaWRsZScpIHx8IHN0LmV4cHJlc3Npb24gPT09ICdoYXBweScpIHtcbiAgICAgIGNvbnN0IHRMZW4gPSByICogMC41NTtcbiAgICAgIGNvbnN0IHR4ID0gaHggKyBmd2RYICogKHIgKyB0TGVuKTtcbiAgICAgIGNvbnN0IHR5ID0gaHkgKyBmd2RZICogKHIgKyB0TGVuKTtcbiAgICAgIGcubGluZVN0eWxlKE1hdGgubWF4KDIuNSwgciAqIDAuMTgpLCAweGZmNGM3ZSwgMSk7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5tb3ZlVG8oaHggKyBmd2RYICogciAqIDAuNywgaHkgKyBmd2RZICogciAqIDAuNyk7XG4gICAgICBnLmxpbmVUbyh0eCwgdHkpO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgfVxuXG4gICAgLy8gSGVhZCBvdXRsaW5lICYgYmFzZVxuICAgIGNvbnN0IHJ4ID0gciAqIHN0LnNxdWFzaFg7XG4gICAgY29uc3QgcnkgPSByICogc3Quc3F1YXNoWTtcbiAgICBjb25zdCBoZWFkUiA9IChyeCArIHJ5KSAqIDAuNTtcbiAgICBnLmZpbGxTdHlsZShPVVRMSU5FX0NPTE9SLCAxKTtcbiAgICBnLmZpbGxDaXJjbGUoaHgsIGh5LCBoZWFkUiArIG91dGxpbmUpO1xuXG4gICAgY29uc3QgaGVhZEZpbGwgPSBza2luID09PSAnbmVvbicgPyAweDNiMzU2YiA6IHBhbGV0dGUubWFpbjtcbiAgICBnLmZpbGxTdHlsZShoZWFkRmlsbCwgMSk7XG4gICAgZy5maWxsQ2lyY2xlKGh4LCBoeSwgaGVhZFIpO1xuXG4gICAgLy8gVG9wIGFjcnlsaWMgc2hpbmUgb24gaGVhZFxuICAgIGcuZmlsbFN0eWxlKHNraW4gPT09ICduZW9uJyA/IDB4OGVmOWZmIDogcGFsZXR0ZS5oaWdobGlnaHQsIHNraW4gPT09ICduZW9uJyA/IDAuNTUgOiAwLjc1KTtcbiAgICBnLmZpbGxDaXJjbGUoaHggLSBmd2RYICogaGVhZFIgKiAwLjIyIC0gc2lkZVggKiBoZWFkUiAqIDAuMTUsIGh5IC0gZndkWSAqIGhlYWRSICogMC4yMiAtIHNpZGVZICogaGVhZFIgKiAwLjE1LCBoZWFkUiAqIDAuMzQpO1xuXG4gICAgLy8gSG90ZG9nIGJ1biBjcm93biBvciBMdWNreUNhdCBnb2xkZW4gYmVsbCBjb2xsYXJcbiAgICBpZiAoc2tpbiA9PT0gJ2x1Y2t5Y2F0Jykge1xuICAgICAgY29uc3QgYmVsbFggPSBoeCAtIGZ3ZFggKiBoZWFkUiAqIDAuNzU7XG4gICAgICBjb25zdCBiZWxsWSA9IGh5IC0gZndkWSAqIGhlYWRSICogMC43NTtcbiAgICAgIGcuZmlsbFN0eWxlKE9VVExJTkVfQ09MT1IsIDEpO1xuICAgICAgZy5maWxsQ2lyY2xlKGJlbGxYLCBiZWxsWSwgaGVhZFIgKiAwLjI2ICsgMik7XG4gICAgICBnLmZpbGxTdHlsZSgweGZmZDE1YywgMSk7XG4gICAgICBnLmZpbGxDaXJjbGUoYmVsbFgsIGJlbGxZLCBoZWFkUiAqIDAuMjYpO1xuICAgIH1cblxuICAgIC8vIFJvc3kgY2hlZWtzXG4gICAgZm9yIChjb25zdCBzIG9mIFstMSwgMV0pIHtcbiAgICAgIGNvbnN0IGN4ID0gaHggKyBmd2RYICogaGVhZFIgKiAwLjA4ICsgc2lkZVggKiBzICogaGVhZFIgKiAwLjU4O1xuICAgICAgY29uc3QgY3kgPSBoeSArIGZ3ZFkgKiBoZWFkUiAqIDAuMDggKyBzaWRlWSAqIHMgKiBoZWFkUiAqIDAuNTg7XG4gICAgICBnLmZpbGxTdHlsZShwYWxldHRlLmNoZWVrLCAwLjcyKTtcbiAgICAgIGcuZmlsbENpcmNsZShjeCwgY3ksIGhlYWRSICogMC4yKTtcbiAgICB9XG5cbiAgICAvLyBFeWVzICg0IGV4cHJlc3Npb25zKVxuICAgIGNvbnN0IGV5ZUZ3ZCA9IGhlYWRSICogMC4yNjtcbiAgICBjb25zdCBleWVTcHJlYWQgPSBoZWFkUiAqIDAuNDI7XG4gICAgY29uc3QgZXllUiA9IE1hdGgubWF4KDIuNiwgaGVhZFIgKiAwLjIyKTtcblxuICAgIGZvciAoY29uc3QgcyBvZiBbLTEsIDFdKSB7XG4gICAgICBjb25zdCBleCA9IGh4ICsgZndkWCAqIGV5ZUZ3ZCArIHNpZGVYICogcyAqIGV5ZVNwcmVhZDtcbiAgICAgIGNvbnN0IGV5ID0gaHkgKyBmd2RZICogZXllRndkICsgc2lkZVkgKiBzICogZXllU3ByZWFkO1xuXG4gICAgICBpZiAoc3QuZXhwcmVzc2lvbiA9PT0gJ2hhcHB5Jykge1xuICAgICAgICAvLyBIYXBweSBeIF4gYXJjaFxuICAgICAgICBnLmxpbmVTdHlsZShNYXRoLm1heCgyLjIsIGV5ZVIgKiAwLjY1KSwgT1VUTElORV9DT0xPUiwgMSk7XG4gICAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICAgIGcuYXJjKGV4LCBleSArIGV5ZVIgKiAwLjIsIGV5ZVIgKiAwLjksIE1hdGguUEkgKiAxLjE1LCBNYXRoLlBJICogMS44NSk7XG4gICAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgICAgfSBlbHNlIGlmIChzdC5leHByZXNzaW9uID09PSAnZGl6enknKSB7XG4gICAgICAgIC8vIFggLyBkaXp6eSBleWUgKyB0ZWFyIGRyb3BcbiAgICAgICAgY29uc3Qgc3ogPSBleWVSICogMC44NTtcbiAgICAgICAgZy5saW5lU3R5bGUoTWF0aC5tYXgoMi4yLCBleWVSICogMC42KSwgT1VUTElORV9DT0xPUiwgMSk7XG4gICAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICAgIGcubW92ZVRvKGV4IC0gc3osIGV5IC0gc3opO1xuICAgICAgICBnLmxpbmVUbyhleCArIHN6LCBleSArIHN6KTtcbiAgICAgICAgZy5tb3ZlVG8oZXggKyBzeiwgZXkgLSBzeik7XG4gICAgICAgIGcubGluZVRvKGV4IC0gc3osIGV5ICsgc3opO1xuICAgICAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgICAgICAvLyBUZWFyIGRyb3BcbiAgICAgICAgZy5maWxsU3R5bGUoMHg2YWQ2ZmYsIDAuOTUpO1xuICAgICAgICBnLmZpbGxDaXJjbGUoZXggKyBzaWRlWCAqIHMgKiBleWVSICogMC43LCBleSArIHNpZGVZICogcyAqIGV5ZVIgKiAwLjcgKyAyLCBleWVSICogMC40NSk7XG4gICAgICB9IGVsc2UgaWYgKHN0LmV4cHJlc3Npb24gPT09ICdzdGFycnknIHx8IHN0LmhpbnRlZCkge1xuICAgICAgICAvLyBTdGFycnkgZ29sZGVuIGV5ZXMhXG4gICAgICAgIGcuZmlsbFN0eWxlKE9VVExJTkVfQ09MT1IsIDEpO1xuICAgICAgICBnLmZpbGxDaXJjbGUoZXgsIGV5LCBleWVSICogMS4yNSk7XG4gICAgICAgIGcuZmlsbFN0eWxlKDB4ZmZlMTVjLCAxKTtcbiAgICAgICAgZy5maWxsQ2lyY2xlKGV4LCBleSwgZXllUiAqIDAuODgpO1xuICAgICAgICBnLmZpbGxTdHlsZSgweGZmZmZmZiwgMSk7XG4gICAgICAgIGcuZmlsbENpcmNsZShleCAtIGV5ZVIgKiAwLjI1LCBleSAtIGV5ZVIgKiAwLjI1LCBleWVSICogMC4zNSk7XG4gICAgICB9IGVsc2UgaWYgKHN0LmlzQmxpbmtpbmcpIHtcbiAgICAgICAgZy5saW5lU3R5bGUoTWF0aC5tYXgoMiwgZXllUiAqIDAuNTUpLCBPVVRMSU5FX0NPTE9SLCAxKTtcbiAgICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgICAgZy5tb3ZlVG8oZXggLSBzaWRlWCAqIGV5ZVIsIGV5IC0gc2lkZVkgKiBleWVSKTtcbiAgICAgICAgZy5saW5lVG8oZXggKyBzaWRlWCAqIGV5ZVIsIGV5ICsgc2lkZVkgKiBleWVSKTtcbiAgICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBOb3JtYWwgZ2xvc3N5IGV5ZVxuICAgICAgICBjb25zdCBleWVCZyA9IHNraW4gPT09ICduZW9uJyA/IDB4NGVmOGZmIDogT1VUTElORV9DT0xPUjtcbiAgICAgICAgZy5maWxsU3R5bGUoZXllQmcsIDEpO1xuICAgICAgICBnLmZpbGxDaXJjbGUoZXgsIGV5LCBleWVSKTtcbiAgICAgICAgZy5maWxsU3R5bGUoMHhmZmZmZmYsIDEpO1xuICAgICAgICBnLmZpbGxDaXJjbGUoZXggLSBleWVSICogMC4yOCArIGZ3ZFggKiBleWVSICogMC4yLCBleSAtIGV5ZVIgKiAwLjI4ICsgZndkWSAqIGV5ZVIgKiAwLjIsIGV5ZVIgKiAwLjM4KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBMaXR0bGUgZGlyZWN0aW9uYWwgbm9zZSAvIGNoZXZyb24gaW5kaWNhdG9yIG9uIHNub3V0IHNvIGhlYWRpbmcgaXMgY3J5c3RhbCBjbGVhclxuICAgIGNvbnN0IG5vc2VYID0gaHggKyBmd2RYICogaGVhZFIgKiAwLjY4O1xuICAgIGNvbnN0IG5vc2VZID0gaHkgKyBmd2RZICogaGVhZFIgKiAwLjY4O1xuICAgIGcuZmlsbFN0eWxlKDB4ZmZmZmZmLCAwLjgyKTtcbiAgICBnLmZpbGxDaXJjbGUobm9zZVgsIG5vc2VZLCBNYXRoLm1heCgyLCBjZWxsU2l6ZSAqIDAuMDQ1KSk7XG5cbiAgICAvLyBPcmJpdGluZyBkaXp6eSBzdGFycyB3aGVuIGtub2NrZWQhXG4gICAgaWYgKHN0LmV4cHJlc3Npb24gPT09ICdkaXp6eScpIHtcbiAgICAgIGZvciAobGV0IGsgPSAwOyBrIDwgMzsgaysrKSB7XG4gICAgICAgIGNvbnN0IGEgPSBzdC5kaXp6eVBoYXNlICsgKGsgKiBNYXRoLlBJICogMikgLyAzO1xuICAgICAgICBjb25zdCBzeCA9IGh4ICsgTWF0aC5jb3MoYSkgKiBoZWFkUiAqIDAuOTU7XG4gICAgICAgIGNvbnN0IHN5ID0gaHkgLSBoZWFkUiAqIDAuNzUgKyBNYXRoLnNpbihhKSAqIGhlYWRSICogMC4zO1xuICAgICAgICBnLmZpbGxTdHlsZShPVVRMSU5FX0NPTE9SLCAxKTtcbiAgICAgICAgZy5maWxsQ2lyY2xlKHN4LCBzeSwgTWF0aC5tYXgoNCwgY2VsbFNpemUgKiAwLjA5NSkpO1xuICAgICAgICBnLmZpbGxTdHlsZSgweGZmZTE1YywgMSk7XG4gICAgICAgIGcuZmlsbENpcmNsZShzeCwgc3ksIE1hdGgubWF4KDIuOCwgY2VsbFNpemUgKiAwLjA2OCkpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlT3ZlcmxheXMoXG4gICAgZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLFxuICAgIHJhd1B0czogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9W10sXG4gICAgaGVhZFB4OiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0sXG4gICAgY2VsbFNpemU6IG51bWJlcixcbiAgICBlbnRpdHk6IFNuYWtlRW50aXR5LFxuICAgIHRpbWVTZWM6IG51bWJlcixcbiAgICBkeDogbnVtYmVyLFxuICAgIGR5OiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgbWlkUHQgPSByYXdQdHNbTWF0aC5mbG9vcihyYXdQdHMubGVuZ3RoIC8gMildO1xuICAgIGNvbnN0IGJvYiA9IE1hdGguc2luKHRpbWVTZWMgKiA0ICsgZW50aXR5LmlkKSAqIGNlbGxTaXplICogMC4wNjtcblxuICAgIC8vIERldGVybWluZSBwcmltYXJ5IHJhc3RlciBiYWRnZSBpY29uXG4gICAgbGV0IGJhZGdlS2V5ID0gJyc7XG4gICAgbGV0IGJ4ID0gaGVhZFB4Lng7XG4gICAgbGV0IGJ5ID0gaGVhZFB4Lnk7XG4gICAgbGV0IGJTaXplID0gY2VsbFNpemUgKiAwLjY2O1xuXG4gICAgaWYgKGVudGl0eS5pc015c3RlcnkpIHtcbiAgICAgIGJhZGdlS2V5ID0gJ3Byb3BfZ2lmdCc7XG4gICAgICBieCA9IGhlYWRQeC54O1xuICAgICAgYnkgPSBoZWFkUHgueSArIGJvYiAqIDAuNTtcbiAgICAgIGJTaXplID0gY2VsbFNpemUgKiAwLjg0O1xuICAgIH0gZWxzZSBpZiAoZW50aXR5LmlzTG9ja2VkKSB7XG4gICAgICBiYWRnZUtleSA9ICdwcm9wX2xvY2snO1xuICAgICAgYnggPSBtaWRQdC54O1xuICAgICAgYnkgPSBtaWRQdC55ICsgYm9iICogMC40O1xuICAgICAgYlNpemUgPSBjZWxsU2l6ZSAqIDAuNjQ7XG4gICAgICAvLyBDcmlzcCBzdGVlbCBiYWRnZSBwbGF0ZSBzbyBwYWRsb2NrIHBvcHMgY2xlYXJseVxuICAgICAgZy5maWxsU3R5bGUoT1VUTElORV9DT0xPUiwgMC45KTtcbiAgICAgIGcuZmlsbENpcmNsZShieCwgYnksIGJTaXplICogMC40NiArIDIpO1xuICAgICAgZy5maWxsU3R5bGUoMHhmZmZmZmYsIDAuOTIpO1xuICAgICAgZy5maWxsQ2lyY2xlKGJ4LCBieSwgYlNpemUgKiAwLjQ2KTtcbiAgICB9IGVsc2UgaWYgKGVudGl0eS5pc0tleSkge1xuICAgICAgYmFkZ2VLZXkgPSAncHJvcF9rZXknO1xuICAgICAgYnggPSBtaWRQdC54O1xuICAgICAgYnkgPSBtaWRQdC55IC0gY2VsbFNpemUgKiAwLjE0ICsgYm9iO1xuICAgICAgYlNpemUgPSBjZWxsU2l6ZSAqIDAuNzI7XG4gICAgICAvLyBTb2Z0IHB1bHNpbmcgZ29sZGVuIGF1cmEgKyBjcmlzcCBjcmVhbSBiYWRnZSBwbGF0ZSBzbyBrZXkgcG9wcyBvbiB5ZWxsb3cvb3JhbmdlIHNuYWtlc1xuICAgICAgY29uc3QgaGFsbyA9IDAuNTUgKyAwLjM1ICogTWF0aC5zaW4odGltZVNlYyAqIDUgKyBlbnRpdHkuaWQpO1xuICAgICAgZy5maWxsU3R5bGUoMHhmZmU0N2EsIGhhbG8gKiAwLjY1KTtcbiAgICAgIGcuZmlsbENpcmNsZShieCwgYnksIGJTaXplICogMC41OCk7XG4gICAgICBnLmZpbGxTdHlsZShPVVRMSU5FX0NPTE9SLCAwLjkpO1xuICAgICAgZy5maWxsQ2lyY2xlKGJ4LCBieSwgYlNpemUgKiAwLjQyICsgMik7XG4gICAgICBnLmZpbGxTdHlsZSgweGZmZjllNiwgMC45NSk7XG4gICAgICBnLmZpbGxDaXJjbGUoYngsIGJ5LCBiU2l6ZSAqIDAuNDIpO1xuICAgIH0gZWxzZSBpZiAoZW50aXR5LmFsYXJtU3RlcHMgIT09IG51bGwpIHtcbiAgICAgIGJhZGdlS2V5ID0gJ3Byb3BfY2xvY2snO1xuICAgICAgYnggPSBoZWFkUHgueCAtIGR4ICogY2VsbFNpemUgKiAwLjA4O1xuICAgICAgYnkgPSBoZWFkUHgueSAtIGR5ICogY2VsbFNpemUgKiAwLjA4IC0gY2VsbFNpemUgKiAwLjQ1ICsgYm9iO1xuICAgICAgYlNpemUgPSBjZWxsU2l6ZSAqIDAuNTY7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuYmFkZ2VJY29uKSB7XG4gICAgICBpZiAoYmFkZ2VLZXkpIHtcbiAgICAgICAgaWYgKHRoaXMuY3VycmVudEJhZGdlS2V5ICE9PSBiYWRnZUtleSkge1xuICAgICAgICAgIHRoaXMuYmFkZ2VJY29uLnNldFRleHR1cmUoYmFkZ2VLZXkpO1xuICAgICAgICAgIHRoaXMuY3VycmVudEJhZGdlS2V5ID0gYmFkZ2VLZXk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5iYWRnZUljb24uc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgICAgdGhpcy5iYWRnZUljb24uc2V0UG9zaXRpb24oYngsIGJ5KTtcbiAgICAgICAgdGhpcy5iYWRnZUljb24uc2V0RGlzcGxheVNpemUoYlNpemUsIGJTaXplKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuYmFkZ2VJY29uLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEljZSBjb3VudGRvd24gcGlsbCAoZHJhd24gd2l0aCB2ZWN0b3Igc25vd2ZsYWtlICsgbnVtZXJpYyBsYWJlbCwgYXZvaWRpbmcgZW1vamkgZ2x5cGggZ2FwcylcbiAgICBpZiAodGhpcy5pY2VUZXh0KSB7XG4gICAgICBpZiAoZW50aXR5LmljZUNvdW50ID4gMCkge1xuICAgICAgICBjb25zdCBpY2VBbmNob3IgPSBiYWRnZUtleSA/IGhlYWRQeCA6IG1pZFB0O1xuICAgICAgICBjb25zdCBwaWxsVyA9IE1hdGgubWF4KDI4LCBjZWxsU2l6ZSAqIDAuNzQpO1xuICAgICAgICBjb25zdCBwaWxsSCA9IE1hdGgubWF4KDE4LCBjZWxsU2l6ZSAqIDAuNDQpO1xuICAgICAgICBjb25zdCBweCA9IGljZUFuY2hvci54O1xuICAgICAgICBjb25zdCBweSA9IGljZUFuY2hvci55O1xuXG4gICAgICAgIGcuZmlsbFN0eWxlKDB4MWI1ZTg2LCAxKTtcbiAgICAgICAgZy5maWxsUm91bmRlZFJlY3QocHggLSBwaWxsVyAvIDIgLSAyLCBweSAtIHBpbGxIIC8gMiAtIDIsIHBpbGxXICsgNCwgcGlsbEggKyA0LCBwaWxsSCAvIDIgKyAyKTtcbiAgICAgICAgZy5maWxsU3R5bGUoMHhkY2Y2ZmYsIDAuOTYpO1xuICAgICAgICBnLmZpbGxSb3VuZGVkUmVjdChweCAtIHBpbGxXIC8gMiwgcHkgLSBwaWxsSCAvIDIsIHBpbGxXLCBwaWxsSCwgcGlsbEggLyAyKTtcblxuICAgICAgICB0aGlzLmRyYXdTbm93Zmxha2VJY29uKGcsIHB4IC0gcGlsbFcgKiAwLjIyLCBweSwgcGlsbEggKiAwLjI4KTtcblxuICAgICAgICB0aGlzLmljZVRleHQuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgICAgdGhpcy5pY2VUZXh0LnNldFBvc2l0aW9uKHB4ICsgcGlsbFcgKiAwLjE4LCBweSk7XG4gICAgICAgIHRoaXMuaWNlVGV4dC5zZXRUZXh0KGAke2VudGl0eS5pY2VDb3VudH1gKTtcbiAgICAgICAgdGhpcy5pY2VUZXh0LnNldENvbG9yKCcjMTI0QzczJyk7XG4gICAgICAgIHRoaXMuaWNlVGV4dC5zZXRTdHJva2UoJyNGRkZGRkYnLCAzKTtcbiAgICAgICAgdGhpcy5pY2VUZXh0LnNldEZvbnRTaXplKE1hdGgubWF4KDEyLCBNYXRoLnJvdW5kKGNlbGxTaXplICogMC4zMikpKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuaWNlVGV4dC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBBbGFybSBjb3VudGRvd24gdGV4dFxuICAgIGlmICh0aGlzLmFsYXJtVGV4dCkge1xuICAgICAgaWYgKGVudGl0eS5hbGFybVN0ZXBzICE9PSBudWxsICYmICFlbnRpdHkucmVtb3ZlZCkge1xuICAgICAgICB0aGlzLmFsYXJtVGV4dC5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgICB0aGlzLmFsYXJtVGV4dC5zZXRQb3NpdGlvbihieCArIGNlbGxTaXplICogMC4yNCwgYnkgKyBjZWxsU2l6ZSAqIDAuMTQpO1xuICAgICAgICB0aGlzLmFsYXJtVGV4dC5zZXRUZXh0KGAke2VudGl0eS5hbGFybVN0ZXBzfWApO1xuICAgICAgICB0aGlzLmFsYXJtVGV4dC5zZXRDb2xvcihlbnRpdHkuYWxhcm1TdGVwcyA8PSAyID8gJyNGRjQ3NjknIDogJyNGRkY4RDYnKTtcbiAgICAgICAgdGhpcy5hbGFybVRleHQuc2V0Rm9udFNpemUoTWF0aC5tYXgoMTIsIE1hdGgucm91bmQoY2VsbFNpemUgKiAwLjMyKSkpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5hbGFybVRleHQuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB9XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHsgUFJPUF9DT1NUUywgU0tJTlMsIFRIRU1FUyB9IGZyb20gJy4uL2NvbnN0YW50cyc7XG5pbXBvcnQgeyBHYW1lU2NyZWVuLCBQb3dlclVwVHlwZSwgU2F2ZURhdGEsIFNraW5JZCwgVGhlbWVJZCB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBVSUNhbGxiYWNrcyB7XG4gIG9uU3RhcnRHYW1lOiAoKSA9PiB2b2lkO1xuICBvbkdvSG9tZTogKCkgPT4gdm9pZDtcbiAgb25SZXN0YXJ0TGV2ZWw6ICgpID0+IHZvaWQ7XG4gIG9uTmV4dExldmVsOiAoKSA9PiB2b2lkO1xuICBvblJldml2ZTogKCkgPT4gdm9pZDtcbiAgb25TZWxlY3RMZXZlbDogKGxldmVsOiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uU2VsZWN0VGhlbWU6ICh0aGVtZTogVGhlbWVJZCB8ICdhdXRvJykgPT4gdm9pZDtcbiAgb25TZWxlY3RTa2luOiAoc2tpbjogU2tpbklkKSA9PiB2b2lkO1xuICBvblVzZVBvd2VyVXA6ICh0eXBlOiBQb3dlclVwVHlwZSkgPT4gdm9pZDtcbiAgb25CdXlPcldhdGNoQWRGb3JQcm9wOiAodHlwZTogUG93ZXJVcFR5cGUsIG1ldGhvZDogJ2NvaW5zJyB8ICdhZCcpID0+IHZvaWQ7XG4gIG9uQ2FuY2VsTW9kZTogKCkgPT4gdm9pZDtcbiAgb25Ub2dnbGVTZXR0aW5nOiAoa2V5OiAnYmdtRW5hYmxlZCcgfCAnc2Z4RW5hYmxlZCcgfCAndmlicmF0ZUVuYWJsZWQnKSA9PiB2b2lkO1xuICBvbkNsYWltQ2hlY2tJbjogKCkgPT4gdm9pZDtcbiAgb25ab29tSW46ICgpID0+IHZvaWQ7XG4gIG9uWm9vbU91dDogKCkgPT4gdm9pZDtcbiAgb25ab29tUmVzZXQ6ICgpID0+IHZvaWQ7XG4gIG9uUGxheUNsaWNrOiAoKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgT3ZlcmxheVVJIHtcbiAgcHJpdmF0ZSBjYWxsYmFja3M6IFVJQ2FsbGJhY2tzO1xuICBwcml2YXRlIHRvYXN0VGltZXI6IG51bWJlciB8IG51bGwgPSBudWxsO1xuXG4gIHByaXZhdGUgdGl0bGVTY3JlZW4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtc2NyZWVuJykhO1xuICBwcml2YXRlIHVpTGF5ZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndWktbGF5ZXInKSE7XG4gIHByaXZhdGUgbW9kYWxCYWNrZHJvcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1iYWNrZHJvcCcpITtcbiAgcHJpdmF0ZSBtb2RhbENhcmQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtY2FyZCcpITtcbiAgcHJpdmF0ZSB0b2FzdEJhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b2FzdC1iYW5uZXInKSE7XG5cbiAgcHJpdmF0ZSBodWRMZXZlbFRleHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWxldmVsLXRleHQnKSE7XG4gIHByaXZhdGUgaHVkQm9zc1RhZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtYm9zcy10YWcnKSE7XG4gIHByaXZhdGUgaHVkUmVtYWluaW5nVGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcmVtYWluaW5nLXRleHQnKSE7XG4gIHByaXZhdGUgaHVkQ29tYm9CYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtY29tYm8tYmFkZ2UnKSE7XG4gIHByaXZhdGUgaHVkTW9kZUJhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbW9kZS1iYW5uZXInKSE7XG4gIHByaXZhdGUgaHVkTWVjaGFuaWNUaXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLW1lY2hhbmljLXRpcCcpITtcbiAgcHJpdmF0ZSBodWRIZWFydHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWhlYXJ0cycpITtcbiAgcHJpdmF0ZSBodWRDb2lucyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtY29pbnMnKSE7XG4gIHByaXZhdGUgem9vbUNvbnRyb2xzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3pvb20tY29udHJvbHMnKSE7XG5cbiAgcHJpdmF0ZSB0aXRsZUNvaW5zID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLWNvaW5zJykhO1xuICBwcml2YXRlIHRpdGxlVGhlbWVOYW1lID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLXRoZW1lLW5hbWUnKSE7XG4gIHByaXZhdGUgYmFkZ2VTa2luID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2JhZGdlLXNraW4nKSE7XG4gIHByaXZhdGUgYmFkZ2VCZXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2JhZGdlLWJlc3QnKSE7XG4gIHByaXZhdGUgc3RhcnRCdG5MYWJlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGFydC1idG4tbGFiZWwnKSE7XG5cbiAgcHJpdmF0ZSBwcm9wQnV0dG9uczogUmVjb3JkPFBvd2VyVXBUeXBlLCBIVE1MQnV0dG9uRWxlbWVudD4gPSB7XG4gICAgaGludDogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Byb3AtaGludCcpIGFzIEhUTUxCdXR0b25FbGVtZW50LFxuICAgIHZhY3V1bTogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Byb3AtdmFjdXVtJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQsXG4gICAgaGVhbDogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Byb3AtaGVhbCcpIGFzIEhUTUxCdXR0b25FbGVtZW50LFxuICAgIHNjYW46IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwcm9wLXNjYW4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudCxcbiAgfTtcblxuICBwcml2YXRlIHByb3BDb3VudHM6IFJlY29yZDxQb3dlclVwVHlwZSwgSFRNTEVsZW1lbnQ+ID0ge1xuICAgIGhpbnQ6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb3VudC1oaW50JykhLFxuICAgIHZhY3V1bTogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvdW50LXZhY3V1bScpISxcbiAgICBoZWFsOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY291bnQtaGVhbCcpISxcbiAgICBzY2FuOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY291bnQtc2NhbicpISxcbiAgfTtcblxuICBjb25zdHJ1Y3RvcihjYWxsYmFja3M6IFVJQ2FsbGJhY2tzKSB7XG4gICAgdGhpcy5jYWxsYmFja3MgPSBjYWxsYmFja3M7XG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydC1nYW1lJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25QbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU3RhcnRHYW1lKCk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1ob21lJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25QbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uR29Ib21lKCk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXN0YXJ0JykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25QbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uUmVzdGFydExldmVsKCk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1vcGVuLWN1c3RvbWl6ZScpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uUGxheUNsaWNrKCk7XG4gICAgICB0aGlzLm9wZW5DdXN0b21pemVNb2RhbCgpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tb3Blbi1sZXZlbHMnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblBsYXlDbGljaygpO1xuICAgICAgdGhpcy5vcGVuTGV2ZWxTZWxlY3RNb2RhbCgpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbGV2ZWxzLWluZ2FtZScpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uUGxheUNsaWNrKCk7XG4gICAgICB0aGlzLm9wZW5MZXZlbFNlbGVjdE1vZGFsKCk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10aXRsZS1zZXR0aW5ncycpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uUGxheUNsaWNrKCk7XG4gICAgICB0aGlzLm9wZW5TZXR0aW5nc01vZGFsKCk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zZXR0aW5ncy1pbmdhbWUnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblBsYXlDbGljaygpO1xuICAgICAgdGhpcy5vcGVuU2V0dGluZ3NNb2RhbCgpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdGl0bGUtY2hlY2tpbicpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uUGxheUNsaWNrKCk7XG4gICAgICB0aGlzLm9wZW5DaGVja0luTW9kYWwoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuaHVkTW9kZUJhbm5lci5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uUGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vbkNhbmNlbE1vZGUoKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tem9vbS1pbicpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uUGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblpvb21JbigpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tem9vbS1vdXQnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblBsYXlDbGljaygpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25ab29tT3V0KCk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi16b29tLXJlc2V0JykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25QbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uWm9vbVJlc2V0KCk7XG4gICAgfSk7XG5cbiAgICAoT2JqZWN0LmtleXModGhpcy5wcm9wQnV0dG9ucykgYXMgUG93ZXJVcFR5cGVbXSkuZm9yRWFjaCgocHJvcCkgPT4ge1xuICAgICAgdGhpcy5wcm9wQnV0dG9uc1twcm9wXS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25QbGF5Q2xpY2soKTtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25Vc2VQb3dlclVwKHByb3ApO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLm1vZGFsQmFja2Ryb3AuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgaWYgKGUudGFyZ2V0ID09PSB0aGlzLm1vZGFsQmFja2Ryb3AgJiYgIXRoaXMubW9kYWxMb2NrZWQpIHtcbiAgICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGxhdGVzdFNhdmUhOiBTYXZlRGF0YTtcbiAgcHJpdmF0ZSBsYXRlc3RMZXZlbCA9IDE7XG4gIHByaXZhdGUgbW9kYWxMb2NrZWQgPSBmYWxzZTtcblxuICBwdWJsaWMgc3luY1N0YXRlKHBhcmFtczoge1xuICAgIHNjcmVlbjogR2FtZVNjcmVlbjtcbiAgICBzYXZlOiBTYXZlRGF0YTtcbiAgICBsZXZlbE51bWJlcjogbnVtYmVyO1xuICAgIGlzQm9zczogYm9vbGVhbjtcbiAgICBhY3RpdmVUaGVtZTogVGhlbWVJZDtcbiAgICByZW1haW5pbmdTbmFrZXM6IG51bWJlcjtcbiAgICB0b3RhbFNuYWtlczogbnVtYmVyO1xuICAgIGhlYXJ0czogbnVtYmVyO1xuICAgIGNvbWJvOiBudW1iZXI7XG4gICAgYWN0aXZlVG9vbDogUG93ZXJVcFR5cGUgfCBudWxsO1xuICAgIG1lY2hhbmljSGludDogc3RyaW5nO1xuICAgIHNob3dab29tQ29udHJvbHM6IGJvb2xlYW47XG4gIH0pOiB2b2lkIHtcbiAgICB0aGlzLmxhdGVzdFNhdmUgPSBwYXJhbXMuc2F2ZTtcbiAgICB0aGlzLmxhdGVzdExldmVsID0gcGFyYW1zLmxldmVsTnVtYmVyO1xuXG4gICAgY29uc3QgaXNUaXRsZSA9IHBhcmFtcy5zY3JlZW4gPT09ICd0aXRsZSc7XG4gICAgdGhpcy50aXRsZVNjcmVlbi5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhaXNUaXRsZSk7XG4gICAgdGhpcy51aUxheWVyLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIGlzVGl0bGUpO1xuICAgIHRoaXMuem9vbUNvbnRyb2xzLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIGlzVGl0bGUgfHwgIXBhcmFtcy5zaG93Wm9vbUNvbnRyb2xzKTtcbiAgICBjb25zdCBzdGFydEJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQtZ2FtZScpO1xuICAgIGlmIChzdGFydEJ0bikge1xuICAgICAgc3RhcnRCdG4uc2V0QXR0cmlidXRlKCdkYXRhLWdhdGUnLCBpc1RpdGxlID8gJ3JlYWR5JyA6ICdzdGFydGVkJyk7XG4gICAgfVxuXG4gICAgLy8gVGl0bGUgc2NyZWVuIGZpZWxkc1xuICAgIHRoaXMudGl0bGVDb2lucy50ZXh0Q29udGVudCA9IGAke3BhcmFtcy5zYXZlLmNvaW5zfWA7XG4gICAgdGhpcy50aXRsZVRoZW1lTmFtZS50ZXh0Q29udGVudCA9XG4gICAgICBwYXJhbXMuc2F2ZS5zZWxlY3RlZFRoZW1lID09PSAnYXV0bydcbiAgICAgICAgPyBgJHtUSEVNRVNbcGFyYW1zLmFjdGl2ZVRoZW1lXS5uYW1lfSAoXHU4MUVBXHU1MkE4KWBcbiAgICAgICAgOiBUSEVNRVNbcGFyYW1zLmFjdGl2ZVRoZW1lXS5uYW1lO1xuICAgIHRoaXMuYmFkZ2VTa2luLnRleHRDb250ZW50ID0gYCR7U0tJTlNbcGFyYW1zLnNhdmUuc2VsZWN0ZWRTa2luXS5iYWRnZUVtb2ppfSBcdTc2QUVcdTgwQTRcdUZGMUEke1NLSU5TW3BhcmFtcy5zYXZlLnNlbGVjdGVkU2tpbl0ubmFtZX1gO1xuICAgIHRoaXMuYmFkZ2VCZXN0LnRleHRDb250ZW50ID0gYFx1RDgzQ1x1REZDNiBcdTY3MDBcdTlBRDhcdUZGMUFcdTdCMkMgJHtwYXJhbXMuc2F2ZS5oaWdoZXN0TGV2ZWx9IFx1NTE3M2A7XG4gICAgdGhpcy5zdGFydEJ0bkxhYmVsLnRleHRDb250ZW50ID0gYFx1N0IyQyAke3BhcmFtcy5zYXZlLmN1cnJlbnRMZXZlbH0gXHU1MTczIFx1MDBCNyBcdTVGMDBcdTU5Q0JcdTYzMTFcdTYyMThgO1xuXG4gICAgLy8gSFVEIGZpZWxkc1xuICAgIHRoaXMuaHVkTGV2ZWxUZXh0LnRleHRDb250ZW50ID0gYFx1N0IyQyAke3BhcmFtcy5sZXZlbE51bWJlcn0gXHU1MTczYDtcbiAgICB0aGlzLmh1ZEJvc3NUYWcuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIXBhcmFtcy5pc0Jvc3MpO1xuICAgIHRoaXMuaHVkUmVtYWluaW5nVGV4dC50ZXh0Q29udGVudCA9IGBcdTUyNjlcdTRGNTlcdTVDMEZcdTg2Qzc6ICR7cGFyYW1zLnJlbWFpbmluZ1NuYWtlc30vJHtwYXJhbXMudG90YWxTbmFrZXN9YDtcbiAgICB0aGlzLmh1ZENvaW5zLnRleHRDb250ZW50ID0gYCR7cGFyYW1zLnNhdmUuY29pbnN9YDtcblxuICAgIC8vIEhlYXJ0c1xuICAgIGNvbnN0IHBpcHMgPSB0aGlzLmh1ZEhlYXJ0cy5xdWVyeVNlbGVjdG9yQWxsKCcuaGVhcnQtcGlwJyk7XG4gICAgcGlwcy5mb3JFYWNoKChwaXAsIGlkeCkgPT4ge1xuICAgICAgcGlwLmNsYXNzTGlzdC50b2dnbGUoJ2xvc3QnLCBpZHggPj0gcGFyYW1zLmhlYXJ0cyk7XG4gICAgfSk7XG5cbiAgICAvLyBDb21ib1xuICAgIGlmIChwYXJhbXMuY29tYm8gPj0gMikge1xuICAgICAgdGhpcy5odWRDb21ib0JhZGdlLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5odWRDb21ib0JhZGdlLnRleHRDb250ZW50ID0gYFx1OEZERVx1NTFGQiBcdTAwRDcke3BhcmFtcy5jb21ib30hYDtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5odWRDb21ib0JhZGdlLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cblxuICAgIC8vIEFjdGl2ZSBtb2RlIGJhbm5lciAodmFjdXVtKVxuICAgIHRoaXMuaHVkTW9kZUJhbm5lci5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBwYXJhbXMuYWN0aXZlVG9vbCAhPT0gJ3ZhY3V1bScpO1xuXG4gICAgLy8gTWVjaGFuaWMgdGlwXG4gICAgaWYgKHBhcmFtcy5tZWNoYW5pY0hpbnQgJiYgcGFyYW1zLmFjdGl2ZVRvb2wgIT09ICd2YWN1dW0nKSB7XG4gICAgICB0aGlzLmh1ZE1lY2hhbmljVGlwLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5odWRNZWNoYW5pY1RpcC50ZXh0Q29udGVudCA9IHBhcmFtcy5tZWNoYW5pY0hpbnQ7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuaHVkTWVjaGFuaWNUaXAuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuXG4gICAgLy8gUG93ZXItdXAgY291bnRzICYgc3RhdGVzXG4gICAgKE9iamVjdC5rZXlzKHRoaXMucHJvcEJ1dHRvbnMpIGFzIFBvd2VyVXBUeXBlW10pLmZvckVhY2goKHByb3ApID0+IHtcbiAgICAgIGNvbnN0IGNvdW50ID0gcGFyYW1zLnNhdmUucHJvcHNbcHJvcF07XG4gICAgICBjb25zdCBiYWRnZSA9IHRoaXMucHJvcENvdW50c1twcm9wXTtcbiAgICAgIGJhZGdlLnRleHRDb250ZW50ID0gY291bnQgPiAwID8gYCR7Y291bnR9YCA6ICcrMSc7XG4gICAgICBiYWRnZS5jbGFzc0xpc3QudG9nZ2xlKCd6ZXJvJywgY291bnQgPD0gMCk7XG4gICAgICB0aGlzLnByb3BCdXR0b25zW3Byb3BdLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZS1tb2RlJywgcGFyYW1zLmFjdGl2ZVRvb2wgPT09IHByb3ApO1xuICAgICAgaWYgKHByb3AgPT09ICdoZWFsJykge1xuICAgICAgICB0aGlzLnByb3BCdXR0b25zW3Byb3BdLmRpc2FibGVkID0gcGFyYW1zLmhlYXJ0cyA+PSAzO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5wcm9wQnV0dG9uc1twcm9wXS5kaXNhYmxlZCA9IGZhbHNlO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHNob3dUb2FzdChtZXNzYWdlOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLnRvYXN0QmFubmVyLnRleHRDb250ZW50ID0gbWVzc2FnZTtcbiAgICB0aGlzLnRvYXN0QmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIGlmICh0aGlzLnRvYXN0VGltZXIgIT09IG51bGwpIHtcbiAgICAgIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy50b2FzdFRpbWVyKTtcbiAgICB9XG4gICAgdGhpcy50b2FzdFRpbWVyID0gd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgdGhpcy50b2FzdEJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9LCAyMjAwKTtcbiAgfVxuXG4gIHB1YmxpYyBjbG9zZU1vZGFsKCk6IHZvaWQge1xuICAgIHRoaXMubW9kYWxMb2NrZWQgPSBmYWxzZTtcbiAgICB0aGlzLm1vZGFsQmFja2Ryb3AuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5tb2RhbENhcmQuaW5uZXJIVE1MID0gJyc7XG4gIH1cblxuICBwdWJsaWMgb3Blbldpbk1vZGFsKHBhcmFtczoge1xuICAgIGxldmVsTnVtYmVyOiBudW1iZXI7XG4gICAgaXNCb3NzOiBib29sZWFuO1xuICAgIGNvaW5zRWFybmVkOiBudW1iZXI7XG4gICAgY29tYm9Cb251czogbnVtYmVyO1xuICAgIG1heENvbWJvOiBudW1iZXI7XG4gIH0pOiB2b2lkIHtcbiAgICB0aGlzLm1vZGFsTG9ja2VkID0gdHJ1ZTtcbiAgICB0aGlzLm1vZGFsQmFja2Ryb3AuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgY29uc3QgdGl0bGUgPSBwYXJhbXMuaXNCb3NzID8gYFx1RDgzQ1x1REZDNiBcdTdCMkMgJHtwYXJhbXMubGV2ZWxOdW1iZXJ9IFx1NTE3MyBCb3NzIFx1NTIzNlx1OTczOFx1RkYwMWAgOiBgXHVEODNDXHVERjg5IFx1N0IyQyAke3BhcmFtcy5sZXZlbE51bWJlcn0gXHU1MTczXHU5MDFBXHU1MTczXHU2MjEwXHU1MjlGXHVGRjAxYDtcbiAgICB0aGlzLm1vZGFsQ2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtaGVhZGVyXCI+XG4gICAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+JHt0aXRsZX08L2gyPlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYm9keS1jZW50ZXJcIj5cbiAgICAgICAgPGRpdiBzdHlsZT1cImZvbnQtc2l6ZTogNDZweDsgbGluZS1oZWlnaHQ6IDE7XCI+XHVEODNDXHVERjhBXHVEODNEXHVEQzBEXHUyNzI4PC9kaXY+XG4gICAgICAgIDxwIHN0eWxlPVwibWFyZ2luOjA7IGZvbnQtd2VpZ2h0OjcwMDsgY29sb3I6IzZCNEQ2NztcIj5cbiAgICAgICAgICAke3BhcmFtcy5pc0Jvc3MgPyAnXHU5QUQ4XHU5NkJFIEJvc3MgXHU1MTczXHU1M0NDXHU1MDBEXHU5MUQxXHU1RTAxXHU1OTU2XHU1MkIxXHU1MjMwXHU2MjRCXHVGRjAxJyA6ICdcdTYyNDBcdTY3MDlcdTVDMEZcdTg2QzdcdTkwRkRcdTk4N0FcdTUyMjlcdTkwMDNcdTgxMzFcdTU1NjZcdUZGMDEnfVxuICAgICAgICA8L3A+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJyZXdhcmQtcm93XCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInJld2FyZC1jaGlwXCI+XHVEODNFXHVERTk5IFx1OTAxQVx1NTE3M1x1OTFEMVx1NUUwMSArJHtwYXJhbXMuY29pbnNFYXJuZWR9PC9kaXY+XG4gICAgICAgICAgJHtwYXJhbXMuY29tYm9Cb251cyA+IDAgPyBgPGRpdiBjbGFzcz1cInJld2FyZC1jaGlwXCI+XHUyNkExIFx1OEZERVx1NTFGQlx1NTk1Nlx1NTJCMSArJHtwYXJhbXMuY29tYm9Cb251c308L2Rpdj5gIDogJyd9XG4gICAgICAgICAgJHtwYXJhbXMubWF4Q29tYm8gPj0gMiA/IGA8ZGl2IGNsYXNzPVwicmV3YXJkLWNoaXBcIj5cdUQ4M0RcdUREMjUgXHU2NzAwXHU5QUQ4XHU4RkRFXHU1MUZCIFx1MDBENyR7cGFyYW1zLm1heENvbWJvfTwvZGl2PmAgOiAnJ31cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1hY3Rpb25zXCI+XG4gICAgICAgIDxidXR0b24gaWQ9XCJtb2RhbC1idG4tcmVwbGF5XCIgY2xhc3M9XCJhY3J5bGljLWJ0biBidG4teWVsbG93XCI+XHVEODNEXHVERDA0IFx1OTFDRFx1NzNBOVx1NjcyQ1x1NTE3MzwvYnV0dG9uPlxuICAgICAgICA8YnV0dG9uIGlkPVwibW9kYWwtYnRuLW5leHRcIiBjbGFzcz1cImFjcnlsaWMtYnRuIGJ0bi1waW5rXCI+XHUyN0ExXHVGRTBGIFx1NEUwQlx1NEUwMFx1NTE3MzwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtYnRuLXJlcGxheScpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uUGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uUmVzdGFydExldmVsKCk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWJ0bi1uZXh0JykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25QbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25OZXh0TGV2ZWwoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBvcGVuRGVmZWF0TW9kYWwobGV2ZWxOdW1iZXI6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMubW9kYWxMb2NrZWQgPSB0cnVlO1xuICAgIHRoaXMubW9kYWxCYWNrZHJvcC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLm1vZGFsQ2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtaGVhZGVyXCI+XG4gICAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+XHVEODNEXHVEQ0FCIFx1NEY1M1x1NTI5Qlx1N0VBMlx1NUZDM1x1ODAxN1x1NUMzRFx1NTU2NjwvaDI+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1ib2R5LWNlbnRlclwiPlxuICAgICAgICA8ZGl2IHN0eWxlPVwiZm9udC1zaXplOiA0NHB4O1wiPlx1RDgzRFx1REUzNVx1MjAwRFx1RDgzRFx1RENBQlx1RDgzRFx1REM5NDwvZGl2PlxuICAgICAgICA8cCBzdHlsZT1cIm1hcmdpbjowOyBmb250LXdlaWdodDo3MDA7IGNvbG9yOiM2QjRENjc7XCI+XG4gICAgICAgICAgXHU3QjJDICR7bGV2ZWxOdW1iZXJ9IFx1NTE3M1x1NURFRVx1NEUwMFx1NzBCOVx1NUMzMVx1NjIxMFx1NTI5Rlx1NTU2Nlx1RkYwMTxici8+XHU2RUUxXHU4ODQwXHU1OTBEXHU2RDNCXHU1QzA2XHU4ODY1XHU2RUUxIDMgXHU5ODk3XHU3RUEyXHU1RkMzXHU1RTc2XHU5NjhGXHU2NzNBXHU1NDM4XHU4RDcwIDEgXHU2NzYxXHU5NjlDXHU3ODhEXHU1QzBGXHU4NkM3XHVGRjAxXG4gICAgICAgIDwvcD5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWFjdGlvbnNcIj5cbiAgICAgICAgPGJ1dHRvbiBpZD1cIm1vZGFsLWJ0bi1yZXZpdmVcIiBjbGFzcz1cImFjcnlsaWMtYnRuIGJ0bi1waW5rXCI+XHVEODNEXHVEQzk2IFx1NkVFMVx1ODg0MFx1NTkwRFx1NkQzQjwvYnV0dG9uPlxuICAgICAgICA8YnV0dG9uIGlkPVwibW9kYWwtYnRuLXJldHJ5XCIgY2xhc3M9XCJhY3J5bGljLWJ0biBidG4teWVsbG93XCI+XHVEODNEXHVERDA0IFx1OTFDRFx1NjVCMFx1NUYwMFx1NTlDQjwvYnV0dG9uPlxuICAgICAgICA8YnV0dG9uIGlkPVwibW9kYWwtYnRuLWhvbWVcIiBjbGFzcz1cImFjcnlsaWMtYnRuXCI+XHVEODNDXHVERkUwIFx1OEZENFx1NTZERVx1NEUzQlx1OTg3NTwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtYnRuLXJldml2ZScpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uUGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uUmV2aXZlKCk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWJ0bi1yZXRyeScpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uUGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uUmVzdGFydExldmVsKCk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWJ0bi1ob21lJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25QbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25Hb0hvbWUoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBvcGVuUHJvcEFjcXVpcmVNb2RhbChwcm9wOiBQb3dlclVwVHlwZSk6IHZvaWQge1xuICAgIGNvbnN0IG5hbWVzOiBSZWNvcmQ8UG93ZXJVcFR5cGUsIHN0cmluZz4gPSB7XG4gICAgICBoaW50OiAnXHU2MzA3XHU4REVGXHU2NjBFXHU3MDZGXHVGRjA4XHU2M0QwXHU3OTNBMVx1Njc2MVx1NTNFRlx1OEQ3MFx1NUMwRlx1ODZDN1x1RkYwOScsXG4gICAgICB2YWN1dW06ICdcdTVGNjlcdTg2NzlcdTU0MzhcdTVDMThcdTU2NjhcdUZGMDhcdTc2RjRcdTYzQTVcdTc5RkJcdTk2NjQxXHU2NzYxXHU1QzBGXHU4NkM3XHVGRjA5JyxcbiAgICAgIGhlYWw6ICdcdTY1RjZcdTUxNDlcdTU2REVcdTZFQUZcdUZGMDhcdTYwNjJcdTU5MEQxXHU5ODk3XHU3RUEyXHU1RkMzXHVGRjA5JyxcbiAgICAgIHNjYW46ICdcdTkwMEZcdTg5QzZcdTc3M0NcdTk1NUNcdUZGMDg1XHU3OUQyXHU1MTY4XHU1QzRGXHU5QUQ4XHU0RUFFXHU1M0VGXHU4RDcwXHU1QzBGXHU4NkM3XHVGRjA5JyxcbiAgICB9O1xuICAgIGNvbnN0IGNvc3QgPSBQUk9QX0NPU1RTW3Byb3BdO1xuICAgIGNvbnN0IGNhbkFmZm9yZCA9IHRoaXMubGF0ZXN0U2F2ZS5jb2lucyA+PSBjb3N0O1xuICAgIHRoaXMubW9kYWxMb2NrZWQgPSBmYWxzZTtcbiAgICB0aGlzLm1vZGFsQmFja2Ryb3AuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5tb2RhbENhcmQuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWhlYWRlclwiPlxuICAgICAgICA8aDIgY2xhc3M9XCJtb2RhbC10aXRsZVwiPlx1MjcyOCBcdTg4NjVcdTUxNDVcdTkwNTNcdTUxNzc8L2gyPlxuICAgICAgICA8YnV0dG9uIGlkPVwibW9kYWwtY2xvc2UteFwiIGNsYXNzPVwiYWNyeWxpYy1idG4gYnRuLWljb25cIj5cdTI3MTU8L2J1dHRvbj5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWJvZHktY2VudGVyXCI+XG4gICAgICAgIDxwIHN0eWxlPVwibWFyZ2luOjA7IGZvbnQtd2VpZ2h0OjcwMDtcIj4ke25hbWVzW3Byb3BdfTwvcD5cbiAgICAgICAgPHAgc3R5bGU9XCJtYXJnaW46MDsgZm9udC1zaXplOjEzcHg7IGNvbG9yOiM3MDU1NkM7XCI+XHU1RjUzXHU1MjREXHU0RjU5XHU5ODlEXHVGRjFBXHVEODNFXHVERTk5ICR7dGhpcy5sYXRlc3RTYXZlLmNvaW5zfTwvcD5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWFjdGlvbnNcIj5cbiAgICAgICAgPGJ1dHRvbiBpZD1cIm1vZGFsLWJ1eS1jb2luc1wiIGNsYXNzPVwiYWNyeWxpYy1idG4gYnRuLXllbGxvd1wiICR7Y2FuQWZmb3JkID8gJycgOiAnZGlzYWJsZWQnfT5cbiAgICAgICAgICBcdUQ4M0VcdURFOTkgJHtjb3N0fSBcdTkxRDFcdTVFMDFcdTUxNTFcdTYzNjJcbiAgICAgICAgPC9idXR0b24+XG4gICAgICAgIDxidXR0b24gaWQ9XCJtb2RhbC13YXRjaC1hZFwiIGNsYXNzPVwiYWNyeWxpYy1idG4gYnRuLW1pbnRcIj5cbiAgICAgICAgICBcdUQ4M0NcdURGQUMgXHU3NzBCXHU4OUM2XHU5ODkxXHU1MTREXHU4RDM5XHU5ODg2ICsxXG4gICAgICAgIDwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtY2xvc2UteCcpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2xvc2VNb2RhbCgpKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtYnV5LWNvaW5zJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25QbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25CdXlPcldhdGNoQWRGb3JQcm9wKHByb3AsICdjb2lucycpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC13YXRjaC1hZCcpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uUGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uQnV5T3JXYXRjaEFkRm9yUHJvcChwcm9wLCAnYWQnKTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBvcGVuQ3VzdG9taXplTW9kYWwoKTogdm9pZCB7XG4gICAgdGhpcy5tb2RhbExvY2tlZCA9IGZhbHNlO1xuICAgIHRoaXMubW9kYWxCYWNrZHJvcC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcblxuICAgIGNvbnN0IHRoZW1lQ2FyZHMgPSBbXG4gICAgICBgPGRpdiBjbGFzcz1cImNob2ljZS1jYXJkICR7dGhpcy5sYXRlc3RTYXZlLnNlbGVjdGVkVGhlbWUgPT09ICdhdXRvJyA/ICdzZWxlY3RlZCcgOiAnJ31cIiBkYXRhLXRoZW1lPVwiYXV0b1wiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwic2tpbi1zd2F0Y2hcIiBzdHlsZT1cImJhY2tncm91bmQ6IGxpbmVhci1ncmFkaWVudCgxMzVkZWcsICNGRkU4RDYsICNEOEY1REMsICNENkM4RkYpO1wiPlx1MjcyODwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiY2hvaWNlLW5hbWVcIj5cdTk2OEZcdTUxNzNcdTUzNjFcdTgxRUFcdTUyQThcdTUyMDdcdTYzNjI8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImNob2ljZS1kZXNjXCI+XHU2QkNGMjBcdTUxNzNcdTgxRUFcdTUyQThcdTYzNjJcdTY1QjBcdTU3M0FcdTY2NkY8L2Rpdj5cbiAgICAgIDwvZGl2PmAsXG4gICAgICAuLi5PYmplY3QudmFsdWVzKFRIRU1FUykubWFwKFxuICAgICAgICAodCkgPT4gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwiY2hvaWNlLWNhcmQgJHt0aGlzLmxhdGVzdFNhdmUuc2VsZWN0ZWRUaGVtZSA9PT0gdC5pZCA/ICdzZWxlY3RlZCcgOiAnJ31cIiBkYXRhLXRoZW1lPVwiJHt0LmlkfVwiPlxuICAgICAgICAgIDxpbWcgY2xhc3M9XCJjaG9pY2UtdGh1bWJcIiBzcmM9XCIke3QuYmdQYXRofVwiIGFsdD1cIiR7dC5uYW1lfVwiIC8+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImNob2ljZS1uYW1lXCI+JHt0Lm5hbWV9PC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImNob2ljZS1kZXNjXCI+JHt0LnN1YnRpdGxlfTwvZGl2PlxuICAgICAgICA8L2Rpdj5gXG4gICAgICApLFxuICAgIF0uam9pbignJyk7XG5cbiAgICBjb25zdCBza2luQ2FyZHMgPSBPYmplY3QudmFsdWVzKFNLSU5TKVxuICAgICAgLm1hcChcbiAgICAgICAgKHMpID0+IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJjaG9pY2UtY2FyZCAke3RoaXMubGF0ZXN0U2F2ZS5zZWxlY3RlZFNraW4gPT09IHMuaWQgPyAnc2VsZWN0ZWQnIDogJyd9XCIgZGF0YS1za2luPVwiJHtzLmlkfVwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwic2tpbi1zd2F0Y2hcIiBzdHlsZT1cImJhY2tncm91bmQ6JHtzLnN3YXRjaEJnfTtcIj4ke3MuYmFkZ2VFbW9qaX08L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImNob2ljZS1uYW1lXCI+JHtzLm5hbWV9PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJjaG9pY2UtZGVzY1wiPiR7cy5kZXNjfTwvZGl2PlxuICAgICAgPC9kaXY+YFxuICAgICAgKVxuICAgICAgLmpvaW4oJycpO1xuXG4gICAgdGhpcy5tb2RhbENhcmQuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWhlYWRlclwiPlxuICAgICAgICA8aDIgY2xhc3M9XCJtb2RhbC10aXRsZVwiPlx1RDgzQ1x1REZBOCBcdTRFM0JcdTk4OThcdTU3M0FcdTY2NkZcdTRFMEVcdTVDMEZcdTg2QzdcdTc2QUVcdTgwQTQ8L2gyPlxuICAgICAgICA8YnV0dG9uIGlkPVwibW9kYWwtY2xvc2UteFwiIGNsYXNzPVwiYWNyeWxpYy1idG4gYnRuLWljb25cIj5cdTI3MTU8L2J1dHRvbj5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cInNlY3Rpb24tdGl0bGVcIj5cdTdBRTBcdTgyODJcdTRFM0JcdTk4OThcdTU3M0FcdTY2NkY8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJjaG9pY2UtZ3JpZFwiPiR7dGhlbWVDYXJkc308L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJzZWN0aW9uLXRpdGxlXCI+XHU1QzBGXHU4NkM3XHU0RTEzXHU1QzVFXHU3NkFFXHU4MEE0XHVGRjA4XHU1MzczXHU2NUY2XHU3NTFGXHU2NTQ4XHVGRjA5PC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwiY2hvaWNlLWdyaWRcIj4ke3NraW5DYXJkc308L2Rpdj5cbiAgICBgO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWNsb3NlLXgnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNsb3NlTW9kYWwoKSk7XG4gICAgdGhpcy5tb2RhbENhcmQucXVlcnlTZWxlY3RvckFsbCgnW2RhdGEtdGhlbWVdJykuZm9yRWFjaCgoZWwpID0+IHtcbiAgICAgIGVsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblBsYXlDbGljaygpO1xuICAgICAgICBjb25zdCB0aGVtZSA9IGVsLmdldEF0dHJpYnV0ZSgnZGF0YS10aGVtZScpIGFzIFRoZW1lSWQgfCAnYXV0byc7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU2VsZWN0VGhlbWUodGhlbWUpO1xuICAgICAgICB0aGlzLm9wZW5DdXN0b21pemVNb2RhbCgpO1xuICAgICAgfSk7XG4gICAgfSk7XG4gICAgdGhpcy5tb2RhbENhcmQucXVlcnlTZWxlY3RvckFsbCgnW2RhdGEtc2tpbl0nKS5mb3JFYWNoKChlbCkgPT4ge1xuICAgICAgZWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uUGxheUNsaWNrKCk7XG4gICAgICAgIGNvbnN0IHNraW4gPSBlbC5nZXRBdHRyaWJ1dGUoJ2RhdGEtc2tpbicpIGFzIFNraW5JZDtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25TZWxlY3RTa2luKHNraW4pO1xuICAgICAgICB0aGlzLm9wZW5DdXN0b21pemVNb2RhbCgpO1xuICAgICAgfSk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgb3BlbkxldmVsU2VsZWN0TW9kYWwoKTogdm9pZCB7XG4gICAgdGhpcy5tb2RhbExvY2tlZCA9IGZhbHNlO1xuICAgIHRoaXMubW9kYWxCYWNrZHJvcC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcblxuICAgIGNvbnN0IG1pbGVzdG9uZXMgPSBbXG4gICAgICB7IGx2OiAxLCBsYWJlbDogJ1x1N0IyQzFcdTUxNzMgXHU2NTU5XHU1QjY2JyB9LFxuICAgICAgeyBsdjogNSwgbGFiZWw6ICdcdTdCMkM1XHU1MTczIFx1NTZERVx1NjVDQkJvc3MnIH0sXG4gICAgICB7IGx2OiA4LCBsYWJlbDogJ1x1N0IyQzhcdTUxNzMgXHUyNzQ0XHVGRTBGXHU1MUIwXHU1MUJCXHU4NkM3JyB9LFxuICAgICAgeyBsdjogMTYsIGxhYmVsOiAnXHU3QjJDMTZcdTUxNzMgXHVEODNEXHVERDExXHU5NEE1XHU1MzE5XHU5NTAxXHU5NEZFJyB9LFxuICAgICAgeyBsdjogMjUsIGxhYmVsOiAnXHU3QjJDMjVcdTUxNzMgXHUyNzQ0XHVGRTBGXHVEODNEXHVERDExXHU1M0NDXHU2NzNBXHU1MTczQm9zcycgfSxcbiAgICAgIHsgbHY6IDMyLCBsYWJlbDogJ1x1N0IyQzMyXHU1MTczIFx1RDgzQ1x1REY4MVx1NzZGMlx1NzZEMlx1ODZDNycgfSxcbiAgICAgIHsgbHY6IDUwLCBsYWJlbDogJ1x1N0IyQzUwXHU1MTczIFx1MjNGMFx1OTVGOVx1OTQ5Rlx1ODZDNycgfSxcbiAgICBdO1xuXG4gICAgY29uc3QgcXVpY2tIdG1sID0gbWlsZXN0b25lc1xuICAgICAgLm1hcChcbiAgICAgICAgKG0pID0+IGA8YnV0dG9uIGNsYXNzPVwiYWNyeWxpYy1idG4gYnRuLXllbGxvd1wiIHN0eWxlPVwiZm9udC1zaXplOjEycHg7IHBhZGRpbmc6N3B4IDEwcHg7XCIgZGF0YS1qdW1wPVwiJHttLmx2fVwiPiR7bS5sYWJlbH08L2J1dHRvbj5gXG4gICAgICApXG4gICAgICAuam9pbignJyk7XG5cbiAgICBjb25zdCBjaGFwdGVycyA9IFtcbiAgICAgIHsgdGl0bGU6ICdcdUQ4M0NcdURGNzAgXHU3QjJDXHU0RTAwXHU3QUUwIFx1MDBCNyBcdTU5NzZcdTZDQjlcdTc1MUNcdTU0QzFcdTVDNEJcdUZGMDgxfjIwXHU1MTczXHVGRjA5Jywgc3RhcnQ6IDEsIGVuZDogMjAgfSxcbiAgICAgIHsgdGl0bGU6ICdcdUQ4M0NcdURGM0YgXHU3QjJDXHU0RThDXHU3QUUwIFx1MDBCNyBcdTU5NDdcdTVFN0JcdTgyRDRcdTg1RDNcdTY3OTdcdUZGMDgyMX40MFx1NTE3M1x1RkYwOScsIHN0YXJ0OiAyMSwgZW5kOiA0MCB9LFxuICAgICAgeyB0aXRsZTogJ1x1RDgzRFx1REQ3OVx1RkUwRiBcdTdCMkNcdTRFMDlcdTdBRTAgXHUwMEI3IFx1OEQ1Qlx1NTM1QVx1NkUzOFx1NEU1MFx1NTczQVx1RkYwODQxfjYwXHU1MTczXHVGRjA5Jywgc3RhcnQ6IDQxLCBlbmQ6IDYwIH0sXG4gICAgICB7IHRpdGxlOiAnXHVEODNDXHVERjFGIFx1N0IyQ1x1NTZEQlx1N0FFMCBcdTAwQjcgXHU2NjFGXHU5NjQ1XHU3Q0Q2XHU2NzlDXHU3QUQ5XHVGRjA4NjF+ODBcdTUxNzNcdUZGMDknLCBzdGFydDogNjEsIGVuZDogODAgfSxcbiAgICBdO1xuXG4gICAgY29uc3QgY2hhcHRlcnNIdG1sID0gY2hhcHRlcnNcbiAgICAgIC5tYXAoKGNoKSA9PiB7XG4gICAgICAgIGNvbnN0IGNlbGxzID0gQXJyYXkuZnJvbSh7IGxlbmd0aDogY2guZW5kIC0gY2guc3RhcnQgKyAxIH0sIChfLCBpZHgpID0+IHtcbiAgICAgICAgICBjb25zdCBsdiA9IGNoLnN0YXJ0ICsgaWR4O1xuICAgICAgICAgIGNvbnN0IGlzQm9zcyA9IGx2ID49IDQgJiYgbHYgJSA1ID09PSAwO1xuICAgICAgICAgIGNvbnN0IGlzQ3VyID0gbHYgPT09IHRoaXMubGF0ZXN0TGV2ZWw7XG4gICAgICAgICAgbGV0IHRhZyA9ICcnO1xuICAgICAgICAgIGlmIChsdiA9PT0gOCkgdGFnID0gJ1x1Mjc0NFx1RkUwRlx1NTFCMFx1NTFCQic7XG4gICAgICAgICAgZWxzZSBpZiAobHYgPT09IDEwKSB0YWcgPSAnXHUyNzQ0XHVGRTBGQk9TUyc7XG4gICAgICAgICAgZWxzZSBpZiAobHYgPT09IDE2KSB0YWcgPSAnXHVEODNEXHVERDExXHU5NTAxXHU5NEZFJztcbiAgICAgICAgICBlbHNlIGlmIChsdiA9PT0gMjAgfHwgbHYgPT09IDI1KSB0YWcgPSAnXHUyNzQ0XHVGRTBGXHVEODNEXHVERDExJztcbiAgICAgICAgICBlbHNlIGlmIChsdiA9PT0gMzIgfHwgbHYgPT09IDQwKSB0YWcgPSAnXHVEODNDXHVERjgxXHU3NkYyXHU3NkQyJztcbiAgICAgICAgICBlbHNlIGlmIChsdiA9PT0gNTAgfHwgbHYgPT09IDYwKSB0YWcgPSAnXHUyM0YwXHU5NUY5XHU5NDlGJztcbiAgICAgICAgICBlbHNlIGlmIChpc0Jvc3MpIHRhZyA9ICdCT1NTJztcbiAgICAgICAgICByZXR1cm4gYDxidXR0b24gY2xhc3M9XCJsZXZlbC1jZWxsICR7aXNCb3NzID8gJ2Jvc3MnIDogJyd9ICR7aXNDdXIgPyAnY3VycmVudCcgOiAnJ31cIiBkYXRhLWp1bXA9XCIke2x2fVwiPlxuICAgICAgICAgICAgPHNwYW4+JHtsdn08L3NwYW4+XG4gICAgICAgICAgICAke3RhZyA/IGA8c3BhbiBjbGFzcz1cImxldmVsLXRhZ1wiPiR7dGFnfTwvc3Bhbj5gIDogJyd9XG4gICAgICAgICAgPC9idXR0b24+YDtcbiAgICAgICAgfSkuam9pbignJyk7XG4gICAgICAgIHJldHVybiBgPGRpdiBjbGFzcz1cInNlY3Rpb24tdGl0bGVcIj4ke2NoLnRpdGxlfTwvZGl2PjxkaXYgY2xhc3M9XCJsZXZlbC1ncmlkXCI+JHtjZWxsc308L2Rpdj5gO1xuICAgICAgfSlcbiAgICAgIC5qb2luKCcnKTtcblxuICAgIHRoaXMubW9kYWxDYXJkLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1oZWFkZXJcIj5cbiAgICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj5cdUQ4M0RcdURERkFcdUZFMEYgXHU1MTczXHU1MzYxXHU5MDA5XHU2MkU5XHU0RTBFXHU3Mjc5XHU4MjcyXHU2NzNBXHU1MjM2PC9oMj5cbiAgICAgICAgPGJ1dHRvbiBpZD1cIm1vZGFsLWNsb3NlLXhcIiBjbGFzcz1cImFjcnlsaWMtYnRuIGJ0bi1pY29uXCI+XHUyNzE1PC9idXR0b24+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJzZWN0aW9uLXRpdGxlXCI+XHU3Mjc5XHU4MjcyXHU2NzNBXHU1MjM2XHU3NkY0XHU4RkJFXHU0RjUzXHU5QThDPC9kaXY+XG4gICAgICA8ZGl2IHN0eWxlPVwiZGlzcGxheTpmbGV4OyBnYXA6NnB4OyBmbGV4LXdyYXA6d3JhcDtcIj4ke3F1aWNrSHRtbH08L2Rpdj5cbiAgICAgICR7Y2hhcHRlcnNIdG1sfVxuICAgIGA7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtY2xvc2UteCcpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2xvc2VNb2RhbCgpKTtcbiAgICB0aGlzLm1vZGFsQ2FyZC5xdWVyeVNlbGVjdG9yQWxsKCdbZGF0YS1qdW1wXScpLmZvckVhY2goKGVsKSA9PiB7XG4gICAgICBlbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25QbGF5Q2xpY2soKTtcbiAgICAgICAgY29uc3QgbHYgPSBOdW1iZXIoZWwuZ2V0QXR0cmlidXRlKCdkYXRhLWp1bXAnKSk7XG4gICAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblNlbGVjdExldmVsKGx2KTtcbiAgICAgIH0pO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIG9wZW5TZXR0aW5nc01vZGFsKCk6IHZvaWQge1xuICAgIHRoaXMubW9kYWxMb2NrZWQgPSBmYWxzZTtcbiAgICB0aGlzLm1vZGFsQmFja2Ryb3AuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgY29uc3QgcyA9IHRoaXMubGF0ZXN0U2F2ZTtcbiAgICB0aGlzLm1vZGFsQ2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtaGVhZGVyXCI+XG4gICAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+XHUyNjk5XHVGRTBGIFx1NkUzOFx1NjIwRlx1OEJCRVx1N0Y2RTwvaDI+XG4gICAgICAgIDxidXR0b24gaWQ9XCJtb2RhbC1jbG9zZS14XCIgY2xhc3M9XCJhY3J5bGljLWJ0biBidG4taWNvblwiPlx1MjcxNTwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwic2V0dGluZy1yb3dcIj5cbiAgICAgICAgPHNwYW4+XHVEODNDXHVERkI1IFx1ODBDQ1x1NjY2Rlx1OTdGM1x1NEU1MDwvc3Bhbj5cbiAgICAgICAgPGJ1dHRvbiBpZD1cInRvZ2dsZS1iZ21cIiBjbGFzcz1cImFjcnlsaWMtYnRuICR7cy5iZ21FbmFibGVkID8gJ2J0bi1taW50JyA6ICcnfVwiPiR7cy5iZ21FbmFibGVkID8gJ1x1NURGMlx1NUYwMFx1NTQyRicgOiAnXHU1REYyXHU5NzU5XHU5N0YzJ308L2J1dHRvbj5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cInNldHRpbmctcm93XCI+XG4gICAgICAgIDxzcGFuPlx1RDgzRFx1REQxNCBcdTZFMzhcdTYyMEZcdTk3RjNcdTY1NDg8L3NwYW4+XG4gICAgICAgIDxidXR0b24gaWQ9XCJ0b2dnbGUtc2Z4XCIgY2xhc3M9XCJhY3J5bGljLWJ0biAke3Muc2Z4RW5hYmxlZCA/ICdidG4tbWludCcgOiAnJ31cIj4ke3Muc2Z4RW5hYmxlZCA/ICdcdTVERjJcdTVGMDBcdTU0MkYnIDogJ1x1NURGMlx1OTc1OVx1OTdGMyd9PC9idXR0b24+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJzZXR0aW5nLXJvd1wiPlxuICAgICAgICA8c3Bhbj5cdUQ4M0RcdURDRjMgXHU3OEIwXHU2NDlFXHU5NzA3XHU1MkE4PC9zcGFuPlxuICAgICAgICA8YnV0dG9uIGlkPVwidG9nZ2xlLXZpYlwiIGNsYXNzPVwiYWNyeWxpYy1idG4gJHtzLnZpYnJhdGVFbmFibGVkID8gJ2J0bi1taW50JyA6ICcnfVwiPiR7cy52aWJyYXRlRW5hYmxlZCA/ICdcdTVERjJcdTVGMDBcdTU0MkYnIDogJ1x1NURGMlx1NTE3M1x1OTVFRCd9PC9idXR0b24+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgc3R5bGU9XCJmb250LXNpemU6MTJweDsgY29sb3I6IzcwNTU2QzsgdGV4dC1hbGlnbjpjZW50ZXI7XCI+XG4gICAgICAgIFx1N0QyRlx1OEJBMVx1OTAwMVx1OEQ3MFx1NUMwRlx1ODZDN1x1RkYxQSR7cy50b3RhbENsZWFyZWR9IFx1Njc2MSBcdTAwQjcgXHU1Mzg2XHU1M0YyXHU2NzAwXHU0RjczXHU4RkRFXHU1MUZCXHVGRjFBXHUwMEQ3JHtzLmJlc3RDb21ib31cbiAgICAgIDwvZGl2PlxuICAgIGA7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWNsb3NlLXgnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNsb3NlTW9kYWwoKSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RvZ2dsZS1iZ20nKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblBsYXlDbGljaygpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25Ub2dnbGVTZXR0aW5nKCdiZ21FbmFibGVkJyk7XG4gICAgICB0aGlzLm9wZW5TZXR0aW5nc01vZGFsKCk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RvZ2dsZS1zZngnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblBsYXlDbGljaygpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25Ub2dnbGVTZXR0aW5nKCdzZnhFbmFibGVkJyk7XG4gICAgICB0aGlzLm9wZW5TZXR0aW5nc01vZGFsKCk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RvZ2dsZS12aWInKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblBsYXlDbGljaygpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25Ub2dnbGVTZXR0aW5nKCd2aWJyYXRlRW5hYmxlZCcpO1xuICAgICAgdGhpcy5vcGVuU2V0dGluZ3NNb2RhbCgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIG9wZW5DaGVja0luTW9kYWwoKTogdm9pZCB7XG4gICAgdGhpcy5tb2RhbExvY2tlZCA9IGZhbHNlO1xuICAgIHRoaXMubW9kYWxCYWNrZHJvcC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICBjb25zdCB0b2RheSA9IG5ldyBEYXRlKCkudG9JU09TdHJpbmcoKS5zbGljZSgwLCAxMCk7XG4gICAgY29uc3QgYWxyZWFkeUNsYWltZWQgPSB0aGlzLmxhdGVzdFNhdmUubGFzdENoZWNrSW5EYXRlID09PSB0b2RheTtcbiAgICBjb25zdCBuZXh0RGF5ID0gKHRoaXMubGF0ZXN0U2F2ZS5jaGVja0luRGF5ICUgNykgKyAxO1xuICAgIHRoaXMubW9kYWxDYXJkLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1oZWFkZXJcIj5cbiAgICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj5cdUQ4M0NcdURGODEgXHU2QkNGXHU2NUU1XHU3QjdFXHU1MjMwXHU1OTdEXHU3OTNDPC9oMj5cbiAgICAgICAgPGJ1dHRvbiBpZD1cIm1vZGFsLWNsb3NlLXhcIiBjbGFzcz1cImFjcnlsaWMtYnRuIGJ0bi1pY29uXCI+XHUyNzE1PC9idXR0b24+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1ib2R5LWNlbnRlclwiPlxuICAgICAgICA8cCBzdHlsZT1cIm1hcmdpbjowOyBmb250LXdlaWdodDo3MDA7XCI+XHU1REYyXHU4RkRFXHU3RUVEXHU3QjdFXHU1MjMwICR7dGhpcy5sYXRlc3RTYXZlLmNoZWNrSW5EYXl9IFx1NTkyOTwvcD5cbiAgICAgICAgPGRpdiBjbGFzcz1cInJld2FyZC1yb3dcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwicmV3YXJkLWNoaXBcIj5cdUQ4M0VcdURFOTkgXHU5MUQxXHU1RTAxICs2MDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJyZXdhcmQtY2hpcFwiPlx1RDgzRFx1RENBMSBcdTYzMDdcdThERUZcdTY2MEVcdTcwNkYgKzE8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1hY3Rpb25zXCI+XG4gICAgICAgIDxidXR0b24gaWQ9XCJidG4tY2xhaW0tY2hlY2tpblwiIGNsYXNzPVwiYWNyeWxpYy1idG4gYnRuLXBpbmtcIiAke2FscmVhZHlDbGFpbWVkID8gJ2Rpc2FibGVkJyA6ICcnfT5cbiAgICAgICAgICAke2FscmVhZHlDbGFpbWVkID8gJ1x1MjcwNSBcdTRFQ0FcdTY1RTVcdTVERjJcdTdCN0VcdTUyMzAnIDogYFx1OTg4Nlx1NTNENlx1N0IyQyAke25leHREYXl9IFx1NTkyOVx1NTk1Nlx1NTJCMWB9XG4gICAgICAgIDwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtY2xvc2UteCcpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2xvc2VNb2RhbCgpKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNsYWltLWNoZWNraW4nKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblBsYXlDbGljaygpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25DbGFpbUNoZWNrSW4oKTtcbiAgICAgIHRoaXMub3BlbkNoZWNrSW5Nb2RhbCgpO1xuICAgIH0pO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QixNQUFBQSxpQkFBbUI7OztBQ0duQixNQUFNLGlCQUFpQixDQUFDLFFBQVEsUUFBUSxRQUFRLFFBQVEsUUFBUSxLQUFPLFFBQVEsUUFBUSxTQUFTLE9BQU87QUFJaEcsTUFBTSxlQUFOLE1BQW1CO0FBQUEsSUFDaEIsTUFBMkI7QUFBQSxJQUMzQixXQUFvQztBQUFBLElBQ3BDLFVBQW9DLG9CQUFJLElBQUk7QUFBQSxJQUM1QyxpQkFBaUI7QUFBQSxJQUNqQixhQUFhO0FBQUEsSUFDYixhQUFhO0FBQUEsSUFDYixXQUFXO0FBQUEsSUFFWixZQUFZLFlBQXFCLFlBQTJCO0FBQ2pFLFdBQUssYUFBYTtBQUNsQixXQUFLLGFBQWE7QUFDbEIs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R0FBRyxRQUFRLE1BQU07QUFBQSxRQUM3RSxVQUFVLEdBQUcsQ0FBQyxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUUsR0FBRyxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUUsR0FBRyxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUUsR0FBRyxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUUsQ0FBQyxHQUFHLE1BQU0sUUFBUTtBQUFBLFFBQzdGLFVBQVUsR0FBRyxDQUFDLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRSxHQUFHLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRSxHQUFHLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRSxDQUFDLEdBQUcsTUFBTSxPQUFPO0FBQUEsUUFDNUUsVUFBVSxHQUFHLENBQUMsRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFLEdBQUcsRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFLEdBQUcsRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFLEdBQUcsRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFLENBQUMsR0FBRyxTQUFTLFFBQVE7QUFBQSxRQUNoRyxVQUFVLEdBQUcsQ0FBQyxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUUsR0FBRyxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUUsR0FBRyxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUUsR0FBRyxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUUsQ0FBQyxHQUFHLFFBQVEsUUFBUTtBQUFBLFFBQy9GLFVBQVUsR0FBRyxDQUFDLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRSxHQUFHLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRSxHQUFHLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRSxDQUFDLEdBQUcsTUFBTSxNQUFNO0FBQUEsTUFDN0U7QUFDQSxhQUFPO0FBQUEsUUFDTCxhQUFhO0FBQUEsUUFDYixPQUFPO0FBQUEsUUFDUCxRQUFRO0FBQUEsUUFDUixRQUFRO0FBQUEsUUFDUjtBQUFBLFFBQ0EsUUFBUTtBQUFBLFFBQ1IsZUFBZSxDQUFDLEdBQUcsR0FBRyxHQUFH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QUUsR0FBRyxHQUFHLEdBQUcsRUFBRSxHQUFHLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRSxHQUFHLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRSxDQUFDLEdBQUcsUUFBUSxRQUFRO0FBQUEsUUFDL0UsVUFBVSxHQUFHLENBQUMsRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFLEdBQUcsRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFLEdBQUcsRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFLEdBQUcsRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFLENBQUMsR0FBRyxRQUFRLE1BQU07QUFBQSxRQUM3RixVQUFVLEdBQUcsQ0FBQyxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUUsR0FBRyxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUUsR0FBRyxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUUsR0FBRyxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUUsR0FBRyxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUUsQ0FBQyxHQUFHLE1BQU0sUUFBUTtBQUFBLFFBQzdHLFVBQVUsR0FBRyxDQUFDLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRSxHQUFHLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRSxHQUFHLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRSxHQUFHLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRSxDQUFDLEdBQUcsUUFBUSxPQUFPO0FBQUEsUUFDOUYsVUFBVSxHQUFHLENBQUMsRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFLEdBQUcsRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFLEdBQUcsRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFLEdBQUcsRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFLEdBQUcsRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFLENBQUMsR0FBRyxRQUFRLFFBQVE7QUFBQSxRQUMvRyxVQUFVLEdBQUcsQ0FBQyxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUUsR0FBRyxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUUsR0FBRyxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUUsR0FBRyxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUUsQ0FBQyxHQUFHLFNBQVMsTUFBTTtBQUFBLFFBQzlGO0FBQUEsVUFDRTtBQUFBLFVBQ0E7QUFBQSxZQUNFLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRTtBQUFBLFlBQ2IsRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFO0FBQUEsWUFDYixFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUU7QUFBQSxZQUNiLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRTtBQUFBLFlBQ2IsRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFO0FBQUEsWUFDYixFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUU7QUFBQSxZQUNiLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRTtBQUFBLFVBQ2Y7QUFBQSxVQUNBO0FBQUEsVUFDQTtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQ0EsYUFBTztBQUFBLFFBQ0wsYUFBYTtBQUFBLFFBQ2IsT0FBTztBQUFBLFFBQ1AsUUFBUTtBQUFBLFFBQ1IsUUFBUTtBQUFBLFFBQ1I7QUFBQSxRQUNBLFFBQVE7QUFBQSxRQUNSLGVBQWUsQ0FBQyxHQUFHLEdBQUcsR0FBRyxHQUFHLEdBQUcsR0FBRyxHQUFHLEdBQUcsQ0FBQztBQUFBLFFBQ3pDLGVBQWUsQ0FBQyxrS0FBbUM7QUFBQSxNQUNyRDtBQUFBLElBQ0Y7QUFHQSxRQUFJLGdCQUFnQixHQUFHO0FBQ3JCLFlBQU0sV0FBMEI7QUFBQSxRQUM5QixVQUFVLEdBQUcsQ0FBQyxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUUsR0FBRyxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUUsR0FBRyxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUUsR0FBRyxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUUsQ0FBQyxHQUFHLFFBQVEsTUFBTTtBQUFBLFFBQzdGLFVBQVUsR0FBRyxDQUFDLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRSxHQUFHLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRSxHQUFHLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRSxHQUFHLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRSxDQUFDLEdBQUcsTUFBTSxRQUFRO0FBQUEsUUFDN0Y7QUFBQSxVQUNFO0FBQUEsVUFDQSxDQUFDLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRSxHQUFHLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRSxHQUFHLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRSxHQUFHLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRSxDQUFDO0FBQUEsVUFDL0Q7QUFBQSxVQUNBO0FBQUEsVUFDQSxFQUFFLFVBQVUsRUFBRTtBQUFBLFFBQ2hCO0FBQUEsUUFDQSxVQUFVLEdBQUcsQ0FBQyxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUUsR0FBRyxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUUsR0FBRyxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUUsR0FBRyxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUUsQ0FBQyxHQUFHLE1BQU0sT0FBTztBQUFBLFFBQzVGLFVBQVUsR0FBRyxDQUFDLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRSxHQUFHLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRSxHQUFHLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRSxHQUFHLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRSxDQUFDLEdBQUcsTUFBTSxRQUFRO0FBQUEsUUFDN0YsVUFBVSxHQUFHLENBQUMsRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFLEdBQUcsRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFLEdBQUcsRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFLEdBQUcsRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFLENBQUMsR0FBRyxNQUFNLE1BQU07QUFBQSxRQUMzRixVQUFVLEdBQUcsQ0FBQyxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUUsR0FBRyxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUUsR0FBRyxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUUsR0FBRyxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUUsQ0FBQyxHQUFHLE1BQU0sUUFBUTtBQUFBLFFBQzdGLFVBQVUsR0FBRyxDQUFDLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRSxHQUFHLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRSxHQUFHLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRSxHQUFHLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRSxDQUFDLEdBQUcsTUFBTSxRQUFRO0FBQUEsUUFDN0YsVUFBVSxJQUFJLENBQUMsRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFLEdBQUcsRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFLEdBQUcsRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFLEdBQUcsRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFLENBQUMsR0FBRyxTQUFTLE9BQU87QUFBQSxRQUNoRyxVQUFVLEdBQUcsQ0FBQyxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUUsR0FBRyxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUUsR0FBRyxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUUsR0FBRyxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUUsQ0FBQyxHQUFHLE1BQU0sUUFBUTtBQUFBLFFBQzdGLFVBQVUsSUFBSSxDQUFDLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRSxHQUFHLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRSxHQUFHLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRSxHQUFHLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRSxDQUFDLEdBQUcsUUFBUSxNQUFNO0FBQUEsUUFDOUYsVUFBVSxJQUFJLENBQUMsRUFBRSxHQUFHLEdBQUcsR0FBRyxHQUFHLEdBQUcsRUFBRSxHQUFHLEdBQUcsR0FBRyxHQUFHLEdBQUcsRUFBRSxHQUFHLEdBQUcsR0FBRyxHQUFHLEdBQUcsRUFBRSxHQUFHLEdBQUcsR0FBRyxHQUFHLENBQUMsR0FBRyxNQUFNLFFBQVE7QUFBQSxRQUNsRyxVQUFVLElBQUksQ0FBQyxFQUFFLEdBQUcsR0FBRyxHQUFHLEdBQUcsR0FBRyxFQUFFLEdBQUcsR0FBRyxHQUFHLEdBQUcsR0FBRyxFQUFFLEdBQUcsR0FBRyxHQUFHLEdBQUcsR0FBRyxFQUFFLEdBQUcsR0FBRyxHQUFHLEdBQUcsQ0FBQyxHQUFHLFNBQVMsT0FBTztBQUFBLFFBQ3BHLFVBQVUsSUFBSSxDQUFDLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRSxHQUFHLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRSxHQUFHLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRSxHQUFHLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRSxDQUFDLEdBQUcsUUFBUSxRQUFRO0FBQUEsTUFDbEc7QUFDQSxhQUFPO0FBQUEsUUFDTCxhQUFhO0FBQUEsUUFDYixPQUFPO0FBQUEsUUFDUCxRQUFRO0FBQUEsUUFDUixRQUFRO0FBQUEsUUFDUjtBQUFBLFFBQ0EsUUFBUTtBQUFBLFFBQ1IsZUFBZSxDQUFDLEdBQUcsR0FBRyxHQUFHLEdBQUcsR0FBRyxHQUFHLEdBQUcsR0FBRyxJQUFJLEdBQUcsSUFBSSxJQUFJLElBQUksRUFBRTtBQUFBLFFBQzdELGVBQWUsQ0FBQyxvTEFBbUM7QUFBQSxNQUNyRDtBQUFBLElBQ0Y7QUFHQSxRQUFJLGdCQUFnQixJQUFJO0FBQ3RCLFlBQU0sWUFBMkI7QUFBQSxRQUMvQixVQUFVLEdBQUcsQ0FBQyxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUUsR0FBRyxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUUsR0FBRyxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUUsR0FBRyxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUUsQ0FBQyxHQUFHLFFBQVEsT0FBTztBQUFBLFFBQzlGLFVBQVUsR0FBRyxDQUFDLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRSxHQUFHLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRSxHQUFHLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRSxHQUFHLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRSxDQUFDLEdBQUcsUUFBUSxNQUFNO0FBQUEsUUFDN0Y7QUFBQSxVQUNFO0FBQUEsVUFDQSxDQUFDLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRSxHQUFHLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRSxHQUFHLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRSxHQUFHLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRSxDQUFDO0FBQUEsVUFDL0Q7QUFBQSxVQUNBO0FBQUEsVUFDQSxFQUFFLE9BQU8sS0FBSztBQUFBLFFBQ2hCO0FBQUEsUUFDQTtBQUFBLFVBQ0U7QUFBQSxVQUNBLENBQUMsRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFLEdBQUcsRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFLEdBQUcsRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFLEdBQUcsRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFLENBQUM7QUFBQSxVQUMvRDtBQUFBLFVBQ0E7QUFBQSxVQUNBLEVBQUUsVUFBVSxLQUFLO0FBQUEsUUFDbkI7QUFBQSxRQUNBLFVBQVUsR0FBRyxDQUFDLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRSxHQUFHLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRSxHQUFHLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRSxHQUFHLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRSxDQUFDLEdBQUcsTUFBTSxRQUFRO0FBQUEsUUFDN0YsVUFBVSxHQUFHLENBQUMsRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFLEdBQUcsRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFLEdBQUcsRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFLEdBQUcsRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFLENBQUMsR0FBRyxNQUFNLE1BQU07QUFBQSxRQUMzRixVQUFVLEdBQUcsQ0FBQyxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUUsR0FBRyxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUUsR0FBRyxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUUsR0FBRyxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUUsQ0FBQyxHQUFHLE1BQU0sT0FBTztBQUFBLFFBQzVGLFVBQVUsR0FBRyxDQUFDLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRSxHQUFHLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRSxHQUFHLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRSxHQUFHLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRSxDQUFDLEdBQUcsTUFBTSxRQUFRO0FBQUEsUUFDN0YsVUFBVSxHQUFHLENBQUMsRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFLEdBQUcsRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFLEdBQUcsRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFLEdBQUcsRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFLENBQUMsR0FBRyxNQUFNLFFBQVE7QUFBQSxRQUM3RixVQUFVLElBQUksQ0FBQyxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUUsR0FBRyxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUUsR0FBRyxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUUsR0FBRyxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUUsQ0FBQyxHQUFHLE1BQU0sUUFBUTtBQUFBLFFBQzlGLFVBQVUsSUFBSSxDQUFDLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRSxHQUFHLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRSxHQUFHLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRSxHQUFHLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRSxDQUFDLEdBQUcsTUFBTSxNQUFNO0FBQUEsUUFDNUYsVUFBVSxJQUFJLENBQUMsRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFLEdBQUcsRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFLEdBQUcsRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFLEdBQUcsRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFLENBQUMsR0FBRyxNQUFNLE9BQU87QUFBQSxRQUM3RixVQUFVLElBQUksQ0FBQyxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUUsR0FBRyxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUUsR0FBRyxFQUFFLEdBQUcsR0FBRyxHQUFHLEdBQUcsR0FBRyxFQUFFLEdBQUcsR0FBRyxHQUFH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
