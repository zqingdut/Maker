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

  // ../tmp/pf-build-phaser-shim-6dvCQW/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-6dvCQW/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // ../home/sandbox/node_modules/eventemitter3/index.js
  var require_eventemitter3 = __commonJS({
    "../home/sandbox/node_modules/eventemitter3/index.js"(exports, module) {
      "use strict";
      var has = Object.prototype.hasOwnProperty;
      var prefix = "~";
      function Events() {
      }
      if (Object.create) {
        Events.prototype = /* @__PURE__ */ Object.create(null);
        if (!new Events().__proto__) prefix = false;
      }
      function EE(fn, context, once) {
        this.fn = fn;
        this.context = context;
        this.once = once || false;
      }
      function addListener(emitter, event, fn, context, once) {
        if (typeof fn !== "function") {
          throw new TypeError("The listener must be a function");
        }
        var listener = new EE(fn, context || emitter, once), evt = prefix ? prefix + event : event;
        if (!emitter._events[evt]) emitter._events[evt] = listener, emitter._eventsCount++;
        else if (!emitter._events[evt].fn) emitter._events[evt].push(listener);
        else emitter._events[evt] = [emitter._events[evt], listener];
        return emitter;
      }
      function clearEvent(emitter, evt) {
        if (--emitter._eventsCount === 0) emitter._events = new Events();
        else delete emitter._events[evt];
      }
      function EventEmitter2() {
        this._events = new Events();
        this._eventsCount = 0;
      }
      EventEmitter2.prototype.eventNames = function eventNames() {
        var names = [], events, name;
        if (this._eventsCount === 0) return names;
        for (name in events = this._events) {
          if (has.call(events, name)) names.push(prefix ? name.slice(1) : name);
        }
        if (Object.getOwnPropertySymbols) {
          return names.concat(Object.getOwnPropertySymbols(events));
        }
        return names;
      };
      EventEmitter2.prototype.listeners = function listeners(event) {
        var evt = prefix ? prefix + event : event, handlers = this._events[evt];
        if (!handlers) return [];
        if (handlers.fn) return [handlers.fn];
        for (var i = 0, l = handlers.length, ee = new Array(l); i < l; i++) {
          ee[i] = handlers[i].fn;
        }
        return ee;
      };
      EventEmitter2.prototype.listenerCount = function listenerCount(event) {
        var evt = prefix ? prefix + event : event, listeners = this._events[evt];
        if (!listeners) return 0;
        if (listeners.fn) return 1;
        return listeners.length;
      };
      EventEmitter2.prototype.emit = function emit(event, a1, a2, a3, a4, a5) {
        var evt = prefix ? prefix + event : event;
        if (!this._events[evt]) return false;
        var listeners = this._events[evt], len = arguments.length, args, i;
        if (listeners.fn) {
          if (listeners.once) this.removeListener(event, listeners.fn, void 0, true);
          switch (len) {
            case 1:
              return listeners.fn.call(listeners.context), true;
            case 2:
              return listeners.fn.call(listeners.context, a1), true;
            case 3:
              return listeners.fn.call(listeners.context, a1, a2), true;
            case 4:
              return listeners.fn.call(listeners.context, a1, a2, a3), true;
            case 5:
              return listeners.fn.call(listeners.context, a1, a2, a3, a4), true;
            case 6:
              return listeners.fn.call(listeners.context, a1, a2, a3, a4, a5), true;
          }
          for (i = 1, args = new Array(len - 1); i < len; i++) {
            args[i - 1] = arguments[i];
          }
          listeners.fn.apply(listeners.context, args);
        } else {
          var length = listeners.length, j;
          for (i = 0; i < length; i++) {
            if (listeners[i].once) this.removeListener(event, listeners[i].fn, void 0, true);
            switch (len) {
              case 1:
                listeners[i].fn.call(listeners[i].context);
                break;
              case 2:
                listeners[i].fn.call(listeners[i].context, a1);
                break;
              case 3:
                listeners[i].fn.call(listeners[i].context, a1, a2);
                break;
              case 4:
                listeners[i].fn.call(listeners[i].context, a1, a2, a3);
                break;
              default:
                if (!args) for (j = 1, args = new Array(len - 1); j < len; j++) {
                  args[j - 1] = arguments[j];
                }
                listeners[i].fn.apply(listeners[i].context, args);
            }
          }
        }
        return true;
      };
      EventEmitter2.prototype.on = function on(event, fn, context) {
        return addListener(this, event, fn, context, false);
      };
      EventEmitter2.prototype.once = function once(event, fn, context) {
        return addListener(this, event, fn, context, true);
      };
      EventEmitter2.prototype.removeListener = function removeListener(event, fn, context, once) {
        var evt = prefix ? prefix + event : event;
        if (!this._events[evt]) return this;
        if (!fn) {
          clearEvent(this, evt);
          return this;
        }
        var listeners = this._events[evt];
        if (listeners.fn) {
          if (listeners.fn === fn && (!once || listeners.once) && (!context || listeners.context === context)) {
            clearEvent(this, evt);
          }
        } else {
          for (var i = 0, events = [], length = listeners.length; i < length; i++) {
            if (listeners[i].fn !== fn || once && !listeners[i].once || context && listeners[i].context !== context) {
              events.push(listeners[i]);
            }
          }
          if (events.length) this._events[evt] = events.length === 1 ? events[0] : events;
          else clearEvent(this, evt);
        }
        return this;
      };
      EventEmitter2.prototype.removeAllListeners = function removeAllListeners(event) {
        var evt;
        if (event) {
          evt = prefix ? prefix + event : event;
          if (this._events[evt]) clearEvent(this, evt);
        } else {
          this._events = new Events();
          this._eventsCount = 0;
        }
        return this;
      };
      EventEmitter2.prototype.off = EventEmitter2.prototype.removeListener;
      EventEmitter2.prototype.addListener = EventEmitter2.prototype.on;
      EventEmitter2.prefixed = prefix;
      EventEmitter2.EventEmitter = EventEmitter2;
      if ("undefined" !== typeof module) {
        module.exports = EventEmitter2;
      }
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/FarmScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/data.ts
  var TILE_SIZE = 48;
  var MAP_COLS = 22;
  var MAP_ROWS = 14;
  var WORLD_WIDTH = MAP_COLS * TILE_SIZE;
  var WORLD_HEIGHT = MAP_ROWS * TILE_SIZE;
  var FIELD1_COL_START = 3;
  var FIELD1_ROW_START = 5;
  var FIELD1_COLS = 7;
  var FIELD1_ROWS = 5;
  var FIELD2_COL_START = 12;
  var FIELD2_ROW_START = 5;
  var FIELD2_COLS = 6;
  var FIELD2_ROWS = 5;
  var FIELD2_UNLOCK_COST = 200;
  var DAYS_PER_SEASON = 10;
  var MAX_STAMINA = 100;
  var TILL_STAMINA_COST = 2;
  var WATER_STAMINA_COST = 1;
  var POND_STAMINA_RESTORE = 20;
  var SEASONS = [
    {
      id: "spring",
      name: "\u6625",
      badge: "\u6625",
      icon: "assets/sprites/icons/ui_spring.png",
      cssClass: "season-spring",
      grassTint: 16777215,
      ambientHex: 16772850,
      particleColor: 16234184,
      particleKind: "petal"
    },
    {
      id: "summer",
      name: "\u590F",
      badge: "\u590F",
      icon: "assets/sprites/icons/ui_summer.png",
      cssClass: "season-summer",
      grassTint: 15398863,
      ambientHex: 16775385,
      particleColor: 16377212,
      particleKind: "firefly"
    },
    {
      id: "autumn",
      name: "\u79CB",
      badge: "\u79CB",
      icon: "assets/sprites/icons/ui_autumn.png",
      cssClass: "season-autumn",
      grassTint: 15982517,
      ambientHex: 16770754,
      particleColor: 14714430,
      particleKind: "leaf"
    },
    {
      id: "winter",
      name: "\u51AC",
      badge: "\u51AC",
      icon: "assets/sprites/icons/ui_winter.png",
      cssClass: "season-winter",
      grassTint: 14479090,
      ambientHex: 15136255,
      particleColor: 16777215,
      particleKind: "snow"
    }
  ];
  var SEASON_MAP = {
    spring: SEASONS[0],
    summer: SEASONS[1],
    autumn: SEASONS[2],
    winter: SEASONS[3]
  };
  var CROPS = {
    // === 春季作物 ===
    radish: {
      id: "radish",
      name: "\u6C34\u7075\u841D\u535C",
      shortName: "\u841D\u535C",
      seasons: ["spring"],
      growthDays: 2,
      regrowDays: null,
      seedPrice: 15,
      sellPrice: 45,
      sheetKey: "crops_ss",
      rowIndex: 0,
      icon: "assets/sprites/icons/crop_radish.png",
      hint: "2\u5929",
      desc: "2\u5929"
    },
    potato: {
      id: "potato",
      name: "\u9EC4\u91D1\u571F\u8C46",
      shortName: "\u571F\u8C46",
      seasons: ["spring"],
      growthDays: 3,
      regrowDays: null,
      seedPrice: 25,
      sellPrice: 75,
      sheetKey: "crops_extra",
      rowIndex: 0,
      icon: "assets/sprites/icons/crop_potato.png",
      hint: "3\u5929",
      desc: "3\u5929"
    },
    strawberry: {
      id: "strawberry",
      name: "\u751C\u5FC3\u8349\u8393",
      shortName: "\u8349\u8393",
      seasons: ["spring"],
      growthDays: 4,
      regrowDays: 2,
      seedPrice: 45,
      sellPrice: 75,
      sheetKey: "crops_ss",
      rowIndex: 1,
      icon: "assets/sprites/icons/crop_strawberry.png",
      hint: "4\u5929",
      desc: "4\u5929"
    },
    // === 夏季作物 ===
    tomato: {
      id: "tomato",
      name: "\u9633\u5149\u756A\u8304",
      shortName: "\u756A\u8304",
      seasons: ["summer"],
      growthDays: 3,
      regrowDays: 2,
      seedPrice: 40,
      sellPrice: 70,
      sheetKey: "crops_ss",
      rowIndex: 2,
      icon: "assets/sprites/icons/crop_tomato.png",
      hint: "3\u5929",
      desc: "3\u5929"
    },
    corn: {
      id: "corn",
      name: "\u91D1\u9EC4\u7389\u7C73",
      shortName: "\u7389\u7C73",
      seasons: ["summer", "autumn"],
      growthDays: 4,
      regrowDays: 2,
      seedPrice: 60,
      sellPrice: 100,
      sheetKey: "crops_ss",
      rowIndex: 3,
      icon: "assets/sprites/icons/crop_corn.png",
      hint: "4\u5929",
      desc: "4\u5929"
    },
    watermelon: {
      id: "watermelon",
      name: "\u8106\u751C\u897F\u74DC",
      shortName: "\u897F\u74DC",
      seasons: ["summer"],
      growthDays: 5,
      regrowDays: null,
      seedPrice: 70,
      sellPrice: 210,
      sheetKey: "crops_extra",
      rowIndex: 1,
      icon: "assets/sprites/icons/crop_watermelon.png",
      hint: "5\u5929",
      desc: "5\u5929"
    },
    // === 秋季作物 ===
    sweet_potato: {
      id: "sweet_potato",
      name: "\u871C\u7CD6\u7EA2\u85AF",
      shortName: "\u7EA2\u85AF",
      seasons: ["autumn"],
      growthDays: 2,
      regrowDays: null,
      seedPrice: 25,
      sellPrice: 70,
      sheetKey: "crops_extra",
      rowIndex: 2,
      icon: "assets/sprites/icons/crop_sweet_potato.png",
      hint: "2\u5929",
      desc: "2\u5929"
    },
    eggplant: {
      id: "eggplant",
      name: "\u7D2B\u6676\u8304\u5B50",
      shortName: "\u8304\u5B50",
      seasons: ["autumn"],
      growthDays: 3,
      regrowDays: 2,
      seedPrice: 50,
      sellPrice: 90,
      sheetKey: "crops_aw",
      rowIndex: 0,
      icon: "assets/sprites/icons/crop_eggplant.png",
      hint: "3\u5929",
      desc: "3\u5929"
    },
    pumpkin: {
      id: "pumpkin",
      name: "\u4E30\u6536\u5357\u74DC",
      shortName: "\u5357\u74DC",
      seasons: ["autumn"],
      growthDays: 5,
      regrowDays: null,
      seedPrice: 80,
      sellPrice: 240,
      sheetKey: "crops_aw",
      rowIndex: 1,
      icon: "assets/sprites/icons/crop_pumpkin.png",
      hint: "5\u5929",
      desc: "5\u5929"
    },
    // === 冬季作物 ===
    winter_cabbage: {
      id: "winter_cabbage",
      name: "\u971C\u964D\u767D\u83DC",
      shortName: "\u767D\u83DC",
      seasons: ["winter"],
      growthDays: 3,
      regrowDays: null,
      seedPrice: 45,
      sellPrice: 135,
      sheetKey: "crops_aw",
      rowIndex: 2,
      icon: "assets/sprites/icons/crop_winter_cabbage.png",
      hint: "3\u5929",
      desc: "3\u5929"
    },
    frost_berry: {
      id: "frost_berry",
      name: "\u7EEF\u7EA2\u51AC\u8393",
      shortName: "\u51AC\u8393",
      seasons: ["winter"],
      growthDays: 4,
      regrowDays: 2,
      seedPrice: 65,
      sellPrice: 115,
      sheetKey: "crops_extra",
      rowIndex: 3,
      icon: "assets/sprites/icons/crop_frost_berry.png",
      hint: "4\u5929",
      desc: "4\u5929"
    },
    snow_lotus: {
      id: "snow_lotus",
      name: "\u51B0\u5FC3\u96EA\u83B2",
      shortName: "\u96EA\u83B2",
      seasons: ["winter"],
      growthDays: 5,
      regrowDays: null,
      seedPrice: 100,
      sellPrice: 310,
      sheetKey: "crops_aw",
      rowIndex: 3,
      icon: "assets/sprites/icons/crop_snow_lotus.png",
      hint: "5\u5929",
      desc: "5\u5929"
    }
  };
  var CROP_ORDER = [
    "radish",
    "potato",
    "strawberry",
    "tomato",
    "corn",
    "watermelon",
    "sweet_potato",
    "eggplant",
    "pumpkin",
    "winter_cabbage",
    "frost_berry",
    "snow_lotus"
  ];
  var QUESTS = [
    {
      id: "q_first_harvest",
      title: "\u6536\u83B7",
      desc: "\u6536\u83B7",
      kind: "harvest_total",
      target: 3,
      rewardGold: 80,
      rewardSeeds: { cropId: "radish", count: 4 },
      rewardLabel: "80G"
    },
    {
      id: "q_deliver_10",
      title: "\u4EA4\u4ED8",
      desc: "\u4EA4\u4ED8",
      kind: "deliver_crops",
      target: 10,
      rewardGold: 220,
      rewardSeeds: { cropId: "strawberry", count: 3 },
      rewardLabel: "220G"
    },
    {
      id: "q_unlock_field2",
      title: "\u4E1C\u7530",
      desc: "\u5F00\u57A6",
      kind: "unlock_field2",
      target: 1,
      rewardGold: 150,
      rewardSeeds: { cropId: "potato", count: 4 },
      rewardLabel: "150G"
    },
    {
      id: "q_earn_600",
      title: "\u521B\u6536",
      desc: "\u91D1\u5E01",
      kind: "earn_gold",
      target: 600,
      rewardGold: 200,
      rewardMaxStamina: 20,
      rewardLabel: "200G"
    },
    {
      id: "q_deliver_20",
      title: "\u4E30\u6536",
      desc: "\u4EA4\u4ED8",
      kind: "deliver_crops",
      target: 20,
      rewardGold: 500,
      rewardSeeds: { cropId: "snow_lotus", count: 2 },
      rewardLabel: "500G"
    }
  ];
  function getCheapestSeasonCrop(seasonId) {
    const inSeason = CROP_ORDER.filter((id) => CROPS[id].seasons.includes(seasonId));
    inSeason.sort((a, b) => CROPS[a].seedPrice - CROPS[b].seedPrice);
    return inSeason[0] ?? "radish";
  }
  function createFieldPlots(fieldId) {
    const plots = [];
    const colStart = fieldId === 1 ? FIELD1_COL_START : FIELD2_COL_START;
    const rowStart = fieldId === 1 ? FIELD1_ROW_START : FIELD2_ROW_START;
    const cols = fieldId === 1 ? FIELD1_COLS : FIELD2_COLS;
    const rows = fieldId === 1 ? FIELD1_ROWS : FIELD2_ROWS;
    for (let r = rowStart; r < rowStart + rows; r++) {
      for (let c = colStart; c < colStart + cols; c++) {
        const isStarter = fieldId === 1 && r === FIELD1_ROW_START && c >= FIELD1_COL_START && c <= FIELD1_COL_START + 3;
        plots.push({
          col: c,
          row: r,
          fieldId,
          tilled: isStarter,
          watered: false,
          cropId: null,
          growthDays: 0,
          ready: false
        });
      }
    }
    return plots;
  }
  function createInitialPlots(includeField2 = true) {
    const plots = createFieldPlots(1);
    if (includeField2) {
      plots.push(...createFieldPlots(2));
    }
    return plots;
  }
  function createDefaultSave() {
    return {
      schemaVersion: 2,
      seasonIndex: 0,
      day: 1,
      year: 1,
      gold: 150,
      totalEarned: 0,
      totalHarvested: 0,
      stamina: MAX_STAMINA,
      maxStamina: MAX_STAMINA,
      hoeLevel: 1,
      waterLevel: 1,
      field2Unlocked: false,
      preferredSeedId: "radish",
      seeds: {
        radish: 6,
        potato: 2
      },
      harvested: {},
      questDelivered: {},
      completedQuests: [],
      plots: createInitialPlots(true)
    };
  }

  // src/audio.ts
  var SFX_FILES = {
    till: "assets/audio/sfx_till.wav",
    water: "assets/audio/sfx_water.wav",
    plant: "assets/audio/sfx_plant.wav",
    harvest: "assets/audio/sfx_harvest.wav",
    coin: "assets/audio/sfx_coin.wav",
    sleep: "assets/audio/sfx_sleep.wav",
    click: "assets/audio/sfx_click.wav",
    warn: "assets/audio/sfx_warn.wav"
  };
  var SoundManager = class {
    ctx = null;
    buffers = /* @__PURE__ */ new Map();
    bgmEl = null;
    unlocked = false;
    muted = false;
    loadingStarted = false;
    unlock() {
      if (this.unlocked) return;
      this.unlocked = true;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx && !this.ctx) {
        try {
          this.ctx = new AudioCtx();
          if (this.ctx.state === "suspended") {
            this.ctx.resume().catch(() => {
            });
          }
        } catch {
          this.ctx = null;
        }
      }
      if (!this.loadingStarted) {
        this.loadingStarted = true;
        this.preloadSfx();
        this.startBgm();
      } else if (this.bgmEl && !this.muted && this.bgmEl.paused) {
        this.bgmEl.play().catch(() => {
        });
      }
    }
    preloadSfx() {
      if (!this.ctx) return;
      const ctx = this.ctx;
      Object.keys(SFX_FILES).forEach(async (name) => {
        try {
          const res = await fetch(SFX_FILES[name]);
          if (!res.ok) return;
          const arr = await res.arrayBuffer();
          const buf = await ctx.decodeAudioData(arr);
          this.buffers.set(name, buf);
        } catch {
        }
      });
    }
    startBgm() {
      if (this.bgmEl) return;
      try {
        const audio = new Audio("assets/audio/bgm_cozy.mp3");
        audio.loop = true;
        audio.volume = 0.28;
        this.bgmEl = audio;
        if (!this.muted) {
          audio.play().catch(() => {
          });
        }
      } catch {
      }
    }
    isMuted() {
      return this.muted;
    }
    toggleMute() {
      this.muted = !this.muted;
      if (this.bgmEl) {
        if (this.muted) {
          this.bgmEl.pause();
        } else if (this.unlocked) {
          this.bgmEl.play().catch(() => {
          });
        }
      }
      return this.muted;
    }
    playSfx(name, volume = 0.75) {
      if (this.muted || !this.unlocked || !this.ctx) return;
      const buf = this.buffers.get(name);
      if (!buf) return;
      try {
        if (this.ctx.state === "suspended") {
          this.ctx.resume().catch(() => {
          });
        }
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        const gain = this.ctx.createGain();
        gain.gain.value = volume;
        src.connect(gain);
        gain.connect(this.ctx.destination);
        src.start(0);
      } catch {
      }
    }
  };
  var sound = new SoundManager();

  // src/platform.ts
  var SAVE_KEY = "morning_dew_farm_save_v2";
  var LEGACY_SAVE_KEY = "morning_dew_farm_save_v1";
  var memFallback = /* @__PURE__ */ new Map();
  function safeLocalGet(key) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return memFallback.get(key) ?? null;
    }
  }
  function safeLocalSet(key, value) {
    memFallback.set(key, value);
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
    }
  }
  function safeLocalDelete(key) {
    memFallback.delete(key);
    try {
      window.localStorage.removeItem(key);
    } catch {
    }
  }
  function sanitizeCropRecord(obj) {
    const out = {};
    if (!obj || typeof obj !== "object") return out;
    for (const [k, v] of Object.entries(obj)) {
      if (k in CROPS && typeof v === "number" && Number.isFinite(v) && v > 0) {
        out[k] = Math.floor(v);
      }
    }
    return out;
  }
  function hydrateSave(raw) {
    const def = createDefaultSave();
    if (!raw || typeof raw !== "object") return def;
    const r = raw;
    const defaultPlots = createInitialPlots(true);
    const plotMap = /* @__PURE__ */ new Map();
    for (const p of defaultPlots) {
      plotMap.set(`${p.col},${p.row}`, p);
    }
    if (Array.isArray(r.plots)) {
      for (const p of r.plots) {
        if (p && Number.isFinite(p.col) && Number.isFinite(p.row)) {
          const key = `${p.col},${p.row}`;
          const existing = plotMap.get(key);
          if (existing) {
            const validCrop = p.cropId && p.cropId in CROPS ? p.cropId : null;
            plotMap.set(key, {
              col: p.col,
              row: p.row,
              fieldId: existing.fieldId,
              tilled: Boolean(p.tilled),
              watered: Boolean(p.watered),
              cropId: validCrop,
              growthDays: Number.isFinite(p.growthDays) ? Math.max(0, p.growthDays) : 0,
              ready: Boolean(p.ready)
            });
          }
        }
      }
    }
    const maxStamina = Number.isFinite(r.maxStamina) && r.maxStamina >= def.maxStamina ? Math.floor(r.maxStamina) : def.maxStamina;
    const stamina = Number.isFinite(r.stamina) ? Math.max(0, Math.min(maxStamina, Math.floor(r.stamina))) : maxStamina;
    const questDelivered = {};
    if (r.questDelivered && typeof r.questDelivered === "object") {
      for (const [k, v] of Object.entries(r.questDelivered)) {
        if (typeof v === "number" && Number.isFinite(v) && v > 0) {
          questDelivered[k] = Math.floor(v);
        }
      }
    }
    const completedQuests = Array.isArray(r.completedQuests) ? r.completedQuests.filter((id) => typeof id === "string") : [];
    const preferredSeedId = r.preferredSeedId && r.preferredSeedId in CROPS ? r.preferredSeedId : def.preferredSeedId;
    return {
      schemaVersion: 2,
      seasonIndex: Number.isFinite(r.seasonIndex) ? (r.seasonIndex % 4 + 4) % 4 : def.seasonIndex,
      day: Number.isFinite(r.day) && r.day >= 1 ? Math.floor(r.day) : def.day,
      year: Number.isFinite(r.year) && r.year >= 1 ? Math.floor(r.year) : def.year,
      gold: Number.isFinite(r.gold) ? Math.max(0, Math.floor(r.gold)) : def.gold,
      totalEarned: Number.isFinite(r.totalEarned) ? Math.max(0, Math.floor(r.totalEarned)) : def.totalEarned,
      totalHarvested: Number.isFinite(r.totalHarvested) ? Math.max(0, Math.floor(r.totalHarvested)) : def.totalHarvested,
      stamina,
      maxStamina,
      hoeLevel: r.hoeLevel === 2 ? 2 : 1,
      waterLevel: r.waterLevel === 2 ? 2 : 1,
      field2Unlocked: Boolean(r.field2Unlocked),
      preferredSeedId,
      seeds: r.seeds && typeof r.seeds === "object" ? sanitizeCropRecord(r.seeds) : { ...def.seeds },
      harvested: r.harvested && typeof r.harvested === "object" ? sanitizeCropRecord(r.harvested) : {},
      questDelivered,
      completedQuests,
      plots: Array.from(plotMap.values())
    };
  }
  async function loadFarmSave() {
    const storage = window.pillowfort?.storage;
    try {
      if (storage) {
        const raw = await Promise.race([
          storage.get(SAVE_KEY, null),
          new Promise((resolve) => setTimeout(() => resolve(null), 500))
        ]);
        if (raw && typeof raw === "object") {
          return { hasSave: true, data: hydrateSave(raw) };
        }
        const legacy = await Promise.race([
          storage.get(LEGACY_SAVE_KEY, null),
          new Promise((resolve) => setTimeout(() => resolve(null), 350))
        ]);
        if (legacy && typeof legacy === "object") {
          return { hasSave: true, data: hydrateSave(legacy) };
        }
        return { hasSave: false, data: createDefaultSave() };
      }
    } catch {
    }
    const localRaw = safeLocalGet(SAVE_KEY) ?? safeLocalGet(LEGACY_SAVE_KEY);
    if (localRaw && typeof localRaw === "object") {
      return { hasSave: true, data: hydrateSave(localRaw) };
    }
    return { hasSave: false, data: createDefaultSave() };
  }
  function saveFarmState(data) {
    const storage = window.pillowfort?.storage;
    if (storage) {
      storage.set(SAVE_KEY, data).catch(() => {
      });
    } else {
      safeLocalSet(SAVE_KEY, data);
    }
  }
  function clearFarmSave() {
    const storage = window.pillowfort?.storage;
    if (storage) {
      storage.delete(SAVE_KEY).catch(() => {
      });
      storage.delete(LEGACY_SAVE_KEY).catch(() => {
      });
    } else {
      safeLocalDelete(SAVE_KEY);
      safeLocalDelete(LEGACY_SAVE_KEY);
    }
  }
  function registerAutoSave(getData) {
    const storage = window.pillowfort?.storage;
    if (storage?.onAutoSave) {
      return storage.onAutoSave(
        () => ({
          [SAVE_KEY]: getData()
        }),
        { intervalMs: 12e3 }
      );
    }
    return () => {
    };
  }
  function setTouchGamepad(enabled) {
    if (!enabled) {
      window.pillowfort?.gamepad?.setControls(null);
      return;
    }
    window.pillowfort?.gamepad?.setControls({
      dpad: "wasd",
      a: { label: "\u4E00\u952E\u519C\u4F5C", key: "Space" },
      b: { label: "\u5546\u5E97", key: "B" }
    });
  }

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/ui.ts
  var ICONS = {
    coin: "assets/sprites/icons/coin.png",
    seed: "assets/sprites/icons/seed.png",
    basket: "assets/sprites/icons/basket.png",
    hoeWood: "assets/sprites/icons/hoe_wood.png",
    hoeCopper: "assets/sprites/icons/hoe_copper.png",
    waterWood: "assets/sprites/icons/water_wood.png",
    waterCopper: "assets/sprites/icons/water_copper.png",
    sickle: "assets/sprites/icons/sickle.png",
    stamina: "assets/sprites/icons/ui_stamina.png",
    clock: "assets/sprites/icons/ui_clock.png",
    regrow: "assets/sprites/icons/ui_regrow.png",
    quest: "assets/sprites/icons/ui_quest.png",
    shop: "assets/sprites/icons/ui_shop.png",
    moon: "assets/sprites/icons/ui_moon.png",
    book: "assets/sprites/icons/ui_book.png",
    soundOn: "assets/sprites/icons/ui_sound_on.png",
    soundOff: "assets/sprites/icons/ui_sound_off.png",
    lock: "assets/sprites/icons/ui_lock.png",
    field: "assets/sprites/icons/ui_field.png",
    trophy: "assets/sprites/icons/ui_trophy.png",
    gift: "assets/sprites/icons/ui_gift.png",
    waterDrop: "assets/sprites/icons/ui_water_drop.png",
    check: "assets/sprites/icons/ui_check.png",
    calendar: "assets/sprites/icons/ui_calendar.png"
  };
  function pxImg(src, size = 18, alt = "") {
    return `<img class="px-icon px-${size}" src="${src}" alt="${alt}">`;
  }
  function getTotalSeedCount(save) {
    let total = 0;
    for (const count of Object.values(save.seeds)) {
      if (count && count > 0) total += count;
    }
    return total;
  }
  function getTotalHarvestedInBag(save) {
    let total = 0;
    for (const count of Object.values(save.harvested)) {
      if (count && count > 0) total += count;
    }
    return total;
  }
  function getQuestProgress(save, quest) {
    switch (quest.kind) {
      case "harvest_total":
        return Math.min(quest.target, save.totalHarvested);
      case "deliver_crops":
        return Math.min(quest.target, save.questDelivered[quest.id] ?? 0);
      case "unlock_field2":
        return save.field2Unlocked ? 1 : 0;
      case "earn_gold":
        return Math.min(quest.target, save.totalEarned);
      default:
        return 0;
    }
  }
  function getActiveQuest(save) {
    for (const q of QUESTS) {
      if (!save.completedQuests.includes(q.id)) {
        return q;
      }
    }
    return null;
  }
  function getQuestKindIcon(kind) {
    switch (kind) {
      case "harvest_total":
        return ICONS.sickle;
      case "deliver_crops":
        return ICONS.basket;
      case "unlock_field2":
        return ICONS.field;
      case "earn_gold":
        return ICONS.coin;
    }
  }
  function buildQuestRewardChipsHtml(q, iconSize = 16) {
    const parts = [];
    if (q.rewardGold > 0) {
      parts.push(`<span class="mini-stat">${pxImg(ICONS.coin, iconSize)}${q.rewardGold}</span>`);
    }
    if (q.rewardSeeds) {
      const c = CROPS[q.rewardSeeds.cropId];
      parts.push(
        `<span class="mini-stat">${pxImg(c.icon, iconSize)}\xD7${q.rewardSeeds.count}</span>`
      );
    }
    if (q.rewardMaxStamina) {
      parts.push(
        `<span class="mini-stat regrow">${pxImg(ICONS.stamina, iconSize)}+${q.rewardMaxStamina}</span>`
      );
    }
    return parts.join("");
  }
  function buildHotbarItems(save) {
    const items = [
      {
        kind: "tool",
        toolId: "hoe",
        level: save.hoeLevel,
        label: save.hoeLevel === 2 ? "\u94DC\u9504" : "\u6728\u9504",
        icon: save.hoeLevel === 2 ? ICONS.hoeCopper : ICONS.hoeWood,
        desc: save.hoeLevel === 2 ? "\u94DC\u9504 \xD73" : "\u6728\u9504"
      },
      {
        kind: "tool",
        toolId: "water",
        level: save.waterLevel,
        label: save.waterLevel === 2 ? "\u94DC\u58F6" : "\u6728\u58F6",
        icon: save.waterLevel === 2 ? ICONS.waterCopper : ICONS.waterWood,
        desc: save.waterLevel === 2 ? "\u94DC\u58F6 \xD73" : "\u6728\u58F6"
      },
      {
        kind: "tool",
        toolId: "sickle",
        level: 1,
        label: "\u9570\u5200",
        icon: ICONS.sickle,
        desc: "\u9570\u5200"
      }
    ];
    for (const cropId of CROP_ORDER) {
      const count = save.seeds[cropId] ?? 0;
      if (count > 0) {
        const def = CROPS[cropId];
        items.push({
          kind: "seed",
          cropId,
          count,
          label: def.shortName,
          icon: def.icon,
          desc: def.name
        });
      }
    }
    for (const cropId of CROP_ORDER) {
      const count = save.harvested[cropId] ?? 0;
      if (count > 0) {
        const def = CROPS[cropId];
        items.push({
          kind: "crop",
          cropId,
          count,
          label: def.shortName,
          icon: def.icon,
          desc: def.name
        });
      }
    }
    return items;
  }
  var FarmUI = class extends eventemitter3_default {
    titleOverlay = document.getElementById("title-overlay");
    btnStart = document.getElementById("btn-start");
    btnStartLabel = document.getElementById("btn-start-label");
    btnContinue = document.getElementById("btn-continue");
    hudTop = document.getElementById("hud-top");
    hudBottom = document.getElementById("hud-bottom");
    hudSeason = document.getElementById("hud-season");
    hudSeasonIcon = document.getElementById("hud-season-icon");
    hudSeasonText = document.getElementById("hud-season-text");
    hudDay = document.getElementById("hud-day");
    hudGold = document.getElementById("hud-gold");
    hudSeedsTotal = document.getElementById("hud-seeds-total");
    hudStaminaLabel = document.getElementById("hud-stamina-label");
    hudStaminaFill = document.getElementById("hud-stamina-fill");
    hudHotbar = document.getElementById("hud-hotbar");
    infoStrip = document.getElementById("info-strip");
    hudQuestTracker = document.getElementById("hud-quest-tracker");
    trackerLeft = document.getElementById("tracker-left");
    trackerActionBtn = document.getElementById("tracker-action-btn");
    questBadgeDot = document.getElementById("quest-badge-dot");
    btnQuests = document.getElementById("btn-quests");
    btnShop = document.getElementById("btn-shop");
    btnSleep = document.getElementById("btn-sleep");
    btnHelp = document.getElementById("btn-help");
    btnMute = document.getElementById("btn-mute");
    btnMuteIcon = document.getElementById("btn-mute-icon");
    shopModal = document.getElementById("shop-modal");
    shopGold = document.getElementById("shop-gold");
    shopBody = document.getElementById("shop-body");
    tabBuy = document.getElementById("tab-buy");
    tabSell = document.getElementById("tab-sell");
    btnSellAll = document.getElementById("btn-sell-all");
    btnCloseShop = document.getElementById("btn-close-shop");
    questModal = document.getElementById("quest-modal");
    questBody = document.getElementById("quest-body");
    btnCloseQuest = document.getElementById("btn-close-quest");
    helpModal = document.getElementById("help-modal");
    helpBody = document.getElementById("help-body");
    helpTabGuide = document.getElementById("help-tab-guide");
    helpTabCrops = document.getElementById("help-tab-crops");
    btnCloseHelp = document.getElementById("btn-close-help");
    toastBanner = document.getElementById("toast-banner");
    sleepCurtain = document.getElementById("sleep-curtain");
    sleepTitle = document.getElementById("sleep-title");
    sleepStats = document.getElementById("sleep-stats");
    toastTimer = null;
    shopTab = "buy";
    helpTab = "guide";
    lastSave = null;
    lastSelectedSlot = 0;
    contextOverrideHtml = null;
    constructor() {
      super();
      this.preloadIcons();
      this.bindEvents();
      this.renderHelp();
    }
    preloadIcons() {
      const urls = /* @__PURE__ */ new Set([
        ...Object.values(ICONS),
        ...SEASONS.map((s) => s.icon),
        ...CROP_ORDER.map((id) => CROPS[id].icon)
      ]);
      for (const url of urls) {
        const img = new Image();
        img.src = url;
      }
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => {
        sound.unlock();
        sound.playSfx("click");
        this.emit("startNew");
      });
      this.btnContinue.addEventListener("click", () => {
        sound.unlock();
        sound.playSfx("click");
        this.emit("startContinue");
      });
      this.btnQuests.addEventListener("click", () => {
        sound.unlock();
        sound.playSfx("click");
        const isOpen = !this.questModal.classList.contains("hidden");
        this.emit("openQuests", !isOpen);
      });
      this.trackerActionBtn.addEventListener("click", () => {
        sound.unlock();
        sound.playSfx("click");
        const save = this.lastSave;
        if (!save) return;
        const active = getActiveQuest(save);
        if (!active) {
          this.emit("openQuests", true);
          return;
        }
        const prog = getQuestProgress(save, active);
        if (prog >= active.target) {
          this.emit("claimQuest", active.id);
        } else if (active.kind === "deliver_crops" && getTotalHarvestedInBag(save) > 0) {
          this.emit("deliverQuest", active.id);
        } else {
          this.emit("openQuests", true);
        }
      });
      this.btnCloseQuest.addEventListener("click", () => {
        sound.playSfx("click");
        this.emit("openQuests", false);
      });
      this.questModal.addEventListener("click", (e) => {
        if (e.target === this.questModal) {
          sound.playSfx("click");
          this.emit("openQuests", false);
        }
      });
      this.btnShop.addEventListener("click", () => {
        sound.unlock();
        sound.playSfx("click");
        const isOpen = !this.shopModal.classList.contains("hidden");
        this.emit("openShop", !isOpen);
      });
      this.btnCloseShop.addEventListener("click", () => {
        sound.playSfx("click");
        this.emit("openShop", false);
      });
      this.shopModal.addEventListener("click", (e) => {
        if (e.target === this.shopModal) {
          sound.playSfx("click");
          this.emit("openShop", false);
        }
      });
      this.tabBuy.addEventListener("click", () => {
        sound.playSfx("click");
        this.shopTab = "buy";
        this.renderShop();
      });
      this.tabSell.addEventListener("click", () => {
        sound.playSfx("click");
        this.shopTab = "sell";
        this.renderShop();
      });
      this.btnSellAll.addEventListener("click", () => {
        sound.unlock();
        this.emit("sellAll");
      });
      this.btnSleep.addEventListener("click", () => {
        sound.unlock();
        sound.playSfx("click");
        this.emit("sleep");
      });
      this.btnHelp.addEventListener("click", () => {
        sound.unlock();
        sound.playSfx("click");
        this.shopModal.classList.add("hidden");
        this.questModal.classList.add("hidden");
        this.helpModal.classList.remove("hidden");
        this.renderHelp();
      });
      this.helpTabGuide.addEventListener("click", () => {
        sound.playSfx("click");
        this.helpTab = "guide";
        this.renderHelp();
      });
      this.helpTabCrops.addEventListener("click", () => {
        sound.playSfx("click");
        this.helpTab = "crops";
        this.renderHelp();
      });
      this.btnCloseHelp.addEventListener("click", () => {
        sound.playSfx("click");
        this.helpModal.classList.add("hidden");
      });
      this.helpModal.addEventListener("click", (e) => {
        if (e.target === this.helpModal) {
          sound.playSfx("click");
          this.helpModal.classList.add("hidden");
        }
      });
      this.btnMute.addEventListener("click", () => {
        sound.unlock();
        this.emit("toggleMute");
      });
    }
    setHasSave(hasSave) {
      this.btnContinue.style.display = hasSave ? "inline-flex" : "none";
      this.btnStartLabel.textContent = hasSave ? "\u91CD\u65B0\u5F00\u59CB" : "\u5F00\u59CB\u8015\u79CD";
    }
    showTitle(visible) {
      if (visible) {
        this.titleOverlay.classList.remove("hidden");
        this.hudTop.style.display = "none";
        this.hudBottom.style.display = "none";
      } else {
        this.titleOverlay.classList.add("hidden");
        this.hudTop.style.display = "flex";
        this.hudBottom.style.display = "flex";
      }
    }
    setMuteButton(muted) {
      this.btnMuteIcon.src = muted ? ICONS.soundOff : ICONS.soundOn;
      this.btnMuteIcon.alt = muted ? "\u9759\u97F3" : "\u97F3\u6548";
    }
    isModalOpen() {
      return !this.shopModal.classList.contains("hidden") || !this.questModal.classList.contains("hidden") || !this.helpModal.classList.contains("hidden");
    }
    setShopOpen(open) {
      if (open) {
        this.helpModal.classList.add("hidden");
        this.questModal.classList.add("hidden");
        this.shopModal.classList.remove("hidden");
        this.renderShop();
      } else {
        this.shopModal.classList.add("hidden");
      }
    }
    setQuestsOpen(open) {
      if (open) {
        this.helpModal.classList.add("hidden");
        this.shopModal.classList.add("hidden");
        this.questModal.classList.remove("hidden");
        this.renderQuests();
      } else {
        this.questModal.classList.add("hidden");
      }
    }
    closeModals() {
      this.shopModal.classList.add("hidden");
      this.questModal.classList.add("hidden");
      this.helpModal.classList.add("hidden");
    }
    setContextInfo(html) {
      if (this.contextOverrideHtml === html) return;
      this.contextOverrideHtml = html;
      this.refreshInfoStrip();
    }
    buildSelectedItemStripHtml(item) {
      if (item.kind === "tool") {
        const staminaCost = item.toolId === "hoe" ? `-${TILL_STAMINA_COST}` : item.toolId === "water" ? `-${WATER_STAMINA_COST}` : "0";
        const rangeBadge = item.level === 2 ? `<span class="info-chip">\xD73</span>` : "";
        return `
        <span class="info-chip">${pxImg(item.icon, 18)}${item.label}</span>
        ${rangeBadge}
        <span class="info-chip">${pxImg(ICONS.stamina, 16)}${staminaCost}</span>
      `;
      }
      if (item.kind === "seed") {
        const def2 = CROPS[item.cropId];
        const seasonImgs = def2.seasons.map((s) => pxImg(SEASON_MAP[s].icon, 16, SEASON_MAP[s].name)).join("");
        const regrow = def2.regrowDays ? `<span class="info-chip">${pxImg(ICONS.regrow, 16)}${def2.regrowDays}\u5929</span>` : "";
        return `
        <span class="info-chip">${pxImg(def2.icon, 18)}${def2.name}</span>
        <span class="info-chip">${seasonImgs}</span>
        <span class="info-chip">${pxImg(ICONS.clock, 16)}${def2.growthDays}\u5929</span>
        ${regrow}
        <span class="info-chip">${pxImg(ICONS.coin, 16)}${def2.sellPrice}</span>
      `;
      }
      const def = CROPS[item.cropId];
      return `
      <span class="info-chip">${pxImg(def.icon, 18)}${def.name} \xD7${item.count}</span>
      <span class="info-chip">${pxImg(ICONS.coin, 16)}${def.sellPrice}</span>
    `;
    }
    refreshInfoStrip() {
      if (this.contextOverrideHtml) {
        this.infoStrip.innerHTML = this.contextOverrideHtml;
        return;
      }
      if (!this.lastSave) return;
      const items = buildHotbarItems(this.lastSave);
      const active = items[this.lastSelectedSlot] ?? items[0];
      if (active) {
        this.infoStrip.innerHTML = this.buildSelectedItemStripHtml(active);
      }
    }
    showToast(msg, duration = 2200, icon) {
      this.toastBanner.innerHTML = icon ? `${pxImg(icon, 18)}<span>${msg}</span>` : `<span>${msg}</span>`;
      this.toastBanner.classList.add("visible");
      if (this.toastTimer !== null) {
        window.clearTimeout(this.toastTimer);
      }
      this.toastTimer = window.setTimeout(() => {
        this.toastBanner.classList.remove("visible");
        this.toastTimer = null;
      }, duration);
    }
    showSleepCurtain(visible, titleIcon = ICONS.moon, titleText = "\u4F11\u606F", chips = []) {
      this.sleepTitle.innerHTML = `${pxImg(titleIcon, 28)}<span>${titleText}</span>`;
      this.sleepStats.innerHTML = chips.map((c) => `<span class="stat-chip">${pxImg(c.icon, 18)}<span>${c.text}</span></span>`).join("");
      if (visible) {
        this.sleepCurtain.classList.add("visible");
      } else {
        this.sleepCurtain.classList.remove("visible");
      }
    }
    syncState(save, selectedSlot) {
      this.lastSave = save;
      this.lastSelectedSlot = selectedSlot;
      const season = SEASONS[save.seasonIndex];
      this.hudSeason.className = `stat-chip ${season.cssClass}`;
      this.hudSeasonIcon.src = season.icon;
      this.hudSeasonIcon.alt = season.name;
      this.hudSeasonText.textContent = season.name;
      this.hudDay.textContent = `${save.year}\u5E74 ${save.day}/${DAYS_PER_SEASON}`;
      this.hudGold.textContent = `${save.gold}`;
      this.shopGold.textContent = `${save.gold}`;
      const totalSeeds = getTotalSeedCount(save);
      this.hudSeedsTotal.textContent = `${totalSeeds}`;
      this.hudStaminaLabel.textContent = `${save.stamina}/${save.maxStamina}`;
      const pct = Math.max(0, Math.min(100, save.stamina / save.maxStamina * 100));
      this.hudStaminaFill.style.width = `${pct}%`;
      this.hudStaminaFill.style.background = pct > 45 ? "#76b85c" : pct > 20 ? "#e5a93c" : "#d96b52";
      this.renderQuestTracker(save);
      this.renderHotbar(save, selectedSlot);
      this.refreshInfoStrip();
      if (!this.shopModal.classList.contains("hidden")) {
        this.renderShop();
      }
      if (!this.questModal.classList.contains("hidden")) {
        this.renderQuests();
      }
    }
    renderQuestTracker(save) {
      const active = getActiveQuest(save);
      if (!active) {
        this.hudQuestTracker.style.display = "flex";
        this.trackerLeft.innerHTML = `
        ${pxImg(ICONS.trophy, 20)}
        <span class="tracker-prog">${QUESTS.length}/${QUESTS.length}</span>
      `;
        this.trackerActionBtn.textContent = "\u8BB0\u5F55";
        this.trackerActionBtn.className = "pixel-btn small";
        this.questBadgeDot.classList.remove("visible");
        return;
      }
      const prog = getQuestProgress(save, active);
      const canClaim = prog >= active.target;
      const bagCount = getTotalHarvestedInBag(save);
      const canDeliver = !canClaim && active.kind === "deliver_crops" && bagCount > 0;
      this.hudQuestTracker.style.display = "flex";
      this.trackerLeft.innerHTML = `
      ${pxImg(getQuestKindIcon(active.kind), 20)}
      <span class="tracker-prog">${active.title} ${prog}/${active.target}</span>
      <span class="tracker-rewards">${buildQuestRewardChipsHtml(active, 16)}</span>
    `;
      if (canClaim) {
        this.trackerActionBtn.innerHTML = `${pxImg(ICONS.gift, 16)}<span>\u9886\u5956</span>`;
        this.trackerActionBtn.className = "pixel-btn primary small";
        this.questBadgeDot.classList.add("visible");
      } else if (canDeliver) {
        const deliverNum = Math.min(bagCount, active.target - prog);
        this.trackerActionBtn.innerHTML = `${pxImg(ICONS.basket, 16)}<span>+${deliverNum}</span>`;
        this.trackerActionBtn.className = "pixel-btn warm small";
        this.questBadgeDot.classList.add("visible");
      } else {
        this.trackerActionBtn.textContent = "\u67E5\u770B";
        this.trackerActionBtn.className = "pixel-btn small";
        this.questBadgeDot.classList.remove("visible");
      }
    }
    renderHotbar(save, selectedSlot) {
      const items = buildHotbarItems(save);
      this.hudHotbar.innerHTML = "";
      let prevKind = null;
      items.forEach((item, idx) => {
        if (prevKind && prevKind !== item.kind) {
          const div = document.createElement("div");
          div.className = "hotbar-divider";
          this.hudHotbar.appendChild(div);
        }
        prevKind = item.kind;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `hotbar-slot kind-${item.kind}${idx === selectedSlot ? " active" : ""}`;
        btn.title = item.desc;
        const keySpan = document.createElement("span");
        keySpan.className = "slot-key";
        keySpan.textContent = idx < 9 ? String(idx + 1) : idx === 9 ? "0" : "";
        btn.appendChild(keySpan);
        if (item.kind !== "tool") {
          const countSpan = document.createElement("span");
          countSpan.className = "slot-count";
          countSpan.textContent = `${item.count}`;
          btn.appendChild(countSpan);
        } else if (item.level === 2) {
          const lvlSpan = document.createElement("span");
          lvlSpan.className = "slot-count";
          lvlSpan.textContent = "\xD73";
          btn.appendChild(lvlSpan);
        }
        const img = document.createElement("img");
        img.className = "slot-main-icon";
        img.src = item.icon;
        img.alt = item.label;
        btn.appendChild(img);
        if (item.kind === "seed") {
          const seedBadge = document.createElement("img");
          seedBadge.className = "slot-seed-badge";
          seedBadge.src = ICONS.seed;
          seedBadge.alt = "";
          btn.appendChild(seedBadge);
        }
        const nameSpan = document.createElement("span");
        nameSpan.className = "slot-name";
        nameSpan.textContent = item.label;
        btn.appendChild(nameSpan);
        btn.addEventListener("click", () => {
          sound.unlock();
          sound.playSfx("click");
          this.emit("selectSlot", idx);
        });
        this.hudHotbar.appendChild(btn);
      });
    }
    renderShop() {
      const save = this.lastSave;
      if (!save) return;
      this.tabBuy.className = `pixel-btn ${this.shopTab === "buy" ? "primary" : ""}`;
      this.tabSell.className = `pixel-btn ${this.shopTab === "sell" ? "primary" : ""}`;
      const seasonId = SEASONS[save.seasonIndex].id;
      const harvestedEntries = CROP_ORDER.filter((id) => (save.harvested[id] ?? 0) > 0);
      this.btnSellAll.disabled = harvestedEntries.length === 0;
      this.shopBody.innerHTML = "";
      const grid = document.createElement("div");
      grid.className = "shop-grid";
      if (this.shopTab === "buy") {
        const sortedCrops = [...CROP_ORDER].sort((a, b) => {
          const aIn = CROPS[a].seasons.includes(seasonId) ? 0 : 1;
          const bIn = CROPS[b].seasons.includes(seasonId) ? 0 : 1;
          if (aIn !== bIn) return aIn - bIn;
          return CROPS[a].seedPrice - CROPS[b].seedPrice;
        });
        for (const cropId of sortedCrops) {
          const def = CROPS[cropId];
          const inSeason = def.seasons.includes(seasonId);
          const ownedSeeds = save.seeds[cropId] ?? 0;
          const seasonIcons = def.seasons.map((s) => pxImg(SEASON_MAP[s].icon, 16, SEASON_MAP[s].name)).join("");
          const card = document.createElement("div");
          card.className = `shop-item${inSeason ? "" : " off-season"}`;
          card.innerHTML = `
          <div class="shop-icon-box">
            ${pxImg(def.icon, 40, def.name)}
          </div>
          <div class="shop-item-info">
            <div class="shop-item-title">
              <span>${def.name}</span>
              ${seasonIcons}
              ${ownedSeeds > 0 ? `<span class="mini-stat owned">${pxImg(ICONS.seed, 16)}${ownedSeeds}</span>` : ""}
            </div>
            <div class="shop-item-stats">
              <span class="mini-stat">${pxImg(ICONS.clock, 16)}${def.growthDays}\u5929</span>
              ${def.regrowDays ? `<span class="mini-stat regrow">${pxImg(ICONS.regrow, 16)}${def.regrowDays}\u5929</span>` : ""}
              <span class="mini-stat">${pxImg(ICONS.coin, 16)}${def.sellPrice}</span>
            </div>
          </div>
        `;
          const actions = document.createElement("div");
          actions.className = "shop-item-actions";
          const buyBtn = document.createElement("button");
          buyBtn.type = "button";
          buyBtn.className = "pixel-btn warm";
          buyBtn.innerHTML = `${pxImg(ICONS.coin, 16)}<span>${def.seedPrice}</span>`;
          buyBtn.disabled = save.gold < def.seedPrice;
          buyBtn.addEventListener("click", () => {
            sound.unlock();
            this.emit("buySeed", cropId);
          });
          actions.appendChild(buyBtn);
          card.appendChild(actions);
          grid.appendChild(card);
        }
        const fieldCard = document.createElement("div");
        fieldCard.className = "shop-item";
        fieldCard.innerHTML = `
        <div class="shop-icon-box">
          ${pxImg(ICONS.field, 40, "\u4E1C\u7530")}
        </div>
        <div class="shop-item-info">
          <div class="shop-item-title">
            <span>\u4E1C\u4FA7\u65B0\u7530</span>
          </div>
          <div class="shop-item-stats">
            <span class="mini-stat regrow">+30 \u683C</span>
          </div>
        </div>
      `;
        const fieldBtn = document.createElement("button");
        fieldBtn.type = "button";
        fieldBtn.className = "pixel-btn primary";
        fieldBtn.innerHTML = save.field2Unlocked ? `${pxImg(ICONS.check, 16)}<span>\u5DF2\u5F00</span>` : `${pxImg(ICONS.coin, 16)}<span>${FIELD2_UNLOCK_COST}</span>`;
        fieldBtn.disabled = save.field2Unlocked || save.gold < FIELD2_UNLOCK_COST;
        fieldBtn.addEventListener("click", () => {
          sound.unlock();
          this.emit("unlockField2");
        });
        fieldCard.appendChild(fieldBtn);
        grid.appendChild(fieldCard);
        const upgrades = [
          {
            tool: "hoe",
            title: "\u94DC\u9504\u5934",
            price: 180,
            owned: save.hoeLevel === 2,
            icon: ICONS.hoeCopper
          },
          {
            tool: "water",
            title: "\u94DC\u6C34\u58F6",
            price: 180,
            owned: save.waterLevel === 2,
            icon: ICONS.waterCopper
          }
        ];
        for (const up of upgrades) {
          const card = document.createElement("div");
          card.className = "shop-item";
          card.innerHTML = `
          <div class="shop-icon-box">
            ${pxImg(up.icon, 40, up.title)}
          </div>
          <div class="shop-item-info">
            <div class="shop-item-title">
              <span>${up.title}</span>
            </div>
            <div class="shop-item-stats">
              <span class="mini-stat regrow">\xD73 \u683C</span>
            </div>
          </div>
        `;
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "pixel-btn primary";
          btn.innerHTML = up.owned ? `${pxImg(ICONS.check, 16)}<span>\u5DF2\u6709</span>` : `${pxImg(ICONS.coin, 16)}<span>${up.price}</span>`;
          btn.disabled = up.owned || save.gold < up.price;
          btn.addEventListener("click", () => {
            sound.unlock();
            this.emit("buyToolUpgrade", up.tool);
          });
          card.appendChild(btn);
          grid.appendChild(card);
        }
      } else {
        if (harvestedEntries.length === 0) {
          const empty = document.createElement("div");
          empty.style.padding = "28px";
          empty.style.textAlign = "center";
          empty.style.display = "flex";
          empty.style.flexDirection = "column";
          empty.style.alignItems = "center";
          empty.style.gap = "8px";
          empty.style.color = "#6c472c";
          empty.innerHTML = `${pxImg(ICONS.basket, 40)}<span>\u7A7A</span>`;
          this.shopBody.appendChild(empty);
          return;
        }
        for (const cropId of harvestedEntries) {
          const def = CROPS[cropId];
          const count = save.harvested[cropId] ?? 0;
          const card = document.createElement("div");
          card.className = "shop-item";
          card.innerHTML = `
          <div class="shop-icon-box">
            ${pxImg(def.icon, 40, def.name)}
          </div>
          <div class="shop-item-info">
            <div class="shop-item-title">
              <span>${def.name}</span>
              <span class="mini-stat owned">\xD7${count}</span>
            </div>
            <div class="shop-item-stats">
              <span class="mini-stat">${pxImg(ICONS.coin, 16)}${def.sellPrice}</span>
            </div>
          </div>
        `;
          const sellBtn = document.createElement("button");
          sellBtn.type = "button";
          sellBtn.className = "pixel-btn warm";
          sellBtn.innerHTML = `${pxImg(ICONS.coin, 16)}<span>+${def.sellPrice * count}</span>`;
          sellBtn.addEventListener("click", () => {
            sound.unlock();
            this.emit("sellCrop", cropId);
          });
          card.appendChild(sellBtn);
          grid.appendChild(card);
        }
      }
      this.shopBody.appendChild(grid);
    }
    renderQuests() {
      const save = this.lastSave;
      if (!save) return;
      this.questBody.innerHTML = "";
      const list = document.createElement("div");
      list.className = "quest-list";
      const bagCount = getTotalHarvestedInBag(save);
      for (const q of QUESTS) {
        const done = save.completedQuests.includes(q.id);
        const prog = done ? q.target : getQuestProgress(save, q);
        const pct = Math.min(100, Math.round(prog / Math.max(1, q.target) * 100));
        const canClaim = !done && prog >= q.target;
        const canDeliver = !done && !canClaim && q.kind === "deliver_crops" && bagCount > 0;
        const card = document.createElement("div");
        card.className = `quest-card${done ? " completed" : ""}`;
        card.innerHTML = `
        <div class="quest-card-left">
          <div class="shop-icon-box">
            ${pxImg(done ? ICONS.check : getQuestKindIcon(q.kind), 32)}
          </div>
          <div class="quest-card-info">
            <div class="quest-card-top">
              <span>${q.title}</span>
              <span class="mini-stat">${prog} / ${q.target}</span>
            </div>
            <div class="quest-progress-bar">
              <div class="quest-progress-fill" style="width: ${pct}%"></div>
            </div>
            <div class="quest-rewards-row">
              ${pxImg(ICONS.gift, 16)}
              ${buildQuestRewardChipsHtml(q, 18)}
            </div>
          </div>
        </div>
      `;
        const actionWrap = document.createElement("div");
        actionWrap.style.display = "flex";
        actionWrap.style.gap = "6px";
        if (done) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "pixel-btn small";
          btn.innerHTML = `${pxImg(ICONS.check, 16)}<span>\u5DF2\u9886</span>`;
          btn.disabled = true;
          actionWrap.appendChild(btn);
        } else if (canClaim) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "pixel-btn primary";
          btn.innerHTML = `${pxImg(ICONS.gift, 16)}<span>\u9886\u5956</span>`;
          btn.addEventListener("click", () => {
            sound.unlock();
            this.emit("claimQuest", q.id);
          });
          actionWrap.appendChild(btn);
        } else if (q.kind === "deliver_crops") {
          const deliverNum = Math.min(bagCount, q.target - prog);
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "pixel-btn warm";
          btn.innerHTML = canDeliver ? `${pxImg(ICONS.basket, 16)}<span>\u4EA4\u4ED8 +${deliverNum}</span>` : `${pxImg(ICONS.basket, 16)}<span>0</span>`;
          btn.disabled = !canDeliver;
          btn.addEventListener("click", () => {
            sound.unlock();
            this.emit("deliverQuest", q.id);
          });
          actionWrap.appendChild(btn);
        } else {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "pixel-btn small";
          btn.textContent = `${prog}/${q.target}`;
          btn.disabled = true;
          actionWrap.appendChild(btn);
        }
        card.appendChild(actionWrap);
        list.appendChild(card);
      }
      this.questBody.appendChild(list);
    }
    renderHelp() {
      this.helpTabGuide.className = `pixel-btn ${this.helpTab === "guide" ? "primary" : ""}`;
      this.helpTabCrops.className = `pixel-btn ${this.helpTab === "crops" ? "primary" : ""}`;
      this.helpBody.innerHTML = "";
      if (this.helpTab === "guide") {
        this.helpBody.innerHTML = `
        <div class="help-grid">
          <div class="help-box">
            <div class="help-box-title">${pxImg(ICONS.field, 20)}<span>\u519C\u4F5C</span></div>
            <div class="help-chips">
              <span class="mini-stat">${pxImg(ICONS.hoeWood, 18)}\u7FFB\u571F</span>
              <span>\u2192</span>
              <span class="mini-stat">${pxImg(ICONS.seed, 18)}\u64AD\u79CD</span>
              <span>\u2192</span>
              <span class="mini-stat">${pxImg(ICONS.waterWood, 18)}\u6D47\u6C34</span>
              <span>\u2192</span>
              <span class="mini-stat">${pxImg(ICONS.basket, 18)}\u6536\u83B7</span>
            </div>
          </div>
          <div class="help-box">
            <div class="help-box-title">${pxImg(ICONS.calendar, 20)}<span>\u56DB\u5B63 \xB7 ${DAYS_PER_SEASON}\u5929/\u5B63</span></div>
            <div class="help-chips">
              <span class="mini-stat">${pxImg(SEASON_MAP.spring.icon, 18)}\u6625</span>
              <span class="mini-stat">${pxImg(SEASON_MAP.summer.icon, 18)}\u590F</span>
              <span class="mini-stat">${pxImg(SEASON_MAP.autumn.icon, 18)}\u79CB</span>
              <span class="mini-stat">${pxImg(SEASON_MAP.winter.icon, 18)}\u51AC</span>
            </div>
          </div>
          <div class="help-box">
            <div class="help-box-title">${pxImg(ICONS.stamina, 20)}<span>\u4F53\u529B</span></div>
            <div class="help-chips">
              <span class="mini-stat">${pxImg(ICONS.hoeWood, 16)}-${TILL_STAMINA_COST}</span>
              <span class="mini-stat">${pxImg(ICONS.waterWood, 16)}-${WATER_STAMINA_COST}</span>
              <span class="mini-stat regrow">${pxImg(ICONS.waterDrop, 16)}+20</span>
              <span class="mini-stat regrow">${pxImg(ICONS.moon, 16)}\u56DE\u6EE1</span>
            </div>
          </div>
          <div class="help-box">
            <div class="help-box-title">${pxImg(ICONS.shop, 20)}<span>\u64CD\u4F5C</span></div>
            <div class="help-chips">
              <span class="key-chip"><span class="key-cap">WASD</span> \u79FB\u52A8</span>
              <span class="key-chip"><span class="key-cap">\u7A7A\u683C/\u70B9</span> \u519C\u4F5C</span>
              <span class="key-chip"><span class="key-cap">1-0</span> \u80CC\u5305</span>
              <span class="key-chip"><span class="key-cap">B</span> \u96C6\u5E02</span>
              <span class="key-chip"><span class="key-cap">T</span> \u4EFB\u52A1</span>
            </div>
          </div>
        </div>
      `;
      } else {
        const grid = document.createElement("div");
        grid.className = "shop-grid";
        for (const cropId of CROP_ORDER) {
          const def = CROPS[cropId];
          const seasonIcons = def.seasons.map((s) => pxImg(SEASON_MAP[s].icon, 16, SEASON_MAP[s].name)).join("");
          const card = document.createElement("div");
          card.className = "shop-item";
          card.innerHTML = `
          <div class="shop-icon-box">
            ${pxImg(def.icon, 40, def.name)}
          </div>
          <div class="shop-item-info">
            <div class="shop-item-title">
              <span>${def.name}</span>
              ${seasonIcons}
            </div>
            <div class="shop-item-stats">
              <span class="mini-stat">${pxImg(ICONS.clock, 16)}${def.growthDays}\u5929</span>
              ${def.regrowDays ? `<span class="mini-stat regrow">${pxImg(ICONS.regrow, 16)}${def.regrowDays}\u5929</span>` : ""}
              <span class="mini-stat">${pxImg(ICONS.seed, 16)}${def.seedPrice}</span>
              <span class="mini-stat">${pxImg(ICONS.coin, 16)}${def.sellPrice}</span>
            </div>
          </div>
        `;
          grid.appendChild(card);
        }
        this.helpBody.appendChild(grid);
      }
    }
  };

  // src/scenes/FarmScene.ts
  var BASE_FARMER_SCALE = 0.23;
  var SIDE_FARMER_SCALE = BASE_FARMER_SCALE * (248 / 276);
  var FarmScene = class extends import_phaser.default.Scene {
    ui;
    saveData = createDefaultSave();
    screenState = "title";
    selectedSlot = 0;
    shopOpen = false;
    questOpen = false;
    sleeping = false;
    paused = false;
    pondDrankToday = false;
    grassTile;
    player;
    playerShadow;
    targetCursor;
    field2LockOverlay;
    field2LockLabel;
    field2UnlockedLabel;
    playerDir = "down";
    actionLockTimer = 0;
    moveTarget = null;
    hoverTile = null;
    soilSprites = /* @__PURE__ */ new Map();
    cropSprites = /* @__PURE__ */ new Map();
    plotMap = /* @__PURE__ */ new Map();
    obstacles = [];
    ambientParticles = [];
    keys;
    autoSaveUnsub = null;
    prevGamepadAction = false;
    prevGamepadShop = false;
    simAccumulator = 0;
    constructor() {
      super("FarmScene");
    }
    init(data) {
      if (data?.ui) {
        this.ui = data.ui;
      }
      this.screenState = "title";
      this.selectedSlot = 0;
      this.shopOpen = false;
      this.questOpen = false;
      this.sleeping = false;
      this.paused = false;
      this.pondDrankToday = false;
      this.actionLockTimer = 0;
      this.moveTarget = null;
      this.hoverTile = null;
      this.soilSprites.clear();
      this.cropSprites.clear();
      this.plotMap.clear();
      this.obstacles = [];
      this.ambientParticles = [];
    }
    preload() {
      this.load.image("grass_tile", "assets/tiles/grass_tile.png");
      this.load.image("soil_dry", "assets/tiles/soil_dry.png");
      this.load.image("soil_wet", "assets/tiles/soil_wet.png");
      this.load.image("farmer_front", "assets/sprites/farmer_front.png");
      this.load.image("farmer_side", "assets/sprites/farmer_side.png");
      this.load.image("farmer_back", "assets/sprites/farmer_back.png");
      this.load.spritesheet("farmer_walk_front", "assets/sprites/farmer_walk_front_8x4.png", {
        frameWidth: 256,
        frameHeight: 256
      });
      this.load.spritesheet("farmer_walk_side", "assets/sprites/farmer_walk_side_8x4.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("farmer_walk_back", "assets/sprites/farmer_walk_back_8x4.png", {
        frameWidth: 256,
        frameHeight: 256
      });
      this.load.spritesheet("farmer_action_front", "assets/sprites/farmer_action_front_8x4.png", {
        frameWidth: 256,
        frameHeight: 256
      });
      this.load.spritesheet("farmer_action_side", "assets/sprites/farmer_action_side_8x4.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("crops_ss", "assets/sprites/crops_spring_summer_4x4.png", {
        frameWidth: 256,
        frameHeight: 256
      });
      this.load.spritesheet("crops_aw", "assets/sprites/crops_autumn_winter_4x4.png", {
        frameWidth: 256,
        frameHeight: 256
      });
      this.load.spritesheet("crops_extra", "assets/sprites/crops_extra_4x4.png", {
        frameWidth: 256,
        frameHeight: 256
      });
      this.load.image("farmhouse", "assets/sprites/farmhouse.png");
      this.load.image("shop_stand", "assets/sprites/shop_stand.png");
      this.load.image("quest_board", "assets/sprites/quest_board.png");
      this.load.image("shipping_bin", "assets/sprites/shipping_bin.png");
      this.load.image("pond", "assets/sprites/pond.png");
      this.load.image("tree_oak", "assets/sprites/tree_oak.png");
      this.load.image("fence_post", "assets/sprites/fence_post.png");
    }
    async create() {
      if (!this.ui) {
        this.ui = new FarmUI();
      }
      this.createAnimations();
      this.buildWorld();
      this.createPlayer();
      this.createAmbientParticles();
      this.bindInputs();
      this.bindUiEvents();
      const saved = await loadFarmSave();
      this.saveData = saved.data;
      this.ui.setHasSave(saved.hasSave);
      this.rebuildPlotsFromSave();
      this.syncField2LockVisual();
      this.applySeasonVisuals();
      this.ui.syncState(this.saveData, this.selectedSlot);
      if (this.autoSaveUnsub) this.autoSaveUnsub();
      this.autoSaveUnsub = registerAutoSave(() => this.saveData);
      this.events.once("shutdown", () => {
        if (this.autoSaveUnsub) {
          this.autoSaveUnsub();
          this.autoSaveUnsub = null;
        }
        this.scale.off("resize", this.updateCameraLayout, this);
        setTouchGamepad(false);
      });
      this.updateCameraLayout();
      this.scale.on("resize", this.updateCameraLayout, this);
      this.registerWindowHandle();
    }
    createAnimations() {
      const ensureAnim = (key, sheet, frames, frameRate, repeat) => {
        if (this.anims.exists(key)) return;
        this.anims.create({
          key,
          frames: this.anims.generateFrameNumbers(sheet, { frames }),
          frameRate,
          repeat
        });
      };
      ensureAnim("walk_front", "farmer_walk_front", [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13], 12, -1);
      ensureAnim("walk_side", "farmer_walk_side", [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], 12, -1);
      ensureAnim("walk_back", "farmer_walk_back", [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], 12, -1);
      ensureAnim("action_front", "farmer_action_front", [3, 4, 5, 6, 7, 8], 15, 0);
      ensureAnim("action_side", "farmer_action_side", [2, 3, 4, 5, 6, 7], 15, 0);
    }
    buildWorld() {
      this.grassTile = this.add.tileSprite(WORLD_WIDTH / 2, WORLD_HEIGHT / 2, 2800, 2e3, "grass_tile");
      this.grassTile.setTileScale(0.25, 0.25);
      this.grassTile.setDepth(0);
      const pathG = this.add.graphics();
      pathG.setDepth(1);
      pathG.fillStyle(14204044, 0.75);
      pathG.fillRoundedRect(2 * TILE_SIZE, 4 * TILE_SIZE + 8, 16 * TILE_SIZE, TILE_SIZE - 16, 10);
      pathG.fillRoundedRect(2 * TILE_SIZE + 6, 3 * TILE_SIZE, TILE_SIZE - 12, TILE_SIZE + 12, 8);
      pathG.fillRoundedRect(8.5 * TILE_SIZE - 16, 3 * TILE_SIZE, 36, TILE_SIZE + 12, 8);
      pathG.fillRoundedRect(15.5 * TILE_SIZE - 16, 3 * TILE_SIZE, 36, TILE_SIZE + 12, 8);
      pathG.fillRoundedRect(10 * TILE_SIZE + 8, 4 * TILE_SIZE + 8, 2 * TILE_SIZE - 16, 6 * TILE_SIZE, 8);
      this.drawFieldFrame(FIELD1_COL_START, FIELD1_ROW_START, FIELD1_COLS, FIELD1_ROWS, 12953714, 8280630);
      this.addWorldLabel(
        (FIELD1_COL_START + FIELD1_COLS / 2) * TILE_SIZE,
        (FIELD1_ROW_START + FIELD1_ROWS) * TILE_SIZE + 18,
        "\u897F\u7530"
      );
      this.drawFieldFrame(FIELD2_COL_START, FIELD2_ROW_START, FIELD2_COLS, FIELD2_ROWS, 12363117, 8018228);
      this.field2UnlockedLabel = this.addWorldLabel(
        (FIELD2_COL_START + FIELD2_COLS / 2) * TILE_SIZE,
        (FIELD2_ROW_START + FIELD2_ROWS) * TILE_SIZE + 18,
        "\u4E1C\u7530"
      );
      const f2X = FIELD2_COL_START * TILE_SIZE;
      const f2Y = FIELD2_ROW_START * TILE_SIZE;
      const f2W = FIELD2_COLS * TILE_SIZE;
      const f2H = FIELD2_ROWS * TILE_SIZE;
      this.field2LockOverlay = this.add.graphics();
      this.field2LockOverlay.setDepth(12);
      this.field2LockOverlay.fillStyle(5388573, 0.32);
      this.field2LockOverlay.fillRoundedRect(f2X - 4, f2Y - 4, f2W + 8, f2H + 8, 8);
      this.field2LockOverlay.lineStyle(3, 15911275, 0.9);
      this.field2LockOverlay.strokeRoundedRect(f2X - 4, f2Y - 4, f2W + 8, f2H + 8, 8);
      this.field2LockLabel = this.add.text(
        f2X + f2W / 2,
        f2Y + f2H / 2,
        `\u{1F512} \u4E1C\u7530 +30
\u{1FA99} ${FIELD2_UNLOCK_COST}`,
        {
          fontFamily: '"Silkscreen", "WenQuanYi Zen Hei", "Microsoft YaHei", sans-serif',
          fontSize: "15px",
          fontStyle: "bold",
          align: "center",
          color: "#fff6df",
          backgroundColor: "#543118e6",
          padding: { x: 12, y: 8 }
        }
      );
      this.field2LockLabel.setOrigin(0.5, 0.5);
      this.field2LockLabel.setDepth(2050);
      const fenceScale = 0.22;
      const addFence = (col, row) => {
        const fx = (col + 0.5) * TILE_SIZE;
        const fy = (row + 0.85) * TILE_SIZE;
        const f = this.add.image(fx, fy, "fence_post").setOrigin(0.5, 0.9).setScale(fenceScale);
        f.setDepth(fy);
        this.obstacles.push({ x: col * TILE_SIZE + 6, y: row * TILE_SIZE + 10, w: TILE_SIZE - 12, h: TILE_SIZE - 14 });
      };
      for (let c = 1; c < MAP_COLS - 1; c++) {
        if (c >= 4 && c <= 17) continue;
        addFence(c, MAP_ROWS - 1);
      }
      for (let r = 4; r < MAP_ROWS - 1; r++) {
        addFence(0, r);
        addFence(MAP_COLS - 1, r);
      }
      const treePositions = [
        [0.9, 1.8],
        [6.1, 1.6],
        [12.4, 1.6],
        [20.6, 2],
        [1.2, 11.8],
        [20.6, 12.1],
        [-1.5, 5.2],
        [-1.3, 9.8],
        [23.4, 5],
        [23.6, 10]
      ];
      for (const [tc, tr] of treePositions) {
        const tx = tc * TILE_SIZE;
        const ty = tr * TILE_SIZE;
        const tree = this.add.image(tx, ty, "tree_oak").setOrigin(0.5, 0.92).setScale(0.28);
        tree.setDepth(ty);
        if (tc >= 0 && tc < MAP_COLS) {
          this.obstacles.push({ x: tx - 22, y: ty - 28, w: 44, h: 28 });
        }
      }
      const houseX = 2.6 * TILE_SIZE;
      const houseY = 3.2 * TILE_SIZE;
      const house = this.add.image(houseX, houseY, "farmhouse").setOrigin(0.5, 0.88).setScale(0.36);
      house.setDepth(houseY);
      this.obstacles.push({ x: 1.2 * TILE_SIZE, y: 0.9 * TILE_SIZE, w: 2.8 * TILE_SIZE, h: 2.1 * TILE_SIZE });
      this.addWorldLabel(houseX + 44, houseY + 12, "\u519C\u820D");
      const boardX = 8.9 * TILE_SIZE;
      const boardY = 3.15 * TILE_SIZE;
      const board = this.add.image(boardX, boardY, "quest_board").setOrigin(0.5, 0.9).setScale(0.26);
      board.setDepth(boardY);
      this.obstacles.push({ x: 8.2 * TILE_SIZE, y: 2 * TILE_SIZE, w: 1.4 * TILE_SIZE, h: 1.15 * TILE_SIZE });
      this.addWorldLabel(boardX, boardY - 66, "\u4EFB\u52A1\u677F");
      const shopX = 15.8 * TILE_SIZE;
      const shopY = 3.15 * TILE_SIZE;
      const shop = this.add.image(shopX, shopY, "shop_stand").setOrigin(0.5, 0.88).setScale(0.29);
      shop.setDepth(shopY);
      this.obstacles.push({ x: 14.8 * TILE_SIZE, y: 1.3 * TILE_SIZE, w: 2 * TILE_SIZE, h: 1.75 * TILE_SIZE });
      this.addWorldLabel(shopX, shopY + 14, "\u96C6\u5E02");
      const binX = 11 * TILE_SIZE;
      const binY = 6.65 * TILE_SIZE;
      const bin = this.add.image(binX, binY, "shipping_bin").setOrigin(0.5, 0.9).setScale(0.23);
      bin.setDepth(binY);
      this.obstacles.push({ x: 10.5 * TILE_SIZE + 4, y: 6 * TILE_SIZE + 8, w: TILE_SIZE - 8, h: TILE_SIZE - 10 });
      this.addWorldLabel(binX, binY - 56, "\u51FA\u8D27\u7BB1");
      const pondX = 19.3 * TILE_SIZE;
      const pondY = 9.8 * TILE_SIZE;
      const pond = this.add.image(pondX, pondY, "pond").setOrigin(0.5, 0.5).setScale(0.38);
      pond.setDepth(pondY - 20);
      this.obstacles.push({ x: 18 * TILE_SIZE, y: 8.9 * TILE_SIZE, w: 2.6 * TILE_SIZE, h: 1.8 * TILE_SIZE });
      this.addWorldLabel(pondX, pondY + 52, "\u6C60\u5858 +20");
      this.targetCursor = this.add.graphics();
      this.targetCursor.setDepth(15);
    }
    drawFieldFrame(colStart, rowStart, cols, rows, fillHex, strokeHex) {
      const x = colStart * TILE_SIZE;
      const y = rowStart * TILE_SIZE;
      const w = cols * TILE_SIZE;
      const h = rows * TILE_SIZE;
      const g = this.add.graphics();
      g.setDepth(2);
      g.fillStyle(fillHex, 0.44);
      g.fillRoundedRect(x - 6, y - 6, w + 12, h + 12, 8);
      g.lineStyle(2, strokeHex, 0.6);
      g.strokeRoundedRect(x - 6, y - 6, w + 12, h + 12, 8);
      g.lineStyle(1, strokeHex, 0.24);
      for (let c = 1; c < cols; c++) {
        g.lineBetween(x + c * TILE_SIZE, y, x + c * TILE_SIZE, y + h);
      }
      for (let r = 1; r < rows; r++) {
        g.lineBetween(x, y + r * TILE_SIZE, x + w, y + r * TILE_SIZE);
      }
    }
    syncField2LockVisual() {
      const unlocked = this.saveData.field2Unlocked;
      this.field2LockOverlay.setVisible(!unlocked);
      this.field2LockLabel.setVisible(!unlocked);
      this.field2UnlockedLabel.setVisible(unlocked);
    }
    addWorldLabel(x, y, text) {
      const label = this.add.text(x, y, text, {
        fontFamily: '"Silkscreen", "WenQuanYi Zen Hei", "Microsoft YaHei", sans-serif',
        fontSize: "14px",
        fontStyle: "bold",
        color: "#fbf4e2",
        backgroundColor: "#4b2a14dd",
        padding: { x: 8, y: 4 }
      });
      label.setOrigin(0.5, 0.5);
      label.setDepth(2e3);
      return label;
    }
    createPlayer() {
      const startX = 3.5 * TILE_SIZE;
      const startY = 4.5 * TILE_SIZE;
      this.playerShadow = this.add.ellipse(startX, startY - 2, 26, 12, 3876370, 0.3);
      this.playerShadow.setDepth(startY - 1);
      this.player = this.add.sprite(startX, startY, "farmer_front");
      this.player.setOrigin(0.5, 0.96);
      this.player.setScale(BASE_FARMER_SCALE);
      this.player.setDepth(startY);
    }
    createAmbientParticles() {
      for (let i = 0; i < 24; i++) {
        const rect = this.add.rectangle(
          import_phaser.default.Math.Between(0, WORLD_WIDTH),
          import_phaser.default.Math.Between(0, WORLD_HEIGHT),
          4,
          4,
          16234184,
          0.75
        );
        rect.setDepth(2500);
        this.ambientParticles.push({
          sprite: rect,
          vx: import_phaser.default.Math.FloatBetween(-12, 16),
          vy: import_phaser.default.Math.FloatBetween(10, 24),
          wobble: import_phaser.default.Math.FloatBetween(0.6, 1.8),
          phase: import_phaser.default.Math.FloatBetween(0, Math.PI * 2)
        });
      }
    }
    applySeasonVisuals() {
      const season = SEASONS[this.saveData.seasonIndex];
      this.grassTile.setTint(season.grassTint);
      for (const p of this.ambientParticles) {
        p.sprite.setFillStyle(season.particleColor, season.particleKind === "firefly" ? 0.85 : 0.72);
        if (season.particleKind === "snow") {
          p.sprite.setSize(4, 4);
        } else if (season.particleKind === "firefly") {
          p.sprite.setSize(3, 3);
        } else {
          p.sprite.setSize(5, 3);
        }
      }
    }
    rebuildPlotsFromSave() {
      for (const s of this.soilSprites.values()) s.destroy();
      for (const c of this.cropSprites.values()) c.destroy();
      this.soilSprites.clear();
      this.cropSprites.clear();
      this.plotMap.clear();
      for (const plot of this.saveData.plots) {
        const key = `${plot.col},${plot.row}`;
        this.plotMap.set(key, plot);
        this.syncPlotVisual(plot);
      }
    }
    syncPlotVisual(plot) {
      const key = `${plot.col},${plot.row}`;
      const cx = (plot.col + 0.5) * TILE_SIZE;
      const cy = (plot.row + 0.5) * TILE_SIZE;
      const existingSoil = this.soilSprites.get(key);
      if (plot.tilled) {
        const tex = plot.watered ? "soil_wet" : "soil_dry";
        if (existingSoil) {
          existingSoil.setTexture(tex);
        } else {
          const img = this.add.image(cx, cy, tex).setDisplaySize(TILE_SIZE - 2, TILE_SIZE - 2).setDepth(3);
          this.soilSprites.set(key, img);
        }
      } else if (existingSoil) {
        existingSoil.destroy();
        this.soilSprites.delete(key);
      }
      const existingCrop = this.cropSprites.get(key);
      if (plot.cropId) {
        const def = CROPS[plot.cropId];
        const stage = this.getCropStage(plot);
        const frame = def.rowIndex * 4 + stage;
        const cropY = (plot.row + 0.88) * TILE_SIZE;
        const cropScale = 0.21;
        if (existingCrop) {
          existingCrop.setTexture(def.sheetKey, frame);
          existingCrop.setPosition(cx, cropY);
          existingCrop.setDepth(cropY);
        } else {
          const spr = this.add.sprite(cx, cropY, def.sheetKey, frame).setOrigin(0.5, 0.92).setScale(cropScale);
          spr.setDepth(cropY);
          this.cropSprites.set(key, spr);
        }
      } else if (existingCrop) {
        existingCrop.destroy();
        this.cropSprites.delete(key);
      }
    }
    getCropStage(plot) {
      if (!plot.cropId) return 0;
      if (plot.ready) return 3;
      const def = CROPS[plot.cropId];
      const ratio = plot.growthDays / Math.max(1, def.growthDays);
      if (ratio <= 0.01) return 0;
      if (ratio < 0.55) return 1;
      return 2;
    }
    bindInputs() {
      const kb = this.input.keyboard;
      this.keys = {
        w: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.W),
        a: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.A),
        s: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.S),
        d: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.D),
        up: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.UP),
        down: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.DOWN),
        left: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.LEFT),
        right: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.RIGHT),
        space: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.SPACE),
        j: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.J),
        enter: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.ENTER),
        q: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.Q),
        e: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.E),
        b: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.B),
        t: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.T),
        tab: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.TAB),
        esc: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.ESC)
      };
      kb.on("keydown", (ev) => {
        if (ev.key >= "1" && ev.key <= "9") {
          if (this.screenState !== "playing" || this.ui.isModalOpen()) return;
          this.selectSlot(Number(ev.key) - 1);
          return;
        }
        if (ev.key === "0") {
          if (this.screenState !== "playing" || this.ui.isModalOpen()) return;
          this.selectSlot(9);
          return;
        }
        const k = ev.key.toLowerCase();
        if (k === "q") {
          if (this.screenState === "playing" && !this.ui.isModalOpen()) this.cycleSlot(-1);
        } else if (k === "e") {
          if (this.screenState === "playing" && !this.ui.isModalOpen()) this.cycleSlot(1);
        } else if (k === "b" || ev.key === "Tab") {
          if (ev.key === "Tab") ev.preventDefault();
          if (this.screenState === "playing") this.setShopOpen(!this.shopOpen);
        } else if (k === "t") {
          if (this.screenState === "playing") this.setQuestsOpen(!this.questOpen);
        } else if (ev.key === "Escape") {
          if (this.ui.isModalOpen()) {
            this.setShopOpen(false);
            this.setQuestsOpen(false);
            this.ui.closeModals();
          }
        }
      });
      this.input.on("wheel", (_pointer, _gos, _dx, dy) => {
        if (this.screenState !== "playing" || this.ui.isModalOpen()) return;
        if (dy > 0) this.cycleSlot(1);
        else if (dy < 0) this.cycleSlot(-1);
      });
      const triggerAction = () => {
        if (this.screenState !== "playing" || this.ui.isModalOpen() || this.sleeping) return;
        sound.unlock();
        this.performActionAtFacing();
      };
      this.keys.space.on("down", triggerAction);
      this.keys.j.on("down", triggerAction);
      this.keys.enter.on("down", triggerAction);
      this.input.on("pointermove", (pointer) => {
        if (this.screenState !== "playing") return;
        const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
        const col = Math.floor(worldPt.x / TILE_SIZE);
        const row = Math.floor(worldPt.y / TILE_SIZE);
        if (col >= 0 && col < MAP_COLS && row >= 0 && row < MAP_ROWS) {
          this.hoverTile = { col, row };
        } else {
          this.hoverTile = null;
        }
      });
      this.input.on("pointerdown", (pointer) => {
        if (this.screenState !== "playing" || this.ui.isModalOpen() || this.sleeping) return;
        sound.unlock();
        const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
        const col = Math.floor(worldPt.x / TILE_SIZE);
        const row = Math.floor(worldPt.y / TILE_SIZE);
        if (col < 0 || col >= MAP_COLS || row < 0 || row >= MAP_ROWS) return;
        if (col >= 1 && col <= 3 && row >= 1 && row <= 3) {
          this.moveTarget = { x: 2.5 * TILE_SIZE, y: 3.6 * TILE_SIZE, actTile: { col: 2, row: 2 } };
          return;
        }
        if (col >= 8 && col <= 9 && row >= 1 && row <= 3) {
          this.setQuestsOpen(true);
          return;
        }
        if (col >= 14 && col <= 16 && row >= 1 && row <= 3) {
          this.setShopOpen(true);
          return;
        }
        const clickedPlot = this.plotMap.get(`${col},${row}`);
        if (clickedPlot && clickedPlot.fieldId === 2 && !this.saveData.field2Unlocked) {
          this.tryUnlockField2();
          return;
        }
        const pTileX = Math.floor(this.player.x / TILE_SIZE);
        const pTileY = Math.floor((this.player.y - 8) / TILE_SIZE);
        const dist = Math.hypot(col - pTileX, row - pTileY);
        if (dist <= 1.75) {
          this.faceTowardTile(col, row);
          this.performActionOnTile(col, row);
        } else {
          this.moveTarget = {
            x: import_phaser.default.Math.Clamp((col + 0.5) * TILE_SIZE, TILE_SIZE, WORLD_WIDTH - TILE_SIZE),
            y: import_phaser.default.Math.Clamp((row + 0.5) * TILE_SIZE, TILE_SIZE, WORLD_HEIGHT - TILE_SIZE),
            actTile: { col, row }
          };
        }
      });
    }
    bindUiEvents() {
      this.ui.removeAllListeners();
      this.ui.on("startNew", () => {
        this.saveData = createDefaultSave();
        clearFarmSave();
        this.rebuildPlotsFromSave();
        this.syncField2LockVisual();
        this.applySeasonVisuals();
        this.startPlaying();
        this.ui.showToast("\u6668\u9732\u5C0F\u519C\u5E84", 1800, "assets/sprites/icons/ui_spring.png");
      });
      this.ui.on("startContinue", () => {
        this.startPlaying();
        this.ui.showToast("\u6B22\u8FCE\u56DE\u6765", 1600, SEASONS[this.saveData.seasonIndex].icon);
      });
      this.ui.on("selectSlot", (idx) => {
        this.selectSlot(idx);
      });
      this.ui.on("openShop", (open) => {
        this.setShopOpen(open);
      });
      this.ui.on("openQuests", (open) => {
        this.setQuestsOpen(open);
      });
      this.ui.on("buySeed", (cropId) => {
        const def = CROPS[cropId];
        if (this.saveData.gold < def.seedPrice) {
          sound.playSfx("warn");
          this.ui.showToast("\u91D1\u5E01\u4E0D\u8DB3", 1800, "assets/sprites/icons/coin.png");
          return;
        }
        this.saveData.gold -= def.seedPrice;
        this.saveData.seeds[cropId] = (this.saveData.seeds[cropId] ?? 0) + 1;
        const currentSeason = SEASONS[this.saveData.seasonIndex].id;
        if (def.seasons.includes(currentSeason)) {
          this.saveData.preferredSeedId = cropId;
        }
        sound.playSfx("coin");
        saveFarmState(this.saveData);
        this.ui.syncState(this.saveData, this.selectedSlot);
        this.ui.showToast(`${def.shortName} +1`, 1600, def.icon);
      });
      this.ui.on("buyToolUpgrade", (tool) => {
        const price = 180;
        if (this.saveData.gold < price) {
          sound.playSfx("warn");
          this.ui.showToast("\u91D1\u5E01\u4E0D\u8DB3", 1800, "assets/sprites/icons/coin.png");
          return;
        }
        if (tool === "hoe" && this.saveData.hoeLevel === 1) {
          this.saveData.gold -= price;
          this.saveData.hoeLevel = 2;
          this.ui.showToast("\u94DC\u9504 \xD73", 2e3, "assets/sprites/icons/hoe_copper.png");
        } else if (tool === "water" && this.saveData.waterLevel === 1) {
          this.saveData.gold -= price;
          this.saveData.waterLevel = 2;
          this.ui.showToast("\u94DC\u58F6 \xD73", 2e3, "assets/sprites/icons/water_copper.png");
        }
        sound.playSfx("coin");
        saveFarmState(this.saveData);
        this.ui.syncState(this.saveData, this.selectedSlot);
      });
      this.ui.on("unlockField2", () => {
        this.tryUnlockField2();
      });
      this.ui.on("sellCrop", (cropId) => {
        const count = this.saveData.harvested[cropId] ?? 0;
        if (count <= 0) return;
        const earned = CROPS[cropId].sellPrice * count;
        this.saveData.gold += earned;
        this.saveData.totalEarned += earned;
        delete this.saveData.harvested[cropId];
        sound.playSfx("coin");
        saveFarmState(this.saveData);
        this.clampSelectedSlot();
        this.ui.syncState(this.saveData, this.selectedSlot);
        this.ui.showToast(`+${earned}`, 1800, "assets/sprites/icons/coin.png");
      });
      this.ui.on("sellAll", () => {
        this.sellAllHarvested();
      });
      this.ui.on("deliverQuest", (questId) => {
        this.deliverQuestCrops(questId);
      });
      this.ui.on("claimQuest", (questId) => {
        this.claimQuestReward(questId);
      });
      this.ui.on("sleep", () => {
        this.sleepNextDay();
      });
      this.ui.on("toggleMute", () => {
        const muted = sound.toggleMute();
        this.ui.setMuteButton(muted);
      });
    }
    startPlaying() {
      this.screenState = "playing";
      this.ui.showTitle(false);
      this.ui.syncState(this.saveData, this.selectedSlot);
      setTouchGamepad(true);
      sound.unlock();
    }
    setShopOpen(open) {
      this.shopOpen = open;
      if (open) this.questOpen = false;
      this.ui.setShopOpen(open);
      setTouchGamepad(!open && !this.questOpen && this.screenState === "playing");
    }
    setQuestsOpen(open) {
      this.questOpen = open;
      if (open) this.shopOpen = false;
      this.ui.setQuestsOpen(open);
      setTouchGamepad(!open && !this.shopOpen && this.screenState === "playing");
    }
    selectSlot(idx) {
      const items = buildHotbarItems(this.saveData);
      if (idx < 0 || idx >= items.length) return;
      this.selectedSlot = idx;
      const item = items[idx];
      if (item && item.kind === "seed") {
        this.saveData.preferredSeedId = item.cropId;
      }
      this.ui.syncState(this.saveData, this.selectedSlot);
    }
    cycleSlot(delta) {
      const items = buildHotbarItems(this.saveData);
      if (items.length === 0) return;
      this.selectedSlot = (this.selectedSlot + delta + items.length) % items.length;
      const item = items[this.selectedSlot];
      if (item && item.kind === "seed") {
        this.saveData.preferredSeedId = item.cropId;
      }
      sound.playSfx("click", 0.45);
      this.ui.syncState(this.saveData, this.selectedSlot);
    }
    clampSelectedSlot() {
      const items = buildHotbarItems(this.saveData);
      if (this.selectedSlot >= items.length) {
        this.selectedSlot = Math.max(0, items.length - 1);
      }
    }
    tryUnlockField2() {
      if (this.saveData.field2Unlocked) return true;
      if (this.saveData.gold < FIELD2_UNLOCK_COST) {
        sound.playSfx("warn");
        this.ui.showToast(`${this.saveData.gold}/${FIELD2_UNLOCK_COST}`, 1800, "assets/sprites/icons/coin.png");
        return false;
      }
      this.saveData.gold -= FIELD2_UNLOCK_COST;
      this.saveData.field2Unlocked = true;
      this.syncField2LockVisual();
      sound.playSfx("coin");
      const cx = (FIELD2_COL_START + FIELD2_COLS / 2) * TILE_SIZE;
      const cy = (FIELD2_ROW_START + FIELD2_ROWS / 2) * TILE_SIZE;
      this.spawnBurst(cx, cy, 16241241, 18);
      this.spawnFloatingText(cx, cy - 16, "\u4E1C\u7530 +30", "#fff6df");
      saveFarmState(this.saveData);
      this.ui.syncState(this.saveData, this.selectedSlot);
      this.ui.showToast("\u4E1C\u7530 +30", 2200, "assets/sprites/icons/ui_field.png");
      return true;
    }
    deliverQuestCrops(questId) {
      const quest = QUESTS.find((q) => q.id === questId);
      if (!quest || quest.kind !== "deliver_crops" || this.saveData.completedQuests.includes(questId)) return;
      const already = this.saveData.questDelivered[questId] ?? 0;
      const needed = Math.max(0, quest.target - already);
      if (needed <= 0) {
        this.claimQuestReward(questId);
        return;
      }
      const bagCount = getTotalHarvestedInBag(this.saveData);
      if (bagCount <= 0) {
        sound.playSfx("warn");
        this.ui.showToast("\u65E0\u4F5C\u7269", 1600, "assets/sprites/icons/basket.png");
        return;
      }
      const ownedCrops = CROP_ORDER.filter((id) => (this.saveData.harvested[id] ?? 0) > 0).sort(
        (a, b) => CROPS[a].sellPrice - CROPS[b].sellPrice
      );
      let deliveredNow = 0;
      for (const cropId of ownedCrops) {
        if (deliveredNow >= needed) break;
        const have = this.saveData.harvested[cropId] ?? 0;
        const take = Math.min(have, needed - deliveredNow);
        if (take > 0) {
          const left = have - take;
          if (left <= 0) delete this.saveData.harvested[cropId];
          else this.saveData.harvested[cropId] = left;
          deliveredNow += take;
        }
      }
      if (deliveredNow <= 0) return;
      this.saveData.questDelivered[questId] = already + deliveredNow;
      this.clampSelectedSlot();
      sound.playSfx("harvest");
      saveFarmState(this.saveData);
      this.ui.syncState(this.saveData, this.selectedSlot);
      if (this.saveData.questDelivered[questId] >= quest.target) {
        this.claimQuestReward(questId);
      } else {
        this.ui.showToast(
          `${this.saveData.questDelivered[questId]}/${quest.target}`,
          1800,
          "assets/sprites/icons/basket.png"
        );
      }
    }
    claimQuestReward(questId) {
      const quest = QUESTS.find((q) => q.id === questId);
      if (!quest || this.saveData.completedQuests.includes(questId)) return;
      const prog = getQuestProgress(this.saveData, quest);
      if (prog < quest.target) {
        sound.playSfx("warn");
        this.ui.showToast(`${prog}/${quest.target}`, 1600, "assets/sprites/icons/ui_quest.png");
        return;
      }
      this.saveData.completedQuests.push(questId);
      if (quest.rewardGold > 0) {
        this.saveData.gold += quest.rewardGold;
        this.saveData.totalEarned += quest.rewardGold;
      }
      if (quest.rewardSeeds) {
        const { cropId, count } = quest.rewardSeeds;
        this.saveData.seeds[cropId] = (this.saveData.seeds[cropId] ?? 0) + count;
      }
      if (quest.rewardMaxStamina) {
        this.saveData.maxStamina += quest.rewardMaxStamina;
        this.saveData.stamina = Math.min(
          this.saveData.maxStamina,
          this.saveData.stamina + quest.rewardMaxStamina
        );
      }
      sound.playSfx("coin");
      this.spawnBurst(this.player.x, this.player.y - 24, 16241241, 16);
      this.spawnFloatingText(this.player.x, this.player.y - 48, `+${quest.rewardGold}`, "#ffe47a");
      saveFarmState(this.saveData);
      this.ui.syncState(this.saveData, this.selectedSlot);
      this.ui.showToast(`+${quest.rewardGold}`, 2e3, "assets/sprites/icons/ui_gift.png");
    }
    faceTowardTile(col, row) {
      const dx = (col + 0.5) * TILE_SIZE - this.player.x;
      const dy = (row + 0.5) * TILE_SIZE - (this.player.y - 8);
      if (Math.abs(dx) > Math.abs(dy)) {
        this.playerDir = dx >= 0 ? "right" : "left";
      } else {
        this.playerDir = dy >= 0 ? "down" : "up";
      }
    }
    getFacingTile() {
      const baseCol = Math.floor(this.player.x / TILE_SIZE);
      const baseRow = Math.floor((this.player.y - 8) / TILE_SIZE);
      switch (this.playerDir) {
        case "left":
          return { col: baseCol - 1, row: baseRow };
        case "right":
          return { col: baseCol + 1, row: baseRow };
        case "up":
          return { col: baseCol, row: baseRow - 1 };
        case "down":
        default:
          return { col: baseCol, row: baseRow + 1 };
      }
    }
    resolveKeyboardTargetTile() {
      const facing = this.getFacingTile();
      const standCol = Math.floor(this.player.x / TILE_SIZE);
      const standRow = Math.floor((this.player.y - 8) / TILE_SIZE);
      const standPlot = this.plotMap.get(`${standCol},${standRow}`);
      const facingPlot = this.plotMap.get(`${facing.col},${facing.row}`);
      if (standPlot && (standPlot.fieldId === 1 || this.saveData.field2Unlocked)) {
        const standReady = Boolean(standPlot.cropId && standPlot.ready);
        const facingReady = Boolean(facingPlot?.cropId && facingPlot.ready);
        if (standReady && !facingReady) return { col: standCol, row: standRow };
        if (!facingPlot) return { col: standCol, row: standRow };
      }
      return facing;
    }
    getSmartSeedToPlant() {
      const items = buildHotbarItems(this.saveData);
      const active = items[this.selectedSlot];
      if (active && active.kind === "seed" && (this.saveData.seeds[active.cropId] ?? 0) > 0) {
        return active.cropId;
      }
      const seasonId = SEASONS[this.saveData.seasonIndex].id;
      const pref = this.saveData.preferredSeedId;
      if (pref && (this.saveData.seeds[pref] ?? 0) > 0 && CROPS[pref].seasons.includes(seasonId)) {
        return pref;
      }
      for (const cropId of CROP_ORDER) {
        if ((this.saveData.seeds[cropId] ?? 0) > 0 && CROPS[cropId].seasons.includes(seasonId)) {
          return cropId;
        }
      }
      return null;
    }
    performActionAtFacing() {
      const target = this.resolveKeyboardTargetTile();
      this.performActionOnTile(target.col, target.row);
    }
    performActionOnTile(col, row) {
      if (this.actionLockTimer > 0) return;
      if (col >= 1 && col <= 3 && row >= 1 && row <= 3) {
        this.sleepNextDay();
        return;
      }
      if (col >= 8 && col <= 9 && row >= 1 && row <= 3) {
        this.setQuestsOpen(true);
        return;
      }
      if (col >= 14 && col <= 16 && row >= 1 && row <= 3) {
        this.setShopOpen(true);
        return;
      }
      if (col >= 10 && col <= 11 && row >= 5 && row <= 6) {
        this.handleShippingBin();
        return;
      }
      if (col >= 18 && col <= 20 && row >= 8 && row <= 10) {
        if (!this.pondDrankToday && this.saveData.stamina < this.saveData.maxStamina) {
          this.pondDrankToday = true;
          this.saveData.stamina = Math.min(this.saveData.maxStamina, this.saveData.stamina + POND_STAMINA_RESTORE);
          sound.playSfx("water");
          this.spawnBurst((col + 0.5) * TILE_SIZE, (row + 0.5) * TILE_SIZE, 7188168, 10);
          this.spawnFloatingText(
            this.player.x,
            this.player.y - 46,
            `+${POND_STAMINA_RESTORE}`,
            "#4b9ec4"
          );
          this.ui.syncState(this.saveData, this.selectedSlot);
        } else {
          this.ui.showToast("\u5DF2\u559D\u8FC7", 1500, "assets/sprites/icons/ui_water_drop.png");
        }
        return;
      }
      const plot = this.plotMap.get(`${col},${row}`);
      if (!plot) return;
      if (plot.fieldId === 2 && !this.saveData.field2Unlocked) {
        this.tryUnlockField2();
        return;
      }
      if (plot.cropId && plot.ready) {
        this.playActionAnim();
        this.harvestPlot(plot);
        return;
      }
      const items = buildHotbarItems(this.saveData);
      const active = items[this.selectedSlot] ?? items[0];
      if (!plot.tilled) {
        this.useHoe(col, row, this.saveData.hoeLevel);
        return;
      }
      if (active && active.kind === "tool" && active.toolId === "water" && !plot.cropId && !plot.watered) {
        this.useWater(col, row, this.saveData.waterLevel);
        return;
      }
      if (!plot.cropId) {
        const seedId = this.getSmartSeedToPlant();
        if (seedId) {
          this.plantSeed(plot, seedId);
        } else {
          sound.playSfx("warn", 0.45);
          this.ui.showToast("\u7F3A\u79CD", 1800, "assets/sprites/icons/seed.png");
        }
        return;
      }
      if (!plot.watered) {
        this.useWater(col, row, this.saveData.waterLevel);
        return;
      }
      const def = CROPS[plot.cropId];
      this.ui.showToast(`${plot.growthDays}/${def.growthDays}\u5929`, 1500, def.icon);
    }
    getLineTiles(col, row, count) {
      const out = [];
      const dc = this.playerDir === "right" ? 1 : this.playerDir === "left" ? -1 : 0;
      const dr = this.playerDir === "down" ? 1 : this.playerDir === "up" ? -1 : 0;
      for (let i = 0; i < count; i++) {
        const p = this.plotMap.get(`${col + dc * i},${row + dr * i}`);
        if (p && (p.fieldId === 1 || this.saveData.field2Unlocked)) {
          out.push(p);
        }
      }
      return out;
    }
    consumeStamina(cost) {
      if (this.saveData.stamina < cost) {
        sound.playSfx("warn");
        this.spawnFloatingText(this.player.x, this.player.y - 46, "\u4F53\u529B 0", "#d9534f");
        this.ui.showToast("\u4F53\u529B\u4E0D\u8DB3", 1800, "assets/sprites/icons/ui_stamina.png");
        return false;
      }
      this.saveData.stamina -= cost;
      if (this.saveData.stamina <= 10 && this.saveData.stamina > 0) {
        this.ui.showToast(`${this.saveData.stamina}/${this.saveData.maxStamina}`, 1600, "assets/sprites/icons/ui_stamina.png");
      }
      return true;
    }
    useHoe(col, row, level) {
      const targets = this.getLineTiles(col, row, level === 2 ? 3 : 1).filter((p) => !p.tilled && !p.cropId);
      if (targets.length === 0) {
        sound.playSfx("warn", 0.4);
        return;
      }
      if (!this.consumeStamina(TILL_STAMINA_COST)) return;
      this.playActionAnim();
      sound.playSfx("till");
      for (const p of targets) {
        p.tilled = true;
        p.watered = false;
        this.syncPlotVisual(p);
        this.spawnBurst((p.col + 0.5) * TILE_SIZE, (p.row + 0.5) * TILE_SIZE, 10251844, 7);
      }
      saveFarmState(this.saveData);
      this.ui.syncState(this.saveData, this.selectedSlot);
    }
    useWater(col, row, level) {
      const targets = this.getLineTiles(col, row, level === 2 ? 3 : 1).filter((p) => p.tilled && !p.watered);
      if (targets.length === 0) {
        sound.playSfx("warn", 0.4);
        return;
      }
      if (!this.consumeStamina(WATER_STAMINA_COST)) return;
      this.playActionAnim();
      sound.playSfx("water");
      for (const p of targets) {
        p.watered = true;
        this.syncPlotVisual(p);
        this.spawnBurst((p.col + 0.5) * TILE_SIZE, (p.row + 0.5) * TILE_SIZE, 6468837, 8);
      }
      saveFarmState(this.saveData);
      this.ui.syncState(this.saveData, this.selectedSlot);
    }
    plantSeed(plot, cropId) {
      const def = CROPS[cropId];
      const currentSeason = SEASONS[this.saveData.seasonIndex];
      if (!def.seasons.includes(currentSeason.id)) {
        sound.playSfx("warn");
        const allowed = def.seasons.map((s) => SEASONS.find((x) => x.id === s).name).join("/");
        this.ui.showToast(`\u9650${allowed}\u5B63`, 1800, def.icon);
        return;
      }
      if (!plot.tilled || plot.cropId) return;
      const owned = this.saveData.seeds[cropId] ?? 0;
      if (owned <= 0) return;
      this.playActionAnim();
      this.saveData.seeds[cropId] = owned - 1;
      if ((this.saveData.seeds[cropId] ?? 0) <= 0) {
        delete this.saveData.seeds[cropId];
      }
      plot.cropId = cropId;
      plot.growthDays = 0;
      plot.ready = false;
      sound.playSfx("plant");
      this.syncPlotVisual(plot);
      this.spawnBurst((plot.col + 0.5) * TILE_SIZE, (plot.row + 0.5) * TILE_SIZE, 9028710, 6);
      this.clampSelectedSlot();
      saveFarmState(this.saveData);
      this.ui.syncState(this.saveData, this.selectedSlot);
    }
    harvestPlot(plot) {
      if (!plot.cropId || !plot.ready) return;
      const def = CROPS[plot.cropId];
      this.saveData.harvested[plot.cropId] = (this.saveData.harvested[plot.cropId] ?? 0) + 1;
      this.saveData.totalHarvested += 1;
      if (def.regrowDays) {
        plot.ready = false;
        plot.growthDays = Math.max(1, def.growthDays - def.regrowDays);
      } else {
        plot.cropId = null;
        plot.growthDays = 0;
        plot.ready = false;
      }
      sound.playSfx("harvest");
      const px = (plot.col + 0.5) * TILE_SIZE;
      const py = (plot.row + 0.5) * TILE_SIZE;
      this.spawnBurst(px, py, 16241241, 10);
      this.spawnFloatingText(px, py - 18, `+1 ${def.shortName}`, "#fff6df");
      this.syncPlotVisual(plot);
      saveFarmState(this.saveData);
      this.ui.syncState(this.saveData, this.selectedSlot);
    }
    handleShippingBin() {
      const items = buildHotbarItems(this.saveData);
      const active = items[this.selectedSlot];
      if (active && active.kind === "crop") {
        const cropId = active.cropId;
        const count = this.saveData.harvested[cropId] ?? 0;
        if (count > 0) {
          const earned = CROPS[cropId].sellPrice * count;
          this.saveData.gold += earned;
          this.saveData.totalEarned += earned;
          delete this.saveData.harvested[cropId];
          sound.playSfx("coin");
          this.spawnBurst(11 * TILE_SIZE, 6.4 * TILE_SIZE, 16241241, 12);
          this.spawnFloatingText(11 * TILE_SIZE, 6 * TILE_SIZE, `+${earned}`, "#ffd966");
          this.clampSelectedSlot();
          saveFarmState(this.saveData);
          this.ui.syncState(this.saveData, this.selectedSlot);
          return;
        }
      }
      this.sellAllHarvested();
    }
    sellAllHarvested() {
      let total = 0;
      let totalCount = 0;
      for (const [cropId, count] of Object.entries(this.saveData.harvested)) {
        if (count > 0) {
          total += CROPS[cropId].sellPrice * count;
          totalCount += count;
        }
      }
      if (total === 0) {
        sound.playSfx("warn", 0.4);
        this.ui.showToast("\u65E0\u4F5C\u7269", 1500, "assets/sprites/icons/basket.png");
        return;
      }
      this.saveData.harvested = {};
      this.saveData.gold += total;
      this.saveData.totalEarned += total;
      sound.playSfx("coin");
      this.spawnBurst(11 * TILE_SIZE, 6.4 * TILE_SIZE, 16241241, 14);
      this.spawnFloatingText(this.player.x, this.player.y - 42, `+${total}`, "#ffd966");
      this.clampSelectedSlot();
      saveFarmState(this.saveData);
      this.ui.syncState(this.saveData, this.selectedSlot);
      this.ui.showToast(`\xD7${totalCount}  +${total}`, 2e3, "assets/sprites/icons/coin.png");
    }
    sleepNextDay() {
      if (this.sleeping || this.screenState !== "playing") return;
      this.sleeping = true;
      this.setShopOpen(false);
      this.setQuestsOpen(false);
      this.ui.closeModals();
      sound.playSfx("sleep");
      this.ui.showSleepCurtain(true, "assets/sprites/icons/ui_moon.png", "\u4F11\u606F", [
        { icon: "assets/sprites/icons/ui_stamina.png", text: `${this.saveData.maxStamina}` }
      ]);
      window.setTimeout(() => {
        if (!this.scene?.isActive()) return;
        const summary = this.advanceDayLogic();
        const newSeason = SEASONS[this.saveData.seasonIndex];
        const chips = [
          { icon: "assets/sprites/icons/ui_stamina.png", text: `${this.saveData.stamina}/${this.saveData.maxStamina}` },
          { icon: "assets/sprites/icons/coin.png", text: `${this.saveData.gold}` }
        ];
        if (summary.grownCount > 0) {
          chips.push({ icon: "assets/sprites/icons/ui_field.png", text: `+${summary.grownCount}` });
        }
        if (summary.readyNowCount > 0) {
          chips.push({ icon: "assets/sprites/icons/ui_check.png", text: `${summary.readyNowCount}` });
        }
        if (summary.reliefCrop) {
          chips.push({ icon: "assets/sprites/icons/ui_gift.png", text: "+30" });
          chips.push({ icon: CROPS[summary.reliefCrop].icon, text: "+3" });
        }
        this.ui.showSleepCurtain(
          true,
          newSeason.icon,
          `${newSeason.name} \xB7 ${this.saveData.day}/${DAYS_PER_SEASON}`,
          chips
        );
        window.setTimeout(() => {
          if (!this.scene?.isActive()) return;
          this.ui.showSleepCurtain(false);
          this.sleeping = false;
        }, 650);
      }, 500);
    }
    advanceDayLogic() {
      const prevSeasonIndex = this.saveData.seasonIndex;
      this.saveData.day += 1;
      if (this.saveData.day > DAYS_PER_SEASON) {
        this.saveData.day = 1;
        this.saveData.seasonIndex = (this.saveData.seasonIndex + 1) % SEASONS.length;
        if (this.saveData.seasonIndex === 0) {
          this.saveData.year += 1;
        }
      }
      const newSeason = SEASONS[this.saveData.seasonIndex];
      const seasonChanged = this.saveData.seasonIndex !== prevSeasonIndex;
      let grownCount = 0;
      let readyNowCount = 0;
      let witheredCount = 0;
      let plantedCount = 0;
      for (const plot of this.saveData.plots) {
        if (plot.cropId) {
          const def = CROPS[plot.cropId];
          if (seasonChanged && !def.seasons.includes(newSeason.id)) {
            plot.cropId = null;
            plot.growthDays = 0;
            plot.ready = false;
            witheredCount++;
          } else {
            if (plot.watered && !plot.ready) {
              plot.growthDays += 1;
              grownCount++;
              if (plot.growthDays >= def.growthDays) {
                plot.ready = true;
                readyNowCount++;
              }
            }
            plantedCount++;
          }
        }
        plot.watered = false;
        this.syncPlotVisual(plot);
      }
      this.saveData.stamina = this.saveData.maxStamina;
      this.pondDrankToday = false;
      let reliefCrop = null;
      if (this.saveData.gold < 15 && getTotalSeedCount(this.saveData) === 0 && getTotalHarvestedInBag(this.saveData) === 0 && plantedCount === 0) {
        const freeCrop = getCheapestSeasonCrop(newSeason.id);
        this.saveData.gold += 30;
        this.saveData.seeds[freeCrop] = (this.saveData.seeds[freeCrop] ?? 0) + 3;
        this.saveData.preferredSeedId = freeCrop;
        reliefCrop = freeCrop;
      }
      this.applySeasonVisuals();
      saveFarmState(this.saveData);
      this.ui.syncState(this.saveData, this.selectedSlot);
      if (reliefCrop) {
        this.ui.showToast("+30 / +3", 2600, "assets/sprites/icons/ui_gift.png");
      } else if (readyNowCount > 0) {
        this.ui.showToast(`\u6210\u719F ${readyNowCount}`, 2e3, "assets/sprites/icons/ui_check.png");
      } else if (grownCount > 0) {
        this.ui.showToast(`\u751F\u957F +${grownCount}`, 1800, "assets/sprites/icons/ui_field.png");
      } else {
        this.ui.showToast(`${newSeason.name} ${this.saveData.day}/${DAYS_PER_SEASON}`, 1800, newSeason.icon);
      }
      return { grownCount, readyNowCount, witheredCount, reliefCrop };
    }
    playActionAnim() {
      this.actionLockTimer = 0.32;
      if (this.playerDir === "left" || this.playerDir === "right") {
        this.player.setScale(SIDE_FARMER_SCALE);
        this.player.setFlipX(this.playerDir === "left");
        this.player.play("action_side", true);
      } else {
        this.player.setScale(BASE_FARMER_SCALE);
        this.player.setFlipX(false);
        this.player.play("action_front", true);
      }
    }
    spawnBurst(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const p = this.add.rectangle(x, y, 5, 5, color, 0.95).setDepth(2100);
        const ang = import_phaser.default.Math.FloatBetween(0, Math.PI * 2);
        const spd = import_phaser.default.Math.FloatBetween(22, 65);
        this.tweens.add({
          targets: p,
          x: x + Math.cos(ang) * spd * 0.45,
          y: y + Math.sin(ang) * spd * 0.45 - 8,
          alpha: 0,
          scale: 0.4,
          duration: 380,
          ease: "Quad.easeOut",
          onComplete: () => p.destroy()
        });
      }
    }
    spawnFloatingText(x, y, msg, color) {
      const txt = this.add.text(x, y, msg, {
        fontFamily: '"Silkscreen", "WenQuanYi Zen Hei", "Microsoft YaHei", sans-serif',
        fontSize: "15px",
        fontStyle: "bold",
        color,
        stroke: "#3d2412",
        strokeThickness: 3
      });
      txt.setOrigin(0.5, 0.5).setDepth(2600);
      this.tweens.add({
        targets: txt,
        y: y - 28,
        alpha: 0,
        duration: 950,
        ease: "Cubic.easeOut",
        onComplete: () => txt.destroy()
      });
    }
    update(_time, delta) {
      if (this.paused) return;
      const dt = Math.min(0.05, delta / 1e3);
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      this.updateAmbientParticles(dt);
      if (this.screenState !== "playing" || this.sleeping) {
        this.updateCursorHighlight();
        return;
      }
      if (this.actionLockTimer > 0) {
        this.actionLockTimer -= dt;
        if (this.actionLockTimer <= 0) {
          this.actionLockTimer = 0;
          this.setIdleSprite();
        }
        this.updateCursorHighlight();
        return;
      }
      if (this.ui.isModalOpen()) {
        this.setIdleSprite();
        return;
      }
      let vx = 0;
      let vy = 0;
      if (this.keys.a.isDown || this.keys.left.isDown) vx -= 1;
      if (this.keys.d.isDown || this.keys.right.isDown) vx += 1;
      if (this.keys.w.isDown || this.keys.up.isDown) vy -= 1;
      if (this.keys.s.isDown || this.keys.down.isDown) vy += 1;
      const gp = this.pollHardwareGamepad();
      if (gp.vx !== 0 || gp.vy !== 0) {
        vx = gp.vx;
        vy = gp.vy;
      }
      if (gp.actionJustPressed) this.performActionAtFacing();
      if (gp.shopJustPressed) this.setShopOpen(!this.shopOpen);
      if (vx !== 0 || vy !== 0) {
        this.moveTarget = null;
        const len = Math.hypot(vx, vy);
        vx /= len;
        vy /= len;
      } else if (this.moveTarget) {
        const dx = this.moveTarget.x - this.player.x;
        const dy = this.moveTarget.y - this.player.y;
        const dist = Math.hypot(dx, dy);
        if (dist <= 20) {
          const act = this.moveTarget.actTile;
          this.moveTarget = null;
          if (act) {
            this.faceTowardTile(act.col, act.row);
            this.performActionOnTile(act.col, act.row);
          }
        } else {
          vx = dx / dist;
          vy = dy / dist;
        }
      }
      const speed = 175;
      if (vx !== 0 || vy !== 0) {
        if (Math.abs(vx) > Math.abs(vy)) {
          this.playerDir = vx > 0 ? "right" : "left";
        } else {
          this.playerDir = vy > 0 ? "down" : "up";
        }
        const nextX = import_phaser.default.Math.Clamp(this.player.x + vx * speed * dt, 26, WORLD_WIDTH - 26);
        const nextY = import_phaser.default.Math.Clamp(this.player.y + vy * speed * dt, 44, WORLD_HEIGHT - 16);
        if (!this.collidesObstacle(nextX, this.player.y)) {
          this.player.x = nextX;
        }
        if (!this.collidesObstacle(this.player.x, nextY)) {
          this.player.y = nextY;
        }
        this.playWalkAnim();
      } else {
        this.setIdleSprite();
      }
      this.playerShadow.setPosition(this.player.x, this.player.y - 2);
      this.playerShadow.setDepth(this.player.y - 1);
      this.player.setDepth(this.player.y);
      this.updateCursorHighlight();
    }
    pollHardwareGamepad() {
      let vx = 0;
      let vy = 0;
      let actionDown = false;
      let shopDown = false;
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      for (const pad of pads) {
        if (!pad) continue;
        const ax = pad.axes[0] ?? 0;
        const ay = pad.axes[1] ?? 0;
        if (Math.abs(ax) > 0.25) vx += ax;
        if (Math.abs(ay) > 0.25) vy += ay;
        if (pad.buttons[14]?.pressed) vx -= 1;
        if (pad.buttons[15]?.pressed) vx += 1;
        if (pad.buttons[12]?.pressed) vy -= 1;
        if (pad.buttons[13]?.pressed) vy += 1;
        if (pad.buttons[0]?.pressed || pad.buttons[2]?.pressed) actionDown = true;
        if (pad.buttons[1]?.pressed || pad.buttons[3]?.pressed) shopDown = true;
      }
      const actionJustPressed = actionDown && !this.prevGamepadAction;
      const shopJustPressed = shopDown && !this.prevGamepadShop;
      this.prevGamepadAction = actionDown;
      this.prevGamepadShop = shopDown;
      return { vx, vy, actionJustPressed, shopJustPressed };
    }
    collidesObstacle(px, py) {
      const r = 12;
      for (const ob of this.obstacles) {
        if (px + r > ob.x && px - r < ob.x + ob.w && py > ob.y && py - 10 < ob.y + ob.h) {
          return true;
        }
      }
      return false;
    }
    playWalkAnim() {
      if (this.playerDir === "down") {
        this.player.setScale(BASE_FARMER_SCALE);
        this.player.setFlipX(false);
        if (this.player.anims.currentAnim?.key !== "walk_front") this.player.play("walk_front", true);
      } else if (this.playerDir === "up") {
        this.player.setScale(BASE_FARMER_SCALE);
        this.player.setFlipX(false);
        if (this.player.anims.currentAnim?.key !== "walk_back") this.player.play("walk_back", true);
      } else {
        this.player.setScale(SIDE_FARMER_SCALE);
        this.player.setFlipX(this.playerDir === "left");
        if (this.player.anims.currentAnim?.key !== "walk_side") this.player.play("walk_side", true);
      }
    }
    setIdleSprite() {
      this.player.stop();
      if (this.playerDir === "down") {
        this.player.setTexture("farmer_front");
        this.player.setScale(BASE_FARMER_SCALE);
        this.player.setFlipX(false);
      } else if (this.playerDir === "up") {
        this.player.setTexture("farmer_back");
        this.player.setScale(BASE_FARMER_SCALE);
        this.player.setFlipX(false);
      } else {
        this.player.setTexture("farmer_side");
        this.player.setScale(SIDE_FARMER_SCALE);
        this.player.setFlipX(this.playerDir === "left");
      }
    }
    updateAmbientParticles(dt) {
      const season = SEASONS[this.saveData.seasonIndex];
      for (const p of this.ambientParticles) {
        p.phase += dt * p.wobble;
        if (season.particleKind === "firefly") {
          p.sprite.x += Math.cos(p.phase) * 18 * dt;
          p.sprite.y += Math.sin(p.phase * 0.8) * 14 * dt;
          p.sprite.alpha = 0.4 + 0.5 * Math.abs(Math.sin(p.phase * 1.5));
        } else {
          p.sprite.x += (p.vx + Math.sin(p.phase) * 12) * dt;
          p.sprite.y += p.vy * dt;
          p.sprite.rotation += dt * 1.2;
        }
        if (p.sprite.y > WORLD_HEIGHT + 10) {
          p.sprite.y = -10;
          p.sprite.x = import_phaser.default.Math.Between(0, WORLD_WIDTH);
        }
        if (p.sprite.x > WORLD_WIDTH + 10) p.sprite.x = -10;
        if (p.sprite.x < -10) p.sprite.x = WORLD_WIDTH + 10;
      }
    }
    updateCursorHighlight() {
      this.targetCursor.clear();
      if (this.screenState !== "playing") return;
      const target = this.hoverTile ?? this.resolveKeyboardTargetTile();
      const plot = this.plotMap.get(`${target.col},${target.row}`);
      if (plot) {
        if (plot.fieldId === 2 && !this.saveData.field2Unlocked) {
          this.ui.setContextInfo(
            `<span class="info-chip"><img class="px-icon px-16" src="assets/sprites/icons/ui_lock.png" alt="">\u4E1C\u7530 +30</span><span class="info-chip"><img class="px-icon px-16" src="assets/sprites/icons/coin.png" alt="">${FIELD2_UNLOCK_COST}</span>`
          );
          return;
        }
        const tx = target.col * TILE_SIZE;
        const ty = target.row * TILE_SIZE;
        const color = plot.cropId && plot.ready ? 16770142 : 16774064;
        this.targetCursor.lineStyle(3, color, 0.95);
        this.targetCursor.strokeRoundedRect(tx + 2, ty + 2, TILE_SIZE - 4, TILE_SIZE - 4, 4);
        if (plot.cropId && plot.ready) {
          const def = CROPS[plot.cropId];
          this.ui.setContextInfo(
            `<span class="info-chip"><img class="px-icon px-18" src="${def.icon}" alt="">${def.name}</span><span class="info-chip"><img class="px-icon px-16" src="assets/sprites/icons/ui_check.png" alt="">\u6536\u83B7</span><span class="info-chip"><img class="px-icon px-16" src="assets/sprites/icons/coin.png" alt="">${def.sellPrice}</span>`
          );
        } else if (plot.cropId) {
          const def = CROPS[plot.cropId];
          const statusChip = plot.watered ? `<span class="info-chip"><img class="px-icon px-16" src="assets/sprites/icons/ui_water_drop.png" alt="">\u5DF2\u6D47</span>` : `<span class="info-chip"><img class="px-icon px-16" src="assets/sprites/icons/water_wood.png" alt="">-${WATER_STAMINA_COST}</span>`;
          this.ui.setContextInfo(
            `<span class="info-chip"><img class="px-icon px-18" src="${def.icon}" alt="">${def.name}</span><span class="info-chip"><img class="px-icon px-16" src="assets/sprites/icons/ui_clock.png" alt="">${plot.growthDays}/${def.growthDays}</span>` + statusChip
          );
        } else if (plot.tilled) {
          const seedId = this.getSmartSeedToPlant();
          if (seedId) {
            const def = CROPS[seedId];
            this.ui.setContextInfo(
              `<span class="info-chip"><img class="px-icon px-16" src="assets/sprites/icons/seed.png" alt="">\u64AD\u79CD</span><span class="info-chip"><img class="px-icon px-18" src="${def.icon}" alt="">${def.name}</span><span class="info-chip"><img class="px-icon px-16" src="assets/sprites/icons/ui_clock.png" alt="">${def.growthDays}\u5929</span><span class="info-chip"><img class="px-icon px-16" src="assets/sprites/icons/coin.png" alt="">${def.sellPrice}</span>`
            );
          } else {
            this.ui.setContextInfo(
              `<span class="info-chip"><img class="px-icon px-16" src="assets/sprites/icons/seed.png" alt="">0</span><span class="info-chip"><img class="px-icon px-16" src="assets/sprites/icons/ui_shop.png" alt="">\u96C6\u5E02</span>`
            );
          }
        } else {
          this.ui.setContextInfo(
            `<span class="info-chip"><img class="px-icon px-16" src="assets/sprites/icons/hoe_wood.png" alt="">\u7FFB\u571F</span><span class="info-chip"><img class="px-icon px-16" src="assets/sprites/icons/ui_stamina.png" alt="">-${TILL_STAMINA_COST}</span>`
          );
        }
      } else {
        this.ui.setContextInfo(null);
      }
    }
    updateCameraLayout() {
      const w = this.scale.width;
      const h = this.scale.height;
      const cam = this.cameras.main;
      const zoomX = w / WORLD_WIDTH;
      const zoomY = h / WORLD_HEIGHT;
      if (w >= 760 && h >= 500) {
        cam.removeBounds();
        const zoom = Math.min(zoomX, zoomY);
        cam.setZoom(zoom);
        cam.stopFollow();
        cam.centerOn(WORLD_WIDTH / 2, WORLD_HEIGHT / 2);
      } else {
        cam.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
        const zoom = Math.max(0.95, Math.min(zoomX * 1.45, zoomY * 1.25));
        cam.setZoom(zoom);
        cam.startFollow(this.player, true, 0.16, 0.16);
      }
    }
    getSnapshot() {
      let tilledCount = 0;
      let wateredCount = 0;
      let plantedCount = 0;
      let readyCount = 0;
      for (const p of this.saveData.plots) {
        if (p.tilled) tilledCount++;
        if (p.watered) wateredCount++;
        if (p.cropId) plantedCount++;
        if (p.ready) readyCount++;
      }
      const season = SEASONS[this.saveData.seasonIndex];
      return {
        screen: this.screenState,
        score: this.saveData.gold,
        gold: this.saveData.gold,
        season: season.id,
        seasonName: season.name,
        day: this.saveData.day,
        year: this.saveData.year,
        stamina: this.saveData.stamina,
        maxStamina: this.saveData.maxStamina,
        selectedSlot: this.selectedSlot,
        shopOpen: this.shopOpen,
        questOpen: this.questOpen,
        field2Unlocked: this.saveData.field2Unlocked,
        totalSeeds: getTotalSeedCount(this.saveData),
        totalHarvested: this.saveData.totalHarvested,
        completedQuests: this.saveData.completedQuests.length,
        tilledCount,
        wateredCount,
        plantedCount,
        readyCount,
        player: {
          x: Math.round(this.player.x),
          y: Math.round(this.player.y),
          tileX: Math.floor(this.player.x / TILE_SIZE),
          tileY: Math.floor((this.player.y - 8) / TILE_SIZE),
          dir: this.playerDir
        }
      };
    }
    registerWindowHandle() {
      const scene = this;
      window.game = {
        get state() {
          return scene.getSnapshot();
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds * 60));
          const stepDt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            scene.simAccumulator += stepDt;
            scene.stepSimulation(stepDt);
          }
        },
        pause() {
          scene.paused = true;
        },
        resume() {
          scene.paused = false;
        },
        sleepNextDay() {
          scene.advanceDayLogic();
        },
        openShop(open = true) {
          scene.setShopOpen(open);
        },
        openQuests(open = true) {
          scene.setQuestsOpen(open);
        },
        unlockField2() {
          return scene.tryUnlockField2();
        }
      };
    }
  };

  // src/main.ts
  async function bootstrap() {
    if (document.fonts?.ready) {
      try {
        await Promise.race([
          document.fonts.ready,
          new Promise((resolve) => setTimeout(resolve, 600))
        ]);
      } catch {
      }
    }
    const ui = new FarmUI();
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#87b36b",
      pixelArt: true,
      roundPixels: true,
      antialias: false,
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.CENTER_BOTH
      },
      scene: [FarmScene]
    });
    game.scene.start("FarmScene", { ui });
  }
  bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLTZkdkNRVy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi9zcmMvc2NlbmVzL0Zhcm1TY2VuZS50cyIsICIuLi9zcmMvZGF0YS50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3BsYXRmb3JtLnRzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5tanMiLCAiLi4vc3JjL3VpLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgIid1c2Ugc3RyaWN0JztcblxudmFyIGhhcyA9IE9iamVjdC5wcm90b3R5cGUuaGFzT3duUHJvcGVydHlcbiAgLCBwcmVmaXggPSAnfic7XG5cbi8qKlxuICogQ29uc3RydWN0b3IgdG8gY3JlYXRlIGEgc3RvcmFnZSBmb3Igb3VyIGBFRWAgb2JqZWN0cy5cbiAqIEFuIGBFdmVudHNgIGluc3RhbmNlIGlzIGEgcGxhaW4gb2JqZWN0IHdob3NlIHByb3BlcnRpZXMgYXJlIGV2ZW50IG5hbWVzLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRXZlbnRzKCkge31cblxuLy9cbi8vIFdlIHRyeSB0byBub3QgaW5oZXJpdCBmcm9tIGBPYmplY3QucHJvdG90eXBlYC4gSW4gc29tZSBlbmdpbmVzIGNyZWF0aW5nIGFuXG4vLyBpbnN0YW5jZSBpbiB0aGlzIHdheSBpcyBmYXN0ZXIgdGhhbiBjYWxsaW5nIGBPYmplY3QuY3JlYXRlKG51bGwpYCBkaXJlY3RseS5cbi8vIElmIGBPYmplY3QuY3JlYXRlKG51bGwpYCBpcyBub3Qgc3VwcG9ydGVkIHdlIHByZWZpeCB0aGUgZXZlbnQgbmFtZXMgd2l0aCBhXG4vLyBjaGFyYWN0ZXIgdG8gbWFrZSBzdXJlIHRoYXQgdGhlIGJ1aWx0LWluIG9iamVjdCBwcm9wZXJ0aWVzIGFyZSBub3Rcbi8vIG92ZXJyaWRkZW4gb3IgdXNlZCBhcyBhbiBhdHRhY2sgdmVjdG9yLlxuLy9cbmlmIChPYmplY3QuY3JlYXRlKSB7XG4gIEV2ZW50cy5wcm90b3R5cGUgPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuXG4gIC8vXG4gIC8vIFRoaXMgaGFjayBpcyBuZWVkZWQgYmVjYXVzZSB0aGUgYF9fcHJvdG9fX2AgcHJvcGVydHkgaXMgc3RpbGwgaW5oZXJpdGVkIGluXG4gIC8vIHNvbWUgb2xkIGJyb3dzZXJzIGxpa2UgQW5kcm9pZCA0LCBpUGhvbmUgNS4xLCBPcGVyYSAxMSBhbmQgU2FmYXJpIDUuXG4gIC8vXG4gIGlmICghbmV3IEV2ZW50cygpLl9fcHJvdG9fXykgcHJlZml4ID0gZmFsc2U7XG59XG5cbi8qKlxuICogUmVwcmVzZW50YXRpb24gb2YgYSBzaW5nbGUgZXZlbnQgbGlzdGVuZXIuXG4gKlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gW29uY2U9ZmFsc2VdIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEVFKGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHRoaXMuZm4gPSBmbjtcbiAgdGhpcy5jb250ZXh0ID0gY29udGV4dDtcbiAgdGhpcy5vbmNlID0gb25jZSB8fCBmYWxzZTtcbn1cblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn1cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGFkZExpc3RlbmVyKGVtaXR0ZXIsIGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICBpZiAodHlwZW9mIGZuICE9PSAnZnVuY3Rpb24nKSB7XG4gICAgdGhyb3cgbmV3IFR5cGVFcnJvcignVGhlIGxpc3RlbmVyIG11c3QgYmUgYSBmdW5jdGlvbicpO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVyID0gbmV3IEVFKGZuLCBjb250ZXh0IHx8IGVtaXR0ZXIsIG9uY2UpXG4gICAgLCBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0pIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gbGlzdGVuZXIsIGVtaXR0ZXIuX2V2ZW50c0NvdW50Kys7XG4gIGVsc2UgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XS5mbikgZW1pdHRlci5fZXZlbnRzW2V2dF0ucHVzaChsaXN0ZW5lcik7XG4gIGVsc2UgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBbZW1pdHRlci5fZXZlbnRzW2V2dF0sIGxpc3RlbmVyXTtcblxuICByZXR1cm4gZW1pdHRlcjtcbn1cblxuLyoqXG4gKiBDbGVhciBldmVudCBieSBuYW1lLlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZ0IFRoZSBFdmVudCBuYW1lLlxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gY2xlYXJFdmVudChlbWl0dGVyLCBldnQpIHtcbiAgaWYgKC0tZW1pdHRlci5fZXZlbnRzQ291bnQgPT09IDApIGVtaXR0ZXIuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgZWxzZSBkZWxldGUgZW1pdHRlci5fZXZlbnRzW2V2dF07XG59XG5cbi8qKlxuICogTWluaW1hbCBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UgdGhhdCBpcyBtb2xkZWQgYWdhaW5zdCB0aGUgTm9kZS5qc1xuICogYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHB1YmxpY1xuICovXG5mdW5jdGlvbiBFdmVudEVtaXR0ZXIoKSB7XG4gIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xufVxuXG4vKipcbiAqIFJldHVybiBhbiBhcnJheSBsaXN0aW5nIHRoZSBldmVudHMgZm9yIHdoaWNoIHRoZSBlbWl0dGVyIGhhcyByZWdpc3RlcmVkXG4gKiBsaXN0ZW5lcnMuXG4gKlxuICogQHJldHVybnMge0FycmF5fVxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmV2ZW50TmFtZXMgPSBmdW5jdGlvbiBldmVudE5hbWVzKCkge1xuICB2YXIgbmFtZXMgPSBbXVxuICAgICwgZXZlbnRzXG4gICAgLCBuYW1lO1xuXG4gIGlmICh0aGlzLl9ldmVudHNDb3VudCA9PT0gMCkgcmV0dXJuIG5hbWVzO1xuXG4gIGZvciAobmFtZSBpbiAoZXZlbnRzID0gdGhpcy5fZXZlbnRzKSkge1xuICAgIGlmIChoYXMuY2FsbChldmVudHMsIG5hbWUpKSBuYW1lcy5wdXNoKHByZWZpeCA/IG5hbWUuc2xpY2UoMSkgOiBuYW1lKTtcbiAgfVxuXG4gIGlmIChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKSB7XG4gICAgcmV0dXJuIG5hbWVzLmNvbmNhdChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKGV2ZW50cykpO1xuICB9XG5cbiAgcmV0dXJuIG5hbWVzO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtBcnJheX0gVGhlIHJlZ2lzdGVyZWQgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVycyA9IGZ1bmN0aW9uIGxpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgaGFuZGxlcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWhhbmRsZXJzKSByZXR1cm4gW107XG4gIGlmIChoYW5kbGVycy5mbikgcmV0dXJuIFtoYW5kbGVycy5mbl07XG5cbiAgZm9yICh2YXIgaSA9IDAsIGwgPSBoYW5kbGVycy5sZW5ndGgsIGVlID0gbmV3IEFycmF5KGwpOyBpIDwgbDsgaSsrKSB7XG4gICAgZWVbaV0gPSBoYW5kbGVyc1tpXS5mbjtcbiAgfVxuXG4gIHJldHVybiBlZTtcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBudW1iZXIgb2YgbGlzdGVuZXJzIGxpc3RlbmluZyB0byBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtOdW1iZXJ9IFRoZSBudW1iZXIgb2YgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVyQ291bnQgPSBmdW5jdGlvbiBsaXN0ZW5lckNvdW50KGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWxpc3RlbmVycykgcmV0dXJuIDA7XG4gIGlmIChsaXN0ZW5lcnMuZm4pIHJldHVybiAxO1xuICByZXR1cm4gbGlzdGVuZXJzLmxlbmd0aDtcbn07XG5cbi8qKlxuICogQ2FsbHMgZWFjaCBvZiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0Jvb2xlYW59IGB0cnVlYCBpZiB0aGUgZXZlbnQgaGFkIGxpc3RlbmVycywgZWxzZSBgZmFsc2VgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmVtaXQgPSBmdW5jdGlvbiBlbWl0KGV2ZW50LCBhMSwgYTIsIGEzLCBhNCwgYTUpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIGZhbHNlO1xuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XVxuICAgICwgbGVuID0gYXJndW1lbnRzLmxlbmd0aFxuICAgICwgYXJnc1xuICAgICwgaTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKGxpc3RlbmVycy5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnMuZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgY2FzZSAxOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQpLCB0cnVlO1xuICAgICAgY2FzZSAyOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExKSwgdHJ1ZTtcbiAgICAgIGNhc2UgMzogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIpLCB0cnVlO1xuICAgICAgY2FzZSA0OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMpLCB0cnVlO1xuICAgICAgY2FzZSA1OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgNjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCwgYTUpLCB0cnVlO1xuICAgIH1cblxuICAgIGZvciAoaSA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaSA8IGxlbjsgaSsrKSB7XG4gICAgICBhcmdzW2kgLSAxXSA9IGFyZ3VtZW50c1tpXTtcbiAgICB9XG5cbiAgICBsaXN0ZW5lcnMuZm4uYXBwbHkobGlzdGVuZXJzLmNvbnRleHQsIGFyZ3MpO1xuICB9IGVsc2Uge1xuICAgIHZhciBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoXG4gICAgICAsIGo7XG5cbiAgICBmb3IgKGkgPSAwOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChsaXN0ZW5lcnNbaV0ub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzW2ldLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgICBjYXNlIDE6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0KTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMjogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMzogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMik7IGJyZWFrO1xuICAgICAgICBjYXNlIDQ6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIsIGEzKTsgYnJlYWs7XG4gICAgICAgIGRlZmF1bHQ6XG4gICAgICAgICAgaWYgKCFhcmdzKSBmb3IgKGogPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGogPCBsZW47IGorKykge1xuICAgICAgICAgICAgYXJnc1tqIC0gMV0gPSBhcmd1bWVudHNbal07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgbGlzdGVuZXJzW2ldLmZuLmFwcGx5KGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhcmdzKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICByZXR1cm4gdHJ1ZTtcbn07XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub24gPSBmdW5jdGlvbiBvbihldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgZmFsc2UpO1xufTtcblxuLyoqXG4gKiBBZGQgYSBvbmUtdGltZSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbmNlID0gZnVuY3Rpb24gb25jZShldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgdHJ1ZSk7XG59O1xuXG4vKipcbiAqIFJlbW92ZSB0aGUgbGlzdGVuZXJzIG9mIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IG1hdGNoIHRoaXMgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IGhhdmUgdGhpcyBjb250ZXh0LlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIE9ubHkgcmVtb3ZlIG9uZS10aW1lIGxpc3RlbmVycy5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lciA9IGZ1bmN0aW9uIHJlbW92ZUxpc3RlbmVyKGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gdGhpcztcbiAgaWYgKCFmbikge1xuICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICByZXR1cm4gdGhpcztcbiAgfVxuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKFxuICAgICAgbGlzdGVuZXJzLmZuID09PSBmbiAmJlxuICAgICAgKCFvbmNlIHx8IGxpc3RlbmVycy5vbmNlKSAmJlxuICAgICAgKCFjb250ZXh0IHx8IGxpc3RlbmVycy5jb250ZXh0ID09PSBjb250ZXh0KVxuICAgICkge1xuICAgICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIH1cbiAgfSBlbHNlIHtcbiAgICBmb3IgKHZhciBpID0gMCwgZXZlbnRzID0gW10sIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGg7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKFxuICAgICAgICBsaXN0ZW5lcnNbaV0uZm4gIT09IGZuIHx8XG4gICAgICAgIChvbmNlICYmICFsaXN0ZW5lcnNbaV0ub25jZSkgfHxcbiAgICAgICAgKGNvbnRleHQgJiYgbGlzdGVuZXJzW2ldLmNvbnRleHQgIT09IGNvbnRleHQpXG4gICAgICApIHtcbiAgICAgICAgZXZlbnRzLnB1c2gobGlzdGVuZXJzW2ldKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvL1xuICAgIC8vIFJlc2V0IHRoZSBhcnJheSwgb3IgcmVtb3ZlIGl0IGNvbXBsZXRlbHkgaWYgd2UgaGF2ZSBubyBtb3JlIGxpc3RlbmVycy5cbiAgICAvL1xuICAgIGlmIChldmVudHMubGVuZ3RoKSB0aGlzLl9ldmVudHNbZXZ0XSA9IGV2ZW50cy5sZW5ndGggPT09IDEgPyBldmVudHNbMF0gOiBldmVudHM7XG4gICAgZWxzZSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8qKlxuICogUmVtb3ZlIGFsbCBsaXN0ZW5lcnMsIG9yIHRob3NlIG9mIHRoZSBzcGVjaWZpZWQgZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IFtldmVudF0gVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlQWxsTGlzdGVuZXJzID0gZnVuY3Rpb24gcmVtb3ZlQWxsTGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQ7XG5cbiAgaWYgKGV2ZW50KSB7XG4gICAgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcbiAgICBpZiAodGhpcy5fZXZlbnRzW2V2dF0pIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfSBlbHNlIHtcbiAgICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gICAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vL1xuLy8gQWxpYXMgbWV0aG9kcyBuYW1lcyBiZWNhdXNlIHBlb3BsZSByb2xsIGxpa2UgdGhhdC5cbi8vXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9mZiA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXI7XG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmFkZExpc3RlbmVyID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgcHJlZml4LlxuLy9cbkV2ZW50RW1pdHRlci5wcmVmaXhlZCA9IHByZWZpeDtcblxuLy9cbi8vIEFsbG93IGBFdmVudEVtaXR0ZXJgIHRvIGJlIGltcG9ydGVkIGFzIG1vZHVsZSBuYW1lc3BhY2UuXG4vL1xuRXZlbnRFbWl0dGVyLkV2ZW50RW1pdHRlciA9IEV2ZW50RW1pdHRlcjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgbW9kdWxlLlxuLy9cbmlmICgndW5kZWZpbmVkJyAhPT0gdHlwZW9mIG1vZHVsZSkge1xuICBtb2R1bGUuZXhwb3J0cyA9IEV2ZW50RW1pdHRlcjtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBGYXJtU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9GYXJtU2NlbmUnO1xuaW1wb3J0IHsgRmFybVVJIH0gZnJvbSAnLi91aSc7XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3RzdHJhcCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRvY3VtZW50LmZvbnRzPy5yZWFkeSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgICBkb2N1bWVudC5mb250cy5yZWFkeSxcbiAgICAgICAgbmV3IFByb21pc2UoKHJlc29sdmUpID0+IHNldFRpbWVvdXQocmVzb2x2ZSwgNjAwKSksXG4gICAgICBdKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFByb2NlZWQgZXZlbiBpZiBmb250IHJlYWRpbmVzcyByZWplY3RzXG4gICAgfVxuICB9XG5cbiAgY29uc3QgdWkgPSBuZXcgRmFybVVJKCk7XG5cbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjODdiMzZiJyxcbiAgICBwaXhlbEFydDogdHJ1ZSxcbiAgICByb3VuZFBpeGVsczogdHJ1ZSxcbiAgICBhbnRpYWxpYXM6IGZhbHNlLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLkNFTlRFUl9CT1RILFxuICAgIH0sXG4gICAgc2NlbmU6IFtGYXJtU2NlbmVdLFxuICB9KTtcblxuICBnYW1lLnNjZW5lLnN0YXJ0KCdGYXJtU2NlbmUnLCB7IHVpIH0pO1xufVxuXG5ib290c3RyYXAoKTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQge1xuICBDUk9QX09SREVSLFxuICBDUk9QUyxcbiAgREFZU19QRVJfU0VBU09OLFxuICBGSUVMRDFfQ09MUyxcbiAgRklFTEQxX0NPTF9TVEFSVCxcbiAgRklFTEQxX1JPV1MsXG4gIEZJRUxEMV9ST1dfU1RBUlQsXG4gIEZJRUxEMl9DT0xTLFxuICBGSUVMRDJfQ09MX1NUQVJULFxuICBGSUVMRDJfUk9XUyxcbiAgRklFTEQyX1JPV19TVEFSVCxcbiAgRklFTEQyX1VOTE9DS19DT1NULFxuICBNQVBfQ09MUyxcbiAgTUFQX1JPV1MsXG4gIFBPTkRfU1RBTUlOQV9SRVNUT1JFLFxuICBRVUVTVFMsXG4gIFNFQVNPTlMsXG4gIFRJTEVfU0laRSxcbiAgVElMTF9TVEFNSU5BX0NPU1QsXG4gIFdBVEVSX1NUQU1JTkFfQ09TVCxcbiAgV09STERfSEVJR0hULFxuICBXT1JMRF9XSURUSCxcbiAgY3JlYXRlRGVmYXVsdFNhdmUsXG4gIGdldENoZWFwZXN0U2Vhc29uQ3JvcCxcbn0gZnJvbSAnLi4vZGF0YSc7XG5pbXBvcnQgeyBzb3VuZCB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7XG4gIGNsZWFyRmFybVNhdmUsXG4gIGxvYWRGYXJtU2F2ZSxcbiAgcmVnaXN0ZXJBdXRvU2F2ZSxcbiAgc2F2ZUZhcm1TdGF0ZSxcbiAgc2V0VG91Y2hHYW1lcGFkLFxufSBmcm9tICcuLi9wbGF0Zm9ybSc7XG5pbXBvcnQgdHlwZSB7IENyb3BJZCwgRGlyZWN0aW9uLCBGYXJtU2F2ZURhdGEsIEdhbWVTdGF0ZVNuYXBzaG90LCBQbG90U3RhdGUgfSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQge1xuICBGYXJtVUksXG4gIGJ1aWxkSG90YmFySXRlbXMsXG4gIGdldFF1ZXN0UHJvZ3Jlc3MsXG4gIGdldFRvdGFsSGFydmVzdGVkSW5CYWcsXG4gIGdldFRvdGFsU2VlZENvdW50LFxufSBmcm9tICcuLi91aSc7XG5pbXBvcnQgdHlwZSB7IFNsZWVwU3VtbWFyeUNoaXAgfSBmcm9tICcuLi91aSc7XG5cbmNvbnN0IEJBU0VfRkFSTUVSX1NDQUxFID0gMC4yMztcbmNvbnN0IFNJREVfRkFSTUVSX1NDQUxFID0gQkFTRV9GQVJNRVJfU0NBTEUgKiAoMjQ4IC8gMjc2KTtcblxuaW50ZXJmYWNlIEFtYmllbnRQYXJ0aWNsZSB7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgd29iYmxlOiBudW1iZXI7XG4gIHBoYXNlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBPYnN0YWNsZVJlY3Qge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdzogbnVtYmVyO1xuICBoOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBGYXJtU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIHVpITogRmFybVVJO1xuICBwcml2YXRlIHNhdmVEYXRhOiBGYXJtU2F2ZURhdGEgPSBjcmVhdGVEZWZhdWx0U2F2ZSgpO1xuICBwcml2YXRlIHNjcmVlblN0YXRlOiAndGl0bGUnIHwgJ3BsYXlpbmcnIHwgJ2dhbWVvdmVyJyA9ICd0aXRsZSc7XG4gIHByaXZhdGUgc2VsZWN0ZWRTbG90ID0gMDtcbiAgcHJpdmF0ZSBzaG9wT3BlbiA9IGZhbHNlO1xuICBwcml2YXRlIHF1ZXN0T3BlbiA9IGZhbHNlO1xuICBwcml2YXRlIHNsZWVwaW5nID0gZmFsc2U7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgcG9uZERyYW5rVG9kYXkgPSBmYWxzZTtcblxuICBwcml2YXRlIGdyYXNzVGlsZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UaWxlU3ByaXRlO1xuICBwcml2YXRlIHBsYXllciE6IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU7XG4gIHByaXZhdGUgcGxheWVyU2hhZG93ITogUGhhc2VyLkdhbWVPYmplY3RzLkVsbGlwc2U7XG4gIHByaXZhdGUgdGFyZ2V0Q3Vyc29yITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGZpZWxkMkxvY2tPdmVybGF5ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGZpZWxkMkxvY2tMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGZpZWxkMlVubG9ja2VkTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICBwcml2YXRlIHBsYXllckRpcjogRGlyZWN0aW9uID0gJ2Rvd24nO1xuICBwcml2YXRlIGFjdGlvbkxvY2tUaW1lciA9IDA7XG4gIHByaXZhdGUgbW92ZVRhcmdldDogeyB4OiBudW1iZXI7IHk6IG51bWJlcjsgYWN0VGlsZT86IHsgY29sOiBudW1iZXI7IHJvdzogbnVtYmVyIH0gfSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGhvdmVyVGlsZTogeyBjb2w6IG51bWJlcjsgcm93OiBudW1iZXIgfSB8IG51bGwgPSBudWxsO1xuXG4gIHByaXZhdGUgc29pbFNwcml0ZXMgPSBuZXcgTWFwPHN0cmluZywgUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlPigpO1xuICBwcml2YXRlIGNyb3BTcHJpdGVzID0gbmV3IE1hcDxzdHJpbmcsIFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU+KCk7XG4gIHByaXZhdGUgcGxvdE1hcCA9IG5ldyBNYXA8c3RyaW5nLCBQbG90U3RhdGU+KCk7XG4gIHByaXZhdGUgb2JzdGFjbGVzOiBPYnN0YWNsZVJlY3RbXSA9IFtdO1xuICBwcml2YXRlIGFtYmllbnRQYXJ0aWNsZXM6IEFtYmllbnRQYXJ0aWNsZVtdID0gW107XG5cbiAgcHJpdmF0ZSBrZXlzIToge1xuICAgIHc6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgYTogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBzOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIGQ6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgdXA6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgZG93bjogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBsZWZ0OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIHJpZ2h0OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIHNwYWNlOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIGo6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgZW50ZXI6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgcTogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBlOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIGI6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgdDogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICB0YWI6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgZXNjOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICB9O1xuXG4gIHByaXZhdGUgYXV0b1NhdmVVbnN1YjogKCgpID0+IHZvaWQpIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgcHJldkdhbWVwYWRBY3Rpb24gPSBmYWxzZTtcbiAgcHJpdmF0ZSBwcmV2R2FtZXBhZFNob3AgPSBmYWxzZTtcbiAgcHJpdmF0ZSBzaW1BY2N1bXVsYXRvciA9IDA7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoJ0Zhcm1TY2VuZScpO1xuICB9XG5cbiAgcHVibGljIGluaXQoZGF0YT86IHsgdWk/OiBGYXJtVUkgfSk6IHZvaWQge1xuICAgIGlmIChkYXRhPy51aSkge1xuICAgICAgdGhpcy51aSA9IGRhdGEudWk7XG4gICAgfVxuICAgIHRoaXMuc2NyZWVuU3RhdGUgPSAndGl0bGUnO1xuICAgIHRoaXMuc2VsZWN0ZWRTbG90ID0gMDtcbiAgICB0aGlzLnNob3BPcGVuID0gZmFsc2U7XG4gICAgdGhpcy5xdWVzdE9wZW4gPSBmYWxzZTtcbiAgICB0aGlzLnNsZWVwaW5nID0gZmFsc2U7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLnBvbmREcmFua1RvZGF5ID0gZmFsc2U7XG4gICAgdGhpcy5hY3Rpb25Mb2NrVGltZXIgPSAwO1xuICAgIHRoaXMubW92ZVRhcmdldCA9IG51bGw7XG4gICAgdGhpcy5ob3ZlclRpbGUgPSBudWxsO1xuICAgIHRoaXMuc29pbFNwcml0ZXMuY2xlYXIoKTtcbiAgICB0aGlzLmNyb3BTcHJpdGVzLmNsZWFyKCk7XG4gICAgdGhpcy5wbG90TWFwLmNsZWFyKCk7XG4gICAgdGhpcy5vYnN0YWNsZXMgPSBbXTtcbiAgICB0aGlzLmFtYmllbnRQYXJ0aWNsZXMgPSBbXTtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZ3Jhc3NfdGlsZScsICdhc3NldHMvdGlsZXMvZ3Jhc3NfdGlsZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3NvaWxfZHJ5JywgJ2Fzc2V0cy90aWxlcy9zb2lsX2RyeS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3NvaWxfd2V0JywgJ2Fzc2V0cy90aWxlcy9zb2lsX3dldC5wbmcnKTtcblxuICAgIHRoaXMubG9hZC5pbWFnZSgnZmFybWVyX2Zyb250JywgJ2Fzc2V0cy9zcHJpdGVzL2Zhcm1lcl9mcm9udC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Zhcm1lcl9zaWRlJywgJ2Fzc2V0cy9zcHJpdGVzL2Zhcm1lcl9zaWRlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZmFybWVyX2JhY2snLCAnYXNzZXRzL3Nwcml0ZXMvZmFybWVyX2JhY2sucG5nJyk7XG5cbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ2Zhcm1lcl93YWxrX2Zyb250JywgJ2Fzc2V0cy9zcHJpdGVzL2Zhcm1lcl93YWxrX2Zyb250Xzh4NC5wbmcnLCB7XG4gICAgICBmcmFtZVdpZHRoOiAyNTYsXG4gICAgICBmcmFtZUhlaWdodDogMjU2LFxuICAgIH0pO1xuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnZmFybWVyX3dhbGtfc2lkZScsICdhc3NldHMvc3ByaXRlcy9mYXJtZXJfd2Fsa19zaWRlXzh4NC5wbmcnLCB7XG4gICAgICBmcmFtZVdpZHRoOiA1MTIsXG4gICAgICBmcmFtZUhlaWdodDogNTEyLFxuICAgIH0pO1xuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnZmFybWVyX3dhbGtfYmFjaycsICdhc3NldHMvc3ByaXRlcy9mYXJtZXJfd2Fsa19iYWNrXzh4NC5wbmcnLCB7XG4gICAgICBmcmFtZVdpZHRoOiAyNTYsXG4gICAgICBmcmFtZUhlaWdodDogMjU2LFxuICAgIH0pO1xuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnZmFybWVyX2FjdGlvbl9mcm9udCcsICdhc3NldHMvc3ByaXRlcy9mYXJtZXJfYWN0aW9uX2Zyb250Xzh4NC5wbmcnLCB7XG4gICAgICBmcmFtZVdpZHRoOiAyNTYsXG4gICAgICBmcmFtZUhlaWdodDogMjU2LFxuICAgIH0pO1xuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnZmFybWVyX2FjdGlvbl9zaWRlJywgJ2Fzc2V0cy9zcHJpdGVzL2Zhcm1lcl9hY3Rpb25fc2lkZV84eDQucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogNTEyLFxuICAgICAgZnJhbWVIZWlnaHQ6IDUxMixcbiAgICB9KTtcblxuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnY3JvcHNfc3MnLCAnYXNzZXRzL3Nwcml0ZXMvY3JvcHNfc3ByaW5nX3N1bW1lcl80eDQucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogMjU2LFxuICAgICAgZnJhbWVIZWlnaHQ6IDI1NixcbiAgICB9KTtcbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ2Nyb3BzX2F3JywgJ2Fzc2V0cy9zcHJpdGVzL2Nyb3BzX2F1dHVtbl93aW50ZXJfNHg0LnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDI1NixcbiAgICAgIGZyYW1lSGVpZ2h0OiAyNTYsXG4gICAgfSk7XG4gICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KCdjcm9wc19leHRyYScsICdhc3NldHMvc3ByaXRlcy9jcm9wc19leHRyYV80eDQucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogMjU2LFxuICAgICAgZnJhbWVIZWlnaHQ6IDI1NixcbiAgICB9KTtcblxuICAgIHRoaXMubG9hZC5pbWFnZSgnZmFybWhvdXNlJywgJ2Fzc2V0cy9zcHJpdGVzL2Zhcm1ob3VzZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3Nob3Bfc3RhbmQnLCAnYXNzZXRzL3Nwcml0ZXMvc2hvcF9zdGFuZC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3F1ZXN0X2JvYXJkJywgJ2Fzc2V0cy9zcHJpdGVzL3F1ZXN0X2JvYXJkLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc2hpcHBpbmdfYmluJywgJ2Fzc2V0cy9zcHJpdGVzL3NoaXBwaW5nX2Jpbi5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3BvbmQnLCAnYXNzZXRzL3Nwcml0ZXMvcG9uZC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3RyZWVfb2FrJywgJ2Fzc2V0cy9zcHJpdGVzL3RyZWVfb2FrLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZmVuY2VfcG9zdCcsICdhc3NldHMvc3ByaXRlcy9mZW5jZV9wb3N0LnBuZycpO1xuICB9XG5cbiAgcHVibGljIGFzeW5jIGNyZWF0ZSgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoIXRoaXMudWkpIHtcbiAgICAgIHRoaXMudWkgPSBuZXcgRmFybVVJKCk7XG4gICAgfVxuXG4gICAgdGhpcy5jcmVhdGVBbmltYXRpb25zKCk7XG4gICAgdGhpcy5idWlsZFdvcmxkKCk7XG4gICAgdGhpcy5jcmVhdGVQbGF5ZXIoKTtcbiAgICB0aGlzLmNyZWF0ZUFtYmllbnRQYXJ0aWNsZXMoKTtcbiAgICB0aGlzLmJpbmRJbnB1dHMoKTtcbiAgICB0aGlzLmJpbmRVaUV2ZW50cygpO1xuXG4gICAgY29uc3Qgc2F2ZWQgPSBhd2FpdCBsb2FkRmFybVNhdmUoKTtcbiAgICB0aGlzLnNhdmVEYXRhID0gc2F2ZWQuZGF0YTtcbiAgICB0aGlzLnVpLnNldEhhc1NhdmUoc2F2ZWQuaGFzU2F2ZSk7XG4gICAgdGhpcy5yZWJ1aWxkUGxvdHNGcm9tU2F2ZSgpO1xuICAgIHRoaXMuc3luY0ZpZWxkMkxvY2tWaXN1YWwoKTtcbiAgICB0aGlzLmFwcGx5U2Vhc29uVmlzdWFscygpO1xuICAgIHRoaXMudWkuc3luY1N0YXRlKHRoaXMuc2F2ZURhdGEsIHRoaXMuc2VsZWN0ZWRTbG90KTtcblxuICAgIGlmICh0aGlzLmF1dG9TYXZlVW5zdWIpIHRoaXMuYXV0b1NhdmVVbnN1YigpO1xuICAgIHRoaXMuYXV0b1NhdmVVbnN1YiA9IHJlZ2lzdGVyQXV0b1NhdmUoKCkgPT4gdGhpcy5zYXZlRGF0YSk7XG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5hdXRvU2F2ZVVuc3ViKSB7XG4gICAgICAgIHRoaXMuYXV0b1NhdmVVbnN1YigpO1xuICAgICAgICB0aGlzLmF1dG9TYXZlVW5zdWIgPSBudWxsO1xuICAgICAgfVxuICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMudXBkYXRlQ2FtZXJhTGF5b3V0LCB0aGlzKTtcbiAgICAgIHNldFRvdWNoR2FtZXBhZChmYWxzZSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnVwZGF0ZUNhbWVyYUxheW91dCgpO1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMudXBkYXRlQ2FtZXJhTGF5b3V0LCB0aGlzKTtcblxuICAgIHRoaXMucmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlQW5pbWF0aW9ucygpOiB2b2lkIHtcbiAgICBjb25zdCBlbnN1cmVBbmltID0gKFxuICAgICAga2V5OiBzdHJpbmcsXG4gICAgICBzaGVldDogc3RyaW5nLFxuICAgICAgZnJhbWVzOiBudW1iZXJbXSxcbiAgICAgIGZyYW1lUmF0ZTogbnVtYmVyLFxuICAgICAgcmVwZWF0OiBudW1iZXJcbiAgICApID0+IHtcbiAgICAgIGlmICh0aGlzLmFuaW1zLmV4aXN0cyhrZXkpKSByZXR1cm47XG4gICAgICB0aGlzLmFuaW1zLmNyZWF0ZSh7XG4gICAgICAgIGtleSxcbiAgICAgICAgZnJhbWVzOiB0aGlzLmFuaW1zLmdlbmVyYXRlRnJhbWVOdW1iZXJzKHNoZWV0LCB7IGZyYW1lcyB9KSxcbiAgICAgICAgZnJhbWVSYXRlLFxuICAgICAgICByZXBlYXQsXG4gICAgICB9KTtcbiAgICB9O1xuXG4gICAgZW5zdXJlQW5pbSgnd2Fsa19mcm9udCcsICdmYXJtZXJfd2Fsa19mcm9udCcsIFsyLCAzLCA0LCA1LCA2LCA3LCA4LCA5LCAxMCwgMTEsIDEyLCAxM10sIDEyLCAtMSk7XG4gICAgZW5zdXJlQW5pbSgnd2Fsa19zaWRlJywgJ2Zhcm1lcl93YWxrX3NpZGUnLCBbMSwgMiwgMywgNCwgNSwgNiwgNywgOCwgOSwgMTAsIDExLCAxMl0sIDEyLCAtMSk7XG4gICAgZW5zdXJlQW5pbSgnd2Fsa19iYWNrJywgJ2Zhcm1lcl93YWxrX2JhY2snLCBbMSwgMiwgMywgNCwgNSwgNiwgNywgOCwgOSwgMTAsIDExLCAxMl0sIDEyLCAtMSk7XG4gICAgZW5zdXJlQW5pbSgnYWN0aW9uX2Zyb250JywgJ2Zhcm1lcl9hY3Rpb25fZnJvbnQnLCBbMywgNCwgNSwgNiwgNywgOF0sIDE1LCAwKTtcbiAgICBlbnN1cmVBbmltKCdhY3Rpb25fc2lkZScsICdmYXJtZXJfYWN0aW9uX3NpZGUnLCBbMiwgMywgNCwgNSwgNiwgN10sIDE1LCAwKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRXb3JsZCgpOiB2b2lkIHtcbiAgICB0aGlzLmdyYXNzVGlsZSA9IHRoaXMuYWRkLnRpbGVTcHJpdGUoV09STERfV0lEVEggLyAyLCBXT1JMRF9IRUlHSFQgLyAyLCAyODAwLCAyMDAwLCAnZ3Jhc3NfdGlsZScpO1xuICAgIHRoaXMuZ3Jhc3NUaWxlLnNldFRpbGVTY2FsZSgwLjI1LCAwLjI1KTtcbiAgICB0aGlzLmdyYXNzVGlsZS5zZXREZXB0aCgwKTtcblxuICAgIC8vIFdhcm0gZGlydCBwYXRocyBjb25uZWN0aW5nIEZhcm1ob3VzZSwgUXVlc3QgQm9hcmQsIFNob3AsIEZpZWxkcywgU2hpcHBpbmcgQmluICYgUG9uZFxuICAgIGNvbnN0IHBhdGhHID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBwYXRoRy5zZXREZXB0aCgxKTtcbiAgICBwYXRoRy5maWxsU3R5bGUoMHhkOGJjOGMsIDAuNzUpO1xuICAgIC8vIE1haW4gaG9yaXpvbnRhbCBwYXRoIGF0IHJvdyA0XG4gICAgcGF0aEcuZmlsbFJvdW5kZWRSZWN0KDIgKiBUSUxFX1NJWkUsIDQgKiBUSUxFX1NJWkUgKyA4LCAxNiAqIFRJTEVfU0laRSwgVElMRV9TSVpFIC0gMTYsIDEwKTtcbiAgICAvLyBQYXRoIHVwIHRvIEZhcm1ob3VzZSBkb29yXG4gICAgcGF0aEcuZmlsbFJvdW5kZWRSZWN0KDIgKiBUSUxFX1NJWkUgKyA2LCAzICogVElMRV9TSVpFLCBUSUxFX1NJWkUgLSAxMiwgVElMRV9TSVpFICsgMTIsIDgpO1xuICAgIC8vIFBhdGggdXAgdG8gUXVlc3QgQm9hcmRcbiAgICBwYXRoRy5maWxsUm91bmRlZFJlY3QoOC41ICogVElMRV9TSVpFIC0gMTYsIDMgKiBUSUxFX1NJWkUsIDM2LCBUSUxFX1NJWkUgKyAxMiwgOCk7XG4gICAgLy8gUGF0aCB1cCB0byBTaG9wIFN0YW5kXG4gICAgcGF0aEcuZmlsbFJvdW5kZWRSZWN0KDE1LjUgKiBUSUxFX1NJWkUgLSAxNiwgMyAqIFRJTEVfU0laRSwgMzYsIFRJTEVfU0laRSArIDEyLCA4KTtcbiAgICAvLyBDZW50cmFsIHZlcnRpY2FsIGxhbmUgYmV0d2VlbiBGaWVsZCAxIGFuZCBGaWVsZCAyIGRvd24gdG8gU2hpcHBpbmcgQmluXG4gICAgcGF0aEcuZmlsbFJvdW5kZWRSZWN0KDEwICogVElMRV9TSVpFICsgOCwgNCAqIFRJTEVfU0laRSArIDgsIDIgKiBUSUxFX1NJWkUgLSAxNiwgNiAqIFRJTEVfU0laRSwgOCk7XG5cbiAgICAvLyBEcmF3IEZpZWxkIDEgKFdlc3QgbWFpbiBmaWVsZClcbiAgICB0aGlzLmRyYXdGaWVsZEZyYW1lKEZJRUxEMV9DT0xfU1RBUlQsIEZJRUxEMV9ST1dfU1RBUlQsIEZJRUxEMV9DT0xTLCBGSUVMRDFfUk9XUywgMHhjNWE4NzIsIDB4N2U1YTM2KTtcbiAgICB0aGlzLmFkZFdvcmxkTGFiZWwoXG4gICAgICAoRklFTEQxX0NPTF9TVEFSVCArIEZJRUxEMV9DT0xTIC8gMikgKiBUSUxFX1NJWkUsXG4gICAgICAoRklFTEQxX1JPV19TVEFSVCArIEZJRUxEMV9ST1dTKSAqIFRJTEVfU0laRSArIDE4LFxuICAgICAgJ1x1ODk3Rlx1NzUzMCdcbiAgICApO1xuXG4gICAgLy8gRHJhdyBGaWVsZCAyIChFYXN0IGV4cGFuc2lvbiBmaWVsZClcbiAgICB0aGlzLmRyYXdGaWVsZEZyYW1lKEZJRUxEMl9DT0xfU1RBUlQsIEZJRUxEMl9ST1dfU1RBUlQsIEZJRUxEMl9DT0xTLCBGSUVMRDJfUk9XUywgMHhiY2E1NmQsIDB4N2E1OTM0KTtcbiAgICB0aGlzLmZpZWxkMlVubG9ja2VkTGFiZWwgPSB0aGlzLmFkZFdvcmxkTGFiZWwoXG4gICAgICAoRklFTEQyX0NPTF9TVEFSVCArIEZJRUxEMl9DT0xTIC8gMikgKiBUSUxFX1NJWkUsXG4gICAgICAoRklFTEQyX1JPV19TVEFSVCArIEZJRUxEMl9ST1dTKSAqIFRJTEVfU0laRSArIDE4LFxuICAgICAgJ1x1NEUxQ1x1NzUzMCdcbiAgICApO1xuXG4gICAgLy8gRmllbGQgMiBMb2NrIE92ZXJsYXkgJiBTaWducG9zdCAoc2hvd24gd2hpbGUgbG9ja2VkKVxuICAgIGNvbnN0IGYyWCA9IEZJRUxEMl9DT0xfU1RBUlQgKiBUSUxFX1NJWkU7XG4gICAgY29uc3QgZjJZID0gRklFTEQyX1JPV19TVEFSVCAqIFRJTEVfU0laRTtcbiAgICBjb25zdCBmMlcgPSBGSUVMRDJfQ09MUyAqIFRJTEVfU0laRTtcbiAgICBjb25zdCBmMkggPSBGSUVMRDJfUk9XUyAqIFRJTEVfU0laRTtcbiAgICB0aGlzLmZpZWxkMkxvY2tPdmVybGF5ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmZpZWxkMkxvY2tPdmVybGF5LnNldERlcHRoKDEyKTtcbiAgICB0aGlzLmZpZWxkMkxvY2tPdmVybGF5LmZpbGxTdHlsZSgweDUyMzkxZCwgMC4zMik7XG4gICAgdGhpcy5maWVsZDJMb2NrT3ZlcmxheS5maWxsUm91bmRlZFJlY3QoZjJYIC0gNCwgZjJZIC0gNCwgZjJXICsgOCwgZjJIICsgOCwgOCk7XG4gICAgdGhpcy5maWVsZDJMb2NrT3ZlcmxheS5saW5lU3R5bGUoMywgMHhmMmM5NmIsIDAuOSk7XG4gICAgdGhpcy5maWVsZDJMb2NrT3ZlcmxheS5zdHJva2VSb3VuZGVkUmVjdChmMlggLSA0LCBmMlkgLSA0LCBmMlcgKyA4LCBmMkggKyA4LCA4KTtcblxuICAgIHRoaXMuZmllbGQyTG9ja0xhYmVsID0gdGhpcy5hZGQudGV4dChcbiAgICAgIGYyWCArIGYyVyAvIDIsXG4gICAgICBmMlkgKyBmMkggLyAyLFxuICAgICAgYFx1RDgzRFx1REQxMiBcdTRFMUNcdTc1MzAgKzMwXFxuXHVEODNFXHVERTk5ICR7RklFTEQyX1VOTE9DS19DT1NUfWAsXG4gICAgICB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlNpbGtzY3JlZW5cIiwgXCJXZW5RdWFuWWkgWmVuIEhlaVwiLCBcIk1pY3Jvc29mdCBZYUhlaVwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgY29sb3I6ICcjZmZmNmRmJyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzU0MzExOGU2JyxcbiAgICAgICAgcGFkZGluZzogeyB4OiAxMiwgeTogOCB9LFxuICAgICAgfVxuICAgICk7XG4gICAgdGhpcy5maWVsZDJMb2NrTGFiZWwuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLmZpZWxkMkxvY2tMYWJlbC5zZXREZXB0aCgyMDUwKTtcblxuICAgIC8vIFdvb2RlbiBmZW5jZSBwZXJpbWV0ZXJcbiAgICBjb25zdCBmZW5jZVNjYWxlID0gMC4yMjtcbiAgICBjb25zdCBhZGRGZW5jZSA9IChjb2w6IG51bWJlciwgcm93OiBudW1iZXIpID0+IHtcbiAgICAgIGNvbnN0IGZ4ID0gKGNvbCArIDAuNSkgKiBUSUxFX1NJWkU7XG4gICAgICBjb25zdCBmeSA9IChyb3cgKyAwLjg1KSAqIFRJTEVfU0laRTtcbiAgICAgIGNvbnN0IGYgPSB0aGlzLmFkZC5pbWFnZShmeCwgZnksICdmZW5jZV9wb3N0Jykuc2V0T3JpZ2luKDAuNSwgMC45KS5zZXRTY2FsZShmZW5jZVNjYWxlKTtcbiAgICAgIGYuc2V0RGVwdGgoZnkpO1xuICAgICAgdGhpcy5vYnN0YWNsZXMucHVzaCh7IHg6IGNvbCAqIFRJTEVfU0laRSArIDYsIHk6IHJvdyAqIFRJTEVfU0laRSArIDEwLCB3OiBUSUxFX1NJWkUgLSAxMiwgaDogVElMRV9TSVpFIC0gMTQgfSk7XG4gICAgfTtcblxuICAgIGZvciAobGV0IGMgPSAxOyBjIDwgTUFQX0NPTFMgLSAxOyBjKyspIHtcbiAgICAgIGlmIChjID49IDQgJiYgYyA8PSAxNykgY29udGludWU7XG4gICAgICBhZGRGZW5jZShjLCBNQVBfUk9XUyAtIDEpO1xuICAgIH1cbiAgICBmb3IgKGxldCByID0gNDsgciA8IE1BUF9ST1dTIC0gMTsgcisrKSB7XG4gICAgICBhZGRGZW5jZSgwLCByKTtcbiAgICAgIGFkZEZlbmNlKE1BUF9DT0xTIC0gMSwgcik7XG4gICAgfVxuXG4gICAgLy8gQ296eSBPYWsgVHJlZXMgZnJhbWluZyBjb3JuZXJzICYgb3V0ZXIgbWVhZG93XG4gICAgY29uc3QgdHJlZVBvc2l0aW9uczogQXJyYXk8W251bWJlciwgbnVtYmVyXT4gPSBbXG4gICAgICBbMC45LCAxLjhdLFxuICAgICAgWzYuMSwgMS42XSxcbiAgICAgIFsxMi40LCAxLjZdLFxuICAgICAgWzIwLjYsIDIuMF0sXG4gICAgICBbMS4yLCAxMS44XSxcbiAgICAgIFsyMC42LCAxMi4xXSxcbiAgICAgIFstMS41LCA1LjJdLFxuICAgICAgWy0xLjMsIDkuOF0sXG4gICAgICBbMjMuNCwgNS4wXSxcbiAgICAgIFsyMy42LCAxMC4wXSxcbiAgICBdO1xuICAgIGZvciAoY29uc3QgW3RjLCB0cl0gb2YgdHJlZVBvc2l0aW9ucykge1xuICAgICAgY29uc3QgdHggPSB0YyAqIFRJTEVfU0laRTtcbiAgICAgIGNvbnN0IHR5ID0gdHIgKiBUSUxFX1NJWkU7XG4gICAgICBjb25zdCB0cmVlID0gdGhpcy5hZGQuaW1hZ2UodHgsIHR5LCAndHJlZV9vYWsnKS5zZXRPcmlnaW4oMC41LCAwLjkyKS5zZXRTY2FsZSgwLjI4KTtcbiAgICAgIHRyZWUuc2V0RGVwdGgodHkpO1xuICAgICAgaWYgKHRjID49IDAgJiYgdGMgPCBNQVBfQ09MUykge1xuICAgICAgICB0aGlzLm9ic3RhY2xlcy5wdXNoKHsgeDogdHggLSAyMiwgeTogdHkgLSAyOCwgdzogNDQsIGg6IDI4IH0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEZhcm1ob3VzZSAodG9wLWxlZnQpXG4gICAgY29uc3QgaG91c2VYID0gMi42ICogVElMRV9TSVpFO1xuICAgIGNvbnN0IGhvdXNlWSA9IDMuMiAqIFRJTEVfU0laRTtcbiAgICBjb25zdCBob3VzZSA9IHRoaXMuYWRkLmltYWdlKGhvdXNlWCwgaG91c2VZLCAnZmFybWhvdXNlJykuc2V0T3JpZ2luKDAuNSwgMC44OCkuc2V0U2NhbGUoMC4zNik7XG4gICAgaG91c2Uuc2V0RGVwdGgoaG91c2VZKTtcbiAgICB0aGlzLm9ic3RhY2xlcy5wdXNoKHsgeDogMS4yICogVElMRV9TSVpFLCB5OiAwLjkgKiBUSUxFX1NJWkUsIHc6IDIuOCAqIFRJTEVfU0laRSwgaDogMi4xICogVElMRV9TSVpFIH0pO1xuICAgIHRoaXMuYWRkV29ybGRMYWJlbChob3VzZVggKyA0NCwgaG91c2VZICsgMTIsICdcdTUxOUNcdTgyMEQnKTtcblxuICAgIC8vIFF1ZXN0IEJvYXJkICh0b3AtY2VudGVyKVxuICAgIGNvbnN0IGJvYXJkWCA9IDguOSAqIFRJTEVfU0laRTtcbiAgICBjb25zdCBib2FyZFkgPSAzLjE1ICogVElMRV9TSVpFO1xuICAgIGNvbnN0IGJvYXJkID0gdGhpcy5hZGQuaW1hZ2UoYm9hcmRYLCBib2FyZFksICdxdWVzdF9ib2FyZCcpLnNldE9yaWdpbigwLjUsIDAuOSkuc2V0U2NhbGUoMC4yNik7XG4gICAgYm9hcmQuc2V0RGVwdGgoYm9hcmRZKTtcbiAgICB0aGlzLm9ic3RhY2xlcy5wdXNoKHsgeDogOC4yICogVElMRV9TSVpFLCB5OiAyLjAgKiBUSUxFX1NJWkUsIHc6IDEuNCAqIFRJTEVfU0laRSwgaDogMS4xNSAqIFRJTEVfU0laRSB9KTtcbiAgICB0aGlzLmFkZFdvcmxkTGFiZWwoYm9hcmRYLCBib2FyZFkgLSA2NiwgJ1x1NEVGQlx1NTJBMVx1Njc3RicpO1xuXG4gICAgLy8gU2hvcCBTdGFuZCAodG9wLXJpZ2h0KVxuICAgIGNvbnN0IHNob3BYID0gMTUuOCAqIFRJTEVfU0laRTtcbiAgICBjb25zdCBzaG9wWSA9IDMuMTUgKiBUSUxFX1NJWkU7XG4gICAgY29uc3Qgc2hvcCA9IHRoaXMuYWRkLmltYWdlKHNob3BYLCBzaG9wWSwgJ3Nob3Bfc3RhbmQnKS5zZXRPcmlnaW4oMC41LCAwLjg4KS5zZXRTY2FsZSgwLjI5KTtcbiAgICBzaG9wLnNldERlcHRoKHNob3BZKTtcbiAgICB0aGlzLm9ic3RhY2xlcy5wdXNoKHsgeDogMTQuOCAqIFRJTEVfU0laRSwgeTogMS4zICogVElMRV9TSVpFLCB3OiAyLjAgKiBUSUxFX1NJWkUsIGg6IDEuNzUgKiBUSUxFX1NJWkUgfSk7XG4gICAgdGhpcy5hZGRXb3JsZExhYmVsKHNob3BYLCBzaG9wWSArIDE0LCAnXHU5NkM2XHU1RTAyJyk7XG5cbiAgICAvLyBTaGlwcGluZyBCaW4gKGNlbnRyYWwgcGF0aCBiZXR3ZWVuIEZpZWxkIDEgJiBGaWVsZCAyKVxuICAgIGNvbnN0IGJpblggPSAxMS4wICogVElMRV9TSVpFO1xuICAgIGNvbnN0IGJpblkgPSA2LjY1ICogVElMRV9TSVpFO1xuICAgIGNvbnN0IGJpbiA9IHRoaXMuYWRkLmltYWdlKGJpblgsIGJpblksICdzaGlwcGluZ19iaW4nKS5zZXRPcmlnaW4oMC41LCAwLjkpLnNldFNjYWxlKDAuMjMpO1xuICAgIGJpbi5zZXREZXB0aChiaW5ZKTtcbiAgICB0aGlzLm9ic3RhY2xlcy5wdXNoKHsgeDogMTAuNSAqIFRJTEVfU0laRSArIDQsIHk6IDYuMCAqIFRJTEVfU0laRSArIDgsIHc6IFRJTEVfU0laRSAtIDgsIGg6IFRJTEVfU0laRSAtIDEwIH0pO1xuICAgIHRoaXMuYWRkV29ybGRMYWJlbChiaW5YLCBiaW5ZIC0gNTYsICdcdTUxRkFcdThEMjdcdTdCQjEnKTtcblxuICAgIC8vIFN0b25lIFBvbmQgKGJvdHRvbS1yaWdodClcbiAgICBjb25zdCBwb25kWCA9IDE5LjMgKiBUSUxFX1NJWkU7XG4gICAgY29uc3QgcG9uZFkgPSA5LjggKiBUSUxFX1NJWkU7XG4gICAgY29uc3QgcG9uZCA9IHRoaXMuYWRkLmltYWdlKHBvbmRYLCBwb25kWSwgJ3BvbmQnKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldFNjYWxlKDAuMzgpO1xuICAgIHBvbmQuc2V0RGVwdGgocG9uZFkgLSAyMCk7XG4gICAgdGhpcy5vYnN0YWNsZXMucHVzaCh7IHg6IDE4LjAgKiBUSUxFX1NJWkUsIHk6IDguOSAqIFRJTEVfU0laRSwgdzogMi42ICogVElMRV9TSVpFLCBoOiAxLjggKiBUSUxFX1NJWkUgfSk7XG4gICAgdGhpcy5hZGRXb3JsZExhYmVsKHBvbmRYLCBwb25kWSArIDUyLCAnXHU2QzYwXHU1ODU4ICsyMCcpO1xuXG4gICAgLy8gVGFyZ2V0IFRpbGUgSGlnaGxpZ2h0IEN1cnNvclxuICAgIHRoaXMudGFyZ2V0Q3Vyc29yID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLnRhcmdldEN1cnNvci5zZXREZXB0aCgxNSk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdGaWVsZEZyYW1lKFxuICAgIGNvbFN0YXJ0OiBudW1iZXIsXG4gICAgcm93U3RhcnQ6IG51bWJlcixcbiAgICBjb2xzOiBudW1iZXIsXG4gICAgcm93czogbnVtYmVyLFxuICAgIGZpbGxIZXg6IG51bWJlcixcbiAgICBzdHJva2VIZXg6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBjb25zdCB4ID0gY29sU3RhcnQgKiBUSUxFX1NJWkU7XG4gICAgY29uc3QgeSA9IHJvd1N0YXJ0ICogVElMRV9TSVpFO1xuICAgIGNvbnN0IHcgPSBjb2xzICogVElMRV9TSVpFO1xuICAgIGNvbnN0IGggPSByb3dzICogVElMRV9TSVpFO1xuXG4gICAgY29uc3QgZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgZy5zZXREZXB0aCgyKTtcbiAgICBnLmZpbGxTdHlsZShmaWxsSGV4LCAwLjQ0KTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdCh4IC0gNiwgeSAtIDYsIHcgKyAxMiwgaCArIDEyLCA4KTtcbiAgICBnLmxpbmVTdHlsZSgyLCBzdHJva2VIZXgsIDAuNik7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdCh4IC0gNiwgeSAtIDYsIHcgKyAxMiwgaCArIDEyLCA4KTtcblxuICAgIGcubGluZVN0eWxlKDEsIHN0cm9rZUhleCwgMC4yNCk7XG4gICAgZm9yIChsZXQgYyA9IDE7IGMgPCBjb2xzOyBjKyspIHtcbiAgICAgIGcubGluZUJldHdlZW4oeCArIGMgKiBUSUxFX1NJWkUsIHksIHggKyBjICogVElMRV9TSVpFLCB5ICsgaCk7XG4gICAgfVxuICAgIGZvciAobGV0IHIgPSAxOyByIDwgcm93czsgcisrKSB7XG4gICAgICBnLmxpbmVCZXR3ZWVuKHgsIHkgKyByICogVElMRV9TSVpFLCB4ICsgdywgeSArIHIgKiBUSUxFX1NJWkUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3luY0ZpZWxkMkxvY2tWaXN1YWwoKTogdm9pZCB7XG4gICAgY29uc3QgdW5sb2NrZWQgPSB0aGlzLnNhdmVEYXRhLmZpZWxkMlVubG9ja2VkO1xuICAgIHRoaXMuZmllbGQyTG9ja092ZXJsYXkuc2V0VmlzaWJsZSghdW5sb2NrZWQpO1xuICAgIHRoaXMuZmllbGQyTG9ja0xhYmVsLnNldFZpc2libGUoIXVubG9ja2VkKTtcbiAgICB0aGlzLmZpZWxkMlVubG9ja2VkTGFiZWwuc2V0VmlzaWJsZSh1bmxvY2tlZCk7XG4gIH1cblxuICBwcml2YXRlIGFkZFdvcmxkTGFiZWwoeDogbnVtYmVyLCB5OiBudW1iZXIsIHRleHQ6IHN0cmluZyk6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0IHtcbiAgICBjb25zdCBsYWJlbCA9IHRoaXMuYWRkLnRleHQoeCwgeSwgdGV4dCwge1xuICAgICAgZm9udEZhbWlseTogJ1wiU2lsa3NjcmVlblwiLCBcIldlblF1YW5ZaSBaZW4gSGVpXCIsIFwiTWljcm9zb2Z0IFlhSGVpXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6ICcjZmJmNGUyJyxcbiAgICAgIGJhY2tncm91bmRDb2xvcjogJyM0YjJhMTRkZCcsXG4gICAgICBwYWRkaW5nOiB7IHg6IDgsIHk6IDQgfSxcbiAgICB9KTtcbiAgICBsYWJlbC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgIGxhYmVsLnNldERlcHRoKDIwMDApO1xuICAgIHJldHVybiBsYWJlbDtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlUGxheWVyKCk6IHZvaWQge1xuICAgIGNvbnN0IHN0YXJ0WCA9IDMuNSAqIFRJTEVfU0laRTtcbiAgICBjb25zdCBzdGFydFkgPSA0LjUgKiBUSUxFX1NJWkU7XG4gICAgdGhpcy5wbGF5ZXJTaGFkb3cgPSB0aGlzLmFkZC5lbGxpcHNlKHN0YXJ0WCwgc3RhcnRZIC0gMiwgMjYsIDEyLCAweDNiMjYxMiwgMC4zKTtcbiAgICB0aGlzLnBsYXllclNoYWRvdy5zZXREZXB0aChzdGFydFkgLSAxKTtcblxuICAgIHRoaXMucGxheWVyID0gdGhpcy5hZGQuc3ByaXRlKHN0YXJ0WCwgc3RhcnRZLCAnZmFybWVyX2Zyb250Jyk7XG4gICAgdGhpcy5wbGF5ZXIuc2V0T3JpZ2luKDAuNSwgMC45Nik7XG4gICAgdGhpcy5wbGF5ZXIuc2V0U2NhbGUoQkFTRV9GQVJNRVJfU0NBTEUpO1xuICAgIHRoaXMucGxheWVyLnNldERlcHRoKHN0YXJ0WSk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUFtYmllbnRQYXJ0aWNsZXMoKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyNDsgaSsrKSB7XG4gICAgICBjb25zdCByZWN0ID0gdGhpcy5hZGQucmVjdGFuZ2xlKFxuICAgICAgICBQaGFzZXIuTWF0aC5CZXR3ZWVuKDAsIFdPUkxEX1dJRFRIKSxcbiAgICAgICAgUGhhc2VyLk1hdGguQmV0d2VlbigwLCBXT1JMRF9IRUlHSFQpLFxuICAgICAgICA0LFxuICAgICAgICA0LFxuICAgICAgICAweGY3YjZjOCxcbiAgICAgICAgMC43NVxuICAgICAgKTtcbiAgICAgIHJlY3Quc2V0RGVwdGgoMjUwMCk7XG4gICAgICB0aGlzLmFtYmllbnRQYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHNwcml0ZTogcmVjdCxcbiAgICAgICAgdng6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtMTIsIDE2KSxcbiAgICAgICAgdnk6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigxMCwgMjQpLFxuICAgICAgICB3b2JibGU6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigwLjYsIDEuOCksXG4gICAgICAgIHBoYXNlOiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMCwgTWF0aC5QSSAqIDIpLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBhcHBseVNlYXNvblZpc3VhbHMoKTogdm9pZCB7XG4gICAgY29uc3Qgc2Vhc29uID0gU0VBU09OU1t0aGlzLnNhdmVEYXRhLnNlYXNvbkluZGV4XTtcbiAgICB0aGlzLmdyYXNzVGlsZS5zZXRUaW50KHNlYXNvbi5ncmFzc1RpbnQpO1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLmFtYmllbnRQYXJ0aWNsZXMpIHtcbiAgICAgIHAuc3ByaXRlLnNldEZpbGxTdHlsZShzZWFzb24ucGFydGljbGVDb2xvciwgc2Vhc29uLnBhcnRpY2xlS2luZCA9PT0gJ2ZpcmVmbHknID8gMC44NSA6IDAuNzIpO1xuICAgICAgaWYgKHNlYXNvbi5wYXJ0aWNsZUtpbmQgPT09ICdzbm93Jykge1xuICAgICAgICBwLnNwcml0ZS5zZXRTaXplKDQsIDQpO1xuICAgICAgfSBlbHNlIGlmIChzZWFzb24ucGFydGljbGVLaW5kID09PSAnZmlyZWZseScpIHtcbiAgICAgICAgcC5zcHJpdGUuc2V0U2l6ZSgzLCAzKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHAuc3ByaXRlLnNldFNpemUoNSwgMyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWJ1aWxkUGxvdHNGcm9tU2F2ZSgpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zb2lsU3ByaXRlcy52YWx1ZXMoKSkgcy5kZXN0cm95KCk7XG4gICAgZm9yIChjb25zdCBjIG9mIHRoaXMuY3JvcFNwcml0ZXMudmFsdWVzKCkpIGMuZGVzdHJveSgpO1xuICAgIHRoaXMuc29pbFNwcml0ZXMuY2xlYXIoKTtcbiAgICB0aGlzLmNyb3BTcHJpdGVzLmNsZWFyKCk7XG4gICAgdGhpcy5wbG90TWFwLmNsZWFyKCk7XG5cbiAgICBmb3IgKGNvbnN0IHBsb3Qgb2YgdGhpcy5zYXZlRGF0YS5wbG90cykge1xuICAgICAgY29uc3Qga2V5ID0gYCR7cGxvdC5jb2x9LCR7cGxvdC5yb3d9YDtcbiAgICAgIHRoaXMucGxvdE1hcC5zZXQoa2V5LCBwbG90KTtcbiAgICAgIHRoaXMuc3luY1Bsb3RWaXN1YWwocGxvdCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzeW5jUGxvdFZpc3VhbChwbG90OiBQbG90U3RhdGUpOiB2b2lkIHtcbiAgICBjb25zdCBrZXkgPSBgJHtwbG90LmNvbH0sJHtwbG90LnJvd31gO1xuICAgIGNvbnN0IGN4ID0gKHBsb3QuY29sICsgMC41KSAqIFRJTEVfU0laRTtcbiAgICBjb25zdCBjeSA9IChwbG90LnJvdyArIDAuNSkgKiBUSUxFX1NJWkU7XG5cbiAgICBjb25zdCBleGlzdGluZ1NvaWwgPSB0aGlzLnNvaWxTcHJpdGVzLmdldChrZXkpO1xuICAgIGlmIChwbG90LnRpbGxlZCkge1xuICAgICAgY29uc3QgdGV4ID0gcGxvdC53YXRlcmVkID8gJ3NvaWxfd2V0JyA6ICdzb2lsX2RyeSc7XG4gICAgICBpZiAoZXhpc3RpbmdTb2lsKSB7XG4gICAgICAgIGV4aXN0aW5nU29pbC5zZXRUZXh0dXJlKHRleCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCBpbWcgPSB0aGlzLmFkZC5pbWFnZShjeCwgY3ksIHRleCkuc2V0RGlzcGxheVNpemUoVElMRV9TSVpFIC0gMiwgVElMRV9TSVpFIC0gMikuc2V0RGVwdGgoMyk7XG4gICAgICAgIHRoaXMuc29pbFNwcml0ZXMuc2V0KGtleSwgaW1nKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKGV4aXN0aW5nU29pbCkge1xuICAgICAgZXhpc3RpbmdTb2lsLmRlc3Ryb3koKTtcbiAgICAgIHRoaXMuc29pbFNwcml0ZXMuZGVsZXRlKGtleSk7XG4gICAgfVxuXG4gICAgY29uc3QgZXhpc3RpbmdDcm9wID0gdGhpcy5jcm9wU3ByaXRlcy5nZXQoa2V5KTtcbiAgICBpZiAocGxvdC5jcm9wSWQpIHtcbiAgICAgIGNvbnN0IGRlZiA9IENST1BTW3Bsb3QuY3JvcElkXTtcbiAgICAgIGNvbnN0IHN0YWdlID0gdGhpcy5nZXRDcm9wU3RhZ2UocGxvdCk7XG4gICAgICBjb25zdCBmcmFtZSA9IGRlZi5yb3dJbmRleCAqIDQgKyBzdGFnZTtcbiAgICAgIGNvbnN0IGNyb3BZID0gKHBsb3Qucm93ICsgMC44OCkgKiBUSUxFX1NJWkU7XG4gICAgICBjb25zdCBjcm9wU2NhbGUgPSAwLjIxO1xuICAgICAgaWYgKGV4aXN0aW5nQ3JvcCkge1xuICAgICAgICBleGlzdGluZ0Nyb3Auc2V0VGV4dHVyZShkZWYuc2hlZXRLZXksIGZyYW1lKTtcbiAgICAgICAgZXhpc3RpbmdDcm9wLnNldFBvc2l0aW9uKGN4LCBjcm9wWSk7XG4gICAgICAgIGV4aXN0aW5nQ3JvcC5zZXREZXB0aChjcm9wWSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCBzcHIgPSB0aGlzLmFkZC5zcHJpdGUoY3gsIGNyb3BZLCBkZWYuc2hlZXRLZXksIGZyYW1lKS5zZXRPcmlnaW4oMC41LCAwLjkyKS5zZXRTY2FsZShjcm9wU2NhbGUpO1xuICAgICAgICBzcHIuc2V0RGVwdGgoY3JvcFkpO1xuICAgICAgICB0aGlzLmNyb3BTcHJpdGVzLnNldChrZXksIHNwcik7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChleGlzdGluZ0Nyb3ApIHtcbiAgICAgIGV4aXN0aW5nQ3JvcC5kZXN0cm95KCk7XG4gICAgICB0aGlzLmNyb3BTcHJpdGVzLmRlbGV0ZShrZXkpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZ2V0Q3JvcFN0YWdlKHBsb3Q6IFBsb3RTdGF0ZSk6IG51bWJlciB7XG4gICAgaWYgKCFwbG90LmNyb3BJZCkgcmV0dXJuIDA7XG4gICAgaWYgKHBsb3QucmVhZHkpIHJldHVybiAzO1xuICAgIGNvbnN0IGRlZiA9IENST1BTW3Bsb3QuY3JvcElkXTtcbiAgICBjb25zdCByYXRpbyA9IHBsb3QuZ3Jvd3RoRGF5cyAvIE1hdGgubWF4KDEsIGRlZi5ncm93dGhEYXlzKTtcbiAgICBpZiAocmF0aW8gPD0gMC4wMSkgcmV0dXJuIDA7XG4gICAgaWYgKHJhdGlvIDwgMC41NSkgcmV0dXJuIDE7XG4gICAgcmV0dXJuIDI7XG4gIH1cblxuICBwcml2YXRlIGJpbmRJbnB1dHMoKTogdm9pZCB7XG4gICAgY29uc3Qga2IgPSB0aGlzLmlucHV0LmtleWJvYXJkITtcbiAgICB0aGlzLmtleXMgPSB7XG4gICAgICB3OiBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlcpLFxuICAgICAgYToga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5BKSxcbiAgICAgIHM6IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuUyksXG4gICAgICBkOiBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkQpLFxuICAgICAgdXA6IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuVVApLFxuICAgICAgZG93bjoga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5ET1dOKSxcbiAgICAgIGxlZnQ6IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuTEVGVCksXG4gICAgICByaWdodDoga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5SSUdIVCksXG4gICAgICBzcGFjZToga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5TUEFDRSksXG4gICAgICBqOiBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkopLFxuICAgICAgZW50ZXI6IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRU5URVIpLFxuICAgICAgcToga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5RKSxcbiAgICAgIGU6IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRSksXG4gICAgICBiOiBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkIpLFxuICAgICAgdDoga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5UKSxcbiAgICAgIHRhYjoga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5UQUIpLFxuICAgICAgZXNjOiBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkVTQyksXG4gICAgfTtcblxuICAgIGtiLm9uKCdrZXlkb3duJywgKGV2OiBLZXlib2FyZEV2ZW50KSA9PiB7XG4gICAgICBpZiAoZXYua2V5ID49ICcxJyAmJiBldi5rZXkgPD0gJzknKSB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlblN0YXRlICE9PSAncGxheWluZycgfHwgdGhpcy51aS5pc01vZGFsT3BlbigpKSByZXR1cm47XG4gICAgICAgIHRoaXMuc2VsZWN0U2xvdChOdW1iZXIoZXYua2V5KSAtIDEpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoZXYua2V5ID09PSAnMCcpIHtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgIT09ICdwbGF5aW5nJyB8fCB0aGlzLnVpLmlzTW9kYWxPcGVuKCkpIHJldHVybjtcbiAgICAgICAgdGhpcy5zZWxlY3RTbG90KDkpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBrID0gZXYua2V5LnRvTG93ZXJDYXNlKCk7XG4gICAgICBpZiAoayA9PT0gJ3EnKSB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlblN0YXRlID09PSAncGxheWluZycgJiYgIXRoaXMudWkuaXNNb2RhbE9wZW4oKSkgdGhpcy5jeWNsZVNsb3QoLTEpO1xuICAgICAgfSBlbHNlIGlmIChrID09PSAnZScpIHtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgPT09ICdwbGF5aW5nJyAmJiAhdGhpcy51aS5pc01vZGFsT3BlbigpKSB0aGlzLmN5Y2xlU2xvdCgxKTtcbiAgICAgIH0gZWxzZSBpZiAoayA9PT0gJ2InIHx8IGV2LmtleSA9PT0gJ1RhYicpIHtcbiAgICAgICAgaWYgKGV2LmtleSA9PT0gJ1RhYicpIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlblN0YXRlID09PSAncGxheWluZycpIHRoaXMuc2V0U2hvcE9wZW4oIXRoaXMuc2hvcE9wZW4pO1xuICAgICAgfSBlbHNlIGlmIChrID09PSAndCcpIHtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgPT09ICdwbGF5aW5nJykgdGhpcy5zZXRRdWVzdHNPcGVuKCF0aGlzLnF1ZXN0T3Blbik7XG4gICAgICB9IGVsc2UgaWYgKGV2LmtleSA9PT0gJ0VzY2FwZScpIHtcbiAgICAgICAgaWYgKHRoaXMudWkuaXNNb2RhbE9wZW4oKSkge1xuICAgICAgICAgIHRoaXMuc2V0U2hvcE9wZW4oZmFsc2UpO1xuICAgICAgICAgIHRoaXMuc2V0UXVlc3RzT3BlbihmYWxzZSk7XG4gICAgICAgICAgdGhpcy51aS5jbG9zZU1vZGFscygpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCd3aGVlbCcsIChfcG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIsIF9nb3M6IHVua25vd24sIF9keDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMudWkuaXNNb2RhbE9wZW4oKSkgcmV0dXJuO1xuICAgICAgaWYgKGR5ID4gMCkgdGhpcy5jeWNsZVNsb3QoMSk7XG4gICAgICBlbHNlIGlmIChkeSA8IDApIHRoaXMuY3ljbGVTbG90KC0xKTtcbiAgICB9KTtcblxuICAgIGNvbnN0IHRyaWdnZXJBY3Rpb24gPSAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMudWkuaXNNb2RhbE9wZW4oKSB8fCB0aGlzLnNsZWVwaW5nKSByZXR1cm47XG4gICAgICBzb3VuZC51bmxvY2soKTtcbiAgICAgIHRoaXMucGVyZm9ybUFjdGlvbkF0RmFjaW5nKCk7XG4gICAgfTtcbiAgICB0aGlzLmtleXMuc3BhY2Uub24oJ2Rvd24nLCB0cmlnZ2VyQWN0aW9uKTtcbiAgICB0aGlzLmtleXMuai5vbignZG93bicsIHRyaWdnZXJBY3Rpb24pO1xuICAgIHRoaXMua2V5cy5lbnRlci5vbignZG93bicsIHRyaWdnZXJBY3Rpb24pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcm1vdmUnLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlblN0YXRlICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIGNvbnN0IHdvcmxkUHQgPSB0aGlzLmNhbWVyYXMubWFpbi5nZXRXb3JsZFBvaW50KHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgIGNvbnN0IGNvbCA9IE1hdGguZmxvb3Iod29ybGRQdC54IC8gVElMRV9TSVpFKTtcbiAgICAgIGNvbnN0IHJvdyA9IE1hdGguZmxvb3Iod29ybGRQdC55IC8gVElMRV9TSVpFKTtcbiAgICAgIGlmIChjb2wgPj0gMCAmJiBjb2wgPCBNQVBfQ09MUyAmJiByb3cgPj0gMCAmJiByb3cgPCBNQVBfUk9XUykge1xuICAgICAgICB0aGlzLmhvdmVyVGlsZSA9IHsgY29sLCByb3cgfTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuaG92ZXJUaWxlID0gbnVsbDtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMudWkuaXNNb2RhbE9wZW4oKSB8fCB0aGlzLnNsZWVwaW5nKSByZXR1cm47XG4gICAgICBzb3VuZC51bmxvY2soKTtcblxuICAgICAgY29uc3Qgd29ybGRQdCA9IHRoaXMuY2FtZXJhcy5tYWluLmdldFdvcmxkUG9pbnQocG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgICAgY29uc3QgY29sID0gTWF0aC5mbG9vcih3b3JsZFB0LnggLyBUSUxFX1NJWkUpO1xuICAgICAgY29uc3Qgcm93ID0gTWF0aC5mbG9vcih3b3JsZFB0LnkgLyBUSUxFX1NJWkUpO1xuICAgICAgaWYgKGNvbCA8IDAgfHwgY29sID49IE1BUF9DT0xTIHx8IHJvdyA8IDAgfHwgcm93ID49IE1BUF9ST1dTKSByZXR1cm47XG5cbiAgICAgIC8vIERpcmVjdCBjbGljayBvbiBGYXJtaG91c2VcbiAgICAgIGlmIChjb2wgPj0gMSAmJiBjb2wgPD0gMyAmJiByb3cgPj0gMSAmJiByb3cgPD0gMykge1xuICAgICAgICB0aGlzLm1vdmVUYXJnZXQgPSB7IHg6IDIuNSAqIFRJTEVfU0laRSwgeTogMy42ICogVElMRV9TSVpFLCBhY3RUaWxlOiB7IGNvbDogMiwgcm93OiAyIH0gfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgLy8gRGlyZWN0IGNsaWNrIG9uIFF1ZXN0IEJvYXJkXG4gICAgICBpZiAoY29sID49IDggJiYgY29sIDw9IDkgJiYgcm93ID49IDEgJiYgcm93IDw9IDMpIHtcbiAgICAgICAgdGhpcy5zZXRRdWVzdHNPcGVuKHRydWUpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICAvLyBEaXJlY3QgY2xpY2sgb24gU2hvcCBTdGFuZFxuICAgICAgaWYgKGNvbCA+PSAxNCAmJiBjb2wgPD0gMTYgJiYgcm93ID49IDEgJiYgcm93IDw9IDMpIHtcbiAgICAgICAgdGhpcy5zZXRTaG9wT3Blbih0cnVlKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgLy8gRGlyZWN0IGNsaWNrIG9uIGxvY2tlZCBGaWVsZCAyXG4gICAgICBjb25zdCBjbGlja2VkUGxvdCA9IHRoaXMucGxvdE1hcC5nZXQoYCR7Y29sfSwke3Jvd31gKTtcbiAgICAgIGlmIChjbGlja2VkUGxvdCAmJiBjbGlja2VkUGxvdC5maWVsZElkID09PSAyICYmICF0aGlzLnNhdmVEYXRhLmZpZWxkMlVubG9ja2VkKSB7XG4gICAgICAgIHRoaXMudHJ5VW5sb2NrRmllbGQyKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgY29uc3QgcFRpbGVYID0gTWF0aC5mbG9vcih0aGlzLnBsYXllci54IC8gVElMRV9TSVpFKTtcbiAgICAgIGNvbnN0IHBUaWxlWSA9IE1hdGguZmxvb3IoKHRoaXMucGxheWVyLnkgLSA4KSAvIFRJTEVfU0laRSk7XG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChjb2wgLSBwVGlsZVgsIHJvdyAtIHBUaWxlWSk7XG5cbiAgICAgIGlmIChkaXN0IDw9IDEuNzUpIHtcbiAgICAgICAgdGhpcy5mYWNlVG93YXJkVGlsZShjb2wsIHJvdyk7XG4gICAgICAgIHRoaXMucGVyZm9ybUFjdGlvbk9uVGlsZShjb2wsIHJvdyk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLm1vdmVUYXJnZXQgPSB7XG4gICAgICAgICAgeDogUGhhc2VyLk1hdGguQ2xhbXAoKGNvbCArIDAuNSkgKiBUSUxFX1NJWkUsIFRJTEVfU0laRSwgV09STERfV0lEVEggLSBUSUxFX1NJWkUpLFxuICAgICAgICAgIHk6IFBoYXNlci5NYXRoLkNsYW1wKChyb3cgKyAwLjUpICogVElMRV9TSVpFLCBUSUxFX1NJWkUsIFdPUkxEX0hFSUdIVCAtIFRJTEVfU0laRSksXG4gICAgICAgICAgYWN0VGlsZTogeyBjb2wsIHJvdyB9LFxuICAgICAgICB9O1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kVWlFdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy51aS5yZW1vdmVBbGxMaXN0ZW5lcnMoKTtcblxuICAgIHRoaXMudWkub24oJ3N0YXJ0TmV3JywgKCkgPT4ge1xuICAgICAgdGhpcy5zYXZlRGF0YSA9IGNyZWF0ZURlZmF1bHRTYXZlKCk7XG4gICAgICBjbGVhckZhcm1TYXZlKCk7XG4gICAgICB0aGlzLnJlYnVpbGRQbG90c0Zyb21TYXZlKCk7XG4gICAgICB0aGlzLnN5bmNGaWVsZDJMb2NrVmlzdWFsKCk7XG4gICAgICB0aGlzLmFwcGx5U2Vhc29uVmlzdWFscygpO1xuICAgICAgdGhpcy5zdGFydFBsYXlpbmcoKTtcbiAgICAgIHRoaXMudWkuc2hvd1RvYXN0KCdcdTY2NjhcdTk3MzJcdTVDMEZcdTUxOUNcdTVFODQnLCAxODAwLCAnYXNzZXRzL3Nwcml0ZXMvaWNvbnMvdWlfc3ByaW5nLnBuZycpO1xuICAgIH0pO1xuXG4gICAgdGhpcy51aS5vbignc3RhcnRDb250aW51ZScsICgpID0+IHtcbiAgICAgIHRoaXMuc3RhcnRQbGF5aW5nKCk7XG4gICAgICB0aGlzLnVpLnNob3dUb2FzdCgnXHU2QjIyXHU4RkNFXHU1NkRFXHU2NzY1JywgMTYwMCwgU0VBU09OU1t0aGlzLnNhdmVEYXRhLnNlYXNvbkluZGV4XS5pY29uKTtcbiAgICB9KTtcblxuICAgIHRoaXMudWkub24oJ3NlbGVjdFNsb3QnLCAoaWR4KSA9PiB7XG4gICAgICB0aGlzLnNlbGVjdFNsb3QoaWR4KTtcbiAgICB9KTtcblxuICAgIHRoaXMudWkub24oJ29wZW5TaG9wJywgKG9wZW4pID0+IHtcbiAgICAgIHRoaXMuc2V0U2hvcE9wZW4ob3Blbik7XG4gICAgfSk7XG5cbiAgICB0aGlzLnVpLm9uKCdvcGVuUXVlc3RzJywgKG9wZW4pID0+IHtcbiAgICAgIHRoaXMuc2V0UXVlc3RzT3BlbihvcGVuKTtcbiAgICB9KTtcblxuICAgIHRoaXMudWkub24oJ2J1eVNlZWQnLCAoY3JvcElkKSA9PiB7XG4gICAgICBjb25zdCBkZWYgPSBDUk9QU1tjcm9wSWRdO1xuICAgICAgaWYgKHRoaXMuc2F2ZURhdGEuZ29sZCA8IGRlZi5zZWVkUHJpY2UpIHtcbiAgICAgICAgc291bmQucGxheVNmeCgnd2FybicpO1xuICAgICAgICB0aGlzLnVpLnNob3dUb2FzdCgnXHU5MUQxXHU1RTAxXHU0RTBEXHU4REIzJywgMTgwMCwgJ2Fzc2V0cy9zcHJpdGVzL2ljb25zL2NvaW4ucG5nJyk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIHRoaXMuc2F2ZURhdGEuZ29sZCAtPSBkZWYuc2VlZFByaWNlO1xuICAgICAgdGhpcy5zYXZlRGF0YS5zZWVkc1tjcm9wSWRdID0gKHRoaXMuc2F2ZURhdGEuc2VlZHNbY3JvcElkXSA/PyAwKSArIDE7XG4gICAgICBjb25zdCBjdXJyZW50U2Vhc29uID0gU0VBU09OU1t0aGlzLnNhdmVEYXRhLnNlYXNvbkluZGV4XS5pZDtcbiAgICAgIGlmIChkZWYuc2Vhc29ucy5pbmNsdWRlcyhjdXJyZW50U2Vhc29uKSkge1xuICAgICAgICB0aGlzLnNhdmVEYXRhLnByZWZlcnJlZFNlZWRJZCA9IGNyb3BJZDtcbiAgICAgIH1cbiAgICAgIHNvdW5kLnBsYXlTZngoJ2NvaW4nKTtcbiAgICAgIHNhdmVGYXJtU3RhdGUodGhpcy5zYXZlRGF0YSk7XG4gICAgICB0aGlzLnVpLnN5bmNTdGF0ZSh0aGlzLnNhdmVEYXRhLCB0aGlzLnNlbGVjdGVkU2xvdCk7XG4gICAgICB0aGlzLnVpLnNob3dUb2FzdChgJHtkZWYuc2hvcnROYW1lfSArMWAsIDE2MDAsIGRlZi5pY29uKTtcbiAgICB9KTtcblxuICAgIHRoaXMudWkub24oJ2J1eVRvb2xVcGdyYWRlJywgKHRvb2wpID0+IHtcbiAgICAgIGNvbnN0IHByaWNlID0gMTgwO1xuICAgICAgaWYgKHRoaXMuc2F2ZURhdGEuZ29sZCA8IHByaWNlKSB7XG4gICAgICAgIHNvdW5kLnBsYXlTZngoJ3dhcm4nKTtcbiAgICAgICAgdGhpcy51aS5zaG93VG9hc3QoJ1x1OTFEMVx1NUUwMVx1NEUwRFx1OERCMycsIDE4MDAsICdhc3NldHMvc3ByaXRlcy9pY29ucy9jb2luLnBuZycpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodG9vbCA9PT0gJ2hvZScgJiYgdGhpcy5zYXZlRGF0YS5ob2VMZXZlbCA9PT0gMSkge1xuICAgICAgICB0aGlzLnNhdmVEYXRhLmdvbGQgLT0gcHJpY2U7XG4gICAgICAgIHRoaXMuc2F2ZURhdGEuaG9lTGV2ZWwgPSAyO1xuICAgICAgICB0aGlzLnVpLnNob3dUb2FzdCgnXHU5NERDXHU5NTA0IFx1MDBENzMnLCAyMDAwLCAnYXNzZXRzL3Nwcml0ZXMvaWNvbnMvaG9lX2NvcHBlci5wbmcnKTtcbiAgICAgIH0gZWxzZSBpZiAodG9vbCA9PT0gJ3dhdGVyJyAmJiB0aGlzLnNhdmVEYXRhLndhdGVyTGV2ZWwgPT09IDEpIHtcbiAgICAgICAgdGhpcy5zYXZlRGF0YS5nb2xkIC09IHByaWNlO1xuICAgICAgICB0aGlzLnNhdmVEYXRhLndhdGVyTGV2ZWwgPSAyO1xuICAgICAgICB0aGlzLnVpLnNob3dUb2FzdCgnXHU5NERDXHU1OEY2IFx1MDBENzMnLCAyMDAwLCAnYXNzZXRzL3Nwcml0ZXMvaWNvbnMvd2F0ZXJfY29wcGVyLnBuZycpO1xuICAgICAgfVxuICAgICAgc291bmQucGxheVNmeCgnY29pbicpO1xuICAgICAgc2F2ZUZhcm1TdGF0ZSh0aGlzLnNhdmVEYXRhKTtcbiAgICAgIHRoaXMudWkuc3luY1N0YXRlKHRoaXMuc2F2ZURhdGEsIHRoaXMuc2VsZWN0ZWRTbG90KTtcbiAgICB9KTtcblxuICAgIHRoaXMudWkub24oJ3VubG9ja0ZpZWxkMicsICgpID0+IHtcbiAgICAgIHRoaXMudHJ5VW5sb2NrRmllbGQyKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnVpLm9uKCdzZWxsQ3JvcCcsIChjcm9wSWQpID0+IHtcbiAgICAgIGNvbnN0IGNvdW50ID0gdGhpcy5zYXZlRGF0YS5oYXJ2ZXN0ZWRbY3JvcElkXSA/PyAwO1xuICAgICAgaWYgKGNvdW50IDw9IDApIHJldHVybjtcbiAgICAgIGNvbnN0IGVhcm5lZCA9IENST1BTW2Nyb3BJZF0uc2VsbFByaWNlICogY291bnQ7XG4gICAgICB0aGlzLnNhdmVEYXRhLmdvbGQgKz0gZWFybmVkO1xuICAgICAgdGhpcy5zYXZlRGF0YS50b3RhbEVhcm5lZCArPSBlYXJuZWQ7XG4gICAgICBkZWxldGUgdGhpcy5zYXZlRGF0YS5oYXJ2ZXN0ZWRbY3JvcElkXTtcbiAgICAgIHNvdW5kLnBsYXlTZngoJ2NvaW4nKTtcbiAgICAgIHNhdmVGYXJtU3RhdGUodGhpcy5zYXZlRGF0YSk7XG4gICAgICB0aGlzLmNsYW1wU2VsZWN0ZWRTbG90KCk7XG4gICAgICB0aGlzLnVpLnN5bmNTdGF0ZSh0aGlzLnNhdmVEYXRhLCB0aGlzLnNlbGVjdGVkU2xvdCk7XG4gICAgICB0aGlzLnVpLnNob3dUb2FzdChgKyR7ZWFybmVkfWAsIDE4MDAsICdhc3NldHMvc3ByaXRlcy9pY29ucy9jb2luLnBuZycpO1xuICAgIH0pO1xuXG4gICAgdGhpcy51aS5vbignc2VsbEFsbCcsICgpID0+IHtcbiAgICAgIHRoaXMuc2VsbEFsbEhhcnZlc3RlZCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy51aS5vbignZGVsaXZlclF1ZXN0JywgKHF1ZXN0SWQpID0+IHtcbiAgICAgIHRoaXMuZGVsaXZlclF1ZXN0Q3JvcHMocXVlc3RJZCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnVpLm9uKCdjbGFpbVF1ZXN0JywgKHF1ZXN0SWQpID0+IHtcbiAgICAgIHRoaXMuY2xhaW1RdWVzdFJld2FyZChxdWVzdElkKTtcbiAgICB9KTtcblxuICAgIHRoaXMudWkub24oJ3NsZWVwJywgKCkgPT4ge1xuICAgICAgdGhpcy5zbGVlcE5leHREYXkoKTtcbiAgICB9KTtcblxuICAgIHRoaXMudWkub24oJ3RvZ2dsZU11dGUnLCAoKSA9PiB7XG4gICAgICBjb25zdCBtdXRlZCA9IHNvdW5kLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMudWkuc2V0TXV0ZUJ1dHRvbihtdXRlZCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHN0YXJ0UGxheWluZygpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlblN0YXRlID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMudWkuc2hvd1RpdGxlKGZhbHNlKTtcbiAgICB0aGlzLnVpLnN5bmNTdGF0ZSh0aGlzLnNhdmVEYXRhLCB0aGlzLnNlbGVjdGVkU2xvdCk7XG4gICAgc2V0VG91Y2hHYW1lcGFkKHRydWUpO1xuICAgIHNvdW5kLnVubG9jaygpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXRTaG9wT3BlbihvcGVuOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5zaG9wT3BlbiA9IG9wZW47XG4gICAgaWYgKG9wZW4pIHRoaXMucXVlc3RPcGVuID0gZmFsc2U7XG4gICAgdGhpcy51aS5zZXRTaG9wT3BlbihvcGVuKTtcbiAgICBzZXRUb3VjaEdhbWVwYWQoIW9wZW4gJiYgIXRoaXMucXVlc3RPcGVuICYmIHRoaXMuc2NyZWVuU3RhdGUgPT09ICdwbGF5aW5nJyk7XG4gIH1cblxuICBwcml2YXRlIHNldFF1ZXN0c09wZW4ob3BlbjogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMucXVlc3RPcGVuID0gb3BlbjtcbiAgICBpZiAob3BlbikgdGhpcy5zaG9wT3BlbiA9IGZhbHNlO1xuICAgIHRoaXMudWkuc2V0UXVlc3RzT3BlbihvcGVuKTtcbiAgICBzZXRUb3VjaEdhbWVwYWQoIW9wZW4gJiYgIXRoaXMuc2hvcE9wZW4gJiYgdGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ3BsYXlpbmcnKTtcbiAgfVxuXG4gIHByaXZhdGUgc2VsZWN0U2xvdChpZHg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGl0ZW1zID0gYnVpbGRIb3RiYXJJdGVtcyh0aGlzLnNhdmVEYXRhKTtcbiAgICBpZiAoaWR4IDwgMCB8fCBpZHggPj0gaXRlbXMubGVuZ3RoKSByZXR1cm47XG4gICAgdGhpcy5zZWxlY3RlZFNsb3QgPSBpZHg7XG4gICAgY29uc3QgaXRlbSA9IGl0ZW1zW2lkeF07XG4gICAgaWYgKGl0ZW0gJiYgaXRlbS5raW5kID09PSAnc2VlZCcpIHtcbiAgICAgIHRoaXMuc2F2ZURhdGEucHJlZmVycmVkU2VlZElkID0gaXRlbS5jcm9wSWQ7XG4gICAgfVxuICAgIHRoaXMudWkuc3luY1N0YXRlKHRoaXMuc2F2ZURhdGEsIHRoaXMuc2VsZWN0ZWRTbG90KTtcbiAgfVxuXG4gIHByaXZhdGUgY3ljbGVTbG90KGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBpdGVtcyA9IGJ1aWxkSG90YmFySXRlbXModGhpcy5zYXZlRGF0YSk7XG4gICAgaWYgKGl0ZW1zLmxlbmd0aCA9PT0gMCkgcmV0dXJuO1xuICAgIHRoaXMuc2VsZWN0ZWRTbG90ID0gKHRoaXMuc2VsZWN0ZWRTbG90ICsgZGVsdGEgKyBpdGVtcy5sZW5ndGgpICUgaXRlbXMubGVuZ3RoO1xuICAgIGNvbnN0IGl0ZW0gPSBpdGVtc1t0aGlzLnNlbGVjdGVkU2xvdF07XG4gICAgaWYgKGl0ZW0gJiYgaXRlbS5raW5kID09PSAnc2VlZCcpIHtcbiAgICAgIHRoaXMuc2F2ZURhdGEucHJlZmVycmVkU2VlZElkID0gaXRlbS5jcm9wSWQ7XG4gICAgfVxuICAgIHNvdW5kLnBsYXlTZngoJ2NsaWNrJywgMC40NSk7XG4gICAgdGhpcy51aS5zeW5jU3RhdGUodGhpcy5zYXZlRGF0YSwgdGhpcy5zZWxlY3RlZFNsb3QpO1xuICB9XG5cbiAgcHJpdmF0ZSBjbGFtcFNlbGVjdGVkU2xvdCgpOiB2b2lkIHtcbiAgICBjb25zdCBpdGVtcyA9IGJ1aWxkSG90YmFySXRlbXModGhpcy5zYXZlRGF0YSk7XG4gICAgaWYgKHRoaXMuc2VsZWN0ZWRTbG90ID49IGl0ZW1zLmxlbmd0aCkge1xuICAgICAgdGhpcy5zZWxlY3RlZFNsb3QgPSBNYXRoLm1heCgwLCBpdGVtcy5sZW5ndGggLSAxKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdHJ5VW5sb2NrRmllbGQyKCk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNhdmVEYXRhLmZpZWxkMlVubG9ja2VkKSByZXR1cm4gdHJ1ZTtcbiAgICBpZiAodGhpcy5zYXZlRGF0YS5nb2xkIDwgRklFTEQyX1VOTE9DS19DT1NUKSB7XG4gICAgICBzb3VuZC5wbGF5U2Z4KCd3YXJuJyk7XG4gICAgICB0aGlzLnVpLnNob3dUb2FzdChgJHt0aGlzLnNhdmVEYXRhLmdvbGR9LyR7RklFTEQyX1VOTE9DS19DT1NUfWAsIDE4MDAsICdhc3NldHMvc3ByaXRlcy9pY29ucy9jb2luLnBuZycpO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cbiAgICB0aGlzLnNhdmVEYXRhLmdvbGQgLT0gRklFTEQyX1VOTE9DS19DT1NUO1xuICAgIHRoaXMuc2F2ZURhdGEuZmllbGQyVW5sb2NrZWQgPSB0cnVlO1xuICAgIHRoaXMuc3luY0ZpZWxkMkxvY2tWaXN1YWwoKTtcbiAgICBzb3VuZC5wbGF5U2Z4KCdjb2luJyk7XG4gICAgY29uc3QgY3ggPSAoRklFTEQyX0NPTF9TVEFSVCArIEZJRUxEMl9DT0xTIC8gMikgKiBUSUxFX1NJWkU7XG4gICAgY29uc3QgY3kgPSAoRklFTEQyX1JPV19TVEFSVCArIEZJRUxEMl9ST1dTIC8gMikgKiBUSUxFX1NJWkU7XG4gICAgdGhpcy5zcGF3bkJ1cnN0KGN4LCBjeSwgMHhmN2QyNTksIDE4KTtcbiAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KGN4LCBjeSAtIDE2LCAnXHU0RTFDXHU3NTMwICszMCcsICcjZmZmNmRmJyk7XG4gICAgc2F2ZUZhcm1TdGF0ZSh0aGlzLnNhdmVEYXRhKTtcbiAgICB0aGlzLnVpLnN5bmNTdGF0ZSh0aGlzLnNhdmVEYXRhLCB0aGlzLnNlbGVjdGVkU2xvdCk7XG4gICAgdGhpcy51aS5zaG93VG9hc3QoJ1x1NEUxQ1x1NzUzMCArMzAnLCAyMjAwLCAnYXNzZXRzL3Nwcml0ZXMvaWNvbnMvdWlfZmllbGQucG5nJyk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwcml2YXRlIGRlbGl2ZXJRdWVzdENyb3BzKHF1ZXN0SWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IHF1ZXN0ID0gUVVFU1RTLmZpbmQoKHEpID0+IHEuaWQgPT09IHF1ZXN0SWQpO1xuICAgIGlmICghcXVlc3QgfHwgcXVlc3Qua2luZCAhPT0gJ2RlbGl2ZXJfY3JvcHMnIHx8IHRoaXMuc2F2ZURhdGEuY29tcGxldGVkUXVlc3RzLmluY2x1ZGVzKHF1ZXN0SWQpKSByZXR1cm47XG5cbiAgICBjb25zdCBhbHJlYWR5ID0gdGhpcy5zYXZlRGF0YS5xdWVzdERlbGl2ZXJlZFtxdWVzdElkXSA/PyAwO1xuICAgIGNvbnN0IG5lZWRlZCA9IE1hdGgubWF4KDAsIHF1ZXN0LnRhcmdldCAtIGFscmVhZHkpO1xuICAgIGlmIChuZWVkZWQgPD0gMCkge1xuICAgICAgdGhpcy5jbGFpbVF1ZXN0UmV3YXJkKHF1ZXN0SWQpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IGJhZ0NvdW50ID0gZ2V0VG90YWxIYXJ2ZXN0ZWRJbkJhZyh0aGlzLnNhdmVEYXRhKTtcbiAgICBpZiAoYmFnQ291bnQgPD0gMCkge1xuICAgICAgc291bmQucGxheVNmeCgnd2FybicpO1xuICAgICAgdGhpcy51aS5zaG93VG9hc3QoJ1x1NjVFMFx1NEY1Q1x1NzI2OScsIDE2MDAsICdhc3NldHMvc3ByaXRlcy9pY29ucy9iYXNrZXQucG5nJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gRGVsaXZlciBjaGVhcGVzdCBoYXJ2ZXN0ZWQgY3JvcHMgZmlyc3Qgc28gdGhlIHBsYXllciBrZWVwcyBwcmljaWVyIGNyb3BzIGlmIGRlc2lyZWRcbiAgICBjb25zdCBvd25lZENyb3BzID0gQ1JPUF9PUkRFUi5maWx0ZXIoKGlkKSA9PiAodGhpcy5zYXZlRGF0YS5oYXJ2ZXN0ZWRbaWRdID8/IDApID4gMCkuc29ydChcbiAgICAgIChhLCBiKSA9PiBDUk9QU1thXS5zZWxsUHJpY2UgLSBDUk9QU1tiXS5zZWxsUHJpY2VcbiAgICApO1xuXG4gICAgbGV0IGRlbGl2ZXJlZE5vdyA9IDA7XG4gICAgZm9yIChjb25zdCBjcm9wSWQgb2Ygb3duZWRDcm9wcykge1xuICAgICAgaWYgKGRlbGl2ZXJlZE5vdyA+PSBuZWVkZWQpIGJyZWFrO1xuICAgICAgY29uc3QgaGF2ZSA9IHRoaXMuc2F2ZURhdGEuaGFydmVzdGVkW2Nyb3BJZF0gPz8gMDtcbiAgICAgIGNvbnN0IHRha2UgPSBNYXRoLm1pbihoYXZlLCBuZWVkZWQgLSBkZWxpdmVyZWROb3cpO1xuICAgICAgaWYgKHRha2UgPiAwKSB7XG4gICAgICAgIGNvbnN0IGxlZnQgPSBoYXZlIC0gdGFrZTtcbiAgICAgICAgaWYgKGxlZnQgPD0gMCkgZGVsZXRlIHRoaXMuc2F2ZURhdGEuaGFydmVzdGVkW2Nyb3BJZF07XG4gICAgICAgIGVsc2UgdGhpcy5zYXZlRGF0YS5oYXJ2ZXN0ZWRbY3JvcElkXSA9IGxlZnQ7XG4gICAgICAgIGRlbGl2ZXJlZE5vdyArPSB0YWtlO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmIChkZWxpdmVyZWROb3cgPD0gMCkgcmV0dXJuO1xuICAgIHRoaXMuc2F2ZURhdGEucXVlc3REZWxpdmVyZWRbcXVlc3RJZF0gPSBhbHJlYWR5ICsgZGVsaXZlcmVkTm93O1xuICAgIHRoaXMuY2xhbXBTZWxlY3RlZFNsb3QoKTtcbiAgICBzb3VuZC5wbGF5U2Z4KCdoYXJ2ZXN0Jyk7XG4gICAgc2F2ZUZhcm1TdGF0ZSh0aGlzLnNhdmVEYXRhKTtcbiAgICB0aGlzLnVpLnN5bmNTdGF0ZSh0aGlzLnNhdmVEYXRhLCB0aGlzLnNlbGVjdGVkU2xvdCk7XG5cbiAgICBpZiAodGhpcy5zYXZlRGF0YS5xdWVzdERlbGl2ZXJlZFtxdWVzdElkXSA+PSBxdWVzdC50YXJnZXQpIHtcbiAgICAgIHRoaXMuY2xhaW1RdWVzdFJld2FyZChxdWVzdElkKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy51aS5zaG93VG9hc3QoXG4gICAgICAgIGAke3RoaXMuc2F2ZURhdGEucXVlc3REZWxpdmVyZWRbcXVlc3RJZF19LyR7cXVlc3QudGFyZ2V0fWAsXG4gICAgICAgIDE4MDAsXG4gICAgICAgICdhc3NldHMvc3ByaXRlcy9pY29ucy9iYXNrZXQucG5nJ1xuICAgICAgKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNsYWltUXVlc3RSZXdhcmQocXVlc3RJZDogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgcXVlc3QgPSBRVUVTVFMuZmluZCgocSkgPT4gcS5pZCA9PT0gcXVlc3RJZCk7XG4gICAgaWYgKCFxdWVzdCB8fCB0aGlzLnNhdmVEYXRhLmNvbXBsZXRlZFF1ZXN0cy5pbmNsdWRlcyhxdWVzdElkKSkgcmV0dXJuO1xuICAgIGNvbnN0IHByb2cgPSBnZXRRdWVzdFByb2dyZXNzKHRoaXMuc2F2ZURhdGEsIHF1ZXN0KTtcbiAgICBpZiAocHJvZyA8IHF1ZXN0LnRhcmdldCkge1xuICAgICAgc291bmQucGxheVNmeCgnd2FybicpO1xuICAgICAgdGhpcy51aS5zaG93VG9hc3QoYCR7cHJvZ30vJHtxdWVzdC50YXJnZXR9YCwgMTYwMCwgJ2Fzc2V0cy9zcHJpdGVzL2ljb25zL3VpX3F1ZXN0LnBuZycpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMuc2F2ZURhdGEuY29tcGxldGVkUXVlc3RzLnB1c2gocXVlc3RJZCk7XG4gICAgaWYgKHF1ZXN0LnJld2FyZEdvbGQgPiAwKSB7XG4gICAgICB0aGlzLnNhdmVEYXRhLmdvbGQgKz0gcXVlc3QucmV3YXJkR29sZDtcbiAgICAgIHRoaXMuc2F2ZURhdGEudG90YWxFYXJuZWQgKz0gcXVlc3QucmV3YXJkR29sZDtcbiAgICB9XG4gICAgaWYgKHF1ZXN0LnJld2FyZFNlZWRzKSB7XG4gICAgICBjb25zdCB7IGNyb3BJZCwgY291bnQgfSA9IHF1ZXN0LnJld2FyZFNlZWRzO1xuICAgICAgdGhpcy5zYXZlRGF0YS5zZWVkc1tjcm9wSWRdID0gKHRoaXMuc2F2ZURhdGEuc2VlZHNbY3JvcElkXSA/PyAwKSArIGNvdW50O1xuICAgIH1cbiAgICBpZiAocXVlc3QucmV3YXJkTWF4U3RhbWluYSkge1xuICAgICAgdGhpcy5zYXZlRGF0YS5tYXhTdGFtaW5hICs9IHF1ZXN0LnJld2FyZE1heFN0YW1pbmE7XG4gICAgICB0aGlzLnNhdmVEYXRhLnN0YW1pbmEgPSBNYXRoLm1pbihcbiAgICAgICAgdGhpcy5zYXZlRGF0YS5tYXhTdGFtaW5hLFxuICAgICAgICB0aGlzLnNhdmVEYXRhLnN0YW1pbmEgKyBxdWVzdC5yZXdhcmRNYXhTdGFtaW5hXG4gICAgICApO1xuICAgIH1cblxuICAgIHNvdW5kLnBsYXlTZngoJ2NvaW4nKTtcbiAgICB0aGlzLnNwYXduQnVyc3QodGhpcy5wbGF5ZXIueCwgdGhpcy5wbGF5ZXIueSAtIDI0LCAweGY3ZDI1OSwgMTYpO1xuICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQodGhpcy5wbGF5ZXIueCwgdGhpcy5wbGF5ZXIueSAtIDQ4LCBgKyR7cXVlc3QucmV3YXJkR29sZH1gLCAnI2ZmZTQ3YScpO1xuICAgIHNhdmVGYXJtU3RhdGUodGhpcy5zYXZlRGF0YSk7XG4gICAgdGhpcy51aS5zeW5jU3RhdGUodGhpcy5zYXZlRGF0YSwgdGhpcy5zZWxlY3RlZFNsb3QpO1xuICAgIHRoaXMudWkuc2hvd1RvYXN0KGArJHtxdWVzdC5yZXdhcmRHb2xkfWAsIDIwMDAsICdhc3NldHMvc3ByaXRlcy9pY29ucy91aV9naWZ0LnBuZycpO1xuICB9XG5cbiAgcHJpdmF0ZSBmYWNlVG93YXJkVGlsZShjb2w6IG51bWJlciwgcm93OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkeCA9IChjb2wgKyAwLjUpICogVElMRV9TSVpFIC0gdGhpcy5wbGF5ZXIueDtcbiAgICBjb25zdCBkeSA9IChyb3cgKyAwLjUpICogVElMRV9TSVpFIC0gKHRoaXMucGxheWVyLnkgLSA4KTtcbiAgICBpZiAoTWF0aC5hYnMoZHgpID4gTWF0aC5hYnMoZHkpKSB7XG4gICAgICB0aGlzLnBsYXllckRpciA9IGR4ID49IDAgPyAncmlnaHQnIDogJ2xlZnQnO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnBsYXllckRpciA9IGR5ID49IDAgPyAnZG93bicgOiAndXAnO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZ2V0RmFjaW5nVGlsZSgpOiB7IGNvbDogbnVtYmVyOyByb3c6IG51bWJlciB9IHtcbiAgICBjb25zdCBiYXNlQ29sID0gTWF0aC5mbG9vcih0aGlzLnBsYXllci54IC8gVElMRV9TSVpFKTtcbiAgICBjb25zdCBiYXNlUm93ID0gTWF0aC5mbG9vcigodGhpcy5wbGF5ZXIueSAtIDgpIC8gVElMRV9TSVpFKTtcbiAgICBzd2l0Y2ggKHRoaXMucGxheWVyRGlyKSB7XG4gICAgICBjYXNlICdsZWZ0JzpcbiAgICAgICAgcmV0dXJuIHsgY29sOiBiYXNlQ29sIC0gMSwgcm93OiBiYXNlUm93IH07XG4gICAgICBjYXNlICdyaWdodCc6XG4gICAgICAgIHJldHVybiB7IGNvbDogYmFzZUNvbCArIDEsIHJvdzogYmFzZVJvdyB9O1xuICAgICAgY2FzZSAndXAnOlxuICAgICAgICByZXR1cm4geyBjb2w6IGJhc2VDb2wsIHJvdzogYmFzZVJvdyAtIDEgfTtcbiAgICAgIGNhc2UgJ2Rvd24nOlxuICAgICAgZGVmYXVsdDpcbiAgICAgICAgcmV0dXJuIHsgY29sOiBiYXNlQ29sLCByb3c6IGJhc2VSb3cgKyAxIH07XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZXNvbHZlS2V5Ym9hcmRUYXJnZXRUaWxlKCk6IHsgY29sOiBudW1iZXI7IHJvdzogbnVtYmVyIH0ge1xuICAgIGNvbnN0IGZhY2luZyA9IHRoaXMuZ2V0RmFjaW5nVGlsZSgpO1xuICAgIGNvbnN0IHN0YW5kQ29sID0gTWF0aC5mbG9vcih0aGlzLnBsYXllci54IC8gVElMRV9TSVpFKTtcbiAgICBjb25zdCBzdGFuZFJvdyA9IE1hdGguZmxvb3IoKHRoaXMucGxheWVyLnkgLSA4KSAvIFRJTEVfU0laRSk7XG4gICAgY29uc3Qgc3RhbmRQbG90ID0gdGhpcy5wbG90TWFwLmdldChgJHtzdGFuZENvbH0sJHtzdGFuZFJvd31gKTtcbiAgICBjb25zdCBmYWNpbmdQbG90ID0gdGhpcy5wbG90TWFwLmdldChgJHtmYWNpbmcuY29sfSwke2ZhY2luZy5yb3d9YCk7XG5cbiAgICBpZiAoc3RhbmRQbG90ICYmIChzdGFuZFBsb3QuZmllbGRJZCA9PT0gMSB8fCB0aGlzLnNhdmVEYXRhLmZpZWxkMlVubG9ja2VkKSkge1xuICAgICAgY29uc3Qgc3RhbmRSZWFkeSA9IEJvb2xlYW4oc3RhbmRQbG90LmNyb3BJZCAmJiBzdGFuZFBsb3QucmVhZHkpO1xuICAgICAgY29uc3QgZmFjaW5nUmVhZHkgPSBCb29sZWFuKGZhY2luZ1Bsb3Q/LmNyb3BJZCAmJiBmYWNpbmdQbG90LnJlYWR5KTtcbiAgICAgIGlmIChzdGFuZFJlYWR5ICYmICFmYWNpbmdSZWFkeSkgcmV0dXJuIHsgY29sOiBzdGFuZENvbCwgcm93OiBzdGFuZFJvdyB9O1xuICAgICAgaWYgKCFmYWNpbmdQbG90KSByZXR1cm4geyBjb2w6IHN0YW5kQ29sLCByb3c6IHN0YW5kUm93IH07XG4gICAgfVxuICAgIHJldHVybiBmYWNpbmc7XG4gIH1cblxuICBwcml2YXRlIGdldFNtYXJ0U2VlZFRvUGxhbnQoKTogQ3JvcElkIHwgbnVsbCB7XG4gICAgY29uc3QgaXRlbXMgPSBidWlsZEhvdGJhckl0ZW1zKHRoaXMuc2F2ZURhdGEpO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGl0ZW1zW3RoaXMuc2VsZWN0ZWRTbG90XTtcbiAgICBpZiAoYWN0aXZlICYmIGFjdGl2ZS5raW5kID09PSAnc2VlZCcgJiYgKHRoaXMuc2F2ZURhdGEuc2VlZHNbYWN0aXZlLmNyb3BJZF0gPz8gMCkgPiAwKSB7XG4gICAgICByZXR1cm4gYWN0aXZlLmNyb3BJZDtcbiAgICB9XG4gICAgY29uc3Qgc2Vhc29uSWQgPSBTRUFTT05TW3RoaXMuc2F2ZURhdGEuc2Vhc29uSW5kZXhdLmlkO1xuICAgIGNvbnN0IHByZWYgPSB0aGlzLnNhdmVEYXRhLnByZWZlcnJlZFNlZWRJZDtcbiAgICBpZiAocHJlZiAmJiAodGhpcy5zYXZlRGF0YS5zZWVkc1twcmVmXSA/PyAwKSA+IDAgJiYgQ1JPUFNbcHJlZl0uc2Vhc29ucy5pbmNsdWRlcyhzZWFzb25JZCkpIHtcbiAgICAgIHJldHVybiBwcmVmO1xuICAgIH1cbiAgICBmb3IgKGNvbnN0IGNyb3BJZCBvZiBDUk9QX09SREVSKSB7XG4gICAgICBpZiAoKHRoaXMuc2F2ZURhdGEuc2VlZHNbY3JvcElkXSA/PyAwKSA+IDAgJiYgQ1JPUFNbY3JvcElkXS5zZWFzb25zLmluY2x1ZGVzKHNlYXNvbklkKSkge1xuICAgICAgICByZXR1cm4gY3JvcElkO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gbnVsbDtcbiAgfVxuXG4gIHByaXZhdGUgcGVyZm9ybUFjdGlvbkF0RmFjaW5nKCk6IHZvaWQge1xuICAgIGNvbnN0IHRhcmdldCA9IHRoaXMucmVzb2x2ZUtleWJvYXJkVGFyZ2V0VGlsZSgpO1xuICAgIHRoaXMucGVyZm9ybUFjdGlvbk9uVGlsZSh0YXJnZXQuY29sLCB0YXJnZXQucm93KTtcbiAgfVxuXG4gIHByaXZhdGUgcGVyZm9ybUFjdGlvbk9uVGlsZShjb2w6IG51bWJlciwgcm93OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5hY3Rpb25Mb2NrVGltZXIgPiAwKSByZXR1cm47XG5cbiAgICAvLyAxLiBJbnRlcmFjdGl2ZSBidWlsZGluZ3NcbiAgICBpZiAoY29sID49IDEgJiYgY29sIDw9IDMgJiYgcm93ID49IDEgJiYgcm93IDw9IDMpIHtcbiAgICAgIHRoaXMuc2xlZXBOZXh0RGF5KCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmIChjb2wgPj0gOCAmJiBjb2wgPD0gOSAmJiByb3cgPj0gMSAmJiByb3cgPD0gMykge1xuICAgICAgdGhpcy5zZXRRdWVzdHNPcGVuKHRydWUpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAoY29sID49IDE0ICYmIGNvbCA8PSAxNiAmJiByb3cgPj0gMSAmJiByb3cgPD0gMykge1xuICAgICAgdGhpcy5zZXRTaG9wT3Blbih0cnVlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKGNvbCA+PSAxMCAmJiBjb2wgPD0gMTEgJiYgcm93ID49IDUgJiYgcm93IDw9IDYpIHtcbiAgICAgIHRoaXMuaGFuZGxlU2hpcHBpbmdCaW4oKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKGNvbCA+PSAxOCAmJiBjb2wgPD0gMjAgJiYgcm93ID49IDggJiYgcm93IDw9IDEwKSB7XG4gICAgICBpZiAoIXRoaXMucG9uZERyYW5rVG9kYXkgJiYgdGhpcy5zYXZlRGF0YS5zdGFtaW5hIDwgdGhpcy5zYXZlRGF0YS5tYXhTdGFtaW5hKSB7XG4gICAgICAgIHRoaXMucG9uZERyYW5rVG9kYXkgPSB0cnVlO1xuICAgICAgICB0aGlzLnNhdmVEYXRhLnN0YW1pbmEgPSBNYXRoLm1pbih0aGlzLnNhdmVEYXRhLm1heFN0YW1pbmEsIHRoaXMuc2F2ZURhdGEuc3RhbWluYSArIFBPTkRfU1RBTUlOQV9SRVNUT1JFKTtcbiAgICAgICAgc291bmQucGxheVNmeCgnd2F0ZXInKTtcbiAgICAgICAgdGhpcy5zcGF3bkJ1cnN0KChjb2wgKyAwLjUpICogVElMRV9TSVpFLCAocm93ICsgMC41KSAqIFRJTEVfU0laRSwgMHg2ZGFlYzgsIDEwKTtcbiAgICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChcbiAgICAgICAgICB0aGlzLnBsYXllci54LFxuICAgICAgICAgIHRoaXMucGxheWVyLnkgLSA0NixcbiAgICAgICAgICBgKyR7UE9ORF9TVEFNSU5BX1JFU1RPUkV9YCxcbiAgICAgICAgICAnIzRiOWVjNCdcbiAgICAgICAgKTtcbiAgICAgICAgdGhpcy51aS5zeW5jU3RhdGUodGhpcy5zYXZlRGF0YSwgdGhpcy5zZWxlY3RlZFNsb3QpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy51aS5zaG93VG9hc3QoJ1x1NURGMlx1NTU5RFx1OEZDNycsIDE1MDAsICdhc3NldHMvc3ByaXRlcy9pY29ucy91aV93YXRlcl9kcm9wLnBuZycpO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIDIuIEZhcm0gcGxvdHMgKENvbnRleHQtc2Vuc2l0aXZlIFNtYXJ0IE9uZS1DbGljayBGYXJtaW5nISlcbiAgICBjb25zdCBwbG90ID0gdGhpcy5wbG90TWFwLmdldChgJHtjb2x9LCR7cm93fWApO1xuICAgIGlmICghcGxvdCkgcmV0dXJuO1xuXG4gICAgaWYgKHBsb3QuZmllbGRJZCA9PT0gMiAmJiAhdGhpcy5zYXZlRGF0YS5maWVsZDJVbmxvY2tlZCkge1xuICAgICAgdGhpcy50cnlVbmxvY2tGaWVsZDIoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBQcmlvcml0eSAxOiBNYXR1cmUgY3JvcCAtPiBIYXJ2ZXN0IGltbWVkaWF0ZWx5ICgwIHN0YW1pbmEpXG4gICAgaWYgKHBsb3QuY3JvcElkICYmIHBsb3QucmVhZHkpIHtcbiAgICAgIHRoaXMucGxheUFjdGlvbkFuaW0oKTtcbiAgICAgIHRoaXMuaGFydmVzdFBsb3QocGxvdCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3QgaXRlbXMgPSBidWlsZEhvdGJhckl0ZW1zKHRoaXMuc2F2ZURhdGEpO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGl0ZW1zW3RoaXMuc2VsZWN0ZWRTbG90XSA/PyBpdGVtc1swXTtcblxuICAgIC8vIFByaW9yaXR5IDI6IFVudGlsbGVkIHNvaWwgLT4gVGlsbCB3aXRoIHBsYXllcidzIEhvZVxuICAgIGlmICghcGxvdC50aWxsZWQpIHtcbiAgICAgIHRoaXMudXNlSG9lKGNvbCwgcm93LCB0aGlzLnNhdmVEYXRhLmhvZUxldmVsKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBQcmlvcml0eSAzOiBFeHBsaWNpdGx5IGhvbGRpbmcgV2F0ZXJpbmcgQ2FuIG9uIGVtcHR5IHVud2F0ZXJlZCB0aWxsZWQgc29pbCAtPiBXYXRlclxuICAgIGlmIChhY3RpdmUgJiYgYWN0aXZlLmtpbmQgPT09ICd0b29sJyAmJiBhY3RpdmUudG9vbElkID09PSAnd2F0ZXInICYmICFwbG90LmNyb3BJZCAmJiAhcGxvdC53YXRlcmVkKSB7XG4gICAgICB0aGlzLnVzZVdhdGVyKGNvbCwgcm93LCB0aGlzLnNhdmVEYXRhLndhdGVyTGV2ZWwpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIFByaW9yaXR5IDQ6IFRpbGxlZCAmIGVtcHR5IC0+IFBsYW50IHNlbGVjdGVkIChvciBzbWFydCBpbi1zZWFzb24pIHNlZWRcbiAgICBpZiAoIXBsb3QuY3JvcElkKSB7XG4gICAgICBjb25zdCBzZWVkSWQgPSB0aGlzLmdldFNtYXJ0U2VlZFRvUGxhbnQoKTtcbiAgICAgIGlmIChzZWVkSWQpIHtcbiAgICAgICAgdGhpcy5wbGFudFNlZWQocGxvdCwgc2VlZElkKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNvdW5kLnBsYXlTZngoJ3dhcm4nLCAwLjQ1KTtcbiAgICAgICAgdGhpcy51aS5zaG93VG9hc3QoJ1x1N0YzQVx1NzlDRCcsIDE4MDAsICdhc3NldHMvc3ByaXRlcy9pY29ucy9zZWVkLnBuZycpO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIFByaW9yaXR5IDU6IFBsYW50ZWQgJiB1bndhdGVyZWQgLT4gV2F0ZXIgaW1tZWRpYXRlbHlcbiAgICBpZiAoIXBsb3Qud2F0ZXJlZCkge1xuICAgICAgdGhpcy51c2VXYXRlcihjb2wsIHJvdywgdGhpcy5zYXZlRGF0YS53YXRlckxldmVsKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBQcmlvcml0eSA2OiBBbHJlYWR5IHdhdGVyZWQgZ3Jvd2luZyBjcm9wIC0+IEZyaWVuZGx5IHN0YXR1cyBmZWVkYmFja1xuICAgIGNvbnN0IGRlZiA9IENST1BTW3Bsb3QuY3JvcElkXTtcbiAgICB0aGlzLnVpLnNob3dUb2FzdChgJHtwbG90Lmdyb3d0aERheXN9LyR7ZGVmLmdyb3d0aERheXN9XHU1OTI5YCwgMTUwMCwgZGVmLmljb24pO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRMaW5lVGlsZXMoY29sOiBudW1iZXIsIHJvdzogbnVtYmVyLCBjb3VudDogbnVtYmVyKTogUGxvdFN0YXRlW10ge1xuICAgIGNvbnN0IG91dDogUGxvdFN0YXRlW10gPSBbXTtcbiAgICBjb25zdCBkYyA9IHRoaXMucGxheWVyRGlyID09PSAncmlnaHQnID8gMSA6IHRoaXMucGxheWVyRGlyID09PSAnbGVmdCcgPyAtMSA6IDA7XG4gICAgY29uc3QgZHIgPSB0aGlzLnBsYXllckRpciA9PT0gJ2Rvd24nID8gMSA6IHRoaXMucGxheWVyRGlyID09PSAndXAnID8gLTEgOiAwO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgcCA9IHRoaXMucGxvdE1hcC5nZXQoYCR7Y29sICsgZGMgKiBpfSwke3JvdyArIGRyICogaX1gKTtcbiAgICAgIGlmIChwICYmIChwLmZpZWxkSWQgPT09IDEgfHwgdGhpcy5zYXZlRGF0YS5maWVsZDJVbmxvY2tlZCkpIHtcbiAgICAgICAgb3V0LnB1c2gocCk7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBvdXQ7XG4gIH1cblxuICBwcml2YXRlIGNvbnN1bWVTdGFtaW5hKGNvc3Q6IG51bWJlcik6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNhdmVEYXRhLnN0YW1pbmEgPCBjb3N0KSB7XG4gICAgICBzb3VuZC5wbGF5U2Z4KCd3YXJuJyk7XG4gICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHRoaXMucGxheWVyLngsIHRoaXMucGxheWVyLnkgLSA0NiwgJ1x1NEY1M1x1NTI5QiAwJywgJyNkOTUzNGYnKTtcbiAgICAgIHRoaXMudWkuc2hvd1RvYXN0KCdcdTRGNTNcdTUyOUJcdTRFMERcdThEQjMnLCAxODAwLCAnYXNzZXRzL3Nwcml0ZXMvaWNvbnMvdWlfc3RhbWluYS5wbmcnKTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG4gICAgdGhpcy5zYXZlRGF0YS5zdGFtaW5hIC09IGNvc3Q7XG4gICAgaWYgKHRoaXMuc2F2ZURhdGEuc3RhbWluYSA8PSAxMCAmJiB0aGlzLnNhdmVEYXRhLnN0YW1pbmEgPiAwKSB7XG4gICAgICB0aGlzLnVpLnNob3dUb2FzdChgJHt0aGlzLnNhdmVEYXRhLnN0YW1pbmF9LyR7dGhpcy5zYXZlRGF0YS5tYXhTdGFtaW5hfWAsIDE2MDAsICdhc3NldHMvc3ByaXRlcy9pY29ucy91aV9zdGFtaW5hLnBuZycpO1xuICAgIH1cbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHByaXZhdGUgdXNlSG9lKGNvbDogbnVtYmVyLCByb3c6IG51bWJlciwgbGV2ZWw6IDEgfCAyKTogdm9pZCB7XG4gICAgY29uc3QgdGFyZ2V0cyA9IHRoaXMuZ2V0TGluZVRpbGVzKGNvbCwgcm93LCBsZXZlbCA9PT0gMiA/IDMgOiAxKS5maWx0ZXIoKHApID0+ICFwLnRpbGxlZCAmJiAhcC5jcm9wSWQpO1xuICAgIGlmICh0YXJnZXRzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgc291bmQucGxheVNmeCgnd2FybicsIDAuNCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmICghdGhpcy5jb25zdW1lU3RhbWluYShUSUxMX1NUQU1JTkFfQ09TVCkpIHJldHVybjtcblxuICAgIHRoaXMucGxheUFjdGlvbkFuaW0oKTtcbiAgICBzb3VuZC5wbGF5U2Z4KCd0aWxsJyk7XG4gICAgZm9yIChjb25zdCBwIG9mIHRhcmdldHMpIHtcbiAgICAgIHAudGlsbGVkID0gdHJ1ZTtcbiAgICAgIHAud2F0ZXJlZCA9IGZhbHNlO1xuICAgICAgdGhpcy5zeW5jUGxvdFZpc3VhbChwKTtcbiAgICAgIHRoaXMuc3Bhd25CdXJzdCgocC5jb2wgKyAwLjUpICogVElMRV9TSVpFLCAocC5yb3cgKyAwLjUpICogVElMRV9TSVpFLCAweDljNmU0NCwgNyk7XG4gICAgfVxuICAgIHNhdmVGYXJtU3RhdGUodGhpcy5zYXZlRGF0YSk7XG4gICAgdGhpcy51aS5zeW5jU3RhdGUodGhpcy5zYXZlRGF0YSwgdGhpcy5zZWxlY3RlZFNsb3QpO1xuICB9XG5cbiAgcHJpdmF0ZSB1c2VXYXRlcihjb2w6IG51bWJlciwgcm93OiBudW1iZXIsIGxldmVsOiAxIHwgMik6IHZvaWQge1xuICAgIGNvbnN0IHRhcmdldHMgPSB0aGlzLmdldExpbmVUaWxlcyhjb2wsIHJvdywgbGV2ZWwgPT09IDIgPyAzIDogMSkuZmlsdGVyKChwKSA9PiBwLnRpbGxlZCAmJiAhcC53YXRlcmVkKTtcbiAgICBpZiAodGFyZ2V0cy5sZW5ndGggPT09IDApIHtcbiAgICAgIHNvdW5kLnBsYXlTZngoJ3dhcm4nLCAwLjQpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAoIXRoaXMuY29uc3VtZVN0YW1pbmEoV0FURVJfU1RBTUlOQV9DT1NUKSkgcmV0dXJuO1xuXG4gICAgdGhpcy5wbGF5QWN0aW9uQW5pbSgpO1xuICAgIHNvdW5kLnBsYXlTZngoJ3dhdGVyJyk7XG4gICAgZm9yIChjb25zdCBwIG9mIHRhcmdldHMpIHtcbiAgICAgIHAud2F0ZXJlZCA9IHRydWU7XG4gICAgICB0aGlzLnN5bmNQbG90VmlzdWFsKHApO1xuICAgICAgdGhpcy5zcGF3bkJ1cnN0KChwLmNvbCArIDAuNSkgKiBUSUxFX1NJWkUsIChwLnJvdyArIDAuNSkgKiBUSUxFX1NJWkUsIDB4NjJiNGU1LCA4KTtcbiAgICB9XG4gICAgc2F2ZUZhcm1TdGF0ZSh0aGlzLnNhdmVEYXRhKTtcbiAgICB0aGlzLnVpLnN5bmNTdGF0ZSh0aGlzLnNhdmVEYXRhLCB0aGlzLnNlbGVjdGVkU2xvdCk7XG4gIH1cblxuICBwcml2YXRlIHBsYW50U2VlZChwbG90OiBQbG90U3RhdGUsIGNyb3BJZDogQ3JvcElkKTogdm9pZCB7XG4gICAgY29uc3QgZGVmID0gQ1JPUFNbY3JvcElkXTtcbiAgICBjb25zdCBjdXJyZW50U2Vhc29uID0gU0VBU09OU1t0aGlzLnNhdmVEYXRhLnNlYXNvbkluZGV4XTtcbiAgICBpZiAoIWRlZi5zZWFzb25zLmluY2x1ZGVzKGN1cnJlbnRTZWFzb24uaWQpKSB7XG4gICAgICBzb3VuZC5wbGF5U2Z4KCd3YXJuJyk7XG4gICAgICBjb25zdCBhbGxvd2VkID0gZGVmLnNlYXNvbnMubWFwKChzKSA9PiBTRUFTT05TLmZpbmQoKHgpID0+IHguaWQgPT09IHMpIS5uYW1lKS5qb2luKCcvJyk7XG4gICAgICB0aGlzLnVpLnNob3dUb2FzdChgXHU5NjUwJHthbGxvd2VkfVx1NUI2M2AsIDE4MDAsIGRlZi5pY29uKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKCFwbG90LnRpbGxlZCB8fCBwbG90LmNyb3BJZCkgcmV0dXJuO1xuICAgIGNvbnN0IG93bmVkID0gdGhpcy5zYXZlRGF0YS5zZWVkc1tjcm9wSWRdID8/IDA7XG4gICAgaWYgKG93bmVkIDw9IDApIHJldHVybjtcblxuICAgIHRoaXMucGxheUFjdGlvbkFuaW0oKTtcbiAgICB0aGlzLnNhdmVEYXRhLnNlZWRzW2Nyb3BJZF0gPSBvd25lZCAtIDE7XG4gICAgaWYgKCh0aGlzLnNhdmVEYXRhLnNlZWRzW2Nyb3BJZF0gPz8gMCkgPD0gMCkge1xuICAgICAgZGVsZXRlIHRoaXMuc2F2ZURhdGEuc2VlZHNbY3JvcElkXTtcbiAgICB9XG4gICAgcGxvdC5jcm9wSWQgPSBjcm9wSWQ7XG4gICAgcGxvdC5ncm93dGhEYXlzID0gMDtcbiAgICBwbG90LnJlYWR5ID0gZmFsc2U7XG5cbiAgICBzb3VuZC5wbGF5U2Z4KCdwbGFudCcpO1xuICAgIHRoaXMuc3luY1Bsb3RWaXN1YWwocGxvdCk7XG4gICAgdGhpcy5zcGF3bkJ1cnN0KChwbG90LmNvbCArIDAuNSkgKiBUSUxFX1NJWkUsIChwbG90LnJvdyArIDAuNSkgKiBUSUxFX1NJWkUsIDB4ODljNDY2LCA2KTtcbiAgICB0aGlzLmNsYW1wU2VsZWN0ZWRTbG90KCk7XG4gICAgc2F2ZUZhcm1TdGF0ZSh0aGlzLnNhdmVEYXRhKTtcbiAgICB0aGlzLnVpLnN5bmNTdGF0ZSh0aGlzLnNhdmVEYXRhLCB0aGlzLnNlbGVjdGVkU2xvdCk7XG4gIH1cblxuICBwcml2YXRlIGhhcnZlc3RQbG90KHBsb3Q6IFBsb3RTdGF0ZSk6IHZvaWQge1xuICAgIGlmICghcGxvdC5jcm9wSWQgfHwgIXBsb3QucmVhZHkpIHJldHVybjtcbiAgICBjb25zdCBkZWYgPSBDUk9QU1twbG90LmNyb3BJZF07XG4gICAgdGhpcy5zYXZlRGF0YS5oYXJ2ZXN0ZWRbcGxvdC5jcm9wSWRdID0gKHRoaXMuc2F2ZURhdGEuaGFydmVzdGVkW3Bsb3QuY3JvcElkXSA/PyAwKSArIDE7XG4gICAgdGhpcy5zYXZlRGF0YS50b3RhbEhhcnZlc3RlZCArPSAxO1xuXG4gICAgaWYgKGRlZi5yZWdyb3dEYXlzKSB7XG4gICAgICBwbG90LnJlYWR5ID0gZmFsc2U7XG4gICAgICBwbG90Lmdyb3d0aERheXMgPSBNYXRoLm1heCgxLCBkZWYuZ3Jvd3RoRGF5cyAtIGRlZi5yZWdyb3dEYXlzKTtcbiAgICB9IGVsc2Uge1xuICAgICAgcGxvdC5jcm9wSWQgPSBudWxsO1xuICAgICAgcGxvdC5ncm93dGhEYXlzID0gMDtcbiAgICAgIHBsb3QucmVhZHkgPSBmYWxzZTtcbiAgICB9XG5cbiAgICBzb3VuZC5wbGF5U2Z4KCdoYXJ2ZXN0Jyk7XG4gICAgY29uc3QgcHggPSAocGxvdC5jb2wgKyAwLjUpICogVElMRV9TSVpFO1xuICAgIGNvbnN0IHB5ID0gKHBsb3Qucm93ICsgMC41KSAqIFRJTEVfU0laRTtcbiAgICB0aGlzLnNwYXduQnVyc3QocHgsIHB5LCAweGY3ZDI1OSwgMTApO1xuICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQocHgsIHB5IC0gMTgsIGArMSAke2RlZi5zaG9ydE5hbWV9YCwgJyNmZmY2ZGYnKTtcbiAgICB0aGlzLnN5bmNQbG90VmlzdWFsKHBsb3QpO1xuICAgIHNhdmVGYXJtU3RhdGUodGhpcy5zYXZlRGF0YSk7XG4gICAgdGhpcy51aS5zeW5jU3RhdGUodGhpcy5zYXZlRGF0YSwgdGhpcy5zZWxlY3RlZFNsb3QpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVTaGlwcGluZ0JpbigpOiB2b2lkIHtcbiAgICBjb25zdCBpdGVtcyA9IGJ1aWxkSG90YmFySXRlbXModGhpcy5zYXZlRGF0YSk7XG4gICAgY29uc3QgYWN0aXZlID0gaXRlbXNbdGhpcy5zZWxlY3RlZFNsb3RdO1xuICAgIGlmIChhY3RpdmUgJiYgYWN0aXZlLmtpbmQgPT09ICdjcm9wJykge1xuICAgICAgY29uc3QgY3JvcElkID0gYWN0aXZlLmNyb3BJZDtcbiAgICAgIGNvbnN0IGNvdW50ID0gdGhpcy5zYXZlRGF0YS5oYXJ2ZXN0ZWRbY3JvcElkXSA/PyAwO1xuICAgICAgaWYgKGNvdW50ID4gMCkge1xuICAgICAgICBjb25zdCBlYXJuZWQgPSBDUk9QU1tjcm9wSWRdLnNlbGxQcmljZSAqIGNvdW50O1xuICAgICAgICB0aGlzLnNhdmVEYXRhLmdvbGQgKz0gZWFybmVkO1xuICAgICAgICB0aGlzLnNhdmVEYXRhLnRvdGFsRWFybmVkICs9IGVhcm5lZDtcbiAgICAgICAgZGVsZXRlIHRoaXMuc2F2ZURhdGEuaGFydmVzdGVkW2Nyb3BJZF07XG4gICAgICAgIHNvdW5kLnBsYXlTZngoJ2NvaW4nKTtcbiAgICAgICAgdGhpcy5zcGF3bkJ1cnN0KDExLjAgKiBUSUxFX1NJWkUsIDYuNCAqIFRJTEVfU0laRSwgMHhmN2QyNTksIDEyKTtcbiAgICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dCgxMS4wICogVElMRV9TSVpFLCA2LjAgKiBUSUxFX1NJWkUsIGArJHtlYXJuZWR9YCwgJyNmZmQ5NjYnKTtcbiAgICAgICAgdGhpcy5jbGFtcFNlbGVjdGVkU2xvdCgpO1xuICAgICAgICBzYXZlRmFybVN0YXRlKHRoaXMuc2F2ZURhdGEpO1xuICAgICAgICB0aGlzLnVpLnN5bmNTdGF0ZSh0aGlzLnNhdmVEYXRhLCB0aGlzLnNlbGVjdGVkU2xvdCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy5zZWxsQWxsSGFydmVzdGVkKCk7XG4gIH1cblxuICBwcml2YXRlIHNlbGxBbGxIYXJ2ZXN0ZWQoKTogdm9pZCB7XG4gICAgbGV0IHRvdGFsID0gMDtcbiAgICBsZXQgdG90YWxDb3VudCA9IDA7XG4gICAgZm9yIChjb25zdCBbY3JvcElkLCBjb3VudF0gb2YgT2JqZWN0LmVudHJpZXModGhpcy5zYXZlRGF0YS5oYXJ2ZXN0ZWQpIGFzIEFycmF5PFtDcm9wSWQsIG51bWJlcl0+KSB7XG4gICAgICBpZiAoY291bnQgPiAwKSB7XG4gICAgICAgIHRvdGFsICs9IENST1BTW2Nyb3BJZF0uc2VsbFByaWNlICogY291bnQ7XG4gICAgICAgIHRvdGFsQ291bnQgKz0gY291bnQ7XG4gICAgICB9XG4gICAgfVxuICAgIGlmICh0b3RhbCA9PT0gMCkge1xuICAgICAgc291bmQucGxheVNmeCgnd2FybicsIDAuNCk7XG4gICAgICB0aGlzLnVpLnNob3dUb2FzdCgnXHU2NUUwXHU0RjVDXHU3MjY5JywgMTUwMCwgJ2Fzc2V0cy9zcHJpdGVzL2ljb25zL2Jhc2tldC5wbmcnKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy5zYXZlRGF0YS5oYXJ2ZXN0ZWQgPSB7fTtcbiAgICB0aGlzLnNhdmVEYXRhLmdvbGQgKz0gdG90YWw7XG4gICAgdGhpcy5zYXZlRGF0YS50b3RhbEVhcm5lZCArPSB0b3RhbDtcbiAgICBzb3VuZC5wbGF5U2Z4KCdjb2luJyk7XG4gICAgdGhpcy5zcGF3bkJ1cnN0KDExLjAgKiBUSUxFX1NJWkUsIDYuNCAqIFRJTEVfU0laRSwgMHhmN2QyNTksIDE0KTtcbiAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHRoaXMucGxheWVyLngsIHRoaXMucGxheWVyLnkgLSA0MiwgYCske3RvdGFsfWAsICcjZmZkOTY2Jyk7XG4gICAgdGhpcy5jbGFtcFNlbGVjdGVkU2xvdCgpO1xuICAgIHNhdmVGYXJtU3RhdGUodGhpcy5zYXZlRGF0YSk7XG4gICAgdGhpcy51aS5zeW5jU3RhdGUodGhpcy5zYXZlRGF0YSwgdGhpcy5zZWxlY3RlZFNsb3QpO1xuICAgIHRoaXMudWkuc2hvd1RvYXN0KGBcdTAwRDcke3RvdGFsQ291bnR9ICArJHt0b3RhbH1gLCAyMDAwLCAnYXNzZXRzL3Nwcml0ZXMvaWNvbnMvY29pbi5wbmcnKTtcbiAgfVxuXG4gIHB1YmxpYyBzbGVlcE5leHREYXkoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2xlZXBpbmcgfHwgdGhpcy5zY3JlZW5TdGF0ZSAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgdGhpcy5zbGVlcGluZyA9IHRydWU7XG4gICAgdGhpcy5zZXRTaG9wT3BlbihmYWxzZSk7XG4gICAgdGhpcy5zZXRRdWVzdHNPcGVuKGZhbHNlKTtcbiAgICB0aGlzLnVpLmNsb3NlTW9kYWxzKCk7XG4gICAgc291bmQucGxheVNmeCgnc2xlZXAnKTtcblxuICAgIHRoaXMudWkuc2hvd1NsZWVwQ3VydGFpbih0cnVlLCAnYXNzZXRzL3Nwcml0ZXMvaWNvbnMvdWlfbW9vbi5wbmcnLCAnXHU0RjExXHU2MDZGJywgW1xuICAgICAgeyBpY29uOiAnYXNzZXRzL3Nwcml0ZXMvaWNvbnMvdWlfc3RhbWluYS5wbmcnLCB0ZXh0OiBgJHt0aGlzLnNhdmVEYXRhLm1heFN0YW1pbmF9YCB9LFxuICAgIF0pO1xuXG4gICAgd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKCF0aGlzLnNjZW5lPy5pc0FjdGl2ZSgpKSByZXR1cm47XG4gICAgICBjb25zdCBzdW1tYXJ5ID0gdGhpcy5hZHZhbmNlRGF5TG9naWMoKTtcbiAgICAgIGNvbnN0IG5ld1NlYXNvbiA9IFNFQVNPTlNbdGhpcy5zYXZlRGF0YS5zZWFzb25JbmRleF07XG4gICAgICBjb25zdCBjaGlwczogU2xlZXBTdW1tYXJ5Q2hpcFtdID0gW1xuICAgICAgICB7IGljb246ICdhc3NldHMvc3ByaXRlcy9pY29ucy91aV9zdGFtaW5hLnBuZycsIHRleHQ6IGAke3RoaXMuc2F2ZURhdGEuc3RhbWluYX0vJHt0aGlzLnNhdmVEYXRhLm1heFN0YW1pbmF9YCB9LFxuICAgICAgICB7IGljb246ICdhc3NldHMvc3ByaXRlcy9pY29ucy9jb2luLnBuZycsIHRleHQ6IGAke3RoaXMuc2F2ZURhdGEuZ29sZH1gIH0sXG4gICAgICBdO1xuICAgICAgaWYgKHN1bW1hcnkuZ3Jvd25Db3VudCA+IDApIHtcbiAgICAgICAgY2hpcHMucHVzaCh7IGljb246ICdhc3NldHMvc3ByaXRlcy9pY29ucy91aV9maWVsZC5wbmcnLCB0ZXh0OiBgKyR7c3VtbWFyeS5ncm93bkNvdW50fWAgfSk7XG4gICAgICB9XG4gICAgICBpZiAoc3VtbWFyeS5yZWFkeU5vd0NvdW50ID4gMCkge1xuICAgICAgICBjaGlwcy5wdXNoKHsgaWNvbjogJ2Fzc2V0cy9zcHJpdGVzL2ljb25zL3VpX2NoZWNrLnBuZycsIHRleHQ6IGAke3N1bW1hcnkucmVhZHlOb3dDb3VudH1gIH0pO1xuICAgICAgfVxuICAgICAgaWYgKHN1bW1hcnkucmVsaWVmQ3JvcCkge1xuICAgICAgICBjaGlwcy5wdXNoKHsgaWNvbjogJ2Fzc2V0cy9zcHJpdGVzL2ljb25zL3VpX2dpZnQucG5nJywgdGV4dDogJyszMCcgfSk7XG4gICAgICAgIGNoaXBzLnB1c2goeyBpY29uOiBDUk9QU1tzdW1tYXJ5LnJlbGllZkNyb3BdLmljb24sIHRleHQ6ICcrMycgfSk7XG4gICAgICB9XG5cbiAgICAgIHRoaXMudWkuc2hvd1NsZWVwQ3VydGFpbihcbiAgICAgICAgdHJ1ZSxcbiAgICAgICAgbmV3U2Vhc29uLmljb24sXG4gICAgICAgIGAke25ld1NlYXNvbi5uYW1lfSBcdTAwQjcgJHt0aGlzLnNhdmVEYXRhLmRheX0vJHtEQVlTX1BFUl9TRUFTT059YCxcbiAgICAgICAgY2hpcHNcbiAgICAgICk7XG5cbiAgICAgIHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgICAgaWYgKCF0aGlzLnNjZW5lPy5pc0FjdGl2ZSgpKSByZXR1cm47XG4gICAgICAgIHRoaXMudWkuc2hvd1NsZWVwQ3VydGFpbihmYWxzZSk7XG4gICAgICAgIHRoaXMuc2xlZXBpbmcgPSBmYWxzZTtcbiAgICAgIH0sIDY1MCk7XG4gICAgfSwgNTAwKTtcbiAgfVxuXG4gIHByaXZhdGUgYWR2YW5jZURheUxvZ2ljKCk6IHtcbiAgICBncm93bkNvdW50OiBudW1iZXI7XG4gICAgcmVhZHlOb3dDb3VudDogbnVtYmVyO1xuICAgIHdpdGhlcmVkQ291bnQ6IG51bWJlcjtcbiAgICByZWxpZWZDcm9wOiBDcm9wSWQgfCBudWxsO1xuICB9IHtcbiAgICBjb25zdCBwcmV2U2Vhc29uSW5kZXggPSB0aGlzLnNhdmVEYXRhLnNlYXNvbkluZGV4O1xuICAgIHRoaXMuc2F2ZURhdGEuZGF5ICs9IDE7XG4gICAgaWYgKHRoaXMuc2F2ZURhdGEuZGF5ID4gREFZU19QRVJfU0VBU09OKSB7XG4gICAgICB0aGlzLnNhdmVEYXRhLmRheSA9IDE7XG4gICAgICB0aGlzLnNhdmVEYXRhLnNlYXNvbkluZGV4ID0gKHRoaXMuc2F2ZURhdGEuc2Vhc29uSW5kZXggKyAxKSAlIFNFQVNPTlMubGVuZ3RoO1xuICAgICAgaWYgKHRoaXMuc2F2ZURhdGEuc2Vhc29uSW5kZXggPT09IDApIHtcbiAgICAgICAgdGhpcy5zYXZlRGF0YS55ZWFyICs9IDE7XG4gICAgICB9XG4gICAgfVxuXG4gICAgY29uc3QgbmV3U2Vhc29uID0gU0VBU09OU1t0aGlzLnNhdmVEYXRhLnNlYXNvbkluZGV4XTtcbiAgICBjb25zdCBzZWFzb25DaGFuZ2VkID0gdGhpcy5zYXZlRGF0YS5zZWFzb25JbmRleCAhPT0gcHJldlNlYXNvbkluZGV4O1xuICAgIGxldCBncm93bkNvdW50ID0gMDtcbiAgICBsZXQgcmVhZHlOb3dDb3VudCA9IDA7XG4gICAgbGV0IHdpdGhlcmVkQ291bnQgPSAwO1xuICAgIGxldCBwbGFudGVkQ291bnQgPSAwO1xuXG4gICAgZm9yIChjb25zdCBwbG90IG9mIHRoaXMuc2F2ZURhdGEucGxvdHMpIHtcbiAgICAgIGlmIChwbG90LmNyb3BJZCkge1xuICAgICAgICBjb25zdCBkZWYgPSBDUk9QU1twbG90LmNyb3BJZF07XG4gICAgICAgIGlmIChzZWFzb25DaGFuZ2VkICYmICFkZWYuc2Vhc29ucy5pbmNsdWRlcyhuZXdTZWFzb24uaWQpKSB7XG4gICAgICAgICAgcGxvdC5jcm9wSWQgPSBudWxsO1xuICAgICAgICAgIHBsb3QuZ3Jvd3RoRGF5cyA9IDA7XG4gICAgICAgICAgcGxvdC5yZWFkeSA9IGZhbHNlO1xuICAgICAgICAgIHdpdGhlcmVkQ291bnQrKztcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBpZiAocGxvdC53YXRlcmVkICYmICFwbG90LnJlYWR5KSB7XG4gICAgICAgICAgICBwbG90Lmdyb3d0aERheXMgKz0gMTtcbiAgICAgICAgICAgIGdyb3duQ291bnQrKztcbiAgICAgICAgICAgIGlmIChwbG90Lmdyb3d0aERheXMgPj0gZGVmLmdyb3d0aERheXMpIHtcbiAgICAgICAgICAgICAgcGxvdC5yZWFkeSA9IHRydWU7XG4gICAgICAgICAgICAgIHJlYWR5Tm93Q291bnQrKztcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgICAgcGxhbnRlZENvdW50Kys7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIHBsb3Qud2F0ZXJlZCA9IGZhbHNlO1xuICAgICAgdGhpcy5zeW5jUGxvdFZpc3VhbChwbG90KTtcbiAgICB9XG5cbiAgICB0aGlzLnNhdmVEYXRhLnN0YW1pbmEgPSB0aGlzLnNhdmVEYXRhLm1heFN0YW1pbmE7XG4gICAgdGhpcy5wb25kRHJhbmtUb2RheSA9IGZhbHNlO1xuXG4gICAgLy8gQW50aS1zb2Z0bG9jayB2aWxsYWdlIGNoaWVmIGNhcmUgcGFja2FnZSBpZiBwbGF5ZXIgZXZlciBydW5zIGNvbXBsZXRlbHkgb3V0IG9mIHJlc291cmNlc1xuICAgIGxldCByZWxpZWZDcm9wOiBDcm9wSWQgfCBudWxsID0gbnVsbDtcbiAgICBpZiAoXG4gICAgICB0aGlzLnNhdmVEYXRhLmdvbGQgPCAxNSAmJlxuICAgICAgZ2V0VG90YWxTZWVkQ291bnQodGhpcy5zYXZlRGF0YSkgPT09IDAgJiZcbiAgICAgIGdldFRvdGFsSGFydmVzdGVkSW5CYWcodGhpcy5zYXZlRGF0YSkgPT09IDAgJiZcbiAgICAgIHBsYW50ZWRDb3VudCA9PT0gMFxuICAgICkge1xuICAgICAgY29uc3QgZnJlZUNyb3AgPSBnZXRDaGVhcGVzdFNlYXNvbkNyb3AobmV3U2Vhc29uLmlkKTtcbiAgICAgIHRoaXMuc2F2ZURhdGEuZ29sZCArPSAzMDtcbiAgICAgIHRoaXMuc2F2ZURhdGEuc2VlZHNbZnJlZUNyb3BdID0gKHRoaXMuc2F2ZURhdGEuc2VlZHNbZnJlZUNyb3BdID8/IDApICsgMztcbiAgICAgIHRoaXMuc2F2ZURhdGEucHJlZmVycmVkU2VlZElkID0gZnJlZUNyb3A7XG4gICAgICByZWxpZWZDcm9wID0gZnJlZUNyb3A7XG4gICAgfVxuXG4gICAgdGhpcy5hcHBseVNlYXNvblZpc3VhbHMoKTtcbiAgICBzYXZlRmFybVN0YXRlKHRoaXMuc2F2ZURhdGEpO1xuICAgIHRoaXMudWkuc3luY1N0YXRlKHRoaXMuc2F2ZURhdGEsIHRoaXMuc2VsZWN0ZWRTbG90KTtcblxuICAgIGlmIChyZWxpZWZDcm9wKSB7XG4gICAgICB0aGlzLnVpLnNob3dUb2FzdCgnKzMwIC8gKzMnLCAyNjAwLCAnYXNzZXRzL3Nwcml0ZXMvaWNvbnMvdWlfZ2lmdC5wbmcnKTtcbiAgICB9IGVsc2UgaWYgKHJlYWR5Tm93Q291bnQgPiAwKSB7XG4gICAgICB0aGlzLnVpLnNob3dUb2FzdChgXHU2MjEwXHU3MTlGICR7cmVhZHlOb3dDb3VudH1gLCAyMDAwLCAnYXNzZXRzL3Nwcml0ZXMvaWNvbnMvdWlfY2hlY2sucG5nJyk7XG4gICAgfSBlbHNlIGlmIChncm93bkNvdW50ID4gMCkge1xuICAgICAgdGhpcy51aS5zaG93VG9hc3QoYFx1NzUxRlx1OTU3RiArJHtncm93bkNvdW50fWAsIDE4MDAsICdhc3NldHMvc3ByaXRlcy9pY29ucy91aV9maWVsZC5wbmcnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy51aS5zaG93VG9hc3QoYCR7bmV3U2Vhc29uLm5hbWV9ICR7dGhpcy5zYXZlRGF0YS5kYXl9LyR7REFZU19QRVJfU0VBU09OfWAsIDE4MDAsIG5ld1NlYXNvbi5pY29uKTtcbiAgICB9XG5cbiAgICByZXR1cm4geyBncm93bkNvdW50LCByZWFkeU5vd0NvdW50LCB3aXRoZXJlZENvdW50LCByZWxpZWZDcm9wIH07XG4gIH1cblxuICBwcml2YXRlIHBsYXlBY3Rpb25BbmltKCk6IHZvaWQge1xuICAgIHRoaXMuYWN0aW9uTG9ja1RpbWVyID0gMC4zMjtcbiAgICBpZiAodGhpcy5wbGF5ZXJEaXIgPT09ICdsZWZ0JyB8fCB0aGlzLnBsYXllckRpciA9PT0gJ3JpZ2h0Jykge1xuICAgICAgdGhpcy5wbGF5ZXIuc2V0U2NhbGUoU0lERV9GQVJNRVJfU0NBTEUpO1xuICAgICAgdGhpcy5wbGF5ZXIuc2V0RmxpcFgodGhpcy5wbGF5ZXJEaXIgPT09ICdsZWZ0Jyk7XG4gICAgICB0aGlzLnBsYXllci5wbGF5KCdhY3Rpb25fc2lkZScsIHRydWUpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnBsYXllci5zZXRTY2FsZShCQVNFX0ZBUk1FUl9TQ0FMRSk7XG4gICAgICB0aGlzLnBsYXllci5zZXRGbGlwWChmYWxzZSk7XG4gICAgICB0aGlzLnBsYXllci5wbGF5KCdhY3Rpb25fZnJvbnQnLCB0cnVlKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduQnVyc3QoeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvbG9yOiBudW1iZXIsIGNvdW50OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLmFkZC5yZWN0YW5nbGUoeCwgeSwgNSwgNSwgY29sb3IsIDAuOTUpLnNldERlcHRoKDIxMDApO1xuICAgICAgY29uc3QgYW5nID0gUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGNvbnN0IHNwZCA9IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigyMiwgNjUpO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogcCxcbiAgICAgICAgeDogeCArIE1hdGguY29zKGFuZykgKiBzcGQgKiAwLjQ1LFxuICAgICAgICB5OiB5ICsgTWF0aC5zaW4oYW5nKSAqIHNwZCAqIDAuNDUgLSA4LFxuICAgICAgICBhbHBoYTogMCxcbiAgICAgICAgc2NhbGU6IDAuNCxcbiAgICAgICAgZHVyYXRpb246IDM4MCxcbiAgICAgICAgZWFzZTogJ1F1YWQuZWFzZU91dCcsXG4gICAgICAgIG9uQ29tcGxldGU6ICgpID0+IHAuZGVzdHJveSgpLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkZsb2F0aW5nVGV4dCh4OiBudW1iZXIsIHk6IG51bWJlciwgbXNnOiBzdHJpbmcsIGNvbG9yOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCB0eHQgPSB0aGlzLmFkZC50ZXh0KHgsIHksIG1zZywge1xuICAgICAgZm9udEZhbWlseTogJ1wiU2lsa3NjcmVlblwiLCBcIldlblF1YW5ZaSBaZW4gSGVpXCIsIFwiTWljcm9zb2Z0IFlhSGVpXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3IsXG4gICAgICBzdHJva2U6ICcjM2QyNDEyJyxcbiAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICB9KTtcbiAgICB0eHQuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgyNjAwKTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdHh0LFxuICAgICAgeTogeSAtIDI4LFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBkdXJhdGlvbjogOTUwLFxuICAgICAgZWFzZTogJ0N1YmljLmVhc2VPdXQnLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4gdHh0LmRlc3Ryb3koKSxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgZGVsdGEgLyAxMDAwKTtcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgfVxuXG4gIHByaXZhdGUgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMudXBkYXRlQW1iaWVudFBhcnRpY2xlcyhkdCk7XG5cbiAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuc2xlZXBpbmcpIHtcbiAgICAgIHRoaXMudXBkYXRlQ3Vyc29ySGlnaGxpZ2h0KCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuYWN0aW9uTG9ja1RpbWVyID4gMCkge1xuICAgICAgdGhpcy5hY3Rpb25Mb2NrVGltZXIgLT0gZHQ7XG4gICAgICBpZiAodGhpcy5hY3Rpb25Mb2NrVGltZXIgPD0gMCkge1xuICAgICAgICB0aGlzLmFjdGlvbkxvY2tUaW1lciA9IDA7XG4gICAgICAgIHRoaXMuc2V0SWRsZVNwcml0ZSgpO1xuICAgICAgfVxuICAgICAgdGhpcy51cGRhdGVDdXJzb3JIaWdobGlnaHQoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy51aS5pc01vZGFsT3BlbigpKSB7XG4gICAgICB0aGlzLnNldElkbGVTcHJpdGUoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBsZXQgdnggPSAwO1xuICAgIGxldCB2eSA9IDA7XG4gICAgaWYgKHRoaXMua2V5cy5hLmlzRG93biB8fCB0aGlzLmtleXMubGVmdC5pc0Rvd24pIHZ4IC09IDE7XG4gICAgaWYgKHRoaXMua2V5cy5kLmlzRG93biB8fCB0aGlzLmtleXMucmlnaHQuaXNEb3duKSB2eCArPSAxO1xuICAgIGlmICh0aGlzLmtleXMudy5pc0Rvd24gfHwgdGhpcy5rZXlzLnVwLmlzRG93bikgdnkgLT0gMTtcbiAgICBpZiAodGhpcy5rZXlzLnMuaXNEb3duIHx8IHRoaXMua2V5cy5kb3duLmlzRG93bikgdnkgKz0gMTtcblxuICAgIGNvbnN0IGdwID0gdGhpcy5wb2xsSGFyZHdhcmVHYW1lcGFkKCk7XG4gICAgaWYgKGdwLnZ4ICE9PSAwIHx8IGdwLnZ5ICE9PSAwKSB7XG4gICAgICB2eCA9IGdwLnZ4O1xuICAgICAgdnkgPSBncC52eTtcbiAgICB9XG4gICAgaWYgKGdwLmFjdGlvbkp1c3RQcmVzc2VkKSB0aGlzLnBlcmZvcm1BY3Rpb25BdEZhY2luZygpO1xuICAgIGlmIChncC5zaG9wSnVzdFByZXNzZWQpIHRoaXMuc2V0U2hvcE9wZW4oIXRoaXMuc2hvcE9wZW4pO1xuXG4gICAgaWYgKHZ4ICE9PSAwIHx8IHZ5ICE9PSAwKSB7XG4gICAgICB0aGlzLm1vdmVUYXJnZXQgPSBudWxsO1xuICAgICAgY29uc3QgbGVuID0gTWF0aC5oeXBvdCh2eCwgdnkpO1xuICAgICAgdnggLz0gbGVuO1xuICAgICAgdnkgLz0gbGVuO1xuICAgIH0gZWxzZSBpZiAodGhpcy5tb3ZlVGFyZ2V0KSB7XG4gICAgICBjb25zdCBkeCA9IHRoaXMubW92ZVRhcmdldC54IC0gdGhpcy5wbGF5ZXIueDtcbiAgICAgIGNvbnN0IGR5ID0gdGhpcy5tb3ZlVGFyZ2V0LnkgLSB0aGlzLnBsYXllci55O1xuICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICAgIGlmIChkaXN0IDw9IDIwKSB7XG4gICAgICAgIGNvbnN0IGFjdCA9IHRoaXMubW92ZVRhcmdldC5hY3RUaWxlO1xuICAgICAgICB0aGlzLm1vdmVUYXJnZXQgPSBudWxsO1xuICAgICAgICBpZiAoYWN0KSB7XG4gICAgICAgICAgdGhpcy5mYWNlVG93YXJkVGlsZShhY3QuY29sLCBhY3Qucm93KTtcbiAgICAgICAgICB0aGlzLnBlcmZvcm1BY3Rpb25PblRpbGUoYWN0LmNvbCwgYWN0LnJvdyk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHZ4ID0gZHggLyBkaXN0O1xuICAgICAgICB2eSA9IGR5IC8gZGlzdDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBjb25zdCBzcGVlZCA9IDE3NTtcbiAgICBpZiAodnggIT09IDAgfHwgdnkgIT09IDApIHtcbiAgICAgIGlmIChNYXRoLmFicyh2eCkgPiBNYXRoLmFicyh2eSkpIHtcbiAgICAgICAgdGhpcy5wbGF5ZXJEaXIgPSB2eCA+IDAgPyAncmlnaHQnIDogJ2xlZnQnO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5wbGF5ZXJEaXIgPSB2eSA+IDAgPyAnZG93bicgOiAndXAnO1xuICAgICAgfVxuXG4gICAgICBjb25zdCBuZXh0WCA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMucGxheWVyLnggKyB2eCAqIHNwZWVkICogZHQsIDI2LCBXT1JMRF9XSURUSCAtIDI2KTtcbiAgICAgIGNvbnN0IG5leHRZID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5wbGF5ZXIueSArIHZ5ICogc3BlZWQgKiBkdCwgNDQsIFdPUkxEX0hFSUdIVCAtIDE2KTtcblxuICAgICAgaWYgKCF0aGlzLmNvbGxpZGVzT2JzdGFjbGUobmV4dFgsIHRoaXMucGxheWVyLnkpKSB7XG4gICAgICAgIHRoaXMucGxheWVyLnggPSBuZXh0WDtcbiAgICAgIH1cbiAgICAgIGlmICghdGhpcy5jb2xsaWRlc09ic3RhY2xlKHRoaXMucGxheWVyLngsIG5leHRZKSkge1xuICAgICAgICB0aGlzLnBsYXllci55ID0gbmV4dFk7XG4gICAgICB9XG5cbiAgICAgIHRoaXMucGxheVdhbGtBbmltKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2V0SWRsZVNwcml0ZSgpO1xuICAgIH1cblxuICAgIHRoaXMucGxheWVyU2hhZG93LnNldFBvc2l0aW9uKHRoaXMucGxheWVyLngsIHRoaXMucGxheWVyLnkgLSAyKTtcbiAgICB0aGlzLnBsYXllclNoYWRvdy5zZXREZXB0aCh0aGlzLnBsYXllci55IC0gMSk7XG4gICAgdGhpcy5wbGF5ZXIuc2V0RGVwdGgodGhpcy5wbGF5ZXIueSk7XG5cbiAgICB0aGlzLnVwZGF0ZUN1cnNvckhpZ2hsaWdodCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBwb2xsSGFyZHdhcmVHYW1lcGFkKCk6IHsgdng6IG51bWJlcjsgdnk6IG51bWJlcjsgYWN0aW9uSnVzdFByZXNzZWQ6IGJvb2xlYW47IHNob3BKdXN0UHJlc3NlZDogYm9vbGVhbiB9IHtcbiAgICBsZXQgdnggPSAwO1xuICAgIGxldCB2eSA9IDA7XG4gICAgbGV0IGFjdGlvbkRvd24gPSBmYWxzZTtcbiAgICBsZXQgc2hvcERvd24gPSBmYWxzZTtcblxuICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMgPyBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMoKSA6IFtdO1xuICAgIGZvciAoY29uc3QgcGFkIG9mIHBhZHMpIHtcbiAgICAgIGlmICghcGFkKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGF4ID0gcGFkLmF4ZXNbMF0gPz8gMDtcbiAgICAgIGNvbnN0IGF5ID0gcGFkLmF4ZXNbMV0gPz8gMDtcbiAgICAgIGlmIChNYXRoLmFicyhheCkgPiAwLjI1KSB2eCArPSBheDtcbiAgICAgIGlmIChNYXRoLmFicyhheSkgPiAwLjI1KSB2eSArPSBheTtcbiAgICAgIGlmIChwYWQuYnV0dG9uc1sxNF0/LnByZXNzZWQpIHZ4IC09IDE7XG4gICAgICBpZiAocGFkLmJ1dHRvbnNbMTVdPy5wcmVzc2VkKSB2eCArPSAxO1xuICAgICAgaWYgKHBhZC5idXR0b25zWzEyXT8ucHJlc3NlZCkgdnkgLT0gMTtcbiAgICAgIGlmIChwYWQuYnV0dG9uc1sxM10/LnByZXNzZWQpIHZ5ICs9IDE7XG4gICAgICBpZiAocGFkLmJ1dHRvbnNbMF0/LnByZXNzZWQgfHwgcGFkLmJ1dHRvbnNbMl0/LnByZXNzZWQpIGFjdGlvbkRvd24gPSB0cnVlO1xuICAgICAgaWYgKHBhZC5idXR0b25zWzFdPy5wcmVzc2VkIHx8IHBhZC5idXR0b25zWzNdPy5wcmVzc2VkKSBzaG9wRG93biA9IHRydWU7XG4gICAgfVxuXG4gICAgY29uc3QgYWN0aW9uSnVzdFByZXNzZWQgPSBhY3Rpb25Eb3duICYmICF0aGlzLnByZXZHYW1lcGFkQWN0aW9uO1xuICAgIGNvbnN0IHNob3BKdXN0UHJlc3NlZCA9IHNob3BEb3duICYmICF0aGlzLnByZXZHYW1lcGFkU2hvcDtcbiAgICB0aGlzLnByZXZHYW1lcGFkQWN0aW9uID0gYWN0aW9uRG93bjtcbiAgICB0aGlzLnByZXZHYW1lcGFkU2hvcCA9IHNob3BEb3duO1xuICAgIHJldHVybiB7IHZ4LCB2eSwgYWN0aW9uSnVzdFByZXNzZWQsIHNob3BKdXN0UHJlc3NlZCB9O1xuICB9XG5cbiAgcHJpdmF0ZSBjb2xsaWRlc09ic3RhY2xlKHB4OiBudW1iZXIsIHB5OiBudW1iZXIpOiBib29sZWFuIHtcbiAgICBjb25zdCByID0gMTI7XG4gICAgZm9yIChjb25zdCBvYiBvZiB0aGlzLm9ic3RhY2xlcykge1xuICAgICAgaWYgKHB4ICsgciA+IG9iLnggJiYgcHggLSByIDwgb2IueCArIG9iLncgJiYgcHkgPiBvYi55ICYmIHB5IC0gMTAgPCBvYi55ICsgb2IuaCkge1xuICAgICAgICByZXR1cm4gdHJ1ZTtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIGZhbHNlO1xuICB9XG5cbiAgcHJpdmF0ZSBwbGF5V2Fsa0FuaW0oKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGxheWVyRGlyID09PSAnZG93bicpIHtcbiAgICAgIHRoaXMucGxheWVyLnNldFNjYWxlKEJBU0VfRkFSTUVSX1NDQUxFKTtcbiAgICAgIHRoaXMucGxheWVyLnNldEZsaXBYKGZhbHNlKTtcbiAgICAgIGlmICh0aGlzLnBsYXllci5hbmltcy5jdXJyZW50QW5pbT8ua2V5ICE9PSAnd2Fsa19mcm9udCcpIHRoaXMucGxheWVyLnBsYXkoJ3dhbGtfZnJvbnQnLCB0cnVlKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMucGxheWVyRGlyID09PSAndXAnKSB7XG4gICAgICB0aGlzLnBsYXllci5zZXRTY2FsZShCQVNFX0ZBUk1FUl9TQ0FMRSk7XG4gICAgICB0aGlzLnBsYXllci5zZXRGbGlwWChmYWxzZSk7XG4gICAgICBpZiAodGhpcy5wbGF5ZXIuYW5pbXMuY3VycmVudEFuaW0/LmtleSAhPT0gJ3dhbGtfYmFjaycpIHRoaXMucGxheWVyLnBsYXkoJ3dhbGtfYmFjaycsIHRydWUpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnBsYXllci5zZXRTY2FsZShTSURFX0ZBUk1FUl9TQ0FMRSk7XG4gICAgICB0aGlzLnBsYXllci5zZXRGbGlwWCh0aGlzLnBsYXllckRpciA9PT0gJ2xlZnQnKTtcbiAgICAgIGlmICh0aGlzLnBsYXllci5hbmltcy5jdXJyZW50QW5pbT8ua2V5ICE9PSAnd2Fsa19zaWRlJykgdGhpcy5wbGF5ZXIucGxheSgnd2Fsa19zaWRlJywgdHJ1ZSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzZXRJZGxlU3ByaXRlKCk6IHZvaWQge1xuICAgIHRoaXMucGxheWVyLnN0b3AoKTtcbiAgICBpZiAodGhpcy5wbGF5ZXJEaXIgPT09ICdkb3duJykge1xuICAgICAgdGhpcy5wbGF5ZXIuc2V0VGV4dHVyZSgnZmFybWVyX2Zyb250Jyk7XG4gICAgICB0aGlzLnBsYXllci5zZXRTY2FsZShCQVNFX0ZBUk1FUl9TQ0FMRSk7XG4gICAgICB0aGlzLnBsYXllci5zZXRGbGlwWChmYWxzZSk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnBsYXllckRpciA9PT0gJ3VwJykge1xuICAgICAgdGhpcy5wbGF5ZXIuc2V0VGV4dHVyZSgnZmFybWVyX2JhY2snKTtcbiAgICAgIHRoaXMucGxheWVyLnNldFNjYWxlKEJBU0VfRkFSTUVSX1NDQUxFKTtcbiAgICAgIHRoaXMucGxheWVyLnNldEZsaXBYKGZhbHNlKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5wbGF5ZXIuc2V0VGV4dHVyZSgnZmFybWVyX3NpZGUnKTtcbiAgICAgIHRoaXMucGxheWVyLnNldFNjYWxlKFNJREVfRkFSTUVSX1NDQUxFKTtcbiAgICAgIHRoaXMucGxheWVyLnNldEZsaXBYKHRoaXMucGxheWVyRGlyID09PSAnbGVmdCcpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQW1iaWVudFBhcnRpY2xlcyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgc2Vhc29uID0gU0VBU09OU1t0aGlzLnNhdmVEYXRhLnNlYXNvbkluZGV4XTtcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5hbWJpZW50UGFydGljbGVzKSB7XG4gICAgICBwLnBoYXNlICs9IGR0ICogcC53b2JibGU7XG4gICAgICBpZiAoc2Vhc29uLnBhcnRpY2xlS2luZCA9PT0gJ2ZpcmVmbHknKSB7XG4gICAgICAgIHAuc3ByaXRlLnggKz0gTWF0aC5jb3MocC5waGFzZSkgKiAxOCAqIGR0O1xuICAgICAgICBwLnNwcml0ZS55ICs9IE1hdGguc2luKHAucGhhc2UgKiAwLjgpICogMTQgKiBkdDtcbiAgICAgICAgcC5zcHJpdGUuYWxwaGEgPSAwLjQgKyAwLjUgKiBNYXRoLmFicyhNYXRoLnNpbihwLnBoYXNlICogMS41KSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBwLnNwcml0ZS54ICs9IChwLnZ4ICsgTWF0aC5zaW4ocC5waGFzZSkgKiAxMikgKiBkdDtcbiAgICAgICAgcC5zcHJpdGUueSArPSBwLnZ5ICogZHQ7XG4gICAgICAgIHAuc3ByaXRlLnJvdGF0aW9uICs9IGR0ICogMS4yO1xuICAgICAgfVxuICAgICAgaWYgKHAuc3ByaXRlLnkgPiBXT1JMRF9IRUlHSFQgKyAxMCkge1xuICAgICAgICBwLnNwcml0ZS55ID0gLTEwO1xuICAgICAgICBwLnNwcml0ZS54ID0gUGhhc2VyLk1hdGguQmV0d2VlbigwLCBXT1JMRF9XSURUSCk7XG4gICAgICB9XG4gICAgICBpZiAocC5zcHJpdGUueCA+IFdPUkxEX1dJRFRIICsgMTApIHAuc3ByaXRlLnggPSAtMTA7XG4gICAgICBpZiAocC5zcHJpdGUueCA8IC0xMCkgcC5zcHJpdGUueCA9IFdPUkxEX1dJRFRIICsgMTA7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVDdXJzb3JIaWdobGlnaHQoKTogdm9pZCB7XG4gICAgdGhpcy50YXJnZXRDdXJzb3IuY2xlYXIoKTtcbiAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICBjb25zdCB0YXJnZXQgPSB0aGlzLmhvdmVyVGlsZSA/PyB0aGlzLnJlc29sdmVLZXlib2FyZFRhcmdldFRpbGUoKTtcbiAgICBjb25zdCBwbG90ID0gdGhpcy5wbG90TWFwLmdldChgJHt0YXJnZXQuY29sfSwke3RhcmdldC5yb3d9YCk7XG4gICAgaWYgKHBsb3QpIHtcbiAgICAgIGlmIChwbG90LmZpZWxkSWQgPT09IDIgJiYgIXRoaXMuc2F2ZURhdGEuZmllbGQyVW5sb2NrZWQpIHtcbiAgICAgICAgdGhpcy51aS5zZXRDb250ZXh0SW5mbyhcbiAgICAgICAgICBgPHNwYW4gY2xhc3M9XCJpbmZvLWNoaXBcIj48aW1nIGNsYXNzPVwicHgtaWNvbiBweC0xNlwiIHNyYz1cImFzc2V0cy9zcHJpdGVzL2ljb25zL3VpX2xvY2sucG5nXCIgYWx0PVwiXCI+XHU0RTFDXHU3NTMwICszMDwvc3Bhbj5gICtcbiAgICAgICAgICBgPHNwYW4gY2xhc3M9XCJpbmZvLWNoaXBcIj48aW1nIGNsYXNzPVwicHgtaWNvbiBweC0xNlwiIHNyYz1cImFzc2V0cy9zcHJpdGVzL2ljb25zL2NvaW4ucG5nXCIgYWx0PVwiXCI+JHtGSUVMRDJfVU5MT0NLX0NPU1R9PC9zcGFuPmBcbiAgICAgICAgKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBjb25zdCB0eCA9IHRhcmdldC5jb2wgKiBUSUxFX1NJWkU7XG4gICAgICBjb25zdCB0eSA9IHRhcmdldC5yb3cgKiBUSUxFX1NJWkU7XG4gICAgICBjb25zdCBjb2xvciA9IHBsb3QuY3JvcElkICYmIHBsb3QucmVhZHkgPyAweGZmZTQ1ZSA6IDB4ZmZmM2IwO1xuICAgICAgdGhpcy50YXJnZXRDdXJzb3IubGluZVN0eWxlKDMsIGNvbG9yLCAwLjk1KTtcbiAgICAgIHRoaXMudGFyZ2V0Q3Vyc29yLnN0cm9rZVJvdW5kZWRSZWN0KHR4ICsgMiwgdHkgKyAyLCBUSUxFX1NJWkUgLSA0LCBUSUxFX1NJWkUgLSA0LCA0KTtcblxuICAgICAgaWYgKHBsb3QuY3JvcElkICYmIHBsb3QucmVhZHkpIHtcbiAgICAgICAgY29uc3QgZGVmID0gQ1JPUFNbcGxvdC5jcm9wSWRdO1xuICAgICAgICB0aGlzLnVpLnNldENvbnRleHRJbmZvKFxuICAgICAgICAgIGA8c3BhbiBjbGFzcz1cImluZm8tY2hpcFwiPjxpbWcgY2xhc3M9XCJweC1pY29uIHB4LTE4XCIgc3JjPVwiJHtkZWYuaWNvbn1cIiBhbHQ9XCJcIj4ke2RlZi5uYW1lfTwvc3Bhbj5gICtcbiAgICAgICAgICBgPHNwYW4gY2xhc3M9XCJpbmZvLWNoaXBcIj48aW1nIGNsYXNzPVwicHgtaWNvbiBweC0xNlwiIHNyYz1cImFzc2V0cy9zcHJpdGVzL2ljb25zL3VpX2NoZWNrLnBuZ1wiIGFsdD1cIlwiPlx1NjUzNlx1ODNCNzwvc3Bhbj5gICtcbiAgICAgICAgICBgPHNwYW4gY2xhc3M9XCJpbmZvLWNoaXBcIj48aW1nIGNsYXNzPVwicHgtaWNvbiBweC0xNlwiIHNyYz1cImFzc2V0cy9zcHJpdGVzL2ljb25zL2NvaW4ucG5nXCIgYWx0PVwiXCI+JHtkZWYuc2VsbFByaWNlfTwvc3Bhbj5gXG4gICAgICAgICk7XG4gICAgICB9IGVsc2UgaWYgKHBsb3QuY3JvcElkKSB7XG4gICAgICAgIGNvbnN0IGRlZiA9IENST1BTW3Bsb3QuY3JvcElkXTtcbiAgICAgICAgY29uc3Qgc3RhdHVzQ2hpcCA9IHBsb3Qud2F0ZXJlZFxuICAgICAgICAgID8gYDxzcGFuIGNsYXNzPVwiaW5mby1jaGlwXCI+PGltZyBjbGFzcz1cInB4LWljb24gcHgtMTZcIiBzcmM9XCJhc3NldHMvc3ByaXRlcy9pY29ucy91aV93YXRlcl9kcm9wLnBuZ1wiIGFsdD1cIlwiPlx1NURGMlx1NkQ0Nzwvc3Bhbj5gXG4gICAgICAgICAgOiBgPHNwYW4gY2xhc3M9XCJpbmZvLWNoaXBcIj48aW1nIGNsYXNzPVwicHgtaWNvbiBweC0xNlwiIHNyYz1cImFzc2V0cy9zcHJpdGVzL2ljb25zL3dhdGVyX3dvb2QucG5nXCIgYWx0PVwiXCI+LSR7V0FURVJfU1RBTUlOQV9DT1NUfTwvc3Bhbj5gO1xuICAgICAgICB0aGlzLnVpLnNldENvbnRleHRJbmZvKFxuICAgICAgICAgIGA8c3BhbiBjbGFzcz1cImluZm8tY2hpcFwiPjxpbWcgY2xhc3M9XCJweC1pY29uIHB4LTE4XCIgc3JjPVwiJHtkZWYuaWNvbn1cIiBhbHQ9XCJcIj4ke2RlZi5uYW1lfTwvc3Bhbj5gICtcbiAgICAgICAgICBgPHNwYW4gY2xhc3M9XCJpbmZvLWNoaXBcIj48aW1nIGNsYXNzPVwicHgtaWNvbiBweC0xNlwiIHNyYz1cImFzc2V0cy9zcHJpdGVzL2ljb25zL3VpX2Nsb2NrLnBuZ1wiIGFsdD1cIlwiPiR7cGxvdC5ncm93dGhEYXlzfS8ke2RlZi5ncm93dGhEYXlzfTwvc3Bhbj5gICtcbiAgICAgICAgICBzdGF0dXNDaGlwXG4gICAgICAgICk7XG4gICAgICB9IGVsc2UgaWYgKHBsb3QudGlsbGVkKSB7XG4gICAgICAgIGNvbnN0IHNlZWRJZCA9IHRoaXMuZ2V0U21hcnRTZWVkVG9QbGFudCgpO1xuICAgICAgICBpZiAoc2VlZElkKSB7XG4gICAgICAgICAgY29uc3QgZGVmID0gQ1JPUFNbc2VlZElkXTtcbiAgICAgICAgICB0aGlzLnVpLnNldENvbnRleHRJbmZvKFxuICAgICAgICAgICAgYDxzcGFuIGNsYXNzPVwiaW5mby1jaGlwXCI+PGltZyBjbGFzcz1cInB4LWljb24gcHgtMTZcIiBzcmM9XCJhc3NldHMvc3ByaXRlcy9pY29ucy9zZWVkLnBuZ1wiIGFsdD1cIlwiPlx1NjRBRFx1NzlDRDwvc3Bhbj5gICtcbiAgICAgICAgICAgIGA8c3BhbiBjbGFzcz1cImluZm8tY2hpcFwiPjxpbWcgY2xhc3M9XCJweC1pY29uIHB4LTE4XCIgc3JjPVwiJHtkZWYuaWNvbn1cIiBhbHQ9XCJcIj4ke2RlZi5uYW1lfTwvc3Bhbj5gICtcbiAgICAgICAgICAgIGA8c3BhbiBjbGFzcz1cImluZm8tY2hpcFwiPjxpbWcgY2xhc3M9XCJweC1pY29uIHB4LTE2XCIgc3JjPVwiYXNzZXRzL3Nwcml0ZXMvaWNvbnMvdWlfY2xvY2sucG5nXCIgYWx0PVwiXCI+JHtkZWYuZ3Jvd3RoRGF5c31cdTU5Mjk8L3NwYW4+YCArXG4gICAgICAgICAgICBgPHNwYW4gY2xhc3M9XCJpbmZvLWNoaXBcIj48aW1nIGNsYXNzPVwicHgtaWNvbiBweC0xNlwiIHNyYz1cImFzc2V0cy9zcHJpdGVzL2ljb25zL2NvaW4ucG5nXCIgYWx0PVwiXCI+JHtkZWYuc2VsbFByaWNlfTwvc3Bhbj5gXG4gICAgICAgICAgKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLnVpLnNldENvbnRleHRJbmZvKFxuICAgICAgICAgICAgYDxzcGFuIGNsYXNzPVwiaW5mby1jaGlwXCI+PGltZyBjbGFzcz1cInB4LWljb24gcHgtMTZcIiBzcmM9XCJhc3NldHMvc3ByaXRlcy9pY29ucy9zZWVkLnBuZ1wiIGFsdD1cIlwiPjA8L3NwYW4+YCArXG4gICAgICAgICAgICBgPHNwYW4gY2xhc3M9XCJpbmZvLWNoaXBcIj48aW1nIGNsYXNzPVwicHgtaWNvbiBweC0xNlwiIHNyYz1cImFzc2V0cy9zcHJpdGVzL2ljb25zL3VpX3Nob3AucG5nXCIgYWx0PVwiXCI+XHU5NkM2XHU1RTAyPC9zcGFuPmBcbiAgICAgICAgICApO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnVpLnNldENvbnRleHRJbmZvKFxuICAgICAgICAgIGA8c3BhbiBjbGFzcz1cImluZm8tY2hpcFwiPjxpbWcgY2xhc3M9XCJweC1pY29uIHB4LTE2XCIgc3JjPVwiYXNzZXRzL3Nwcml0ZXMvaWNvbnMvaG9lX3dvb2QucG5nXCIgYWx0PVwiXCI+XHU3RkZCXHU1NzFGPC9zcGFuPmAgK1xuICAgICAgICAgIGA8c3BhbiBjbGFzcz1cImluZm8tY2hpcFwiPjxpbWcgY2xhc3M9XCJweC1pY29uIHB4LTE2XCIgc3JjPVwiYXNzZXRzL3Nwcml0ZXMvaWNvbnMvdWlfc3RhbWluYS5wbmdcIiBhbHQ9XCJcIj4tJHtUSUxMX1NUQU1JTkFfQ09TVH08L3NwYW4+YFxuICAgICAgICApO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnVpLnNldENvbnRleHRJbmZvKG51bGwpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQ2FtZXJhTGF5b3V0KCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICBjb25zdCBjYW0gPSB0aGlzLmNhbWVyYXMubWFpbjtcblxuICAgIGNvbnN0IHpvb21YID0gdyAvIFdPUkxEX1dJRFRIO1xuICAgIGNvbnN0IHpvb21ZID0gaCAvIFdPUkxEX0hFSUdIVDtcblxuICAgIGlmICh3ID49IDc2MCAmJiBoID49IDUwMCkge1xuICAgICAgY2FtLnJlbW92ZUJvdW5kcygpO1xuICAgICAgY29uc3Qgem9vbSA9IE1hdGgubWluKHpvb21YLCB6b29tWSk7XG4gICAgICBjYW0uc2V0Wm9vbSh6b29tKTtcbiAgICAgIGNhbS5zdG9wRm9sbG93KCk7XG4gICAgICBjYW0uY2VudGVyT24oV09STERfV0lEVEggLyAyLCBXT1JMRF9IRUlHSFQgLyAyKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY2FtLnNldEJvdW5kcygwLCAwLCBXT1JMRF9XSURUSCwgV09STERfSEVJR0hUKTtcbiAgICAgIGNvbnN0IHpvb20gPSBNYXRoLm1heCgwLjk1LCBNYXRoLm1pbih6b29tWCAqIDEuNDUsIHpvb21ZICogMS4yNSkpO1xuICAgICAgY2FtLnNldFpvb20oem9vbSk7XG4gICAgICBjYW0uc3RhcnRGb2xsb3codGhpcy5wbGF5ZXIsIHRydWUsIDAuMTYsIDAuMTYpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZ2V0U25hcHNob3QoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgIGxldCB0aWxsZWRDb3VudCA9IDA7XG4gICAgbGV0IHdhdGVyZWRDb3VudCA9IDA7XG4gICAgbGV0IHBsYW50ZWRDb3VudCA9IDA7XG4gICAgbGV0IHJlYWR5Q291bnQgPSAwO1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnNhdmVEYXRhLnBsb3RzKSB7XG4gICAgICBpZiAocC50aWxsZWQpIHRpbGxlZENvdW50Kys7XG4gICAgICBpZiAocC53YXRlcmVkKSB3YXRlcmVkQ291bnQrKztcbiAgICAgIGlmIChwLmNyb3BJZCkgcGxhbnRlZENvdW50Kys7XG4gICAgICBpZiAocC5yZWFkeSkgcmVhZHlDb3VudCsrO1xuICAgIH1cbiAgICBjb25zdCBzZWFzb24gPSBTRUFTT05TW3RoaXMuc2F2ZURhdGEuc2Vhc29uSW5kZXhdO1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuU3RhdGUsXG4gICAgICBzY29yZTogdGhpcy5zYXZlRGF0YS5nb2xkLFxuICAgICAgZ29sZDogdGhpcy5zYXZlRGF0YS5nb2xkLFxuICAgICAgc2Vhc29uOiBzZWFzb24uaWQsXG4gICAgICBzZWFzb25OYW1lOiBzZWFzb24ubmFtZSxcbiAgICAgIGRheTogdGhpcy5zYXZlRGF0YS5kYXksXG4gICAgICB5ZWFyOiB0aGlzLnNhdmVEYXRhLnllYXIsXG4gICAgICBzdGFtaW5hOiB0aGlzLnNhdmVEYXRhLnN0YW1pbmEsXG4gICAgICBtYXhTdGFtaW5hOiB0aGlzLnNhdmVEYXRhLm1heFN0YW1pbmEsXG4gICAgICBzZWxlY3RlZFNsb3Q6IHRoaXMuc2VsZWN0ZWRTbG90LFxuICAgICAgc2hvcE9wZW46IHRoaXMuc2hvcE9wZW4sXG4gICAgICBxdWVzdE9wZW46IHRoaXMucXVlc3RPcGVuLFxuICAgICAgZmllbGQyVW5sb2NrZWQ6IHRoaXMuc2F2ZURhdGEuZmllbGQyVW5sb2NrZWQsXG4gICAgICB0b3RhbFNlZWRzOiBnZXRUb3RhbFNlZWRDb3VudCh0aGlzLnNhdmVEYXRhKSxcbiAgICAgIHRvdGFsSGFydmVzdGVkOiB0aGlzLnNhdmVEYXRhLnRvdGFsSGFydmVzdGVkLFxuICAgICAgY29tcGxldGVkUXVlc3RzOiB0aGlzLnNhdmVEYXRhLmNvbXBsZXRlZFF1ZXN0cy5sZW5ndGgsXG4gICAgICB0aWxsZWRDb3VudCxcbiAgICAgIHdhdGVyZWRDb3VudCxcbiAgICAgIHBsYW50ZWRDb3VudCxcbiAgICAgIHJlYWR5Q291bnQsXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgeDogTWF0aC5yb3VuZCh0aGlzLnBsYXllci54KSxcbiAgICAgICAgeTogTWF0aC5yb3VuZCh0aGlzLnBsYXllci55KSxcbiAgICAgICAgdGlsZVg6IE1hdGguZmxvb3IodGhpcy5wbGF5ZXIueCAvIFRJTEVfU0laRSksXG4gICAgICAgIHRpbGVZOiBNYXRoLmZsb29yKCh0aGlzLnBsYXllci55IC0gOCkgLyBUSUxFX1NJWkUpLFxuICAgICAgICBkaXI6IHRoaXMucGxheWVyRGlyLFxuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSByZWdpc3RlcldpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICBjb25zdCBzY2VuZSA9IHRoaXM7XG4gICAgd2luZG93LmdhbWUgPSB7XG4gICAgICBnZXQgc3RhdGUoKSB7XG4gICAgICAgIHJldHVybiBzY2VuZS5nZXRTbmFwc2hvdCgpO1xuICAgICAgfSxcbiAgICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgICBjb25zdCBzdGVwRHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHNjZW5lLnNpbUFjY3VtdWxhdG9yICs9IHN0ZXBEdDtcbiAgICAgICAgICBzY2VuZS5zdGVwU2ltdWxhdGlvbihzdGVwRHQpO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgICAgcGF1c2UoKSB7XG4gICAgICAgIHNjZW5lLnBhdXNlZCA9IHRydWU7XG4gICAgICB9LFxuICAgICAgcmVzdW1lKCkge1xuICAgICAgICBzY2VuZS5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIH0sXG4gICAgICBzbGVlcE5leHREYXkoKSB7XG4gICAgICAgIHNjZW5lLmFkdmFuY2VEYXlMb2dpYygpO1xuICAgICAgfSxcbiAgICAgIG9wZW5TaG9wKG9wZW4gPSB0cnVlKSB7XG4gICAgICAgIHNjZW5lLnNldFNob3BPcGVuKG9wZW4pO1xuICAgICAgfSxcbiAgICAgIG9wZW5RdWVzdHMob3BlbiA9IHRydWUpIHtcbiAgICAgICAgc2NlbmUuc2V0UXVlc3RzT3BlbihvcGVuKTtcbiAgICAgIH0sXG4gICAgICB1bmxvY2tGaWVsZDIoKSB7XG4gICAgICAgIHJldHVybiBzY2VuZS50cnlVbmxvY2tGaWVsZDIoKTtcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgQ3JvcERlZiwgQ3JvcElkLCBGYXJtU2F2ZURhdGEsIFBsb3RTdGF0ZSwgUXVlc3REZWYsIFNlYXNvbkRlZiwgU2Vhc29uSWQgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFRJTEVfU0laRSA9IDQ4O1xuZXhwb3J0IGNvbnN0IE1BUF9DT0xTID0gMjI7XG5leHBvcnQgY29uc3QgTUFQX1JPV1MgPSAxNDtcbmV4cG9ydCBjb25zdCBXT1JMRF9XSURUSCA9IE1BUF9DT0xTICogVElMRV9TSVpFOyAvLyAxMDU2XG5leHBvcnQgY29uc3QgV09STERfSEVJR0hUID0gTUFQX1JPV1MgKiBUSUxFX1NJWkU7IC8vIDY3MlxuXG4vLyBGaWVsZCAxOiBXZXN0IG1haW4gZmVydGlsZSBwbG90ICg3IHggNSA9IDM1IHBsb3RzLCB1bmxvY2tlZCBhdCBzdGFydClcbmV4cG9ydCBjb25zdCBGSUVMRDFfQ09MX1NUQVJUID0gMztcbmV4cG9ydCBjb25zdCBGSUVMRDFfUk9XX1NUQVJUID0gNTtcbmV4cG9ydCBjb25zdCBGSUVMRDFfQ09MUyA9IDc7XG5leHBvcnQgY29uc3QgRklFTEQxX1JPV1MgPSA1O1xuXG4vLyBGaWVsZCAyOiBFYXN0IGZlcnRpbGUgZXhwYW5zaW9uIHBsb3QgKDYgeCA1ID0gMzAgcGxvdHMsIHVubG9ja2FibGUgZm9yIDIwMEcpXG5leHBvcnQgY29uc3QgRklFTEQyX0NPTF9TVEFSVCA9IDEyO1xuZXhwb3J0IGNvbnN0IEZJRUxEMl9ST1dfU1RBUlQgPSA1O1xuZXhwb3J0IGNvbnN0IEZJRUxEMl9DT0xTID0gNjtcbmV4cG9ydCBjb25zdCBGSUVMRDJfUk9XUyA9IDU7XG5leHBvcnQgY29uc3QgRklFTEQyX1VOTE9DS19DT1NUID0gMjAwO1xuXG5leHBvcnQgY29uc3QgREFZU19QRVJfU0VBU09OID0gMTA7XG5leHBvcnQgY29uc3QgTUFYX1NUQU1JTkEgPSAxMDA7XG5leHBvcnQgY29uc3QgVElMTF9TVEFNSU5BX0NPU1QgPSAyO1xuZXhwb3J0IGNvbnN0IFdBVEVSX1NUQU1JTkFfQ09TVCA9IDE7XG5leHBvcnQgY29uc3QgUE9ORF9TVEFNSU5BX1JFU1RPUkUgPSAyMDtcblxuZXhwb3J0IGNvbnN0IFNFQVNPTlM6IFNlYXNvbkRlZltdID0gW1xuICB7XG4gICAgaWQ6ICdzcHJpbmcnLFxuICAgIG5hbWU6ICdcdTY2MjUnLFxuICAgIGJhZGdlOiAnXHU2NjI1JyxcbiAgICBpY29uOiAnYXNzZXRzL3Nwcml0ZXMvaWNvbnMvdWlfc3ByaW5nLnBuZycsXG4gICAgY3NzQ2xhc3M6ICdzZWFzb24tc3ByaW5nJyxcbiAgICBncmFzc1RpbnQ6IDB4ZmZmZmZmLFxuICAgIGFtYmllbnRIZXg6IDB4ZmZlZWYyLFxuICAgIHBhcnRpY2xlQ29sb3I6IDB4ZjdiNmM4LFxuICAgIHBhcnRpY2xlS2luZDogJ3BldGFsJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnc3VtbWVyJyxcbiAgICBuYW1lOiAnXHU1OTBGJyxcbiAgICBiYWRnZTogJ1x1NTkwRicsXG4gICAgaWNvbjogJ2Fzc2V0cy9zcHJpdGVzL2ljb25zL3VpX3N1bW1lci5wbmcnLFxuICAgIGNzc0NsYXNzOiAnc2Vhc29uLXN1bW1lcicsXG4gICAgZ3Jhc3NUaW50OiAweGVhZjdjZixcbiAgICBhbWJpZW50SGV4OiAweGZmZjhkOSxcbiAgICBwYXJ0aWNsZUNvbG9yOiAweGY5ZTU3YyxcbiAgICBwYXJ0aWNsZUtpbmQ6ICdmaXJlZmx5JyxcbiAgfSxcbiAge1xuICAgIGlkOiAnYXV0dW1uJyxcbiAgICBuYW1lOiAnXHU3OUNCJyxcbiAgICBiYWRnZTogJ1x1NzlDQicsXG4gICAgaWNvbjogJ2Fzc2V0cy9zcHJpdGVzL2ljb25zL3VpX2F1dHVtbi5wbmcnLFxuICAgIGNzc0NsYXNzOiAnc2Vhc29uLWF1dHVtbicsXG4gICAgZ3Jhc3NUaW50OiAweGYzZGZiNSxcbiAgICBhbWJpZW50SGV4OiAweGZmZTZjMixcbiAgICBwYXJ0aWNsZUNvbG9yOiAweGUwODYzZSxcbiAgICBwYXJ0aWNsZUtpbmQ6ICdsZWFmJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnd2ludGVyJyxcbiAgICBuYW1lOiAnXHU1MUFDJyxcbiAgICBiYWRnZTogJ1x1NTFBQycsXG4gICAgaWNvbjogJ2Fzc2V0cy9zcHJpdGVzL2ljb25zL3VpX3dpbnRlci5wbmcnLFxuICAgIGNzc0NsYXNzOiAnc2Vhc29uLXdpbnRlcicsXG4gICAgZ3Jhc3NUaW50OiAweGRjZWVmMixcbiAgICBhbWJpZW50SGV4OiAweGU2ZjVmZixcbiAgICBwYXJ0aWNsZUNvbG9yOiAweGZmZmZmZixcbiAgICBwYXJ0aWNsZUtpbmQ6ICdzbm93JyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBTRUFTT05fTUFQOiBSZWNvcmQ8U2Vhc29uSWQsIFNlYXNvbkRlZj4gPSB7XG4gIHNwcmluZzogU0VBU09OU1swXSxcbiAgc3VtbWVyOiBTRUFTT05TWzFdLFxuICBhdXR1bW46IFNFQVNPTlNbMl0sXG4gIHdpbnRlcjogU0VBU09OU1szXSxcbn07XG5cbmV4cG9ydCBjb25zdCBDUk9QUzogUmVjb3JkPENyb3BJZCwgQ3JvcERlZj4gPSB7XG4gIC8vID09PSBcdTY2MjVcdTVCNjNcdTRGNUNcdTcyNjkgPT09XG4gIHJhZGlzaDoge1xuICAgIGlkOiAncmFkaXNoJyxcbiAgICBuYW1lOiAnXHU2QzM0XHU3MDc1XHU4NDFEXHU1MzVDJyxcbiAgICBzaG9ydE5hbWU6ICdcdTg0MURcdTUzNUMnLFxuICAgIHNlYXNvbnM6IFsnc3ByaW5nJ10sXG4gICAgZ3Jvd3RoRGF5czogMixcbiAgICByZWdyb3dEYXlzOiBudWxsLFxuICAgIHNlZWRQcmljZTogMTUsXG4gICAgc2VsbFByaWNlOiA0NSxcbiAgICBzaGVldEtleTogJ2Nyb3BzX3NzJyxcbiAgICByb3dJbmRleDogMCxcbiAgICBpY29uOiAnYXNzZXRzL3Nwcml0ZXMvaWNvbnMvY3JvcF9yYWRpc2gucG5nJyxcbiAgICBoaW50OiAnMlx1NTkyOScsXG4gICAgZGVzYzogJzJcdTU5MjknLFxuICB9LFxuICBwb3RhdG86IHtcbiAgICBpZDogJ3BvdGF0bycsXG4gICAgbmFtZTogJ1x1OUVDNFx1OTFEMVx1NTcxRlx1OEM0NicsXG4gICAgc2hvcnROYW1lOiAnXHU1NzFGXHU4QzQ2JyxcbiAgICBzZWFzb25zOiBbJ3NwcmluZyddLFxuICAgIGdyb3d0aERheXM6IDMsXG4gICAgcmVncm93RGF5czogbnVsbCxcbiAgICBzZWVkUHJpY2U6IDI1LFxuICAgIHNlbGxQcmljZTogNzUsXG4gICAgc2hlZXRLZXk6ICdjcm9wc19leHRyYScsXG4gICAgcm93SW5kZXg6IDAsXG4gICAgaWNvbjogJ2Fzc2V0cy9zcHJpdGVzL2ljb25zL2Nyb3BfcG90YXRvLnBuZycsXG4gICAgaGludDogJzNcdTU5MjknLFxuICAgIGRlc2M6ICczXHU1OTI5JyxcbiAgfSxcbiAgc3RyYXdiZXJyeToge1xuICAgIGlkOiAnc3RyYXdiZXJyeScsXG4gICAgbmFtZTogJ1x1NzUxQ1x1NUZDM1x1ODM0OVx1ODM5MycsXG4gICAgc2hvcnROYW1lOiAnXHU4MzQ5XHU4MzkzJyxcbiAgICBzZWFzb25zOiBbJ3NwcmluZyddLFxuICAgIGdyb3d0aERheXM6IDQsXG4gICAgcmVncm93RGF5czogMixcbiAgICBzZWVkUHJpY2U6IDQ1LFxuICAgIHNlbGxQcmljZTogNzUsXG4gICAgc2hlZXRLZXk6ICdjcm9wc19zcycsXG4gICAgcm93SW5kZXg6IDEsXG4gICAgaWNvbjogJ2Fzc2V0cy9zcHJpdGVzL2ljb25zL2Nyb3Bfc3RyYXdiZXJyeS5wbmcnLFxuICAgIGhpbnQ6ICc0XHU1OTI5JyxcbiAgICBkZXNjOiAnNFx1NTkyOScsXG4gIH0sXG5cbiAgLy8gPT09IFx1NTkwRlx1NUI2M1x1NEY1Q1x1NzI2OSA9PT1cbiAgdG9tYXRvOiB7XG4gICAgaWQ6ICd0b21hdG8nLFxuICAgIG5hbWU6ICdcdTk2MzNcdTUxNDlcdTc1NkFcdTgzMDQnLFxuICAgIHNob3J0TmFtZTogJ1x1NzU2QVx1ODMwNCcsXG4gICAgc2Vhc29uczogWydzdW1tZXInXSxcbiAgICBncm93dGhEYXlzOiAzLFxuICAgIHJlZ3Jvd0RheXM6IDIsXG4gICAgc2VlZFByaWNlOiA0MCxcbiAgICBzZWxsUHJpY2U6IDcwLFxuICAgIHNoZWV0S2V5OiAnY3JvcHNfc3MnLFxuICAgIHJvd0luZGV4OiAyLFxuICAgIGljb246ICdhc3NldHMvc3ByaXRlcy9pY29ucy9jcm9wX3RvbWF0by5wbmcnLFxuICAgIGhpbnQ6ICczXHU1OTI5JyxcbiAgICBkZXNjOiAnM1x1NTkyOScsXG4gIH0sXG4gIGNvcm46IHtcbiAgICBpZDogJ2Nvcm4nLFxuICAgIG5hbWU6ICdcdTkxRDFcdTlFQzRcdTczODlcdTdDNzMnLFxuICAgIHNob3J0TmFtZTogJ1x1NzM4OVx1N0M3MycsXG4gICAgc2Vhc29uczogWydzdW1tZXInLCAnYXV0dW1uJ10sXG4gICAgZ3Jvd3RoRGF5czogNCxcbiAgICByZWdyb3dEYXlzOiAyLFxuICAgIHNlZWRQcmljZTogNjAsXG4gICAgc2VsbFByaWNlOiAxMDAsXG4gICAgc2hlZXRLZXk6ICdjcm9wc19zcycsXG4gICAgcm93SW5kZXg6IDMsXG4gICAgaWNvbjogJ2Fzc2V0cy9zcHJpdGVzL2ljb25zL2Nyb3BfY29ybi5wbmcnLFxuICAgIGhpbnQ6ICc0XHU1OTI5JyxcbiAgICBkZXNjOiAnNFx1NTkyOScsXG4gIH0sXG4gIHdhdGVybWVsb246IHtcbiAgICBpZDogJ3dhdGVybWVsb24nLFxuICAgIG5hbWU6ICdcdTgxMDZcdTc1MUNcdTg5N0ZcdTc0REMnLFxuICAgIHNob3J0TmFtZTogJ1x1ODk3Rlx1NzREQycsXG4gICAgc2Vhc29uczogWydzdW1tZXInXSxcbiAgICBncm93dGhEYXlzOiA1LFxuICAgIHJlZ3Jvd0RheXM6IG51bGwsXG4gICAgc2VlZFByaWNlOiA3MCxcbiAgICBzZWxsUHJpY2U6IDIxMCxcbiAgICBzaGVldEtleTogJ2Nyb3BzX2V4dHJhJyxcbiAgICByb3dJbmRleDogMSxcbiAgICBpY29uOiAnYXNzZXRzL3Nwcml0ZXMvaWNvbnMvY3JvcF93YXRlcm1lbG9uLnBuZycsXG4gICAgaGludDogJzVcdTU5MjknLFxuICAgIGRlc2M6ICc1XHU1OTI5JyxcbiAgfSxcblxuICAvLyA9PT0gXHU3OUNCXHU1QjYzXHU0RjVDXHU3MjY5ID09PVxuICBzd2VldF9wb3RhdG86IHtcbiAgICBpZDogJ3N3ZWV0X3BvdGF0bycsXG4gICAgbmFtZTogJ1x1ODcxQ1x1N0NENlx1N0VBMlx1ODVBRicsXG4gICAgc2hvcnROYW1lOiAnXHU3RUEyXHU4NUFGJyxcbiAgICBzZWFzb25zOiBbJ2F1dHVtbiddLFxuICAgIGdyb3d0aERheXM6IDIsXG4gICAgcmVncm93RGF5czogbnVsbCxcbiAgICBzZWVkUHJpY2U6IDI1LFxuICAgIHNlbGxQcmljZTogNzAsXG4gICAgc2hlZXRLZXk6ICdjcm9wc19leHRyYScsXG4gICAgcm93SW5kZXg6IDIsXG4gICAgaWNvbjogJ2Fzc2V0cy9zcHJpdGVzL2ljb25zL2Nyb3Bfc3dlZXRfcG90YXRvLnBuZycsXG4gICAgaGludDogJzJcdTU5MjknLFxuICAgIGRlc2M6ICcyXHU1OTI5JyxcbiAgfSxcbiAgZWdncGxhbnQ6IHtcbiAgICBpZDogJ2VnZ3BsYW50JyxcbiAgICBuYW1lOiAnXHU3RDJCXHU2Njc2XHU4MzA0XHU1QjUwJyxcbiAgICBzaG9ydE5hbWU6ICdcdTgzMDRcdTVCNTAnLFxuICAgIHNlYXNvbnM6IFsnYXV0dW1uJ10sXG4gICAgZ3Jvd3RoRGF5czogMyxcbiAgICByZWdyb3dEYXlzOiAyLFxuICAgIHNlZWRQcmljZTogNTAsXG4gICAgc2VsbFByaWNlOiA5MCxcbiAgICBzaGVldEtleTogJ2Nyb3BzX2F3JyxcbiAgICByb3dJbmRleDogMCxcbiAgICBpY29uOiAnYXNzZXRzL3Nwcml0ZXMvaWNvbnMvY3JvcF9lZ2dwbGFudC5wbmcnLFxuICAgIGhpbnQ6ICczXHU1OTI5JyxcbiAgICBkZXNjOiAnM1x1NTkyOScsXG4gIH0sXG4gIHB1bXBraW46IHtcbiAgICBpZDogJ3B1bXBraW4nLFxuICAgIG5hbWU6ICdcdTRFMzBcdTY1MzZcdTUzNTdcdTc0REMnLFxuICAgIHNob3J0TmFtZTogJ1x1NTM1N1x1NzREQycsXG4gICAgc2Vhc29uczogWydhdXR1bW4nXSxcbiAgICBncm93dGhEYXlzOiA1LFxuICAgIHJlZ3Jvd0RheXM6IG51bGwsXG4gICAgc2VlZFByaWNlOiA4MCxcbiAgICBzZWxsUHJpY2U6IDI0MCxcbiAgICBzaGVldEtleTogJ2Nyb3BzX2F3JyxcbiAgICByb3dJbmRleDogMSxcbiAgICBpY29uOiAnYXNzZXRzL3Nwcml0ZXMvaWNvbnMvY3JvcF9wdW1wa2luLnBuZycsXG4gICAgaGludDogJzVcdTU5MjknLFxuICAgIGRlc2M6ICc1XHU1OTI5JyxcbiAgfSxcblxuICAvLyA9PT0gXHU1MUFDXHU1QjYzXHU0RjVDXHU3MjY5ID09PVxuICB3aW50ZXJfY2FiYmFnZToge1xuICAgIGlkOiAnd2ludGVyX2NhYmJhZ2UnLFxuICAgIG5hbWU6ICdcdTk3MUNcdTk2NERcdTc2N0RcdTgzREMnLFxuICAgIHNob3J0TmFtZTogJ1x1NzY3RFx1ODNEQycsXG4gICAgc2Vhc29uczogWyd3aW50ZXInXSxcbiAgICBncm93dGhEYXlzOiAzLFxuICAgIHJlZ3Jvd0RheXM6IG51bGwsXG4gICAgc2VlZFByaWNlOiA0NSxcbiAgICBzZWxsUHJpY2U6IDEzNSxcbiAgICBzaGVldEtleTogJ2Nyb3BzX2F3JyxcbiAgICByb3dJbmRleDogMixcbiAgICBpY29uOiAnYXNzZXRzL3Nwcml0ZXMvaWNvbnMvY3JvcF93aW50ZXJfY2FiYmFnZS5wbmcnLFxuICAgIGhpbnQ6ICczXHU1OTI5JyxcbiAgICBkZXNjOiAnM1x1NTkyOScsXG4gIH0sXG4gIGZyb3N0X2JlcnJ5OiB7XG4gICAgaWQ6ICdmcm9zdF9iZXJyeScsXG4gICAgbmFtZTogJ1x1N0VFRlx1N0VBMlx1NTFBQ1x1ODM5MycsXG4gICAgc2hvcnROYW1lOiAnXHU1MUFDXHU4MzkzJyxcbiAgICBzZWFzb25zOiBbJ3dpbnRlciddLFxuICAgIGdyb3d0aERheXM6IDQsXG4gICAgcmVncm93RGF5czogMixcbiAgICBzZWVkUHJpY2U6IDY1LFxuICAgIHNlbGxQcmljZTogMTE1LFxuICAgIHNoZWV0S2V5OiAnY3JvcHNfZXh0cmEnLFxuICAgIHJvd0luZGV4OiAzLFxuICAgIGljb246ICdhc3NldHMvc3ByaXRlcy9pY29ucy9jcm9wX2Zyb3N0X2JlcnJ5LnBuZycsXG4gICAgaGludDogJzRcdTU5MjknLFxuICAgIGRlc2M6ICc0XHU1OTI5JyxcbiAgfSxcbiAgc25vd19sb3R1czoge1xuICAgIGlkOiAnc25vd19sb3R1cycsXG4gICAgbmFtZTogJ1x1NTFCMFx1NUZDM1x1OTZFQVx1ODNCMicsXG4gICAgc2hvcnROYW1lOiAnXHU5NkVBXHU4M0IyJyxcbiAgICBzZWFzb25zOiBbJ3dpbnRlciddLFxuICAgIGdyb3d0aERheXM6IDUsXG4gICAgcmVncm93RGF5czogbnVsbCxcbiAgICBzZWVkUHJpY2U6IDEwMCxcbiAgICBzZWxsUHJpY2U6IDMxMCxcbiAgICBzaGVldEtleTogJ2Nyb3BzX2F3JyxcbiAgICByb3dJbmRleDogMyxcbiAgICBpY29uOiAnYXNzZXRzL3Nwcml0ZXMvaWNvbnMvY3JvcF9zbm93X2xvdHVzLnBuZycsXG4gICAgaGludDogJzVcdTU5MjknLFxuICAgIGRlc2M6ICc1XHU1OTI5JyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBDUk9QX09SREVSOiBDcm9wSWRbXSA9IFtcbiAgJ3JhZGlzaCcsXG4gICdwb3RhdG8nLFxuICAnc3RyYXdiZXJyeScsXG4gICd0b21hdG8nLFxuICAnY29ybicsXG4gICd3YXRlcm1lbG9uJyxcbiAgJ3N3ZWV0X3BvdGF0bycsXG4gICdlZ2dwbGFudCcsXG4gICdwdW1wa2luJyxcbiAgJ3dpbnRlcl9jYWJiYWdlJyxcbiAgJ2Zyb3N0X2JlcnJ5JyxcbiAgJ3Nub3dfbG90dXMnLFxuXTtcblxuZXhwb3J0IGNvbnN0IFFVRVNUUzogUXVlc3REZWZbXSA9IFtcbiAge1xuICAgIGlkOiAncV9maXJzdF9oYXJ2ZXN0JyxcbiAgICB0aXRsZTogJ1x1NjUzNlx1ODNCNycsXG4gICAgZGVzYzogJ1x1NjUzNlx1ODNCNycsXG4gICAga2luZDogJ2hhcnZlc3RfdG90YWwnLFxuICAgIHRhcmdldDogMyxcbiAgICByZXdhcmRHb2xkOiA4MCxcbiAgICByZXdhcmRTZWVkczogeyBjcm9wSWQ6ICdyYWRpc2gnLCBjb3VudDogNCB9LFxuICAgIHJld2FyZExhYmVsOiAnODBHJyxcbiAgfSxcbiAge1xuICAgIGlkOiAncV9kZWxpdmVyXzEwJyxcbiAgICB0aXRsZTogJ1x1NEVBNFx1NEVEOCcsXG4gICAgZGVzYzogJ1x1NEVBNFx1NEVEOCcsXG4gICAga2luZDogJ2RlbGl2ZXJfY3JvcHMnLFxuICAgIHRhcmdldDogMTAsXG4gICAgcmV3YXJkR29sZDogMjIwLFxuICAgIHJld2FyZFNlZWRzOiB7IGNyb3BJZDogJ3N0cmF3YmVycnknLCBjb3VudDogMyB9LFxuICAgIHJld2FyZExhYmVsOiAnMjIwRycsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3FfdW5sb2NrX2ZpZWxkMicsXG4gICAgdGl0bGU6ICdcdTRFMUNcdTc1MzAnLFxuICAgIGRlc2M6ICdcdTVGMDBcdTU3QTYnLFxuICAgIGtpbmQ6ICd1bmxvY2tfZmllbGQyJyxcbiAgICB0YXJnZXQ6IDEsXG4gICAgcmV3YXJkR29sZDogMTUwLFxuICAgIHJld2FyZFNlZWRzOiB7IGNyb3BJZDogJ3BvdGF0bycsIGNvdW50OiA0IH0sXG4gICAgcmV3YXJkTGFiZWw6ICcxNTBHJyxcbiAgfSxcbiAge1xuICAgIGlkOiAncV9lYXJuXzYwMCcsXG4gICAgdGl0bGU6ICdcdTUyMUJcdTY1MzYnLFxuICAgIGRlc2M6ICdcdTkxRDFcdTVFMDEnLFxuICAgIGtpbmQ6ICdlYXJuX2dvbGQnLFxuICAgIHRhcmdldDogNjAwLFxuICAgIHJld2FyZEdvbGQ6IDIwMCxcbiAgICByZXdhcmRNYXhTdGFtaW5hOiAyMCxcbiAgICByZXdhcmRMYWJlbDogJzIwMEcnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdxX2RlbGl2ZXJfMjAnLFxuICAgIHRpdGxlOiAnXHU0RTMwXHU2NTM2JyxcbiAgICBkZXNjOiAnXHU0RUE0XHU0RUQ4JyxcbiAgICBraW5kOiAnZGVsaXZlcl9jcm9wcycsXG4gICAgdGFyZ2V0OiAyMCxcbiAgICByZXdhcmRHb2xkOiA1MDAsXG4gICAgcmV3YXJkU2VlZHM6IHsgY3JvcElkOiAnc25vd19sb3R1cycsIGNvdW50OiAyIH0sXG4gICAgcmV3YXJkTGFiZWw6ICc1MDBHJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRDaGVhcGVzdFNlYXNvbkNyb3Aoc2Vhc29uSWQ6IFNlYXNvbklkKTogQ3JvcElkIHtcbiAgY29uc3QgaW5TZWFzb24gPSBDUk9QX09SREVSLmZpbHRlcigoaWQpID0+IENST1BTW2lkXS5zZWFzb25zLmluY2x1ZGVzKHNlYXNvbklkKSk7XG4gIGluU2Vhc29uLnNvcnQoKGEsIGIpID0+IENST1BTW2FdLnNlZWRQcmljZSAtIENST1BTW2JdLnNlZWRQcmljZSk7XG4gIHJldHVybiBpblNlYXNvblswXSA/PyAncmFkaXNoJztcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUZpZWxkUGxvdHMoZmllbGRJZDogMSB8IDIpOiBQbG90U3RhdGVbXSB7XG4gIGNvbnN0IHBsb3RzOiBQbG90U3RhdGVbXSA9IFtdO1xuICBjb25zdCBjb2xTdGFydCA9IGZpZWxkSWQgPT09IDEgPyBGSUVMRDFfQ09MX1NUQVJUIDogRklFTEQyX0NPTF9TVEFSVDtcbiAgY29uc3Qgcm93U3RhcnQgPSBmaWVsZElkID09PSAxID8gRklFTEQxX1JPV19TVEFSVCA6IEZJRUxEMl9ST1dfU1RBUlQ7XG4gIGNvbnN0IGNvbHMgPSBmaWVsZElkID09PSAxID8gRklFTEQxX0NPTFMgOiBGSUVMRDJfQ09MUztcbiAgY29uc3Qgcm93cyA9IGZpZWxkSWQgPT09IDEgPyBGSUVMRDFfUk9XUyA6IEZJRUxEMl9ST1dTO1xuXG4gIGZvciAobGV0IHIgPSByb3dTdGFydDsgciA8IHJvd1N0YXJ0ICsgcm93czsgcisrKSB7XG4gICAgZm9yIChsZXQgYyA9IGNvbFN0YXJ0OyBjIDwgY29sU3RhcnQgKyBjb2xzOyBjKyspIHtcbiAgICAgIC8vIFByZS10aWxsIDQgc3RhcnRlciBwbG90cyBpbiB0aGUgdG9wLWxlZnQgb2YgRmllbGQgMVxuICAgICAgY29uc3QgaXNTdGFydGVyID0gZmllbGRJZCA9PT0gMSAmJiByID09PSBGSUVMRDFfUk9XX1NUQVJUICYmIGMgPj0gRklFTEQxX0NPTF9TVEFSVCAmJiBjIDw9IEZJRUxEMV9DT0xfU1RBUlQgKyAzO1xuICAgICAgcGxvdHMucHVzaCh7XG4gICAgICAgIGNvbDogYyxcbiAgICAgICAgcm93OiByLFxuICAgICAgICBmaWVsZElkLFxuICAgICAgICB0aWxsZWQ6IGlzU3RhcnRlcixcbiAgICAgICAgd2F0ZXJlZDogZmFsc2UsXG4gICAgICAgIGNyb3BJZDogbnVsbCxcbiAgICAgICAgZ3Jvd3RoRGF5czogMCxcbiAgICAgICAgcmVhZHk6IGZhbHNlLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG4gIHJldHVybiBwbG90cztcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUluaXRpYWxQbG90cyhpbmNsdWRlRmllbGQyID0gdHJ1ZSk6IFBsb3RTdGF0ZVtdIHtcbiAgY29uc3QgcGxvdHMgPSBjcmVhdGVGaWVsZFBsb3RzKDEpO1xuICBpZiAoaW5jbHVkZUZpZWxkMikge1xuICAgIHBsb3RzLnB1c2goLi4uY3JlYXRlRmllbGRQbG90cygyKSk7XG4gIH1cbiAgcmV0dXJuIHBsb3RzO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlRGVmYXVsdFNhdmUoKTogRmFybVNhdmVEYXRhIHtcbiAgcmV0dXJuIHtcbiAgICBzY2hlbWFWZXJzaW9uOiAyLFxuICAgIHNlYXNvbkluZGV4OiAwLFxuICAgIGRheTogMSxcbiAgICB5ZWFyOiAxLFxuICAgIGdvbGQ6IDE1MCxcbiAgICB0b3RhbEVhcm5lZDogMCxcbiAgICB0b3RhbEhhcnZlc3RlZDogMCxcbiAgICBzdGFtaW5hOiBNQVhfU1RBTUlOQSxcbiAgICBtYXhTdGFtaW5hOiBNQVhfU1RBTUlOQSxcbiAgICBob2VMZXZlbDogMSxcbiAgICB3YXRlckxldmVsOiAxLFxuICAgIGZpZWxkMlVubG9ja2VkOiBmYWxzZSxcbiAgICBwcmVmZXJyZWRTZWVkSWQ6ICdyYWRpc2gnLFxuICAgIHNlZWRzOiB7XG4gICAgICByYWRpc2g6IDYsXG4gICAgICBwb3RhdG86IDIsXG4gICAgfSxcbiAgICBoYXJ2ZXN0ZWQ6IHt9LFxuICAgIHF1ZXN0RGVsaXZlcmVkOiB7fSxcbiAgICBjb21wbGV0ZWRRdWVzdHM6IFtdLFxuICAgIHBsb3RzOiBjcmVhdGVJbml0aWFsUGxvdHModHJ1ZSksXG4gIH07XG59XG4iLCAiZXhwb3J0IHR5cGUgU2Z4TmFtZSA9XG4gIHwgJ3RpbGwnXG4gIHwgJ3dhdGVyJ1xuICB8ICdwbGFudCdcbiAgfCAnaGFydmVzdCdcbiAgfCAnY29pbidcbiAgfCAnc2xlZXAnXG4gIHwgJ2NsaWNrJ1xuICB8ICd3YXJuJztcblxuY29uc3QgU0ZYX0ZJTEVTOiBSZWNvcmQ8U2Z4TmFtZSwgc3RyaW5nPiA9IHtcbiAgdGlsbDogJ2Fzc2V0cy9hdWRpby9zZnhfdGlsbC53YXYnLFxuICB3YXRlcjogJ2Fzc2V0cy9hdWRpby9zZnhfd2F0ZXIud2F2JyxcbiAgcGxhbnQ6ICdhc3NldHMvYXVkaW8vc2Z4X3BsYW50LndhdicsXG4gIGhhcnZlc3Q6ICdhc3NldHMvYXVkaW8vc2Z4X2hhcnZlc3Qud2F2JyxcbiAgY29pbjogJ2Fzc2V0cy9hdWRpby9zZnhfY29pbi53YXYnLFxuICBzbGVlcDogJ2Fzc2V0cy9hdWRpby9zZnhfc2xlZXAud2F2JyxcbiAgY2xpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X2NsaWNrLndhdicsXG4gIHdhcm46ICdhc3NldHMvYXVkaW8vc2Z4X3dhcm4ud2F2Jyxcbn07XG5cbmNsYXNzIFNvdW5kTWFuYWdlciB7XG4gIHByaXZhdGUgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBidWZmZXJzID0gbmV3IE1hcDxTZnhOYW1lLCBBdWRpb0J1ZmZlcj4oKTtcbiAgcHJpdmF0ZSBiZ21FbDogSFRNTEF1ZGlvRWxlbWVudCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHVubG9ja2VkID0gZmFsc2U7XG4gIHByaXZhdGUgbXV0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBsb2FkaW5nU3RhcnRlZCA9IGZhbHNlO1xuXG4gIHB1YmxpYyB1bmxvY2soKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudW5sb2NrZWQpIHJldHVybjtcbiAgICB0aGlzLnVubG9ja2VkID0gdHJ1ZTtcblxuICAgIGNvbnN0IEF1ZGlvQ3R4ID0gd2luZG93LkF1ZGlvQ29udGV4dCB8fCAod2luZG93IGFzIHVua25vd24gYXMgeyB3ZWJraXRBdWRpb0NvbnRleHQ6IHR5cGVvZiBBdWRpb0NvbnRleHQgfSkud2Via2l0QXVkaW9Db250ZXh0O1xuICAgIGlmIChBdWRpb0N0eCAmJiAhdGhpcy5jdHgpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIHRoaXMuY3R4ID0gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICAgIGlmICh0aGlzLmN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgICB0aGlzLmN0eC5yZXN1bWUoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgICAgIH1cbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICB0aGlzLmN0eCA9IG51bGw7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKCF0aGlzLmxvYWRpbmdTdGFydGVkKSB7XG4gICAgICB0aGlzLmxvYWRpbmdTdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMucHJlbG9hZFNmeCgpO1xuICAgICAgdGhpcy5zdGFydEJnbSgpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5iZ21FbCAmJiAhdGhpcy5tdXRlZCAmJiB0aGlzLmJnbUVsLnBhdXNlZCkge1xuICAgICAgdGhpcy5iZ21FbC5wbGF5KCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcHJlbG9hZFNmeCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY3R4KSByZXR1cm47XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgKE9iamVjdC5rZXlzKFNGWF9GSUxFUykgYXMgU2Z4TmFtZVtdKS5mb3JFYWNoKGFzeW5jIChuYW1lKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTRlhfRklMRVNbbmFtZV0pO1xuICAgICAgICBpZiAoIXJlcy5vaykgcmV0dXJuO1xuICAgICAgICBjb25zdCBhcnIgPSBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShhcnIpO1xuICAgICAgICB0aGlzLmJ1ZmZlcnMuc2V0KG5hbWUsIGJ1Zik7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgLy8gSWdub3JlIGZldGNoL2RlY29kZSBlcnJvcnMgaW4gaGVhZGxlc3MgZW52aXJvbm1lbnRzXG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmJnbUVsKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGF1ZGlvID0gbmV3IEF1ZGlvKCdhc3NldHMvYXVkaW8vYmdtX2NvenkubXAzJyk7XG4gICAgICBhdWRpby5sb29wID0gdHJ1ZTtcbiAgICAgIGF1ZGlvLnZvbHVtZSA9IDAuMjg7XG4gICAgICB0aGlzLmJnbUVsID0gYXVkaW87XG4gICAgICBpZiAoIXRoaXMubXV0ZWQpIHtcbiAgICAgICAgYXVkaW8ucGxheSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5tdXRlZCA9ICF0aGlzLm11dGVkO1xuICAgIGlmICh0aGlzLmJnbUVsKSB7XG4gICAgICBpZiAodGhpcy5tdXRlZCkge1xuICAgICAgICB0aGlzLmJnbUVsLnBhdXNlKCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMudW5sb2NrZWQpIHtcbiAgICAgICAgdGhpcy5iZ21FbC5wbGF5KCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5U2Z4KG5hbWU6IFNmeE5hbWUsIHZvbHVtZSA9IDAuNzUpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tdXRlZCB8fCAhdGhpcy51bmxvY2tlZCB8fCAhdGhpcy5jdHgpIHJldHVybjtcbiAgICBjb25zdCBidWYgPSB0aGlzLmJ1ZmZlcnMuZ2V0KG5hbWUpO1xuICAgIGlmICghYnVmKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGlmICh0aGlzLmN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgdGhpcy5jdHgucmVzdW1lKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgfVxuICAgICAgY29uc3Qgc3JjID0gdGhpcy5jdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBzcmMuYnVmZmVyID0gYnVmO1xuICAgICAgY29uc3QgZ2FpbiA9IHRoaXMuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHZvbHVtZTtcbiAgICAgIHNyYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KHRoaXMuY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHNyYy5zdGFydCgwKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBhdWRpbyBzY2hlZHVsaW5nIGVycm9yc1xuICAgIH1cbiAgfVxufVxuXG5leHBvcnQgY29uc3Qgc291bmQgPSBuZXcgU291bmRNYW5hZ2VyKCk7XG4iLCAiaW1wb3J0IHsgQ1JPUFMsIGNyZWF0ZURlZmF1bHRTYXZlLCBjcmVhdGVJbml0aWFsUGxvdHMgfSBmcm9tICcuL2RhdGEnO1xuaW1wb3J0IHR5cGUgeyBDcm9wSWQsIEZhcm1TYXZlRGF0YSB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBTQVZFX0tFWSA9ICdtb3JuaW5nX2Rld19mYXJtX3NhdmVfdjInO1xuY29uc3QgTEVHQUNZX1NBVkVfS0VZID0gJ21vcm5pbmdfZGV3X2Zhcm1fc2F2ZV92MSc7XG5jb25zdCBtZW1GYWxsYmFjayA9IG5ldyBNYXA8c3RyaW5nLCB1bmtub3duPigpO1xuXG5mdW5jdGlvbiBzYWZlTG9jYWxHZXQoa2V5OiBzdHJpbmcpOiB1bmtub3duIHwgbnVsbCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gd2luZG93LmxvY2FsU3RvcmFnZS5nZXRJdGVtKGtleSk7XG4gICAgcmV0dXJuIHJhdyA/IEpTT04ucGFyc2UocmF3KSA6IG51bGw7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBtZW1GYWxsYmFjay5nZXQoa2V5KSA/PyBudWxsO1xuICB9XG59XG5cbmZ1bmN0aW9uIHNhZmVMb2NhbFNldChrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgbWVtRmFsbGJhY2suc2V0KGtleSwgdmFsdWUpO1xuICB0cnkge1xuICAgIHdpbmRvdy5sb2NhbFN0b3JhZ2Uuc2V0SXRlbShrZXksIEpTT04uc3RyaW5naWZ5KHZhbHVlKSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBTZWN1cml0eUVycm9yIGluIHNhbmRib3hlZCBpZnJhbWVzXG4gIH1cbn1cblxuZnVuY3Rpb24gc2FmZUxvY2FsRGVsZXRlKGtleTogc3RyaW5nKTogdm9pZCB7XG4gIG1lbUZhbGxiYWNrLmRlbGV0ZShrZXkpO1xuICB0cnkge1xuICAgIHdpbmRvdy5sb2NhbFN0b3JhZ2UucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgU2VjdXJpdHlFcnJvclxuICB9XG59XG5cbmZ1bmN0aW9uIHNhbml0aXplQ3JvcFJlY29yZChvYmo6IHVua25vd24pOiBQYXJ0aWFsPFJlY29yZDxDcm9wSWQsIG51bWJlcj4+IHtcbiAgY29uc3Qgb3V0OiBQYXJ0aWFsPFJlY29yZDxDcm9wSWQsIG51bWJlcj4+ID0ge307XG4gIGlmICghb2JqIHx8IHR5cGVvZiBvYmogIT09ICdvYmplY3QnKSByZXR1cm4gb3V0O1xuICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhvYmogYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgaWYgKGsgaW4gQ1JPUFMgJiYgdHlwZW9mIHYgPT09ICdudW1iZXInICYmIE51bWJlci5pc0Zpbml0ZSh2KSAmJiB2ID4gMCkge1xuICAgICAgb3V0W2sgYXMgQ3JvcElkXSA9IE1hdGguZmxvb3Iodik7XG4gICAgfVxuICB9XG4gIHJldHVybiBvdXQ7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBoeWRyYXRlU2F2ZShyYXc6IHVua25vd24pOiBGYXJtU2F2ZURhdGEge1xuICBjb25zdCBkZWYgPSBjcmVhdGVEZWZhdWx0U2F2ZSgpO1xuICBpZiAoIXJhdyB8fCB0eXBlb2YgcmF3ICE9PSAnb2JqZWN0JykgcmV0dXJuIGRlZjtcbiAgY29uc3QgciA9IHJhdyBhcyBQYXJ0aWFsPEZhcm1TYXZlRGF0YT47XG5cbiAgY29uc3QgZGVmYXVsdFBsb3RzID0gY3JlYXRlSW5pdGlhbFBsb3RzKHRydWUpO1xuICBjb25zdCBwbG90TWFwID0gbmV3IE1hcDxzdHJpbmcsICh0eXBlb2YgZGVmYXVsdFBsb3RzKVtudW1iZXJdPigpO1xuICBmb3IgKGNvbnN0IHAgb2YgZGVmYXVsdFBsb3RzKSB7XG4gICAgcGxvdE1hcC5zZXQoYCR7cC5jb2x9LCR7cC5yb3d9YCwgcCk7XG4gIH1cbiAgaWYgKEFycmF5LmlzQXJyYXkoci5wbG90cykpIHtcbiAgICBmb3IgKGNvbnN0IHAgb2Ygci5wbG90cykge1xuICAgICAgaWYgKHAgJiYgTnVtYmVyLmlzRmluaXRlKHAuY29sKSAmJiBOdW1iZXIuaXNGaW5pdGUocC5yb3cpKSB7XG4gICAgICAgIGNvbnN0IGtleSA9IGAke3AuY29sfSwke3Aucm93fWA7XG4gICAgICAgIGNvbnN0IGV4aXN0aW5nID0gcGxvdE1hcC5nZXQoa2V5KTtcbiAgICAgICAgaWYgKGV4aXN0aW5nKSB7XG4gICAgICAgICAgY29uc3QgdmFsaWRDcm9wID0gcC5jcm9wSWQgJiYgcC5jcm9wSWQgaW4gQ1JPUFMgPyBwLmNyb3BJZCA6IG51bGw7XG4gICAgICAgICAgcGxvdE1hcC5zZXQoa2V5LCB7XG4gICAgICAgICAgICBjb2w6IHAuY29sLFxuICAgICAgICAgICAgcm93OiBwLnJvdyxcbiAgICAgICAgICAgIGZpZWxkSWQ6IGV4aXN0aW5nLmZpZWxkSWQsXG4gICAgICAgICAgICB0aWxsZWQ6IEJvb2xlYW4ocC50aWxsZWQpLFxuICAgICAgICAgICAgd2F0ZXJlZDogQm9vbGVhbihwLndhdGVyZWQpLFxuICAgICAgICAgICAgY3JvcElkOiB2YWxpZENyb3AsXG4gICAgICAgICAgICBncm93dGhEYXlzOiBOdW1iZXIuaXNGaW5pdGUocC5ncm93dGhEYXlzKSA/IE1hdGgubWF4KDAsIHAuZ3Jvd3RoRGF5cykgOiAwLFxuICAgICAgICAgICAgcmVhZHk6IEJvb2xlYW4ocC5yZWFkeSksXG4gICAgICAgICAgfSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBtYXhTdGFtaW5hID1cbiAgICBOdW1iZXIuaXNGaW5pdGUoci5tYXhTdGFtaW5hKSAmJiAoci5tYXhTdGFtaW5hIGFzIG51bWJlcikgPj0gZGVmLm1heFN0YW1pbmFcbiAgICAgID8gTWF0aC5mbG9vcihyLm1heFN0YW1pbmEgYXMgbnVtYmVyKVxuICAgICAgOiBkZWYubWF4U3RhbWluYTtcbiAgY29uc3Qgc3RhbWluYSA9IE51bWJlci5pc0Zpbml0ZShyLnN0YW1pbmEpXG4gICAgPyBNYXRoLm1heCgwLCBNYXRoLm1pbihtYXhTdGFtaW5hLCBNYXRoLmZsb29yKHIuc3RhbWluYSBhcyBudW1iZXIpKSlcbiAgICA6IG1heFN0YW1pbmE7XG5cbiAgY29uc3QgcXVlc3REZWxpdmVyZWQ6IFJlY29yZDxzdHJpbmcsIG51bWJlcj4gPSB7fTtcbiAgaWYgKHIucXVlc3REZWxpdmVyZWQgJiYgdHlwZW9mIHIucXVlc3REZWxpdmVyZWQgPT09ICdvYmplY3QnKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoci5xdWVzdERlbGl2ZXJlZCkpIHtcbiAgICAgIGlmICh0eXBlb2YgdiA9PT0gJ251bWJlcicgJiYgTnVtYmVyLmlzRmluaXRlKHYpICYmIHYgPiAwKSB7XG4gICAgICAgIHF1ZXN0RGVsaXZlcmVkW2tdID0gTWF0aC5mbG9vcih2KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBjb21wbGV0ZWRRdWVzdHMgPSBBcnJheS5pc0FycmF5KHIuY29tcGxldGVkUXVlc3RzKVxuICAgID8gci5jb21wbGV0ZWRRdWVzdHMuZmlsdGVyKChpZCk6IGlkIGlzIHN0cmluZyA9PiB0eXBlb2YgaWQgPT09ICdzdHJpbmcnKVxuICAgIDogW107XG5cbiAgY29uc3QgcHJlZmVycmVkU2VlZElkID1cbiAgICByLnByZWZlcnJlZFNlZWRJZCAmJiByLnByZWZlcnJlZFNlZWRJZCBpbiBDUk9QUyA/IHIucHJlZmVycmVkU2VlZElkIDogZGVmLnByZWZlcnJlZFNlZWRJZDtcblxuICByZXR1cm4ge1xuICAgIHNjaGVtYVZlcnNpb246IDIsXG4gICAgc2Vhc29uSW5kZXg6IE51bWJlci5pc0Zpbml0ZShyLnNlYXNvbkluZGV4KSA/ICgoKHIuc2Vhc29uSW5kZXggYXMgbnVtYmVyKSAlIDQpICsgNCkgJSA0IDogZGVmLnNlYXNvbkluZGV4LFxuICAgIGRheTogTnVtYmVyLmlzRmluaXRlKHIuZGF5KSAmJiAoci5kYXkgYXMgbnVtYmVyKSA+PSAxID8gTWF0aC5mbG9vcihyLmRheSBhcyBudW1iZXIpIDogZGVmLmRheSxcbiAgICB5ZWFyOiBOdW1iZXIuaXNGaW5pdGUoci55ZWFyKSAmJiAoci55ZWFyIGFzIG51bWJlcikgPj0gMSA/IE1hdGguZmxvb3Ioci55ZWFyIGFzIG51bWJlcikgOiBkZWYueWVhcixcbiAgICBnb2xkOiBOdW1iZXIuaXNGaW5pdGUoci5nb2xkKSA/IE1hdGgubWF4KDAsIE1hdGguZmxvb3Ioci5nb2xkIGFzIG51bWJlcikpIDogZGVmLmdvbGQsXG4gICAgdG90YWxFYXJuZWQ6IE51bWJlci5pc0Zpbml0ZShyLnRvdGFsRWFybmVkKSA/IE1hdGgubWF4KDAsIE1hdGguZmxvb3Ioci50b3RhbEVhcm5lZCBhcyBudW1iZXIpKSA6IGRlZi50b3RhbEVhcm5lZCxcbiAgICB0b3RhbEhhcnZlc3RlZDogTnVtYmVyLmlzRmluaXRlKHIudG90YWxIYXJ2ZXN0ZWQpXG4gICAgICA/IE1hdGgubWF4KDAsIE1hdGguZmxvb3Ioci50b3RhbEhhcnZlc3RlZCBhcyBudW1iZXIpKVxuICAgICAgOiBkZWYudG90YWxIYXJ2ZXN0ZWQsXG4gICAgc3RhbWluYSxcbiAgICBtYXhTdGFtaW5hLFxuICAgIGhvZUxldmVsOiByLmhvZUxldmVsID09PSAyID8gMiA6IDEsXG4gICAgd2F0ZXJMZXZlbDogci53YXRlckxldmVsID09PSAyID8gMiA6IDEsXG4gICAgZmllbGQyVW5sb2NrZWQ6IEJvb2xlYW4oci5maWVsZDJVbmxvY2tlZCksXG4gICAgcHJlZmVycmVkU2VlZElkLFxuICAgIHNlZWRzOiByLnNlZWRzICYmIHR5cGVvZiByLnNlZWRzID09PSAnb2JqZWN0JyA/IHNhbml0aXplQ3JvcFJlY29yZChyLnNlZWRzKSA6IHsgLi4uZGVmLnNlZWRzIH0sXG4gICAgaGFydmVzdGVkOiByLmhhcnZlc3RlZCAmJiB0eXBlb2Ygci5oYXJ2ZXN0ZWQgPT09ICdvYmplY3QnID8gc2FuaXRpemVDcm9wUmVjb3JkKHIuaGFydmVzdGVkKSA6IHt9LFxuICAgIHF1ZXN0RGVsaXZlcmVkLFxuICAgIGNvbXBsZXRlZFF1ZXN0cyxcbiAgICBwbG90czogQXJyYXkuZnJvbShwbG90TWFwLnZhbHVlcygpKSxcbiAgfTtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRGYXJtU2F2ZSgpOiBQcm9taXNlPHsgaGFzU2F2ZTogYm9vbGVhbjsgZGF0YTogRmFybVNhdmVEYXRhIH0+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICB0cnkge1xuICAgIGlmIChzdG9yYWdlKSB7XG4gICAgICBjb25zdCByYXcgPSBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgICBzdG9yYWdlLmdldChTQVZFX0tFWSwgbnVsbCksXG4gICAgICAgIG5ldyBQcm9taXNlPG51bGw+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KCgpID0+IHJlc29sdmUobnVsbCksIDUwMCkpLFxuICAgICAgXSk7XG4gICAgICBpZiAocmF3ICYmIHR5cGVvZiByYXcgPT09ICdvYmplY3QnKSB7XG4gICAgICAgIHJldHVybiB7IGhhc1NhdmU6IHRydWUsIGRhdGE6IGh5ZHJhdGVTYXZlKHJhdykgfTtcbiAgICAgIH1cbiAgICAgIC8vIENoZWNrIHYxIHNhdmUgZm9yIHNtb290aCBtaWdyYXRpb25cbiAgICAgIGNvbnN0IGxlZ2FjeSA9IGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICAgIHN0b3JhZ2UuZ2V0KExFR0FDWV9TQVZFX0tFWSwgbnVsbCksXG4gICAgICAgIG5ldyBQcm9taXNlPG51bGw+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KCgpID0+IHJlc29sdmUobnVsbCksIDM1MCkpLFxuICAgICAgXSk7XG4gICAgICBpZiAobGVnYWN5ICYmIHR5cGVvZiBsZWdhY3kgPT09ICdvYmplY3QnKSB7XG4gICAgICAgIHJldHVybiB7IGhhc1NhdmU6IHRydWUsIGRhdGE6IGh5ZHJhdGVTYXZlKGxlZ2FjeSkgfTtcbiAgICAgIH1cbiAgICAgIHJldHVybiB7IGhhc1NhdmU6IGZhbHNlLCBkYXRhOiBjcmVhdGVEZWZhdWx0U2F2ZSgpIH07XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBmYWxsYmFja1xuICB9XG4gIGNvbnN0IGxvY2FsUmF3ID0gc2FmZUxvY2FsR2V0KFNBVkVfS0VZKSA/PyBzYWZlTG9jYWxHZXQoTEVHQUNZX1NBVkVfS0VZKTtcbiAgaWYgKGxvY2FsUmF3ICYmIHR5cGVvZiBsb2NhbFJhdyA9PT0gJ29iamVjdCcpIHtcbiAgICByZXR1cm4geyBoYXNTYXZlOiB0cnVlLCBkYXRhOiBoeWRyYXRlU2F2ZShsb2NhbFJhdykgfTtcbiAgfVxuICByZXR1cm4geyBoYXNTYXZlOiBmYWxzZSwgZGF0YTogY3JlYXRlRGVmYXVsdFNhdmUoKSB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gc2F2ZUZhcm1TdGF0ZShkYXRhOiBGYXJtU2F2ZURhdGEpOiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZSkge1xuICAgIHN0b3JhZ2Uuc2V0KFNBVkVfS0VZLCBkYXRhKS5jYXRjaCgoKSA9PiB7fSk7XG4gIH0gZWxzZSB7XG4gICAgc2FmZUxvY2FsU2V0KFNBVkVfS0VZLCBkYXRhKTtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gY2xlYXJGYXJtU2F2ZSgpOiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZSkge1xuICAgIHN0b3JhZ2UuZGVsZXRlKFNBVkVfS0VZKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgc3RvcmFnZS5kZWxldGUoTEVHQUNZX1NBVkVfS0VZKS5jYXRjaCgoKSA9PiB7fSk7XG4gIH0gZWxzZSB7XG4gICAgc2FmZUxvY2FsRGVsZXRlKFNBVkVfS0VZKTtcbiAgICBzYWZlTG9jYWxEZWxldGUoTEVHQUNZX1NBVkVfS0VZKTtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShnZXREYXRhOiAoKSA9PiBGYXJtU2F2ZURhdGEpOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoXG4gICAgICAoKSA9PiAoe1xuICAgICAgICBbU0FWRV9LRVldOiBnZXREYXRhKCksXG4gICAgICB9KSxcbiAgICAgIHsgaW50ZXJ2YWxNczogMTIwMDAgfVxuICAgICk7XG4gIH1cbiAgcmV0dXJuICgpID0+IHt9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hHYW1lcGFkKGVuYWJsZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgaWYgKCFlbmFibGVkKSB7XG4gICAgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKG51bGwpO1xuICAgIHJldHVybjtcbiAgfVxuICB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoe1xuICAgIGRwYWQ6ICd3YXNkJyxcbiAgICBhOiB7IGxhYmVsOiAnXHU0RTAwXHU5NTJFXHU1MTlDXHU0RjVDJywga2V5OiAnU3BhY2UnIH0sXG4gICAgYjogeyBsYWJlbDogJ1x1NTU0Nlx1NUU5NycsIGtleTogJ0InIH0sXG4gIH0pO1xufVxuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnLi9pbmRleC5qcydcblxuZXhwb3J0IHsgRXZlbnRFbWl0dGVyIH1cbmV4cG9ydCBkZWZhdWx0IEV2ZW50RW1pdHRlclxuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnZXZlbnRlbWl0dGVyMyc7XG5pbXBvcnQge1xuICBDUk9QX09SREVSLFxuICBDUk9QUyxcbiAgREFZU19QRVJfU0VBU09OLFxuICBGSUVMRDJfVU5MT0NLX0NPU1QsXG4gIFFVRVNUUyxcbiAgU0VBU09OX01BUCxcbiAgU0VBU09OUyxcbiAgVElMTF9TVEFNSU5BX0NPU1QsXG4gIFdBVEVSX1NUQU1JTkFfQ09TVCxcbn0gZnJvbSAnLi9kYXRhJztcbmltcG9ydCB7IHNvdW5kIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgdHlwZSB7IENyb3BJZCwgRmFybVNhdmVEYXRhLCBIb3RiYXJJdGVtLCBRdWVzdERlZiwgU2Vhc29uSWQgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IHR5cGUgVWlFdmVudHMgPSB7XG4gIHN0YXJ0TmV3OiBbXTtcbiAgc3RhcnRDb250aW51ZTogW107XG4gIHNlbGVjdFNsb3Q6IFtpbmRleDogbnVtYmVyXTtcbiAgb3BlblNob3A6IFtvcGVuOiBib29sZWFuXTtcbiAgb3BlblF1ZXN0czogW29wZW46IGJvb2xlYW5dO1xuICBidXlTZWVkOiBbY3JvcElkOiBDcm9wSWRdO1xuICBidXlUb29sVXBncmFkZTogW3Rvb2w6ICdob2UnIHwgJ3dhdGVyJ107XG4gIHVubG9ja0ZpZWxkMjogW107XG4gIHNlbGxDcm9wOiBbY3JvcElkOiBDcm9wSWRdO1xuICBzZWxsQWxsOiBbXTtcbiAgZGVsaXZlclF1ZXN0OiBbcXVlc3RJZDogc3RyaW5nXTtcbiAgY2xhaW1RdWVzdDogW3F1ZXN0SWQ6IHN0cmluZ107XG4gIHNsZWVwOiBbXTtcbiAgdG9nZ2xlTXV0ZTogW107XG59O1xuXG5leHBvcnQgaW50ZXJmYWNlIFNsZWVwU3VtbWFyeUNoaXAge1xuICBpY29uOiBzdHJpbmc7XG4gIHRleHQ6IHN0cmluZztcbn1cblxuY29uc3QgSUNPTlMgPSB7XG4gIGNvaW46ICdhc3NldHMvc3ByaXRlcy9pY29ucy9jb2luLnBuZycsXG4gIHNlZWQ6ICdhc3NldHMvc3ByaXRlcy9pY29ucy9zZWVkLnBuZycsXG4gIGJhc2tldDogJ2Fzc2V0cy9zcHJpdGVzL2ljb25zL2Jhc2tldC5wbmcnLFxuICBob2VXb29kOiAnYXNzZXRzL3Nwcml0ZXMvaWNvbnMvaG9lX3dvb2QucG5nJyxcbiAgaG9lQ29wcGVyOiAnYXNzZXRzL3Nwcml0ZXMvaWNvbnMvaG9lX2NvcHBlci5wbmcnLFxuICB3YXRlcldvb2Q6ICdhc3NldHMvc3ByaXRlcy9pY29ucy93YXRlcl93b29kLnBuZycsXG4gIHdhdGVyQ29wcGVyOiAnYXNzZXRzL3Nwcml0ZXMvaWNvbnMvd2F0ZXJfY29wcGVyLnBuZycsXG4gIHNpY2tsZTogJ2Fzc2V0cy9zcHJpdGVzL2ljb25zL3NpY2tsZS5wbmcnLFxuICBzdGFtaW5hOiAnYXNzZXRzL3Nwcml0ZXMvaWNvbnMvdWlfc3RhbWluYS5wbmcnLFxuICBjbG9jazogJ2Fzc2V0cy9zcHJpdGVzL2ljb25zL3VpX2Nsb2NrLnBuZycsXG4gIHJlZ3JvdzogJ2Fzc2V0cy9zcHJpdGVzL2ljb25zL3VpX3JlZ3Jvdy5wbmcnLFxuICBxdWVzdDogJ2Fzc2V0cy9zcHJpdGVzL2ljb25zL3VpX3F1ZXN0LnBuZycsXG4gIHNob3A6ICdhc3NldHMvc3ByaXRlcy9pY29ucy91aV9zaG9wLnBuZycsXG4gIG1vb246ICdhc3NldHMvc3ByaXRlcy9pY29ucy91aV9tb29uLnBuZycsXG4gIGJvb2s6ICdhc3NldHMvc3ByaXRlcy9pY29ucy91aV9ib29rLnBuZycsXG4gIHNvdW5kT246ICdhc3NldHMvc3ByaXRlcy9pY29ucy91aV9zb3VuZF9vbi5wbmcnLFxuICBzb3VuZE9mZjogJ2Fzc2V0cy9zcHJpdGVzL2ljb25zL3VpX3NvdW5kX29mZi5wbmcnLFxuICBsb2NrOiAnYXNzZXRzL3Nwcml0ZXMvaWNvbnMvdWlfbG9jay5wbmcnLFxuICBmaWVsZDogJ2Fzc2V0cy9zcHJpdGVzL2ljb25zL3VpX2ZpZWxkLnBuZycsXG4gIHRyb3BoeTogJ2Fzc2V0cy9zcHJpdGVzL2ljb25zL3VpX3Ryb3BoeS5wbmcnLFxuICBnaWZ0OiAnYXNzZXRzL3Nwcml0ZXMvaWNvbnMvdWlfZ2lmdC5wbmcnLFxuICB3YXRlckRyb3A6ICdhc3NldHMvc3ByaXRlcy9pY29ucy91aV93YXRlcl9kcm9wLnBuZycsXG4gIGNoZWNrOiAnYXNzZXRzL3Nwcml0ZXMvaWNvbnMvdWlfY2hlY2sucG5nJyxcbiAgY2FsZW5kYXI6ICdhc3NldHMvc3ByaXRlcy9pY29ucy91aV9jYWxlbmRhci5wbmcnLFxufSBhcyBjb25zdDtcblxuZnVuY3Rpb24gcHhJbWcoc3JjOiBzdHJpbmcsIHNpemU6IDE2IHwgMTggfCAyMCB8IDI0IHwgMjggfCAzMiB8IDQwIHwgNDQgPSAxOCwgYWx0ID0gJycpOiBzdHJpbmcge1xuICByZXR1cm4gYDxpbWcgY2xhc3M9XCJweC1pY29uIHB4LSR7c2l6ZX1cIiBzcmM9XCIke3NyY31cIiBhbHQ9XCIke2FsdH1cIj5gO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0VG90YWxTZWVkQ291bnQoc2F2ZTogRmFybVNhdmVEYXRhKTogbnVtYmVyIHtcbiAgbGV0IHRvdGFsID0gMDtcbiAgZm9yIChjb25zdCBjb3VudCBvZiBPYmplY3QudmFsdWVzKHNhdmUuc2VlZHMpKSB7XG4gICAgaWYgKGNvdW50ICYmIGNvdW50ID4gMCkgdG90YWwgKz0gY291bnQ7XG4gIH1cbiAgcmV0dXJuIHRvdGFsO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0VG90YWxIYXJ2ZXN0ZWRJbkJhZyhzYXZlOiBGYXJtU2F2ZURhdGEpOiBudW1iZXIge1xuICBsZXQgdG90YWwgPSAwO1xuICBmb3IgKGNvbnN0IGNvdW50IG9mIE9iamVjdC52YWx1ZXMoc2F2ZS5oYXJ2ZXN0ZWQpKSB7XG4gICAgaWYgKGNvdW50ICYmIGNvdW50ID4gMCkgdG90YWwgKz0gY291bnQ7XG4gIH1cbiAgcmV0dXJuIHRvdGFsO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0UXVlc3RQcm9ncmVzcyhzYXZlOiBGYXJtU2F2ZURhdGEsIHF1ZXN0OiBRdWVzdERlZik6IG51bWJlciB7XG4gIHN3aXRjaCAocXVlc3Qua2luZCkge1xuICAgIGNhc2UgJ2hhcnZlc3RfdG90YWwnOlxuICAgICAgcmV0dXJuIE1hdGgubWluKHF1ZXN0LnRhcmdldCwgc2F2ZS50b3RhbEhhcnZlc3RlZCk7XG4gICAgY2FzZSAnZGVsaXZlcl9jcm9wcyc6XG4gICAgICByZXR1cm4gTWF0aC5taW4ocXVlc3QudGFyZ2V0LCBzYXZlLnF1ZXN0RGVsaXZlcmVkW3F1ZXN0LmlkXSA/PyAwKTtcbiAgICBjYXNlICd1bmxvY2tfZmllbGQyJzpcbiAgICAgIHJldHVybiBzYXZlLmZpZWxkMlVubG9ja2VkID8gMSA6IDA7XG4gICAgY2FzZSAnZWFybl9nb2xkJzpcbiAgICAgIHJldHVybiBNYXRoLm1pbihxdWVzdC50YXJnZXQsIHNhdmUudG90YWxFYXJuZWQpO1xuICAgIGRlZmF1bHQ6XG4gICAgICByZXR1cm4gMDtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0QWN0aXZlUXVlc3Qoc2F2ZTogRmFybVNhdmVEYXRhKTogUXVlc3REZWYgfCBudWxsIHtcbiAgZm9yIChjb25zdCBxIG9mIFFVRVNUUykge1xuICAgIGlmICghc2F2ZS5jb21wbGV0ZWRRdWVzdHMuaW5jbHVkZXMocS5pZCkpIHtcbiAgICAgIHJldHVybiBxO1xuICAgIH1cbiAgfVxuICByZXR1cm4gbnVsbDtcbn1cblxuZnVuY3Rpb24gZ2V0UXVlc3RLaW5kSWNvbihraW5kOiBRdWVzdERlZlsna2luZCddKTogc3RyaW5nIHtcbiAgc3dpdGNoIChraW5kKSB7XG4gICAgY2FzZSAnaGFydmVzdF90b3RhbCc6XG4gICAgICByZXR1cm4gSUNPTlMuc2lja2xlO1xuICAgIGNhc2UgJ2RlbGl2ZXJfY3JvcHMnOlxuICAgICAgcmV0dXJuIElDT05TLmJhc2tldDtcbiAgICBjYXNlICd1bmxvY2tfZmllbGQyJzpcbiAgICAgIHJldHVybiBJQ09OUy5maWVsZDtcbiAgICBjYXNlICdlYXJuX2dvbGQnOlxuICAgICAgcmV0dXJuIElDT05TLmNvaW47XG4gIH1cbn1cblxuZnVuY3Rpb24gYnVpbGRRdWVzdFJld2FyZENoaXBzSHRtbChxOiBRdWVzdERlZiwgaWNvblNpemU6IDE2IHwgMTggPSAxNik6IHN0cmluZyB7XG4gIGNvbnN0IHBhcnRzOiBzdHJpbmdbXSA9IFtdO1xuICBpZiAocS5yZXdhcmRHb2xkID4gMCkge1xuICAgIHBhcnRzLnB1c2goYDxzcGFuIGNsYXNzPVwibWluaS1zdGF0XCI+JHtweEltZyhJQ09OUy5jb2luLCBpY29uU2l6ZSl9JHtxLnJld2FyZEdvbGR9PC9zcGFuPmApO1xuICB9XG4gIGlmIChxLnJld2FyZFNlZWRzKSB7XG4gICAgY29uc3QgYyA9IENST1BTW3EucmV3YXJkU2VlZHMuY3JvcElkXTtcbiAgICBwYXJ0cy5wdXNoKFxuICAgICAgYDxzcGFuIGNsYXNzPVwibWluaS1zdGF0XCI+JHtweEltZyhjLmljb24sIGljb25TaXplKX1cdTAwRDcke3EucmV3YXJkU2VlZHMuY291bnR9PC9zcGFuPmBcbiAgICApO1xuICB9XG4gIGlmIChxLnJld2FyZE1heFN0YW1pbmEpIHtcbiAgICBwYXJ0cy5wdXNoKFxuICAgICAgYDxzcGFuIGNsYXNzPVwibWluaS1zdGF0IHJlZ3Jvd1wiPiR7cHhJbWcoSUNPTlMuc3RhbWluYSwgaWNvblNpemUpfSske3EucmV3YXJkTWF4U3RhbWluYX08L3NwYW4+YFxuICAgICk7XG4gIH1cbiAgcmV0dXJuIHBhcnRzLmpvaW4oJycpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gYnVpbGRIb3RiYXJJdGVtcyhzYXZlOiBGYXJtU2F2ZURhdGEpOiBIb3RiYXJJdGVtW10ge1xuICBjb25zdCBpdGVtczogSG90YmFySXRlbVtdID0gW1xuICAgIHtcbiAgICAgIGtpbmQ6ICd0b29sJyxcbiAgICAgIHRvb2xJZDogJ2hvZScsXG4gICAgICBsZXZlbDogc2F2ZS5ob2VMZXZlbCxcbiAgICAgIGxhYmVsOiBzYXZlLmhvZUxldmVsID09PSAyID8gJ1x1OTREQ1x1OTUwNCcgOiAnXHU2NzI4XHU5NTA0JyxcbiAgICAgIGljb246IHNhdmUuaG9lTGV2ZWwgPT09IDIgPyBJQ09OUy5ob2VDb3BwZXIgOiBJQ09OUy5ob2VXb29kLFxuICAgICAgZGVzYzogc2F2ZS5ob2VMZXZlbCA9PT0gMiA/ICdcdTk0RENcdTk1MDQgXHUwMEQ3MycgOiAnXHU2NzI4XHU5NTA0JyxcbiAgICB9LFxuICAgIHtcbiAgICAgIGtpbmQ6ICd0b29sJyxcbiAgICAgIHRvb2xJZDogJ3dhdGVyJyxcbiAgICAgIGxldmVsOiBzYXZlLndhdGVyTGV2ZWwsXG4gICAgICBsYWJlbDogc2F2ZS53YXRlckxldmVsID09PSAyID8gJ1x1OTREQ1x1NThGNicgOiAnXHU2NzI4XHU1OEY2JyxcbiAgICAgIGljb246IHNhdmUud2F0ZXJMZXZlbCA9PT0gMiA/IElDT05TLndhdGVyQ29wcGVyIDogSUNPTlMud2F0ZXJXb29kLFxuICAgICAgZGVzYzogc2F2ZS53YXRlckxldmVsID09PSAyID8gJ1x1OTREQ1x1NThGNiBcdTAwRDczJyA6ICdcdTY3MjhcdTU4RjYnLFxuICAgIH0sXG4gICAge1xuICAgICAga2luZDogJ3Rvb2wnLFxuICAgICAgdG9vbElkOiAnc2lja2xlJyxcbiAgICAgIGxldmVsOiAxLFxuICAgICAgbGFiZWw6ICdcdTk1NzBcdTUyMDAnLFxuICAgICAgaWNvbjogSUNPTlMuc2lja2xlLFxuICAgICAgZGVzYzogJ1x1OTU3MFx1NTIwMCcsXG4gICAgfSxcbiAgXTtcblxuICBmb3IgKGNvbnN0IGNyb3BJZCBvZiBDUk9QX09SREVSKSB7XG4gICAgY29uc3QgY291bnQgPSBzYXZlLnNlZWRzW2Nyb3BJZF0gPz8gMDtcbiAgICBpZiAoY291bnQgPiAwKSB7XG4gICAgICBjb25zdCBkZWYgPSBDUk9QU1tjcm9wSWRdO1xuICAgICAgaXRlbXMucHVzaCh7XG4gICAgICAgIGtpbmQ6ICdzZWVkJyxcbiAgICAgICAgY3JvcElkLFxuICAgICAgICBjb3VudCxcbiAgICAgICAgbGFiZWw6IGRlZi5zaG9ydE5hbWUsXG4gICAgICAgIGljb246IGRlZi5pY29uLFxuICAgICAgICBkZXNjOiBkZWYubmFtZSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIGZvciAoY29uc3QgY3JvcElkIG9mIENST1BfT1JERVIpIHtcbiAgICBjb25zdCBjb3VudCA9IHNhdmUuaGFydmVzdGVkW2Nyb3BJZF0gPz8gMDtcbiAgICBpZiAoY291bnQgPiAwKSB7XG4gICAgICBjb25zdCBkZWYgPSBDUk9QU1tjcm9wSWRdO1xuICAgICAgaXRlbXMucHVzaCh7XG4gICAgICAgIGtpbmQ6ICdjcm9wJyxcbiAgICAgICAgY3JvcElkLFxuICAgICAgICBjb3VudCxcbiAgICAgICAgbGFiZWw6IGRlZi5zaG9ydE5hbWUsXG4gICAgICAgIGljb246IGRlZi5pY29uLFxuICAgICAgICBkZXNjOiBkZWYubmFtZSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHJldHVybiBpdGVtcztcbn1cblxuZXhwb3J0IGNsYXNzIEZhcm1VSSBleHRlbmRzIEV2ZW50RW1pdHRlcjxVaUV2ZW50cz4ge1xuICBwcml2YXRlIHRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICBwcml2YXRlIGJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blN0YXJ0TGFiZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0LWxhYmVsJykhO1xuICBwcml2YXRlIGJ0bkNvbnRpbnVlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jb250aW51ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgaHVkVG9wID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC10b3AnKSE7XG4gIHByaXZhdGUgaHVkQm90dG9tID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1ib3R0b20nKSE7XG4gIHByaXZhdGUgaHVkU2Vhc29uID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zZWFzb24nKSE7XG4gIHByaXZhdGUgaHVkU2Vhc29uSWNvbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2Vhc29uLWljb24nKSBhcyBIVE1MSW1hZ2VFbGVtZW50O1xuICBwcml2YXRlIGh1ZFNlYXNvblRleHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNlYXNvbi10ZXh0JykhO1xuICBwcml2YXRlIGh1ZERheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtZGF5JykhO1xuICBwcml2YXRlIGh1ZEdvbGQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWdvbGQnKSE7XG4gIHByaXZhdGUgaHVkU2VlZHNUb3RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2VlZHMtdG90YWwnKSE7XG4gIHByaXZhdGUgaHVkU3RhbWluYUxhYmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zdGFtaW5hLWxhYmVsJykhO1xuICBwcml2YXRlIGh1ZFN0YW1pbmFGaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zdGFtaW5hLWZpbGwnKSE7XG4gIHByaXZhdGUgaHVkSG90YmFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1ob3RiYXInKSE7XG4gIHByaXZhdGUgaW5mb1N0cmlwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2luZm8tc3RyaXAnKSE7XG5cbiAgcHJpdmF0ZSBodWRRdWVzdFRyYWNrZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXF1ZXN0LXRyYWNrZXInKSE7XG4gIHByaXZhdGUgdHJhY2tlckxlZnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHJhY2tlci1sZWZ0JykhO1xuICBwcml2YXRlIHRyYWNrZXJBY3Rpb25CdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHJhY2tlci1hY3Rpb24tYnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgcXVlc3RCYWRnZURvdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdxdWVzdC1iYWRnZS1kb3QnKSE7XG5cbiAgcHJpdmF0ZSBidG5RdWVzdHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXF1ZXN0cycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blNob3AgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXNob3AnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5TbGVlcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc2xlZXAnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5IZWxwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1oZWxwJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk11dGVJY29uID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlLWljb24nKSBhcyBIVE1MSW1hZ2VFbGVtZW50O1xuXG4gIHByaXZhdGUgc2hvcE1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Nob3AtbW9kYWwnKSE7XG4gIHByaXZhdGUgc2hvcEdvbGQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2hvcC1nb2xkJykhO1xuICBwcml2YXRlIHNob3BCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Nob3AtYm9keScpITtcbiAgcHJpdmF0ZSB0YWJCdXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGFiLWJ1eScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHRhYlNlbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGFiLXNlbGwnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5TZWxsQWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zZWxsLWFsbCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkNsb3NlU2hvcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY2xvc2Utc2hvcCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgcXVlc3RNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdxdWVzdC1tb2RhbCcpITtcbiAgcHJpdmF0ZSBxdWVzdEJvZHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncXVlc3QtYm9keScpITtcbiAgcHJpdmF0ZSBidG5DbG9zZVF1ZXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jbG9zZS1xdWVzdCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgaGVscE1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2hlbHAtbW9kYWwnKSE7XG4gIHByaXZhdGUgaGVscEJvZHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaGVscC1ib2R5JykhO1xuICBwcml2YXRlIGhlbHBUYWJHdWlkZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdoZWxwLXRhYi1ndWlkZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGhlbHBUYWJDcm9wcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdoZWxwLXRhYi1jcm9wcycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkNsb3NlSGVscCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY2xvc2UtaGVscCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgdG9hc3RCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9hc3QtYmFubmVyJykhO1xuICBwcml2YXRlIHNsZWVwQ3VydGFpbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbGVlcC1jdXJ0YWluJykhO1xuICBwcml2YXRlIHNsZWVwVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2xlZXAtdGl0bGUnKSE7XG4gIHByaXZhdGUgc2xlZXBTdGF0cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbGVlcC1zdGF0cycpITtcblxuICBwcml2YXRlIHRvYXN0VGltZXI6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHNob3BUYWI6ICdidXknIHwgJ3NlbGwnID0gJ2J1eSc7XG4gIHByaXZhdGUgaGVscFRhYjogJ2d1aWRlJyB8ICdjcm9wcycgPSAnZ3VpZGUnO1xuICBwcml2YXRlIGxhc3RTYXZlOiBGYXJtU2F2ZURhdGEgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBsYXN0U2VsZWN0ZWRTbG90ID0gMDtcbiAgcHJpdmF0ZSBjb250ZXh0T3ZlcnJpZGVIdG1sOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcigpO1xuICAgIHRoaXMucHJlbG9hZEljb25zKCk7XG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gICAgdGhpcy5yZW5kZXJIZWxwKCk7XG4gIH1cblxuICBwcml2YXRlIHByZWxvYWRJY29ucygpOiB2b2lkIHtcbiAgICBjb25zdCB1cmxzID0gbmV3IFNldDxzdHJpbmc+KFtcbiAgICAgIC4uLk9iamVjdC52YWx1ZXMoSUNPTlMpLFxuICAgICAgLi4uU0VBU09OUy5tYXAoKHMpID0+IHMuaWNvbiksXG4gICAgICAuLi5DUk9QX09SREVSLm1hcCgoaWQpID0+IENST1BTW2lkXS5pY29uKSxcbiAgICBdKTtcbiAgICBmb3IgKGNvbnN0IHVybCBvZiB1cmxzKSB7XG4gICAgICBjb25zdCBpbWcgPSBuZXcgSW1hZ2UoKTtcbiAgICAgIGltZy5zcmMgPSB1cmw7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBzb3VuZC51bmxvY2soKTtcbiAgICAgIHNvdW5kLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLmVtaXQoJ3N0YXJ0TmV3Jyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkNvbnRpbnVlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgc291bmQudW5sb2NrKCk7XG4gICAgICBzb3VuZC5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5lbWl0KCdzdGFydENvbnRpbnVlJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blF1ZXN0cy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHNvdW5kLnVubG9jaygpO1xuICAgICAgc291bmQucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIGNvbnN0IGlzT3BlbiA9ICF0aGlzLnF1ZXN0TW9kYWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuZW1pdCgnb3BlblF1ZXN0cycsICFpc09wZW4pO1xuICAgIH0pO1xuXG4gICAgdGhpcy50cmFja2VyQWN0aW9uQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgc291bmQudW5sb2NrKCk7XG4gICAgICBzb3VuZC5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgY29uc3Qgc2F2ZSA9IHRoaXMubGFzdFNhdmU7XG4gICAgICBpZiAoIXNhdmUpIHJldHVybjtcbiAgICAgIGNvbnN0IGFjdGl2ZSA9IGdldEFjdGl2ZVF1ZXN0KHNhdmUpO1xuICAgICAgaWYgKCFhY3RpdmUpIHtcbiAgICAgICAgdGhpcy5lbWl0KCdvcGVuUXVlc3RzJywgdHJ1ZSk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHByb2cgPSBnZXRRdWVzdFByb2dyZXNzKHNhdmUsIGFjdGl2ZSk7XG4gICAgICBpZiAocHJvZyA+PSBhY3RpdmUudGFyZ2V0KSB7XG4gICAgICAgIHRoaXMuZW1pdCgnY2xhaW1RdWVzdCcsIGFjdGl2ZS5pZCk7XG4gICAgICB9IGVsc2UgaWYgKGFjdGl2ZS5raW5kID09PSAnZGVsaXZlcl9jcm9wcycgJiYgZ2V0VG90YWxIYXJ2ZXN0ZWRJbkJhZyhzYXZlKSA+IDApIHtcbiAgICAgICAgdGhpcy5lbWl0KCdkZWxpdmVyUXVlc3QnLCBhY3RpdmUuaWQpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5lbWl0KCdvcGVuUXVlc3RzJywgdHJ1ZSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkNsb3NlUXVlc3QuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBzb3VuZC5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5lbWl0KCdvcGVuUXVlc3RzJywgZmFsc2UpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5xdWVzdE1vZGFsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGlmIChlLnRhcmdldCA9PT0gdGhpcy5xdWVzdE1vZGFsKSB7XG4gICAgICAgIHNvdW5kLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICAgIHRoaXMuZW1pdCgnb3BlblF1ZXN0cycsIGZhbHNlKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuYnRuU2hvcC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHNvdW5kLnVubG9jaygpO1xuICAgICAgc291bmQucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIGNvbnN0IGlzT3BlbiA9ICF0aGlzLnNob3BNb2RhbC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5lbWl0KCdvcGVuU2hvcCcsICFpc09wZW4pO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5DbG9zZVNob3AuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBzb3VuZC5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5lbWl0KCdvcGVuU2hvcCcsIGZhbHNlKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2hvcE1vZGFsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGlmIChlLnRhcmdldCA9PT0gdGhpcy5zaG9wTW9kYWwpIHtcbiAgICAgICAgc291bmQucGxheVNmeCgnY2xpY2snKTtcbiAgICAgICAgdGhpcy5lbWl0KCdvcGVuU2hvcCcsIGZhbHNlKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMudGFiQnV5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgc291bmQucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuc2hvcFRhYiA9ICdidXknO1xuICAgICAgdGhpcy5yZW5kZXJTaG9wKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnRhYlNlbGwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBzb3VuZC5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5zaG9wVGFiID0gJ3NlbGwnO1xuICAgICAgdGhpcy5yZW5kZXJTaG9wKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blNlbGxBbGwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBzb3VuZC51bmxvY2soKTtcbiAgICAgIHRoaXMuZW1pdCgnc2VsbEFsbCcpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5TbGVlcC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHNvdW5kLnVubG9jaygpO1xuICAgICAgc291bmQucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuZW1pdCgnc2xlZXAnKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuSGVscC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHNvdW5kLnVubG9jaygpO1xuICAgICAgc291bmQucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuc2hvcE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5xdWVzdE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5oZWxwTW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnJlbmRlckhlbHAoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuaGVscFRhYkd1aWRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgc291bmQucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuaGVscFRhYiA9ICdndWlkZSc7XG4gICAgICB0aGlzLnJlbmRlckhlbHAoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuaGVscFRhYkNyb3BzLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgc291bmQucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuaGVscFRhYiA9ICdjcm9wcyc7XG4gICAgICB0aGlzLnJlbmRlckhlbHAoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuQ2xvc2VIZWxwLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgc291bmQucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuaGVscE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5oZWxwTW9kYWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgaWYgKGUudGFyZ2V0ID09PSB0aGlzLmhlbHBNb2RhbCkge1xuICAgICAgICBzb3VuZC5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgICB0aGlzLmhlbHBNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHNvdW5kLnVubG9jaygpO1xuICAgICAgdGhpcy5lbWl0KCd0b2dnbGVNdXRlJyk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgc2V0SGFzU2F2ZShoYXNTYXZlOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5idG5Db250aW51ZS5zdHlsZS5kaXNwbGF5ID0gaGFzU2F2ZSA/ICdpbmxpbmUtZmxleCcgOiAnbm9uZSc7XG4gICAgdGhpcy5idG5TdGFydExhYmVsLnRleHRDb250ZW50ID0gaGFzU2F2ZSA/ICdcdTkxQ0RcdTY1QjBcdTVGMDBcdTU5Q0InIDogJ1x1NUYwMFx1NTlDQlx1ODAxNVx1NzlDRCc7XG4gIH1cblxuICBwdWJsaWMgc2hvd1RpdGxlKHZpc2libGU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBpZiAodmlzaWJsZSkge1xuICAgICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmh1ZFRvcC5zdHlsZS5kaXNwbGF5ID0gJ25vbmUnO1xuICAgICAgdGhpcy5odWRCb3R0b20uc3R5bGUuZGlzcGxheSA9ICdub25lJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmh1ZFRvcC5zdHlsZS5kaXNwbGF5ID0gJ2ZsZXgnO1xuICAgICAgdGhpcy5odWRCb3R0b20uc3R5bGUuZGlzcGxheSA9ICdmbGV4JztcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2V0TXV0ZUJ1dHRvbihtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuYnRuTXV0ZUljb24uc3JjID0gbXV0ZWQgPyBJQ09OUy5zb3VuZE9mZiA6IElDT05TLnNvdW5kT247XG4gICAgdGhpcy5idG5NdXRlSWNvbi5hbHQgPSBtdXRlZCA/ICdcdTk3NTlcdTk3RjMnIDogJ1x1OTdGM1x1NjU0OCc7XG4gIH1cblxuICBwdWJsaWMgaXNNb2RhbE9wZW4oKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIChcbiAgICAgICF0aGlzLnNob3BNb2RhbC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpIHx8XG4gICAgICAhdGhpcy5xdWVzdE1vZGFsLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykgfHxcbiAgICAgICF0aGlzLmhlbHBNb2RhbC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpXG4gICAgKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRTaG9wT3BlbihvcGVuOiBib29sZWFuKTogdm9pZCB7XG4gICAgaWYgKG9wZW4pIHtcbiAgICAgIHRoaXMuaGVscE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5xdWVzdE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5zaG9wTW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnJlbmRlclNob3AoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zaG9wTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNldFF1ZXN0c09wZW4ob3BlbjogYm9vbGVhbik6IHZvaWQge1xuICAgIGlmIChvcGVuKSB7XG4gICAgICB0aGlzLmhlbHBNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuc2hvcE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5xdWVzdE1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5yZW5kZXJRdWVzdHMoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5xdWVzdE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBjbG9zZU1vZGFscygpOiB2b2lkIHtcbiAgICB0aGlzLnNob3BNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnF1ZXN0TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5oZWxwTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gIH1cblxuICBwdWJsaWMgc2V0Q29udGV4dEluZm8oaHRtbDogc3RyaW5nIHwgbnVsbCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmNvbnRleHRPdmVycmlkZUh0bWwgPT09IGh0bWwpIHJldHVybjtcbiAgICB0aGlzLmNvbnRleHRPdmVycmlkZUh0bWwgPSBodG1sO1xuICAgIHRoaXMucmVmcmVzaEluZm9TdHJpcCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFNlbGVjdGVkSXRlbVN0cmlwSHRtbChpdGVtOiBIb3RiYXJJdGVtKTogc3RyaW5nIHtcbiAgICBpZiAoaXRlbS5raW5kID09PSAndG9vbCcpIHtcbiAgICAgIGNvbnN0IHN0YW1pbmFDb3N0ID1cbiAgICAgICAgaXRlbS50b29sSWQgPT09ICdob2UnXG4gICAgICAgICAgPyBgLSR7VElMTF9TVEFNSU5BX0NPU1R9YFxuICAgICAgICAgIDogaXRlbS50b29sSWQgPT09ICd3YXRlcidcbiAgICAgICAgICA/IGAtJHtXQVRFUl9TVEFNSU5BX0NPU1R9YFxuICAgICAgICAgIDogJzAnO1xuICAgICAgY29uc3QgcmFuZ2VCYWRnZSA9IGl0ZW0ubGV2ZWwgPT09IDIgPyBgPHNwYW4gY2xhc3M9XCJpbmZvLWNoaXBcIj5cdTAwRDczPC9zcGFuPmAgOiAnJztcbiAgICAgIHJldHVybiBgXG4gICAgICAgIDxzcGFuIGNsYXNzPVwiaW5mby1jaGlwXCI+JHtweEltZyhpdGVtLmljb24sIDE4KX0ke2l0ZW0ubGFiZWx9PC9zcGFuPlxuICAgICAgICAke3JhbmdlQmFkZ2V9XG4gICAgICAgIDxzcGFuIGNsYXNzPVwiaW5mby1jaGlwXCI+JHtweEltZyhJQ09OUy5zdGFtaW5hLCAxNil9JHtzdGFtaW5hQ29zdH08L3NwYW4+XG4gICAgICBgO1xuICAgIH1cbiAgICBpZiAoaXRlbS5raW5kID09PSAnc2VlZCcpIHtcbiAgICAgIGNvbnN0IGRlZiA9IENST1BTW2l0ZW0uY3JvcElkXTtcbiAgICAgIGNvbnN0IHNlYXNvbkltZ3MgPSBkZWYuc2Vhc29ucy5tYXAoKHMpID0+IHB4SW1nKFNFQVNPTl9NQVBbc10uaWNvbiwgMTYsIFNFQVNPTl9NQVBbc10ubmFtZSkpLmpvaW4oJycpO1xuICAgICAgY29uc3QgcmVncm93ID0gZGVmLnJlZ3Jvd0RheXMgPyBgPHNwYW4gY2xhc3M9XCJpbmZvLWNoaXBcIj4ke3B4SW1nKElDT05TLnJlZ3JvdywgMTYpfSR7ZGVmLnJlZ3Jvd0RheXN9XHU1OTI5PC9zcGFuPmAgOiAnJztcbiAgICAgIHJldHVybiBgXG4gICAgICAgIDxzcGFuIGNsYXNzPVwiaW5mby1jaGlwXCI+JHtweEltZyhkZWYuaWNvbiwgMTgpfSR7ZGVmLm5hbWV9PC9zcGFuPlxuICAgICAgICA8c3BhbiBjbGFzcz1cImluZm8tY2hpcFwiPiR7c2Vhc29uSW1nc308L3NwYW4+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwiaW5mby1jaGlwXCI+JHtweEltZyhJQ09OUy5jbG9jaywgMTYpfSR7ZGVmLmdyb3d0aERheXN9XHU1OTI5PC9zcGFuPlxuICAgICAgICAke3JlZ3Jvd31cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJpbmZvLWNoaXBcIj4ke3B4SW1nKElDT05TLmNvaW4sIDE2KX0ke2RlZi5zZWxsUHJpY2V9PC9zcGFuPlxuICAgICAgYDtcbiAgICB9XG4gICAgY29uc3QgZGVmID0gQ1JPUFNbaXRlbS5jcm9wSWRdO1xuICAgIHJldHVybiBgXG4gICAgICA8c3BhbiBjbGFzcz1cImluZm8tY2hpcFwiPiR7cHhJbWcoZGVmLmljb24sIDE4KX0ke2RlZi5uYW1lfSBcdTAwRDcke2l0ZW0uY291bnR9PC9zcGFuPlxuICAgICAgPHNwYW4gY2xhc3M9XCJpbmZvLWNoaXBcIj4ke3B4SW1nKElDT05TLmNvaW4sIDE2KX0ke2RlZi5zZWxsUHJpY2V9PC9zcGFuPlxuICAgIGA7XG4gIH1cblxuICBwcml2YXRlIHJlZnJlc2hJbmZvU3RyaXAoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuY29udGV4dE92ZXJyaWRlSHRtbCkge1xuICAgICAgdGhpcy5pbmZvU3RyaXAuaW5uZXJIVE1MID0gdGhpcy5jb250ZXh0T3ZlcnJpZGVIdG1sO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAoIXRoaXMubGFzdFNhdmUpIHJldHVybjtcbiAgICBjb25zdCBpdGVtcyA9IGJ1aWxkSG90YmFySXRlbXModGhpcy5sYXN0U2F2ZSk7XG4gICAgY29uc3QgYWN0aXZlID0gaXRlbXNbdGhpcy5sYXN0U2VsZWN0ZWRTbG90XSA/PyBpdGVtc1swXTtcbiAgICBpZiAoYWN0aXZlKSB7XG4gICAgICB0aGlzLmluZm9TdHJpcC5pbm5lckhUTUwgPSB0aGlzLmJ1aWxkU2VsZWN0ZWRJdGVtU3RyaXBIdG1sKGFjdGl2ZSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNob3dUb2FzdChtc2c6IHN0cmluZywgZHVyYXRpb24gPSAyMjAwLCBpY29uPzogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy50b2FzdEJhbm5lci5pbm5lckhUTUwgPSBpY29uID8gYCR7cHhJbWcoaWNvbiwgMTgpfTxzcGFuPiR7bXNnfTwvc3Bhbj5gIDogYDxzcGFuPiR7bXNnfTwvc3Bhbj5gO1xuICAgIHRoaXMudG9hc3RCYW5uZXIuY2xhc3NMaXN0LmFkZCgndmlzaWJsZScpO1xuICAgIGlmICh0aGlzLnRvYXN0VGltZXIgIT09IG51bGwpIHtcbiAgICAgIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy50b2FzdFRpbWVyKTtcbiAgICB9XG4gICAgdGhpcy50b2FzdFRpbWVyID0gd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgdGhpcy50b2FzdEJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gICAgICB0aGlzLnRvYXN0VGltZXIgPSBudWxsO1xuICAgIH0sIGR1cmF0aW9uKTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93U2xlZXBDdXJ0YWluKFxuICAgIHZpc2libGU6IGJvb2xlYW4sXG4gICAgdGl0bGVJY29uOiBzdHJpbmcgPSBJQ09OUy5tb29uLFxuICAgIHRpdGxlVGV4dCA9ICdcdTRGMTFcdTYwNkYnLFxuICAgIGNoaXBzOiBTbGVlcFN1bW1hcnlDaGlwW10gPSBbXVxuICApOiB2b2lkIHtcbiAgICB0aGlzLnNsZWVwVGl0bGUuaW5uZXJIVE1MID0gYCR7cHhJbWcodGl0bGVJY29uLCAyOCl9PHNwYW4+JHt0aXRsZVRleHR9PC9zcGFuPmA7XG4gICAgdGhpcy5zbGVlcFN0YXRzLmlubmVySFRNTCA9IGNoaXBzXG4gICAgICAubWFwKChjKSA9PiBgPHNwYW4gY2xhc3M9XCJzdGF0LWNoaXBcIj4ke3B4SW1nKGMuaWNvbiwgMTgpfTxzcGFuPiR7Yy50ZXh0fTwvc3Bhbj48L3NwYW4+YClcbiAgICAgIC5qb2luKCcnKTtcbiAgICBpZiAodmlzaWJsZSkge1xuICAgICAgdGhpcy5zbGVlcEN1cnRhaW4uY2xhc3NMaXN0LmFkZCgndmlzaWJsZScpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNsZWVwQ3VydGFpbi5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHN5bmNTdGF0ZShzYXZlOiBGYXJtU2F2ZURhdGEsIHNlbGVjdGVkU2xvdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5sYXN0U2F2ZSA9IHNhdmU7XG4gICAgdGhpcy5sYXN0U2VsZWN0ZWRTbG90ID0gc2VsZWN0ZWRTbG90O1xuXG4gICAgY29uc3Qgc2Vhc29uID0gU0VBU09OU1tzYXZlLnNlYXNvbkluZGV4XTtcbiAgICB0aGlzLmh1ZFNlYXNvbi5jbGFzc05hbWUgPSBgc3RhdC1jaGlwICR7c2Vhc29uLmNzc0NsYXNzfWA7XG4gICAgdGhpcy5odWRTZWFzb25JY29uLnNyYyA9IHNlYXNvbi5pY29uO1xuICAgIHRoaXMuaHVkU2Vhc29uSWNvbi5hbHQgPSBzZWFzb24ubmFtZTtcbiAgICB0aGlzLmh1ZFNlYXNvblRleHQudGV4dENvbnRlbnQgPSBzZWFzb24ubmFtZTtcbiAgICB0aGlzLmh1ZERheS50ZXh0Q29udGVudCA9IGAke3NhdmUueWVhcn1cdTVFNzQgJHtzYXZlLmRheX0vJHtEQVlTX1BFUl9TRUFTT059YDtcbiAgICB0aGlzLmh1ZEdvbGQudGV4dENvbnRlbnQgPSBgJHtzYXZlLmdvbGR9YDtcbiAgICB0aGlzLnNob3BHb2xkLnRleHRDb250ZW50ID0gYCR7c2F2ZS5nb2xkfWA7XG5cbiAgICBjb25zdCB0b3RhbFNlZWRzID0gZ2V0VG90YWxTZWVkQ291bnQoc2F2ZSk7XG4gICAgdGhpcy5odWRTZWVkc1RvdGFsLnRleHRDb250ZW50ID0gYCR7dG90YWxTZWVkc31gO1xuXG4gICAgdGhpcy5odWRTdGFtaW5hTGFiZWwudGV4dENvbnRlbnQgPSBgJHtzYXZlLnN0YW1pbmF9LyR7c2F2ZS5tYXhTdGFtaW5hfWA7XG4gICAgY29uc3QgcGN0ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCAoc2F2ZS5zdGFtaW5hIC8gc2F2ZS5tYXhTdGFtaW5hKSAqIDEwMCkpO1xuICAgIHRoaXMuaHVkU3RhbWluYUZpbGwuc3R5bGUud2lkdGggPSBgJHtwY3R9JWA7XG4gICAgdGhpcy5odWRTdGFtaW5hRmlsbC5zdHlsZS5iYWNrZ3JvdW5kID1cbiAgICAgIHBjdCA+IDQ1ID8gJyM3NmI4NWMnIDogcGN0ID4gMjAgPyAnI2U1YTkzYycgOiAnI2Q5NmI1Mic7XG5cbiAgICB0aGlzLnJlbmRlclF1ZXN0VHJhY2tlcihzYXZlKTtcbiAgICB0aGlzLnJlbmRlckhvdGJhcihzYXZlLCBzZWxlY3RlZFNsb3QpO1xuICAgIHRoaXMucmVmcmVzaEluZm9TdHJpcCgpO1xuXG4gICAgaWYgKCF0aGlzLnNob3BNb2RhbC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpKSB7XG4gICAgICB0aGlzLnJlbmRlclNob3AoKTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLnF1ZXN0TW9kYWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSkge1xuICAgICAgdGhpcy5yZW5kZXJRdWVzdHMoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclF1ZXN0VHJhY2tlcihzYXZlOiBGYXJtU2F2ZURhdGEpOiB2b2lkIHtcbiAgICBjb25zdCBhY3RpdmUgPSBnZXRBY3RpdmVRdWVzdChzYXZlKTtcbiAgICBpZiAoIWFjdGl2ZSkge1xuICAgICAgdGhpcy5odWRRdWVzdFRyYWNrZXIuc3R5bGUuZGlzcGxheSA9ICdmbGV4JztcbiAgICAgIHRoaXMudHJhY2tlckxlZnQuaW5uZXJIVE1MID0gYFxuICAgICAgICAke3B4SW1nKElDT05TLnRyb3BoeSwgMjApfVxuICAgICAgICA8c3BhbiBjbGFzcz1cInRyYWNrZXItcHJvZ1wiPiR7UVVFU1RTLmxlbmd0aH0vJHtRVUVTVFMubGVuZ3RofTwvc3Bhbj5cbiAgICAgIGA7XG4gICAgICB0aGlzLnRyYWNrZXJBY3Rpb25CdG4udGV4dENvbnRlbnQgPSAnXHU4QkIwXHU1RjU1JztcbiAgICAgIHRoaXMudHJhY2tlckFjdGlvbkJ0bi5jbGFzc05hbWUgPSAncGl4ZWwtYnRuIHNtYWxsJztcbiAgICAgIHRoaXMucXVlc3RCYWRnZURvdC5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3QgcHJvZyA9IGdldFF1ZXN0UHJvZ3Jlc3Moc2F2ZSwgYWN0aXZlKTtcbiAgICBjb25zdCBjYW5DbGFpbSA9IHByb2cgPj0gYWN0aXZlLnRhcmdldDtcbiAgICBjb25zdCBiYWdDb3VudCA9IGdldFRvdGFsSGFydmVzdGVkSW5CYWcoc2F2ZSk7XG4gICAgY29uc3QgY2FuRGVsaXZlciA9ICFjYW5DbGFpbSAmJiBhY3RpdmUua2luZCA9PT0gJ2RlbGl2ZXJfY3JvcHMnICYmIGJhZ0NvdW50ID4gMDtcblxuICAgIHRoaXMuaHVkUXVlc3RUcmFja2VyLnN0eWxlLmRpc3BsYXkgPSAnZmxleCc7XG4gICAgdGhpcy50cmFja2VyTGVmdC5pbm5lckhUTUwgPSBgXG4gICAgICAke3B4SW1nKGdldFF1ZXN0S2luZEljb24oYWN0aXZlLmtpbmQpLCAyMCl9XG4gICAgICA8c3BhbiBjbGFzcz1cInRyYWNrZXItcHJvZ1wiPiR7YWN0aXZlLnRpdGxlfSAke3Byb2d9LyR7YWN0aXZlLnRhcmdldH08L3NwYW4+XG4gICAgICA8c3BhbiBjbGFzcz1cInRyYWNrZXItcmV3YXJkc1wiPiR7YnVpbGRRdWVzdFJld2FyZENoaXBzSHRtbChhY3RpdmUsIDE2KX08L3NwYW4+XG4gICAgYDtcblxuICAgIGlmIChjYW5DbGFpbSkge1xuICAgICAgdGhpcy50cmFja2VyQWN0aW9uQnRuLmlubmVySFRNTCA9IGAke3B4SW1nKElDT05TLmdpZnQsIDE2KX08c3Bhbj5cdTk4ODZcdTU5NTY8L3NwYW4+YDtcbiAgICAgIHRoaXMudHJhY2tlckFjdGlvbkJ0bi5jbGFzc05hbWUgPSAncGl4ZWwtYnRuIHByaW1hcnkgc21hbGwnO1xuICAgICAgdGhpcy5xdWVzdEJhZGdlRG90LmNsYXNzTGlzdC5hZGQoJ3Zpc2libGUnKTtcbiAgICB9IGVsc2UgaWYgKGNhbkRlbGl2ZXIpIHtcbiAgICAgIGNvbnN0IGRlbGl2ZXJOdW0gPSBNYXRoLm1pbihiYWdDb3VudCwgYWN0aXZlLnRhcmdldCAtIHByb2cpO1xuICAgICAgdGhpcy50cmFja2VyQWN0aW9uQnRuLmlubmVySFRNTCA9IGAke3B4SW1nKElDT05TLmJhc2tldCwgMTYpfTxzcGFuPiske2RlbGl2ZXJOdW19PC9zcGFuPmA7XG4gICAgICB0aGlzLnRyYWNrZXJBY3Rpb25CdG4uY2xhc3NOYW1lID0gJ3BpeGVsLWJ0biB3YXJtIHNtYWxsJztcbiAgICAgIHRoaXMucXVlc3RCYWRnZURvdC5jbGFzc0xpc3QuYWRkKCd2aXNpYmxlJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudHJhY2tlckFjdGlvbkJ0bi50ZXh0Q29udGVudCA9ICdcdTY3RTVcdTc3MEInO1xuICAgICAgdGhpcy50cmFja2VyQWN0aW9uQnRuLmNsYXNzTmFtZSA9ICdwaXhlbC1idG4gc21hbGwnO1xuICAgICAgdGhpcy5xdWVzdEJhZGdlRG90LmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckhvdGJhcihzYXZlOiBGYXJtU2F2ZURhdGEsIHNlbGVjdGVkU2xvdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgaXRlbXMgPSBidWlsZEhvdGJhckl0ZW1zKHNhdmUpO1xuICAgIHRoaXMuaHVkSG90YmFyLmlubmVySFRNTCA9ICcnO1xuXG4gICAgbGV0IHByZXZLaW5kOiBIb3RiYXJJdGVtWydraW5kJ10gfCBudWxsID0gbnVsbDtcblxuICAgIGl0ZW1zLmZvckVhY2goKGl0ZW0sIGlkeCkgPT4ge1xuICAgICAgaWYgKHByZXZLaW5kICYmIHByZXZLaW5kICE9PSBpdGVtLmtpbmQpIHtcbiAgICAgICAgY29uc3QgZGl2ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICAgIGRpdi5jbGFzc05hbWUgPSAnaG90YmFyLWRpdmlkZXInO1xuICAgICAgICB0aGlzLmh1ZEhvdGJhci5hcHBlbmRDaGlsZChkaXYpO1xuICAgICAgfVxuICAgICAgcHJldktpbmQgPSBpdGVtLmtpbmQ7XG5cbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSBgaG90YmFyLXNsb3Qga2luZC0ke2l0ZW0ua2luZH0ke2lkeCA9PT0gc2VsZWN0ZWRTbG90ID8gJyBhY3RpdmUnIDogJyd9YDtcbiAgICAgIGJ0bi50aXRsZSA9IGl0ZW0uZGVzYztcblxuICAgICAgY29uc3Qga2V5U3BhbiA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgIGtleVNwYW4uY2xhc3NOYW1lID0gJ3Nsb3Qta2V5JztcbiAgICAgIGtleVNwYW4udGV4dENvbnRlbnQgPSBpZHggPCA5ID8gU3RyaW5nKGlkeCArIDEpIDogaWR4ID09PSA5ID8gJzAnIDogJyc7XG4gICAgICBidG4uYXBwZW5kQ2hpbGQoa2V5U3Bhbik7XG5cbiAgICAgIGlmIChpdGVtLmtpbmQgIT09ICd0b29sJykge1xuICAgICAgICBjb25zdCBjb3VudFNwYW4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICAgIGNvdW50U3Bhbi5jbGFzc05hbWUgPSAnc2xvdC1jb3VudCc7XG4gICAgICAgIGNvdW50U3Bhbi50ZXh0Q29udGVudCA9IGAke2l0ZW0uY291bnR9YDtcbiAgICAgICAgYnRuLmFwcGVuZENoaWxkKGNvdW50U3Bhbik7XG4gICAgICB9IGVsc2UgaWYgKGl0ZW0ubGV2ZWwgPT09IDIpIHtcbiAgICAgICAgY29uc3QgbHZsU3BhbiA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgICAgbHZsU3Bhbi5jbGFzc05hbWUgPSAnc2xvdC1jb3VudCc7XG4gICAgICAgIGx2bFNwYW4udGV4dENvbnRlbnQgPSAnXHUwMEQ3Myc7XG4gICAgICAgIGJ0bi5hcHBlbmRDaGlsZChsdmxTcGFuKTtcbiAgICAgIH1cblxuICAgICAgY29uc3QgaW1nID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnaW1nJyk7XG4gICAgICBpbWcuY2xhc3NOYW1lID0gJ3Nsb3QtbWFpbi1pY29uJztcbiAgICAgIGltZy5zcmMgPSBpdGVtLmljb247XG4gICAgICBpbWcuYWx0ID0gaXRlbS5sYWJlbDtcbiAgICAgIGJ0bi5hcHBlbmRDaGlsZChpbWcpO1xuXG4gICAgICBpZiAoaXRlbS5raW5kID09PSAnc2VlZCcpIHtcbiAgICAgICAgY29uc3Qgc2VlZEJhZGdlID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnaW1nJyk7XG4gICAgICAgIHNlZWRCYWRnZS5jbGFzc05hbWUgPSAnc2xvdC1zZWVkLWJhZGdlJztcbiAgICAgICAgc2VlZEJhZGdlLnNyYyA9IElDT05TLnNlZWQ7XG4gICAgICAgIHNlZWRCYWRnZS5hbHQgPSAnJztcbiAgICAgICAgYnRuLmFwcGVuZENoaWxkKHNlZWRCYWRnZSk7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IG5hbWVTcGFuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgbmFtZVNwYW4uY2xhc3NOYW1lID0gJ3Nsb3QtbmFtZSc7XG4gICAgICBuYW1lU3Bhbi50ZXh0Q29udGVudCA9IGl0ZW0ubGFiZWw7XG4gICAgICBidG4uYXBwZW5kQ2hpbGQobmFtZVNwYW4pO1xuXG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHNvdW5kLnVubG9jaygpO1xuICAgICAgICBzb3VuZC5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgICB0aGlzLmVtaXQoJ3NlbGVjdFNsb3QnLCBpZHgpO1xuICAgICAgfSk7XG5cbiAgICAgIHRoaXMuaHVkSG90YmFyLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclNob3AoKTogdm9pZCB7XG4gICAgY29uc3Qgc2F2ZSA9IHRoaXMubGFzdFNhdmU7XG4gICAgaWYgKCFzYXZlKSByZXR1cm47XG5cbiAgICB0aGlzLnRhYkJ1eS5jbGFzc05hbWUgPSBgcGl4ZWwtYnRuICR7dGhpcy5zaG9wVGFiID09PSAnYnV5JyA/ICdwcmltYXJ5JyA6ICcnfWA7XG4gICAgdGhpcy50YWJTZWxsLmNsYXNzTmFtZSA9IGBwaXhlbC1idG4gJHt0aGlzLnNob3BUYWIgPT09ICdzZWxsJyA/ICdwcmltYXJ5JyA6ICcnfWA7XG5cbiAgICBjb25zdCBzZWFzb25JZDogU2Vhc29uSWQgPSBTRUFTT05TW3NhdmUuc2Vhc29uSW5kZXhdLmlkO1xuICAgIGNvbnN0IGhhcnZlc3RlZEVudHJpZXMgPSBDUk9QX09SREVSLmZpbHRlcigoaWQpID0+IChzYXZlLmhhcnZlc3RlZFtpZF0gPz8gMCkgPiAwKTtcbiAgICB0aGlzLmJ0blNlbGxBbGwuZGlzYWJsZWQgPSBoYXJ2ZXN0ZWRFbnRyaWVzLmxlbmd0aCA9PT0gMDtcblxuICAgIHRoaXMuc2hvcEJvZHkuaW5uZXJIVE1MID0gJyc7XG4gICAgY29uc3QgZ3JpZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgIGdyaWQuY2xhc3NOYW1lID0gJ3Nob3AtZ3JpZCc7XG5cbiAgICBpZiAodGhpcy5zaG9wVGFiID09PSAnYnV5Jykge1xuICAgICAgY29uc3Qgc29ydGVkQ3JvcHMgPSBbLi4uQ1JPUF9PUkRFUl0uc29ydCgoYSwgYikgPT4ge1xuICAgICAgICBjb25zdCBhSW4gPSBDUk9QU1thXS5zZWFzb25zLmluY2x1ZGVzKHNlYXNvbklkKSA/IDAgOiAxO1xuICAgICAgICBjb25zdCBiSW4gPSBDUk9QU1tiXS5zZWFzb25zLmluY2x1ZGVzKHNlYXNvbklkKSA/IDAgOiAxO1xuICAgICAgICBpZiAoYUluICE9PSBiSW4pIHJldHVybiBhSW4gLSBiSW47XG4gICAgICAgIHJldHVybiBDUk9QU1thXS5zZWVkUHJpY2UgLSBDUk9QU1tiXS5zZWVkUHJpY2U7XG4gICAgICB9KTtcblxuICAgICAgZm9yIChjb25zdCBjcm9wSWQgb2Ygc29ydGVkQ3JvcHMpIHtcbiAgICAgICAgY29uc3QgZGVmID0gQ1JPUFNbY3JvcElkXTtcbiAgICAgICAgY29uc3QgaW5TZWFzb24gPSBkZWYuc2Vhc29ucy5pbmNsdWRlcyhzZWFzb25JZCk7XG4gICAgICAgIGNvbnN0IG93bmVkU2VlZHMgPSBzYXZlLnNlZWRzW2Nyb3BJZF0gPz8gMDtcbiAgICAgICAgY29uc3Qgc2Vhc29uSWNvbnMgPSBkZWYuc2Vhc29uc1xuICAgICAgICAgIC5tYXAoKHMpID0+IHB4SW1nKFNFQVNPTl9NQVBbc10uaWNvbiwgMTYsIFNFQVNPTl9NQVBbc10ubmFtZSkpXG4gICAgICAgICAgLmpvaW4oJycpO1xuXG4gICAgICAgIGNvbnN0IGNhcmQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgICAgY2FyZC5jbGFzc05hbWUgPSBgc2hvcC1pdGVtJHtpblNlYXNvbiA/ICcnIDogJyBvZmYtc2Vhc29uJ31gO1xuICAgICAgICBjYXJkLmlubmVySFRNTCA9IGBcbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic2hvcC1pY29uLWJveFwiPlxuICAgICAgICAgICAgJHtweEltZyhkZWYuaWNvbiwgNDAsIGRlZi5uYW1lKX1cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic2hvcC1pdGVtLWluZm9cIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzaG9wLWl0ZW0tdGl0bGVcIj5cbiAgICAgICAgICAgICAgPHNwYW4+JHtkZWYubmFtZX08L3NwYW4+XG4gICAgICAgICAgICAgICR7c2Vhc29uSWNvbnN9XG4gICAgICAgICAgICAgICR7b3duZWRTZWVkcyA+IDAgPyBgPHNwYW4gY2xhc3M9XCJtaW5pLXN0YXQgb3duZWRcIj4ke3B4SW1nKElDT05TLnNlZWQsIDE2KX0ke293bmVkU2VlZHN9PC9zcGFuPmAgOiAnJ31cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInNob3AtaXRlbS1zdGF0c1wiPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cIm1pbmktc3RhdFwiPiR7cHhJbWcoSUNPTlMuY2xvY2ssIDE2KX0ke2RlZi5ncm93dGhEYXlzfVx1NTkyOTwvc3Bhbj5cbiAgICAgICAgICAgICAgJHtkZWYucmVncm93RGF5cyA/IGA8c3BhbiBjbGFzcz1cIm1pbmktc3RhdCByZWdyb3dcIj4ke3B4SW1nKElDT05TLnJlZ3JvdywgMTYpfSR7ZGVmLnJlZ3Jvd0RheXN9XHU1OTI5PC9zcGFuPmAgOiAnJ31cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJtaW5pLXN0YXRcIj4ke3B4SW1nKElDT05TLmNvaW4sIDE2KX0ke2RlZi5zZWxsUHJpY2V9PC9zcGFuPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIGA7XG4gICAgICAgIGNvbnN0IGFjdGlvbnMgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgICAgYWN0aW9ucy5jbGFzc05hbWUgPSAnc2hvcC1pdGVtLWFjdGlvbnMnO1xuXG4gICAgICAgIGNvbnN0IGJ1eUJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgICBidXlCdG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgICBidXlCdG4uY2xhc3NOYW1lID0gJ3BpeGVsLWJ0biB3YXJtJztcbiAgICAgICAgYnV5QnRuLmlubmVySFRNTCA9IGAke3B4SW1nKElDT05TLmNvaW4sIDE2KX08c3Bhbj4ke2RlZi5zZWVkUHJpY2V9PC9zcGFuPmA7XG4gICAgICAgIGJ1eUJ0bi5kaXNhYmxlZCA9IHNhdmUuZ29sZCA8IGRlZi5zZWVkUHJpY2U7XG4gICAgICAgIGJ1eUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgICBzb3VuZC51bmxvY2soKTtcbiAgICAgICAgICB0aGlzLmVtaXQoJ2J1eVNlZWQnLCBjcm9wSWQpO1xuICAgICAgICB9KTtcbiAgICAgICAgYWN0aW9ucy5hcHBlbmRDaGlsZChidXlCdG4pO1xuICAgICAgICBjYXJkLmFwcGVuZENoaWxkKGFjdGlvbnMpO1xuICAgICAgICBncmlkLmFwcGVuZENoaWxkKGNhcmQpO1xuICAgICAgfVxuXG4gICAgICAvLyBGaWVsZCAyIFVubG9jayBDYXJkXG4gICAgICBjb25zdCBmaWVsZENhcmQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGZpZWxkQ2FyZC5jbGFzc05hbWUgPSAnc2hvcC1pdGVtJztcbiAgICAgIGZpZWxkQ2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJzaG9wLWljb24tYm94XCI+XG4gICAgICAgICAgJHtweEltZyhJQ09OUy5maWVsZCwgNDAsICdcdTRFMUNcdTc1MzAnKX1cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJzaG9wLWl0ZW0taW5mb1wiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzaG9wLWl0ZW0tdGl0bGVcIj5cbiAgICAgICAgICAgIDxzcGFuPlx1NEUxQ1x1NEZBN1x1NjVCMFx1NzUzMDwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic2hvcC1pdGVtLXN0YXRzXCI+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cIm1pbmktc3RhdCByZWdyb3dcIj4rMzAgXHU2ODNDPC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG4gICAgICBjb25zdCBmaWVsZEJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgZmllbGRCdG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgZmllbGRCdG4uY2xhc3NOYW1lID0gJ3BpeGVsLWJ0biBwcmltYXJ5JztcbiAgICAgIGZpZWxkQnRuLmlubmVySFRNTCA9IHNhdmUuZmllbGQyVW5sb2NrZWRcbiAgICAgICAgPyBgJHtweEltZyhJQ09OUy5jaGVjaywgMTYpfTxzcGFuPlx1NURGMlx1NUYwMDwvc3Bhbj5gXG4gICAgICAgIDogYCR7cHhJbWcoSUNPTlMuY29pbiwgMTYpfTxzcGFuPiR7RklFTEQyX1VOTE9DS19DT1NUfTwvc3Bhbj5gO1xuICAgICAgZmllbGRCdG4uZGlzYWJsZWQgPSBzYXZlLmZpZWxkMlVubG9ja2VkIHx8IHNhdmUuZ29sZCA8IEZJRUxEMl9VTkxPQ0tfQ09TVDtcbiAgICAgIGZpZWxkQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBzb3VuZC51bmxvY2soKTtcbiAgICAgICAgdGhpcy5lbWl0KCd1bmxvY2tGaWVsZDInKTtcbiAgICAgIH0pO1xuICAgICAgZmllbGRDYXJkLmFwcGVuZENoaWxkKGZpZWxkQnRuKTtcbiAgICAgIGdyaWQuYXBwZW5kQ2hpbGQoZmllbGRDYXJkKTtcblxuICAgICAgLy8gVG9vbCB1cGdyYWRlc1xuICAgICAgY29uc3QgdXBncmFkZXM6IEFycmF5PHsgdG9vbDogJ2hvZScgfCAnd2F0ZXInOyB0aXRsZTogc3RyaW5nOyBwcmljZTogbnVtYmVyOyBvd25lZDogYm9vbGVhbjsgaWNvbjogc3RyaW5nIH0+ID0gW1xuICAgICAgICB7XG4gICAgICAgICAgdG9vbDogJ2hvZScsXG4gICAgICAgICAgdGl0bGU6ICdcdTk0RENcdTk1MDRcdTU5MzQnLFxuICAgICAgICAgIHByaWNlOiAxODAsXG4gICAgICAgICAgb3duZWQ6IHNhdmUuaG9lTGV2ZWwgPT09IDIsXG4gICAgICAgICAgaWNvbjogSUNPTlMuaG9lQ29wcGVyLFxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgdG9vbDogJ3dhdGVyJyxcbiAgICAgICAgICB0aXRsZTogJ1x1OTREQ1x1NkMzNFx1NThGNicsXG4gICAgICAgICAgcHJpY2U6IDE4MCxcbiAgICAgICAgICBvd25lZDogc2F2ZS53YXRlckxldmVsID09PSAyLFxuICAgICAgICAgIGljb246IElDT05TLndhdGVyQ29wcGVyLFxuICAgICAgICB9LFxuICAgICAgXTtcblxuICAgICAgZm9yIChjb25zdCB1cCBvZiB1cGdyYWRlcykge1xuICAgICAgICBjb25zdCBjYXJkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICAgIGNhcmQuY2xhc3NOYW1lID0gJ3Nob3AtaXRlbSc7XG4gICAgICAgIGNhcmQuaW5uZXJIVE1MID0gYFxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzaG9wLWljb24tYm94XCI+XG4gICAgICAgICAgICAke3B4SW1nKHVwLmljb24sIDQwLCB1cC50aXRsZSl9XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInNob3AtaXRlbS1pbmZvXCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwic2hvcC1pdGVtLXRpdGxlXCI+XG4gICAgICAgICAgICAgIDxzcGFuPiR7dXAudGl0bGV9PC9zcGFuPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwic2hvcC1pdGVtLXN0YXRzXCI+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwibWluaS1zdGF0IHJlZ3Jvd1wiPlx1MDBENzMgXHU2ODNDPC9zcGFuPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIGA7XG4gICAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgICBidG4uY2xhc3NOYW1lID0gJ3BpeGVsLWJ0biBwcmltYXJ5JztcbiAgICAgICAgYnRuLmlubmVySFRNTCA9IHVwLm93bmVkXG4gICAgICAgICAgPyBgJHtweEltZyhJQ09OUy5jaGVjaywgMTYpfTxzcGFuPlx1NURGMlx1NjcwOTwvc3Bhbj5gXG4gICAgICAgICAgOiBgJHtweEltZyhJQ09OUy5jb2luLCAxNil9PHNwYW4+JHt1cC5wcmljZX08L3NwYW4+YDtcbiAgICAgICAgYnRuLmRpc2FibGVkID0gdXAub3duZWQgfHwgc2F2ZS5nb2xkIDwgdXAucHJpY2U7XG4gICAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgICBzb3VuZC51bmxvY2soKTtcbiAgICAgICAgICB0aGlzLmVtaXQoJ2J1eVRvb2xVcGdyYWRlJywgdXAudG9vbCk7XG4gICAgICAgIH0pO1xuICAgICAgICBjYXJkLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgICAgIGdyaWQuYXBwZW5kQ2hpbGQoY2FyZCk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIGlmIChoYXJ2ZXN0ZWRFbnRyaWVzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICBjb25zdCBlbXB0eSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgICBlbXB0eS5zdHlsZS5wYWRkaW5nID0gJzI4cHgnO1xuICAgICAgICBlbXB0eS5zdHlsZS50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgICAgZW1wdHkuc3R5bGUuZGlzcGxheSA9ICdmbGV4JztcbiAgICAgICAgZW1wdHkuc3R5bGUuZmxleERpcmVjdGlvbiA9ICdjb2x1bW4nO1xuICAgICAgICBlbXB0eS5zdHlsZS5hbGlnbkl0ZW1zID0gJ2NlbnRlcic7XG4gICAgICAgIGVtcHR5LnN0eWxlLmdhcCA9ICc4cHgnO1xuICAgICAgICBlbXB0eS5zdHlsZS5jb2xvciA9ICcjNmM0NzJjJztcbiAgICAgICAgZW1wdHkuaW5uZXJIVE1MID0gYCR7cHhJbWcoSUNPTlMuYmFza2V0LCA0MCl9PHNwYW4+XHU3QTdBPC9zcGFuPmA7XG4gICAgICAgIHRoaXMuc2hvcEJvZHkuYXBwZW5kQ2hpbGQoZW1wdHkpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGZvciAoY29uc3QgY3JvcElkIG9mIGhhcnZlc3RlZEVudHJpZXMpIHtcbiAgICAgICAgY29uc3QgZGVmID0gQ1JPUFNbY3JvcElkXTtcbiAgICAgICAgY29uc3QgY291bnQgPSBzYXZlLmhhcnZlc3RlZFtjcm9wSWRdID8/IDA7XG4gICAgICAgIGNvbnN0IGNhcmQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgICAgY2FyZC5jbGFzc05hbWUgPSAnc2hvcC1pdGVtJztcbiAgICAgICAgY2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICAgICAgPGRpdiBjbGFzcz1cInNob3AtaWNvbi1ib3hcIj5cbiAgICAgICAgICAgICR7cHhJbWcoZGVmLmljb24sIDQwLCBkZWYubmFtZSl9XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInNob3AtaXRlbS1pbmZvXCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwic2hvcC1pdGVtLXRpdGxlXCI+XG4gICAgICAgICAgICAgIDxzcGFuPiR7ZGVmLm5hbWV9PC9zcGFuPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cIm1pbmktc3RhdCBvd25lZFwiPlx1MDBENyR7Y291bnR9PC9zcGFuPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwic2hvcC1pdGVtLXN0YXRzXCI+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwibWluaS1zdGF0XCI+JHtweEltZyhJQ09OUy5jb2luLCAxNil9JHtkZWYuc2VsbFByaWNlfTwvc3Bhbj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICBgO1xuICAgICAgICBjb25zdCBzZWxsQnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICAgIHNlbGxCdG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgICBzZWxsQnRuLmNsYXNzTmFtZSA9ICdwaXhlbC1idG4gd2FybSc7XG4gICAgICAgIHNlbGxCdG4uaW5uZXJIVE1MID0gYCR7cHhJbWcoSUNPTlMuY29pbiwgMTYpfTxzcGFuPiske2RlZi5zZWxsUHJpY2UgKiBjb3VudH08L3NwYW4+YDtcbiAgICAgICAgc2VsbEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgICBzb3VuZC51bmxvY2soKTtcbiAgICAgICAgICB0aGlzLmVtaXQoJ3NlbGxDcm9wJywgY3JvcElkKTtcbiAgICAgICAgfSk7XG4gICAgICAgIGNhcmQuYXBwZW5kQ2hpbGQoc2VsbEJ0bik7XG4gICAgICAgIGdyaWQuYXBwZW5kQ2hpbGQoY2FyZCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5zaG9wQm9keS5hcHBlbmRDaGlsZChncmlkKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyUXVlc3RzKCk6IHZvaWQge1xuICAgIGNvbnN0IHNhdmUgPSB0aGlzLmxhc3RTYXZlO1xuICAgIGlmICghc2F2ZSkgcmV0dXJuO1xuXG4gICAgdGhpcy5xdWVzdEJvZHkuaW5uZXJIVE1MID0gJyc7XG4gICAgY29uc3QgbGlzdCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgIGxpc3QuY2xhc3NOYW1lID0gJ3F1ZXN0LWxpc3QnO1xuXG4gICAgY29uc3QgYmFnQ291bnQgPSBnZXRUb3RhbEhhcnZlc3RlZEluQmFnKHNhdmUpO1xuXG4gICAgZm9yIChjb25zdCBxIG9mIFFVRVNUUykge1xuICAgICAgY29uc3QgZG9uZSA9IHNhdmUuY29tcGxldGVkUXVlc3RzLmluY2x1ZGVzKHEuaWQpO1xuICAgICAgY29uc3QgcHJvZyA9IGRvbmUgPyBxLnRhcmdldCA6IGdldFF1ZXN0UHJvZ3Jlc3Moc2F2ZSwgcSk7XG4gICAgICBjb25zdCBwY3QgPSBNYXRoLm1pbigxMDAsIE1hdGgucm91bmQoKHByb2cgLyBNYXRoLm1heCgxLCBxLnRhcmdldCkpICogMTAwKSk7XG4gICAgICBjb25zdCBjYW5DbGFpbSA9ICFkb25lICYmIHByb2cgPj0gcS50YXJnZXQ7XG4gICAgICBjb25zdCBjYW5EZWxpdmVyID0gIWRvbmUgJiYgIWNhbkNsYWltICYmIHEua2luZCA9PT0gJ2RlbGl2ZXJfY3JvcHMnICYmIGJhZ0NvdW50ID4gMDtcblxuICAgICAgY29uc3QgY2FyZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgY2FyZC5jbGFzc05hbWUgPSBgcXVlc3QtY2FyZCR7ZG9uZSA/ICcgY29tcGxldGVkJyA6ICcnfWA7XG4gICAgICBjYXJkLmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cInF1ZXN0LWNhcmQtbGVmdFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzaG9wLWljb24tYm94XCI+XG4gICAgICAgICAgICAke3B4SW1nKGRvbmUgPyBJQ09OUy5jaGVjayA6IGdldFF1ZXN0S2luZEljb24ocS5raW5kKSwgMzIpfVxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJxdWVzdC1jYXJkLWluZm9cIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJxdWVzdC1jYXJkLXRvcFwiPlxuICAgICAgICAgICAgICA8c3Bhbj4ke3EudGl0bGV9PC9zcGFuPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cIm1pbmktc3RhdFwiPiR7cHJvZ30gLyAke3EudGFyZ2V0fTwvc3Bhbj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInF1ZXN0LXByb2dyZXNzLWJhclwiPlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwicXVlc3QtcHJvZ3Jlc3MtZmlsbFwiIHN0eWxlPVwid2lkdGg6ICR7cGN0fSVcIj48L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInF1ZXN0LXJld2FyZHMtcm93XCI+XG4gICAgICAgICAgICAgICR7cHhJbWcoSUNPTlMuZ2lmdCwgMTYpfVxuICAgICAgICAgICAgICAke2J1aWxkUXVlc3RSZXdhcmRDaGlwc0h0bWwocSwgMTgpfVxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgYDtcblxuICAgICAgY29uc3QgYWN0aW9uV3JhcCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgYWN0aW9uV3JhcC5zdHlsZS5kaXNwbGF5ID0gJ2ZsZXgnO1xuICAgICAgYWN0aW9uV3JhcC5zdHlsZS5nYXAgPSAnNnB4JztcblxuICAgICAgaWYgKGRvbmUpIHtcbiAgICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICAgIGJ0bi5jbGFzc05hbWUgPSAncGl4ZWwtYnRuIHNtYWxsJztcbiAgICAgICAgYnRuLmlubmVySFRNTCA9IGAke3B4SW1nKElDT05TLmNoZWNrLCAxNil9PHNwYW4+XHU1REYyXHU5ODg2PC9zcGFuPmA7XG4gICAgICAgIGJ0bi5kaXNhYmxlZCA9IHRydWU7XG4gICAgICAgIGFjdGlvbldyYXAuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICAgIH0gZWxzZSBpZiAoY2FuQ2xhaW0pIHtcbiAgICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICAgIGJ0bi5jbGFzc05hbWUgPSAncGl4ZWwtYnRuIHByaW1hcnknO1xuICAgICAgICBidG4uaW5uZXJIVE1MID0gYCR7cHhJbWcoSUNPTlMuZ2lmdCwgMTYpfTxzcGFuPlx1OTg4Nlx1NTk1Njwvc3Bhbj5gO1xuICAgICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgICAgc291bmQudW5sb2NrKCk7XG4gICAgICAgICAgdGhpcy5lbWl0KCdjbGFpbVF1ZXN0JywgcS5pZCk7XG4gICAgICAgIH0pO1xuICAgICAgICBhY3Rpb25XcmFwLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgICB9IGVsc2UgaWYgKHEua2luZCA9PT0gJ2RlbGl2ZXJfY3JvcHMnKSB7XG4gICAgICAgIGNvbnN0IGRlbGl2ZXJOdW0gPSBNYXRoLm1pbihiYWdDb3VudCwgcS50YXJnZXQgLSBwcm9nKTtcbiAgICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICAgIGJ0bi5jbGFzc05hbWUgPSAncGl4ZWwtYnRuIHdhcm0nO1xuICAgICAgICBidG4uaW5uZXJIVE1MID0gY2FuRGVsaXZlclxuICAgICAgICAgID8gYCR7cHhJbWcoSUNPTlMuYmFza2V0LCAxNil9PHNwYW4+XHU0RUE0XHU0RUQ4ICske2RlbGl2ZXJOdW19PC9zcGFuPmBcbiAgICAgICAgICA6IGAke3B4SW1nKElDT05TLmJhc2tldCwgMTYpfTxzcGFuPjA8L3NwYW4+YDtcbiAgICAgICAgYnRuLmRpc2FibGVkID0gIWNhbkRlbGl2ZXI7XG4gICAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgICBzb3VuZC51bmxvY2soKTtcbiAgICAgICAgICB0aGlzLmVtaXQoJ2RlbGl2ZXJRdWVzdCcsIHEuaWQpO1xuICAgICAgICB9KTtcbiAgICAgICAgYWN0aW9uV3JhcC5hcHBlbmRDaGlsZChidG4pO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICAgIGJ0bi5jbGFzc05hbWUgPSAncGl4ZWwtYnRuIHNtYWxsJztcbiAgICAgICAgYnRuLnRleHRDb250ZW50ID0gYCR7cHJvZ30vJHtxLnRhcmdldH1gO1xuICAgICAgICBidG4uZGlzYWJsZWQgPSB0cnVlO1xuICAgICAgICBhY3Rpb25XcmFwLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgICB9XG5cbiAgICAgIGNhcmQuYXBwZW5kQ2hpbGQoYWN0aW9uV3JhcCk7XG4gICAgICBsaXN0LmFwcGVuZENoaWxkKGNhcmQpO1xuICAgIH1cblxuICAgIHRoaXMucXVlc3RCb2R5LmFwcGVuZENoaWxkKGxpc3QpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJIZWxwKCk6IHZvaWQge1xuICAgIHRoaXMuaGVscFRhYkd1aWRlLmNsYXNzTmFtZSA9IGBwaXhlbC1idG4gJHt0aGlzLmhlbHBUYWIgPT09ICdndWlkZScgPyAncHJpbWFyeScgOiAnJ31gO1xuICAgIHRoaXMuaGVscFRhYkNyb3BzLmNsYXNzTmFtZSA9IGBwaXhlbC1idG4gJHt0aGlzLmhlbHBUYWIgPT09ICdjcm9wcycgPyAncHJpbWFyeScgOiAnJ31gO1xuICAgIHRoaXMuaGVscEJvZHkuaW5uZXJIVE1MID0gJyc7XG5cbiAgICBpZiAodGhpcy5oZWxwVGFiID09PSAnZ3VpZGUnKSB7XG4gICAgICB0aGlzLmhlbHBCb2R5LmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cImhlbHAtZ3JpZFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJoZWxwLWJveFwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImhlbHAtYm94LXRpdGxlXCI+JHtweEltZyhJQ09OUy5maWVsZCwgMjApfTxzcGFuPlx1NTE5Q1x1NEY1Qzwvc3Bhbj48L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJoZWxwLWNoaXBzXCI+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwibWluaS1zdGF0XCI+JHtweEltZyhJQ09OUy5ob2VXb29kLCAxOCl9XHU3RkZCXHU1NzFGPC9zcGFuPlxuICAgICAgICAgICAgICA8c3Bhbj5cdTIxOTI8L3NwYW4+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwibWluaS1zdGF0XCI+JHtweEltZyhJQ09OUy5zZWVkLCAxOCl9XHU2NEFEXHU3OUNEPC9zcGFuPlxuICAgICAgICAgICAgICA8c3Bhbj5cdTIxOTI8L3NwYW4+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwibWluaS1zdGF0XCI+JHtweEltZyhJQ09OUy53YXRlcldvb2QsIDE4KX1cdTZENDdcdTZDMzQ8L3NwYW4+XG4gICAgICAgICAgICAgIDxzcGFuPlx1MjE5Mjwvc3Bhbj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJtaW5pLXN0YXRcIj4ke3B4SW1nKElDT05TLmJhc2tldCwgMTgpfVx1NjUzNlx1ODNCNzwvc3Bhbj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJoZWxwLWJveFwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImhlbHAtYm94LXRpdGxlXCI+JHtweEltZyhJQ09OUy5jYWxlbmRhciwgMjApfTxzcGFuPlx1NTZEQlx1NUI2MyBcdTAwQjcgJHtEQVlTX1BFUl9TRUFTT059XHU1OTI5L1x1NUI2Mzwvc3Bhbj48L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJoZWxwLWNoaXBzXCI+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwibWluaS1zdGF0XCI+JHtweEltZyhTRUFTT05fTUFQLnNwcmluZy5pY29uLCAxOCl9XHU2NjI1PC9zcGFuPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cIm1pbmktc3RhdFwiPiR7cHhJbWcoU0VBU09OX01BUC5zdW1tZXIuaWNvbiwgMTgpfVx1NTkwRjwvc3Bhbj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJtaW5pLXN0YXRcIj4ke3B4SW1nKFNFQVNPTl9NQVAuYXV0dW1uLmljb24sIDE4KX1cdTc5Q0I8L3NwYW4+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwibWluaS1zdGF0XCI+JHtweEltZyhTRUFTT05fTUFQLndpbnRlci5pY29uLCAxOCl9XHU1MUFDPC9zcGFuPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImhlbHAtYm94XCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiaGVscC1ib3gtdGl0bGVcIj4ke3B4SW1nKElDT05TLnN0YW1pbmEsIDIwKX08c3Bhbj5cdTRGNTNcdTUyOUI8L3NwYW4+PC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiaGVscC1jaGlwc1wiPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cIm1pbmktc3RhdFwiPiR7cHhJbWcoSUNPTlMuaG9lV29vZCwgMTYpfS0ke1RJTExfU1RBTUlOQV9DT1NUfTwvc3Bhbj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJtaW5pLXN0YXRcIj4ke3B4SW1nKElDT05TLndhdGVyV29vZCwgMTYpfS0ke1dBVEVSX1NUQU1JTkFfQ09TVH08L3NwYW4+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwibWluaS1zdGF0IHJlZ3Jvd1wiPiR7cHhJbWcoSUNPTlMud2F0ZXJEcm9wLCAxNil9KzIwPC9zcGFuPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cIm1pbmktc3RhdCByZWdyb3dcIj4ke3B4SW1nKElDT05TLm1vb24sIDE2KX1cdTU2REVcdTZFRTE8L3NwYW4+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiaGVscC1ib3hcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJoZWxwLWJveC10aXRsZVwiPiR7cHhJbWcoSUNPTlMuc2hvcCwgMjApfTxzcGFuPlx1NjRDRFx1NEY1Qzwvc3Bhbj48L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJoZWxwLWNoaXBzXCI+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwia2V5LWNoaXBcIj48c3BhbiBjbGFzcz1cImtleS1jYXBcIj5XQVNEPC9zcGFuPiBcdTc5RkJcdTUyQTg8L3NwYW4+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwia2V5LWNoaXBcIj48c3BhbiBjbGFzcz1cImtleS1jYXBcIj5cdTdBN0FcdTY4M0MvXHU3MEI5PC9zcGFuPiBcdTUxOUNcdTRGNUM8L3NwYW4+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwia2V5LWNoaXBcIj48c3BhbiBjbGFzcz1cImtleS1jYXBcIj4xLTA8L3NwYW4+IFx1ODBDQ1x1NTMwNTwvc3Bhbj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJrZXktY2hpcFwiPjxzcGFuIGNsYXNzPVwia2V5LWNhcFwiPkI8L3NwYW4+IFx1OTZDNlx1NUUwMjwvc3Bhbj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJrZXktY2hpcFwiPjxzcGFuIGNsYXNzPVwia2V5LWNhcFwiPlQ8L3NwYW4+IFx1NEVGQlx1NTJBMTwvc3Bhbj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IGdyaWQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGdyaWQuY2xhc3NOYW1lID0gJ3Nob3AtZ3JpZCc7XG4gICAgICBmb3IgKGNvbnN0IGNyb3BJZCBvZiBDUk9QX09SREVSKSB7XG4gICAgICAgIGNvbnN0IGRlZiA9IENST1BTW2Nyb3BJZF07XG4gICAgICAgIGNvbnN0IHNlYXNvbkljb25zID0gZGVmLnNlYXNvbnNcbiAgICAgICAgICAubWFwKChzKSA9PiBweEltZyhTRUFTT05fTUFQW3NdLmljb24sIDE2LCBTRUFTT05fTUFQW3NdLm5hbWUpKVxuICAgICAgICAgIC5qb2luKCcnKTtcbiAgICAgICAgY29uc3QgY2FyZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgICBjYXJkLmNsYXNzTmFtZSA9ICdzaG9wLWl0ZW0nO1xuICAgICAgICBjYXJkLmlubmVySFRNTCA9IGBcbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic2hvcC1pY29uLWJveFwiPlxuICAgICAgICAgICAgJHtweEltZyhkZWYuaWNvbiwgNDAsIGRlZi5uYW1lKX1cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic2hvcC1pdGVtLWluZm9cIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzaG9wLWl0ZW0tdGl0bGVcIj5cbiAgICAgICAgICAgICAgPHNwYW4+JHtkZWYubmFtZX08L3NwYW4+XG4gICAgICAgICAgICAgICR7c2Vhc29uSWNvbnN9XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzaG9wLWl0ZW0tc3RhdHNcIj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJtaW5pLXN0YXRcIj4ke3B4SW1nKElDT05TLmNsb2NrLCAxNil9JHtkZWYuZ3Jvd3RoRGF5c31cdTU5Mjk8L3NwYW4+XG4gICAgICAgICAgICAgICR7ZGVmLnJlZ3Jvd0RheXMgPyBgPHNwYW4gY2xhc3M9XCJtaW5pLXN0YXQgcmVncm93XCI+JHtweEltZyhJQ09OUy5yZWdyb3csIDE2KX0ke2RlZi5yZWdyb3dEYXlzfVx1NTkyOTwvc3Bhbj5gIDogJyd9XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwibWluaS1zdGF0XCI+JHtweEltZyhJQ09OUy5zZWVkLCAxNil9JHtkZWYuc2VlZFByaWNlfTwvc3Bhbj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJtaW5pLXN0YXRcIj4ke3B4SW1nKElDT05TLmNvaW4sIDE2KX0ke2RlZi5zZWxsUHJpY2V9PC9zcGFuPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIGA7XG4gICAgICAgIGdyaWQuYXBwZW5kQ2hpbGQoY2FyZCk7XG4gICAgICB9XG4gICAgICB0aGlzLmhlbHBCb2R5LmFwcGVuZENoaWxkKGdyaWQpO1xuICAgIH1cbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUI7QUFBQTtBQUFBO0FBRUEsVUFBSSxNQUFNLE9BQU8sVUFBVTtBQUEzQixVQUNJLFNBQVM7QUFTYixlQUFTLFNBQVM7QUFBQSxNQUFDO0FBU25CLFVBQUksT0FBTyxRQUFRO0FBQ2pCLGVBQU8sWUFBWSx1QkFBTyxPQUFPLElBQUk7QUFNckMsWUFBSSxDQUFDLElBQUksT0FBTyxFQUFFLFVBQVcsVUFBUztBQUFBLE1BQ3hDO0FBV0EsZUFBUyxHQUFHLElBQUksU0FBUyxNQUFNO0FBQzdCLGFBQUssS0FBSztBQUNWLGFBQUssVUFBVTtBQUNmLGFBQUssT0FBTyxRQUFRO0FBQUEsTUFDdEI7QUFhQSxlQUFTLFlBQVksU0FBUyxPQUFPLElBQUksU0FBUyxNQUFNO0FBQ3RELFlBQUksT0FBTyxPQUFPLFlBQVk7QUFDNUIsZ0JBQU0sSUFBSSxVQUFVLGlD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QUk7QUFBQSxRQUMxQjtBQUFBLFFBQ0EsZUFBZTtBQUNiLGlCQUFPLE1BQU0sZ0JBQWdCO0FBQUEsUUFDL0I7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7OztBRG55REEsaUJBQWUsWUFBMkI7QUFDeEMsUUFBSSxTQUFTLE9BQU8sT0FBTztBQUN6QixVQUFJO0FBQ0YsY0FBTSxRQUFRLEtBQUs7QUFBQSxVQUNqQixTQUFTLE1BQU07QUFBQSxVQUNmLElBQUksUUFBUSxDQUFDLFlBQVksV0FBVyxTQUFTLEdBQUcsQ0FBQztBQUFBLFFBQ25ELENBQUM7QUFBQSxNQUNILFFBQVE7QUFBQSxNQUVSO0FBQUEsSUFDRjtBQUVBLFVBQU0sS0FBSyxJQUFJLE9BQU87QUFFdEIsVUFBTSxPQUFPLElBQUksZUFBQUMsUUFBTyxLQUFLO0FBQUEsTUFDM0IsTUFBTSxlQUFBQSxRQUFPO0FBQUEsTUFDYixRQUFRO0FBQUEsTUFDUixPQUFPLE9BQU87QUFBQSxNQUNkLFFBQVEsT0FBTztBQUFBLE1BQ2YsaUJBQWlCO0FBQUEsTUFDakIsVUFBVTtBQUFBLE1BQ1YsYUFBYTtBQUFBLE1BQ2IsV0FBVztBQUFBLE1BQ1gsT0FBTztBQUFBLFFBQ0wsTUFBTSxlQUFBQSxRQUFPLE1BQU07QUFBQSxRQUNuQixZQUFZLGVBQUFBLFFBQU8sTUFBTTtBQUFBLE1BQzNCO0FBQUEsTUFDQSxPQUFPLENBQUMsU0FBUztBQUFBLElBQ25CLENBQUM7QUFFRCxTQUFLLE1BQU0sTUFBTSxhQUFhLEVBQUUsR0FBRyxDQUFDO0FBQUEsRUFDdEM7QUFFQSxZQUFVOyIsCiAgIm5hbWVzIjogWyJFdmVudEVtaXR0ZXIiLCAiaW1wb3J0X3BoYXNlciIsICJFdmVudEVtaXR0ZXIiLCAiZGVmIiwgIlBoYXNlciIsICJQaGFzZXIiXQp9Cg==
