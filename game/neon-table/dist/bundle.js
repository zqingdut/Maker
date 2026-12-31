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

  // ../tmp/pf-build-phaser-shim-QxbJZF/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-QxbJZF/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser4 = __toESM(require_phaser_global_shim());

  // src/scenes/GameScene.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());

  // src/platform.ts
  var HIGH_SCORE_KEY = "neon_table_high_score";
  var MUTE_KEY = "neon_table_muted";
  var memoryStore = /* @__PURE__ */ new Map();
  function safeLocalGet(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw === null) return fallback;
      return JSON.parse(raw);
    } catch {
      return memoryStore.has(key) ? memoryStore.get(key) : fallback;
    }
  }
  function safeLocalSet(key, value) {
    memoryStore.set(key, value);
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
    }
  }
  async function withTimeout(promise, ms, fallback) {
    let timer;
    try {
      return await Promise.race([
        promise,
        new Promise((resolve) => {
          timer = window.setTimeout(() => resolve(fallback), ms);
        })
      ]);
    } catch {
      return fallback;
    } finally {
      if (timer !== void 0) window.clearTimeout(timer);
    }
  }
  async function loadHighScore() {
    const storage = window.pillowfort?.storage;
    if (storage) {
      const val = await withTimeout(storage.get(HIGH_SCORE_KEY, 0), 800, 0);
      return typeof val === "number" && Number.isFinite(val) && val > 0 ? Math.floor(val) : 0;
    }
    const local = safeLocalGet(HIGH_SCORE_KEY, 0);
    return typeof local === "number" && Number.isFinite(local) && local > 0 ? Math.floor(local) : 0;
  }
  async function saveHighScore(score) {
    const clean = Math.max(0, Math.floor(score));
    const storage = window.pillowfort?.storage;
    if (storage) {
      try {
        await storage.set(HIGH_SCORE_KEY, clean);
        return;
      } catch {
      }
    }
    safeLocalSet(HIGH_SCORE_KEY, clean);
  }
  async function loadMuted() {
    const storage = window.pillowfort?.storage;
    if (storage) {
      const val = await withTimeout(storage.get(MUTE_KEY, false), 500, false);
      return Boolean(val);
    }
    return Boolean(safeLocalGet(MUTE_KEY, false));
  }
  async function saveMuted(muted) {
    const storage = window.pillowfort?.storage;
    if (storage) {
      try {
        await storage.set(MUTE_KEY, muted);
        return;
      } catch {
      }
    }
    safeLocalSet(MUTE_KEY, muted);
  }
  function registerAutoSave(getHighScore) {
    const storage = window.pillowfort?.storage;
    if (!storage?.onAutoSave) return () => {
    };
    return storage.onAutoSave(
      () => ({
        [HIGH_SCORE_KEY]: Math.max(0, Math.floor(getHighScore()))
      }),
      { intervalMs: 1e4 }
    );
  }

  // src/audio.ts
  var AudioManager = class {
    scene;
    muted = false;
    bgm;
    unlocked = false;
    constructor(scene) {
      this.scene = scene;
      void loadMuted().then((m) => {
        this.muted = m;
        if (this.bgm && "setMute" in this.bgm) {
          this.bgm.setMute(m);
        }
        this.scene.sound.mute = m;
      });
    }
    static preload(scene) {
      scene.load.audio("bgm_lounge", "assets/audio/bgm_lounge.mp3");
      scene.load.audio("sfx_card_select", "assets/audio/sfx_card_select.wav");
      scene.load.audio("sfx_card_play", "assets/audio/sfx_card_play.wav");
      scene.load.audio("sfx_chip", "assets/audio/sfx_chip.wav");
      scene.load.audio("sfx_mult", "assets/audio/sfx_mult.wav");
      scene.load.audio("sfx_coin", "assets/audio/sfx_coin.wav");
      scene.load.audio("sfx_buy", "assets/audio/sfx_buy.wav");
      scene.load.audio("sfx_win", "assets/audio/sfx_win.wav");
      scene.load.audio("sfx_gameover", "assets/audio/sfx_gameover.wav");
    }
    unlockAndStartMusic() {
      if (this.unlocked) return;
      this.unlocked = true;
      try {
        this.scene.sound.mute = this.muted;
        if (!this.bgm && this.scene.cache.audio.exists("bgm_lounge")) {
          this.bgm = this.scene.sound.add("bgm_lounge", {
            loop: true,
            volume: 0.28
          });
          this.bgm.play();
        }
      } catch {
      }
    }
    isMuted() {
      return this.muted;
    }
    toggleMute() {
      this.muted = !this.muted;
      this.scene.sound.mute = this.muted;
      void saveMuted(this.muted);
      return this.muted;
    }
    playSfx(key, volume = 0.65, rate = 1) {
      if (this.muted) return;
      try {
        if (this.scene.cache.audio.exists(key)) {
          this.scene.sound.play(key, { volume, rate });
        }
      } catch {
      }
    }
    playSelect(selecting) {
      this.playSfx("sfx_card_select", 0.55, selecting ? 1.08 : 0.88);
    }
    playPlay() {
      this.playSfx("sfx_card_play", 0.68, 1);
    }
    playChip(step = 0) {
      const rate = Math.min(1.65, 0.96 + step * 0.065);
      this.playSfx("sfx_chip", 0.62, rate);
    }
    playMult(step = 0) {
      const rate = Math.min(1.5, 1 + step * 0.07);
      this.playSfx("sfx_mult", 0.65, rate);
    }
    playCoin() {
      this.playSfx("sfx_coin", 0.65, 1);
    }
    playBuy() {
      this.playSfx("sfx_buy", 0.68, 1);
    }
    playWin() {
      this.playSfx("sfx_win", 0.72, 1);
    }
    playGameOver() {
      this.playSfx("sfx_gameover", 0.68, 1);
    }
  };

  // src/poker.ts
  var MAX_ANTES = 8;
  var SUITS = ["spades", "hearts", "clubs", "diamonds"];
  var RANKS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14];
  var SUIT_SYMBOL = {
    spades: "\u2660",
    hearts: "\u2665",
    diamonds: "\u2666",
    clubs: "\u2663"
  };
  function rankLabel(rank) {
    if (rank === 14) return "A";
    if (rank === 13) return "K";
    if (rank === 12) return "Q";
    if (rank === 11) return "J";
    return String(rank);
  }
  function rankChips(rank) {
    if (rank === 14) return 11;
    if (rank >= 10) return 10;
    return rank;
  }
  var POKER_HANDS = [
    { id: "straight_flush", iconId: "straight_flush", name: "\u540C\u82B1\u987A", baseChips: 100, baseMult: 8, example: "\u540C\u82B1\u8272\u7684 5-6-7-8-9" },
    { id: "four_of_a_kind", iconId: "four_of_a_kind", name: "\u56DB\u6761", baseChips: 60, baseMult: 7, example: "\u56DB\u5F20 K + \u4EFB\u610F 1 \u5F20" },
    { id: "full_house", iconId: "full_house", name: "\u846B\u82A6", baseChips: 40, baseMult: 4, example: "\u4E09\u5F20 Q + \u4E24\u5F20 7" },
    { id: "flush", iconId: "flush", name: "\u540C\u82B1", baseChips: 35, baseMult: 4, example: "\u4E94\u5F20\u76F8\u540C\u82B1\u8272" },
    { id: "straight", iconId: "straight", name: "\u987A\u5B50", baseChips: 30, baseMult: 4, example: "6-7-8-9-10 \u4E0D\u540C\u82B1\u8272" },
    { id: "three_of_a_kind", iconId: "three_of_a_kind", name: "\u4E09\u6761", baseChips: 30, baseMult: 3, example: "\u4E09\u5F20 9" },
    { id: "two_pair", iconId: "two_pair", name: "\u4E24\u5BF9", baseChips: 20, baseMult: 2, example: "\u4E24\u5F20 J + \u4E24\u5F20 4" },
    { id: "one_pair", iconId: "one_pair", name: "\u5BF9\u5B50", baseChips: 10, baseMult: 2, example: "\u4E24\u5F20 A" },
    { id: "high_card", iconId: "high_card", name: "\u9AD8\u724C", baseChips: 5, baseMult: 1, example: "\u5355\u5F20\u5927\u724C\u8BA1\u5206" }
  ];
  var PAYTABLE_ROWS = [
    { id: "straight_flush", iconId: "royal_flush", name: "\u7687\u5BB6", baseChips: 100, baseMult: 8 },
    ...POKER_HANDS.map((h) => ({
      id: h.id,
      iconId: h.iconId ?? h.id,
      name: h.name,
      baseChips: h.baseChips,
      baseMult: h.baseMult
    }))
  ];
  var HAND_MAP = new Map(POKER_HANDS.map((h) => [h.id, h]));
  var BOSS_RULES = [
    {
      id: "debuff_hearts",
      name: "\u7EA2\u5FC3\u5C01\u5370",
      description: "\u6240\u6709\u7EA2\u6843\u724C\u5931\u6548\uFF0C\u4E0D\u8BA1\u7B79\u7801\u4E0E\u5C0F\u4E11\u5355\u724C\u6548\u679C",
      shortDesc: "\u7EA2\u6843\xD7",
      iconTag: "\u7981\u7528",
      debuffedSuit: "hearts"
    },
    {
      id: "debuff_spades",
      name: "\u9ED1\u6843\u5C01\u5370",
      description: "\u6240\u6709\u9ED1\u6843\u724C\u5931\u6548\uFF0C\u4E0D\u8BA1\u7B79\u7801\u4E0E\u5C0F\u4E11\u5355\u724C\u6548\u679C",
      shortDesc: "\u9ED1\u6843\xD7",
      iconTag: "\u7981\u7528",
      debuffedSuit: "spades"
    },
    {
      id: "debuff_diamonds",
      name: "\u65B9\u5757\u5C01\u5370",
      description: "\u6240\u6709\u65B9\u5757\u724C\u5931\u6548\uFF0C\u4E0D\u8BA1\u7B79\u7801\u4E0E\u5C0F\u4E11\u5355\u724C\u6548\u679C",
      shortDesc: "\u65B9\u5757\xD7",
      iconTag: "\u7981\u7528",
      debuffedSuit: "diamonds"
    },
    {
      id: "debuff_clubs",
      name: "\u6885\u82B1\u5C01\u5370",
      description: "\u6240\u6709\u6885\u82B1\u724C\u5931\u6548\uFF0C\u4E0D\u8BA1\u7B79\u7801\u4E0E\u5C0F\u4E11\u5355\u724C\u6548\u679C",
      shortDesc: "\u6885\u82B1\xD7",
      iconTag: "\u7981\u7528",
      debuffedSuit: "clubs"
    },
    {
      id: "no_discards",
      name: "\u7981\u5F03\u94C1\u5F8B",
      description: "\u672C\u8F6E\u7981\u6B62\u5F03\u724C\uFF08\u5F03\u724C\u6B21\u6570\u5F52\u96F6\uFF09",
      shortDesc: "\u5F03\u724C0",
      iconTag: "0"
    },
    {
      id: "fewer_plays",
      name: "\u9AD8\u538B\u901F\u6218",
      description: "\u672C\u8F6E\u51FA\u724C\u6B21\u6570 -1\uFF08\u4EC5\u9650 3 \u6B21\u51FA\u724C\uFF09",
      shortDesc: "\u51FA\u724C-1",
      iconTag: "-1"
    },
    {
      id: "must_play_five",
      name: "\u6EE1\u624B\u4E4B\u8A93",
      description: "\u6BCF\u6B21\u51FA\u724C\u5FC5\u987B\u6070\u597D\u6253\u51FA 5 \u5F20\u724C",
      shortDesc: "\u5FC55\u5F20",
      iconTag: "5"
    },
    {
      id: "no_repeat_hand",
      name: "\u5355\u4E00\u724C\u578B",
      description: "\u672C\u8F6E\u4E0D\u80FD\u91CD\u590D\u6253\u51FA\u76F8\u540C\u7684\u6251\u514B\u724C\u578B",
      shortDesc: "\u7981\u91CD\u590D",
      iconTag: "\u7981\u91CD"
    }
  ];
  var BOSS_RULE_MAP = new Map(BOSS_RULES.map((b) => [b.id, b]));
  function getBossRuleById(id) {
    return BOSS_RULE_MAP.get(id) ?? BOSS_RULES[0];
  }
  function createBossSchedule() {
    const suitDebuffs = ["debuff_hearts", "debuff_spades", "debuff_diamonds", "debuff_clubs"];
    const tacticalRules = ["no_discards", "fewer_plays", "must_play_five", "no_repeat_hand"];
    const shuffle = (arr) => {
      const out = [...arr];
      for (let i = out.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [out[i], out[j]] = [out[j], out[i]];
      }
      return out;
    };
    const sPool = shuffle(suitDebuffs);
    const tPool = shuffle(tacticalRules);
    const middle = shuffle([sPool[1], sPool[2], sPool[3], tPool[0], tPool[1], tPool[2]]);
    return [sPool[0], ...middle, tPool[3]];
  }
  var ANTE_TARGETS = [
    [300, 450, 600],
    // Ante 1
    [800, 1100, 1500],
    // Ante 2
    [1800, 2400, 3200],
    // Ante 3
    [3600, 4600, 5800],
    // Ante 4
    [6400, 8200, 1e4],
    // Ante 5
    [11e3, 13500, 16500],
    // Ante 6
    [17500, 21e3, 24e3],
    // Ante 7
    [24e3, 28e3, 32e3]
    // Ante 8
  ];
  var BLIND_META = [
    { type: "small", name: "\u5C0F\u76F2\u6CE8", reward: 3 },
    { type: "big", name: "\u5927\u76F2\u6CE8", reward: 4 },
    { type: "boss", name: "BOSS \u76F2\u6CE8", reward: 6 }
  ];
  function getBlindConfig(round, bossSchedule) {
    const safeRound = Math.max(1, Math.floor(round));
    const ante = Math.floor((safeRound - 1) / 3) + 1;
    const blindIndex = (safeRound - 1) % 3;
    const meta = BLIND_META[blindIndex];
    let targetScore;
    if (ante <= ANTE_TARGETS.length) {
      targetScore = ANTE_TARGETS[ante - 1][blindIndex];
    } else {
      const endlessFactor = Math.pow(1.45, ante - ANTE_TARGETS.length);
      const base = ANTE_TARGETS[ANTE_TARGETS.length - 1][blindIndex];
      targetScore = Math.round(base * endlessFactor / 100) * 100;
    }
    let bossRule;
    if (meta.type === "boss") {
      const ruleId = bossSchedule && bossSchedule.length > 0 ? bossSchedule[(ante - 1) % bossSchedule.length] : BOSS_RULES[(ante - 1) % BOSS_RULES.length].id;
      bossRule = getBossRuleById(ruleId);
    }
    return {
      round: safeRound,
      ante,
      blindIndex,
      blindType: meta.type,
      blindName: meta.name,
      targetScore,
      baseReward: meta.reward,
      bossRule
    };
  }
  function createDeck() {
    const deck = [];
    for (const suit of SUITS) {
      for (const rank of RANKS) {
        deck.push({
          id: `${suit}_${rank}`,
          suit,
          rank,
          chips: rankChips(rank)
        });
      }
    }
    return shuffleDeck(deck);
  }
  function shuffleDeck(cards) {
    const arr = [...cards];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }
  var SUIT_ORDER = {
    spades: 0,
    hearts: 1,
    clubs: 2,
    diamonds: 3
  };
  function sortCardsByRank(cards) {
    return [...cards].sort((a, b) => {
      if (b.rank !== a.rank) return b.rank - a.rank;
      return SUIT_ORDER[a.suit] - SUIT_ORDER[b.suit];
    });
  }
  function sortCardsBySuit(cards) {
    return [...cards].sort((a, b) => {
      if (SUIT_ORDER[a.suit] !== SUIT_ORDER[b.suit]) {
        return SUIT_ORDER[a.suit] - SUIT_ORDER[b.suit];
      }
      return b.rank - a.rank;
    });
  }
  function isStraightRanks(sortedDescRanks) {
    if (sortedDescRanks.length !== 5) return false;
    let standard = true;
    for (let i = 0; i < 4; i++) {
      if (sortedDescRanks[i] - 1 !== sortedDescRanks[i + 1]) {
        standard = false;
        break;
      }
    }
    if (standard) return true;
    return sortedDescRanks[0] === 14 && sortedDescRanks[1] === 5 && sortedDescRanks[2] === 4 && sortedDescRanks[3] === 3 && sortedDescRanks[4] === 2;
  }
  function evaluatePokerHand(cards) {
    if (cards.length === 0) return null;
    const sorted = sortCardsByRank(cards);
    const rankGroups = /* @__PURE__ */ new Map();
    for (const c of sorted) {
      const g = rankGroups.get(c.rank);
      if (g) g.push(c);
      else rankGroups.set(c.rank, [c]);
    }
    const groups = Array.from(rankGroups.values()).sort((a, b) => {
      if (b.length !== a.length) return b.length - a.length;
      return b[0].rank - a[0].rank;
    });
    const isFive = sorted.length === 5;
    const isFlush = isFive && sorted.every((c) => c.suit === sorted[0].suit);
    const isStraight = isFive && groups.length === 5 && isStraightRanks(sorted.map((c) => c.rank));
    let handId = "high_card";
    let scoringCards = [];
    if (isFlush && isStraight) {
      handId = "straight_flush";
      scoringCards = sorted;
    } else if (groups[0].length === 4) {
      handId = "four_of_a_kind";
      scoringCards = groups[0];
    } else if (groups[0].length === 3 && groups[1]?.length === 2) {
      handId = "full_house";
      scoringCards = sorted;
    } else if (isFlush) {
      handId = "flush";
      scoringCards = sorted;
    } else if (isStraight) {
      handId = "straight";
      scoringCards = sorted;
    } else if (groups[0].length === 3) {
      handId = "three_of_a_kind";
      scoringCards = groups[0];
    } else if (groups[0].length === 2 && groups[1]?.length === 2) {
      handId = "two_pair";
      scoringCards = [...groups[0], ...groups[1]];
    } else if (groups[0].length === 2) {
      handId = "one_pair";
      scoringCards = groups[0];
    } else {
      handId = "high_card";
      scoringCards = [sorted[0]];
    }
    const cfg = HAND_MAP.get(handId);
    const isRoyalFlush = handId === "straight_flush" && sorted[0]?.rank === 14 && sorted[4]?.rank === 10;
    return {
      handId,
      iconId: isRoyalFlush ? "royal_flush" : handId,
      handName: isRoyalFlush ? "\u7687\u5BB6\u540C\u82B1\u987A" : cfg.name,
      baseChips: cfg.baseChips,
      baseMult: cfg.baseMult,
      scoringCards
    };
  }

  // src/uiIcons.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var P = {
    O: "#070914",
    // Dark outline
    D: "#141a33",
    // Dark fill
    W: "#fff8e7",
    // Warm ivory / white
    S: "#cfd8eb",
    // Card shade
    P: "#ff3b9a",
    // Neon pink
    p: "#a6145b",
    // Pink dark
    h: "#ff96ca",
    // Pink highlight
    C: "#00f0ff",
    // Neon cyan
    c: "#00889e",
    // Cyan dark
    i: "#9cfaff",
    // Cyan highlight
    G: "#ffd24c",
    // Neon gold
    g: "#b57800",
    // Gold dark
    y: "#fff4b8",
    // Gold highlight
    R: "#ff3355",
    // Alert red-pink
    r: "#9e112b"
    // Alert dark
  };
  var GRID = 20;
  var SCALE = 4;
  function uiIconTextureKey(id) {
    return `ui_icon_${id}`;
  }
  var IconGrid = class {
    constructor(size = GRID) {
      this.size = size;
      this.cells = new Array(size * size).fill(null);
    }
    size;
    cells;
    px(x, y, color) {
      const ix = Math.round(x);
      const iy = Math.round(y);
      if (ix < 0 || iy < 0 || ix >= this.size || iy >= this.size) return;
      this.cells[iy * this.size + ix] = color;
    }
    get(x, y) {
      if (x < 0 || y < 0 || x >= this.size || y >= this.size) return null;
      return this.cells[y * this.size + x];
    }
    rect(x, y, w, h, color) {
      for (let dy = 0; dy < h; dy++) {
        for (let dx = 0; dx < w; dx++) {
          this.px(x + dx, y + dy, color);
        }
      }
    }
    circle(cx, cy, r, color) {
      const r2 = r * r;
      for (let y = 0; y < this.size; y++) {
        for (let x = 0; x < this.size; x++) {
          const dx = x - cx;
          const dy = y - cy;
          if (dx * dx + dy * dy <= r2) {
            this.px(x, y, color);
          }
        }
      }
    }
    line(x0, y0, x1, y1, color) {
      let cx = Math.round(x0);
      let cy = Math.round(y0);
      const tx = Math.round(x1);
      const ty = Math.round(y1);
      const dx = Math.abs(tx - cx);
      const dy = Math.abs(ty - cy);
      const sx = cx < tx ? 1 : -1;
      const sy = cy < ty ? 1 : -1;
      let err = dx - dy;
      while (true) {
        this.px(cx, cy, color);
        if (cx === tx && cy === ty) break;
        const e2 = 2 * err;
        if (e2 > -dy) {
          err -= dy;
          cx += sx;
        }
        if (e2 < dx) {
          err += dx;
          cy += sy;
        }
      }
    }
    stamp(ox, oy, pattern, map) {
      for (let r = 0; r < pattern.length; r++) {
        const row = pattern[r];
        for (let c = 0; c < row.length; c++) {
          const ch = row[c];
          if (ch !== " " && map[ch]) {
            this.px(ox + c, oy + r, map[ch]);
          }
        }
      }
    }
    addOutline(outlineColor = P.O) {
      const toOutline = [];
      const dirs = [
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1]
      ];
      for (let y = 0; y < this.size; y++) {
        for (let x = 0; x < this.size; x++) {
          if (this.get(x, y) !== null) continue;
          for (const [dx, dy] of dirs) {
            const nb = this.get(x + dx, y + dy);
            if (nb !== null && nb !== outlineColor) {
              toOutline.push([x, y]);
              break;
            }
          }
        }
      }
      for (const [x, y] of toOutline) {
        this.px(x, y, outlineColor);
      }
    }
    toCanvas(scale = SCALE) {
      const canvas = document.createElement("canvas");
      canvas.width = this.size * scale;
      canvas.height = this.size * scale;
      const ctx = canvas.getContext("2d");
      if (!ctx) return canvas;
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let y = 0; y < this.size; y++) {
        for (let x = 0; x < this.size; x++) {
          const col = this.cells[y * this.size + x];
          if (!col) continue;
          ctx.fillStyle = col;
          ctx.fillRect(x * scale, y * scale, scale, scale);
        }
      }
      return canvas;
    }
  };
  function drawPokerChip(g, main, dark, hi, center) {
    g.circle(9.5, 9.5, 7.2, dark);
    g.circle(9.5, 9, 6.8, main);
    g.rect(8, 2, 4, 2, P.W);
    g.rect(8, 16, 4, 2, P.W);
    g.rect(2, 8, 2, 4, P.W);
    g.rect(16, 8, 2, 4, P.W);
    g.circle(9.5, 9.5, 4.4, P.D);
    g.circle(9.5, 9.5, 3.2, center);
    g.px(8, 8, hi);
    g.px(9, 7, hi);
  }
  function buildUiIcon(id) {
    const g = new IconGrid(GRID);
    switch (id) {
      case "blind_small": {
        drawPokerChip(g, P.C, P.c, P.i, P.C);
        g.rect(9, 8, 2, 4, P.W);
        break;
      }
      case "blind_big": {
        drawPokerChip(g, P.G, P.g, P.y, P.G);
        g.px(9, 8, P.W);
        g.px(10, 8, P.W);
        g.rect(8, 9, 4, 2, P.W);
        g.px(9, 11, P.W);
        g.px(10, 11, P.W);
        break;
      }
      case "blind_boss": {
        g.stamp(
          2,
          2,
          [
            "   G   GG   G   ",
            "  GyG GyyG GyG  ",
            "  GGGGGGGGGGGG  ",
            "  gPPPPPPPPPPg  ",
            "  PPPhPPPPPPpP  ",
            " PPhPPPPPPPPppP ",
            " PPPDDPPPPDDppP ",
            " PPPDDPPPPDDppP ",
            " PPPPPPPPPPPPpP ",
            "  PPPPPGPPPPPp  ",
            "  PPpPPPPPPppP  ",
            "   PPpPppPpPP   ",
            "    PPpPPpPP    ",
            "     pppppp     "
          ],
          { G: P.G, g: P.g, y: P.y, P: P.P, p: P.p, h: P.h, D: P.D }
        );
        break;
      }
      case "score": {
        g.stamp(
          2,
          2,
          [
            "       GG       ",
            "      GyyG      ",
            "      GyGG      ",
            "     GGyGGG     ",
            " GGGGGyGGGGGGGG ",
            " GyyGGGGGGGGGGg ",
            "  GGGGGGGGGGGg  ",
            "   GGGGGGGGgg   ",
            "    GGGGGGgg    ",
            "   GGGGGGGGgg   ",
            "   GGGg  gGGg   ",
            "  GGgg    ggGg  ",
            "  Ggg      ggG  ",
            "  g          g  "
          ],
          { G: P.G, g: P.g, y: P.y }
        );
        g.px(9, 6, P.C);
        g.px(10, 6, P.W);
        break;
      }
      case "target": {
        g.circle(9.5, 9.5, 7.2, P.C);
        g.circle(9.5, 9.5, 5.2, P.D);
        g.circle(9.5, 9.5, 3.6, P.P);
        g.circle(9.5, 9.5, 1.8, P.G);
        g.rect(9, 1, 2, 4, P.i);
        g.rect(9, 15, 2, 4, P.i);
        g.rect(1, 9, 4, 2, P.i);
        g.rect(15, 9, 4, 2, P.i);
        g.px(9, 9, P.W);
        break;
      }
      case "crown": {
        g.stamp(
          2,
          4,
          [
            "       GG       ",
            " G    GyyG    G ",
            "GyG  GGyyGG  GyG",
            "GGGGGGyGGGGGGGGG",
            "GyyGGGGGGGGGGGGg",
            "GGGCGGGPPGGGCGGg",
            "GGgGGGGGGGGGGggG",
            "GggggggggggggggG",
            " gggggggggggggg "
          ],
          { G: P.G, g: P.g, y: P.y, P: P.P, C: P.C }
        );
        break;
      }
      case "coin": {
        g.circle(9.5, 9.5, 7, P.g);
        g.circle(9.5, 9, 6.4, P.G);
        g.circle(9.5, 9.5, 4.8, P.g);
        g.circle(9.5, 9.3, 4.3, P.G);
        g.rect(9, 6, 2, 8, P.y);
        g.rect(7, 8, 6, 1, P.y);
        g.rect(7, 11, 6, 1, P.g);
        g.px(6, 5, P.W);
        g.px(7, 4, P.y);
        break;
      }
      case "chip": {
        drawPokerChip(g, P.C, P.c, P.i, P.i);
        g.rect(9, 8, 2, 4, P.c);
        g.rect(8, 9, 4, 2, P.c);
        break;
      }
      case "mult": {
        for (let i = 0; i < 12; i++) {
          g.rect(3 + i, 3 + i, 3, 2, i < 4 ? P.h : i > 8 ? P.p : P.P);
          g.rect(14 - i, 3 + i, 3, 2, i < 4 ? P.h : i > 8 ? P.p : P.P);
        }
        g.rect(9, 8, 2, 3, P.W);
        g.px(10, 2, P.G);
        g.px(10, 17, P.G);
        break;
      }
      case "play_hand": {
        g.rect(3, 6, 8, 11, P.S);
        g.rect(4, 7, 6, 9, P.W);
        g.rect(4, 7, 6, 2, P.P);
        g.rect(9, 5, 8, 11, P.S);
        g.rect(10, 6, 6, 9, P.W);
        g.rect(10, 6, 6, 2, P.C);
        g.stamp(
          6,
          1,
          [
            "   ii   ",
            "  iCCi  ",
            " iCCCCi ",
            "iCCCCCCi",
            "  CCCC  ",
            "  CCcc  "
          ],
          { C: P.C, c: P.c, i: P.i }
        );
        break;
      }
      case "discard": {
        g.rect(3, 4, 9, 12, P.S);
        g.rect(4, 5, 7, 10, P.W);
        g.rect(4, 5, 7, 2, P.P);
        g.stamp(
          8,
          7,
          [
            "  hPP   PP ",
            "  hPPP PPP ",
            "   PPPPPP  ",
            "    PPPP   ",
            "   PPPPpp  ",
            "  PPP  ppp ",
            "  PP    pp "
          ],
          { P: P.P, p: P.p, h: P.h }
        );
        break;
      }
      case "deck": {
        g.rect(6, 2, 10, 13, P.g);
        g.rect(7, 3, 8, 11, P.D);
        g.rect(4, 4, 10, 13, P.G);
        g.rect(5, 5, 8, 11, P.D);
        g.rect(6, 6, 6, 9, P.p);
        g.px(9, 8, P.G);
        g.rect(8, 9, 3, 2, P.G);
        g.px(9, 11, P.G);
        g.px(8, 9, P.y);
        break;
      }
      case "joker_slot": {
        g.stamp(
          2,
          3,
          [
            " G     GG     G ",
            "GyG   GyyG   GyG",
            " PP   CCCC   PP ",
            "  PP  CCCC  PP  ",
            "  PPPCCCCCCPPP  ",
            "   PPCCCCCCPP   ",
            "   PPpCCCCpPP   ",
            "    GGGGGGGG    ",
            "    GyyyyyyG    ",
            "    gggggggg    "
          ],
          { G: P.G, g: P.g, y: P.y, P: P.P, p: P.p, C: P.C }
        );
        break;
      }
      case "start": {
        for (let r = 0; r < 14; r++) {
          const w = Math.max(2, Math.round((7 - Math.abs(r - 6.5)) * 1.9));
          const col = r < 4 ? P.y : r > 10 ? P.g : P.G;
          g.rect(4, 3 + r, w, 1, col);
        }
        g.rect(5, 6, 2, 7, P.W);
        break;
      }
      case "sort_rank": {
        g.rect(3, 12, 3, 5, P.C);
        g.rect(7, 9, 3, 8, P.G);
        g.rect(11, 5, 3, 12, P.P);
        g.rect(3, 12, 3, 1, P.i);
        g.rect(7, 9, 3, 1, P.y);
        g.rect(11, 5, 3, 1, P.h);
        g.rect(16, 4, 2, 10, P.G);
        g.rect(15, 12, 4, 2, P.G);
        g.rect(16, 14, 2, 2, P.y);
        break;
      }
      case "sort_suit": {
        g.px(5, 3, P.C);
        g.rect(4, 4, 3, 2, P.C);
        g.rect(3, 5, 5, 2, P.C);
        g.px(5, 7, P.c);
        g.px(13, 4, P.P);
        g.px(15, 4, P.P);
        g.rect(12, 5, 5, 2, P.P);
        g.rect(13, 7, 3, 1, P.p);
        g.px(14, 8, P.p);
        g.px(5, 11, P.y);
        g.rect(4, 12, 3, 1, P.G);
        g.rect(3, 13, 5, 1, P.G);
        g.rect(4, 14, 3, 1, P.g);
        g.px(5, 15, P.g);
        g.rect(13, 11, 3, 2, P.i);
        g.rect(12, 13, 5, 2, P.C);
        g.px(14, 15, P.c);
        break;
      }
      case "paytable": {
        g.rect(3, 2, 14, 16, P.D);
        g.rect(3, 2, 14, 3, P.G);
        g.rect(4, 3, 12, 1, P.y);
        g.rect(5, 7, 3, 2, P.P);
        g.rect(10, 7, 5, 2, P.C);
        g.rect(5, 10, 3, 2, P.G);
        g.rect(10, 10, 5, 2, P.C);
        g.rect(5, 13, 3, 2, P.C);
        g.rect(10, 13, 5, 2, P.P);
        break;
      }
      case "audio_on": {
        g.rect(3, 7, 3, 6, P.G);
        g.rect(6, 5, 2, 10, P.G);
        g.rect(8, 3, 2, 14, P.y);
        g.rect(12, 7, 2, 6, P.C);
        g.rect(15, 5, 2, 10, P.i);
        break;
      }
      case "audio_off": {
        g.rect(3, 7, 3, 6, P.S);
        g.rect(6, 5, 2, 10, P.S);
        g.rect(8, 4, 2, 12, P.W);
        g.line(12, 6, 17, 13, P.P);
        g.line(13, 6, 17, 12, P.P);
        g.line(17, 6, 12, 13, P.P);
        g.line(16, 6, 12, 12, P.P);
        break;
      }
      case "reroll": {
        g.rect(6, 3, 8, 2, P.C);
        g.rect(4, 5, 2, 4, P.C);
        g.rect(14, 5, 2, 3, P.i);
        g.rect(13, 3, 4, 3, P.G);
        g.px(16, 6, P.G);
        g.rect(6, 15, 8, 2, P.C);
        g.rect(14, 11, 2, 4, P.C);
        g.rect(4, 12, 2, 3, P.i);
        g.rect(3, 14, 4, 3, P.G);
        g.px(3, 13, P.G);
        break;
      }
      case "next": {
        for (let i = 0; i < 6; i++) {
          g.rect(4 + i, 4 + i, 3, 2, P.C);
          g.rect(4 + i, 14 - i, 3, 2, P.C);
          g.rect(10 + i, 4 + i, 3, 2, P.G);
          g.rect(10 + i, 14 - i, 3, 2, P.G);
        }
        break;
      }
      case "restart": {
        g.rect(6, 3, 8, 2, P.G);
        g.rect(14, 5, 2, 10, P.G);
        g.rect(6, 15, 8, 2, P.G);
        g.rect(4, 11, 2, 4, P.g);
        g.rect(3, 3, 4, 4, P.C);
        g.rect(2, 5, 2, 2, P.i);
        break;
      }
      case "close": {
        for (let i = 0; i < 10; i++) {
          g.rect(4 + i, 4 + i, 3, 2, i < 3 ? P.h : P.P);
          g.rect(13 - i, 4 + i, 3, 2, i < 3 ? P.h : P.P);
        }
        break;
      }
      case "shop": {
        g.rect(2, 3, 16, 4, P.P);
        g.rect(5, 3, 3, 4, P.W);
        g.rect(11, 3, 3, 4, P.W);
        g.rect(3, 7, 14, 10, P.D);
        g.rect(3, 7, 14, 2, P.G);
        g.rect(5, 10, 4, 5, P.C);
        g.rect(11, 10, 4, 5, P.G);
        break;
      }
      case "sell": {
        g.circle(8, 12, 4.5, P.G);
        g.circle(8, 12, 2.5, P.y);
        g.rect(13, 4, 2, 9, P.C);
        g.rect(11, 6, 6, 2, P.i);
        g.rect(12, 4, 4, 2, P.i);
        break;
      }
      case "endless": {
        g.stamp(
          1,
          5,
          [
            "  CCCC      GGGG  ",
            " CiCCiC    GyGGyG ",
            " CC  CCC  GGG  GG ",
            " CC   CCGGGC   GG ",
            " CC   GGGGCC   GG ",
            " CC  GGG  CCC  GG ",
            " CCCCC     GGGGGG ",
            "  ccc       gggg  "
          ],
          { C: P.C, c: P.c, i: P.i, G: P.G, g: P.g, y: P.y }
        );
        break;
      }
      case "trophy": {
        g.stamp(
          2,
          2,
          [
            "  GGGGGGGGGGGG  ",
            "G GyyGGGGGGGGg G",
            "G GGGGGGGGGGGg G",
            "G  GGGGGGGGGg  G",
            " GG GGGGGGGg GG ",
            "   GGGGGGGGg    ",
            "    GGGGGGg     ",
            "      GGGg      ",
            "      GGGg      ",
            "     GGGGGg     ",
            "    GyyyyyGg    ",
            "   GGGGGGGGGG   ",
            "   gggggggggg   "
          ],
          { G: P.G, g: P.g, y: P.y }
        );
        g.px(9, 5, P.P);
        g.px(10, 5, P.P);
        break;
      }
      case "skull": {
        g.stamp(
          3,
          2,
          [
            "   PPPPPPPP   ",
            "  PPhPPPPPPp  ",
            " PPhPPPPPPPpP ",
            " PPPPPPPPPPpP ",
            " PPDDPPPPDDpP ",
            " PPDDPPPPDDpP ",
            " PPPPPDDPPPpP ",
            "  PPPPPPPPpp  ",
            "   PPpPPpPP   ",
            "   PPpPPpPP   ",
            "    pppppp    "
          ],
          { P: P.P, p: P.p, h: P.h, D: P.D }
        );
        break;
      }
      case "select_cards": {
        g.rect(2, 6, 6, 10, P.S);
        g.rect(3, 7, 4, 8, P.W);
        g.rect(3, 7, 4, 2, P.C);
        g.rect(7, 4, 6, 10, P.S);
        g.rect(8, 5, 4, 8, P.W);
        g.rect(8, 5, 4, 2, P.G);
        g.rect(12, 6, 6, 10, P.S);
        g.rect(13, 7, 4, 8, P.W);
        g.rect(13, 7, 4, 2, P.P);
        break;
      }
      case "suit_hearts": {
        g.stamp(
          3,
          3,
          [
            "  PPP   PPP  ",
            " PhPPP PppPP ",
            "PhPPPPPPPPPpP",
            "PPPPPPPPPPPpP",
            "PPPPPPPPPPppP",
            " PPPPPPPPPpP ",
            "  PPPPPPPpp  ",
            "   PPPPPpp   ",
            "    PPPpp    ",
            "     Ppp     ",
            "      p      "
          ],
          { P: P.P, p: P.p, h: P.h }
        );
        break;
      }
      case "suit_spades": {
        g.stamp(
          3,
          2,
          [
            "      C      ",
            "     CiC     ",
            "    CiCCC    ",
            "   CiCCCCc   ",
            "  CiCCCCCCc  ",
            " CCCCCCCCCCc ",
            "CCCCCCCCCCCcC",
            "CCCCCCCCCCCcC",
            " CCCCCcCCCCc ",
            "  CCC c CCC  ",
            "     Ccc     ",
            "    CCccc    "
          ],
          { C: P.C, c: P.c, i: P.i }
        );
        break;
      }
      case "suit_diamonds": {
        g.stamp(
          3,
          2,
          [
            "      G      ",
            "     GyG     ",
            "    GyGGG    ",
            "   GyGGGGg   ",
            "  GyGGGGGGg  ",
            " GyGGGGGGGGg ",
            "  GGGGGGGGg  ",
            "   GGGGGGg   ",
            "    GGGGg    ",
            "     GGg     ",
            "      g      "
          ],
          { G: P.G, g: P.g, y: P.y }
        );
        break;
      }
      case "suit_clubs": {
        g.stamp(
          3,
          2,
          [
            "    iCCC     ",
            "   iCCCCC    ",
            "   CCCCCCc   ",
            "    CCCCc    ",
            " iCCC  CCCC  ",
            "iCCCCCCCCCCc ",
            "CCCCCCCCCCCc ",
            " CCCcCCcCCC  ",
            "     CCc     ",
            "    CCccc    ",
            "   CCCcccc   "
          ],
          { C: P.C, c: P.c, i: P.i }
        );
        break;
      }
      case "retrigger": {
        g.rect(3, 5, 7, 10, P.P);
        g.rect(4, 6, 5, 8, P.W);
        g.rect(10, 4, 7, 10, P.G);
        g.rect(11, 5, 5, 8, P.y);
        g.rect(7, 13, 6, 2, P.C);
        g.rect(12, 12, 3, 4, P.i);
        break;
      }
      case "ban": {
        g.circle(9.5, 9.5, 7.2, P.R);
        g.circle(9.5, 9.5, 4.8, P.D);
        for (let i = -5; i <= 5; i++) {
          g.rect(9 + i, 9 + i, 2, 2, P.R);
        }
        break;
      }
      case "cards_5": {
        for (let i = 0; i < 5; i++) {
          const cx = 2 + i * 3;
          const cy = 6 - Math.abs(i - 2);
          g.rect(cx, cy, 4, 10, P.W);
          g.rect(cx, cy, 4, 2, i % 2 === 0 ? P.C : P.P);
        }
        break;
      }
      case "cards_3plus": {
        for (let i = 0; i < 3; i++) {
          g.rect(2 + i * 4, 6 - (i === 1 ? 2 : 0), 5, 10, P.W);
          g.rect(2 + i * 4, 6 - (i === 1 ? 2 : 0), 5, 2, P.G);
        }
        g.rect(14, 11, 5, 2, P.C);
        g.rect(16, 9, 2, 6, P.C);
        break;
      }
    }
    g.addOutline(P.O);
    return g;
  }
  var ALL_UI_ICON_IDS = [
    "blind_small",
    "blind_big",
    "blind_boss",
    "score",
    "target",
    "crown",
    "coin",
    "chip",
    "mult",
    "play_hand",
    "discard",
    "deck",
    "joker_slot",
    "start",
    "sort_rank",
    "sort_suit",
    "paytable",
    "audio_on",
    "audio_off",
    "reroll",
    "next",
    "restart",
    "close",
    "shop",
    "sell",
    "endless",
    "trophy",
    "skull",
    "select_cards",
    "suit_hearts",
    "suit_spades",
    "suit_diamonds",
    "suit_clubs",
    "retrigger",
    "ban",
    "cards_5",
    "cards_3plus"
  ];
  function registerUiIconTextures(scene) {
    for (const id of ALL_UI_ICON_IDS) {
      const key = uiIconTextureKey(id);
      if (scene.textures.exists(key)) continue;
      const grid = buildUiIcon(id);
      const canvas = grid.toCanvas(SCALE);
      const tex = scene.textures.addCanvas(key, canvas);
      if (tex) {
        tex.setFilter(import_phaser.default.Textures.FilterMode.NEAREST);
      }
    }
  }
  function createUiIconImage(scene, id, x, y, displaySize) {
    const key = uiIconTextureKey(id);
    if (!scene.textures.exists(key)) {
      registerUiIconTextures(scene);
    }
    const img = scene.add.image(x, y, key);
    img.setDisplaySize(displaySize, displaySize);
    img.setOrigin(0.5, 0.5);
    return img;
  }

  // src/cardRenderer.ts
  var FONT_FAMILY = "'SpaceMono', 'PingFang SC', 'Noto Sans SC', 'Microsoft YaHei', 'WenQuanYi Zen Hei', sans-serif";
  var TEXT_RES = 3;
  var NEON_PINK = 16722565;
  var NEON_CYAN = 61695;
  var NEON_GOLD = 16765286;
  var NEON_GOLD_BRIGHT = 16771481;
  function drawSoftGlowRect(g, x, y, w, h, radius, color, intensity) {
    g.lineStyle(10, color, 0.12 * intensity);
    g.strokeRoundedRect(x - 5, y - 5, w + 10, h + 10, radius + 5);
    g.lineStyle(5.5, color, 0.28 * intensity);
    g.strokeRoundedRect(x - 2.5, y - 2.5, w + 5, h + 5, radius + 2.5);
    g.lineStyle(2.5, color, 0.92 * intensity);
    g.strokeRoundedRect(x - 0.5, y - 0.5, w + 1, h + 1, radius + 0.5);
  }
  function createPlayingCardView(scene, card, cardW, cardH, options = {}) {
    const debuffed = Boolean(options.debuffed);
    const container = scene.add.container(0, 0);
    const halfW = cardW / 2;
    const halfH = cardH / 2;
    const radius = Math.max(8, Math.round(cardW * 0.11));
    const ambientGlow = scene.add.graphics();
    drawSoftGlowRect(
      ambientGlow,
      -halfW,
      -halfH,
      cardW,
      cardH,
      radius,
      debuffed ? 8002616 : NEON_CYAN,
      debuffed ? 0.3 : 0.24
    );
    container.add(ambientGlow);
    const bgGlow = scene.add.graphics();
    bgGlow.setVisible(false);
    container.add(bgGlow);
    const shadow = scene.add.graphics();
    shadow.fillStyle(131850, 0.62);
    shadow.fillRoundedRect(-halfW + 3, -halfH + 7, cardW, cardH, radius);
    shadow.fillStyle(131850, 0.34);
    shadow.fillRoundedRect(-halfW + 1, -halfH + 10, cardW, cardH, radius);
    container.add(shadow);
    const face = scene.add.graphics();
    face.fillStyle(debuffed ? 13156552 : 16381419, 1);
    face.fillRoundedRect(-halfW, -halfH, cardW, cardH, radius);
    const sheenH = Math.round(cardH * 0.32);
    face.fillStyle(16777215, debuffed ? 0.2 : 0.58);
    face.fillRoundedRect(-halfW + 2, -halfH + 2, cardW - 4, sheenH, {
      tl: Math.max(4, radius - 2),
      tr: Math.max(4, radius - 2),
      bl: 2,
      br: 2
    });
    face.fillStyle(debuffed ? 10063516 : 14207920, 0.55);
    face.fillRoundedRect(-halfW + 2, halfH - 4, cardW - 4, 3, 2);
    face.lineStyle(2, debuffed ? 7215670 : 1448230, 0.96);
    face.strokeRoundedRect(-halfW, -halfH, cardW, cardH, radius);
    const inset = Math.max(4, Math.round(cardW * 0.055));
    face.lineStyle(1.2, debuffed ? 10237528 : 13938487, 0.62);
    face.strokeRoundedRect(
      -halfW + inset,
      -halfH + inset,
      cardW - inset * 2,
      cardH - inset * 2,
      Math.max(4, radius - 3)
    );
    container.add(face);
    const isRed = card.suit === "hearts" || card.suit === "diamonds";
    const inkColor = debuffed ? "#614A58" : isRed ? "#D61439" : "#0B101C";
    const accentColor = debuffed ? 6376024 : isRed ? 14029881 : 725020;
    const label = rankLabel(card.rank);
    const symbol = SUIT_SYMBOL[card.suit];
    const medallion = scene.add.graphics();
    const medR = Math.min(cardW, cardH) * 0.255;
    medallion.fillStyle(accentColor, 0.065);
    medallion.fillCircle(0, -1, medR);
    medallion.lineStyle(1.1, debuffed ? 9384787 : 13938487, 0.36);
    medallion.strokeCircle(0, -1, medR + 2);
    container.add(medallion);
    const baseCornerRank = Math.max(21, Math.round(cardW * 0.305));
    const cornerFontSize = label.length > 1 ? Math.round(baseCornerRank * 0.84) : baseCornerRank;
    const cornerSuitSize = Math.max(18, Math.round(cardW * 0.245));
    const padX = Math.round(-halfW + cardW * 0.215);
    const padY = Math.round(-halfH + cardH * 0.045);
    const tlRank = scene.add.text(padX, padY, label, {
      fontFamily: FONT_FAMILY,
      fontSize: `${cornerFontSize}px`,
      fontStyle: "bold",
      color: inkColor
    }).setOrigin(0.5, 0).setResolution(TEXT_RES);
    const tlSuit = scene.add.text(padX, padY + Math.round(cornerFontSize * 0.96), symbol, {
      fontFamily: FONT_FAMILY,
      fontSize: `${cornerSuitSize}px`,
      fontStyle: "bold",
      color: inkColor
    }).setOrigin(0.5, 0).setResolution(TEXT_RES);
    const trSuit = scene.add.text(Math.round(halfW - cardW * 0.19), Math.round(-halfH + cardH * 0.065), symbol, {
      fontFamily: FONT_FAMILY,
      fontSize: `${Math.max(15, Math.round(cardW * 0.205))}px`,
      fontStyle: "bold",
      color: inkColor
    }).setOrigin(0.5, 0).setAlpha(0.85).setResolution(TEXT_RES);
    container.add([tlRank, tlSuit, trSuit]);
    const isCourt = card.rank >= 11;
    const centerSize = isCourt ? Math.round(cardW * 0.36) : Math.round(cardW * 0.51);
    const centerText = isCourt ? `${label}${symbol}` : symbol;
    const centerMain = scene.add.text(0, isCourt ? 6 : 3, centerText, {
      fontFamily: FONT_FAMILY,
      fontSize: `${centerSize}px`,
      fontStyle: "bold",
      color: inkColor,
      shadow: {
        offsetX: 0,
        offsetY: 1,
        color: "rgba(0,0,0,0.16)",
        blur: 2,
        fill: true
      }
    }).setOrigin(0.5, 0.5).setResolution(TEXT_RES);
    container.add(centerMain);
    if (debuffed) {
      const seal = scene.add.graphics();
      const xLen = Math.round(cardW * 0.28);
      seal.lineStyle(4, 14029881, 0.85);
      seal.lineBetween(-xLen, -xLen, xLen, xLen);
      seal.lineBetween(xLen, -xLen, -xLen, xLen);
      container.add(seal);
    }
    const chipFontSize = Math.max(13, Math.round(cardW * 0.165));
    const chipPillW = Math.round(cardW * 0.54);
    const chipPillH = Math.max(19, Math.round(chipFontSize * 1.32));
    const chipPillY = Math.round(halfH - cardH * 0.115);
    const chipPillBg = scene.add.graphics();
    chipPillBg.fillStyle(debuffed ? 3673116 : 465704, 0.95);
    chipPillBg.fillRoundedRect(-chipPillW / 2, chipPillY - chipPillH / 2, chipPillW, chipPillH, 5);
    chipPillBg.lineStyle(1.4, debuffed ? NEON_PINK : NEON_CYAN, 0.85);
    chipPillBg.strokeRoundedRect(-chipPillW / 2, chipPillY - chipPillH / 2, chipPillW, chipPillH, 5);
    container.add(chipPillBg);
    const chipHint = scene.add.text(0, chipPillY, debuffed ? "\xD70" : `+${card.chips}`, {
      fontFamily: FONT_FAMILY,
      fontSize: `${chipFontSize}px`,
      fontStyle: "bold",
      color: debuffed ? "#FF88B4" : "#A8FBFF"
    }).setOrigin(0.5, 0.5).setResolution(TEXT_RES);
    container.add(chipHint);
    container.setSize(cardW, cardH);
    let selected = false;
    let hovered = false;
    let activeTween;
    let glowTween;
    const redrawGlow = () => {
      bgGlow.clear();
      if (selected) {
        bgGlow.setVisible(true);
        bgGlow.setAlpha(1);
        drawSoftGlowRect(bgGlow, -halfW - 1, -halfH - 1, cardW + 2, cardH + 2, radius + 1, NEON_GOLD, 1.05);
        bgGlow.lineStyle(12, NEON_PINK, 0.16);
        bgGlow.strokeRoundedRect(-halfW - 6, -halfH - 6, cardW + 12, cardH + 12, radius + 5);
      } else if (hovered) {
        bgGlow.setVisible(true);
        bgGlow.setAlpha(1);
        drawSoftGlowRect(bgGlow, -halfW - 1, -halfH - 1, cardW + 2, cardH + 2, radius + 1, NEON_GOLD, 0.92);
      } else {
        bgGlow.setVisible(false);
      }
    };
    const applyPose = (instant = false) => {
      const liftY = selected ? hovered ? Math.round(cardH * 0.25) : Math.round(cardH * 0.19) : hovered ? Math.round(cardH * 0.14) : 0;
      const targetY = view.baseY - liftY;
      const targetScale = hovered ? selected ? 1.2 : 1.18 : selected ? 1.06 : 1;
      if (activeTween) activeTween.stop();
      if (instant) {
        container.y = targetY;
        container.setScale(targetScale);
      } else {
        activeTween = scene.tweens.add({
          targets: container,
          y: targetY,
          scaleX: targetScale,
          scaleY: targetScale,
          duration: hovered ? 120 : 135,
          ease: hovered ? "Back.easeOut" : "Sine.easeOut"
        });
      }
    };
    const view = {
      container,
      card,
      bgGlow,
      baseX: 0,
      baseY: 0,
      baseAngle: 0,
      selected: false,
      debuffed,
      width: cardW,
      height: cardH,
      setSelected(sel, instant = false) {
        selected = sel;
        view.selected = sel;
        redrawGlow();
        applyPose(instant);
      },
      setHovered(hov) {
        hovered = hov;
        redrawGlow();
        applyPose(false);
      },
      flashGlow(color = NEON_GOLD) {
        if (glowTween) glowTween.stop();
        bgGlow.clear();
        bgGlow.setVisible(true);
        bgGlow.setAlpha(1);
        bgGlow.fillStyle(color, 0.24);
        bgGlow.fillRoundedRect(-halfW - 7, -halfH - 7, cardW + 14, cardH + 14, radius + 5);
        drawSoftGlowRect(bgGlow, -halfW - 2, -halfH - 2, cardW + 4, cardH + 4, radius + 2, color, 1.35);
        glowTween = scene.tweens.add({
          targets: bgGlow,
          alpha: 0.12,
          duration: 420,
          ease: "Sine.easeOut",
          onComplete: () => {
            if (!selected && !hovered) {
              bgGlow.setVisible(false);
              bgGlow.setAlpha(1);
            } else {
              redrawGlow();
            }
          }
        });
      },
      destroy() {
        if (activeTween) activeTween.stop();
        if (glowTween) glowTween.stop();
        container.destroy(true);
      }
    };
    return view;
  }
  var RARITY_COLOR = {
    common: NEON_CYAN,
    rare: NEON_GOLD,
    legendary: NEON_PINK
  };
  var RARITY_PIPS = {
    common: 1,
    rare: 2,
    legendary: 3
  };
  function createJokerCardView(scene, def, cardW, cardH, options = {}) {
    const container = scene.add.container(0, 0);
    const halfW = cardW / 2;
    const halfH = cardH / 2;
    const radius = Math.max(8, Math.round(cardW * 0.11));
    const rimColor = RARITY_COLOR[def.rarity];
    const outerGlow = scene.add.graphics();
    drawSoftGlowRect(outerGlow, -halfW, -halfH, cardW, cardH, radius, rimColor, 0.62);
    container.add(outerGlow);
    const shadow = scene.add.graphics();
    shadow.fillStyle(131850, 0.7);
    shadow.fillRoundedRect(-halfW + 3, -halfH + 6, cardW, cardH, radius);
    container.add(shadow);
    const bg = scene.add.graphics();
    bg.fillGradientStyle(1777722, 1777722, 790303, 592663, 1);
    bg.fillRoundedRect(-halfW, -halfH, cardW, cardH, radius);
    bg.lineStyle(1.4, 16777215, 0.24);
    bg.lineBetween(-halfW + radius, -halfH + 2, halfW - radius, -halfH + 2);
    bg.lineStyle(2.2, rimColor, 0.96);
    bg.strokeRoundedRect(-halfW, -halfH, cardW, cardH, radius);
    const artPadX = Math.round(cardW * 0.08);
    const artTop = -halfH + Math.round(cardH * 0.065);
    const artH = Math.round(cardH * 0.51);
    bg.fillGradientStyle(1185323, 1185323, 461076, 461076, 1);
    bg.fillRoundedRect(-halfW + artPadX, artTop, cardW - artPadX * 2, artH, Math.max(5, radius - 3));
    bg.fillStyle(rimColor, 0.08);
    bg.fillCircle(0, artTop + artH * 0.5, Math.min(cardW, artH) * 0.42);
    bg.lineStyle(1.3, 16765286, 0.72);
    bg.strokeRoundedRect(-halfW + artPadX, artTop, cardW - artPadX * 2, artH, Math.max(5, radius - 3));
    container.add(bg);
    if (scene.textures.exists("jokers_sheet")) {
      const iconSize = Math.min(cardW - artPadX * 2.2, artH * 0.88);
      const sprite = scene.add.image(0, artTop + artH * 0.5, "jokers_sheet", def.frame);
      sprite.setOrigin(0.5, 0.69);
      sprite.setScale(iconSize * 1.42 / 512);
      container.add(sprite);
    }
    const nameSize = Math.max(12, Math.round(cardW * 0.165));
    const nameText = scene.add.text(0, artTop + artH + Math.round(cardH * 0.038), def.shortName, {
      fontFamily: FONT_FAMILY,
      fontSize: `${nameSize}px`,
      fontStyle: "bold",
      color: "#FFF9E8",
      align: "center",
      shadow: {
        offsetX: 0,
        offsetY: 1,
        color: "#000000",
        blur: 3,
        fill: true
      }
    }).setOrigin(0.5, 0).setResolution(TEXT_RES);
    container.add(nameText);
    const tagY = halfH - Math.round(cardH * 0.145);
    const tagH = Math.max(19, Math.round(cardH * 0.19));
    const tagBg = scene.add.graphics();
    tagBg.fillStyle(395282, 0.96);
    tagBg.fillRoundedRect(-halfW + 4, tagY - tagH / 2, cardW - 8, tagH, 5);
    tagBg.lineStyle(1.2, rimColor, 0.78);
    tagBg.strokeRoundedRect(-halfW + 4, tagY - tagH / 2, cardW - 8, tagH, 5);
    container.add(tagBg);
    const badge = def.effectBadge;
    const statColor = badge.statIcon === "chip" ? "#4CF6FF" : badge.statIcon === "coin" ? "#FFD875" : "#FF66A8";
    const effIconSz = Math.max(12, Math.min(16, tagH - 4));
    const valFontSize = Math.max(11, Math.round(cardW * 0.145));
    const items = [];
    if (badge.condIcon) {
      const ci = createUiIconImage(scene, badge.condIcon, 0, tagY, effIconSz);
      items.push({ obj: ci, w: effIconSz });
    }
    const si = createUiIconImage(scene, badge.statIcon, 0, tagY, effIconSz);
    items.push({ obj: si, w: effIconSz });
    const vt = scene.add.text(0, tagY, badge.statValue, {
      fontFamily: FONT_FAMILY,
      fontSize: `${valFontSize}px`,
      fontStyle: "bold",
      color: statColor
    }).setOrigin(0.5, 0.5).setResolution(TEXT_RES);
    items.push({ obj: vt, w: vt.width });
    const gap = Math.max(2, Math.round(cardW * 0.03));
    const totalW = items.reduce((sum, it) => sum + it.w, 0) + gap * Math.max(0, items.length - 1);
    let curX = -totalW / 2;
    for (const it of items) {
      it.obj.setX(Math.round(curX + it.w / 2));
      container.add(it.obj);
      curX += it.w + gap;
    }
    if (options.showCost) {
      const canAfford = options.affordable ?? true;
      const badgeW = Math.max(44, Math.round(cardW * 0.58));
      const badgeH = Math.max(20, Math.round(cardH * 0.185));
      const badgeY = -halfH - badgeH * 0.45;
      const badgeGfx = scene.add.graphics();
      badgeGfx.fillStyle(canAfford ? 10383104 : 2765120, 1);
      badgeGfx.fillRoundedRect(-badgeW / 2, badgeY + 2, badgeW, badgeH, 6);
      badgeGfx.fillGradientStyle(
        canAfford ? 16770180 : 5397616,
        canAfford ? 16770180 : 5397616,
        canAfford ? 15048960 : 3818068,
        canAfford ? 15048960 : 3818068,
        1
      );
      badgeGfx.fillRoundedRect(-badgeW / 2, badgeY, badgeW, badgeH, 6);
      badgeGfx.lineStyle(1.5, canAfford ? 16774084 : 7042960, 0.9);
      badgeGfx.strokeRoundedRect(-badgeW / 2, badgeY, badgeW, badgeH, 6);
      container.add(badgeGfx);
      const cIconSz = Math.max(12, Math.min(16, badgeH - 5));
      const costText = scene.add.text(0, badgeY + badgeH / 2, `${def.cost}`, {
        fontFamily: FONT_FAMILY,
        fontSize: `${Math.max(12, Math.round(cardW * 0.15))}px`,
        fontStyle: "bold",
        color: canAfford ? "#1A1104" : "#E2E8F0"
      }).setOrigin(0.5, 0.5).setResolution(TEXT_RES);
      const totalCostW = cIconSz + 3 + costText.width;
      const coinImg = createUiIconImage(scene, "coin", Math.round(-totalCostW / 2 + cIconSz / 2), badgeY + badgeH / 2, cIconSz);
      costText.setX(Math.round(-totalCostW / 2 + cIconSz + 3 + costText.width / 2));
      container.add([coinImg, costText]);
    } else {
      const pips = RARITY_PIPS[def.rarity];
      const pipGfx = scene.add.graphics();
      const pipR = Math.max(2, Math.round(cardW * 0.032));
      const pipGap = pipR * 2 + 2;
      const rightX = halfW - artPadX - 4 - pipR;
      const pipY = artTop + 5 + pipR;
      for (let p = 0; p < pips; p++) {
        const px = rightX - p * pipGap;
        pipGfx.fillStyle(461076, 0.9);
        pipGfx.fillCircle(px, pipY, pipR + 1.2);
        pipGfx.fillStyle(rimColor, 1);
        pipGfx.fillCircle(px, pipY, pipR);
      }
      container.add(pipGfx);
    }
    container.setSize(cardW, cardH);
    return container;
  }

  // src/handIcons.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());
  var PALETTE = {
    OUTLINE: "#070914",
    DARK_BG: "#11162b",
    CARD_FACE: "#fff8e7",
    CARD_SHADE: "#d7dfef",
    CARD_EDGE: "#232c4d",
    PINK: "#ff4d9e",
    PINK_DARK: "#b31964",
    PINK_HI: "#ff9ec9",
    CYAN: "#00f0ff",
    CYAN_DARK: "#008fa3",
    CYAN_HI: "#9efaff",
    GOLD: "#ffd700",
    GOLD_DARK: "#b87d00",
    GOLD_HI: "#fff6b0",
    WHITE: "#ffffff"
  };
  var GRID_SIZE = 32;
  var PIXEL_SCALE = 4;
  var ALL_HAND_ICON_IDS = [
    "royal_flush",
    "straight_flush",
    "four_of_a_kind",
    "full_house",
    "flush",
    "straight",
    "three_of_a_kind",
    "two_pair",
    "one_pair",
    "high_card"
  ];
  function handIconTextureKey(id) {
    return `hand_icon_${id}`;
  }
  var PixelCanvas = class {
    constructor(size = GRID_SIZE) {
      this.size = size;
      this.cells = new Array(size * size).fill(null);
    }
    size;
    cells;
    px(x, y, color) {
      const ix = Math.round(x);
      const iy = Math.round(y);
      if (ix < 0 || iy < 0 || ix >= this.size || iy >= this.size) return;
      this.cells[iy * this.size + ix] = color;
    }
    get(x, y) {
      if (x < 0 || y < 0 || x >= this.size || y >= this.size) return null;
      return this.cells[y * this.size + x];
    }
    rect(x, y, w, h, color) {
      for (let dy = 0; dy < h; dy++) {
        for (let dx = 0; dx < w; dx++) {
          this.px(x + dx, y + dy, color);
        }
      }
    }
    line(x0, y0, x1, y1, color) {
      let cx = Math.round(x0);
      let cy = Math.round(y0);
      const tx = Math.round(x1);
      const ty = Math.round(y1);
      const dx = Math.abs(tx - cx);
      const dy = Math.abs(ty - cy);
      const sx = cx < tx ? 1 : -1;
      const sy = cy < ty ? 1 : -1;
      let err = dx - dy;
      while (true) {
        this.px(cx, cy, color);
        if (cx === tx && cy === ty) break;
        const e2 = 2 * err;
        if (e2 > -dy) {
          err -= dy;
          cx += sx;
        }
        if (e2 < dx) {
          err += dx;
          cy += sy;
        }
      }
    }
    /**
     * Draws a crisp pixel-art mini playing card with dark outline, ivory face,
     * bottom-right shading, and optional neon trim & center pip.
     */
    card(x, y, w, h, opts = {}) {
      const face = opts.face ?? PALETTE.CARD_FACE;
      const shade = opts.shade ?? PALETTE.CARD_SHADE;
      for (let dy = 0; dy < h; dy++) {
        for (let dx = 0; dx < w; dx++) {
          const isCorner = (dx === 0 || dx === w - 1) && (dy === 0 || dy === h - 1);
          if (isCorner) continue;
          const isEdge = dx === 0 || dx === w - 1 || dy === 0 || dy === h - 1;
          if (isEdge) {
            this.px(x + dx, y + dy, PALETTE.OUTLINE);
          } else {
            this.px(x + dx, y + dy, face);
          }
        }
      }
      for (let dx = 1; dx < w - 1; dx++) {
        this.px(x + dx, y + h - 2, shade);
      }
      for (let dy = 2; dy < h - 1; dy++) {
        this.px(x + w - 2, y + dy, shade);
      }
      if (opts.trim) {
        for (let dx = 1; dx < w - 1; dx++) {
          this.px(x + dx, y + 1, opts.trim);
        }
      }
      const cx = Math.floor(x + w / 2);
      const cy = Math.floor(y + h / 2);
      const pipCol = opts.pipColor ?? PALETTE.PINK;
      const pipDark = opts.pipDark ?? PALETTE.PINK_DARK;
      if (opts.pip === "diamond") {
        this.px(cx, cy - 2, pipCol);
        this.rect(cx - 1, cy - 1, 3, 1, pipCol);
        this.rect(cx - 2, cy, 5, 1, pipCol);
        this.rect(cx - 1, cy + 1, 3, 1, pipDark);
        this.px(cx, cy + 2, pipDark);
        this.px(cx - 1, cy - 1, PALETTE.WHITE);
      } else if (opts.pip === "heart") {
        this.px(cx - 1, cy - 1, pipCol);
        this.px(cx + 1, cy - 1, pipCol);
        this.rect(cx - 2, cy, 5, 1, pipCol);
        this.rect(cx - 1, cy + 1, 3, 1, pipDark);
        this.px(cx, cy + 2, pipDark);
        this.px(cx - 1, cy - 1, PALETTE.PINK_HI);
      } else if (opts.pip === "spade") {
        this.px(cx, cy - 2, pipCol);
        this.rect(cx - 1, cy - 1, 3, 1, pipCol);
        this.rect(cx - 2, cy, 5, 1, pipCol);
        this.px(cx, cy + 1, pipDark);
        this.rect(cx - 1, cy + 2, 3, 1, pipDark);
      } else if (opts.pip === "dot") {
        this.rect(cx - 1, cy - 1, 3, 3, pipCol);
        this.px(cx + 1, cy + 1, pipDark);
        this.px(cx - 1, cy - 1, PALETTE.WHITE);
      } else if (opts.pip === "ace") {
        this.rect(cx - 1, cy - 3, 3, 1, pipCol);
        this.px(cx - 2, cy - 2, pipCol);
        this.px(cx + 2, cy - 2, pipCol);
        this.rect(cx - 2, cy - 1, 5, 1, pipCol);
        this.px(cx - 2, cy, pipDark);
        this.px(cx + 2, cy, pipDark);
        this.px(cx - 2, cy + 1, pipDark);
        this.px(cx + 2, cy + 1, pipDark);
      }
    }
    /** Large 11x10 pixel heart emblem with dark outline */
    bigHeart(cx, cy, fill = PALETTE.PINK, dark = PALETTE.PINK_DARK, hi = PALETTE.PINK_HI) {
      const pattern = [
        "  OOO OOO  ",
        " OPPPOppPO ",
        "OPhhPPPppPO",
        "OPhPPPPppPO",
        "OPPPPPpppPO",
        " OPPPPppPO ",
        "  OPPPppO  ",
        "   OPppO   ",
        "    OpO    ",
        "     O     "
      ];
      const ox = Math.floor(cx - 5);
      const oy = Math.floor(cy - 5);
      pattern.forEach((row, r) => {
        for (let c = 0; c < row.length; c++) {
          const ch = row[c];
          if (ch === "O") this.px(ox + c, oy + r, PALETTE.OUTLINE);
          else if (ch === "P") this.px(ox + c, oy + r, fill);
          else if (ch === "p") this.px(ox + c, oy + r, dark);
          else if (ch === "h") this.px(ox + c, oy + r, hi);
        }
      });
    }
    /** Large 11x11 pixel spade emblem with dark outline */
    bigSpade(cx, cy, fill = PALETTE.CYAN, dark = PALETTE.CYAN_DARK, hi = PALETTE.CYAN_HI) {
      const pattern = [
        "     O     ",
        "    OCO    ",
        "   OChCO   ",
        "  OChCCcO  ",
        " OCChCCCcO ",
        "OCCCCCCCccO",
        "OCCCCCCCccO",
        " OCCOcCccO ",
        "  OOOcOOO  ",
        "   OCccO   ",
        "  OOOOOOO  "
      ];
      const ox = Math.floor(cx - 5);
      const oy = Math.floor(cy - 5);
      pattern.forEach((row, r) => {
        for (let c = 0; c < row.length; c++) {
          const ch = row[c];
          if (ch === "O") this.px(ox + c, oy + r, PALETTE.OUTLINE);
          else if (ch === "C") this.px(ox + c, oy + r, fill);
          else if (ch === "c") this.px(ox + c, oy + r, dark);
          else if (ch === "h") this.px(ox + c, oy + r, hi);
        }
      });
    }
    /** Crisp 15x9 pixel royal golden crown with neon pink & cyan jewels */
    crown(cx, cy) {
      const pattern = [
        "       O       ",
        " O    OGO    O ",
        "OGO  OGhGO  OGO",
        "OGGOOGGhGGOOGGO",
        "OGhGGGGGGGGGgGO",
        "OGGCPGGPGGCGgGO",
        "OGgGGGGGGGGGgGO",
        "OgggggggggggggO",
        " OOOOOOOOOOOOO "
      ];
      const ox = Math.floor(cx - 7);
      const oy = Math.floor(cy - 4);
      pattern.forEach((row, r) => {
        for (let c = 0; c < row.length; c++) {
          const ch = row[c];
          if (ch === "O") this.px(ox + c, oy + r, PALETTE.OUTLINE);
          else if (ch === "G") this.px(ox + c, oy + r, PALETTE.GOLD);
          else if (ch === "g") this.px(ox + c, oy + r, PALETTE.GOLD_DARK);
          else if (ch === "h") this.px(ox + c, oy + r, PALETTE.GOLD_HI);
          else if (ch === "P") this.px(ox + c, oy + r, PALETTE.PINK);
          else if (ch === "C") this.px(ox + c, oy + r, PALETTE.CYAN);
        }
      });
    }
    /** 5x5 neon cross sparkle */
    sparkle(cx, cy, color, core = PALETTE.WHITE) {
      this.px(cx, cy - 2, color);
      this.px(cx, cy - 1, color);
      this.px(cx, cy + 1, color);
      this.px(cx, cy + 2, color);
      this.px(cx - 2, cy, color);
      this.px(cx - 1, cy, color);
      this.px(cx + 1, cy, color);
      this.px(cx + 2, cy, color);
      this.px(cx, cy, core);
    }
    /** 3x3 mini sparkle */
    miniSparkle(cx, cy, color) {
      this.px(cx, cy - 1, color);
      this.px(cx, cy + 1, color);
      this.px(cx - 1, cy, color);
      this.px(cx + 1, cy, color);
      this.px(cx, cy, PALETTE.WHITE);
    }
    /** Draws a subtle dark neon casino backplate ring behind icons so they stay crisp on any surface */
    neonHalo(cx, cy, rx, ry, color) {
      for (let y = 1; y < this.size - 1; y++) {
        for (let x = 1; x < this.size - 1; x++) {
          const nx = (x - cx) / rx;
          const ny = (y - cy) / ry;
          const d = nx * nx + ny * ny;
          if (d <= 1 && d >= 0.72) {
            if (!this.get(x, y)) this.px(x, y, color);
          }
        }
      }
    }
    /** Ensures every non-empty pixel cluster is cleanly wrapped in a 1px dark outline */
    addSilhouetteOutline(outlineColor = PALETTE.OUTLINE) {
      const toOutline = [];
      const dirs = [
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1]
      ];
      for (let y = 0; y < this.size; y++) {
        for (let x = 0; x < this.size; x++) {
          if (this.get(x, y) !== null) continue;
          for (const [dx, dy] of dirs) {
            const nb = this.get(x + dx, y + dy);
            if (nb !== null && nb !== outlineColor) {
              toOutline.push([x, y]);
              break;
            }
          }
        }
      }
      for (const [x, y] of toOutline) {
        this.px(x, y, outlineColor);
      }
    }
    toCanvas(scale = PIXEL_SCALE) {
      const canvas = document.createElement("canvas");
      canvas.width = this.size * scale;
      canvas.height = this.size * scale;
      const ctx = canvas.getContext("2d");
      if (!ctx) return canvas;
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let y = 0; y < this.size; y++) {
        for (let x = 0; x < this.size; x++) {
          const col = this.cells[y * this.size + x];
          if (!col) continue;
          ctx.fillStyle = col;
          ctx.fillRect(x * scale, y * scale, scale, scale);
        }
      }
      return canvas;
    }
  };
  function buildHandIconGrid(id) {
    const g = new PixelCanvas(GRID_SIZE);
    switch (id) {
      case "high_card": {
        g.card(8, 5, 16, 22, {
          trim: PALETTE.CYAN,
          pip: "ace",
          pipColor: PALETTE.GOLD,
          pipDark: PALETTE.GOLD_DARK
        });
        g.rect(10, 8, 2, 2, PALETTE.CYAN);
        g.rect(20, 22, 2, 2, PALETTE.CYAN);
        g.sparkle(25, 7, PALETTE.GOLD);
        break;
      }
      case "one_pair": {
        g.card(4, 7, 13, 19, {
          trim: PALETTE.PINK,
          pip: "heart",
          pipColor: PALETTE.PINK,
          pipDark: PALETTE.PINK_DARK
        });
        g.card(15, 6, 13, 19, {
          trim: PALETTE.PINK,
          pip: "heart",
          pipColor: PALETTE.PINK,
          pipDark: PALETTE.PINK_DARK
        });
        g.sparkle(16, 4, PALETTE.GOLD);
        break;
      }
      case "two_pair": {
        g.card(2, 9, 10, 16, {
          trim: PALETTE.CYAN,
          pip: "diamond",
          pipColor: PALETTE.CYAN,
          pipDark: PALETTE.CYAN_DARK
        });
        g.card(7, 6, 10, 16, {
          trim: PALETTE.CYAN,
          pip: "diamond",
          pipColor: PALETTE.CYAN,
          pipDark: PALETTE.CYAN_DARK
        });
        g.card(16, 10, 10, 16, {
          trim: PALETTE.PINK,
          pip: "heart",
          pipColor: PALETTE.PINK,
          pipDark: PALETTE.PINK_DARK
        });
        g.card(21, 7, 10, 16, {
          trim: PALETTE.PINK,
          pip: "heart",
          pipColor: PALETTE.PINK,
          pipDark: PALETTE.PINK_DARK
        });
        g.miniSparkle(16, 4, PALETTE.GOLD);
        break;
      }
      case "three_of_a_kind": {
        g.card(3, 9, 11, 17, {
          trim: PALETTE.GOLD,
          pip: "diamond",
          pipColor: PALETTE.PINK,
          pipDark: PALETTE.PINK_DARK
        });
        g.card(18, 9, 11, 17, {
          trim: PALETTE.GOLD,
          pip: "diamond",
          pipColor: PALETTE.PINK,
          pipDark: PALETTE.PINK_DARK
        });
        g.card(10, 6, 12, 18, {
          trim: PALETTE.GOLD,
          pip: "diamond",
          pipColor: PALETTE.PINK,
          pipDark: PALETTE.PINK_DARK
        });
        g.miniSparkle(8, 4, PALETTE.GOLD);
        g.sparkle(16, 3, PALETTE.GOLD);
        g.miniSparkle(24, 4, PALETTE.GOLD);
        break;
      }
      case "straight": {
        const trims = [PALETTE.CYAN, PALETTE.CYAN, PALETTE.GOLD, PALETTE.PINK, PALETTE.PINK];
        for (let i = 0; i < 5; i++) {
          const cx = 2 + i * 5;
          const cy = 13 - i * 2;
          g.card(cx, cy, 9, 14, {
            trim: trims[i],
            pip: "dot",
            pipColor: trims[i],
            pipDark: i < 2 ? PALETTE.CYAN_DARK : i === 2 ? PALETTE.GOLD_DARK : PALETTE.PINK_DARK
          });
        }
        g.line(5, 28, 26, 20, PALETTE.GOLD);
        g.line(5, 27, 25, 19, PALETTE.CYAN);
        g.rect(24, 18, 3, 1, PALETTE.GOLD);
        g.rect(26, 19, 1, 3, PALETTE.GOLD);
        break;
      }
      case "flush": {
        for (let i = 0; i < 5; i++) {
          const cx = 2 + i * 4.5;
          const cy = 6 + Math.abs(i - 2) * 1.5;
          g.card(Math.round(cx), Math.round(cy), 10, 16, {
            trim: PALETTE.PINK,
            pip: "none"
          });
        }
        g.bigHeart(16, 17, PALETTE.PINK, PALETTE.PINK_DARK, PALETTE.PINK_HI);
        g.miniSparkle(6, 5, PALETTE.GOLD);
        g.miniSparkle(26, 5, PALETTE.CYAN);
        break;
      }
      case "full_house": {
        g.card(3, 3, 10, 14, {
          trim: PALETTE.GOLD,
          pip: "diamond",
          pipColor: PALETTE.GOLD,
          pipDark: PALETTE.GOLD_DARK
        });
        g.card(19, 3, 10, 14, {
          trim: PALETTE.GOLD,
          pip: "diamond",
          pipColor: PALETTE.GOLD,
          pipDark: PALETTE.GOLD_DARK
        });
        g.card(11, 2, 10, 14, {
          trim: PALETTE.GOLD,
          pip: "diamond",
          pipColor: PALETTE.GOLD,
          pipDark: PALETTE.GOLD_DARK
        });
        g.card(6, 14, 10, 15, {
          trim: PALETTE.CYAN,
          pip: "heart",
          pipColor: PALETTE.PINK,
          pipDark: PALETTE.PINK_DARK
        });
        g.card(16, 14, 10, 15, {
          trim: PALETTE.CYAN,
          pip: "heart",
          pipColor: PALETTE.PINK,
          pipDark: PALETTE.PINK_DARK
        });
        break;
      }
      case "four_of_a_kind": {
        g.neonHalo(16, 16, 14, 12, PALETTE.CYAN_DARK);
        const xs = [2, 8, 14, 20];
        const ys = [9, 7, 7, 9];
        for (let i = 0; i < 4; i++) {
          g.card(xs[i], ys[i], 10, 17, {
            trim: PALETTE.GOLD,
            pip: "spade",
            pipColor: PALETTE.CYAN,
            pipDark: PALETTE.CYAN_DARK
          });
        }
        g.sparkle(16, 4, PALETTE.PINK);
        g.miniSparkle(6, 5, PALETTE.GOLD);
        g.miniSparkle(26, 5, PALETTE.GOLD);
        break;
      }
      case "straight_flush": {
        g.line(3, 25, 27, 7, PALETTE.PINK);
        g.line(3, 26, 27, 8, PALETTE.GOLD);
        for (let i = 0; i < 5; i++) {
          const cx = 2 + i * 5;
          const cy = 13 - i * 2;
          g.card(cx, cy, 9, 14, {
            trim: PALETTE.CYAN,
            pip: "none"
          });
        }
        g.bigSpade(16, 18, PALETTE.CYAN, PALETTE.CYAN_DARK, PALETTE.CYAN_HI);
        g.sparkle(27, 5, PALETTE.GOLD);
        g.miniSparkle(5, 8, PALETTE.PINK);
        break;
      }
      case "royal_flush": {
        g.neonHalo(16, 18, 14, 11, PALETTE.GOLD_DARK);
        for (let i = 0; i < 5; i++) {
          const cx = 2 + i * 5;
          const cy = 15 - Math.abs(i - 2);
          g.card(cx, cy, 9, 14, {
            trim: i % 2 === 0 ? PALETTE.GOLD : PALETTE.PINK,
            pip: i === 2 ? "ace" : "diamond",
            pipColor: i === 2 ? PALETTE.PINK : PALETTE.CYAN,
            pipDark: i === 2 ? PALETTE.PINK_DARK : PALETTE.CYAN_DARK
          });
        }
        g.crown(16, 7);
        g.sparkle(4, 6, PALETTE.CYAN);
        g.sparkle(28, 6, PALETTE.PINK);
        break;
      }
    }
    g.addSilhouetteOutline(PALETTE.OUTLINE);
    return g;
  }
  function registerHandIconTextures(scene) {
    for (const id of ALL_HAND_ICON_IDS) {
      const key = handIconTextureKey(id);
      if (scene.textures.exists(key)) continue;
      const grid = buildHandIconGrid(id);
      const canvas = grid.toCanvas(PIXEL_SCALE);
      const tex = scene.textures.addCanvas(key, canvas);
      if (tex) {
        tex.setFilter(import_phaser2.default.Textures.FilterMode.NEAREST);
      }
    }
  }
  function createHandIconImage(scene, id, x, y, displaySize) {
    const key = handIconTextureKey(id);
    if (!scene.textures.exists(key)) {
      registerHandIconTextures(scene);
    }
    const img = scene.add.image(x, y, key);
    img.setDisplaySize(displaySize, displaySize);
    img.setOrigin(0.5, 0.5);
    return img;
  }

  // src/jokers.ts
  var JOKER_CATALOG = [
    {
      id: "classic_jester",
      frame: 0,
      name: "\u7ECF\u5178\u5C0F\u4E11",
      shortName: "\u5C0F\u4E11",
      shortTag: "+4",
      description: "+4",
      effectBadge: { statIcon: "mult", statValue: "+4" },
      cost: 4,
      rarity: "common",
      onHandScore: () => ({ addMult: 4, label: "+4" })
    },
    {
      id: "neon_chip",
      frame: 1,
      name: "\u9713\u8679\u7B79\u7801",
      shortName: "\u7B79\u7801",
      shortTag: "+50",
      description: "+50",
      effectBadge: { statIcon: "chip", statValue: "+50" },
      cost: 4,
      rarity: "common",
      onHandScore: () => ({ addChips: 50, label: "+50" })
    },
    {
      id: "crimson_heart",
      frame: 2,
      name: "\u7EA2\u5FC3\u5973\u7687",
      shortName: "\u7EA2\u5FC3",
      shortTag: "\u2665 +4",
      description: "\u2665 +4",
      effectBadge: { condIcon: "suit_hearts", statIcon: "mult", statValue: "+4" },
      cost: 5,
      rarity: "common",
      onCardScore: (card) => card.suit === "hearts" ? { addMult: 4, label: "+4" } : null
    },
    {
      id: "obsidian_spade",
      frame: 3,
      name: "\u9ED1\u6843\u738B\u724C",
      shortName: "\u9ED1\u6843",
      shortTag: "\u2660 +4",
      description: "\u2660 +4",
      effectBadge: { condIcon: "suit_spades", statIcon: "mult", statValue: "+4" },
      cost: 5,
      rarity: "common",
      onCardScore: (card) => card.suit === "spades" ? { addMult: 4, label: "+4" } : null
    },
    {
      id: "golden_dice",
      frame: 4,
      name: "\u9EC4\u91D1\u9AB0\u5B50",
      shortName: "\u9AB0\u5B50",
      shortTag: "+10",
      description: "+10",
      effectBadge: { statIcon: "mult", statValue: "+10" },
      cost: 5,
      rarity: "common",
      relatedHands: ["one_pair", "two_pair", "full_house"],
      onHandScore: ({ handResult }) => {
        if (handResult.handId === "one_pair" || handResult.handId === "two_pair" || handResult.handId === "full_house") {
          return { addMult: 10, label: "+10" };
        }
        return null;
      }
    },
    {
      id: "lucky_horseshoe",
      frame: 5,
      name: "\u5E78\u8FD0\u9A6C\u8E44",
      shortName: "\u9A6C\u8E44",
      shortTag: "+16",
      description: "+16",
      effectBadge: { statIcon: "mult", statValue: "+16" },
      cost: 6,
      rarity: "rare",
      relatedHands: ["three_of_a_kind", "full_house", "four_of_a_kind"],
      onHandScore: ({ handResult }) => {
        if (handResult.handId === "three_of_a_kind" || handResult.handId === "full_house" || handResult.handId === "four_of_a_kind") {
          return { addMult: 16, label: "+16" };
        }
        return null;
      }
    },
    {
      id: "neon_express",
      frame: 6,
      name: "\u987A\u5B50\u5217\u8F66",
      shortName: "\u5217\u8F66",
      shortTag: "\xD72.5",
      description: "\xD72.5",
      effectBadge: { statIcon: "mult", statValue: "\xD72.5" },
      cost: 7,
      rarity: "rare",
      relatedHands: ["straight", "straight_flush"],
      onHandScore: ({ handResult }) => {
        if (handResult.handId === "straight" || handResult.handId === "straight_flush") {
          return { mulMult: 2.5, label: "\xD72.5" };
        }
        return null;
      }
    },
    {
      id: "prism_flush",
      frame: 7,
      name: "\u68F1\u955C\u540C\u82B1",
      shortName: "\u68F1\u955C",
      shortTag: "\xD72.5",
      description: "\xD72.5",
      effectBadge: { statIcon: "mult", statValue: "\xD72.5" },
      cost: 7,
      rarity: "rare",
      relatedHands: ["flush", "straight_flush"],
      onHandScore: ({ handResult }) => {
        if (handResult.handId === "flush" || handResult.handId === "straight_flush") {
          return { mulMult: 2.5, label: "\xD72.5" };
        }
        return null;
      }
    },
    {
      id: "golden_goblet",
      frame: 8,
      name: "\u805A\u5B9D\u91D1\u676F",
      shortName: "\u91D1\u676F",
      shortTag: "+4",
      description: "+4",
      effectBadge: { statIcon: "coin", statValue: "+4" },
      cost: 5,
      rarity: "common",
      roundEndCoins: 4
    },
    {
      id: "echo_mirror",
      frame: 9,
      name: "\u590D\u523B\u9B54\u955C",
      shortName: "\u9B54\u955C",
      shortTag: "\xD72",
      description: "\xD72",
      effectBadge: { statIcon: "retrigger", statValue: "\xD72" },
      cost: 8,
      rarity: "legendary",
      retriggerFirstCard: true
    },
    {
      id: "high_roller",
      frame: 10,
      name: "\u8F6E\u76D8\u8C6A\u5BA2",
      shortName: "\u8C6A\u5BA2",
      shortTag: "5\u2192+2",
      description: "5\u2192+2",
      effectBadge: { condIcon: "coin", condValue: "5", statIcon: "mult", statValue: "+2" },
      cost: 6,
      rarity: "rare",
      onHandScore: ({ coins }) => {
        const bonus = Math.floor(coins / 5) * 2;
        return bonus > 0 ? { addMult: bonus, label: `+${bonus}` } : null;
      }
    },
    {
      id: "royal_crown",
      frame: 11,
      name: "\u7687\u5BB6\u738B\u51A0",
      shortName: "\u738B\u51A0",
      shortTag: "3+ \xD72",
      description: "3+ \xD72",
      effectBadge: { condIcon: "cards_3plus", statIcon: "mult", statValue: "\xD72" },
      cost: 8,
      rarity: "legendary",
      onHandScore: ({ handResult }) => {
        if (handResult.scoringCards.length >= 3) {
          return { mulMult: 2, label: "\xD72" };
        }
        return null;
      }
    }
  ];
  function getJokerSellPrice(def) {
    return Math.max(2, Math.floor(def.cost / 2));
  }
  function pickShopJokers(excludeIds, count = 3) {
    const pool = JOKER_CATALOG.filter((j) => !excludeIds.has(j.id));
    const source = pool.length >= count ? [...pool] : [...JOKER_CATALOG];
    for (let i = source.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [source[i], source[j]] = [source[j], source[i]];
    }
    return source.slice(0, count);
  }

  // src/scenes/GameScene.ts
  var MAX_HAND_SIZE = 8;
  var MAX_SELECT = 5;
  var MAX_JOKERS = 5;
  var BASE_PLAYS = 4;
  var BASE_DISCARDS = 3;
  var REROLL_COST = 3;
  var GameScene = class extends import_phaser3.default.Scene {
    audio;
    screenState = "title";
    isPaused = false;
    isAnimating = false;
    autoSaveUnsub;
    // Run state
    round = 1;
    bossSchedule = [];
    currentBlind = getBlindConfig(1);
    usedHandIdsThisRound = /* @__PURE__ */ new Set();
    endlessMode = false;
    targetScore = 300;
    score = 0;
    totalRunScore = 0;
    bestHandScore = 0;
    highScore = 0;
    isNewHighScore = false;
    coins = 4;
    playsLeft = BASE_PLAYS;
    discardsLeft = BASE_DISCARDS;
    sortMode = "rank";
    deck = [];
    discardPile = [];
    hand = [];
    selectedIds = /* @__PURE__ */ new Set();
    ownedJokers = [];
    shopOffers = [];
    inspectedJokerUid = null;
    paytableOpen = false;
    // Scene layers
    bgImage;
    bgVignette;
    ambientLayer;
    hudLayer;
    jokerLayer;
    tableLayer;
    handLayer;
    fxLayer;
    overlayLayer;
    modalLayer;
    tooltipLayer;
    // Dynamic views
    cardViews = [];
    jokerSlotPositions = [];
    jokerRackContainers = /* @__PURE__ */ new Map();
    sceneActive = false;
    // HUD dynamic text & icon refs
    blindIcon;
    roundText;
    scoreText;
    targetText;
    highScoreText;
    coinsText;
    progressFill;
    progressBarRect = { x: 0, y: 0, w: 100, h: 8 };
    muteBtn;
    // Preview & counter refs
    previewHandIcon;
    previewStatusIcon;
    previewHandIconSize = 24;
    previewHandText;
    previewChipsText;
    previewMultText;
    previewTotalText;
    chipsBadgeContainer;
    multBadgeContainer;
    consoleBounds = { x: 640, y: 260, w: 340, h: 74 };
    playsCountText;
    discardsCountText;
    deckCountText;
    // Action buttons
    playBtn;
    discardBtn;
    sortRankBtn;
    sortSuitBtn;
    // Layout metrics (CSS logical pixels)
    viewW = 1280;
    viewH = 720;
    renderDpr = 2;
    playMatCenter = { x: 640, y: 340 };
    handCenterY = 560;
    handCardW = 90;
    handCardH = 126;
    // Ambient floating particles
    motes = [];
    simTime = 0;
    constructor() {
      super({ key: "GameScene" });
    }
    preload() {
      this.load.image("casino_table", "assets/backgrounds/casino_table.png");
      this.load.image("card_back", "assets/sprites/card_back.png");
      this.load.image("casino_chips", "assets/sprites/casino_chips.png");
      this.load.spritesheet("jokers_sheet", "assets/sprites/jokers_sheet_4x4.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      AudioManager.preload(this);
    }
    clearDisplayRefs() {
      this.blindIcon = void 0;
      this.roundText = void 0;
      this.scoreText = void 0;
      this.targetText = void 0;
      this.highScoreText = void 0;
      this.coinsText = void 0;
      this.progressFill = void 0;
      this.muteBtn = void 0;
      this.previewHandIcon = void 0;
      this.previewStatusIcon = void 0;
      this.previewHandText = void 0;
      this.previewChipsText = void 0;
      this.previewMultText = void 0;
      this.previewTotalText = void 0;
      this.chipsBadgeContainer = void 0;
      this.multBadgeContainer = void 0;
      this.playsCountText = void 0;
      this.discardsCountText = void 0;
      this.deckCountText = void 0;
      this.playBtn = void 0;
      this.discardBtn = void 0;
      this.sortRankBtn = void 0;
      this.sortSuitBtn = void 0;
      this.motes = [];
    }
    create() {
      this.sceneActive = true;
      this.clearDisplayRefs();
      this.isPaused = false;
      this.isAnimating = false;
      this.paytableOpen = false;
      this.inspectedJokerUid = null;
      this.screenState = "title";
      this.round = 1;
      this.bossSchedule = createBossSchedule();
      this.currentBlind = getBlindConfig(1, this.bossSchedule);
      this.usedHandIdsThisRound.clear();
      this.endlessMode = false;
      this.targetScore = this.currentBlind.targetScore;
      this.score = 0;
      this.totalRunScore = 0;
      this.bestHandScore = 0;
      this.isNewHighScore = false;
      this.coins = 4;
      this.playsLeft = BASE_PLAYS;
      this.discardsLeft = BASE_DISCARDS;
      this.sortMode = "rank";
      this.deck = [];
      this.discardPile = [];
      this.hand = [];
      this.selectedIds.clear();
      this.ownedJokers = [];
      this.shopOffers = [];
      this.cardViews = [];
      this.jokerRackContainers.clear();
      this.simTime = 0;
      if (this.textures.exists("card_back")) {
        const cb = this.textures.get("card_back");
        if (!cb.has("trimmed")) cb.add("trimmed", 0, 4, 154, 248, 354);
      }
      if (this.textures.exists("casino_chips")) {
        const cc = this.textures.get("casino_chips");
        if (!cc.has("trimmed")) cc.add("trimmed", 0, 46, 4, 164, 248);
      }
      registerHandIconTextures(this);
      registerUiIconTextures(this);
      this.audio = new AudioManager(this);
      void loadHighScore().then((hs) => {
        if (!this.sceneActive) return;
        this.highScore = Math.max(this.highScore, hs);
        this.refreshHudTexts();
        if (this.screenState === "title") {
          this.renderTitleOverlay();
        }
      });
      this.autoSaveUnsub?.();
      this.autoSaveUnsub = registerAutoSave(() => this.highScore);
      this.bgImage = this.add.image(0, 0, "casino_table").setOrigin(0.5, 0.5);
      this.bgVignette = this.add.graphics();
      this.ambientLayer = this.add.container(0, 0);
      this.tableLayer = this.add.container(0, 0);
      this.jokerLayer = this.add.container(0, 0);
      this.handLayer = this.add.container(0, 0);
      this.hudLayer = this.add.container(0, 0);
      this.fxLayer = this.add.container(0, 0);
      this.overlayLayer = this.add.container(0, 0);
      this.tooltipLayer = this.add.container(0, 0);
      this.modalLayer = this.add.container(0, 0);
      const unlockOnce = () => {
        this.audio.unlockAndStartMusic();
      };
      this.input.on("pointerdown", unlockOnce);
      this.input.keyboard?.on("keydown", unlockOnce);
      this.input.keyboard?.on("keydown-ENTER", () => {
        if (this.screenState === "title" || this.screenState === "gameover") this.startNewRun();
        else if (this.screenState === "playing" && !this.isAnimating && this.selectedIds.size > 0) this.handlePlayHand();
      });
      this.input.keyboard?.on("keydown-SPACE", () => {
        if (this.screenState === "title") this.startNewRun();
        else if (this.screenState === "playing" && !this.isAnimating) {
          if (this.selectedIds.size > 0) this.handlePlayHand();
          else if (this.hand.length > 0) this.toggleCardSelection(this.hand[0].id);
        }
      });
      this.input.keyboard?.on("keydown-ESC", () => {
        if (this.paytableOpen) this.togglePaytable();
        if (this.inspectedJokerUid) {
          this.inspectedJokerUid = null;
          this.tooltipLayer.removeAll(true);
        }
      });
      for (let k = 1; k <= 8; k++) {
        this.input.keyboard?.on(`keydown-${k === 1 ? "ONE" : k === 2 ? "TWO" : k === 3 ? "THREE" : k === 4 ? "FOUR" : k === 5 ? "FIVE" : k === 6 ? "SIX" : k === 7 ? "SEVEN" : "EIGHT"}`, () => {
          if (this.screenState === "playing" && !this.isAnimating && this.hand[k - 1]) {
            this.toggleCardSelection(this.hand[k - 1].id);
          }
        });
      }
      this.input.on("pointerdown", (_ptr, currentlyOver) => {
        if (this.inspectedJokerUid && currentlyOver.length === 0) {
          this.inspectedJokerUid = null;
          this.tooltipLayer.removeAll(true);
        }
      });
      this.scale.on("resize", this.handleResize, this);
      this.events.once("shutdown", () => {
        this.sceneActive = false;
        this.scale.off("resize", this.handleResize, this);
        this.autoSaveUnsub?.();
        this.clearCardViews();
        this.clearDisplayRefs();
      });
      this.registerWindowHandle();
      this.syncCameraAndLayout();
      this.createAmbientMotes();
      this.renderTitleOverlay();
    }
    update(_time, delta) {
      if (this.isPaused) return;
      this.stepSimulation(delta / 1e3);
    }
    stepSimulation(dt) {
      this.simTime += dt;
      for (const m of this.motes) {
        m.gfx.x += m.vx * dt;
        m.gfx.y += m.vy * dt;
        m.gfx.setAlpha(m.baseAlpha * (0.55 + 0.45 * Math.sin(this.simTime * 1.8 + m.phase)));
        if (m.gfx.y < -10) m.gfx.y = this.viewH + 10;
        if (m.gfx.x < -10) m.gfx.x = this.viewW + 10;
        if (m.gfx.x > this.viewW + 10) m.gfx.x = -10;
      }
    }
    createAmbientMotes() {
      this.ambientLayer.removeAll(true);
      this.motes = [];
      const palette = [NEON_CYAN, NEON_PINK, NEON_GOLD];
      for (let i = 0; i < 18; i++) {
        const color = palette[i % palette.length];
        const r = 1.2 + i % 3 * 0.7;
        const arc = this.add.circle(
          Math.random() * this.viewW,
          Math.random() * this.viewH,
          r,
          color,
          0.18
        );
        this.ambientLayer.add(arc);
        this.motes.push({
          gfx: arc,
          vx: (Math.random() - 0.5) * 12,
          vy: -7 - Math.random() * 12,
          baseAlpha: 0.11 + Math.random() * 0.13,
          phase: Math.random() * Math.PI * 2
        });
      }
    }
    syncCameraAndLayout() {
      const dpr = this.game.registry.get("renderDpr") || 1;
      const cssSize = this.game.registry.get("cssSize");
      this.renderDpr = dpr;
      const cssW = Math.max(320, cssSize?.w || Math.round(this.scale.width / dpr));
      const cssH = Math.max(320, cssSize?.h || Math.round(this.scale.height / dpr));
      if (this.cameras?.main) {
        this.cameras.main.setViewport(0, 0, this.scale.width, this.scale.height);
        this.cameras.main.setZoom(this.renderDpr);
        this.cameras.main.centerOn(cssW / 2, cssH / 2);
      }
      this.layoutAll(cssW, cssH);
    }
    handleResize() {
      this.syncCameraAndLayout();
    }
    getStateSnapshot() {
      return {
        screen: this.screenState,
        round: this.round,
        ante: this.currentBlind.ante,
        maxAntes: MAX_ANTES,
        blindType: this.currentBlind.blindType,
        blindName: this.currentBlind.blindName,
        bossRuleName: this.currentBlind.bossRule?.name ?? null,
        targetScore: this.targetScore,
        score: this.score,
        totalRunScore: this.totalRunScore,
        bestHandScore: this.bestHandScore,
        highScore: this.highScore,
        coins: this.coins,
        playsLeft: this.playsLeft,
        discardsLeft: this.discardsLeft,
        maxPlays: this.currentBlind.bossRule?.id === "fewer_plays" ? BASE_PLAYS - 1 : BASE_PLAYS,
        maxDiscards: this.currentBlind.bossRule?.id === "no_discards" ? 0 : BASE_DISCARDS,
        jokersCount: this.ownedJokers.length,
        handSize: this.hand.length,
        deckCount: this.deck.length,
        selectedCount: this.selectedIds.size,
        isAnimating: this.isAnimating
      };
    }
    registerWindowHandle() {
      const scene = this;
      window.game = {
        get state() {
          return scene.getStateSnapshot();
        },
        sim(seconds) {
          const steps = Math.max(1, Math.ceil(seconds / 0.016));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            scene.stepSimulation(dt);
          }
        },
        pause() {
          scene.isPaused = true;
        },
        resume() {
          scene.isPaused = false;
        },
        startGame() {
          scene.startNewRun();
        },
        restartGame() {
          scene.startNewRun();
        },
        debug: {
          openShop(coins = 15) {
            scene.coins = coins;
            scene.refreshHudTexts();
            scene.openShop();
          },
          triggerGameOver() {
            scene.handleGameOver();
          },
          jumpToRound(round, coins) {
            if (typeof coins === "number") scene.coins = coins;
            scene.beginRound(Math.max(1, Math.floor(round)));
          },
          openPaytable(open = true) {
            if (scene.paytableOpen !== open) {
              scene.togglePaytable();
            }
          }
        }
      };
    }
    // ==================== BOSS BLIND RULES HELPERS ====================
    getBlindIconId(type) {
      if (type === "boss") return "blind_boss";
      if (type === "big") return "blind_big";
      return "blind_small";
    }
    getBossRuleIconId(rule) {
      if (rule.debuffedSuit === "hearts") return "suit_hearts";
      if (rule.debuffedSuit === "spades") return "suit_spades";
      if (rule.debuffedSuit === "diamonds") return "suit_diamonds";
      if (rule.debuffedSuit === "clubs") return "suit_clubs";
      if (rule.id === "no_discards") return "discard";
      if (rule.id === "fewer_plays") return "play_hand";
      if (rule.id === "must_play_five") return "cards_5";
      return "ban";
    }
    isCardDebuffed(card) {
      const debuffSuit = this.currentBlind.bossRule?.debuffedSuit;
      return Boolean(debuffSuit && card.suit === debuffSuit);
    }
    getPlayBlockedReason(selectedCards, evalRes) {
      if (selectedCards.length === 0) return null;
      const rule = this.currentBlind.bossRule;
      if (!rule) return null;
      if (rule.id === "must_play_five" && this.hand.length >= 5 && selectedCards.length !== 5) {
        return "\u5FC55\u5F20";
      }
      if (rule.id === "no_repeat_hand" && evalRes && this.usedHandIdsThisRound.has(evalRes.handId)) {
        return "\u7981\u91CD\u590D";
      }
      return null;
    }
    // ==================== CORE RUN & ROUND LIFECYCLE ====================
    startNewRun() {
      this.audio.unlockAndStartMusic();
      this.audio.playCoin();
      this.round = 1;
      this.bossSchedule = createBossSchedule();
      this.endlessMode = false;
      this.totalRunScore = 0;
      this.bestHandScore = 0;
      this.isNewHighScore = false;
      this.coins = 4;
      this.ownedJokers = [];
      this.shopOffers = [];
      this.inspectedJokerUid = null;
      this.paytableOpen = false;
      this.tooltipLayer.removeAll(true);
      this.modalLayer.removeAll(true);
      this.overlayLayer.removeAll(true);
      this.beginRound(1);
    }
    beginRound(roundNum) {
      this.round = roundNum;
      this.currentBlind = getBlindConfig(roundNum, this.bossSchedule);
      this.targetScore = this.currentBlind.targetScore;
      this.usedHandIdsThisRound.clear();
      this.score = 0;
      this.playsLeft = this.currentBlind.bossRule?.id === "fewer_plays" ? BASE_PLAYS - 1 : BASE_PLAYS;
      this.discardsLeft = this.currentBlind.bossRule?.id === "no_discards" ? 0 : BASE_DISCARDS;
      this.selectedIds.clear();
      this.isAnimating = false;
      this.screenState = "playing";
      this.deck = createDeck();
      this.discardPile = [];
      this.hand = [];
      this.drawUpToFullHand();
      this.applyCurrentSort();
      this.overlayLayer.removeAll(true);
      this.layoutAll(this.viewW, this.viewH);
      this.animateHandDeal();
      if (this.currentBlind.bossRule) {
        this.spawnFloatingBanner(
          this.viewW / 2,
          this.playMatCenter.y - 14,
          `BOSS \xB7 ${this.currentBlind.bossRule.shortDesc}`,
          "#FF66A8",
          22
        );
      }
    }
    drawUpToFullHand() {
      let drawn = 0;
      while (this.hand.length < MAX_HAND_SIZE) {
        if (this.deck.length === 0) {
          if (this.discardPile.length === 0) break;
          this.deck = shuffleDeck(this.discardPile);
          this.discardPile = [];
        }
        const next = this.deck.pop();
        if (!next) break;
        this.hand.push(next);
        drawn++;
      }
      return drawn;
    }
    applyCurrentSort() {
      this.hand = this.sortMode === "rank" ? sortCardsByRank(this.hand) : sortCardsBySuit(this.hand);
    }
    // ==================== INTERACTIONS: SELECT, SORT, PLAY, DISCARD ====================
    toggleCardSelection(cardId) {
      if (this.screenState !== "playing" || this.isAnimating || this.paytableOpen) return;
      if (this.inspectedJokerUid) {
        this.inspectedJokerUid = null;
        this.tooltipLayer.removeAll(true);
      }
      if (this.selectedIds.has(cardId)) {
        this.selectedIds.delete(cardId);
        this.audio.playSelect(false);
      } else {
        if (this.selectedIds.size >= MAX_SELECT) {
          this.spawnFloatingBanner(this.viewW / 2, this.handCenterY - this.handCardH * 0.85, "\u2264 5", "#FFD166");
          return;
        }
        this.selectedIds.add(cardId);
        this.audio.playSelect(true);
      }
      for (const cv of this.cardViews) {
        cv.setSelected(this.selectedIds.has(cv.card.id));
      }
      this.updateHandPreviewAndButtons();
    }
    handleSort(mode) {
      if (this.screenState !== "playing" || this.isAnimating) return;
      this.sortMode = mode;
      this.applyCurrentSort();
      this.audio.playSelect(true);
      this.rebuildHandViews();
      this.updateHandPreviewAndButtons();
    }
    handleDiscard() {
      if (this.screenState !== "playing" || this.isAnimating) return;
      if (this.discardsLeft <= 0 || this.selectedIds.size === 0) return;
      const toDiscard = this.hand.filter((c) => this.selectedIds.has(c.id));
      this.hand = this.hand.filter((c) => !this.selectedIds.has(c.id));
      this.discardPile.push(...toDiscard);
      this.selectedIds.clear();
      this.discardsLeft--;
      this.audio.playPlay();
      this.drawUpToFullHand();
      this.applyCurrentSort();
      this.refreshHudTexts();
      this.rebuildHandViews();
      this.animateHandDeal();
      this.updateHandPreviewAndButtons();
    }
    handlePlayHand() {
      if (this.screenState !== "playing" || this.isAnimating) return;
      if (this.playsLeft <= 0 || this.selectedIds.size === 0) return;
      const playedCards = this.hand.filter((c) => this.selectedIds.has(c.id));
      const handResult = evaluatePokerHand(playedCards);
      if (!handResult) return;
      const blockedReason = this.getPlayBlockedReason(playedCards, handResult);
      if (blockedReason) {
        this.spawnFloatingBanner(this.viewW / 2, this.handCenterY - this.handCardH * 0.85, blockedReason, "#FF66A8", 17);
        return;
      }
      this.isAnimating = true;
      this.playsLeft--;
      this.usedHandIdsThisRound.add(handResult.handId);
      this.hand = this.hand.filter((c) => !this.selectedIds.has(c.id));
      this.selectedIds.clear();
      this.updateHandPreviewAndButtons();
      this.refreshHudTexts();
      this.audio.playPlay();
      if (this.playBtn?.container?.active) {
        this.spawnGlowRing(
          this.playBtn.container.x,
          this.playBtn.container.y,
          this.playBtn.width + 14,
          this.playBtn.height + 14,
          12,
          NEON_GOLD,
          420
        );
        this.spawnGoldenSparkBurst(this.playBtn.container.x, this.playBtn.container.y, 8);
      }
      const playedViews = [];
      const remainingViews = [];
      for (const cv of this.cardViews) {
        if (playedCards.some((pc) => pc.id === cv.card.id)) {
          playedViews.push(cv);
        } else {
          remainingViews.push(cv);
        }
      }
      this.cardViews = remainingViews;
      this.repositionHandViews(true);
      const matCardW = Math.min(this.handCardW * 0.92, 86);
      const matCardH = Math.round(matCardW * 1.4);
      const stepX = Math.min(matCardW + 14, (this.viewW - 40) / Math.max(1, playedViews.length));
      const startX = this.playMatCenter.x - (playedViews.length - 1) * stepX / 2;
      const matY = this.playMatCenter.y;
      const matSpanW = Math.min(this.viewW - 48, Math.max(200, playedViews.length * stepX + 42));
      this.spawnGlowRing(this.playMatCenter.x, matY, matSpanW, matCardH + 28, 16, NEON_GOLD, 520);
      this.spawnGlowRing(this.playMatCenter.x, matY, matSpanW - 14, matCardH + 14, 14, NEON_GOLD_BRIGHT, 380);
      this.spawnGoldenSparkBurst(this.playMatCenter.x, matY, 12);
      playedViews.forEach((pv, idx) => {
        pv.container.disableInteractive();
        this.handLayer.bringToTop(pv.container);
        const isScoring = handResult.scoringCards.some((sc) => sc.id === pv.card.id);
        if (isScoring) {
          pv.flashGlow(NEON_GOLD);
        } else {
          pv.bgGlow.setVisible(false);
        }
        this.tweens.add({
          targets: pv.container,
          x: startX + idx * stepX,
          y: isScoring ? matY - 12 : matY + 8,
          angle: 0,
          scaleX: matCardW / pv.width,
          scaleY: matCardH / pv.height,
          alpha: isScoring ? 1 : 0.55,
          duration: 240,
          ease: "Back.easeOut",
          onComplete: () => {
            if (isScoring && pv.container.active) {
              pv.flashGlow(NEON_GOLD);
            }
          }
        });
      });
      this.runScoringSequence(playedCards, playedViews, handResult);
    }
    runScoringSequence(playedCards, playedViews, handResult) {
      let chips = handResult.baseChips;
      let mult = handResult.baseMult;
      const ctx = {
        handResult,
        playedCards,
        coins: this.coins,
        round: this.round
      };
      this.setPreviewCounters(handResult.handName, chips, mult, chips * mult, "#FFF8E7", handResult.iconId);
      if (this.previewHandIcon?.scene && this.previewHandIcon.visible) {
        const baseScale = this.previewHandIconSize / 128;
        this.tweens.killTweensOf(this.previewHandIcon);
        this.previewHandIcon.setScale(baseScale);
        this.tweens.add({
          targets: this.previewHandIcon,
          scaleX: baseScale * 1.24,
          scaleY: baseScale * 1.24,
          duration: 120,
          yoyo: true,
          ease: "Back.easeOut"
        });
      }
      const hasMirror = this.ownedJokers.some((j) => j.def.retriggerFirstCard);
      const scoringQueue = [];
      for (let i = 0; i < handResult.scoringCards.length; i++) {
        const sc = handResult.scoringCards[i];
        const view = playedViews.find((v) => v.card.id === sc.id);
        scoringQueue.push({ card: sc, view, isRetrigger: false });
        if (i === 0 && hasMirror) {
          scoringQueue.push({ card: sc, view, isRetrigger: true });
        }
      }
      let delayMs = 280;
      let chipStep = 0;
      let multStep = 0;
      for (const entry of scoringQueue) {
        const scheduledDelay = delayMs;
        this.time.delayedCall(scheduledDelay, () => {
          if (this.screenState !== "playing") return;
          const debuffed = this.isCardDebuffed(entry.card);
          if (debuffed) {
            this.audio.playSelect(false);
            if (entry.view) {
              entry.view.flashGlow(NEON_PINK);
              this.tweens.add({
                targets: entry.view.container,
                y: entry.view.container.y - 6,
                duration: 80,
                yoyo: true,
                ease: "Quad.easeOut"
              });
              this.spawnFloatingBanner(
                entry.view.container.x,
                entry.view.container.y - entry.view.height * 0.55,
                "\xD70",
                "#FF66A8",
                16
              );
            }
            return;
          }
          chips += entry.card.chips;
          this.audio.playChip(chipStep++);
          if (entry.view) {
            const glowCol = entry.isRetrigger ? NEON_PINK : NEON_GOLD;
            entry.view.flashGlow(glowCol);
            this.spawnGlowRing(
              entry.view.container.x,
              entry.view.container.y,
              entry.view.width * entry.view.container.scaleX + 12,
              entry.view.height * entry.view.container.scaleY + 12,
              10,
              glowCol,
              360
            );
            this.spawnGoldenSparkBurst(entry.view.container.x, entry.view.container.y - 8, 6);
            this.tweens.add({
              targets: entry.view.container,
              y: entry.view.container.y - 15,
              duration: 95,
              yoyo: true,
              ease: "Quad.easeOut"
            });
            this.spawnFloatingBanner(
              entry.view.container.x,
              entry.view.container.y - entry.view.height * 0.55,
              entry.isRetrigger ? `\xD72 +${entry.card.chips}` : `+${entry.card.chips}`,
              entry.isRetrigger ? "#FF66A8" : "#FFE484"
            );
          }
          this.pulseBadge(this.chipsBadgeContainer, NEON_GOLD);
          if (entry.isRetrigger) {
            const mirrorJoker = this.ownedJokers.find((j) => j.def.retriggerFirstCard);
            if (mirrorJoker) this.pulseOwnedJoker(mirrorJoker.uid, "\xD72", "#FF66A8");
          }
          for (const oj of this.ownedJokers) {
            if (!oj.def.onCardScore) continue;
            const res = oj.def.onCardScore(entry.card, ctx);
            if (res) {
              if (res.addChips) chips += res.addChips;
              if (res.addMult) mult += res.addMult;
              if (res.mulMult) mult = Number((mult * res.mulMult).toFixed(2));
              this.audio.playMult(multStep++);
              this.pulseOwnedJoker(oj.uid, res.label ?? "", "#FFD166");
              if (res.addMult || res.mulMult) {
                this.pulseBadge(this.multBadgeContainer, res.mulMult ? NEON_PINK : NEON_GOLD);
              } else if (res.addChips) {
                this.pulseBadge(this.chipsBadgeContainer, NEON_CYAN);
              }
            }
          }
          this.setPreviewCounters(handResult.handName, chips, mult, Math.round(chips * mult), "#FFF8E7", handResult.iconId);
        });
        delayMs += 180;
      }
      for (const oj of this.ownedJokers) {
        if (!oj.def.onHandScore) continue;
        const res = oj.def.onHandScore(ctx);
        if (!res) continue;
        const scheduledDelay = delayMs;
        this.time.delayedCall(scheduledDelay, () => {
          if (this.screenState !== "playing") return;
          if (res.addChips) chips += res.addChips;
          if (res.addMult) mult += res.addMult;
          if (res.mulMult) mult = Number((mult * res.mulMult).toFixed(2));
          this.audio.playMult(multStep++);
          this.pulseOwnedJoker(oj.uid, res.label ?? "", res.mulMult ? "#FF4D94" : "#FFD166");
          if (res.addMult || res.mulMult) {
            this.pulseBadge(this.multBadgeContainer, res.mulMult ? NEON_PINK : NEON_GOLD);
          } else if (res.addChips) {
            this.pulseBadge(this.chipsBadgeContainer, NEON_CYAN);
          }
          this.setPreviewCounters(handResult.handName, chips, mult, Math.round(chips * mult), "#FFF8E7", handResult.iconId);
        });
        delayMs += 200;
      }
      this.time.delayedCall(delayMs + 80, () => {
        if (this.screenState !== "playing") return;
        const gained = Math.round(chips * mult);
        this.score += gained;
        this.totalRunScore += gained;
        this.bestHandScore = Math.max(this.bestHandScore, gained);
        if (this.totalRunScore > this.highScore) {
          this.highScore = this.totalRunScore;
          this.isNewHighScore = true;
          void saveHighScore(this.highScore);
        }
        this.audio.playCoin();
        this.spawnGlowRing(
          this.consoleBounds.x,
          this.consoleBounds.y,
          this.consoleBounds.w + 14,
          this.consoleBounds.h + 14,
          14,
          NEON_GOLD,
          520
        );
        this.spawnGlowRing(this.playMatCenter.x, this.playMatCenter.y, 230, 102, 20, NEON_GOLD, 520);
        this.spawnGlowRing(this.playMatCenter.x, this.playMatCenter.y, 190, 82, 18, NEON_GOLD_BRIGHT, 380);
        this.spawnGoldenSparkBurst(this.playMatCenter.x, this.playMatCenter.y, 16);
        this.spawnHandSettlementBanner(
          this.playMatCenter.x,
          this.playMatCenter.y - 12,
          handResult.iconId,
          handResult.handName,
          gained
        );
        this.refreshHudTexts();
        this.pulseHudScore();
        this.time.delayedCall(340, () => {
          for (const pv of playedViews) {
            this.tweens.add({
              targets: pv.container,
              alpha: 0,
              y: pv.container.y - 30,
              duration: 180,
              onComplete: () => pv.destroy()
            });
          }
          this.discardPile.push(...playedCards);
          this.time.delayedCall(210, () => {
            if (this.score >= this.targetScore) {
              this.handleRoundWon();
            } else if (this.playsLeft <= 0) {
              this.handleGameOver();
            } else {
              this.drawUpToFullHand();
              this.applyCurrentSort();
              this.isAnimating = false;
              this.refreshHudTexts();
              this.rebuildHandViews();
              this.animateHandDeal();
              this.updateHandPreviewAndButtons();
            }
          });
        });
      });
    }
    handleRoundWon() {
      this.isAnimating = false;
      const baseReward = this.currentBlind.baseReward;
      const playsBonus = this.playsLeft;
      const interest = Math.min(5, Math.floor(this.coins / 5));
      const jokerBonus = this.ownedJokers.reduce((acc, j) => acc + (j.def.roundEndCoins ?? 0), 0);
      const totalEarned = baseReward + playsBonus + interest + jokerBonus;
      this.coins += totalEarned;
      this.refreshHudTexts();
      this.audio.playWin();
      const clearedFinalBoss = !this.endlessMode && this.currentBlind.ante === MAX_ANTES && this.currentBlind.blindType === "boss";
      const banner = this.add.container(this.viewW / 2, this.viewH * 0.44);
      const bw = Math.min(420, this.viewW - 36);
      const bh = 132;
      const bg = this.add.graphics();
      this.drawNeonPanel(bg, -bw / 2, -bh / 2, bw, bh, 16, NEON_GOLD, NEON_CYAN);
      banner.add(bg);
      const anteTxt = this.endlessMode ? `\u221E${this.currentBlind.ante}` : `${this.currentBlind.ante}/${MAX_ANTES}`;
      const topY = -26;
      const tIcon = createUiIconImage(this, "trophy", -66, topY, 28);
      const tLbl = this.add.text(-44, topY, "\u8FC7\u5173", {
        fontFamily: FONT_FAMILY,
        fontSize: "24px",
        fontStyle: "bold",
        color: "#FFD166",
        shadow: { offsetX: 0, offsetY: 2, color: "#000000", blur: 6, fill: true }
      }).setOrigin(0, 0.5).setResolution(TEXT_RES);
      const bIcon = createUiIconImage(this, this.getBlindIconId(this.currentBlind.blindType), 26, topY, 24);
      const bLbl = this.add.text(44, topY, anteTxt, {
        fontFamily: FONT_FAMILY,
        fontSize: "20px",
        fontStyle: "bold",
        color: this.getBlindLabelColor(),
        shadow: { offsetX: 0, offsetY: 2, color: "#000000", blur: 4, fill: true }
      }).setOrigin(0, 0.5).setResolution(TEXT_RES);
      banner.add([tIcon, tLbl, bIcon, bLbl]);
      const pills = [
        { icon: "coin", val: `+${totalEarned}`, color: "#FFD166" },
        { icon: this.getBlindIconId(this.currentBlind.blindType), val: `+${baseReward}`, color: "#4CF6FF" },
        { icon: "play_hand", val: `+${playsBonus}`, color: "#4CF6FF" }
      ];
      if (interest > 0) pills.push({ icon: "score", val: `+${interest}`, color: "#FFE484" });
      if (jokerBonus > 0) pills.push({ icon: "joker_slot", val: `+${jokerBonus}`, color: "#FF66A8" });
      const pillW = Math.min(72, Math.floor((bw - 28 - (pills.length - 1) * 6) / pills.length));
      const pillH = 34;
      const totalPillsW = pills.length * pillW + (pills.length - 1) * 6;
      const pStartX = -totalPillsW / 2 + pillW / 2;
      const botY = 24;
      pills.forEach((p, idx) => {
        const px = pStartX + idx * (pillW + 6);
        const pg = this.add.graphics();
        pg.fillStyle(idx === 0 ? 2760456 : 857128, 0.96);
        pg.fillRoundedRect(px - pillW / 2, botY - pillH / 2, pillW, pillH, 7);
        pg.lineStyle(1.4, idx === 0 ? NEON_GOLD : NEON_CYAN, idx === 0 ? 0.92 : 0.65);
        pg.strokeRoundedRect(px - pillW / 2, botY - pillH / 2, pillW, pillH, 7);
        const ic = createUiIconImage(this, p.icon, px - pillW * 0.22, botY, 18);
        const tx = this.add.text(px + pillW * 0.14, botY, p.val, {
          fontFamily: FONT_FAMILY,
          fontSize: idx === 0 ? "16px" : "14px",
          fontStyle: "bold",
          color: p.color
        }).setOrigin(0.5).setResolution(TEXT_RES);
        banner.add([pg, ic, tx]);
      });
      this.fxLayer.add(banner);
      this.spawnGoldenSparkBurst(this.viewW / 2, this.viewH * 0.44, 18);
      banner.setScale(0.75);
      this.tweens.add({
        targets: banner,
        scale: 1,
        duration: 240,
        ease: "Back.easeOut"
      });
      this.time.delayedCall(1150, () => {
        banner.destroy(true);
        if (clearedFinalBoss) {
          this.handleVictory();
        } else {
          this.openShop();
        }
      });
    }
    handleVictory() {
      this.isAnimating = false;
      this.screenState = "victory";
      this.selectedIds.clear();
      this.clearCardViews();
      if (this.totalRunScore > this.highScore) {
        this.highScore = this.totalRunScore;
        this.isNewHighScore = true;
        void saveHighScore(this.highScore);
      }
      this.refreshHudTexts();
      this.renderVictoryOverlay();
    }
    openShop() {
      this.screenState = "shop";
      this.selectedIds.clear();
      this.clearCardViews();
      const ownedIds = new Set(this.ownedJokers.map((j) => j.def.id));
      this.shopOffers = pickShopJokers(ownedIds, 3).map((def) => ({ def, sold: false }));
      this.layoutAll(this.viewW, this.viewH);
      this.renderShopOverlay();
    }
    handleGameOver() {
      this.isAnimating = false;
      this.screenState = "gameover";
      this.audio.playGameOver();
      if (this.totalRunScore > this.highScore) {
        this.highScore = this.totalRunScore;
        this.isNewHighScore = true;
        void saveHighScore(this.highScore);
      }
      this.refreshHudTexts();
      this.renderGameOverOverlay();
    }
    // ==================== LAYOUT & RENDERING ====================
    layoutAll(w, h) {
      this.viewW = Math.max(320, w);
      this.viewH = Math.max(320, h);
      if (this.bgImage && this.textures.exists("casino_table")) {
        this.bgImage.setPosition(this.viewW / 2, this.viewH / 2);
        const texW = 2048;
        const texH = 1024;
        const scale = Math.max(this.viewW / texW, this.viewH / texH);
        this.bgImage.setScale(scale);
      }
      this.bgVignette.clear();
      this.bgVignette.fillGradientStyle(197900, 197900, 197900, 197900, 0.34, 0.34, 0.06, 0.06);
      this.bgVignette.fillRect(0, 0, this.viewW, this.viewH * 0.38);
      this.bgVignette.fillGradientStyle(197900, 197900, 197900, 197900, 0.04, 0.04, 0.42, 0.42);
      this.bgVignette.fillRect(0, this.viewH * 0.62, this.viewW, this.viewH * 0.38);
      const isPortrait = this.viewH > this.viewW * 1.05;
      const isShort = this.viewH < 500;
      const isCompact = this.viewW < 760 || this.viewH < 560;
      const safeX = isCompact ? 10 : 18;
      const topY = isShort ? 6 : isCompact ? 8 : 12;
      const hudH = isPortrait ? 88 : isShort ? 48 : isCompact ? 58 : 64;
      const showBossBar = Boolean(this.currentBlind.bossRule && this.screenState === "playing");
      const bossBarH = showBossBar ? isShort ? 24 : isCompact ? 26 : 30 : 0;
      const bossBarGap = showBossBar ? 6 : 0;
      this.buildTopHud(safeX, topY, this.viewW - safeX * 2, hudH, isPortrait, isCompact, showBossBar, bossBarH);
      const btnH = isShort ? 34 : isCompact ? 38 : 42;
      const bottomPad = isShort ? 6 : isCompact ? 10 : 14;
      const actionBarY = this.viewH - bottomPad - btnH / 2;
      const topContentBottom = topY + hudH + bossBarGap + bossBarH;
      const availV = Math.max(200, actionBarY - btnH / 2 - topContentBottom);
      const maxRackW = Math.min(this.viewW - safeX * 2, 570);
      const jokerGap = isCompact ? 6 : 12;
      const maxJokerWByWidth = (maxRackW - jokerGap * 4) / 5;
      const maxJokerHByHeight = availV * (isShort ? 0.22 : 0.25);
      const jokerW = Math.floor(import_phaser3.default.Math.Clamp(Math.min(maxJokerWByWidth, maxJokerHByHeight / 1.32), 44, 94));
      const jokerH = Math.round(jokerW * 1.32);
      const jokerCenterY = topContentBottom + (isShort ? 6 : isCompact ? 8 : 12) + jokerH / 2;
      this.buildJokerRack(this.viewW / 2, jokerCenterY, jokerW, jokerH, jokerGap);
      const handMaxW = this.viewW - safeX * 2;
      const maxCardWByWidth = handMaxW / 7.5;
      const maxCardHByHeight = availV * (isShort ? 0.34 : 0.39);
      this.handCardW = Math.floor(import_phaser3.default.Math.Clamp(Math.min(maxCardWByWidth, maxCardHByHeight / 1.4), 46, 98));
      this.handCardH = Math.round(this.handCardW * 1.4);
      const handTopSpace = actionBarY - btnH / 2 - (isShort ? 8 : isCompact ? 12 : 16);
      this.handCenterY = handTopSpace - this.handCardH * 0.5;
      const rackBottom = jokerCenterY + jokerH / 2;
      const handTop = this.handCenterY - this.handCardH * 0.62;
      const boxH = isShort ? 54 : isCompact ? 64 : 78;
      const consoleY = rackBottom + boxH / 2 + (isShort ? 6 : isCompact ? 9 : 12);
      const matZoneTop = consoleY + boxH / 2 + 8;
      this.playMatCenter = {
        x: this.viewW / 2,
        y: Math.round((matZoneTop + handTop) * 0.52)
      };
      this.buildTableStage(safeX, consoleY, boxH, isCompact);
      this.buildActionBar(actionBarY, btnH, isCompact);
      this.rebuildHandViews();
      this.updateHandPreviewAndButtons();
      if (this.screenState === "title") this.renderTitleOverlay();
      else if (this.screenState === "shop") this.renderShopOverlay();
      else if (this.screenState === "victory") this.renderVictoryOverlay();
      else if (this.screenState === "gameover") this.renderGameOverOverlay();
      if (this.paytableOpen) this.renderPaytableModal();
      if (this.inspectedJokerUid) {
        const oj = this.ownedJokers.find((j) => j.uid === this.inspectedJokerUid);
        if (oj) this.showJokerTooltip(oj);
      }
    }
    getBlindLabelText() {
      return this.endlessMode ? `\u221E${this.currentBlind.ante}` : `${this.currentBlind.ante}/${MAX_ANTES}`;
    }
    getBlindLabelColor() {
      if (this.currentBlind.blindType === "boss") return "#FF66A8";
      if (this.currentBlind.blindType === "big") return "#FFD166";
      return "#4CF6FF";
    }
    buildTopHud(x, y, w, h, isPortrait, isCompact, showBossBar, bossBarH) {
      this.hudLayer.removeAll(true);
      const isBoss = this.currentBlind.blindType === "boss";
      const panel = this.add.graphics();
      this.drawNeonPanel(panel, x, y, w, h, 13, isBoss ? NEON_PINK : NEON_GOLD, NEON_CYAN);
      panel.lineStyle(2, NEON_CYAN, 0.72);
      panel.lineBetween(x + 16, y + 1, x + 64, y + 1);
      panel.lineStyle(2, NEON_PINK, 0.72);
      panel.lineBetween(x + w - 64, y + 1, x + w - 16, y + 1);
      this.hudLayer.add(panel);
      const fsHero = isCompact ? 17 : 21;
      const fsMain = isCompact ? 15 : 18;
      const fsSub = isCompact ? 14 : 16;
      const iconSz = isCompact ? 20 : 24;
      const crispShadow = { offsetX: 0, offsetY: 2, color: "#000000", blur: 4, fill: true };
      if (isPortrait) {
        const r1Y = y + 22;
        const r2Y = y + 57;
        this.blindIcon = createUiIconImage(this, this.getBlindIconId(this.currentBlind.blindType), x + 22, r1Y, 20);
        this.roundText = this.add.text(x + 36, r1Y, this.getBlindLabelText(), {
          fontFamily: FONT_FAMILY,
          fontSize: `${fsSub}px`,
          fontStyle: "bold",
          color: this.getBlindLabelColor(),
          shadow: crispShadow
        }).setOrigin(0, 0.5).setResolution(TEXT_RES);
        const scIcon = createUiIconImage(this, "score", x + 94, r1Y, 20);
        this.scoreText = this.add.text(x + 108, r1Y, `${this.score}`, {
          fontFamily: FONT_FAMILY,
          fontSize: `${fsHero}px`,
          fontStyle: "bold",
          color: "#FFFFFF",
          shadow: crispShadow
        }).setOrigin(0, 0.5).setResolution(TEXT_RES);
        const tgIcon = createUiIconImage(this, "target", x + 178, r1Y, 20);
        this.targetText = this.add.text(x + 192, r1Y, `${this.targetScore}`, {
          fontFamily: FONT_FAMILY,
          fontSize: `${fsMain}px`,
          fontStyle: "bold",
          color: "#00F0FF",
          shadow: crispShadow
        }).setOrigin(0, 0.5).setResolution(TEXT_RES);
        const coinIc = createUiIconImage(this, "coin", x + 22, r2Y, 20);
        this.coinsText = this.add.text(x + 36, r2Y, `${this.coins}`, {
          fontFamily: FONT_FAMILY,
          fontSize: `${fsMain}px`,
          fontStyle: "bold",
          color: "#FFD166",
          shadow: crispShadow
        }).setOrigin(0, 0.5).setResolution(TEXT_RES);
        const crownIc = createUiIconImage(this, "crown", x + 112, r2Y, 20);
        this.highScoreText = this.add.text(x + 126, r2Y, `${this.highScore}`, {
          fontFamily: FONT_FAMILY,
          fontSize: `${fsSub}px`,
          fontStyle: "bold",
          color: "#DCE7FF",
          shadow: crispShadow
        }).setOrigin(0, 0.5).setResolution(TEXT_RES);
        this.progressBarRect = { x: x + 12, y: y + h - 11, w: w - 24, h: 6 };
        this.progressFill = this.add.graphics();
        this.hudLayer.add([
          this.blindIcon,
          this.roundText,
          scIcon,
          this.scoreText,
          tgIcon,
          this.targetText,
          coinIc,
          this.coinsText,
          crownIc,
          this.highScoreText,
          this.progressFill
        ]);
        const payBtn = this.createButton(
          x + w - 82,
          r1Y,
          62,
          28,
          "\u724C\u578B",
          1581629,
          NEON_CYAN,
          12,
          () => this.togglePaytable(),
          "paytable"
        );
        this.muteBtn = this.createButton(
          x + w - 26,
          r1Y,
          34,
          28,
          "",
          1581629,
          NEON_GOLD,
          14,
          () => {
            const m = this.audio.toggleMute();
            this.muteBtn?.setIcon(m ? "audio_off" : "audio_on");
          },
          this.audio.isMuted() ? "audio_off" : "audio_on"
        );
        this.hudLayer.add([payBtn.container, this.muteBtn.container]);
      } else {
        const cy = y + h / 2;
        const topRowY = cy - 7;
        const blindX = x + 26;
        this.blindIcon = createUiIconImage(this, this.getBlindIconId(this.currentBlind.blindType), blindX, topRowY, iconSz);
        this.roundText = this.add.text(blindX + iconSz * 0.62, topRowY, this.getBlindLabelText(), {
          fontFamily: FONT_FAMILY,
          fontSize: `${fsMain}px`,
          fontStyle: "bold",
          color: this.getBlindLabelColor(),
          shadow: crispShadow
        }).setOrigin(0, 0.5).setResolution(TEXT_RES);
        const scoreIconX = x + (isCompact ? 114 : 138);
        const scIcon = createUiIconImage(this, "score", scoreIconX, topRowY, iconSz);
        this.scoreText = this.add.text(scoreIconX + iconSz * 0.62, topRowY, `${this.score}`, {
          fontFamily: FONT_FAMILY,
          fontSize: `${fsHero}px`,
          fontStyle: "bold",
          color: "#FFFFFF",
          shadow: crispShadow
        }).setOrigin(0, 0.5).setResolution(TEXT_RES);
        const targetIconX = scoreIconX + (isCompact ? 102 : 138);
        const tgIcon = createUiIconImage(this, "target", targetIconX, topRowY, iconSz);
        this.targetText = this.add.text(targetIconX + iconSz * 0.62, topRowY, `${this.targetScore}`, {
          fontFamily: FONT_FAMILY,
          fontSize: `${fsHero - 1}px`,
          fontStyle: "bold",
          color: "#00F0FF",
          shadow: crispShadow
        }).setOrigin(0, 0.5).setResolution(TEXT_RES);
        const barW = Math.min(360, Math.max(170, w * 0.4));
        this.progressBarRect = { x: x + 16, y: y + h - 12, w: barW, h: 6 };
        this.progressFill = this.add.graphics();
        const muteBtnX = x + w - 28;
        const payBtnW = isCompact ? 64 : 74;
        const payBtnCenterX = muteBtnX - 24 - payBtnW / 2 - 8;
        const coinsRightEdge = payBtnCenterX - payBtnW / 2 - (isCompact ? 14 : 22);
        this.coinsText = this.add.text(coinsRightEdge, cy, `${this.coins}`, {
          fontFamily: FONT_FAMILY,
          fontSize: `${fsMain}px`,
          fontStyle: "bold",
          color: "#FFD166",
          shadow: crispShadow
        }).setOrigin(1, 0.5).setResolution(TEXT_RES);
        const coinIconX = coinsRightEdge - (isCompact ? 42 : 52);
        const coinIc = createUiIconImage(this, "coin", coinIconX, cy, iconSz);
        const hsRightEdge = coinIconX - (isCompact ? 22 : 30);
        this.highScoreText = this.add.text(hsRightEdge, cy, `${this.highScore}`, {
          fontFamily: FONT_FAMILY,
          fontSize: `${fsSub}px`,
          fontStyle: "bold",
          color: "#DCE7FF",
          shadow: crispShadow
        }).setOrigin(1, 0.5).setResolution(TEXT_RES);
        const crownIconX = hsRightEdge - (isCompact ? 48 : 60);
        const crownIc = createUiIconImage(this, "crown", crownIconX, cy, iconSz);
        this.hudLayer.add([
          this.blindIcon,
          this.roundText,
          scIcon,
          this.scoreText,
          tgIcon,
          this.targetText,
          this.progressFill,
          crownIc,
          this.highScoreText,
          coinIc,
          this.coinsText
        ]);
        const payBtn = this.createButton(
          payBtnCenterX,
          cy,
          payBtnW,
          34,
          "\u724C\u578B",
          1581629,
          NEON_CYAN,
          isCompact ? 12 : 14,
          () => this.togglePaytable(),
          "paytable"
        );
        this.muteBtn = this.createButton(
          muteBtnX,
          cy,
          36,
          34,
          "",
          1581629,
          NEON_GOLD,
          15,
          () => {
            const m = this.audio.toggleMute();
            this.muteBtn?.setIcon(m ? "audio_off" : "audio_on");
          },
          this.audio.isMuted() ? "audio_off" : "audio_on"
        );
        this.hudLayer.add([payBtn.container, this.muteBtn.container]);
      }
      if (showBossBar && this.currentBlind.bossRule) {
        const rule = this.currentBlind.bossRule;
        const barW = Math.min(w, isCompact ? 240 : 280);
        const barX = this.viewW / 2 - barW / 2;
        const barY = y + h + 6;
        const barBg = this.add.graphics();
        barBg.fillStyle(2754586, 0.94);
        barBg.fillRoundedRect(barX, barY, barW, bossBarH, 8);
        barBg.lineStyle(1.6, NEON_PINK, 0.92);
        barBg.strokeRoundedRect(barX, barY, barW, bossBarH, 8);
        barBg.lineStyle(1, NEON_GOLD, 0.45);
        barBg.strokeRoundedRect(barX + 2, barY + 2, barW - 4, bossBarH - 4, 6);
        const cy = barY + bossBarH / 2;
        const bIconSz = Math.max(16, bossBarH - 8);
        const bossIc = createUiIconImage(this, "blind_boss", this.viewW / 2 - 74, cy, bIconSz);
        const bossLbl = this.add.text(this.viewW / 2 - 58, cy, "BOSS", {
          fontFamily: FONT_FAMILY,
          fontSize: `${isCompact ? 12 : 13}px`,
          fontStyle: "bold",
          color: "#FFD166",
          shadow: { offsetX: 0, offsetY: 1, color: "#000000", blur: 3, fill: true }
        }).setOrigin(0, 0.5).setResolution(TEXT_RES);
        const ruleIc = createUiIconImage(this, this.getBossRuleIconId(rule), this.viewW / 2 + 4, cy, bIconSz);
        const ruleTag = this.add.text(this.viewW / 2 + 20, cy, rule.shortDesc, {
          fontFamily: FONT_FAMILY,
          fontSize: `${isCompact ? 12 : 14}px`,
          fontStyle: "bold",
          color: "#FFD6E8",
          shadow: { offsetX: 0, offsetY: 1, color: "#000000", blur: 3, fill: true }
        }).setOrigin(0, 0.5).setResolution(TEXT_RES);
        this.hudLayer.add([barBg, bossIc, bossLbl, ruleIc, ruleTag]);
      }
      this.refreshHudTexts();
    }
    refreshHudTexts() {
      if (!this.sceneActive || !this.roundText?.scene) return;
      if (this.blindIcon?.scene) {
        const bKey = uiIconTextureKey(this.getBlindIconId(this.currentBlind.blindType));
        if (this.textures.exists(bKey)) this.blindIcon.setTexture(bKey);
      }
      this.roundText.setText(this.getBlindLabelText());
      this.roundText.setColor(this.getBlindLabelColor());
      if (this.scoreText?.scene) this.scoreText.setText(`${this.score}`);
      if (this.targetText?.scene) this.targetText.setText(`${this.targetScore}`);
      if (this.coinsText?.scene) this.coinsText.setText(`${this.coins}`);
      if (this.highScoreText?.scene) this.highScoreText.setText(`${this.highScore}`);
      if (this.playsCountText?.scene) this.playsCountText.setText(`${this.playsLeft}`);
      if (this.discardsCountText?.scene) this.discardsCountText.setText(`${this.discardsLeft}`);
      if (this.deckCountText?.scene) this.deckCountText.setText(`${this.deck.length}`);
      if (this.progressFill?.scene) {
        this.progressFill.clear();
        const { x, y, w, h } = this.progressBarRect;
        this.progressFill.fillStyle(263694, 0.96);
        this.progressFill.fillRoundedRect(x, y, w, h, 3);
        this.progressFill.lineStyle(1, 2502991, 0.75);
        this.progressFill.strokeRoundedRect(x, y, w, h, 3);
        const pct = import_phaser3.default.Math.Clamp(this.score / Math.max(1, this.targetScore), 0, 1);
        if (pct > 0) {
          const fillW = Math.max(8, w * pct);
          const startC = pct >= 1 ? NEON_GOLD : NEON_CYAN;
          const endC = pct >= 1 ? 16771225 : NEON_PINK;
          this.progressFill.fillGradientStyle(startC, endC, startC, endC, 1);
          this.progressFill.fillRoundedRect(x, y, fillW, h, 3);
          this.progressFill.fillStyle(16777215, 0.32);
          this.progressFill.fillRoundedRect(x + 1, y + 1, Math.max(4, fillW - 2), Math.max(1.5, h * 0.35), 2);
        }
      }
    }
    buildJokerRack(cx, cy, slotW, slotH, gap) {
      this.jokerLayer.removeAll(true);
      this.jokerSlotPositions = [];
      this.jokerRackContainers.clear();
      const totalW = MAX_JOKERS * slotW + (MAX_JOKERS - 1) * gap;
      const startX = cx - totalW / 2 + slotW / 2;
      const plate = this.add.graphics();
      plate.fillStyle(592922, 0.68);
      plate.fillRoundedRect(cx - totalW / 2 - 12, cy - slotH / 2 - 8, totalW + 24, slotH + 16, 13);
      plate.lineStyle(1.4, NEON_GOLD, 0.42);
      plate.strokeRoundedRect(cx - totalW / 2 - 12, cy - slotH / 2 - 8, totalW + 24, slotH + 16, 13);
      this.jokerLayer.add(plate);
      for (let i = 0; i < MAX_JOKERS; i++) {
        const sx = startX + i * (slotW + gap);
        this.jokerSlotPositions.push({ x: sx, y: cy, w: slotW, h: slotH });
        const slotBox = this.add.graphics();
        slotBox.fillStyle(856614, 0.52);
        slotBox.fillRoundedRect(sx - slotW / 2, cy - slotH / 2, slotW, slotH, 9);
        slotBox.lineStyle(1.4, 3886456, 0.72);
        slotBox.strokeRoundedRect(sx - slotW / 2, cy - slotH / 2, slotW, slotH, 9);
        this.jokerLayer.add(slotBox);
        if (i >= this.ownedJokers.length) {
          const emptyIcon = createUiIconImage(this, "joker_slot", sx, cy, Math.max(20, Math.round(slotW * 0.4))).setAlpha(0.36);
          this.jokerLayer.add(emptyIcon);
        } else {
          const oj = this.ownedJokers[i];
          const jView = createJokerCardView(this, oj.def, slotW, slotH);
          jView.setPosition(sx, cy);
          jView.setInteractive({ useHandCursor: true });
          jView.on("pointerover", () => {
            this.jokerLayer.bringToTop(jView);
            this.tweens.killTweensOf(jView);
            this.tweens.add({
              targets: jView,
              scaleX: 1.16,
              scaleY: 1.16,
              y: cy - 5,
              duration: 115,
              ease: "Back.easeOut"
            });
          });
          jView.on("pointerout", () => {
            this.tweens.killTweensOf(jView);
            this.tweens.add({
              targets: jView,
              scaleX: 1,
              scaleY: 1,
              y: cy,
              duration: 110,
              ease: "Sine.easeOut"
            });
          });
          jView.on("pointerdown", () => {
            this.audio.playSelect(true);
            if (this.inspectedJokerUid === oj.uid) {
              this.inspectedJokerUid = null;
              this.tooltipLayer.removeAll(true);
            } else {
              this.inspectedJokerUid = oj.uid;
              this.showJokerTooltip(oj);
            }
          });
          this.jokerLayer.add(jView);
          this.jokerRackContainers.set(oj.uid, jView);
        }
      }
    }
    pulseOwnedJoker(uid, badgeText, color) {
      const container = this.jokerRackContainers.get(uid);
      if (!container) return;
      const hexColor = color.includes("FF4D") || color.includes("FF66") ? NEON_PINK : color.includes("00F0") ? NEON_CYAN : NEON_GOLD;
      this.spawnGlowRing(container.x, container.y, container.width + 10, container.height + 10, 10, hexColor, 340);
      this.tweens.add({
        targets: container,
        scaleX: 1.2,
        scaleY: 1.2,
        duration: 110,
        yoyo: true,
        ease: "Back.easeOut"
      });
      if (badgeText) {
        this.spawnFloatingBanner(container.x, container.y + container.height * 0.55, badgeText, color, 16);
      }
    }
    buildJokerEffectStrip(def, cx, cy, iconSz, fontSize) {
      const strip = this.add.container(cx, cy);
      const items = [];
      if (def.relatedHands && def.relatedHands.length > 0) {
        def.relatedHands.forEach((hid) => {
          const ic = createHandIconImage(this, hid, 0, 0, iconSz + 2);
          items.push({ obj: ic, w: iconSz + 2 });
        });
      } else if (def.effectBadge.condIcon) {
        const ci = createUiIconImage(this, def.effectBadge.condIcon, 0, 0, iconSz);
        items.push({ obj: ci, w: iconSz });
        if (def.effectBadge.condValue) {
          const cv = this.add.text(0, 0, def.effectBadge.condValue, {
            fontFamily: FONT_FAMILY,
            fontSize: `${fontSize}px`,
            fontStyle: "bold",
            color: "#FFD166"
          }).setOrigin(0.5).setResolution(TEXT_RES);
          items.push({ obj: cv, w: cv.width });
        }
      }
      if (items.length > 0) {
        const arr = this.add.text(0, 0, "\u2192", {
          fontFamily: FONT_FAMILY,
          fontSize: `${fontSize}px`,
          fontStyle: "bold",
          color: "#7D95C4"
        }).setOrigin(0.5).setResolution(TEXT_RES);
        items.push({ obj: arr, w: arr.width });
      }
      const si = createUiIconImage(this, def.effectBadge.statIcon, 0, 0, iconSz);
      items.push({ obj: si, w: iconSz });
      const statColor = def.effectBadge.statIcon === "chip" ? "#4CF6FF" : def.effectBadge.statIcon === "coin" ? "#FFD875" : "#FF66A8";
      const sv = this.add.text(0, 0, def.effectBadge.statValue, {
        fontFamily: FONT_FAMILY,
        fontSize: `${fontSize + 1}px`,
        fontStyle: "bold",
        color: statColor
      }).setOrigin(0.5).setResolution(TEXT_RES);
      items.push({ obj: sv, w: sv.width });
      const gap = 5;
      const totalW = items.reduce((sum, it) => sum + it.w, 0) + gap * Math.max(0, items.length - 1);
      let curX = -totalW / 2;
      for (const it of items) {
        it.obj.setX(Math.round(curX + it.w / 2));
        strip.add(it.obj);
        curX += it.w + gap;
      }
      return strip;
    }
    showJokerTooltip(oj) {
      this.tooltipLayer.removeAll(true);
      const idx = this.ownedJokers.findIndex((j) => j.uid === oj.uid);
      if (idx < 0 || !this.jokerSlotPositions[idx]) return;
      const pos = this.jokerSlotPositions[idx];
      const tipW = Math.min(220, this.viewW - 24);
      const tipH = 114;
      const tx = import_phaser3.default.Math.Clamp(pos.x, tipW / 2 + 12, this.viewW - tipW / 2 - 12);
      const ty = pos.y + pos.h / 2 + tipH / 2 + 12;
      const card = this.add.container(tx, ty);
      const bg = this.add.graphics();
      this.drawNeonPanel(bg, -tipW / 2, -tipH / 2, tipW, tipH, 11, NEON_GOLD, NEON_CYAN);
      card.add(bg);
      const title = this.add.text(0, -tipH / 2 + 18, oj.def.shortName, {
        fontFamily: FONT_FAMILY,
        fontSize: "18px",
        fontStyle: "bold",
        color: "#FFD166",
        shadow: { offsetX: 0, offsetY: 1, color: "#000000", blur: 3, fill: true }
      }).setOrigin(0.5).setResolution(TEXT_RES);
      const effectStrip = this.buildJokerEffectStrip(oj.def, 0, -4, 20, 15);
      const sellPrice = getJokerSellPrice(oj.def);
      const sellBtn = this.createButton(
        0,
        tipH / 2 - 23,
        116,
        30,
        `+${sellPrice}`,
        9377864,
        NEON_GOLD,
        15,
        () => {
          if (this.isAnimating) return;
          this.coins += sellPrice;
          this.ownedJokers = this.ownedJokers.filter((j) => j.uid !== oj.uid);
          this.inspectedJokerUid = null;
          this.tooltipLayer.removeAll(true);
          this.audio.playCoin();
          this.refreshHudTexts();
          this.layoutAll(this.viewW, this.viewH);
          if (this.screenState === "shop") this.renderShopOverlay();
        },
        "sell"
      );
      card.add([title, effectStrip, sellBtn.container]);
      this.tooltipLayer.add(card);
    }
    buildTableStage(safeX, consoleY, boxH, isCompact) {
      this.tableLayer.removeAll(true);
      const consoleW = Math.min(368, this.viewW - safeX * 2);
      this.consoleBounds = { x: this.viewW / 2, y: consoleY, w: consoleW, h: boxH };
      const consoleBg = this.add.graphics();
      this.drawNeonPanel(
        consoleBg,
        this.viewW / 2 - consoleW / 2,
        consoleY - boxH / 2,
        consoleW,
        boxH,
        13,
        NEON_GOLD,
        NEON_CYAN
      );
      this.tableLayer.add(consoleBg);
      const crispShadow = { offsetX: 0, offsetY: 2, color: "#000000", blur: 4, fill: true };
      const topRowY = consoleY - boxH * 0.25;
      this.previewHandIconSize = boxH < 58 ? 20 : isCompact ? 22 : 26;
      this.previewHandIcon = createHandIconImage(
        this,
        "high_card",
        this.viewW / 2 - 44,
        topRowY,
        this.previewHandIconSize
      ).setVisible(false);
      this.previewStatusIcon = createUiIconImage(
        this,
        "select_cards",
        this.viewW / 2 - 30,
        topRowY,
        this.previewHandIconSize - 2
      ).setVisible(true);
      this.previewHandText = this.add.text(this.viewW / 2, topRowY, "1-5", {
        fontFamily: FONT_FAMILY,
        fontSize: isCompact ? "15px" : "17px",
        fontStyle: "bold",
        color: "#FFF8E7",
        shadow: crispShadow
      }).setOrigin(0.5).setResolution(TEXT_RES);
      const pillW = Math.round(consoleW * 0.34);
      const pillH = boxH < 58 ? 25 : isCompact ? 30 : 34;
      const pillY = consoleY + boxH * 0.21;
      const chipsCenterX = this.viewW / 2 - pillW / 2 - 18;
      const multCenterX = this.viewW / 2 + pillW / 2 + 18;
      const pillIconSz = Math.max(16, Math.min(22, pillH - 8));
      this.chipsBadgeContainer = this.add.container(chipsCenterX, pillY);
      const chipsBox = this.add.graphics();
      this.drawTactileBadge(chipsBox, -pillW / 2, -pillH / 2, pillW, pillH, 8, 874606, 469818, 268322, NEON_CYAN);
      const chipPillIcon = createUiIconImage(this, "chip", -pillW * 0.28, -1, pillIconSz);
      this.previewChipsText = this.add.text(pillW * 0.12, -1, "0", {
        fontFamily: FONT_FAMILY,
        fontSize: isCompact ? "16px" : "19px",
        fontStyle: "bold",
        color: "#C2FCFF",
        shadow: crispShadow
      }).setOrigin(0.5).setResolution(TEXT_RES);
      this.chipsBadgeContainer.add([chipsBox, chipPillIcon, this.previewChipsText]);
      this.chipsBadgeContainer.setSize(pillW, pillH);
      this.multBadgeContainer = this.add.container(multCenterX, pillY);
      const multBox = this.add.graphics();
      this.drawTactileBadge(multBox, -pillW / 2, -pillH / 2, pillW, pillH, 8, 8197188, 4000034, 2360339, NEON_PINK);
      const multPillIcon = createUiIconImage(this, "mult", -pillW * 0.28, -1, pillIconSz);
      this.previewMultText = this.add.text(pillW * 0.12, -1, "0", {
        fontFamily: FONT_FAMILY,
        fontSize: isCompact ? "16px" : "19px",
        fontStyle: "bold",
        color: "#FFD1E6",
        shadow: crispShadow
      }).setOrigin(0.5).setResolution(TEXT_RES);
      this.multBadgeContainer.add([multBox, multPillIcon, this.previewMultText]);
      this.multBadgeContainer.setSize(pillW, pillH);
      const xSign = this.add.text(this.viewW / 2, pillY - 1, "\xD7", {
        fontFamily: FONT_FAMILY,
        fontSize: isCompact ? "20px" : "24px",
        fontStyle: "bold",
        color: "#FFD166",
        shadow: crispShadow
      }).setOrigin(0.5).setResolution(TEXT_RES);
      this.previewTotalText = this.add.text(this.viewW / 2 + consoleW / 2 - 12, topRowY, "", {
        fontFamily: FONT_FAMILY,
        fontSize: "15px",
        fontStyle: "bold",
        color: "#FFD166",
        shadow: crispShadow
      }).setOrigin(1, 0.5).setResolution(TEXT_RES);
      this.tableLayer.add([
        this.chipsBadgeContainer,
        this.multBadgeContainer,
        xSign,
        this.previewHandIcon,
        this.previewStatusIcon,
        this.previewHandText,
        this.previewTotalText
      ]);
      const wideSides = this.viewW >= 720;
      const badgeW = isCompact ? 76 : 92;
      const badgeH = isCompact ? 42 : 52;
      const counterIconSz = isCompact ? 22 : 26;
      const playsX = wideSides ? Math.max(safeX + badgeW / 2, this.viewW / 2 - consoleW / 2 - badgeW * 0.72) : safeX + badgeW / 2;
      const playsY = wideSides ? consoleY : consoleY + boxH / 2 + 28;
      const discX = wideSides ? playsX - badgeW - 10 : safeX + badgeW * 1.62;
      const discY = playsY;
      const stackLeft = wideSides && discX - badgeW / 2 < safeX;
      const finalPlaysX = stackLeft ? safeX + badgeW / 2 : playsX;
      const finalPlaysY = stackLeft ? consoleY - 28 : playsY;
      const finalDiscX = stackLeft ? safeX + badgeW / 2 : discX;
      const finalDiscY = stackLeft ? consoleY + 30 : discY;
      const pBox = this.add.graphics();
      this.drawTactileBadge(
        pBox,
        finalPlaysX - badgeW / 2,
        finalPlaysY - badgeH / 2,
        badgeW,
        badgeH,
        10,
        1128007,
        531238,
        265750,
        NEON_CYAN
      );
      const pIcon = createUiIconImage(this, "play_hand", finalPlaysX - badgeW * 0.2, finalPlaysY, counterIconSz);
      this.playsCountText = this.add.text(finalPlaysX + badgeW * 0.2, finalPlaysY, `${this.playsLeft}`, {
        fontFamily: FONT_FAMILY,
        fontSize: isCompact ? "21px" : "25px",
        fontStyle: "bold",
        color: "#00F0FF",
        shadow: crispShadow
      }).setOrigin(0.5).setResolution(TEXT_RES);
      const dBox = this.add.graphics();
      this.drawTactileBadge(
        dBox,
        finalDiscX - badgeW / 2,
        finalDiscY - badgeH / 2,
        badgeW,
        badgeH,
        10,
        5050925,
        2492438,
        1311499,
        NEON_PINK
      );
      const dIcon = createUiIconImage(this, "discard", finalDiscX - badgeW * 0.2, finalDiscY, counterIconSz);
      this.discardsCountText = this.add.text(finalDiscX + badgeW * 0.2, finalDiscY, `${this.discardsLeft}`, {
        fontFamily: FONT_FAMILY,
        fontSize: isCompact ? "21px" : "25px",
        fontStyle: "bold",
        color: "#FF5EA3",
        shadow: crispShadow
      }).setOrigin(0.5).setResolution(TEXT_RES);
      this.tableLayer.add([pBox, pIcon, this.playsCountText, dBox, dIcon, this.discardsCountText]);
      const deckX = this.viewW - safeX - (wideSides ? 54 : 44);
      const deckY = wideSides ? consoleY : playsY;
      if (this.textures.exists("card_back")) {
        const deckH = wideSides ? 76 : 44;
        const deckW = Math.round(deckH * (248 / 354));
        const deckScale = deckH / 354;
        const deckGlow = this.add.graphics();
        deckGlow.lineStyle(6, NEON_GOLD, 0.14);
        deckGlow.strokeRoundedRect(deckX - deckW / 2 - 2, deckY - deckH / 2 - 2, deckW + 4, deckH + 4, 8);
        deckGlow.lineStyle(2, NEON_GOLD, 0.45);
        deckGlow.strokeRoundedRect(deckX - deckW / 2, deckY - deckH / 2, deckW, deckH, 6);
        const back2 = this.add.image(deckX + 3, deckY - 3, "card_back", "trimmed").setScale(deckScale).setAlpha(0.75);
        const back1 = this.add.image(deckX, deckY, "card_back", "trimmed").setScale(deckScale);
        this.tableLayer.add([deckGlow, back2, back1]);
      }
      const deckPillW = 72;
      const deckPillY = deckY + (wideSides ? 37 : 19);
      const deckPill = this.add.graphics();
      this.drawTactileBadge(
        deckPill,
        deckX - deckPillW / 2,
        deckPillY - 12,
        deckPillW,
        24,
        7,
        1580856,
        724766,
        329487,
        NEON_GOLD
      );
      const deckIcon = createUiIconImage(this, "deck", deckX - 15, deckPillY, 16);
      this.deckCountText = this.add.text(deckX + 12, deckPillY, `${this.deck.length}`, {
        fontFamily: FONT_FAMILY,
        fontSize: "14px",
        fontStyle: "bold",
        color: "#FFD166"
      }).setOrigin(0.5).setResolution(TEXT_RES);
      this.tableLayer.add([deckPill, deckIcon, this.deckCountText]);
    }
    buildActionBar(y, h, isCompact) {
      const gap = isCompact ? 8 : 14;
      const playW = isCompact ? 98 : 128;
      const discW = isCompact ? 88 : 114;
      const sortW = isCompact ? 76 : 94;
      const totalW = sortW * 2 + playW + discW + gap * 3;
      const startX = this.viewW / 2 - totalW / 2;
      const fs = isCompact ? 13 : 15;
      this.sortRankBtn = this.createButton(
        startX + sortW / 2,
        y,
        sortW,
        h,
        "\u70B9\u6570",
        1779014,
        NEON_GOLD,
        fs,
        () => this.handleSort("rank"),
        "sort_rank"
      );
      this.sortSuitBtn = this.createButton(
        startX + sortW + gap + sortW / 2,
        y,
        sortW,
        h,
        "\u82B1\u8272",
        1779014,
        NEON_GOLD,
        fs,
        () => this.handleSort("suit"),
        "sort_suit"
      );
      this.playBtn = this.createButton(
        startX + (sortW + gap) * 2 + playW / 2,
        y,
        playW,
        h,
        "\u51FA\u724C",
        31375,
        NEON_GOLD,
        fs + 2,
        () => this.handlePlayHand(),
        "play_hand"
      );
      this.discardBtn = this.createButton(
        startX + (sortW + gap) * 2 + playW + gap + discW / 2,
        y,
        discW,
        h,
        "\u5F03\u724C",
        10033486,
        NEON_PINK,
        fs + 1,
        () => this.handleDiscard(),
        "discard"
      );
      this.tableLayer.add([
        this.sortRankBtn.container,
        this.sortSuitBtn.container,
        this.playBtn.container,
        this.discardBtn.container
      ]);
    }
    clearCardViews() {
      for (const cv of this.cardViews) cv.destroy();
      this.cardViews = [];
      this.handLayer.removeAll(true);
    }
    restoreHandZOrder() {
      for (const cv of this.cardViews) {
        if (cv.container.active) {
          this.handLayer.bringToTop(cv.container);
        }
      }
    }
    rebuildHandViews() {
      this.clearCardViews();
      if (this.screenState !== "playing") return;
      for (const card of this.hand) {
        const cv = createPlayingCardView(this, card, this.handCardW, this.handCardH, {
          debuffed: this.isCardDebuffed(card)
        });
        cv.container.setInteractive({ useHandCursor: true });
        cv.container.on("pointerdown", () => this.toggleCardSelection(card.id));
        cv.container.on("pointerover", () => {
          if (!this.isAnimating) {
            this.handLayer.bringToTop(cv.container);
            cv.setHovered(true);
          }
        });
        cv.container.on("pointerout", () => {
          cv.setHovered(false);
          this.restoreHandZOrder();
        });
        this.handLayer.add(cv.container);
        this.cardViews.push(cv);
      }
      this.repositionHandViews(false);
      for (const cv of this.cardViews) {
        cv.setSelected(this.selectedIds.has(cv.card.id), true);
      }
    }
    repositionHandViews(animate) {
      const count = this.cardViews.length;
      if (count === 0) return;
      const maxSpread = Math.min(this.viewW - 32, (this.handCardW + 12) * Math.max(1, count - 1) + this.handCardW);
      const stepX = count > 1 ? Math.min(this.handCardW + 12, (maxSpread - this.handCardW) / (count - 1)) : 0;
      const startX = this.viewW / 2 - (count - 1) * stepX / 2;
      this.cardViews.forEach((cv, i) => {
        const norm = count > 1 ? i / (count - 1) * 2 - 1 : 0;
        const x = Math.round(startX + i * stepX);
        const y = Math.round(this.handCenterY + norm * norm * 6);
        cv.baseX = x;
        cv.baseY = y;
        cv.baseAngle = 0;
        const targetY = y - (cv.selected ? Math.round(this.handCardH * 0.19) : 0);
        if (animate) {
          this.tweens.add({
            targets: cv.container,
            x,
            y: targetY,
            angle: 0,
            duration: 180,
            ease: "Sine.easeOut"
          });
        } else {
          cv.container.setPosition(x, targetY);
          cv.container.setAngle(0);
        }
      });
    }
    animateHandDeal() {
      this.cardViews.forEach((cv, idx) => {
        const destY = cv.container.y;
        cv.container.y = destY + 46;
        cv.container.alpha = 0;
        this.tweens.add({
          targets: cv.container,
          y: destY,
          alpha: 1,
          duration: 210,
          delay: idx * 28,
          ease: "Back.easeOut"
        });
      });
    }
    updateHandPreviewAndButtons() {
      const selectedCards = this.hand.filter((c) => this.selectedIds.has(c.id));
      const evalRes = evaluatePokerHand(selectedCards);
      const blockedReason = this.getPlayBlockedReason(selectedCards, evalRes);
      if (blockedReason) {
        this.setPreviewCounters(blockedReason, evalRes?.baseChips ?? 0, evalRes?.baseMult ?? 0, 0, "#FF66A8", void 0, "ban");
      } else if (evalRes) {
        const shortHandName = evalRes.iconId === "royal_flush" ? "\u7687\u5BB6" : evalRes.handName;
        this.setPreviewCounters(
          shortHandName,
          evalRes.baseChips,
          evalRes.baseMult,
          evalRes.baseChips * evalRes.baseMult,
          "#FFF8E7",
          evalRes.iconId
        );
      } else {
        const mustFive = this.currentBlind.bossRule?.id === "must_play_five";
        this.setPreviewCounters(
          mustFive ? "5" : "1-5",
          0,
          0,
          0,
          mustFive ? "#FF66A8" : "#B8D4F5",
          void 0,
          mustFive ? "cards_5" : "select_cards"
        );
      }
      const canAct = this.screenState === "playing" && !this.isAnimating;
      const hasSel = selectedCards.length > 0;
      this.playBtn?.setEnabled(canAct && hasSel && this.playsLeft > 0 && !blockedReason);
      this.discardBtn?.setEnabled(canAct && hasSel && this.discardsLeft > 0);
      this.sortRankBtn?.setEnabled(canAct);
      this.sortSuitBtn?.setEnabled(canAct);
    }
    setPreviewCounters(handName, chips, mult, previewTotal, titleColor = "#FFF8E7", iconId, statusIconId) {
      if (!this.sceneActive || !this.previewHandText?.scene) return;
      const displayName = iconId === "royal_flush" ? "\u7687\u5BB6" : handName;
      this.previewHandText.setText(displayName);
      this.previewHandText.setColor(titleColor);
      if (this.previewChipsText?.scene) this.previewChipsText.setText(`${chips}`);
      if (this.previewMultText?.scene) this.previewMultText.setText(`${mult}`);
      if (this.previewTotalText?.scene) this.previewTotalText.setText(previewTotal > 0 ? `\u2248 ${previewTotal}` : "");
      const activeIcon = iconId ? this.previewHandIcon : statusIconId ? this.previewStatusIcon : void 0;
      const inactiveIcon = iconId ? this.previewStatusIcon : this.previewHandIcon;
      if (inactiveIcon?.scene) inactiveIcon.setVisible(false);
      if (activeIcon?.scene) {
        const key = iconId ? handIconTextureKey(iconId) : uiIconTextureKey(statusIconId);
        if (this.textures.exists(key)) activeIcon.setTexture(key);
        const sz = iconId ? this.previewHandIconSize : this.previewHandIconSize - 2;
        activeIcon.setDisplaySize(sz, sz);
        activeIcon.setVisible(true);
        const gap = 7;
        const textW = this.previewHandText.width;
        const totalW = sz + gap + textW;
        const centerX = this.consoleBounds.x - (previewTotal > 0 ? 28 : 0);
        const minLeft = this.consoleBounds.x - this.consoleBounds.w / 2 + 12;
        const leftX = Math.max(minLeft, centerX - totalW / 2);
        activeIcon.setPosition(Math.round(leftX + sz / 2), Math.round(this.previewHandText.y));
        this.previewHandText.setOrigin(0, 0.5);
        this.previewHandText.setX(Math.round(leftX + sz + gap));
      } else {
        this.previewHandText.setOrigin(0.5, 0.5);
        this.previewHandText.setX(this.consoleBounds.x);
      }
    }
    // ==================== OVERLAYS: TITLE, SHOP, VICTORY, GAME OVER, PAYTABLE ====================
    renderTitleOverlay() {
      this.overlayLayer.removeAll(true);
      if (this.screenState !== "title") return;
      const backdrop = this.add.rectangle(this.viewW / 2, this.viewH / 2, this.viewW, this.viewH, 263695, 0.72);
      backdrop.setInteractive();
      this.overlayLayer.add(backdrop);
      if (this.textures.exists("card_back")) {
        const decLeft = this.add.image(this.viewW / 2 - 148, this.viewH * 0.44, "card_back", "trimmed").setScale(0.34).setAngle(-16).setAlpha(0.75);
        const decRight = this.add.image(this.viewW / 2 + 148, this.viewH * 0.44, "card_back", "trimmed").setScale(0.34).setAngle(16).setAlpha(0.75);
        this.overlayLayer.add([decLeft, decRight]);
      }
      const isCompact = this.viewW < 520;
      const cardW = Math.min(464, this.viewW - 32);
      const cardH = Math.min(312, this.viewH - 40);
      const panel = this.add.container(this.viewW / 2, this.viewH / 2);
      const g = this.add.graphics();
      this.drawNeonPanel(g, -cardW / 2, -cardH / 2, cardW, cardH, 18, NEON_GOLD, NEON_CYAN);
      g.lineStyle(2.5, NEON_CYAN, 0.85);
      g.lineBetween(-cardW * 0.34, -cardH / 2 + 1, -cardW * 0.06, -cardH / 2 + 1);
      g.lineStyle(2.5, NEON_PINK, 0.85);
      g.lineBetween(cardW * 0.06, -cardH / 2 + 1, cardW * 0.34, -cardH / 2 + 1);
      panel.add(g);
      const title = this.add.text(0, -cardH * 0.28, "\u9713 \u8679 \u724C \u684C", {
        fontFamily: FONT_FAMILY,
        fontSize: `${isCompact ? 36 : 46}px`,
        fontStyle: "bold",
        color: "#FFD166",
        stroke: "#160B18",
        strokeThickness: 6,
        shadow: { offsetX: 0, offsetY: 3, color: "#FF2A85", blur: 10, fill: true }
      }).setOrigin(0.5).setResolution(TEXT_RES);
      panel.add(title);
      const badges = [
        { icon: "blind_small", val: `\xD7${MAX_ANTES}`, border: NEON_CYAN, color: "#4CF6FF" },
        { icon: "blind_boss", val: "BOSS", border: NEON_PINK, color: "#FF66A8" },
        { icon: "joker_slot", val: `\xD7${MAX_JOKERS}`, border: NEON_GOLD, color: "#FFD166" },
        this.highScore > 0 ? { icon: "crown", val: `${this.highScore}`, border: NEON_GOLD, color: "#FFE484" } : { icon: "target", val: "300", border: NEON_CYAN, color: "#A8FBFF" }
      ];
      const bGap = isCompact ? 6 : 10;
      const bW = Math.floor((cardW - 36 - bGap * (badges.length - 1)) / badges.length);
      const bH = 54;
      const bY = 4;
      const totalBW = badges.length * bW + (badges.length - 1) * bGap;
      const startBX = -totalBW / 2 + bW / 2;
      badges.forEach((b, idx) => {
        const bx = startBX + idx * (bW + bGap);
        const bg = this.add.graphics();
        bg.fillStyle(790820, 0.94);
        bg.fillRoundedRect(bx - bW / 2, bY - bH / 2, bW, bH, 9);
        bg.lineStyle(1.4, b.border, 0.78);
        bg.strokeRoundedRect(bx - bW / 2, bY - bH / 2, bW, bH, 9);
        const ic = createUiIconImage(this, b.icon, bx, bY - 10, 22);
        const tx = this.add.text(bx, bY + 14, b.val, {
          fontFamily: FONT_FAMILY,
          fontSize: isCompact ? "12px" : "14px",
          fontStyle: "bold",
          color: b.color
        }).setOrigin(0.5).setResolution(TEXT_RES);
        panel.add([bg, ic, tx]);
      });
      const startBtn = this.createButton(
        0,
        cardH * 0.31,
        Math.min(200, cardW - 64),
        50,
        "\u5F00\u59CB",
        31375,
        NEON_GOLD,
        22,
        () => {
          this.startNewRun();
        },
        "start"
      );
      panel.add(startBtn.container);
      this.overlayLayer.add(panel);
    }
    renderShopOverlay() {
      this.overlayLayer.removeAll(true);
      if (this.screenState !== "shop") return;
      const nextBlind = getBlindConfig(this.round + 1, this.bossSchedule);
      const isCompact = this.viewW < 720 || this.viewH < 560;
      const panelW = Math.min(720, this.viewW - 24);
      const rackBottom = (this.jokerSlotPositions[0]?.y ?? 120) + (this.jokerSlotPositions[0]?.h ?? 90) / 2;
      const availH = Math.max(245, this.viewH - rackBottom - 16);
      const panelH = Math.min(availH, isCompact ? 336 : 368);
      const panelY = rackBottom + panelH / 2 + 12;
      const blocker = this.add.rectangle(this.viewW / 2, panelY, this.viewW, panelH + 40, 197901, 0.72);
      blocker.setInteractive();
      this.overlayLayer.add(blocker);
      const shop = this.add.container(this.viewW / 2, panelY);
      const bg = this.add.graphics();
      this.drawNeonPanel(bg, -panelW / 2, -panelH / 2, panelW, panelH, 16, NEON_GOLD, NEON_PINK);
      shop.add(bg);
      const headerY = -panelH / 2 + 25;
      const shopIcon = createUiIconImage(this, "shop", -panelW / 2 + 30, headerY, 24);
      const title = this.add.text(-panelW / 2 + 48, headerY, "\u5546\u5E97", {
        fontFamily: FONT_FAMILY,
        fontSize: isCompact ? "18px" : "22px",
        fontStyle: "bold",
        color: "#FFD166",
        shadow: { offsetX: 0, offsetY: 2, color: "#000000", blur: 5, fill: true }
      }).setOrigin(0, 0.5).setResolution(TEXT_RES);
      shop.add([shopIcon, title]);
      const rightPills = [
        {
          icon: this.getBlindIconId(nextBlind.blindType),
          val: `${nextBlind.targetScore}`,
          border: nextBlind.bossRule ? NEON_PINK : NEON_CYAN,
          color: nextBlind.bossRule ? "#FF66A8" : "#4CF6FF"
        }
      ];
      if (nextBlind.bossRule) {
        rightPills.push({
          icon: this.getBossRuleIconId(nextBlind.bossRule),
          val: nextBlind.bossRule.shortDesc,
          border: NEON_PINK,
          color: "#FFD6E8"
        });
      }
      rightPills.push({
        icon: "joker_slot",
        val: `${this.ownedJokers.length}/${MAX_JOKERS}`,
        border: NEON_GOLD,
        color: "#FFD166"
      });
      let pillRight = panelW / 2 - 14;
      for (let i = rightPills.length - 1; i >= 0; i--) {
        const rp = rightPills[i];
        const txt = this.add.text(0, headerY, rp.val, {
          fontFamily: FONT_FAMILY,
          fontSize: isCompact ? "12px" : "14px",
          fontStyle: "bold",
          color: rp.color
        }).setOrigin(0.5).setResolution(TEXT_RES);
        const pw = Math.max(58, Math.round(txt.width + 32));
        const ph = 26;
        const px = pillRight - pw / 2;
        const pg = this.add.graphics();
        pg.fillStyle(790820, 0.94);
        pg.fillRoundedRect(px - pw / 2, headerY - ph / 2, pw, ph, 7);
        pg.lineStyle(1.3, rp.border, 0.78);
        pg.strokeRoundedRect(px - pw / 2, headerY - ph / 2, pw, ph, 7);
        const ic = createUiIconImage(this, rp.icon, px - pw / 2 + 14, headerY, 16);
        txt.setX(Math.round(px - pw / 2 + 26 + txt.width / 2));
        shop.add([pg, ic, txt]);
        pillRight -= pw + 8;
      }
      const colGap = isCompact ? 8 : 16;
      const colW = Math.floor((panelW - 36 - colGap * 2) / 3);
      const jW = Math.min(colW - 14, panelH < 290 ? 58 : isCompact ? 82 : 102);
      const jH = Math.round(jW * 1.32);
      const boxTop = -panelH / 2 + 52;
      const boxH = panelH - 120;
      const cardRowY = boxTop + 18 + jH / 2;
      this.shopOffers.forEach((offer, idx) => {
        const cx = (idx - 1) * (colW + colGap);
        const box = this.add.graphics();
        box.fillGradientStyle(1251376, 1251376, 592922, 592922, 0.92);
        box.fillRoundedRect(cx - colW / 2, boxTop, colW, boxH, 11);
        box.lineStyle(1.5, offer.sold ? 3357785 : NEON_CYAN, offer.sold ? 0.45 : 0.65);
        box.strokeRoundedRect(cx - colW / 2, boxTop, colW, boxH, 11);
        shop.add(box);
        if (offer.sold) {
          const soldIc = createUiIconImage(this, "joker_slot", cx, boxTop + boxH * 0.42, 28).setAlpha(0.35);
          const soldTxt = this.add.text(cx, boxTop + boxH * 0.58, "\u5DF2\u8D2D", {
            fontFamily: FONT_FAMILY,
            fontSize: "15px",
            fontStyle: "bold",
            color: "#6C7AA0"
          }).setOrigin(0.5).setResolution(TEXT_RES);
          shop.add([soldIc, soldTxt]);
          return;
        }
        const affordable = this.coins >= offer.def.cost;
        const jView = createJokerCardView(this, offer.def, jW, jH, { showCost: true, affordable });
        jView.setPosition(cx, cardRowY);
        jView.setInteractive({ useHandCursor: true });
        jView.on("pointerover", () => {
          shop.bringToTop(jView);
          this.tweens.killTweensOf(jView);
          this.tweens.add({ targets: jView, scaleX: 1.12, scaleY: 1.12, duration: 110, ease: "Back.easeOut" });
        });
        jView.on("pointerout", () => {
          this.tweens.killTweensOf(jView);
          this.tweens.add({ targets: jView, scaleX: 1, scaleY: 1, duration: 100, ease: "Sine.easeOut" });
        });
        shop.add(jView);
        const stripY = Math.min(cardRowY + jH / 2 + 22, boxTop + boxH - 64);
        const stripBg = this.add.graphics();
        const stripW = Math.min(colW - 14, 152);
        const stripH = 28;
        stripBg.fillStyle(593183, 0.94);
        stripBg.fillRoundedRect(cx - stripW / 2, stripY - stripH / 2, stripW, stripH, 7);
        stripBg.lineStyle(1.1, NEON_CYAN, 0.55);
        stripBg.strokeRoundedRect(cx - stripW / 2, stripY - stripH / 2, stripW, stripH, 7);
        const effStrip = this.buildJokerEffectStrip(offer.def, cx, stripY, isCompact ? 16 : 19, isCompact ? 13 : 15);
        shop.add([stripBg, effStrip]);
        const buyBtn = this.createButton(
          cx,
          boxTop + boxH - 25,
          Math.min(colW - 18, 120),
          34,
          `${offer.def.cost}`,
          affordable ? 31375 : 2370368,
          affordable ? NEON_GOLD : 6056069,
          isCompact ? 14 : 16,
          () => {
            if (this.coins < offer.def.cost) {
              this.spawnFloatingBanner(this.viewW / 2, panelY - panelH / 2 + 20, "\u7F3A\u91D1", "#FF4D94");
              return;
            }
            if (this.ownedJokers.length >= MAX_JOKERS) {
              this.spawnFloatingBanner(this.viewW / 2, panelY - panelH / 2 + 20, "\u5DF2\u6EE1", "#FFD166");
              return;
            }
            this.coins -= offer.def.cost;
            this.ownedJokers.push({
              uid: `${offer.def.id}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
              def: offer.def
            });
            offer.sold = true;
            this.audio.playBuy();
            this.refreshHudTexts();
            this.layoutAll(this.viewW, this.viewH);
            this.renderShopOverlay();
          },
          "coin"
        );
        buyBtn.setEnabled(affordable);
        shop.add(buyBtn.container);
      });
      const rerollBtn = this.createButton(
        -Math.min(126, panelW * 0.24),
        panelH / 2 - 32,
        isCompact ? 124 : 148,
        40,
        `\u5237\u65B0 ${REROLL_COST}`,
        this.coins >= REROLL_COST ? 2108242 : 2238524,
        NEON_CYAN,
        isCompact ? 13 : 15,
        () => {
          if (this.coins < REROLL_COST) {
            this.spawnFloatingBanner(this.viewW / 2, panelY - panelH / 2 + 20, "\u7F3A\u91D1", "#FF4D94");
            return;
          }
          this.coins -= REROLL_COST;
          this.audio.playCoin();
          const ownedIds = new Set(this.ownedJokers.map((j) => j.def.id));
          this.shopOffers = pickShopJokers(ownedIds, 3).map((def) => ({ def, sold: false }));
          this.refreshHudTexts();
          this.renderShopOverlay();
        },
        "reroll"
      );
      rerollBtn.setEnabled(this.coins >= REROLL_COST);
      const nextBtn = this.createButton(
        Math.min(126, panelW * 0.24),
        panelH / 2 - 32,
        isCompact ? 132 : 160,
        40,
        nextBlind.bossRule ? "BOSS" : "\u7EE7\u7EED",
        nextBlind.bossRule ? 10033486 : 31375,
        NEON_GOLD,
        isCompact ? 14 : 16,
        () => {
          this.audio.playSelect(true);
          this.beginRound(this.round + 1);
        },
        nextBlind.bossRule ? "blind_boss" : "next"
      );
      shop.add([rerollBtn.container, nextBtn.container]);
      this.overlayLayer.add(shop);
    }
    buildSettlementStatCards(modal, modalW, y) {
      const stats = [
        { icon: "score", label: "\u5355\u624B", value: `${this.bestHandScore}`, border: NEON_CYAN, color: "#4CF6FF" },
        { icon: "target", label: "\u603B\u5206", value: `${this.totalRunScore}`, border: NEON_PINK, color: "#FF94C8" },
        {
          icon: "crown",
          label: this.isNewHighScore ? "\u65B0\u9AD8" : "\u6700\u9AD8",
          value: `${this.highScore}`,
          border: NEON_GOLD,
          color: "#FFD166"
        }
      ];
      const gap = 10;
      const tileW = Math.floor((modalW - 44 - gap * 2) / 3);
      const tileH = 82;
      const startX = -(tileW + gap);
      stats.forEach((st, idx) => {
        const tx = startX + idx * (tileW + gap);
        const tg = this.add.graphics();
        tg.fillStyle(790820, 0.94);
        tg.fillRoundedRect(tx - tileW / 2, y - tileH / 2, tileW, tileH, 10);
        tg.lineStyle(1.5, st.border, 0.8);
        tg.strokeRoundedRect(tx - tileW / 2, y - tileH / 2, tileW, tileH, 10);
        const ic = createUiIconImage(this, st.icon, tx, y - 20, 24);
        const lbl = this.add.text(tx, y + 4, st.label, {
          fontFamily: FONT_FAMILY,
          fontSize: "12px",
          fontStyle: "bold",
          color: "#9FB3D8"
        }).setOrigin(0.5).setResolution(TEXT_RES);
        const val = this.add.text(tx, y + 25, st.value, {
          fontFamily: FONT_FAMILY,
          fontSize: "17px",
          fontStyle: "bold",
          color: st.color,
          shadow: { offsetX: 0, offsetY: 1, color: "#000000", blur: 3, fill: true }
        }).setOrigin(0.5).setResolution(TEXT_RES);
        modal.add([tg, ic, lbl, val]);
      });
    }
    renderVictoryOverlay() {
      this.overlayLayer.removeAll(true);
      if (this.screenState !== "victory") return;
      const backdrop = this.add.rectangle(this.viewW / 2, this.viewH / 2, this.viewW, this.viewH, 263437, 0.82);
      backdrop.setInteractive();
      this.overlayLayer.add(backdrop);
      const w = Math.min(440, this.viewW - 32);
      const h = 300;
      const modal = this.add.container(this.viewW / 2, this.viewH / 2);
      const bg = this.add.graphics();
      this.drawNeonPanel(bg, -w / 2, -h / 2, w, h, 18, NEON_GOLD, NEON_CYAN);
      modal.add(bg);
      const headerY = -h / 2 + 44;
      const tL = createUiIconImage(this, "trophy", -74, headerY, 32);
      const tR = createUiIconImage(this, "trophy", 74, headerY, 32);
      const title = this.add.text(0, headerY, "\u901A \u5173", {
        fontFamily: FONT_FAMILY,
        fontSize: "34px",
        fontStyle: "bold",
        color: "#FFD166",
        stroke: "#1A0B14",
        strokeThickness: 5,
        shadow: { offsetX: 0, offsetY: 2, color: "#FF2A85", blur: 10, fill: true }
      }).setOrigin(0.5).setResolution(TEXT_RES);
      modal.add([tL, tR, title]);
      this.buildSettlementStatCards(modal, w, 4);
      const endlessBtn = this.createButton(
        -82,
        h / 2 - 44,
        144,
        46,
        "\u65E0\u5C3D",
        31375,
        NEON_CYAN,
        17,
        () => {
          this.endlessMode = true;
          this.audio.playSelect(true);
          this.openShop();
        },
        "endless"
      );
      const restartBtn = this.createButton(
        82,
        h / 2 - 44,
        144,
        46,
        "\u91CD\u5F00",
        10033486,
        NEON_GOLD,
        17,
        () => {
          this.startNewRun();
        },
        "restart"
      );
      modal.add([endlessBtn.container, restartBtn.container]);
      this.overlayLayer.add(modal);
      this.spawnGoldenSparkBurst(this.viewW / 2, this.viewH / 2 - 60, 22);
    }
    renderGameOverOverlay() {
      this.overlayLayer.removeAll(true);
      if (this.screenState !== "gameover") return;
      const backdrop = this.add.rectangle(this.viewW / 2, this.viewH / 2, this.viewW, this.viewH, 263437, 0.8);
      backdrop.setInteractive();
      this.overlayLayer.add(backdrop);
      const w = Math.min(440, this.viewW - 32);
      const h = 320;
      const modal = this.add.container(this.viewW / 2, this.viewH / 2);
      const bg = this.add.graphics();
      this.drawNeonPanel(bg, -w / 2, -h / 2, w, h, 18, NEON_PINK, NEON_GOLD);
      modal.add(bg);
      const headerY = -h / 2 + 40;
      const skullIc = createUiIconImage(this, "skull", -62, headerY, 30);
      const title = this.add.text(10, headerY, "\u7ED3 \u675F", {
        fontFamily: FONT_FAMILY,
        fontSize: "32px",
        fontStyle: "bold",
        color: "#FF5EA3",
        shadow: { offsetX: 0, offsetY: 2, color: "#000000", blur: 6, fill: true }
      }).setOrigin(0.5).setResolution(TEXT_RES);
      const pillY = -h / 2 + 84;
      const pillW = Math.min(264, w - 40);
      const pillH = 30;
      const pillBg = this.add.graphics();
      pillBg.fillStyle(2361625, 0.94);
      pillBg.fillRoundedRect(-pillW / 2, pillY - pillH / 2, pillW, pillH, 8);
      pillBg.lineStyle(1.3, NEON_PINK, 0.78);
      pillBg.strokeRoundedRect(-pillW / 2, pillY - pillH / 2, pillW, pillH, 8);
      const bIc = createUiIconImage(this, this.getBlindIconId(this.currentBlind.blindType), -pillW / 2 + 22, pillY, 18);
      const bTxt = this.add.text(-pillW / 2 + 36, pillY, this.getBlindLabelText(), {
        fontFamily: FONT_FAMILY,
        fontSize: "14px",
        fontStyle: "bold",
        color: this.getBlindLabelColor()
      }).setOrigin(0, 0.5).setResolution(TEXT_RES);
      const sIc = createUiIconImage(this, "target", 4, pillY, 18);
      const sTxt = this.add.text(18, pillY, `${this.score}/${this.targetScore}`, {
        fontFamily: FONT_FAMILY,
        fontSize: "14px",
        fontStyle: "bold",
        color: "#FFD0E4"
      }).setOrigin(0, 0.5).setResolution(TEXT_RES);
      modal.add([skullIc, title, pillBg, bIc, bTxt, sIc, sTxt]);
      this.buildSettlementStatCards(modal, w, 16);
      const restartBtn = this.createButton(
        0,
        h / 2 - 42,
        180,
        46,
        "\u91CD\u5F00",
        31375,
        NEON_GOLD,
        19,
        () => {
          this.startNewRun();
        },
        "restart"
      );
      modal.add(restartBtn.container);
      this.overlayLayer.add(modal);
    }
    togglePaytable() {
      this.paytableOpen = !this.paytableOpen;
      this.audio.playSelect(this.paytableOpen);
      if (this.paytableOpen) this.renderPaytableModal();
      else this.modalLayer.removeAll(true);
    }
    renderPaytableModal() {
      this.modalLayer.removeAll(true);
      if (!this.paytableOpen) return;
      const blocker = this.add.rectangle(this.viewW / 2, this.viewH / 2, this.viewW, this.viewH, 197901, 0.76);
      blocker.setInteractive();
      blocker.on("pointerdown", () => this.togglePaytable());
      this.modalLayer.add(blocker);
      const isCompact = this.viewW < 520 || this.viewH < 560;
      const w = Math.min(460, this.viewW - 22);
      const h = Math.min(548, this.viewH - 22);
      const modal = this.add.container(this.viewW / 2, this.viewH / 2);
      const bg = this.add.graphics();
      this.drawNeonPanel(bg, -w / 2, -h / 2, w, h, 16, NEON_CYAN, NEON_GOLD);
      modal.add(bg);
      const headerY = -h / 2 + (isCompact ? 22 : 26);
      const headerIc = createUiIconImage(this, "paytable", -36, headerY, isCompact ? 20 : 24);
      const header = this.add.text(12, headerY, "\u724C\u578B", {
        fontFamily: FONT_FAMILY,
        fontSize: isCompact ? "18px" : "22px",
        fontStyle: "bold",
        color: "#FFD166",
        shadow: { offsetX: 0, offsetY: 2, color: "#000000", blur: 5, fill: true }
      }).setOrigin(0.5).setResolution(TEXT_RES);
      modal.add([headerIc, header]);
      const rowStart = -h / 2 + (isCompact ? 44 : 52);
      const footerSpace = isCompact ? 50 : 58;
      const rowH = Math.floor((h - (rowStart + h / 2) - footerSpace) / PAYTABLE_ROWS.length);
      const iconBoxSize = Math.max(24, Math.min(36, rowH - 5));
      const iconSize = Math.max(20, iconBoxSize - 4);
      const pillH = Math.max(20, Math.min(26, rowH - 10));
      const chipsPillW = isCompact ? 68 : 80;
      const multPillW = isCompact ? 56 : 64;
      const pillIconSz = Math.max(13, Math.min(17, pillH - 6));
      const rightPad = isCompact ? 16 : 22;
      PAYTABLE_ROWS.forEach((p, idx) => {
        const ry = rowStart + idx * rowH + rowH / 2;
        const isRoyal = p.iconId === "royal_flush";
        const isTopTier = isRoyal || p.iconId === "straight_flush";
        const rowBg = this.add.graphics();
        rowBg.fillStyle(isRoyal ? 2365496 : idx % 2 === 0 ? 1449014 : 988200, isRoyal ? 0.9 : 0.8);
        rowBg.fillRoundedRect(-w / 2 + 12, ry - rowH / 2 + 2, w - 24, rowH - 4, 7);
        if (isTopTier) {
          rowBg.lineStyle(1.1, isRoyal ? NEON_GOLD : NEON_PINK, isRoyal ? 0.65 : 0.4);
          rowBg.strokeRoundedRect(-w / 2 + 12, ry - rowH / 2 + 2, w - 24, rowH - 4, 7);
        }
        modal.add(rowBg);
        const iconCenterX = -w / 2 + 18 + iconBoxSize / 2;
        const iconFrame = this.add.graphics();
        iconFrame.fillStyle(461335, 0.96);
        iconFrame.fillRoundedRect(
          iconCenterX - iconBoxSize / 2,
          ry - iconBoxSize / 2,
          iconBoxSize,
          iconBoxSize,
          6
        );
        iconFrame.lineStyle(1.2, isRoyal ? NEON_GOLD : idx % 2 === 0 ? NEON_CYAN : NEON_PINK, 0.65);
        iconFrame.strokeRoundedRect(
          iconCenterX - iconBoxSize / 2,
          ry - iconBoxSize / 2,
          iconBoxSize,
          iconBoxSize,
          6
        );
        const handIcon = createHandIconImage(this, p.iconId, iconCenterX, ry, iconSize);
        modal.add([iconFrame, handIcon]);
        const nameX = iconCenterX + iconBoxSize / 2 + (isCompact ? 8 : 12);
        const name = this.add.text(nameX, ry, p.name, {
          fontFamily: FONT_FAMILY,
          fontSize: isCompact ? "14px" : "16px",
          fontStyle: "bold",
          color: isRoyal ? "#FFD700" : "#FFF8E7",
          shadow: { offsetX: 0, offsetY: 1, color: "#000000", blur: 3, fill: true }
        }).setOrigin(0, 0.5).setResolution(TEXT_RES);
        const multRightX = w / 2 - rightPad;
        const multCenterX = multRightX - multPillW / 2;
        const xSignX = multRightX - multPillW - (isCompact ? 10 : 12);
        const chipsCenterX = xSignX - (isCompact ? 10 : 12) - chipsPillW / 2;
        const pillsGfx = this.add.graphics();
        pillsGfx.fillStyle(468534, 0.96);
        pillsGfx.fillRoundedRect(chipsCenterX - chipsPillW / 2, ry - pillH / 2, chipsPillW, pillH, 6);
        pillsGfx.lineStyle(1.2, NEON_CYAN, 0.8);
        pillsGfx.strokeRoundedRect(chipsCenterX - chipsPillW / 2, ry - pillH / 2, chipsPillW, pillH, 6);
        pillsGfx.fillStyle(3541024, 0.96);
        pillsGfx.fillRoundedRect(multCenterX - multPillW / 2, ry - pillH / 2, multPillW, pillH, 6);
        pillsGfx.lineStyle(1.2, NEON_PINK, 0.85);
        pillsGfx.strokeRoundedRect(multCenterX - multPillW / 2, ry - pillH / 2, multPillW, pillH, 6);
        const cIc = createUiIconImage(this, "chip", chipsCenterX - chipsPillW * 0.26, ry, pillIconSz);
        const chipsTxt = this.add.text(chipsCenterX + chipsPillW * 0.14, ry, `${p.baseChips}`, {
          fontFamily: FONT_FAMILY,
          fontSize: isCompact ? "13px" : "14px",
          fontStyle: "bold",
          color: "#A8FBFF"
        }).setOrigin(0.5, 0.5).setResolution(TEXT_RES);
        const xTxt = this.add.text(xSignX, ry, "\xD7", {
          fontFamily: FONT_FAMILY,
          fontSize: isCompact ? "14px" : "16px",
          fontStyle: "bold",
          color: "#FFD700"
        }).setOrigin(0.5, 0.5).setResolution(TEXT_RES);
        const mIc = createUiIconImage(this, "mult", multCenterX - multPillW * 0.25, ry, pillIconSz);
        const multTxt = this.add.text(multCenterX + multPillW * 0.16, ry, `${p.baseMult}`, {
          fontFamily: FONT_FAMILY,
          fontSize: isCompact ? "13px" : "14px",
          fontStyle: "bold",
          color: "#FFD1E6"
        }).setOrigin(0.5, 0.5).setResolution(TEXT_RES);
        modal.add([name, pillsGfx, cIc, chipsTxt, xTxt, mIc, multTxt]);
      });
      const closeBtn = this.createButton(
        0,
        h / 2 - (isCompact ? 25 : 29),
        118,
        isCompact ? 32 : 36,
        "\u5173\u95ED",
        1712962,
        NEON_GOLD,
        15,
        () => {
          this.togglePaytable();
        },
        "close"
      );
      modal.add(closeBtn.container);
      this.modalLayer.add(modal);
    }
    // ==================== VISUAL HELPERS & FEEDBACK ====================
    shiftColor(hex, delta) {
      const r = import_phaser3.default.Math.Clamp((hex >> 16 & 255) + delta, 0, 255);
      const g = import_phaser3.default.Math.Clamp((hex >> 8 & 255) + delta, 0, 255);
      const b = import_phaser3.default.Math.Clamp((hex & 255) + delta, 0, 255);
      return r << 16 | g << 8 | b;
    }
    drawNeonPanel(g, x, y, w, h, radius, borderColor, innerAccent) {
      g.lineStyle(8, borderColor, 0.1);
      g.strokeRoundedRect(x - 3, y - 3, w + 6, h + 6, radius + 3);
      g.lineStyle(4, borderColor, 0.2);
      g.strokeRoundedRect(x - 1, y - 1, w + 2, h + 2, radius + 1);
      g.fillStyle(131849, 0.65);
      g.fillRoundedRect(x + 2, y + 5, w, h, radius);
      g.fillStyle(592922, 0.96);
      g.fillRoundedRect(x, y, w, h, radius);
      g.fillStyle(1449014, 0.45);
      g.fillRoundedRect(x + 1, y + 1, w - 2, Math.max(12, h * 0.42), {
        tl: Math.max(4, radius - 1),
        tr: Math.max(4, radius - 1),
        bl: 2,
        br: 2
      });
      g.lineStyle(1.4, 16777215, 0.2);
      g.lineBetween(x + radius, y + 2, x + w - radius, y + 2);
      g.lineStyle(2.2, borderColor, 0.94);
      g.strokeRoundedRect(x, y, w, h, radius);
      if (innerAccent !== void 0 && w > 80 && h > 40) {
        g.lineStyle(1, innerAccent, 0.28);
        g.strokeRoundedRect(x + 5, y + 5, w - 10, h - 10, Math.max(4, radius - 4));
      }
    }
    drawTactileBadge(g, x, y, w, h, radius, topColor, bottomColor, lipColor, borderColor) {
      g.fillStyle(131850, 0.62);
      g.fillRoundedRect(x + 1, y + 5, w, h, radius);
      g.fillStyle(lipColor, 1);
      g.fillRoundedRect(x, y + 3, w, h, radius);
      g.fillStyle(bottomColor, 1);
      g.fillRoundedRect(x, y, w, h - 1, radius);
      g.fillStyle(topColor, 0.82);
      g.fillRoundedRect(x + 1, y + 1, w - 2, Math.max(6, (h - 2) * 0.52), {
        tl: Math.max(3, radius - 1),
        tr: Math.max(3, radius - 1),
        bl: 2,
        br: 2
      });
      g.fillStyle(16777215, 0.12);
      g.fillRoundedRect(x + 3, y + 2, w - 6, Math.max(4, h * 0.28), {
        tl: Math.max(2, radius - 2),
        tr: Math.max(2, radius - 2),
        bl: 2,
        br: 2
      });
      g.lineStyle(1.2, 16777215, 0.36);
      g.lineBetween(x + radius, y + 1.5, x + w - radius, y + 1.5);
      g.lineStyle(1.8, borderColor, 0.92);
      g.strokeRoundedRect(x, y, w, h - 1, radius);
    }
    spawnGlowRing(x, y, w, h, radius, color, duration = 380) {
      const ring = this.add.graphics();
      ring.setPosition(x, y);
      ring.lineStyle(9, color, 0.22);
      ring.strokeRoundedRect(-w / 2, -h / 2, w, h, radius);
      ring.lineStyle(3.2, color, 0.82);
      ring.strokeRoundedRect(-w / 2, -h / 2, w, h, radius);
      ring.setScale(0.94);
      this.fxLayer.add(ring);
      this.tweens.add({
        targets: ring,
        scaleX: 1.14,
        scaleY: 1.14,
        alpha: 0,
        duration,
        ease: "Cubic.easeOut",
        onComplete: () => ring.destroy()
      });
    }
    spawnGoldenSparkBurst(x, y, count = 10) {
      for (let i = 0; i < count; i++) {
        const angle = Math.PI * 2 * i / count + (Math.random() - 0.5) * 0.45;
        const dist = 28 + Math.random() * 54;
        const r = 2.2 + Math.random() * 2.4;
        const color = i % 2 === 0 ? NEON_GOLD : NEON_GOLD_BRIGHT;
        const spark = this.add.circle(x, y, r, color, 0.95);
        this.fxLayer.add(spark);
        this.tweens.add({
          targets: spark,
          x: x + Math.cos(angle) * dist,
          y: y + Math.sin(angle) * dist - 10,
          scaleX: 0.2,
          scaleY: 0.2,
          alpha: 0,
          duration: 360 + Math.random() * 180,
          ease: "Cubic.easeOut",
          onComplete: () => spark.destroy()
        });
      }
    }
    pulseBadge(target, color) {
      if (!target || !target.active) return;
      this.tweens.killTweensOf(target);
      target.setScale(1);
      this.tweens.add({
        targets: target,
        scaleX: 1.13,
        scaleY: 1.13,
        duration: 95,
        yoyo: true,
        ease: "Quad.easeOut"
      });
      this.spawnGlowRing(target.x, target.y, target.width + 6, target.height + 6, 9, color, 280);
    }
    pulseHudScore() {
      if (this.scoreText?.scene) {
        this.tweens.killTweensOf(this.scoreText);
        this.scoreText.setScale(1);
        this.tweens.add({
          targets: this.scoreText,
          scaleX: 1.2,
          scaleY: 1.2,
          duration: 130,
          yoyo: true,
          ease: "Back.easeOut"
        });
      }
      const { x, y, w, h } = this.progressBarRect;
      this.spawnGlowRing(x + w / 2, y + h / 2, w + 8, h + 10, 6, NEON_GOLD, 380);
    }
    createButton(x, y, w, h, text, fillColor, borderColor, fontSize, onClick, iconId) {
      const container = this.add.container(x, y);
      const bg = this.add.graphics();
      const label = this.add.text(0, -1, text, {
        fontFamily: FONT_FAMILY,
        fontSize: `${fontSize}px`,
        fontStyle: "bold",
        color: "#FFFFFF",
        shadow: { offsetX: 0, offsetY: 2, color: "#000000", blur: 3, fill: true }
      }).setOrigin(0.5).setResolution(TEXT_RES);
      const iconSize = Math.max(15, Math.min(24, Math.round(h * 0.56)));
      let icon;
      if (iconId) {
        icon = createUiIconImage(this, iconId, 0, -1, iconSize);
      }
      const layoutContent = () => {
        const hasText = label.text.length > 0;
        label.setVisible(hasText);
        if (icon && hasText) {
          const gap = Math.max(4, Math.round(iconSize * 0.25));
          const totalW = iconSize + gap + label.width;
          icon.setX(Math.round(-totalW / 2 + iconSize / 2));
          label.setX(Math.round(-totalW / 2 + iconSize + gap + label.width / 2));
        } else if (icon) {
          icon.setX(0);
        } else {
          label.setX(0);
        }
      };
      layoutContent();
      container.add(icon ? [bg, icon, label] : [bg, label]);
      container.setSize(w, h);
      container.setInteractive({ useHandCursor: true });
      let enabled = true;
      let isHovered = false;
      let isPressed = false;
      const draw = () => {
        bg.clear();
        const radius = 9;
        const baseFill = enabled ? fillColor : 1975350;
        const border = enabled ? borderColor : 4410728;
        const topFill = enabled ? this.shiftColor(baseFill, isHovered ? 34 : 18) : 2501954;
        const botFill = enabled ? this.shiftColor(baseFill, -22) : 1448745;
        const lipFill = enabled ? this.shiftColor(baseFill, -48) : 921884;
        const yOff = isPressed && enabled ? 2 : 0;
        const lipDepth = isPressed && enabled ? 2 : 4;
        if (enabled) {
          bg.lineStyle(7, border, isHovered ? 0.24 : 0.1);
          bg.strokeRoundedRect(-w / 2 - 2, -h / 2 - 2 + yOff, w + 4, h + 4, radius + 2);
        }
        bg.fillStyle(131849, isPressed ? 0.4 : 0.65);
        bg.fillRoundedRect(-w / 2 + 1, -h / 2 + 5, w, h, radius);
        bg.fillStyle(lipFill, 1);
        bg.fillRoundedRect(-w / 2, -h / 2 + yOff + lipDepth, w, h - 1, radius);
        bg.fillStyle(botFill, enabled ? 1 : 0.85);
        bg.fillRoundedRect(-w / 2, -h / 2 + yOff, w, h - 1, radius);
        bg.fillStyle(topFill, enabled ? 0.88 : 0.6);
        bg.fillRoundedRect(-w / 2 + 1, -h / 2 + yOff + 1, w - 2, Math.max(6, (h - 2) * 0.52), {
          tl: Math.max(4, radius - 1),
          tr: Math.max(4, radius - 1),
          bl: 2,
          br: 2
        });
        if (enabled) {
          bg.fillStyle(16777215, isHovered ? 0.16 : 0.1);
          bg.fillRoundedRect(-w / 2 + 3, -h / 2 + yOff + 2, w - 6, Math.max(4, h * 0.28), {
            tl: Math.max(3, radius - 2),
            tr: Math.max(3, radius - 2),
            bl: 2,
            br: 2
          });
          bg.lineStyle(1.4, 16777215, isHovered ? 0.55 : 0.38);
          bg.lineBetween(-w / 2 + radius, -h / 2 + yOff + 1.5, w / 2 - radius, -h / 2 + yOff + 1.5);
        }
        bg.lineStyle(2, border, enabled ? 1 : 0.45);
        bg.strokeRoundedRect(-w / 2, -h / 2 + yOff, w, h - 1, radius);
        label.setY(-1 + yOff);
        label.setAlpha(enabled ? 1 : 0.45);
        if (icon) {
          icon.setY(-1 + yOff);
          icon.setAlpha(enabled ? 1 : 0.45);
        }
      };
      draw();
      container.on("pointerover", () => {
        if (!enabled) return;
        isHovered = true;
        draw();
        container.setScale(1.03);
      });
      container.on("pointerout", () => {
        isHovered = false;
        isPressed = false;
        draw();
        container.setScale(1);
      });
      container.on("pointerdown", () => {
        if (!enabled) return;
        isPressed = true;
        draw();
        container.setScale(0.97);
        onClick();
      });
      container.on("pointerup", () => {
        isPressed = false;
        if (enabled) {
          draw();
          container.setScale(isHovered ? 1.03 : 1);
        }
      });
      return {
        container,
        bg,
        label,
        icon,
        width: w,
        height: h,
        enabled,
        setEnabled(en) {
          enabled = en;
          this.enabled = en;
          if (!en) {
            isHovered = false;
            isPressed = false;
            container.setScale(1);
          }
          draw();
        },
        setText(txt) {
          label.setText(txt);
          layoutContent();
        },
        setIcon(nextIconId) {
          if (!icon) return;
          const key = uiIconTextureKey(nextIconId);
          if (this.container.scene?.textures.exists(key)) {
            icon.setTexture(key);
            icon.setDisplaySize(iconSize, iconSize);
          }
        }
      };
    }
    spawnFloatingBanner(x, y, text, color = "#FFD166", fontSize = 18) {
      const txt = this.add.text(x, y, text, {
        fontFamily: FONT_FAMILY,
        fontSize: `${fontSize}px`,
        fontStyle: "bold",
        color,
        stroke: "#070914",
        strokeThickness: 4,
        shadow: { offsetX: 0, offsetY: 2, color: "#000000", blur: 6, fill: true }
      }).setOrigin(0.5).setResolution(TEXT_RES);
      this.fxLayer.add(txt);
      this.tweens.add({
        targets: txt,
        y: y - 36,
        alpha: 0,
        duration: 780,
        ease: "Cubic.easeOut",
        onComplete: () => txt.destroy()
      });
    }
    spawnHandSettlementBanner(x, y, iconId, handName, gained) {
      const banner = this.add.container(x, y);
      const iconSize = 36;
      const padX = 14;
      const gap = 10;
      const shortHand = iconId === "royal_flush" ? "\u7687\u5BB6" : handName;
      const handLabel = this.add.text(0, -10, shortHand, {
        fontFamily: FONT_FAMILY,
        fontSize: "14px",
        fontStyle: "bold",
        color: "#00F0FF",
        shadow: { offsetX: 0, offsetY: 1, color: "#000000", blur: 3, fill: true }
      }).setOrigin(0, 0.5).setResolution(TEXT_RES);
      const scoreLabel = this.add.text(0, 10, `+${gained}`, {
        fontFamily: FONT_FAMILY,
        fontSize: "24px",
        fontStyle: "bold",
        color: "#FFE484",
        stroke: "#070914",
        strokeThickness: 4,
        shadow: { offsetX: 0, offsetY: 2, color: "#000000", blur: 5, fill: true }
      }).setOrigin(0, 0.5).setResolution(TEXT_RES);
      const textColW = Math.max(handLabel.width, scoreLabel.width);
      const totalW = Math.max(176, padX * 2 + iconSize + gap + textColW);
      const totalH = 56;
      const plate = this.add.graphics();
      this.drawNeonPanel(plate, -totalW / 2, -totalH / 2, totalW, totalH, 12, NEON_GOLD, NEON_PINK);
      const iconX = -totalW / 2 + padX + iconSize / 2;
      const iconSlot = this.add.graphics();
      iconSlot.fillStyle(461335, 0.96);
      iconSlot.fillRoundedRect(iconX - iconSize / 2 - 3, -iconSize / 2 - 3, iconSize + 6, iconSize + 6, 7);
      iconSlot.lineStyle(1.4, NEON_CYAN, 0.8);
      iconSlot.strokeRoundedRect(iconX - iconSize / 2 - 3, -iconSize / 2 - 3, iconSize + 6, iconSize + 6, 7);
      const icon = createHandIconImage(this, iconId, iconX, 0, iconSize);
      const textStartX = iconX + iconSize / 2 + gap;
      handLabel.setX(textStartX);
      scoreLabel.setX(textStartX);
      banner.add([plate, iconSlot, icon, handLabel, scoreLabel]);
      banner.setScale(0.75);
      this.fxLayer.add(banner);
      this.tweens.add({
        targets: banner,
        scaleX: 1,
        scaleY: 1,
        duration: 160,
        ease: "Back.easeOut"
      });
      this.tweens.add({
        targets: banner,
        y: y - 42,
        alpha: 0,
        delay: 360,
        duration: 540,
        ease: "Cubic.easeOut",
        onComplete: () => banner.destroy(true)
      });
    }
  };

  // src/main.ts
  function computeRenderDpr(cssW, cssH) {
    const rawDpr = Math.min(2, Math.max(2, window.devicePixelRatio || 1));
    const maxDim = Math.max(cssW, cssH, 1);
    const capDpr = 2560 / maxDim;
    return Math.max(1, Math.min(rawDpr, capDpr));
  }
  function boot() {
    const root = document.getElementById("game-root");
    const getCssSize = () => ({
      w: Math.max(320, root?.clientWidth || window.innerWidth || 1280),
      h: Math.max(320, root?.clientHeight || window.innerHeight || 720)
    });
    const initial = getCssSize();
    const initialDpr = computeRenderDpr(initial.w, initial.h);
    const config = {
      type: import_phaser4.default.AUTO,
      parent: "game-root",
      width: Math.round(initial.w * initialDpr),
      height: Math.round(initial.h * initialDpr),
      backgroundColor: "#060811",
      scale: {
        mode: import_phaser4.default.Scale.NONE,
        zoom: 1 / initialDpr
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR",
        roundPixels: false
      },
      scene: [GameScene]
    };
    const game = new import_phaser4.default.Game(config);
    game.registry.set("renderDpr", initialDpr);
    game.registry.set("cssSize", initial);
    const syncCanvasSize = () => {
      if (!game.isBooted || !game.canvas || !game.scale) return;
      const next = getCssSize();
      const dpr = computeRenderDpr(next.w, next.h);
      const pixelW = Math.round(next.w * dpr);
      const pixelH = Math.round(next.h * dpr);
      game.registry.set("renderDpr", dpr);
      game.registry.set("cssSize", next);
      game.scale.setZoom(1 / dpr);
      if (game.scale.width !== pixelW || game.scale.height !== pixelH) {
        game.scale.resize(pixelW, pixelH);
      }
      if (game.canvas) {
        game.canvas.style.width = `${next.w}px`;
        game.canvas.style.height = `${next.h}px`;
      }
      game.scale.refresh();
    };
    game.events.once(import_phaser4.default.Core.Events.READY, () => {
      syncCanvasSize();
      if (game.canvas) {
        game.canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
        });
      }
      window.addEventListener("resize", syncCanvasSize);
      if (typeof ResizeObserver !== "undefined" && root) {
        const ro = new ResizeObserver(() => syncCanvasSize());
        ro.observe(root);
      }
    });
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVF4YkpaRi9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvR2FtZVNjZW5lLnRzIiwgIi4uL3NyYy9wbGF0Zm9ybS50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3Bva2VyLnRzIiwgIi4uL3NyYy91aUljb25zLnRzIiwgIi4uL3NyYy9jYXJkUmVuZGVyZXIudHMiLCAiLi4vc3JjL2hhbmRJY29ucy50cyIsICIuLi9zcmMvam9rZXJzLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEdhbWVTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0dhbWVTY2VuZSc7XG5cbmV4cG9ydCBmdW5jdGlvbiBjb21wdXRlUmVuZGVyRHByKGNzc1c6IG51bWJlciwgY3NzSDogbnVtYmVyKTogbnVtYmVyIHtcbiAgLy8gQ3Jpc3AgMnggSGlEUEkgcmVuZGVyaW5nIChjYXBwZWQgYXQgMnggc28gbW9iaWxlIGJhY2tpbmcgYnVmZmVycyBzdGF5IHdpdGhpbiAxOTIweDEwODApXG4gIGNvbnN0IHJhd0RwciA9IE1hdGgubWluKDIsIE1hdGgubWF4KDIsIHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEpKTtcbiAgY29uc3QgbWF4RGltID0gTWF0aC5tYXgoY3NzVywgY3NzSCwgMSk7XG4gIGNvbnN0IGNhcERwciA9IDI1NjAgLyBtYXhEaW07XG4gIHJldHVybiBNYXRoLm1heCgxLCBNYXRoLm1pbihyYXdEcHIsIGNhcERwcikpO1xufVxuXG5mdW5jdGlvbiBib290KCk6IHZvaWQge1xuICBjb25zdCByb290ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWUtcm9vdCcpO1xuICBjb25zdCBnZXRDc3NTaXplID0gKCkgPT4gKHtcbiAgICB3OiBNYXRoLm1heCgzMjAsIHJvb3Q/LmNsaWVudFdpZHRoIHx8IHdpbmRvdy5pbm5lcldpZHRoIHx8IDEyODApLFxuICAgIGg6IE1hdGgubWF4KDMyMCwgcm9vdD8uY2xpZW50SGVpZ2h0IHx8IHdpbmRvdy5pbm5lckhlaWdodCB8fCA3MjApLFxuICB9KTtcblxuICBjb25zdCBpbml0aWFsID0gZ2V0Q3NzU2l6ZSgpO1xuICBjb25zdCBpbml0aWFsRHByID0gY29tcHV0ZVJlbmRlckRwcihpbml0aWFsLncsIGluaXRpYWwuaCk7XG5cbiAgY29uc3QgY29uZmlnOiBQaGFzZXIuVHlwZXMuQ29yZS5HYW1lQ29uZmlnID0ge1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtcm9vdCcsXG4gICAgd2lkdGg6IE1hdGgucm91bmQoaW5pdGlhbC53ICogaW5pdGlhbERwciksXG4gICAgaGVpZ2h0OiBNYXRoLnJvdW5kKGluaXRpYWwuaCAqIGluaXRpYWxEcHIpLFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMwNjA4MTEnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuTk9ORSxcbiAgICAgIHpvb206IDEgLyBpbml0aWFsRHByLFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgICByb3VuZFBpeGVsczogZmFsc2UsXG4gICAgfSxcbiAgICBzY2VuZTogW0dhbWVTY2VuZV0sXG4gIH07XG5cbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZShjb25maWcpO1xuICBnYW1lLnJlZ2lzdHJ5LnNldCgncmVuZGVyRHByJywgaW5pdGlhbERwcik7XG4gIGdhbWUucmVnaXN0cnkuc2V0KCdjc3NTaXplJywgaW5pdGlhbCk7XG5cbiAgY29uc3Qgc3luY0NhbnZhc1NpemUgPSAoKSA9PiB7XG4gICAgaWYgKCFnYW1lLmlzQm9vdGVkIHx8ICFnYW1lLmNhbnZhcyB8fCAhZ2FtZS5zY2FsZSkgcmV0dXJuO1xuICAgIGNvbnN0IG5leHQgPSBnZXRDc3NTaXplKCk7XG4gICAgY29uc3QgZHByID0gY29tcHV0ZVJlbmRlckRwcihuZXh0LncsIG5leHQuaCk7XG4gICAgY29uc3QgcGl4ZWxXID0gTWF0aC5yb3VuZChuZXh0LncgKiBkcHIpO1xuICAgIGNvbnN0IHBpeGVsSCA9IE1hdGgucm91bmQobmV4dC5oICogZHByKTtcblxuICAgIGdhbWUucmVnaXN0cnkuc2V0KCdyZW5kZXJEcHInLCBkcHIpO1xuICAgIGdhbWUucmVnaXN0cnkuc2V0KCdjc3NTaXplJywgbmV4dCk7XG5cbiAgICBnYW1lLnNjYWxlLnNldFpvb20oMSAvIGRwcik7XG4gICAgaWYgKGdhbWUuc2NhbGUud2lkdGggIT09IHBpeGVsVyB8fCBnYW1lLnNjYWxlLmhlaWdodCAhPT0gcGl4ZWxIKSB7XG4gICAgICBnYW1lLnNjYWxlLnJlc2l6ZShwaXhlbFcsIHBpeGVsSCk7XG4gICAgfVxuICAgIGlmIChnYW1lLmNhbnZhcykge1xuICAgICAgZ2FtZS5jYW52YXMuc3R5bGUud2lkdGggPSBgJHtuZXh0Lnd9cHhgO1xuICAgICAgZ2FtZS5jYW52YXMuc3R5bGUuaGVpZ2h0ID0gYCR7bmV4dC5ofXB4YDtcbiAgICB9XG4gICAgZ2FtZS5zY2FsZS5yZWZyZXNoKCk7XG4gIH07XG5cbiAgZ2FtZS5ldmVudHMub25jZShQaGFzZXIuQ29yZS5FdmVudHMuUkVBRFksICgpID0+IHtcbiAgICBzeW5jQ2FudmFzU2l6ZSgpO1xuICAgIGlmIChnYW1lLmNhbnZhcykge1xuICAgICAgZ2FtZS5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIH0pO1xuICAgIH1cbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncmVzaXplJywgc3luY0NhbnZhc1NpemUpO1xuICAgIGlmICh0eXBlb2YgUmVzaXplT2JzZXJ2ZXIgIT09ICd1bmRlZmluZWQnICYmIHJvb3QpIHtcbiAgICAgIGNvbnN0IHJvID0gbmV3IFJlc2l6ZU9ic2VydmVyKCgpID0+IHN5bmNDYW52YXNTaXplKCkpO1xuICAgICAgcm8ub2JzZXJ2ZShyb290KTtcbiAgICB9XG4gIH0pO1xufVxuXG52b2lkIGJvb3QoKTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBBdWRpb01hbmFnZXIgfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQge1xuICBDYXJkVmlldyxcbiAgY3JlYXRlSm9rZXJDYXJkVmlldyxcbiAgY3JlYXRlUGxheWluZ0NhcmRWaWV3LFxuICBGT05UX0ZBTUlMWSxcbiAgTkVPTl9DWUFOLFxuICBORU9OX0dPTEQsXG4gIE5FT05fR09MRF9CUklHSFQsXG4gIE5FT05fUElOSyxcbiAgVEVYVF9SRVMsXG59IGZyb20gJy4uL2NhcmRSZW5kZXJlcic7XG5pbXBvcnQge1xuICBjcmVhdGVIYW5kSWNvbkltYWdlLFxuICBoYW5kSWNvblRleHR1cmVLZXksXG4gIHJlZ2lzdGVySGFuZEljb25UZXh0dXJlcyxcbn0gZnJvbSAnLi4vaGFuZEljb25zJztcbmltcG9ydCB7XG4gIGNyZWF0ZVVpSWNvbkltYWdlLFxuICByZWdpc3RlclVpSWNvblRleHR1cmVzLFxuICBVaUljb25JZCxcbiAgdWlJY29uVGV4dHVyZUtleSxcbn0gZnJvbSAnLi4vdWlJY29ucyc7XG5pbXBvcnQgeyBnZXRKb2tlclNlbGxQcmljZSwgcGlja1Nob3BKb2tlcnMgfSBmcm9tICcuLi9qb2tlcnMnO1xuaW1wb3J0IHsgbG9hZEhpZ2hTY29yZSwgcmVnaXN0ZXJBdXRvU2F2ZSwgc2F2ZUhpZ2hTY29yZSB9IGZyb20gJy4uL3BsYXRmb3JtJztcbmltcG9ydCB7XG4gIGNyZWF0ZUJvc3NTY2hlZHVsZSxcbiAgY3JlYXRlRGVjayxcbiAgZXZhbHVhdGVQb2tlckhhbmQsXG4gIGdldEJsaW5kQ29uZmlnLFxuICBNQVhfQU5URVMsXG4gIFBBWVRBQkxFX1JPV1MsXG4gIHNodWZmbGVEZWNrLFxuICBzb3J0Q2FyZHNCeVJhbmssXG4gIHNvcnRDYXJkc0J5U3VpdCxcbn0gZnJvbSAnLi4vcG9rZXInO1xuaW1wb3J0IHtcbiAgQmxpbmRDb25maWcsXG4gIEJsaW5kVHlwZSxcbiAgQm9zc1J1bGVEZWYsXG4gIEJvc3NSdWxlSWQsXG4gIENhcmREYXRhLFxuICBHYW1lU2NyZWVuLFxuICBIYW5kRXZhbFJlc3VsdCxcbiAgSGFuZEljb25JZCxcbiAgSm9rZXJEZWYsXG4gIE93bmVkSm9rZXIsXG4gIFBva2VySGFuZElkLFxuICBSdW5TdGF0ZSxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5jb25zdCBNQVhfSEFORF9TSVpFID0gODtcbmNvbnN0IE1BWF9TRUxFQ1QgPSA1O1xuY29uc3QgTUFYX0pPS0VSUyA9IDU7XG5jb25zdCBCQVNFX1BMQVlTID0gNDtcbmNvbnN0IEJBU0VfRElTQ0FSRFMgPSAzO1xuY29uc3QgUkVST0xMX0NPU1QgPSAzO1xuXG5pbnRlcmZhY2UgQWN0aW9uQnV0dG9uIHtcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBiZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBsYWJlbDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIGljb24/OiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHdpZHRoOiBudW1iZXI7XG4gIGhlaWdodDogbnVtYmVyO1xuICBlbmFibGVkOiBib29sZWFuO1xuICBzZXRFbmFibGVkOiAoZW46IGJvb2xlYW4pID0+IHZvaWQ7XG4gIHNldFRleHQ6ICh0eHQ6IHN0cmluZykgPT4gdm9pZDtcbiAgc2V0SWNvbjogKGljb25JZDogVWlJY29uSWQpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBHYW1lU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGF1ZGlvITogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIHNjcmVlblN0YXRlOiBHYW1lU2NyZWVuID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBpc1BhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIGlzQW5pbWF0aW5nID0gZmFsc2U7XG4gIHByaXZhdGUgYXV0b1NhdmVVbnN1Yj86ICgpID0+IHZvaWQ7XG5cbiAgLy8gUnVuIHN0YXRlXG4gIHByaXZhdGUgcm91bmQgPSAxO1xuICBwcml2YXRlIGJvc3NTY2hlZHVsZTogQm9zc1J1bGVJZFtdID0gW107XG4gIHByaXZhdGUgY3VycmVudEJsaW5kOiBCbGluZENvbmZpZyA9IGdldEJsaW5kQ29uZmlnKDEpO1xuICBwcml2YXRlIHVzZWRIYW5kSWRzVGhpc1JvdW5kID0gbmV3IFNldDxQb2tlckhhbmRJZD4oKTtcbiAgcHJpdmF0ZSBlbmRsZXNzTW9kZSA9IGZhbHNlO1xuICBwcml2YXRlIHRhcmdldFNjb3JlID0gMzAwO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSB0b3RhbFJ1blNjb3JlID0gMDtcbiAgcHJpdmF0ZSBiZXN0SGFuZFNjb3JlID0gMDtcbiAgcHJpdmF0ZSBoaWdoU2NvcmUgPSAwO1xuICBwcml2YXRlIGlzTmV3SGlnaFNjb3JlID0gZmFsc2U7XG4gIHByaXZhdGUgY29pbnMgPSA0O1xuICBwcml2YXRlIHBsYXlzTGVmdCA9IEJBU0VfUExBWVM7XG4gIHByaXZhdGUgZGlzY2FyZHNMZWZ0ID0gQkFTRV9ESVNDQVJEUztcbiAgcHJpdmF0ZSBzb3J0TW9kZTogJ3JhbmsnIHwgJ3N1aXQnID0gJ3JhbmsnO1xuXG4gIHByaXZhdGUgZGVjazogQ2FyZERhdGFbXSA9IFtdO1xuICBwcml2YXRlIGRpc2NhcmRQaWxlOiBDYXJkRGF0YVtdID0gW107XG4gIHByaXZhdGUgaGFuZDogQ2FyZERhdGFbXSA9IFtdO1xuICBwcml2YXRlIHNlbGVjdGVkSWRzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIHByaXZhdGUgb3duZWRKb2tlcnM6IE93bmVkSm9rZXJbXSA9IFtdO1xuICBwcml2YXRlIHNob3BPZmZlcnM6IEFycmF5PHsgZGVmOiBKb2tlckRlZjsgc29sZDogYm9vbGVhbiB9PiA9IFtdO1xuICBwcml2YXRlIGluc3BlY3RlZEpva2VyVWlkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBwYXl0YWJsZU9wZW4gPSBmYWxzZTtcblxuICAvLyBTY2VuZSBsYXllcnNcbiAgcHJpdmF0ZSBiZ0ltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGJnVmlnbmV0dGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgYW1iaWVudExheWVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBodWRMYXllciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgam9rZXJMYXllciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgdGFibGVMYXllciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgaGFuZExheWVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBmeExheWVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBvdmVybGF5TGF5ZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIG1vZGFsTGF5ZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHRvb2x0aXBMYXllciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG5cbiAgLy8gRHluYW1pYyB2aWV3c1xuICBwcml2YXRlIGNhcmRWaWV3czogQ2FyZFZpZXdbXSA9IFtdO1xuICBwcml2YXRlIGpva2VyU2xvdFBvc2l0aW9uczogQXJyYXk8eyB4OiBudW1iZXI7IHk6IG51bWJlcjsgdzogbnVtYmVyOyBoOiBudW1iZXIgfT4gPSBbXTtcbiAgcHJpdmF0ZSBqb2tlclJhY2tDb250YWluZXJzOiBNYXA8c3RyaW5nLCBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyPiA9IG5ldyBNYXAoKTtcblxuICBwcml2YXRlIHNjZW5lQWN0aXZlID0gZmFsc2U7XG5cbiAgLy8gSFVEIGR5bmFtaWMgdGV4dCAmIGljb24gcmVmc1xuICBwcml2YXRlIGJsaW5kSWNvbj86IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSByb3VuZFRleHQ/OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzY29yZVRleHQ/OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0YXJnZXRUZXh0PzogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgaGlnaFNjb3JlVGV4dD86IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGNvaW5zVGV4dD86IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHByb2dyZXNzRmlsbD86IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBwcm9ncmVzc0JhclJlY3QgPSB7IHg6IDAsIHk6IDAsIHc6IDEwMCwgaDogOCB9O1xuICBwcml2YXRlIG11dGVCdG4/OiBBY3Rpb25CdXR0b247XG5cbiAgLy8gUHJldmlldyAmIGNvdW50ZXIgcmVmc1xuICBwcml2YXRlIHByZXZpZXdIYW5kSWNvbj86IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBwcmV2aWV3U3RhdHVzSWNvbj86IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBwcmV2aWV3SGFuZEljb25TaXplID0gMjQ7XG4gIHByaXZhdGUgcHJldmlld0hhbmRUZXh0PzogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgcHJldmlld0NoaXBzVGV4dD86IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHByZXZpZXdNdWx0VGV4dD86IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHByZXZpZXdUb3RhbFRleHQ/OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBjaGlwc0JhZGdlQ29udGFpbmVyPzogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBtdWx0QmFkZ2VDb250YWluZXI/OiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGNvbnNvbGVCb3VuZHMgPSB7IHg6IDY0MCwgeTogMjYwLCB3OiAzNDAsIGg6IDc0IH07XG4gIHByaXZhdGUgcGxheXNDb3VudFRleHQ/OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBkaXNjYXJkc0NvdW50VGV4dD86IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGRlY2tDb3VudFRleHQ/OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICAvLyBBY3Rpb24gYnV0dG9uc1xuICBwcml2YXRlIHBsYXlCdG4/OiBBY3Rpb25CdXR0b247XG4gIHByaXZhdGUgZGlzY2FyZEJ0bj86IEFjdGlvbkJ1dHRvbjtcbiAgcHJpdmF0ZSBzb3J0UmFua0J0bj86IEFjdGlvbkJ1dHRvbjtcbiAgcHJpdmF0ZSBzb3J0U3VpdEJ0bj86IEFjdGlvbkJ1dHRvbjtcblxuICAvLyBMYXlvdXQgbWV0cmljcyAoQ1NTIGxvZ2ljYWwgcGl4ZWxzKVxuICBwcml2YXRlIHZpZXdXID0gMTI4MDtcbiAgcHJpdmF0ZSB2aWV3SCA9IDcyMDtcbiAgcHJpdmF0ZSByZW5kZXJEcHIgPSAyO1xuICBwcml2YXRlIHBsYXlNYXRDZW50ZXIgPSB7IHg6IDY0MCwgeTogMzQwIH07XG4gIHByaXZhdGUgaGFuZENlbnRlclkgPSA1NjA7XG4gIHByaXZhdGUgaGFuZENhcmRXID0gOTA7XG4gIHByaXZhdGUgaGFuZENhcmRIID0gMTI2O1xuXG4gIC8vIEFtYmllbnQgZmxvYXRpbmcgcGFydGljbGVzXG4gIHByaXZhdGUgbW90ZXM6IEFycmF5PHsgZ2Z4OiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjOyB2eDogbnVtYmVyOyB2eTogbnVtYmVyOyBiYXNlQWxwaGE6IG51bWJlcjsgcGhhc2U6IG51bWJlciB9PiA9IFtdO1xuICBwcml2YXRlIHNpbVRpbWUgPSAwO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnR2FtZVNjZW5lJyB9KTtcbiAgfVxuXG4gIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjYXNpbm9fdGFibGUnLCAnYXNzZXRzL2JhY2tncm91bmRzL2Nhc2lub190YWJsZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NhcmRfYmFjaycsICdhc3NldHMvc3ByaXRlcy9jYXJkX2JhY2sucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjYXNpbm9fY2hpcHMnLCAnYXNzZXRzL3Nwcml0ZXMvY2FzaW5vX2NoaXBzLnBuZycpO1xuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnam9rZXJzX3NoZWV0JywgJ2Fzc2V0cy9zcHJpdGVzL2pva2Vyc19zaGVldF80eDQucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogNTEyLFxuICAgICAgZnJhbWVIZWlnaHQ6IDUxMixcbiAgICB9KTtcbiAgICBBdWRpb01hbmFnZXIucHJlbG9hZCh0aGlzKTtcbiAgfVxuXG4gIHByaXZhdGUgY2xlYXJEaXNwbGF5UmVmcygpOiB2b2lkIHtcbiAgICB0aGlzLmJsaW5kSWNvbiA9IHVuZGVmaW5lZDtcbiAgICB0aGlzLnJvdW5kVGV4dCA9IHVuZGVmaW5lZDtcbiAgICB0aGlzLnNjb3JlVGV4dCA9IHVuZGVmaW5lZDtcbiAgICB0aGlzLnRhcmdldFRleHQgPSB1bmRlZmluZWQ7XG4gICAgdGhpcy5oaWdoU2NvcmVUZXh0ID0gdW5kZWZpbmVkO1xuICAgIHRoaXMuY29pbnNUZXh0ID0gdW5kZWZpbmVkO1xuICAgIHRoaXMucHJvZ3Jlc3NGaWxsID0gdW5kZWZpbmVkO1xuICAgIHRoaXMubXV0ZUJ0biA9IHVuZGVmaW5lZDtcbiAgICB0aGlzLnByZXZpZXdIYW5kSWNvbiA9IHVuZGVmaW5lZDtcbiAgICB0aGlzLnByZXZpZXdTdGF0dXNJY29uID0gdW5kZWZpbmVkO1xuICAgIHRoaXMucHJldmlld0hhbmRUZXh0ID0gdW5kZWZpbmVkO1xuICAgIHRoaXMucHJldmlld0NoaXBzVGV4dCA9IHVuZGVmaW5lZDtcbiAgICB0aGlzLnByZXZpZXdNdWx0VGV4dCA9IHVuZGVmaW5lZDtcbiAgICB0aGlzLnByZXZpZXdUb3RhbFRleHQgPSB1bmRlZmluZWQ7XG4gICAgdGhpcy5jaGlwc0JhZGdlQ29udGFpbmVyID0gdW5kZWZpbmVkO1xuICAgIHRoaXMubXVsdEJhZGdlQ29udGFpbmVyID0gdW5kZWZpbmVkO1xuICAgIHRoaXMucGxheXNDb3VudFRleHQgPSB1bmRlZmluZWQ7XG4gICAgdGhpcy5kaXNjYXJkc0NvdW50VGV4dCA9IHVuZGVmaW5lZDtcbiAgICB0aGlzLmRlY2tDb3VudFRleHQgPSB1bmRlZmluZWQ7XG4gICAgdGhpcy5wbGF5QnRuID0gdW5kZWZpbmVkO1xuICAgIHRoaXMuZGlzY2FyZEJ0biA9IHVuZGVmaW5lZDtcbiAgICB0aGlzLnNvcnRSYW5rQnRuID0gdW5kZWZpbmVkO1xuICAgIHRoaXMuc29ydFN1aXRCdG4gPSB1bmRlZmluZWQ7XG4gICAgdGhpcy5tb3RlcyA9IFtdO1xuICB9XG5cbiAgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuc2NlbmVBY3RpdmUgPSB0cnVlO1xuICAgIHRoaXMuY2xlYXJEaXNwbGF5UmVmcygpO1xuICAgIHRoaXMuaXNQYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLmlzQW5pbWF0aW5nID0gZmFsc2U7XG4gICAgdGhpcy5wYXl0YWJsZU9wZW4gPSBmYWxzZTtcbiAgICB0aGlzLmluc3BlY3RlZEpva2VyVWlkID0gbnVsbDtcbiAgICB0aGlzLnNjcmVlblN0YXRlID0gJ3RpdGxlJztcbiAgICB0aGlzLnJvdW5kID0gMTtcbiAgICB0aGlzLmJvc3NTY2hlZHVsZSA9IGNyZWF0ZUJvc3NTY2hlZHVsZSgpO1xuICAgIHRoaXMuY3VycmVudEJsaW5kID0gZ2V0QmxpbmRDb25maWcoMSwgdGhpcy5ib3NzU2NoZWR1bGUpO1xuICAgIHRoaXMudXNlZEhhbmRJZHNUaGlzUm91bmQuY2xlYXIoKTtcbiAgICB0aGlzLmVuZGxlc3NNb2RlID0gZmFsc2U7XG4gICAgdGhpcy50YXJnZXRTY29yZSA9IHRoaXMuY3VycmVudEJsaW5kLnRhcmdldFNjb3JlO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMudG90YWxSdW5TY29yZSA9IDA7XG4gICAgdGhpcy5iZXN0SGFuZFNjb3JlID0gMDtcbiAgICB0aGlzLmlzTmV3SGlnaFNjb3JlID0gZmFsc2U7XG4gICAgdGhpcy5jb2lucyA9IDQ7XG4gICAgdGhpcy5wbGF5c0xlZnQgPSBCQVNFX1BMQVlTO1xuICAgIHRoaXMuZGlzY2FyZHNMZWZ0ID0gQkFTRV9ESVNDQVJEUztcbiAgICB0aGlzLnNvcnRNb2RlID0gJ3JhbmsnO1xuICAgIHRoaXMuZGVjayA9IFtdO1xuICAgIHRoaXMuZGlzY2FyZFBpbGUgPSBbXTtcbiAgICB0aGlzLmhhbmQgPSBbXTtcbiAgICB0aGlzLnNlbGVjdGVkSWRzLmNsZWFyKCk7XG4gICAgdGhpcy5vd25lZEpva2VycyA9IFtdO1xuICAgIHRoaXMuc2hvcE9mZmVycyA9IFtdO1xuICAgIHRoaXMuY2FyZFZpZXdzID0gW107XG4gICAgdGhpcy5qb2tlclJhY2tDb250YWluZXJzLmNsZWFyKCk7XG4gICAgdGhpcy5zaW1UaW1lID0gMDtcblxuICAgIC8vIFJlZ2lzdGVyIHRyaW1tZWQgc3ViZnJhbWVzIG9uIFBPVCB0ZXh0dXJlcyBzbyBXZWJHTDEgbWlwbWFwcyByZW1haW4gYWN0aXZlXG4gICAgaWYgKHRoaXMudGV4dHVyZXMuZXhpc3RzKCdjYXJkX2JhY2snKSkge1xuICAgICAgY29uc3QgY2IgPSB0aGlzLnRleHR1cmVzLmdldCgnY2FyZF9iYWNrJyk7XG4gICAgICBpZiAoIWNiLmhhcygndHJpbW1lZCcpKSBjYi5hZGQoJ3RyaW1tZWQnLCAwLCA0LCAxNTQsIDI0OCwgMzU0KTtcbiAgICB9XG4gICAgaWYgKHRoaXMudGV4dHVyZXMuZXhpc3RzKCdjYXNpbm9fY2hpcHMnKSkge1xuICAgICAgY29uc3QgY2MgPSB0aGlzLnRleHR1cmVzLmdldCgnY2FzaW5vX2NoaXBzJyk7XG4gICAgICBpZiAoIWNjLmhhcygndHJpbW1lZCcpKSBjYy5hZGQoJ3RyaW1tZWQnLCAwLCA0NiwgNCwgMTY0LCAyNDgpO1xuICAgIH1cblxuICAgIC8vIEdlbmVyYXRlIGNyaXNwIG5lb24tY2FzaW5vIHBpeGVsLWFydCBwb2tlciBoYW5kICYgVUkgaWNvbiB0ZXh0dXJlc1xuICAgIHJlZ2lzdGVySGFuZEljb25UZXh0dXJlcyh0aGlzKTtcbiAgICByZWdpc3RlclVpSWNvblRleHR1cmVzKHRoaXMpO1xuXG4gICAgdGhpcy5hdWRpbyA9IG5ldyBBdWRpb01hbmFnZXIodGhpcyk7XG5cbiAgICAvLyBIeWRyYXRlIGxpZmV0aW1lIGhpZ2ggc2NvcmUgYXN5bmNocm9ub3VzbHkgd2l0aG91dCBibG9ja2luZyBib290XG4gICAgdm9pZCBsb2FkSGlnaFNjb3JlKCkudGhlbigoaHMpID0+IHtcbiAgICAgIGlmICghdGhpcy5zY2VuZUFjdGl2ZSkgcmV0dXJuO1xuICAgICAgdGhpcy5oaWdoU2NvcmUgPSBNYXRoLm1heCh0aGlzLmhpZ2hTY29yZSwgaHMpO1xuICAgICAgdGhpcy5yZWZyZXNoSHVkVGV4dHMoKTtcbiAgICAgIGlmICh0aGlzLnNjcmVlblN0YXRlID09PSAndGl0bGUnKSB7XG4gICAgICAgIHRoaXMucmVuZGVyVGl0bGVPdmVybGF5KCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmF1dG9TYXZlVW5zdWI/LigpO1xuICAgIHRoaXMuYXV0b1NhdmVVbnN1YiA9IHJlZ2lzdGVyQXV0b1NhdmUoKCkgPT4gdGhpcy5oaWdoU2NvcmUpO1xuXG4gICAgLy8gQ3JlYXRlIGxheWVyZWQgc2NlbmUgZ3JhcGhcbiAgICB0aGlzLmJnSW1hZ2UgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnY2FzaW5vX3RhYmxlJykuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLmJnVmlnbmV0dGUgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuYW1iaWVudExheWVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIHRoaXMudGFibGVMYXllciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICB0aGlzLmpva2VyTGF5ZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgdGhpcy5oYW5kTGF5ZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgdGhpcy5odWRMYXllciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICB0aGlzLmZ4TGF5ZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgdGhpcy5vdmVybGF5TGF5ZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgdGhpcy50b29sdGlwTGF5ZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgdGhpcy5tb2RhbExheWVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuXG4gICAgLy8gRmlyc3QtZ2VzdHVyZSBhdWRpbyB1bmxvY2tcbiAgICBjb25zdCB1bmxvY2tPbmNlID0gKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydE11c2ljKCk7XG4gICAgfTtcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsIHVubG9ja09uY2UpO1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duJywgdW5sb2NrT25jZSk7XG5cbiAgICAvLyBLZXlib2FyZCBzaG9ydGN1dHMgKGFsb25nc2lkZSBmdWxsIG1vdXNlICYgdG91Y2ggc3VwcG9ydClcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1FTlRFUicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlblN0YXRlID09PSAndGl0bGUnIHx8IHRoaXMuc2NyZWVuU3RhdGUgPT09ICdnYW1lb3ZlcicpIHRoaXMuc3RhcnROZXdSdW4oKTtcbiAgICAgIGVsc2UgaWYgKHRoaXMuc2NyZWVuU3RhdGUgPT09ICdwbGF5aW5nJyAmJiAhdGhpcy5pc0FuaW1hdGluZyAmJiB0aGlzLnNlbGVjdGVkSWRzLnNpemUgPiAwKSB0aGlzLmhhbmRsZVBsYXlIYW5kKCk7XG4gICAgfSk7XG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tU1BBQ0UnLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ3RpdGxlJykgdGhpcy5zdGFydE5ld1J1bigpO1xuICAgICAgZWxzZSBpZiAodGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLmlzQW5pbWF0aW5nKSB7XG4gICAgICAgIGlmICh0aGlzLnNlbGVjdGVkSWRzLnNpemUgPiAwKSB0aGlzLmhhbmRsZVBsYXlIYW5kKCk7XG4gICAgICAgIGVsc2UgaWYgKHRoaXMuaGFuZC5sZW5ndGggPiAwKSB0aGlzLnRvZ2dsZUNhcmRTZWxlY3Rpb24odGhpcy5oYW5kWzBdLmlkKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1FU0MnLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5wYXl0YWJsZU9wZW4pIHRoaXMudG9nZ2xlUGF5dGFibGUoKTtcbiAgICAgIGlmICh0aGlzLmluc3BlY3RlZEpva2VyVWlkKSB7XG4gICAgICAgIHRoaXMuaW5zcGVjdGVkSm9rZXJVaWQgPSBudWxsO1xuICAgICAgICB0aGlzLnRvb2x0aXBMYXllci5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgICB9XG4gICAgfSk7XG4gICAgZm9yIChsZXQgayA9IDE7IGsgPD0gODsgaysrKSB7XG4gICAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbihga2V5ZG93bi0ke2sgPT09IDEgPyAnT05FJyA6IGsgPT09IDIgPyAnVFdPJyA6IGsgPT09IDMgPyAnVEhSRUUnIDogayA9PT0gNCA/ICdGT1VSJyA6IGsgPT09IDUgPyAnRklWRScgOiBrID09PSA2ID8gJ1NJWCcgOiBrID09PSA3ID8gJ1NFVkVOJyA6ICdFSUdIVCd9YCwgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLmlzQW5pbWF0aW5nICYmIHRoaXMuaGFuZFtrIC0gMV0pIHtcbiAgICAgICAgICB0aGlzLnRvZ2dsZUNhcmRTZWxlY3Rpb24odGhpcy5oYW5kW2sgLSAxXS5pZCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIENsaWNrIGVtcHR5IHRhYmxlIHRvIGRpc21pc3MgSm9rZXIgaW5zcGVjdCB0b29sdGlwXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcmRvd24nLCAoX3B0cjogUGhhc2VyLklucHV0LlBvaW50ZXIsIGN1cnJlbnRseU92ZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5HYW1lT2JqZWN0W10pID0+IHtcbiAgICAgIGlmICh0aGlzLmluc3BlY3RlZEpva2VyVWlkICYmIGN1cnJlbnRseU92ZXIubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIHRoaXMuaW5zcGVjdGVkSm9rZXJVaWQgPSBudWxsO1xuICAgICAgICB0aGlzLnRvb2x0aXBMYXllci5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLmhhbmRsZVJlc2l6ZSwgdGhpcyk7XG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjZW5lQWN0aXZlID0gZmFsc2U7XG4gICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5oYW5kbGVSZXNpemUsIHRoaXMpO1xuICAgICAgdGhpcy5hdXRvU2F2ZVVuc3ViPy4oKTtcbiAgICAgIHRoaXMuY2xlYXJDYXJkVmlld3MoKTtcbiAgICAgIHRoaXMuY2xlYXJEaXNwbGF5UmVmcygpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5yZWdpc3RlcldpbmRvd0hhbmRsZSgpO1xuICAgIHRoaXMuc3luY0NhbWVyYUFuZExheW91dCgpO1xuICAgIHRoaXMuY3JlYXRlQW1iaWVudE1vdGVzKCk7XG4gICAgdGhpcy5yZW5kZXJUaXRsZU92ZXJsYXkoKTtcbiAgfVxuXG4gIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuaXNQYXVzZWQpIHJldHVybjtcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGRlbHRhIC8gMTAwMCk7XG4gIH1cblxuICBwcml2YXRlIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnNpbVRpbWUgKz0gZHQ7XG4gICAgZm9yIChjb25zdCBtIG9mIHRoaXMubW90ZXMpIHtcbiAgICAgIG0uZ2Z4LnggKz0gbS52eCAqIGR0O1xuICAgICAgbS5nZngueSArPSBtLnZ5ICogZHQ7XG4gICAgICBtLmdmeC5zZXRBbHBoYShtLmJhc2VBbHBoYSAqICgwLjU1ICsgMC40NSAqIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDEuOCArIG0ucGhhc2UpKSk7XG4gICAgICBpZiAobS5nZngueSA8IC0xMCkgbS5nZngueSA9IHRoaXMudmlld0ggKyAxMDtcbiAgICAgIGlmIChtLmdmeC54IDwgLTEwKSBtLmdmeC54ID0gdGhpcy52aWV3VyArIDEwO1xuICAgICAgaWYgKG0uZ2Z4LnggPiB0aGlzLnZpZXdXICsgMTApIG0uZ2Z4LnggPSAtMTA7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVBbWJpZW50TW90ZXMoKTogdm9pZCB7XG4gICAgdGhpcy5hbWJpZW50TGF5ZXIucmVtb3ZlQWxsKHRydWUpO1xuICAgIHRoaXMubW90ZXMgPSBbXTtcbiAgICBjb25zdCBwYWxldHRlID0gW05FT05fQ1lBTiwgTkVPTl9QSU5LLCBORU9OX0dPTERdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTg7IGkrKykge1xuICAgICAgY29uc3QgY29sb3IgPSBwYWxldHRlW2kgJSBwYWxldHRlLmxlbmd0aF07XG4gICAgICBjb25zdCByID0gMS4yICsgKGkgJSAzKSAqIDAuNztcbiAgICAgIGNvbnN0IGFyYyA9IHRoaXMuYWRkLmNpcmNsZShcbiAgICAgICAgTWF0aC5yYW5kb20oKSAqIHRoaXMudmlld1csXG4gICAgICAgIE1hdGgucmFuZG9tKCkgKiB0aGlzLnZpZXdILFxuICAgICAgICByLFxuICAgICAgICBjb2xvcixcbiAgICAgICAgMC4xOFxuICAgICAgKTtcbiAgICAgIHRoaXMuYW1iaWVudExheWVyLmFkZChhcmMpO1xuICAgICAgdGhpcy5tb3Rlcy5wdXNoKHtcbiAgICAgICAgZ2Z4OiBhcmMsXG4gICAgICAgIHZ4OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxMixcbiAgICAgICAgdnk6IC03IC0gTWF0aC5yYW5kb20oKSAqIDEyLFxuICAgICAgICBiYXNlQWxwaGE6IDAuMTEgKyBNYXRoLnJhbmRvbSgpICogMC4xMyxcbiAgICAgICAgcGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3luY0NhbWVyYUFuZExheW91dCgpOiB2b2lkIHtcbiAgICBjb25zdCBkcHIgPSAodGhpcy5nYW1lLnJlZ2lzdHJ5LmdldCgncmVuZGVyRHByJykgYXMgbnVtYmVyIHwgdW5kZWZpbmVkKSB8fCAxO1xuICAgIGNvbnN0IGNzc1NpemUgPSB0aGlzLmdhbWUucmVnaXN0cnkuZ2V0KCdjc3NTaXplJykgYXMgeyB3OiBudW1iZXI7IGg6IG51bWJlciB9IHwgdW5kZWZpbmVkO1xuICAgIHRoaXMucmVuZGVyRHByID0gZHByO1xuICAgIGNvbnN0IGNzc1cgPSBNYXRoLm1heCgzMjAsIGNzc1NpemU/LncgfHwgTWF0aC5yb3VuZCh0aGlzLnNjYWxlLndpZHRoIC8gZHByKSk7XG4gICAgY29uc3QgY3NzSCA9IE1hdGgubWF4KDMyMCwgY3NzU2l6ZT8uaCB8fCBNYXRoLnJvdW5kKHRoaXMuc2NhbGUuaGVpZ2h0IC8gZHByKSk7XG5cbiAgICBpZiAodGhpcy5jYW1lcmFzPy5tYWluKSB7XG4gICAgICB0aGlzLmNhbWVyYXMubWFpbi5zZXRWaWV3cG9ydCgwLCAwLCB0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgICB0aGlzLmNhbWVyYXMubWFpbi5zZXRab29tKHRoaXMucmVuZGVyRHByKTtcbiAgICAgIHRoaXMuY2FtZXJhcy5tYWluLmNlbnRlck9uKGNzc1cgLyAyLCBjc3NIIC8gMik7XG4gICAgfVxuXG4gICAgdGhpcy5sYXlvdXRBbGwoY3NzVywgY3NzSCk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVJlc2l6ZSgpOiB2b2lkIHtcbiAgICB0aGlzLnN5bmNDYW1lcmFBbmRMYXlvdXQoKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0U3RhdGVTbmFwc2hvdCgpOiBSdW5TdGF0ZSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW5TdGF0ZSxcbiAgICAgIHJvdW5kOiB0aGlzLnJvdW5kLFxuICAgICAgYW50ZTogdGhpcy5jdXJyZW50QmxpbmQuYW50ZSxcbiAgICAgIG1heEFudGVzOiBNQVhfQU5URVMsXG4gICAgICBibGluZFR5cGU6IHRoaXMuY3VycmVudEJsaW5kLmJsaW5kVHlwZSxcbiAgICAgIGJsaW5kTmFtZTogdGhpcy5jdXJyZW50QmxpbmQuYmxpbmROYW1lLFxuICAgICAgYm9zc1J1bGVOYW1lOiB0aGlzLmN1cnJlbnRCbGluZC5ib3NzUnVsZT8ubmFtZSA/PyBudWxsLFxuICAgICAgdGFyZ2V0U2NvcmU6IHRoaXMudGFyZ2V0U2NvcmUsXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIHRvdGFsUnVuU2NvcmU6IHRoaXMudG90YWxSdW5TY29yZSxcbiAgICAgIGJlc3RIYW5kU2NvcmU6IHRoaXMuYmVzdEhhbmRTY29yZSxcbiAgICAgIGhpZ2hTY29yZTogdGhpcy5oaWdoU2NvcmUsXG4gICAgICBjb2luczogdGhpcy5jb2lucyxcbiAgICAgIHBsYXlzTGVmdDogdGhpcy5wbGF5c0xlZnQsXG4gICAgICBkaXNjYXJkc0xlZnQ6IHRoaXMuZGlzY2FyZHNMZWZ0LFxuICAgICAgbWF4UGxheXM6IHRoaXMuY3VycmVudEJsaW5kLmJvc3NSdWxlPy5pZCA9PT0gJ2Zld2VyX3BsYXlzJyA/IEJBU0VfUExBWVMgLSAxIDogQkFTRV9QTEFZUyxcbiAgICAgIG1heERpc2NhcmRzOiB0aGlzLmN1cnJlbnRCbGluZC5ib3NzUnVsZT8uaWQgPT09ICdub19kaXNjYXJkcycgPyAwIDogQkFTRV9ESVNDQVJEUyxcbiAgICAgIGpva2Vyc0NvdW50OiB0aGlzLm93bmVkSm9rZXJzLmxlbmd0aCxcbiAgICAgIGhhbmRTaXplOiB0aGlzLmhhbmQubGVuZ3RoLFxuICAgICAgZGVja0NvdW50OiB0aGlzLmRlY2subGVuZ3RoLFxuICAgICAgc2VsZWN0ZWRDb3VudDogdGhpcy5zZWxlY3RlZElkcy5zaXplLFxuICAgICAgaXNBbmltYXRpbmc6IHRoaXMuaXNBbmltYXRpbmcsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgcmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTogdm9pZCB7XG4gICAgY29uc3Qgc2NlbmUgPSB0aGlzO1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgZ2V0IHN0YXRlKCkge1xuICAgICAgICByZXR1cm4gc2NlbmUuZ2V0U3RhdGVTbmFwc2hvdCgpO1xuICAgICAgfSxcbiAgICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLmNlaWwoc2Vjb25kcyAvIDAuMDE2KSk7XG4gICAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICBzY2VuZS5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgICBwYXVzZSgpIHtcbiAgICAgICAgc2NlbmUuaXNQYXVzZWQgPSB0cnVlO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZSgpIHtcbiAgICAgICAgc2NlbmUuaXNQYXVzZWQgPSBmYWxzZTtcbiAgICAgIH0sXG4gICAgICBzdGFydEdhbWUoKSB7XG4gICAgICAgIHNjZW5lLnN0YXJ0TmV3UnVuKCk7XG4gICAgICB9LFxuICAgICAgcmVzdGFydEdhbWUoKSB7XG4gICAgICAgIHNjZW5lLnN0YXJ0TmV3UnVuKCk7XG4gICAgICB9LFxuICAgICAgZGVidWc6IHtcbiAgICAgICAgb3BlblNob3AoY29pbnMgPSAxNSkge1xuICAgICAgICAgIHNjZW5lLmNvaW5zID0gY29pbnM7XG4gICAgICAgICAgc2NlbmUucmVmcmVzaEh1ZFRleHRzKCk7XG4gICAgICAgICAgc2NlbmUub3BlblNob3AoKTtcbiAgICAgICAgfSxcbiAgICAgICAgdHJpZ2dlckdhbWVPdmVyKCkge1xuICAgICAgICAgIHNjZW5lLmhhbmRsZUdhbWVPdmVyKCk7XG4gICAgICAgIH0sXG4gICAgICAgIGp1bXBUb1JvdW5kKHJvdW5kOiBudW1iZXIsIGNvaW5zPzogbnVtYmVyKSB7XG4gICAgICAgICAgaWYgKHR5cGVvZiBjb2lucyA9PT0gJ251bWJlcicpIHNjZW5lLmNvaW5zID0gY29pbnM7XG4gICAgICAgICAgc2NlbmUuYmVnaW5Sb3VuZChNYXRoLm1heCgxLCBNYXRoLmZsb29yKHJvdW5kKSkpO1xuICAgICAgICB9LFxuICAgICAgICBvcGVuUGF5dGFibGUob3BlbiA9IHRydWUpIHtcbiAgICAgICAgICBpZiAoc2NlbmUucGF5dGFibGVPcGVuICE9PSBvcGVuKSB7XG4gICAgICAgICAgICBzY2VuZS50b2dnbGVQYXl0YWJsZSgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIC8vID09PT09PT09PT09PT09PT09PT09IEJPU1MgQkxJTkQgUlVMRVMgSEVMUEVSUyA9PT09PT09PT09PT09PT09PT09PVxuXG4gIHByaXZhdGUgZ2V0QmxpbmRJY29uSWQodHlwZTogQmxpbmRUeXBlKTogVWlJY29uSWQge1xuICAgIGlmICh0eXBlID09PSAnYm9zcycpIHJldHVybiAnYmxpbmRfYm9zcyc7XG4gICAgaWYgKHR5cGUgPT09ICdiaWcnKSByZXR1cm4gJ2JsaW5kX2JpZyc7XG4gICAgcmV0dXJuICdibGluZF9zbWFsbCc7XG4gIH1cblxuICBwcml2YXRlIGdldEJvc3NSdWxlSWNvbklkKHJ1bGU6IEJvc3NSdWxlRGVmKTogVWlJY29uSWQge1xuICAgIGlmIChydWxlLmRlYnVmZmVkU3VpdCA9PT0gJ2hlYXJ0cycpIHJldHVybiAnc3VpdF9oZWFydHMnO1xuICAgIGlmIChydWxlLmRlYnVmZmVkU3VpdCA9PT0gJ3NwYWRlcycpIHJldHVybiAnc3VpdF9zcGFkZXMnO1xuICAgIGlmIChydWxlLmRlYnVmZmVkU3VpdCA9PT0gJ2RpYW1vbmRzJykgcmV0dXJuICdzdWl0X2RpYW1vbmRzJztcbiAgICBpZiAocnVsZS5kZWJ1ZmZlZFN1aXQgPT09ICdjbHVicycpIHJldHVybiAnc3VpdF9jbHVicyc7XG4gICAgaWYgKHJ1bGUuaWQgPT09ICdub19kaXNjYXJkcycpIHJldHVybiAnZGlzY2FyZCc7XG4gICAgaWYgKHJ1bGUuaWQgPT09ICdmZXdlcl9wbGF5cycpIHJldHVybiAncGxheV9oYW5kJztcbiAgICBpZiAocnVsZS5pZCA9PT0gJ211c3RfcGxheV9maXZlJykgcmV0dXJuICdjYXJkc181JztcbiAgICByZXR1cm4gJ2Jhbic7XG4gIH1cblxuICBwcml2YXRlIGlzQ2FyZERlYnVmZmVkKGNhcmQ6IENhcmREYXRhKTogYm9vbGVhbiB7XG4gICAgY29uc3QgZGVidWZmU3VpdCA9IHRoaXMuY3VycmVudEJsaW5kLmJvc3NSdWxlPy5kZWJ1ZmZlZFN1aXQ7XG4gICAgcmV0dXJuIEJvb2xlYW4oZGVidWZmU3VpdCAmJiBjYXJkLnN1aXQgPT09IGRlYnVmZlN1aXQpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRQbGF5QmxvY2tlZFJlYXNvbihzZWxlY3RlZENhcmRzOiBDYXJkRGF0YVtdLCBldmFsUmVzOiBIYW5kRXZhbFJlc3VsdCB8IG51bGwpOiBzdHJpbmcgfCBudWxsIHtcbiAgICBpZiAoc2VsZWN0ZWRDYXJkcy5sZW5ndGggPT09IDApIHJldHVybiBudWxsO1xuICAgIGNvbnN0IHJ1bGUgPSB0aGlzLmN1cnJlbnRCbGluZC5ib3NzUnVsZTtcbiAgICBpZiAoIXJ1bGUpIHJldHVybiBudWxsO1xuXG4gICAgaWYgKHJ1bGUuaWQgPT09ICdtdXN0X3BsYXlfZml2ZScgJiYgdGhpcy5oYW5kLmxlbmd0aCA+PSA1ICYmIHNlbGVjdGVkQ2FyZHMubGVuZ3RoICE9PSA1KSB7XG4gICAgICByZXR1cm4gJ1x1NUZDNTVcdTVGMjAnO1xuICAgIH1cbiAgICBpZiAocnVsZS5pZCA9PT0gJ25vX3JlcGVhdF9oYW5kJyAmJiBldmFsUmVzICYmIHRoaXMudXNlZEhhbmRJZHNUaGlzUm91bmQuaGFzKGV2YWxSZXMuaGFuZElkKSkge1xuICAgICAgcmV0dXJuICdcdTc5ODFcdTkxQ0RcdTU5MEQnO1xuICAgIH1cbiAgICByZXR1cm4gbnVsbDtcbiAgfVxuXG4gIC8vID09PT09PT09PT09PT09PT09PT09IENPUkUgUlVOICYgUk9VTkQgTElGRUNZQ0xFID09PT09PT09PT09PT09PT09PT09XG5cbiAgcHVibGljIHN0YXJ0TmV3UnVuKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRNdXNpYygpO1xuICAgIHRoaXMuYXVkaW8ucGxheUNvaW4oKTtcblxuICAgIHRoaXMucm91bmQgPSAxO1xuICAgIHRoaXMuYm9zc1NjaGVkdWxlID0gY3JlYXRlQm9zc1NjaGVkdWxlKCk7XG4gICAgdGhpcy5lbmRsZXNzTW9kZSA9IGZhbHNlO1xuICAgIHRoaXMudG90YWxSdW5TY29yZSA9IDA7XG4gICAgdGhpcy5iZXN0SGFuZFNjb3JlID0gMDtcbiAgICB0aGlzLmlzTmV3SGlnaFNjb3JlID0gZmFsc2U7XG4gICAgdGhpcy5jb2lucyA9IDQ7XG4gICAgdGhpcy5vd25lZEpva2VycyA9IFtdO1xuICAgIHRoaXMuc2hvcE9mZmVycyA9IFtdO1xuICAgIHRoaXMuaW5zcGVjdGVkSm9rZXJVaWQgPSBudWxsO1xuICAgIHRoaXMucGF5dGFibGVPcGVuID0gZmFsc2U7XG4gICAgdGhpcy50b29sdGlwTGF5ZXIucmVtb3ZlQWxsKHRydWUpO1xuICAgIHRoaXMubW9kYWxMYXllci5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgdGhpcy5vdmVybGF5TGF5ZXIucmVtb3ZlQWxsKHRydWUpO1xuXG4gICAgdGhpcy5iZWdpblJvdW5kKDEpO1xuICB9XG5cbiAgcHJpdmF0ZSBiZWdpblJvdW5kKHJvdW5kTnVtOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnJvdW5kID0gcm91bmROdW07XG4gICAgdGhpcy5jdXJyZW50QmxpbmQgPSBnZXRCbGluZENvbmZpZyhyb3VuZE51bSwgdGhpcy5ib3NzU2NoZWR1bGUpO1xuICAgIHRoaXMudGFyZ2V0U2NvcmUgPSB0aGlzLmN1cnJlbnRCbGluZC50YXJnZXRTY29yZTtcbiAgICB0aGlzLnVzZWRIYW5kSWRzVGhpc1JvdW5kLmNsZWFyKCk7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5wbGF5c0xlZnQgPSB0aGlzLmN1cnJlbnRCbGluZC5ib3NzUnVsZT8uaWQgPT09ICdmZXdlcl9wbGF5cycgPyBCQVNFX1BMQVlTIC0gMSA6IEJBU0VfUExBWVM7XG4gICAgdGhpcy5kaXNjYXJkc0xlZnQgPSB0aGlzLmN1cnJlbnRCbGluZC5ib3NzUnVsZT8uaWQgPT09ICdub19kaXNjYXJkcycgPyAwIDogQkFTRV9ESVNDQVJEUztcbiAgICB0aGlzLnNlbGVjdGVkSWRzLmNsZWFyKCk7XG4gICAgdGhpcy5pc0FuaW1hdGluZyA9IGZhbHNlO1xuICAgIHRoaXMuc2NyZWVuU3RhdGUgPSAncGxheWluZyc7XG5cbiAgICB0aGlzLmRlY2sgPSBjcmVhdGVEZWNrKCk7XG4gICAgdGhpcy5kaXNjYXJkUGlsZSA9IFtdO1xuICAgIHRoaXMuaGFuZCA9IFtdO1xuICAgIHRoaXMuZHJhd1VwVG9GdWxsSGFuZCgpO1xuICAgIHRoaXMuYXBwbHlDdXJyZW50U29ydCgpO1xuXG4gICAgdGhpcy5vdmVybGF5TGF5ZXIucmVtb3ZlQWxsKHRydWUpO1xuICAgIHRoaXMubGF5b3V0QWxsKHRoaXMudmlld1csIHRoaXMudmlld0gpO1xuICAgIHRoaXMuYW5pbWF0ZUhhbmREZWFsKCk7XG5cbiAgICBpZiAodGhpcy5jdXJyZW50QmxpbmQuYm9zc1J1bGUpIHtcbiAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ0Jhbm5lcihcbiAgICAgICAgdGhpcy52aWV3VyAvIDIsXG4gICAgICAgIHRoaXMucGxheU1hdENlbnRlci55IC0gMTQsXG4gICAgICAgIGBCT1NTIFx1MDBCNyAke3RoaXMuY3VycmVudEJsaW5kLmJvc3NSdWxlLnNob3J0RGVzY31gLFxuICAgICAgICAnI0ZGNjZBOCcsXG4gICAgICAgIDIyXG4gICAgICApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1VwVG9GdWxsSGFuZCgpOiBudW1iZXIge1xuICAgIGxldCBkcmF3biA9IDA7XG4gICAgd2hpbGUgKHRoaXMuaGFuZC5sZW5ndGggPCBNQVhfSEFORF9TSVpFKSB7XG4gICAgICBpZiAodGhpcy5kZWNrLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICBpZiAodGhpcy5kaXNjYXJkUGlsZS5sZW5ndGggPT09IDApIGJyZWFrO1xuICAgICAgICB0aGlzLmRlY2sgPSBzaHVmZmxlRGVjayh0aGlzLmRpc2NhcmRQaWxlKTtcbiAgICAgICAgdGhpcy5kaXNjYXJkUGlsZSA9IFtdO1xuICAgICAgfVxuICAgICAgY29uc3QgbmV4dCA9IHRoaXMuZGVjay5wb3AoKTtcbiAgICAgIGlmICghbmV4dCkgYnJlYWs7XG4gICAgICB0aGlzLmhhbmQucHVzaChuZXh0KTtcbiAgICAgIGRyYXduKys7XG4gICAgfVxuICAgIHJldHVybiBkcmF3bjtcbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlDdXJyZW50U29ydCgpOiB2b2lkIHtcbiAgICB0aGlzLmhhbmQgPSB0aGlzLnNvcnRNb2RlID09PSAncmFuaycgPyBzb3J0Q2FyZHNCeVJhbmsodGhpcy5oYW5kKSA6IHNvcnRDYXJkc0J5U3VpdCh0aGlzLmhhbmQpO1xuICB9XG5cbiAgLy8gPT09PT09PT09PT09PT09PT09PT0gSU5URVJBQ1RJT05TOiBTRUxFQ1QsIFNPUlQsIFBMQVksIERJU0NBUkQgPT09PT09PT09PT09PT09PT09PT1cblxuICBwcml2YXRlIHRvZ2dsZUNhcmRTZWxlY3Rpb24oY2FyZElkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuaXNBbmltYXRpbmcgfHwgdGhpcy5wYXl0YWJsZU9wZW4pIHJldHVybjtcbiAgICBpZiAodGhpcy5pbnNwZWN0ZWRKb2tlclVpZCkge1xuICAgICAgdGhpcy5pbnNwZWN0ZWRKb2tlclVpZCA9IG51bGw7XG4gICAgICB0aGlzLnRvb2x0aXBMYXllci5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2VsZWN0ZWRJZHMuaGFzKGNhcmRJZCkpIHtcbiAgICAgIHRoaXMuc2VsZWN0ZWRJZHMuZGVsZXRlKGNhcmRJZCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZWxlY3QoZmFsc2UpO1xuICAgIH0gZWxzZSB7XG4gICAgICBpZiAodGhpcy5zZWxlY3RlZElkcy5zaXplID49IE1BWF9TRUxFQ1QpIHtcbiAgICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nQmFubmVyKHRoaXMudmlld1cgLyAyLCB0aGlzLmhhbmRDZW50ZXJZIC0gdGhpcy5oYW5kQ2FyZEggKiAwLjg1LCAnXHUyMjY0IDUnLCAnI0ZGRDE2NicpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICB0aGlzLnNlbGVjdGVkSWRzLmFkZChjYXJkSWQpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2VsZWN0KHRydWUpO1xuICAgIH1cblxuICAgIGZvciAoY29uc3QgY3Ygb2YgdGhpcy5jYXJkVmlld3MpIHtcbiAgICAgIGN2LnNldFNlbGVjdGVkKHRoaXMuc2VsZWN0ZWRJZHMuaGFzKGN2LmNhcmQuaWQpKTtcbiAgICB9XG4gICAgdGhpcy51cGRhdGVIYW5kUHJldmlld0FuZEJ1dHRvbnMoKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlU29ydChtb2RlOiAncmFuaycgfCAnc3VpdCcpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuaXNBbmltYXRpbmcpIHJldHVybjtcbiAgICB0aGlzLnNvcnRNb2RlID0gbW9kZTtcbiAgICB0aGlzLmFwcGx5Q3VycmVudFNvcnQoKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZWxlY3QodHJ1ZSk7XG4gICAgdGhpcy5yZWJ1aWxkSGFuZFZpZXdzKCk7XG4gICAgdGhpcy51cGRhdGVIYW5kUHJldmlld0FuZEJ1dHRvbnMoKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlRGlzY2FyZCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuaXNBbmltYXRpbmcpIHJldHVybjtcbiAgICBpZiAodGhpcy5kaXNjYXJkc0xlZnQgPD0gMCB8fCB0aGlzLnNlbGVjdGVkSWRzLnNpemUgPT09IDApIHJldHVybjtcblxuICAgIGNvbnN0IHRvRGlzY2FyZCA9IHRoaXMuaGFuZC5maWx0ZXIoKGMpID0+IHRoaXMuc2VsZWN0ZWRJZHMuaGFzKGMuaWQpKTtcbiAgICB0aGlzLmhhbmQgPSB0aGlzLmhhbmQuZmlsdGVyKChjKSA9PiAhdGhpcy5zZWxlY3RlZElkcy5oYXMoYy5pZCkpO1xuICAgIHRoaXMuZGlzY2FyZFBpbGUucHVzaCguLi50b0Rpc2NhcmQpO1xuICAgIHRoaXMuc2VsZWN0ZWRJZHMuY2xlYXIoKTtcbiAgICB0aGlzLmRpc2NhcmRzTGVmdC0tO1xuICAgIHRoaXMuYXVkaW8ucGxheVBsYXkoKTtcblxuICAgIHRoaXMuZHJhd1VwVG9GdWxsSGFuZCgpO1xuICAgIHRoaXMuYXBwbHlDdXJyZW50U29ydCgpO1xuICAgIHRoaXMucmVmcmVzaEh1ZFRleHRzKCk7XG4gICAgdGhpcy5yZWJ1aWxkSGFuZFZpZXdzKCk7XG4gICAgdGhpcy5hbmltYXRlSGFuZERlYWwoKTtcbiAgICB0aGlzLnVwZGF0ZUhhbmRQcmV2aWV3QW5kQnV0dG9ucygpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVQbGF5SGFuZCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuaXNBbmltYXRpbmcpIHJldHVybjtcbiAgICBpZiAodGhpcy5wbGF5c0xlZnQgPD0gMCB8fCB0aGlzLnNlbGVjdGVkSWRzLnNpemUgPT09IDApIHJldHVybjtcblxuICAgIGNvbnN0IHBsYXllZENhcmRzID0gdGhpcy5oYW5kLmZpbHRlcigoYykgPT4gdGhpcy5zZWxlY3RlZElkcy5oYXMoYy5pZCkpO1xuICAgIGNvbnN0IGhhbmRSZXN1bHQgPSBldmFsdWF0ZVBva2VySGFuZChwbGF5ZWRDYXJkcyk7XG4gICAgaWYgKCFoYW5kUmVzdWx0KSByZXR1cm47XG5cbiAgICBjb25zdCBibG9ja2VkUmVhc29uID0gdGhpcy5nZXRQbGF5QmxvY2tlZFJlYXNvbihwbGF5ZWRDYXJkcywgaGFuZFJlc3VsdCk7XG4gICAgaWYgKGJsb2NrZWRSZWFzb24pIHtcbiAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ0Jhbm5lcih0aGlzLnZpZXdXIC8gMiwgdGhpcy5oYW5kQ2VudGVyWSAtIHRoaXMuaGFuZENhcmRIICogMC44NSwgYmxvY2tlZFJlYXNvbiwgJyNGRjY2QTgnLCAxNyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5pc0FuaW1hdGluZyA9IHRydWU7XG4gICAgdGhpcy5wbGF5c0xlZnQtLTtcbiAgICB0aGlzLnVzZWRIYW5kSWRzVGhpc1JvdW5kLmFkZChoYW5kUmVzdWx0LmhhbmRJZCk7XG4gICAgdGhpcy5oYW5kID0gdGhpcy5oYW5kLmZpbHRlcigoYykgPT4gIXRoaXMuc2VsZWN0ZWRJZHMuaGFzKGMuaWQpKTtcbiAgICB0aGlzLnNlbGVjdGVkSWRzLmNsZWFyKCk7XG4gICAgdGhpcy51cGRhdGVIYW5kUHJldmlld0FuZEJ1dHRvbnMoKTtcbiAgICB0aGlzLnJlZnJlc2hIdWRUZXh0cygpO1xuICAgIHRoaXMuYXVkaW8ucGxheVBsYXkoKTtcblxuICAgIC8vIERpc3RpbmN0IGdvbGRlbiBnbG93IGZlZWRiYWNrIG9uIHRoZSBQbGF5IGJ1dHRvbiB3aGVuIGZpcmluZyBhIGhhbmRcbiAgICBpZiAodGhpcy5wbGF5QnRuPy5jb250YWluZXI/LmFjdGl2ZSkge1xuICAgICAgdGhpcy5zcGF3bkdsb3dSaW5nKFxuICAgICAgICB0aGlzLnBsYXlCdG4uY29udGFpbmVyLngsXG4gICAgICAgIHRoaXMucGxheUJ0bi5jb250YWluZXIueSxcbiAgICAgICAgdGhpcy5wbGF5QnRuLndpZHRoICsgMTQsXG4gICAgICAgIHRoaXMucGxheUJ0bi5oZWlnaHQgKyAxNCxcbiAgICAgICAgMTIsXG4gICAgICAgIE5FT05fR09MRCxcbiAgICAgICAgNDIwXG4gICAgICApO1xuICAgICAgdGhpcy5zcGF3bkdvbGRlblNwYXJrQnVyc3QodGhpcy5wbGF5QnRuLmNvbnRhaW5lci54LCB0aGlzLnBsYXlCdG4uY29udGFpbmVyLnksIDgpO1xuICAgIH1cblxuICAgIC8vIFJlbW92ZSBwbGF5ZWQgdmlld3MgZnJvbSBoYW5kVmlld3MgYW5kIGFuaW1hdGUgdGhlbSBvbnRvIHRoZSBjZW50ZXIgUGxheSBNYXRcbiAgICBjb25zdCBwbGF5ZWRWaWV3czogQ2FyZFZpZXdbXSA9IFtdO1xuICAgIGNvbnN0IHJlbWFpbmluZ1ZpZXdzOiBDYXJkVmlld1tdID0gW107XG4gICAgZm9yIChjb25zdCBjdiBvZiB0aGlzLmNhcmRWaWV3cykge1xuICAgICAgaWYgKHBsYXllZENhcmRzLnNvbWUoKHBjKSA9PiBwYy5pZCA9PT0gY3YuY2FyZC5pZCkpIHtcbiAgICAgICAgcGxheWVkVmlld3MucHVzaChjdik7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICByZW1haW5pbmdWaWV3cy5wdXNoKGN2KTtcbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy5jYXJkVmlld3MgPSByZW1haW5pbmdWaWV3cztcbiAgICB0aGlzLnJlcG9zaXRpb25IYW5kVmlld3ModHJ1ZSk7XG5cbiAgICBjb25zdCBtYXRDYXJkVyA9IE1hdGgubWluKHRoaXMuaGFuZENhcmRXICogMC45MiwgODYpO1xuICAgIGNvbnN0IG1hdENhcmRIID0gTWF0aC5yb3VuZChtYXRDYXJkVyAqIDEuNCk7XG4gICAgY29uc3Qgc3RlcFggPSBNYXRoLm1pbihtYXRDYXJkVyArIDE0LCAodGhpcy52aWV3VyAtIDQwKSAvIE1hdGgubWF4KDEsIHBsYXllZFZpZXdzLmxlbmd0aCkpO1xuICAgIGNvbnN0IHN0YXJ0WCA9IHRoaXMucGxheU1hdENlbnRlci54IC0gKChwbGF5ZWRWaWV3cy5sZW5ndGggLSAxKSAqIHN0ZXBYKSAvIDI7XG4gICAgY29uc3QgbWF0WSA9IHRoaXMucGxheU1hdENlbnRlci55O1xuXG4gICAgLy8gUmFkaWFudCBnb2xkZW4gaGFsbyAmIHNwYXJrbGUgYnVyc3Qgb24gdGhlIFBsYXkgTWF0IHdoZW4gY2FyZHMgbGF1bmNoXG4gICAgY29uc3QgbWF0U3BhblcgPSBNYXRoLm1pbih0aGlzLnZpZXdXIC0gNDgsIE1hdGgubWF4KDIwMCwgcGxheWVkVmlld3MubGVuZ3RoICogc3RlcFggKyA0MikpO1xuICAgIHRoaXMuc3Bhd25HbG93UmluZyh0aGlzLnBsYXlNYXRDZW50ZXIueCwgbWF0WSwgbWF0U3BhblcsIG1hdENhcmRIICsgMjgsIDE2LCBORU9OX0dPTEQsIDUyMCk7XG4gICAgdGhpcy5zcGF3bkdsb3dSaW5nKHRoaXMucGxheU1hdENlbnRlci54LCBtYXRZLCBtYXRTcGFuVyAtIDE0LCBtYXRDYXJkSCArIDE0LCAxNCwgTkVPTl9HT0xEX0JSSUdIVCwgMzgwKTtcbiAgICB0aGlzLnNwYXduR29sZGVuU3BhcmtCdXJzdCh0aGlzLnBsYXlNYXRDZW50ZXIueCwgbWF0WSwgMTIpO1xuXG4gICAgcGxheWVkVmlld3MuZm9yRWFjaCgocHYsIGlkeCkgPT4ge1xuICAgICAgcHYuY29udGFpbmVyLmRpc2FibGVJbnRlcmFjdGl2ZSgpO1xuICAgICAgdGhpcy5oYW5kTGF5ZXIuYnJpbmdUb1RvcChwdi5jb250YWluZXIpO1xuICAgICAgY29uc3QgaXNTY29yaW5nID0gaGFuZFJlc3VsdC5zY29yaW5nQ2FyZHMuc29tZSgoc2MpID0+IHNjLmlkID09PSBwdi5jYXJkLmlkKTtcbiAgICAgIGlmIChpc1Njb3JpbmcpIHtcbiAgICAgICAgcHYuZmxhc2hHbG93KE5FT05fR09MRCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBwdi5iZ0dsb3cuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB9XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBwdi5jb250YWluZXIsXG4gICAgICAgIHg6IHN0YXJ0WCArIGlkeCAqIHN0ZXBYLFxuICAgICAgICB5OiBpc1Njb3JpbmcgPyBtYXRZIC0gMTIgOiBtYXRZICsgOCxcbiAgICAgICAgYW5nbGU6IDAsXG4gICAgICAgIHNjYWxlWDogbWF0Q2FyZFcgLyBwdi53aWR0aCxcbiAgICAgICAgc2NhbGVZOiBtYXRDYXJkSCAvIHB2LmhlaWdodCxcbiAgICAgICAgYWxwaGE6IGlzU2NvcmluZyA/IDEgOiAwLjU1LFxuICAgICAgICBkdXJhdGlvbjogMjQwLFxuICAgICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICAgICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgICAgICAgIGlmIChpc1Njb3JpbmcgJiYgcHYuY29udGFpbmVyLmFjdGl2ZSkge1xuICAgICAgICAgICAgcHYuZmxhc2hHbG93KE5FT05fR09MRCk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnJ1blNjb3JpbmdTZXF1ZW5jZShwbGF5ZWRDYXJkcywgcGxheWVkVmlld3MsIGhhbmRSZXN1bHQpO1xuICB9XG5cbiAgcHJpdmF0ZSBydW5TY29yaW5nU2VxdWVuY2UocGxheWVkQ2FyZHM6IENhcmREYXRhW10sIHBsYXllZFZpZXdzOiBDYXJkVmlld1tdLCBoYW5kUmVzdWx0OiBIYW5kRXZhbFJlc3VsdCk6IHZvaWQge1xuICAgIGxldCBjaGlwcyA9IGhhbmRSZXN1bHQuYmFzZUNoaXBzO1xuICAgIGxldCBtdWx0ID0gaGFuZFJlc3VsdC5iYXNlTXVsdDtcbiAgICBjb25zdCBjdHggPSB7XG4gICAgICBoYW5kUmVzdWx0LFxuICAgICAgcGxheWVkQ2FyZHMsXG4gICAgICBjb2luczogdGhpcy5jb2lucyxcbiAgICAgIHJvdW5kOiB0aGlzLnJvdW5kLFxuICAgIH07XG5cbiAgICB0aGlzLnNldFByZXZpZXdDb3VudGVycyhoYW5kUmVzdWx0LmhhbmROYW1lLCBjaGlwcywgbXVsdCwgY2hpcHMgKiBtdWx0LCAnI0ZGRjhFNycsIGhhbmRSZXN1bHQuaWNvbklkKTtcbiAgICBpZiAodGhpcy5wcmV2aWV3SGFuZEljb24/LnNjZW5lICYmIHRoaXMucHJldmlld0hhbmRJY29uLnZpc2libGUpIHtcbiAgICAgIGNvbnN0IGJhc2VTY2FsZSA9IHRoaXMucHJldmlld0hhbmRJY29uU2l6ZSAvIDEyODtcbiAgICAgIHRoaXMudHdlZW5zLmtpbGxUd2VlbnNPZih0aGlzLnByZXZpZXdIYW5kSWNvbik7XG4gICAgICB0aGlzLnByZXZpZXdIYW5kSWNvbi5zZXRTY2FsZShiYXNlU2NhbGUpO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogdGhpcy5wcmV2aWV3SGFuZEljb24sXG4gICAgICAgIHNjYWxlWDogYmFzZVNjYWxlICogMS4yNCxcbiAgICAgICAgc2NhbGVZOiBiYXNlU2NhbGUgKiAxLjI0LFxuICAgICAgICBkdXJhdGlvbjogMTIwLFxuICAgICAgICB5b3lvOiB0cnVlLFxuICAgICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIEJ1aWxkIHNjb3JpbmcgY2FyZCBzZXF1ZW5jZSAoaW5jbHVkaW5nIEVjaG8gTWlycm9yIHJldHJpZ2dlciBvbiBmaXJzdCBzY29yaW5nIGNhcmQpXG4gICAgY29uc3QgaGFzTWlycm9yID0gdGhpcy5vd25lZEpva2Vycy5zb21lKChqKSA9PiBqLmRlZi5yZXRyaWdnZXJGaXJzdENhcmQpO1xuICAgIGNvbnN0IHNjb3JpbmdRdWV1ZTogQXJyYXk8eyBjYXJkOiBDYXJkRGF0YTsgdmlldz86IENhcmRWaWV3OyBpc1JldHJpZ2dlcjogYm9vbGVhbiB9PiA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgaGFuZFJlc3VsdC5zY29yaW5nQ2FyZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHNjID0gaGFuZFJlc3VsdC5zY29yaW5nQ2FyZHNbaV07XG4gICAgICBjb25zdCB2aWV3ID0gcGxheWVkVmlld3MuZmluZCgodikgPT4gdi5jYXJkLmlkID09PSBzYy5pZCk7XG4gICAgICBzY29yaW5nUXVldWUucHVzaCh7IGNhcmQ6IHNjLCB2aWV3LCBpc1JldHJpZ2dlcjogZmFsc2UgfSk7XG4gICAgICBpZiAoaSA9PT0gMCAmJiBoYXNNaXJyb3IpIHtcbiAgICAgICAgc2NvcmluZ1F1ZXVlLnB1c2goeyBjYXJkOiBzYywgdmlldywgaXNSZXRyaWdnZXI6IHRydWUgfSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgbGV0IGRlbGF5TXMgPSAyODA7XG4gICAgbGV0IGNoaXBTdGVwID0gMDtcbiAgICBsZXQgbXVsdFN0ZXAgPSAwO1xuXG4gICAgLy8gMS4gU2NvcmUgZWFjaCBzY29yaW5nIGNhcmRcbiAgICBmb3IgKGNvbnN0IGVudHJ5IG9mIHNjb3JpbmdRdWV1ZSkge1xuICAgICAgY29uc3Qgc2NoZWR1bGVkRGVsYXkgPSBkZWxheU1zO1xuICAgICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKHNjaGVkdWxlZERlbGF5LCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlblN0YXRlICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgICAgY29uc3QgZGVidWZmZWQgPSB0aGlzLmlzQ2FyZERlYnVmZmVkKGVudHJ5LmNhcmQpO1xuXG4gICAgICAgIGlmIChkZWJ1ZmZlZCkge1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheVNlbGVjdChmYWxzZSk7XG4gICAgICAgICAgaWYgKGVudHJ5LnZpZXcpIHtcbiAgICAgICAgICAgIGVudHJ5LnZpZXcuZmxhc2hHbG93KE5FT05fUElOSyk7XG4gICAgICAgICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICAgICAgICB0YXJnZXRzOiBlbnRyeS52aWV3LmNvbnRhaW5lcixcbiAgICAgICAgICAgICAgeTogZW50cnkudmlldy5jb250YWluZXIueSAtIDYsXG4gICAgICAgICAgICAgIGR1cmF0aW9uOiA4MCxcbiAgICAgICAgICAgICAgeW95bzogdHJ1ZSxcbiAgICAgICAgICAgICAgZWFzZTogJ1F1YWQuZWFzZU91dCcsXG4gICAgICAgICAgICB9KTtcbiAgICAgICAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ0Jhbm5lcihcbiAgICAgICAgICAgICAgZW50cnkudmlldy5jb250YWluZXIueCxcbiAgICAgICAgICAgICAgZW50cnkudmlldy5jb250YWluZXIueSAtIGVudHJ5LnZpZXcuaGVpZ2h0ICogMC41NSxcbiAgICAgICAgICAgICAgJ1x1MDBENzAnLFxuICAgICAgICAgICAgICAnI0ZGNjZBOCcsXG4gICAgICAgICAgICAgIDE2XG4gICAgICAgICAgICApO1xuICAgICAgICAgIH1cbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cblxuICAgICAgICBjaGlwcyArPSBlbnRyeS5jYXJkLmNoaXBzO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlDaGlwKGNoaXBTdGVwKyspO1xuICAgICAgICBpZiAoZW50cnkudmlldykge1xuICAgICAgICAgIGNvbnN0IGdsb3dDb2wgPSBlbnRyeS5pc1JldHJpZ2dlciA/IE5FT05fUElOSyA6IE5FT05fR09MRDtcbiAgICAgICAgICBlbnRyeS52aWV3LmZsYXNoR2xvdyhnbG93Q29sKTtcbiAgICAgICAgICB0aGlzLnNwYXduR2xvd1JpbmcoXG4gICAgICAgICAgICBlbnRyeS52aWV3LmNvbnRhaW5lci54LFxuICAgICAgICAgICAgZW50cnkudmlldy5jb250YWluZXIueSxcbiAgICAgICAgICAgIGVudHJ5LnZpZXcud2lkdGggKiBlbnRyeS52aWV3LmNvbnRhaW5lci5zY2FsZVggKyAxMixcbiAgICAgICAgICAgIGVudHJ5LnZpZXcuaGVpZ2h0ICogZW50cnkudmlldy5jb250YWluZXIuc2NhbGVZICsgMTIsXG4gICAgICAgICAgICAxMCxcbiAgICAgICAgICAgIGdsb3dDb2wsXG4gICAgICAgICAgICAzNjBcbiAgICAgICAgICApO1xuICAgICAgICAgIHRoaXMuc3Bhd25Hb2xkZW5TcGFya0J1cnN0KGVudHJ5LnZpZXcuY29udGFpbmVyLngsIGVudHJ5LnZpZXcuY29udGFpbmVyLnkgLSA4LCA2KTtcbiAgICAgICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICAgICAgdGFyZ2V0czogZW50cnkudmlldy5jb250YWluZXIsXG4gICAgICAgICAgICB5OiBlbnRyeS52aWV3LmNvbnRhaW5lci55IC0gMTUsXG4gICAgICAgICAgICBkdXJhdGlvbjogOTUsXG4gICAgICAgICAgICB5b3lvOiB0cnVlLFxuICAgICAgICAgICAgZWFzZTogJ1F1YWQuZWFzZU91dCcsXG4gICAgICAgICAgfSk7XG4gICAgICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nQmFubmVyKFxuICAgICAgICAgICAgZW50cnkudmlldy5jb250YWluZXIueCxcbiAgICAgICAgICAgIGVudHJ5LnZpZXcuY29udGFpbmVyLnkgLSBlbnRyeS52aWV3LmhlaWdodCAqIDAuNTUsXG4gICAgICAgICAgICBlbnRyeS5pc1JldHJpZ2dlciA/IGBcdTAwRDcyICske2VudHJ5LmNhcmQuY2hpcHN9YCA6IGArJHtlbnRyeS5jYXJkLmNoaXBzfWAsXG4gICAgICAgICAgICBlbnRyeS5pc1JldHJpZ2dlciA/ICcjRkY2NkE4JyA6ICcjRkZFNDg0J1xuICAgICAgICAgICk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5wdWxzZUJhZGdlKHRoaXMuY2hpcHNCYWRnZUNvbnRhaW5lciwgTkVPTl9HT0xEKTtcblxuICAgICAgICAvLyBUcmlnZ2VyIEVjaG8gTWlycm9yIHZpc3VhbCB3aGVuIHJldHJpZ2dlcmluZ1xuICAgICAgICBpZiAoZW50cnkuaXNSZXRyaWdnZXIpIHtcbiAgICAgICAgICBjb25zdCBtaXJyb3JKb2tlciA9IHRoaXMub3duZWRKb2tlcnMuZmluZCgoaikgPT4gai5kZWYucmV0cmlnZ2VyRmlyc3RDYXJkKTtcbiAgICAgICAgICBpZiAobWlycm9ySm9rZXIpIHRoaXMucHVsc2VPd25lZEpva2VyKG1pcnJvckpva2VyLnVpZCwgJ1x1MDBENzInLCAnI0ZGNjZBOCcpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gUGVyLWNhcmQgSm9rZXIgdHJpZ2dlcnNcbiAgICAgICAgZm9yIChjb25zdCBvaiBvZiB0aGlzLm93bmVkSm9rZXJzKSB7XG4gICAgICAgICAgaWYgKCFvai5kZWYub25DYXJkU2NvcmUpIGNvbnRpbnVlO1xuICAgICAgICAgIGNvbnN0IHJlcyA9IG9qLmRlZi5vbkNhcmRTY29yZShlbnRyeS5jYXJkLCBjdHgpO1xuICAgICAgICAgIGlmIChyZXMpIHtcbiAgICAgICAgICAgIGlmIChyZXMuYWRkQ2hpcHMpIGNoaXBzICs9IHJlcy5hZGRDaGlwcztcbiAgICAgICAgICAgIGlmIChyZXMuYWRkTXVsdCkgbXVsdCArPSByZXMuYWRkTXVsdDtcbiAgICAgICAgICAgIGlmIChyZXMubXVsTXVsdCkgbXVsdCA9IE51bWJlcigobXVsdCAqIHJlcy5tdWxNdWx0KS50b0ZpeGVkKDIpKTtcbiAgICAgICAgICAgIHRoaXMuYXVkaW8ucGxheU11bHQobXVsdFN0ZXArKyk7XG4gICAgICAgICAgICB0aGlzLnB1bHNlT3duZWRKb2tlcihvai51aWQsIHJlcy5sYWJlbCA/PyAnJywgJyNGRkQxNjYnKTtcbiAgICAgICAgICAgIGlmIChyZXMuYWRkTXVsdCB8fCByZXMubXVsTXVsdCkge1xuICAgICAgICAgICAgICB0aGlzLnB1bHNlQmFkZ2UodGhpcy5tdWx0QmFkZ2VDb250YWluZXIsIHJlcy5tdWxNdWx0ID8gTkVPTl9QSU5LIDogTkVPTl9HT0xEKTtcbiAgICAgICAgICAgIH0gZWxzZSBpZiAocmVzLmFkZENoaXBzKSB7XG4gICAgICAgICAgICAgIHRoaXMucHVsc2VCYWRnZSh0aGlzLmNoaXBzQmFkZ2VDb250YWluZXIsIE5FT05fQ1lBTik7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgdGhpcy5zZXRQcmV2aWV3Q291bnRlcnMoaGFuZFJlc3VsdC5oYW5kTmFtZSwgY2hpcHMsIG11bHQsIE1hdGgucm91bmQoY2hpcHMgKiBtdWx0KSwgJyNGRkY4RTcnLCBoYW5kUmVzdWx0Lmljb25JZCk7XG4gICAgICB9KTtcbiAgICAgIGRlbGF5TXMgKz0gMTgwO1xuICAgIH1cblxuICAgIC8vIDIuIEhhbmQtbGV2ZWwgSm9rZXIgdHJpZ2dlcnNcbiAgICBmb3IgKGNvbnN0IG9qIG9mIHRoaXMub3duZWRKb2tlcnMpIHtcbiAgICAgIGlmICghb2ouZGVmLm9uSGFuZFNjb3JlKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IHJlcyA9IG9qLmRlZi5vbkhhbmRTY29yZShjdHgpO1xuICAgICAgaWYgKCFyZXMpIGNvbnRpbnVlO1xuICAgICAgY29uc3Qgc2NoZWR1bGVkRGVsYXkgPSBkZWxheU1zO1xuICAgICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKHNjaGVkdWxlZERlbGF5LCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlblN0YXRlICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgICAgaWYgKHJlcy5hZGRDaGlwcykgY2hpcHMgKz0gcmVzLmFkZENoaXBzO1xuICAgICAgICBpZiAocmVzLmFkZE11bHQpIG11bHQgKz0gcmVzLmFkZE11bHQ7XG4gICAgICAgIGlmIChyZXMubXVsTXVsdCkgbXVsdCA9IE51bWJlcigobXVsdCAqIHJlcy5tdWxNdWx0KS50b0ZpeGVkKDIpKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5TXVsdChtdWx0U3RlcCsrKTtcbiAgICAgICAgdGhpcy5wdWxzZU93bmVkSm9rZXIob2oudWlkLCByZXMubGFiZWwgPz8gJycsIHJlcy5tdWxNdWx0ID8gJyNGRjREOTQnIDogJyNGRkQxNjYnKTtcbiAgICAgICAgaWYgKHJlcy5hZGRNdWx0IHx8IHJlcy5tdWxNdWx0KSB7XG4gICAgICAgICAgdGhpcy5wdWxzZUJhZGdlKHRoaXMubXVsdEJhZGdlQ29udGFpbmVyLCByZXMubXVsTXVsdCA/IE5FT05fUElOSyA6IE5FT05fR09MRCk7XG4gICAgICAgIH0gZWxzZSBpZiAocmVzLmFkZENoaXBzKSB7XG4gICAgICAgICAgdGhpcy5wdWxzZUJhZGdlKHRoaXMuY2hpcHNCYWRnZUNvbnRhaW5lciwgTkVPTl9DWUFOKTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnNldFByZXZpZXdDb3VudGVycyhoYW5kUmVzdWx0LmhhbmROYW1lLCBjaGlwcywgbXVsdCwgTWF0aC5yb3VuZChjaGlwcyAqIG11bHQpLCAnI0ZGRjhFNycsIGhhbmRSZXN1bHQuaWNvbklkKTtcbiAgICAgIH0pO1xuICAgICAgZGVsYXlNcyArPSAyMDA7XG4gICAgfVxuXG4gICAgLy8gMy4gRmluYWwgaGFuZCBzY29yZSB0YWxseSB3aXRoIHJhZGlhbnQgZ29sZGVuIGdsb3cgYnVyc3QgJiBoYW5kIGljb24gc2V0dGxlbWVudCBiYWRnZVxuICAgIHRoaXMudGltZS5kZWxheWVkQ2FsbChkZWxheU1zICsgODAsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlblN0YXRlICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIGNvbnN0IGdhaW5lZCA9IE1hdGgucm91bmQoY2hpcHMgKiBtdWx0KTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gZ2FpbmVkO1xuICAgICAgdGhpcy50b3RhbFJ1blNjb3JlICs9IGdhaW5lZDtcbiAgICAgIHRoaXMuYmVzdEhhbmRTY29yZSA9IE1hdGgubWF4KHRoaXMuYmVzdEhhbmRTY29yZSwgZ2FpbmVkKTtcbiAgICAgIGlmICh0aGlzLnRvdGFsUnVuU2NvcmUgPiB0aGlzLmhpZ2hTY29yZSkge1xuICAgICAgICB0aGlzLmhpZ2hTY29yZSA9IHRoaXMudG90YWxSdW5TY29yZTtcbiAgICAgICAgdGhpcy5pc05ld0hpZ2hTY29yZSA9IHRydWU7XG4gICAgICAgIHZvaWQgc2F2ZUhpZ2hTY29yZSh0aGlzLmhpZ2hTY29yZSk7XG4gICAgICB9XG5cbiAgICAgIHRoaXMuYXVkaW8ucGxheUNvaW4oKTtcbiAgICAgIHRoaXMuc3Bhd25HbG93UmluZyhcbiAgICAgICAgdGhpcy5jb25zb2xlQm91bmRzLngsXG4gICAgICAgIHRoaXMuY29uc29sZUJvdW5kcy55LFxuICAgICAgICB0aGlzLmNvbnNvbGVCb3VuZHMudyArIDE0LFxuICAgICAgICB0aGlzLmNvbnNvbGVCb3VuZHMuaCArIDE0LFxuICAgICAgICAxNCxcbiAgICAgICAgTkVPTl9HT0xELFxuICAgICAgICA1MjBcbiAgICAgICk7XG4gICAgICB0aGlzLnNwYXduR2xvd1JpbmcodGhpcy5wbGF5TWF0Q2VudGVyLngsIHRoaXMucGxheU1hdENlbnRlci55LCAyMzAsIDEwMiwgMjAsIE5FT05fR09MRCwgNTIwKTtcbiAgICAgIHRoaXMuc3Bhd25HbG93UmluZyh0aGlzLnBsYXlNYXRDZW50ZXIueCwgdGhpcy5wbGF5TWF0Q2VudGVyLnksIDE5MCwgODIsIDE4LCBORU9OX0dPTERfQlJJR0hULCAzODApO1xuICAgICAgdGhpcy5zcGF3bkdvbGRlblNwYXJrQnVyc3QodGhpcy5wbGF5TWF0Q2VudGVyLngsIHRoaXMucGxheU1hdENlbnRlci55LCAxNik7XG4gICAgICB0aGlzLnNwYXduSGFuZFNldHRsZW1lbnRCYW5uZXIoXG4gICAgICAgIHRoaXMucGxheU1hdENlbnRlci54LFxuICAgICAgICB0aGlzLnBsYXlNYXRDZW50ZXIueSAtIDEyLFxuICAgICAgICBoYW5kUmVzdWx0Lmljb25JZCxcbiAgICAgICAgaGFuZFJlc3VsdC5oYW5kTmFtZSxcbiAgICAgICAgZ2FpbmVkXG4gICAgICApO1xuICAgICAgdGhpcy5yZWZyZXNoSHVkVGV4dHMoKTtcbiAgICAgIHRoaXMucHVsc2VIdWRTY29yZSgpO1xuXG4gICAgICAvLyBDbGVhciBwbGF5ZWQgY2FyZHMgaW50byBkaXNjYXJkIHBpbGVcbiAgICAgIHRoaXMudGltZS5kZWxheWVkQ2FsbCgzNDAsICgpID0+IHtcbiAgICAgICAgZm9yIChjb25zdCBwdiBvZiBwbGF5ZWRWaWV3cykge1xuICAgICAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgICAgICB0YXJnZXRzOiBwdi5jb250YWluZXIsXG4gICAgICAgICAgICBhbHBoYTogMCxcbiAgICAgICAgICAgIHk6IHB2LmNvbnRhaW5lci55IC0gMzAsXG4gICAgICAgICAgICBkdXJhdGlvbjogMTgwLFxuICAgICAgICAgICAgb25Db21wbGV0ZTogKCkgPT4gcHYuZGVzdHJveSgpLFxuICAgICAgICAgIH0pO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMuZGlzY2FyZFBpbGUucHVzaCguLi5wbGF5ZWRDYXJkcyk7XG5cbiAgICAgICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDIxMCwgKCkgPT4ge1xuICAgICAgICAgIGlmICh0aGlzLnNjb3JlID49IHRoaXMudGFyZ2V0U2NvcmUpIHtcbiAgICAgICAgICAgIHRoaXMuaGFuZGxlUm91bmRXb24oKTtcbiAgICAgICAgICB9IGVsc2UgaWYgKHRoaXMucGxheXNMZWZ0IDw9IDApIHtcbiAgICAgICAgICAgIHRoaXMuaGFuZGxlR2FtZU92ZXIoKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgdGhpcy5kcmF3VXBUb0Z1bGxIYW5kKCk7XG4gICAgICAgICAgICB0aGlzLmFwcGx5Q3VycmVudFNvcnQoKTtcbiAgICAgICAgICAgIHRoaXMuaXNBbmltYXRpbmcgPSBmYWxzZTtcbiAgICAgICAgICAgIHRoaXMucmVmcmVzaEh1ZFRleHRzKCk7XG4gICAgICAgICAgICB0aGlzLnJlYnVpbGRIYW5kVmlld3MoKTtcbiAgICAgICAgICAgIHRoaXMuYW5pbWF0ZUhhbmREZWFsKCk7XG4gICAgICAgICAgICB0aGlzLnVwZGF0ZUhhbmRQcmV2aWV3QW5kQnV0dG9ucygpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG4gICAgICB9KTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUm91bmRXb24oKTogdm9pZCB7XG4gICAgdGhpcy5pc0FuaW1hdGluZyA9IGZhbHNlO1xuICAgIGNvbnN0IGJhc2VSZXdhcmQgPSB0aGlzLmN1cnJlbnRCbGluZC5iYXNlUmV3YXJkO1xuICAgIGNvbnN0IHBsYXlzQm9udXMgPSB0aGlzLnBsYXlzTGVmdDtcbiAgICBjb25zdCBpbnRlcmVzdCA9IE1hdGgubWluKDUsIE1hdGguZmxvb3IodGhpcy5jb2lucyAvIDUpKTtcbiAgICBjb25zdCBqb2tlckJvbnVzID0gdGhpcy5vd25lZEpva2Vycy5yZWR1Y2UoKGFjYywgaikgPT4gYWNjICsgKGouZGVmLnJvdW5kRW5kQ29pbnMgPz8gMCksIDApO1xuICAgIGNvbnN0IHRvdGFsRWFybmVkID0gYmFzZVJld2FyZCArIHBsYXlzQm9udXMgKyBpbnRlcmVzdCArIGpva2VyQm9udXM7XG4gICAgdGhpcy5jb2lucyArPSB0b3RhbEVhcm5lZDtcbiAgICB0aGlzLnJlZnJlc2hIdWRUZXh0cygpO1xuICAgIHRoaXMuYXVkaW8ucGxheVdpbigpO1xuXG4gICAgY29uc3QgY2xlYXJlZEZpbmFsQm9zcyA9XG4gICAgICAhdGhpcy5lbmRsZXNzTW9kZSAmJiB0aGlzLmN1cnJlbnRCbGluZC5hbnRlID09PSBNQVhfQU5URVMgJiYgdGhpcy5jdXJyZW50QmxpbmQuYmxpbmRUeXBlID09PSAnYm9zcyc7XG5cbiAgICAvLyBDZWxlYnJhdG9yeSBpY29uLWZpcnN0IG5lb24gY2FzaW5vIHNldHRsZW1lbnQgYmFubmVyXG4gICAgY29uc3QgYmFubmVyID0gdGhpcy5hZGQuY29udGFpbmVyKHRoaXMudmlld1cgLyAyLCB0aGlzLnZpZXdIICogMC40NCk7XG4gICAgY29uc3QgYncgPSBNYXRoLm1pbig0MjAsIHRoaXMudmlld1cgLSAzNik7XG4gICAgY29uc3QgYmggPSAxMzI7XG4gICAgY29uc3QgYmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuZHJhd05lb25QYW5lbChiZywgLWJ3IC8gMiwgLWJoIC8gMiwgYncsIGJoLCAxNiwgTkVPTl9HT0xELCBORU9OX0NZQU4pO1xuICAgIGJhbm5lci5hZGQoYmcpO1xuXG4gICAgY29uc3QgYW50ZVR4dCA9IHRoaXMuZW5kbGVzc01vZGUgPyBgXHUyMjFFJHt0aGlzLmN1cnJlbnRCbGluZC5hbnRlfWAgOiBgJHt0aGlzLmN1cnJlbnRCbGluZC5hbnRlfS8ke01BWF9BTlRFU31gO1xuICAgIGNvbnN0IHRvcFkgPSAtMjY7XG4gICAgY29uc3QgdEljb24gPSBjcmVhdGVVaUljb25JbWFnZSh0aGlzLCAndHJvcGh5JywgLTY2LCB0b3BZLCAyOCk7XG4gICAgY29uc3QgdExibCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgtNDQsIHRvcFksICdcdThGQzdcdTUxNzMnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRkFNSUxZLFxuICAgICAgICBmb250U2l6ZTogJzI0cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjRkZEMTY2JyxcbiAgICAgICAgc2hhZG93OiB7IG9mZnNldFg6IDAsIG9mZnNldFk6IDIsIGNvbG9yOiAnIzAwMDAwMCcsIGJsdXI6IDYsIGZpbGw6IHRydWUgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSlcbiAgICAgIC5zZXRSZXNvbHV0aW9uKFRFWFRfUkVTKTtcbiAgICBjb25zdCBiSWNvbiA9IGNyZWF0ZVVpSWNvbkltYWdlKHRoaXMsIHRoaXMuZ2V0QmxpbmRJY29uSWQodGhpcy5jdXJyZW50QmxpbmQuYmxpbmRUeXBlKSwgMjYsIHRvcFksIDI0KTtcbiAgICBjb25zdCBiTGJsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDQ0LCB0b3BZLCBhbnRlVHh0LCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRkFNSUxZLFxuICAgICAgICBmb250U2l6ZTogJzIwcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6IHRoaXMuZ2V0QmxpbmRMYWJlbENvbG9yKCksXG4gICAgICAgIHNoYWRvdzogeyBvZmZzZXRYOiAwLCBvZmZzZXRZOiAyLCBjb2xvcjogJyMwMDAwMDAnLCBibHVyOiA0LCBmaWxsOiB0cnVlIH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpXG4gICAgICAuc2V0UmVzb2x1dGlvbihURVhUX1JFUyk7XG4gICAgYmFubmVyLmFkZChbdEljb24sIHRMYmwsIGJJY29uLCBiTGJsXSk7XG5cbiAgICAvLyBCb3R0b20gcm93OiB0b3RhbCBjb2luIHJld2FyZCArIGNvbXBhY3QgaWNvbiBicmVha2Rvd24gcGlsbHNcbiAgICBjb25zdCBwaWxsczogQXJyYXk8eyBpY29uOiBVaUljb25JZDsgdmFsOiBzdHJpbmc7IGNvbG9yOiBzdHJpbmcgfT4gPSBbXG4gICAgICB7IGljb246ICdjb2luJywgdmFsOiBgKyR7dG90YWxFYXJuZWR9YCwgY29sb3I6ICcjRkZEMTY2JyB9LFxuICAgICAgeyBpY29uOiB0aGlzLmdldEJsaW5kSWNvbklkKHRoaXMuY3VycmVudEJsaW5kLmJsaW5kVHlwZSksIHZhbDogYCske2Jhc2VSZXdhcmR9YCwgY29sb3I6ICcjNENGNkZGJyB9LFxuICAgICAgeyBpY29uOiAncGxheV9oYW5kJywgdmFsOiBgKyR7cGxheXNCb251c31gLCBjb2xvcjogJyM0Q0Y2RkYnIH0sXG4gICAgXTtcbiAgICBpZiAoaW50ZXJlc3QgPiAwKSBwaWxscy5wdXNoKHsgaWNvbjogJ3Njb3JlJywgdmFsOiBgKyR7aW50ZXJlc3R9YCwgY29sb3I6ICcjRkZFNDg0JyB9KTtcbiAgICBpZiAoam9rZXJCb251cyA+IDApIHBpbGxzLnB1c2goeyBpY29uOiAnam9rZXJfc2xvdCcsIHZhbDogYCske2pva2VyQm9udXN9YCwgY29sb3I6ICcjRkY2NkE4JyB9KTtcblxuICAgIGNvbnN0IHBpbGxXID0gTWF0aC5taW4oNzIsIE1hdGguZmxvb3IoKGJ3IC0gMjggLSAocGlsbHMubGVuZ3RoIC0gMSkgKiA2KSAvIHBpbGxzLmxlbmd0aCkpO1xuICAgIGNvbnN0IHBpbGxIID0gMzQ7XG4gICAgY29uc3QgdG90YWxQaWxsc1cgPSBwaWxscy5sZW5ndGggKiBwaWxsVyArIChwaWxscy5sZW5ndGggLSAxKSAqIDY7XG4gICAgY29uc3QgcFN0YXJ0WCA9IC10b3RhbFBpbGxzVyAvIDIgKyBwaWxsVyAvIDI7XG4gICAgY29uc3QgYm90WSA9IDI0O1xuXG4gICAgcGlsbHMuZm9yRWFjaCgocCwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBweCA9IHBTdGFydFggKyBpZHggKiAocGlsbFcgKyA2KTtcbiAgICAgIGNvbnN0IHBnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIHBnLmZpbGxTdHlsZShpZHggPT09IDAgPyAweDJhMWYwOCA6IDB4MGQxNDI4LCAwLjk2KTtcbiAgICAgIHBnLmZpbGxSb3VuZGVkUmVjdChweCAtIHBpbGxXIC8gMiwgYm90WSAtIHBpbGxIIC8gMiwgcGlsbFcsIHBpbGxILCA3KTtcbiAgICAgIHBnLmxpbmVTdHlsZSgxLjQsIGlkeCA9PT0gMCA/IE5FT05fR09MRCA6IE5FT05fQ1lBTiwgaWR4ID09PSAwID8gMC45MiA6IDAuNjUpO1xuICAgICAgcGcuc3Ryb2tlUm91bmRlZFJlY3QocHggLSBwaWxsVyAvIDIsIGJvdFkgLSBwaWxsSCAvIDIsIHBpbGxXLCBwaWxsSCwgNyk7XG4gICAgICBjb25zdCBpYyA9IGNyZWF0ZVVpSWNvbkltYWdlKHRoaXMsIHAuaWNvbiwgcHggLSBwaWxsVyAqIDAuMjIsIGJvdFksIDE4KTtcbiAgICAgIGNvbnN0IHR4ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQocHggKyBwaWxsVyAqIDAuMTQsIGJvdFksIHAudmFsLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogRk9OVF9GQU1JTFksXG4gICAgICAgICAgZm9udFNpemU6IGlkeCA9PT0gMCA/ICcxNnB4JyA6ICcxNHB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogcC5jb2xvcixcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAgIC5zZXRSZXNvbHV0aW9uKFRFWFRfUkVTKTtcbiAgICAgIGJhbm5lci5hZGQoW3BnLCBpYywgdHhdKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZnhMYXllci5hZGQoYmFubmVyKTtcbiAgICB0aGlzLnNwYXduR29sZGVuU3BhcmtCdXJzdCh0aGlzLnZpZXdXIC8gMiwgdGhpcy52aWV3SCAqIDAuNDQsIDE4KTtcbiAgICBiYW5uZXIuc2V0U2NhbGUoMC43NSk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IGJhbm5lcixcbiAgICAgIHNjYWxlOiAxLFxuICAgICAgZHVyYXRpb246IDI0MCxcbiAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgIH0pO1xuXG4gICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDExNTAsICgpID0+IHtcbiAgICAgIGJhbm5lci5kZXN0cm95KHRydWUpO1xuICAgICAgaWYgKGNsZWFyZWRGaW5hbEJvc3MpIHtcbiAgICAgICAgdGhpcy5oYW5kbGVWaWN0b3J5KCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLm9wZW5TaG9wKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVZpY3RvcnkoKTogdm9pZCB7XG4gICAgdGhpcy5pc0FuaW1hdGluZyA9IGZhbHNlO1xuICAgIHRoaXMuc2NyZWVuU3RhdGUgPSAndmljdG9yeSc7XG4gICAgdGhpcy5zZWxlY3RlZElkcy5jbGVhcigpO1xuICAgIHRoaXMuY2xlYXJDYXJkVmlld3MoKTtcbiAgICBpZiAodGhpcy50b3RhbFJ1blNjb3JlID4gdGhpcy5oaWdoU2NvcmUpIHtcbiAgICAgIHRoaXMuaGlnaFNjb3JlID0gdGhpcy50b3RhbFJ1blNjb3JlO1xuICAgICAgdGhpcy5pc05ld0hpZ2hTY29yZSA9IHRydWU7XG4gICAgICB2b2lkIHNhdmVIaWdoU2NvcmUodGhpcy5oaWdoU2NvcmUpO1xuICAgIH1cbiAgICB0aGlzLnJlZnJlc2hIdWRUZXh0cygpO1xuICAgIHRoaXMucmVuZGVyVmljdG9yeU92ZXJsYXkoKTtcbiAgfVxuXG4gIHByaXZhdGUgb3BlblNob3AoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW5TdGF0ZSA9ICdzaG9wJztcbiAgICB0aGlzLnNlbGVjdGVkSWRzLmNsZWFyKCk7XG4gICAgdGhpcy5jbGVhckNhcmRWaWV3cygpO1xuICAgIGNvbnN0IG93bmVkSWRzID0gbmV3IFNldCh0aGlzLm93bmVkSm9rZXJzLm1hcCgoaikgPT4gai5kZWYuaWQpKTtcbiAgICB0aGlzLnNob3BPZmZlcnMgPSBwaWNrU2hvcEpva2Vycyhvd25lZElkcywgMykubWFwKChkZWYpID0+ICh7IGRlZiwgc29sZDogZmFsc2UgfSkpO1xuICAgIHRoaXMubGF5b3V0QWxsKHRoaXMudmlld1csIHRoaXMudmlld0gpO1xuICAgIHRoaXMucmVuZGVyU2hvcE92ZXJsYXkoKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlR2FtZU92ZXIoKTogdm9pZCB7XG4gICAgdGhpcy5pc0FuaW1hdGluZyA9IGZhbHNlO1xuICAgIHRoaXMuc2NyZWVuU3RhdGUgPSAnZ2FtZW92ZXInO1xuICAgIHRoaXMuYXVkaW8ucGxheUdhbWVPdmVyKCk7XG4gICAgaWYgKHRoaXMudG90YWxSdW5TY29yZSA+IHRoaXMuaGlnaFNjb3JlKSB7XG4gICAgICB0aGlzLmhpZ2hTY29yZSA9IHRoaXMudG90YWxSdW5TY29yZTtcbiAgICAgIHRoaXMuaXNOZXdIaWdoU2NvcmUgPSB0cnVlO1xuICAgICAgdm9pZCBzYXZlSGlnaFNjb3JlKHRoaXMuaGlnaFNjb3JlKTtcbiAgICB9XG4gICAgdGhpcy5yZWZyZXNoSHVkVGV4dHMoKTtcbiAgICB0aGlzLnJlbmRlckdhbWVPdmVyT3ZlcmxheSgpO1xuICB9XG5cbiAgLy8gPT09PT09PT09PT09PT09PT09PT0gTEFZT1VUICYgUkVOREVSSU5HID09PT09PT09PT09PT09PT09PT09XG5cbiAgcHJpdmF0ZSBsYXlvdXRBbGwodzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnZpZXdXID0gTWF0aC5tYXgoMzIwLCB3KTtcbiAgICB0aGlzLnZpZXdIID0gTWF0aC5tYXgoMzIwLCBoKTtcblxuICAgIC8vIENvdmVyLWZpdCBjYXNpbm8gZmVsdCBiYWNrZ3JvdW5kXG4gICAgaWYgKHRoaXMuYmdJbWFnZSAmJiB0aGlzLnRleHR1cmVzLmV4aXN0cygnY2FzaW5vX3RhYmxlJykpIHtcbiAgICAgIHRoaXMuYmdJbWFnZS5zZXRQb3NpdGlvbih0aGlzLnZpZXdXIC8gMiwgdGhpcy52aWV3SCAvIDIpO1xuICAgICAgY29uc3QgdGV4VyA9IDIwNDg7XG4gICAgICBjb25zdCB0ZXhIID0gMTAyNDtcbiAgICAgIGNvbnN0IHNjYWxlID0gTWF0aC5tYXgodGhpcy52aWV3VyAvIHRleFcsIHRoaXMudmlld0ggLyB0ZXhIKTtcbiAgICAgIHRoaXMuYmdJbWFnZS5zZXRTY2FsZShzY2FsZSk7XG4gICAgfVxuXG4gICAgdGhpcy5iZ1ZpZ25ldHRlLmNsZWFyKCk7XG4gICAgdGhpcy5iZ1ZpZ25ldHRlLmZpbGxHcmFkaWVudFN0eWxlKDB4MDMwNTBjLCAweDAzMDUwYywgMHgwMzA1MGMsIDB4MDMwNTBjLCAwLjM0LCAwLjM0LCAwLjA2LCAwLjA2KTtcbiAgICB0aGlzLmJnVmlnbmV0dGUuZmlsbFJlY3QoMCwgMCwgdGhpcy52aWV3VywgdGhpcy52aWV3SCAqIDAuMzgpO1xuICAgIHRoaXMuYmdWaWduZXR0ZS5maWxsR3JhZGllbnRTdHlsZSgweDAzMDUwYywgMHgwMzA1MGMsIDB4MDMwNTBjLCAweDAzMDUwYywgMC4wNCwgMC4wNCwgMC40MiwgMC40Mik7XG4gICAgdGhpcy5iZ1ZpZ25ldHRlLmZpbGxSZWN0KDAsIHRoaXMudmlld0ggKiAwLjYyLCB0aGlzLnZpZXdXLCB0aGlzLnZpZXdIICogMC4zOCk7XG5cbiAgICBjb25zdCBpc1BvcnRyYWl0ID0gdGhpcy52aWV3SCA+IHRoaXMudmlld1cgKiAxLjA1O1xuICAgIGNvbnN0IGlzU2hvcnQgPSB0aGlzLnZpZXdIIDwgNTAwO1xuICAgIGNvbnN0IGlzQ29tcGFjdCA9IHRoaXMudmlld1cgPCA3NjAgfHwgdGhpcy52aWV3SCA8IDU2MDtcbiAgICBjb25zdCBzYWZlWCA9IGlzQ29tcGFjdCA/IDEwIDogMTg7XG4gICAgY29uc3QgdG9wWSA9IGlzU2hvcnQgPyA2IDogaXNDb21wYWN0ID8gOCA6IDEyO1xuICAgIGNvbnN0IGh1ZEggPSBpc1BvcnRyYWl0ID8gODggOiBpc1Nob3J0ID8gNDggOiBpc0NvbXBhY3QgPyA1OCA6IDY0O1xuXG4gICAgY29uc3Qgc2hvd0Jvc3NCYXIgPSBCb29sZWFuKHRoaXMuY3VycmVudEJsaW5kLmJvc3NSdWxlICYmIHRoaXMuc2NyZWVuU3RhdGUgPT09ICdwbGF5aW5nJyk7XG4gICAgY29uc3QgYm9zc0JhckggPSBzaG93Qm9zc0JhciA/IChpc1Nob3J0ID8gMjQgOiBpc0NvbXBhY3QgPyAyNiA6IDMwKSA6IDA7XG4gICAgY29uc3QgYm9zc0JhckdhcCA9IHNob3dCb3NzQmFyID8gNiA6IDA7XG5cbiAgICB0aGlzLmJ1aWxkVG9wSHVkKHNhZmVYLCB0b3BZLCB0aGlzLnZpZXdXIC0gc2FmZVggKiAyLCBodWRILCBpc1BvcnRyYWl0LCBpc0NvbXBhY3QsIHNob3dCb3NzQmFyLCBib3NzQmFySCk7XG5cbiAgICAvLyBCb3R0b20gYWN0aW9uIGJhciAmIHZlcnRpY2FsIGJ1ZGdldFxuICAgIGNvbnN0IGJ0bkggPSBpc1Nob3J0ID8gMzQgOiBpc0NvbXBhY3QgPyAzOCA6IDQyO1xuICAgIGNvbnN0IGJvdHRvbVBhZCA9IGlzU2hvcnQgPyA2IDogaXNDb21wYWN0ID8gMTAgOiAxNDtcbiAgICBjb25zdCBhY3Rpb25CYXJZID0gdGhpcy52aWV3SCAtIGJvdHRvbVBhZCAtIGJ0bkggLyAyO1xuICAgIGNvbnN0IHRvcENvbnRlbnRCb3R0b20gPSB0b3BZICsgaHVkSCArIGJvc3NCYXJHYXAgKyBib3NzQmFySDtcbiAgICBjb25zdCBhdmFpbFYgPSBNYXRoLm1heCgyMDAsIGFjdGlvbkJhclkgLSBidG5IIC8gMiAtIHRvcENvbnRlbnRCb3R0b20pO1xuXG4gICAgLy8gSm9rZXIgcmFjayBwb3NpdGlvbmVkIGJlbG93IHRvcCBIVUQgKGFuZCBCb3NzIGJhciBpZiBhY3RpdmUpXG4gICAgY29uc3QgbWF4UmFja1cgPSBNYXRoLm1pbih0aGlzLnZpZXdXIC0gc2FmZVggKiAyLCA1NzApO1xuICAgIGNvbnN0IGpva2VyR2FwID0gaXNDb21wYWN0ID8gNiA6IDEyO1xuICAgIGNvbnN0IG1heEpva2VyV0J5V2lkdGggPSAobWF4UmFja1cgLSBqb2tlckdhcCAqIDQpIC8gNTtcbiAgICBjb25zdCBtYXhKb2tlckhCeUhlaWdodCA9IGF2YWlsViAqIChpc1Nob3J0ID8gMC4yMiA6IDAuMjUpO1xuICAgIGNvbnN0IGpva2VyVyA9IE1hdGguZmxvb3IoUGhhc2VyLk1hdGguQ2xhbXAoTWF0aC5taW4obWF4Sm9rZXJXQnlXaWR0aCwgbWF4Sm9rZXJIQnlIZWlnaHQgLyAxLjMyKSwgNDQsIDk0KSk7XG4gICAgY29uc3Qgam9rZXJIID0gTWF0aC5yb3VuZChqb2tlclcgKiAxLjMyKTtcbiAgICBjb25zdCBqb2tlckNlbnRlclkgPSB0b3BDb250ZW50Qm90dG9tICsgKGlzU2hvcnQgPyA2IDogaXNDb21wYWN0ID8gOCA6IDEyKSArIGpva2VySCAvIDI7XG5cbiAgICB0aGlzLmJ1aWxkSm9rZXJSYWNrKHRoaXMudmlld1cgLyAyLCBqb2tlckNlbnRlclksIGpva2VyVywgam9rZXJILCBqb2tlckdhcCk7XG5cbiAgICAvLyA4LWNhcmQgcGxheWVyIGhhbmQgKGNvbnN0cmFpbmVkIGJ5IGJvdGggd2lkdGggYW5kIGF2YWlsYWJsZSBoZWlnaHQpXG4gICAgY29uc3QgaGFuZE1heFcgPSB0aGlzLnZpZXdXIC0gc2FmZVggKiAyO1xuICAgIGNvbnN0IG1heENhcmRXQnlXaWR0aCA9IGhhbmRNYXhXIC8gNy41O1xuICAgIGNvbnN0IG1heENhcmRIQnlIZWlnaHQgPSBhdmFpbFYgKiAoaXNTaG9ydCA/IDAuMzQgOiAwLjM5KTtcbiAgICB0aGlzLmhhbmRDYXJkVyA9IE1hdGguZmxvb3IoUGhhc2VyLk1hdGguQ2xhbXAoTWF0aC5taW4obWF4Q2FyZFdCeVdpZHRoLCBtYXhDYXJkSEJ5SGVpZ2h0IC8gMS40KSwgNDYsIDk4KSk7XG4gICAgdGhpcy5oYW5kQ2FyZEggPSBNYXRoLnJvdW5kKHRoaXMuaGFuZENhcmRXICogMS40KTtcbiAgICBjb25zdCBoYW5kVG9wU3BhY2UgPSBhY3Rpb25CYXJZIC0gYnRuSCAvIDIgLSAoaXNTaG9ydCA/IDggOiBpc0NvbXBhY3QgPyAxMiA6IDE2KTtcbiAgICB0aGlzLmhhbmRDZW50ZXJZID0gaGFuZFRvcFNwYWNlIC0gdGhpcy5oYW5kQ2FyZEggKiAwLjU7XG5cbiAgICAvLyBQbGF5ICYgU2NvcmluZyBNYXQgc3BhbnMgY2xlYW5seSBiZXR3ZWVuIEpva2VyIFJhY2sgYW5kIEhhbmRcbiAgICBjb25zdCByYWNrQm90dG9tID0gam9rZXJDZW50ZXJZICsgam9rZXJIIC8gMjtcbiAgICBjb25zdCBoYW5kVG9wID0gdGhpcy5oYW5kQ2VudGVyWSAtIHRoaXMuaGFuZENhcmRIICogMC42MjtcbiAgICBjb25zdCBib3hIID0gaXNTaG9ydCA/IDU0IDogaXNDb21wYWN0ID8gNjQgOiA3ODtcbiAgICBjb25zdCBjb25zb2xlWSA9IHJhY2tCb3R0b20gKyBib3hIIC8gMiArIChpc1Nob3J0ID8gNiA6IGlzQ29tcGFjdCA/IDkgOiAxMik7XG4gICAgY29uc3QgbWF0Wm9uZVRvcCA9IGNvbnNvbGVZICsgYm94SCAvIDIgKyA4O1xuICAgIHRoaXMucGxheU1hdENlbnRlciA9IHtcbiAgICAgIHg6IHRoaXMudmlld1cgLyAyLFxuICAgICAgeTogTWF0aC5yb3VuZCgobWF0Wm9uZVRvcCArIGhhbmRUb3ApICogMC41MiksXG4gICAgfTtcblxuICAgIHRoaXMuYnVpbGRUYWJsZVN0YWdlKHNhZmVYLCBjb25zb2xlWSwgYm94SCwgaXNDb21wYWN0KTtcbiAgICB0aGlzLmJ1aWxkQWN0aW9uQmFyKGFjdGlvbkJhclksIGJ0bkgsIGlzQ29tcGFjdCk7XG4gICAgdGhpcy5yZWJ1aWxkSGFuZFZpZXdzKCk7XG4gICAgdGhpcy51cGRhdGVIYW5kUHJldmlld0FuZEJ1dHRvbnMoKTtcblxuICAgIC8vIFJlZnJlc2ggYWN0aXZlIG92ZXJsYXlzIG9uIHJlc2l6ZVxuICAgIGlmICh0aGlzLnNjcmVlblN0YXRlID09PSAndGl0bGUnKSB0aGlzLnJlbmRlclRpdGxlT3ZlcmxheSgpO1xuICAgIGVsc2UgaWYgKHRoaXMuc2NyZWVuU3RhdGUgPT09ICdzaG9wJykgdGhpcy5yZW5kZXJTaG9wT3ZlcmxheSgpO1xuICAgIGVsc2UgaWYgKHRoaXMuc2NyZWVuU3RhdGUgPT09ICd2aWN0b3J5JykgdGhpcy5yZW5kZXJWaWN0b3J5T3ZlcmxheSgpO1xuICAgIGVsc2UgaWYgKHRoaXMuc2NyZWVuU3RhdGUgPT09ICdnYW1lb3ZlcicpIHRoaXMucmVuZGVyR2FtZU92ZXJPdmVybGF5KCk7XG4gICAgaWYgKHRoaXMucGF5dGFibGVPcGVuKSB0aGlzLnJlbmRlclBheXRhYmxlTW9kYWwoKTtcbiAgICBpZiAodGhpcy5pbnNwZWN0ZWRKb2tlclVpZCkge1xuICAgICAgY29uc3Qgb2ogPSB0aGlzLm93bmVkSm9rZXJzLmZpbmQoKGopID0+IGoudWlkID09PSB0aGlzLmluc3BlY3RlZEpva2VyVWlkKTtcbiAgICAgIGlmIChvaikgdGhpcy5zaG93Sm9rZXJUb29sdGlwKG9qKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGdldEJsaW5kTGFiZWxUZXh0KCk6IHN0cmluZyB7XG4gICAgcmV0dXJuIHRoaXMuZW5kbGVzc01vZGUgPyBgXHUyMjFFJHt0aGlzLmN1cnJlbnRCbGluZC5hbnRlfWAgOiBgJHt0aGlzLmN1cnJlbnRCbGluZC5hbnRlfS8ke01BWF9BTlRFU31gO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRCbGluZExhYmVsQ29sb3IoKTogc3RyaW5nIHtcbiAgICBpZiAodGhpcy5jdXJyZW50QmxpbmQuYmxpbmRUeXBlID09PSAnYm9zcycpIHJldHVybiAnI0ZGNjZBOCc7XG4gICAgaWYgKHRoaXMuY3VycmVudEJsaW5kLmJsaW5kVHlwZSA9PT0gJ2JpZycpIHJldHVybiAnI0ZGRDE2Nic7XG4gICAgcmV0dXJuICcjNENGNkZGJztcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRUb3BIdWQoXG4gICAgeDogbnVtYmVyLFxuICAgIHk6IG51bWJlcixcbiAgICB3OiBudW1iZXIsXG4gICAgaDogbnVtYmVyLFxuICAgIGlzUG9ydHJhaXQ6IGJvb2xlYW4sXG4gICAgaXNDb21wYWN0OiBib29sZWFuLFxuICAgIHNob3dCb3NzQmFyOiBib29sZWFuLFxuICAgIGJvc3NCYXJIOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgdGhpcy5odWRMYXllci5yZW1vdmVBbGwodHJ1ZSk7XG5cbiAgICBjb25zdCBpc0Jvc3MgPSB0aGlzLmN1cnJlbnRCbGluZC5ibGluZFR5cGUgPT09ICdib3NzJztcbiAgICBjb25zdCBwYW5lbCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5kcmF3TmVvblBhbmVsKHBhbmVsLCB4LCB5LCB3LCBoLCAxMywgaXNCb3NzID8gTkVPTl9QSU5LIDogTkVPTl9HT0xELCBORU9OX0NZQU4pO1xuICAgIHBhbmVsLmxpbmVTdHlsZSgyLCBORU9OX0NZQU4sIDAuNzIpO1xuICAgIHBhbmVsLmxpbmVCZXR3ZWVuKHggKyAxNiwgeSArIDEsIHggKyA2NCwgeSArIDEpO1xuICAgIHBhbmVsLmxpbmVTdHlsZSgyLCBORU9OX1BJTkssIDAuNzIpO1xuICAgIHBhbmVsLmxpbmVCZXR3ZWVuKHggKyB3IC0gNjQsIHkgKyAxLCB4ICsgdyAtIDE2LCB5ICsgMSk7XG4gICAgdGhpcy5odWRMYXllci5hZGQocGFuZWwpO1xuXG4gICAgY29uc3QgZnNIZXJvID0gaXNDb21wYWN0ID8gMTcgOiAyMTtcbiAgICBjb25zdCBmc01haW4gPSBpc0NvbXBhY3QgPyAxNSA6IDE4O1xuICAgIGNvbnN0IGZzU3ViID0gaXNDb21wYWN0ID8gMTQgOiAxNjtcbiAgICBjb25zdCBpY29uU3ogPSBpc0NvbXBhY3QgPyAyMCA6IDI0O1xuICAgIGNvbnN0IGNyaXNwU2hhZG93ID0geyBvZmZzZXRYOiAwLCBvZmZzZXRZOiAyLCBjb2xvcjogJyMwMDAwMDAnLCBibHVyOiA0LCBmaWxsOiB0cnVlIH07XG5cbiAgICBpZiAoaXNQb3J0cmFpdCkge1xuICAgICAgY29uc3QgcjFZID0geSArIDIyO1xuICAgICAgY29uc3QgcjJZID0geSArIDU3O1xuXG4gICAgICAvLyBSb3cgMTogW2JsaW5kSWNvbl0gMS84ICBbc2NvcmVJY29uXSAwICBbdGFyZ2V0SWNvbl0gMzAwICAgW3BheUJ0bl0gW211dGVCdG5dXG4gICAgICB0aGlzLmJsaW5kSWNvbiA9IGNyZWF0ZVVpSWNvbkltYWdlKHRoaXMsIHRoaXMuZ2V0QmxpbmRJY29uSWQodGhpcy5jdXJyZW50QmxpbmQuYmxpbmRUeXBlKSwgeCArIDIyLCByMVksIDIwKTtcbiAgICAgIHRoaXMucm91bmRUZXh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoeCArIDM2LCByMVksIHRoaXMuZ2V0QmxpbmRMYWJlbFRleHQoKSwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRkFNSUxZLFxuICAgICAgICAgIGZvbnRTaXplOiBgJHtmc1N1Yn1weGAsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6IHRoaXMuZ2V0QmxpbmRMYWJlbENvbG9yKCksXG4gICAgICAgICAgc2hhZG93OiBjcmlzcFNoYWRvdyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLCAwLjUpXG4gICAgICAgIC5zZXRSZXNvbHV0aW9uKFRFWFRfUkVTKTtcblxuICAgICAgY29uc3Qgc2NJY29uID0gY3JlYXRlVWlJY29uSW1hZ2UodGhpcywgJ3Njb3JlJywgeCArIDk0LCByMVksIDIwKTtcbiAgICAgIHRoaXMuc2NvcmVUZXh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoeCArIDEwOCwgcjFZLCBgJHt0aGlzLnNjb3JlfWAsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiBGT05UX0ZBTUlMWSxcbiAgICAgICAgICBmb250U2l6ZTogYCR7ZnNIZXJvfXB4YCxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogJyNGRkZGRkYnLFxuICAgICAgICAgIHNoYWRvdzogY3Jpc3BTaGFkb3csXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMCwgMC41KVxuICAgICAgICAuc2V0UmVzb2x1dGlvbihURVhUX1JFUyk7XG5cbiAgICAgIGNvbnN0IHRnSWNvbiA9IGNyZWF0ZVVpSWNvbkltYWdlKHRoaXMsICd0YXJnZXQnLCB4ICsgMTc4LCByMVksIDIwKTtcbiAgICAgIHRoaXMudGFyZ2V0VGV4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KHggKyAxOTIsIHIxWSwgYCR7dGhpcy50YXJnZXRTY29yZX1gLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogRk9OVF9GQU1JTFksXG4gICAgICAgICAgZm9udFNpemU6IGAke2ZzTWFpbn1weGAsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjMDBGMEZGJyxcbiAgICAgICAgICBzaGFkb3c6IGNyaXNwU2hhZG93LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAsIDAuNSlcbiAgICAgICAgLnNldFJlc29sdXRpb24oVEVYVF9SRVMpO1xuXG4gICAgICAvLyBSb3cgMjogW2NvaW5JY29uXSA0ICAgW2Nyb3duSWNvbl0gMFxuICAgICAgY29uc3QgY29pbkljID0gY3JlYXRlVWlJY29uSW1hZ2UodGhpcywgJ2NvaW4nLCB4ICsgMjIsIHIyWSwgMjApO1xuICAgICAgdGhpcy5jb2luc1RleHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCh4ICsgMzYsIHIyWSwgYCR7dGhpcy5jb2luc31gLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogRk9OVF9GQU1JTFksXG4gICAgICAgICAgZm9udFNpemU6IGAke2ZzTWFpbn1weGAsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjRkZEMTY2JyxcbiAgICAgICAgICBzaGFkb3c6IGNyaXNwU2hhZG93LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAsIDAuNSlcbiAgICAgICAgLnNldFJlc29sdXRpb24oVEVYVF9SRVMpO1xuXG4gICAgICBjb25zdCBjcm93bkljID0gY3JlYXRlVWlJY29uSW1hZ2UodGhpcywgJ2Nyb3duJywgeCArIDExMiwgcjJZLCAyMCk7XG4gICAgICB0aGlzLmhpZ2hTY29yZVRleHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCh4ICsgMTI2LCByMlksIGAke3RoaXMuaGlnaFNjb3JlfWAsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiBGT05UX0ZBTUlMWSxcbiAgICAgICAgICBmb250U2l6ZTogYCR7ZnNTdWJ9cHhgLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnI0RDRTdGRicsXG4gICAgICAgICAgc2hhZG93OiBjcmlzcFNoYWRvdyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLCAwLjUpXG4gICAgICAgIC5zZXRSZXNvbHV0aW9uKFRFWFRfUkVTKTtcblxuICAgICAgdGhpcy5wcm9ncmVzc0JhclJlY3QgPSB7IHg6IHggKyAxMiwgeTogeSArIGggLSAxMSwgdzogdyAtIDI0LCBoOiA2IH07XG4gICAgICB0aGlzLnByb2dyZXNzRmlsbCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICB0aGlzLmh1ZExheWVyLmFkZChbXG4gICAgICAgIHRoaXMuYmxpbmRJY29uLFxuICAgICAgICB0aGlzLnJvdW5kVGV4dCxcbiAgICAgICAgc2NJY29uLFxuICAgICAgICB0aGlzLnNjb3JlVGV4dCxcbiAgICAgICAgdGdJY29uLFxuICAgICAgICB0aGlzLnRhcmdldFRleHQsXG4gICAgICAgIGNvaW5JYyxcbiAgICAgICAgdGhpcy5jb2luc1RleHQsXG4gICAgICAgIGNyb3duSWMsXG4gICAgICAgIHRoaXMuaGlnaFNjb3JlVGV4dCxcbiAgICAgICAgdGhpcy5wcm9ncmVzc0ZpbGwsXG4gICAgICBdKTtcblxuICAgICAgY29uc3QgcGF5QnRuID0gdGhpcy5jcmVhdGVCdXR0b24oXG4gICAgICAgIHggKyB3IC0gODIsXG4gICAgICAgIHIxWSxcbiAgICAgICAgNjIsXG4gICAgICAgIDI4LFxuICAgICAgICAnXHU3MjRDXHU1NzhCJyxcbiAgICAgICAgMHgxODIyM2QsXG4gICAgICAgIE5FT05fQ1lBTixcbiAgICAgICAgMTIsXG4gICAgICAgICgpID0+IHRoaXMudG9nZ2xlUGF5dGFibGUoKSxcbiAgICAgICAgJ3BheXRhYmxlJ1xuICAgICAgKTtcbiAgICAgIHRoaXMubXV0ZUJ0biA9IHRoaXMuY3JlYXRlQnV0dG9uKFxuICAgICAgICB4ICsgdyAtIDI2LFxuICAgICAgICByMVksXG4gICAgICAgIDM0LFxuICAgICAgICAyOCxcbiAgICAgICAgJycsXG4gICAgICAgIDB4MTgyMjNkLFxuICAgICAgICBORU9OX0dPTEQsXG4gICAgICAgIDE0LFxuICAgICAgICAoKSA9PiB7XG4gICAgICAgICAgY29uc3QgbSA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgICAgIHRoaXMubXV0ZUJ0bj8uc2V0SWNvbihtID8gJ2F1ZGlvX29mZicgOiAnYXVkaW9fb24nKTtcbiAgICAgICAgfSxcbiAgICAgICAgdGhpcy5hdWRpby5pc011dGVkKCkgPyAnYXVkaW9fb2ZmJyA6ICdhdWRpb19vbidcbiAgICAgICk7XG4gICAgICB0aGlzLmh1ZExheWVyLmFkZChbcGF5QnRuLmNvbnRhaW5lciwgdGhpcy5tdXRlQnRuLmNvbnRhaW5lcl0pO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBjeSA9IHkgKyBoIC8gMjtcbiAgICAgIGNvbnN0IHRvcFJvd1kgPSBjeSAtIDc7XG5cbiAgICAgIC8vIExlZnQgY2x1c3RlcjogW2JsaW5kSWNvbl0gMS84ICAgW3Njb3JlSWNvbl0gMCAgIFt0YXJnZXRJY29uXSAzMDBcbiAgICAgIGNvbnN0IGJsaW5kWCA9IHggKyAyNjtcbiAgICAgIHRoaXMuYmxpbmRJY29uID0gY3JlYXRlVWlJY29uSW1hZ2UodGhpcywgdGhpcy5nZXRCbGluZEljb25JZCh0aGlzLmN1cnJlbnRCbGluZC5ibGluZFR5cGUpLCBibGluZFgsIHRvcFJvd1ksIGljb25Teik7XG4gICAgICB0aGlzLnJvdW5kVGV4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KGJsaW5kWCArIGljb25TeiAqIDAuNjIsIHRvcFJvd1ksIHRoaXMuZ2V0QmxpbmRMYWJlbFRleHQoKSwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRkFNSUxZLFxuICAgICAgICAgIGZvbnRTaXplOiBgJHtmc01haW59cHhgLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiB0aGlzLmdldEJsaW5kTGFiZWxDb2xvcigpLFxuICAgICAgICAgIHNoYWRvdzogY3Jpc3BTaGFkb3csXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMCwgMC41KVxuICAgICAgICAuc2V0UmVzb2x1dGlvbihURVhUX1JFUyk7XG5cbiAgICAgIGNvbnN0IHNjb3JlSWNvblggPSB4ICsgKGlzQ29tcGFjdCA/IDExNCA6IDEzOCk7XG4gICAgICBjb25zdCBzY0ljb24gPSBjcmVhdGVVaUljb25JbWFnZSh0aGlzLCAnc2NvcmUnLCBzY29yZUljb25YLCB0b3BSb3dZLCBpY29uU3opO1xuICAgICAgdGhpcy5zY29yZVRleHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChzY29yZUljb25YICsgaWNvblN6ICogMC42MiwgdG9wUm93WSwgYCR7dGhpcy5zY29yZX1gLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogRk9OVF9GQU1JTFksXG4gICAgICAgICAgZm9udFNpemU6IGAke2ZzSGVyb31weGAsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjRkZGRkZGJyxcbiAgICAgICAgICBzaGFkb3c6IGNyaXNwU2hhZG93LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAsIDAuNSlcbiAgICAgICAgLnNldFJlc29sdXRpb24oVEVYVF9SRVMpO1xuXG4gICAgICBjb25zdCB0YXJnZXRJY29uWCA9IHNjb3JlSWNvblggKyAoaXNDb21wYWN0ID8gMTAyIDogMTM4KTtcbiAgICAgIGNvbnN0IHRnSWNvbiA9IGNyZWF0ZVVpSWNvbkltYWdlKHRoaXMsICd0YXJnZXQnLCB0YXJnZXRJY29uWCwgdG9wUm93WSwgaWNvblN6KTtcbiAgICAgIHRoaXMudGFyZ2V0VGV4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KHRhcmdldEljb25YICsgaWNvblN6ICogMC42MiwgdG9wUm93WSwgYCR7dGhpcy50YXJnZXRTY29yZX1gLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogRk9OVF9GQU1JTFksXG4gICAgICAgICAgZm9udFNpemU6IGAke2ZzSGVybyAtIDF9cHhgLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnIzAwRjBGRicsXG4gICAgICAgICAgc2hhZG93OiBjcmlzcFNoYWRvdyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLCAwLjUpXG4gICAgICAgIC5zZXRSZXNvbHV0aW9uKFRFWFRfUkVTKTtcblxuICAgICAgLy8gM0QgcmVjZXNzZWQgcHJvZ3Jlc3MgYmFyIHNwYW5uaW5nIHVuZGVyIEFudGUvU2NvcmUvVGFyZ2V0XG4gICAgICBjb25zdCBiYXJXID0gTWF0aC5taW4oMzYwLCBNYXRoLm1heCgxNzAsIHcgKiAwLjQpKTtcbiAgICAgIHRoaXMucHJvZ3Jlc3NCYXJSZWN0ID0geyB4OiB4ICsgMTYsIHk6IHkgKyBoIC0gMTIsIHc6IGJhclcsIGg6IDYgfTtcbiAgICAgIHRoaXMucHJvZ3Jlc3NGaWxsID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcblxuICAgICAgLy8gUmlnaHQgY2x1c3RlcjogW2Nyb3duSWNvbl0gaGlnaFNjb3JlICAgW2NvaW5JY29uXSBjb2lucyAgIFtwYXl0YWJsZUJ0bl0gW211dGVCdG5dXG4gICAgICBjb25zdCBtdXRlQnRuWCA9IHggKyB3IC0gMjg7XG4gICAgICBjb25zdCBwYXlCdG5XID0gaXNDb21wYWN0ID8gNjQgOiA3NDtcbiAgICAgIGNvbnN0IHBheUJ0bkNlbnRlclggPSBtdXRlQnRuWCAtIDI0IC0gcGF5QnRuVyAvIDIgLSA4O1xuXG4gICAgICBjb25zdCBjb2luc1JpZ2h0RWRnZSA9IHBheUJ0bkNlbnRlclggLSBwYXlCdG5XIC8gMiAtIChpc0NvbXBhY3QgPyAxNCA6IDIyKTtcbiAgICAgIHRoaXMuY29pbnNUZXh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoY29pbnNSaWdodEVkZ2UsIGN5LCBgJHt0aGlzLmNvaW5zfWAsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiBGT05UX0ZBTUlMWSxcbiAgICAgICAgICBmb250U2l6ZTogYCR7ZnNNYWlufXB4YCxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogJyNGRkQxNjYnLFxuICAgICAgICAgIHNoYWRvdzogY3Jpc3BTaGFkb3csXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMSwgMC41KVxuICAgICAgICAuc2V0UmVzb2x1dGlvbihURVhUX1JFUyk7XG4gICAgICBjb25zdCBjb2luSWNvblggPSBjb2luc1JpZ2h0RWRnZSAtIChpc0NvbXBhY3QgPyA0MiA6IDUyKTtcbiAgICAgIGNvbnN0IGNvaW5JYyA9IGNyZWF0ZVVpSWNvbkltYWdlKHRoaXMsICdjb2luJywgY29pbkljb25YLCBjeSwgaWNvblN6KTtcblxuICAgICAgY29uc3QgaHNSaWdodEVkZ2UgPSBjb2luSWNvblggLSAoaXNDb21wYWN0ID8gMjIgOiAzMCk7XG4gICAgICB0aGlzLmhpZ2hTY29yZVRleHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChoc1JpZ2h0RWRnZSwgY3ksIGAke3RoaXMuaGlnaFNjb3JlfWAsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiBGT05UX0ZBTUlMWSxcbiAgICAgICAgICBmb250U2l6ZTogYCR7ZnNTdWJ9cHhgLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnI0RDRTdGRicsXG4gICAgICAgICAgc2hhZG93OiBjcmlzcFNoYWRvdyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigxLCAwLjUpXG4gICAgICAgIC5zZXRSZXNvbHV0aW9uKFRFWFRfUkVTKTtcbiAgICAgIGNvbnN0IGNyb3duSWNvblggPSBoc1JpZ2h0RWRnZSAtIChpc0NvbXBhY3QgPyA0OCA6IDYwKTtcbiAgICAgIGNvbnN0IGNyb3duSWMgPSBjcmVhdGVVaUljb25JbWFnZSh0aGlzLCAnY3Jvd24nLCBjcm93bkljb25YLCBjeSwgaWNvblN6KTtcblxuICAgICAgdGhpcy5odWRMYXllci5hZGQoW1xuICAgICAgICB0aGlzLmJsaW5kSWNvbixcbiAgICAgICAgdGhpcy5yb3VuZFRleHQsXG4gICAgICAgIHNjSWNvbixcbiAgICAgICAgdGhpcy5zY29yZVRleHQsXG4gICAgICAgIHRnSWNvbixcbiAgICAgICAgdGhpcy50YXJnZXRUZXh0LFxuICAgICAgICB0aGlzLnByb2dyZXNzRmlsbCxcbiAgICAgICAgY3Jvd25JYyxcbiAgICAgICAgdGhpcy5oaWdoU2NvcmVUZXh0LFxuICAgICAgICBjb2luSWMsXG4gICAgICAgIHRoaXMuY29pbnNUZXh0LFxuICAgICAgXSk7XG5cbiAgICAgIGNvbnN0IHBheUJ0biA9IHRoaXMuY3JlYXRlQnV0dG9uKFxuICAgICAgICBwYXlCdG5DZW50ZXJYLFxuICAgICAgICBjeSxcbiAgICAgICAgcGF5QnRuVyxcbiAgICAgICAgMzQsXG4gICAgICAgICdcdTcyNENcdTU3OEInLFxuICAgICAgICAweDE4MjIzZCxcbiAgICAgICAgTkVPTl9DWUFOLFxuICAgICAgICBpc0NvbXBhY3QgPyAxMiA6IDE0LFxuICAgICAgICAoKSA9PiB0aGlzLnRvZ2dsZVBheXRhYmxlKCksXG4gICAgICAgICdwYXl0YWJsZSdcbiAgICAgICk7XG4gICAgICB0aGlzLm11dGVCdG4gPSB0aGlzLmNyZWF0ZUJ1dHRvbihcbiAgICAgICAgbXV0ZUJ0blgsXG4gICAgICAgIGN5LFxuICAgICAgICAzNixcbiAgICAgICAgMzQsXG4gICAgICAgICcnLFxuICAgICAgICAweDE4MjIzZCxcbiAgICAgICAgTkVPTl9HT0xELFxuICAgICAgICAxNSxcbiAgICAgICAgKCkgPT4ge1xuICAgICAgICAgIGNvbnN0IG0gPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgICAgICB0aGlzLm11dGVCdG4/LnNldEljb24obSA/ICdhdWRpb19vZmYnIDogJ2F1ZGlvX29uJyk7XG4gICAgICAgIH0sXG4gICAgICAgIHRoaXMuYXVkaW8uaXNNdXRlZCgpID8gJ2F1ZGlvX29mZicgOiAnYXVkaW9fb24nXG4gICAgICApO1xuICAgICAgdGhpcy5odWRMYXllci5hZGQoW3BheUJ0bi5jb250YWluZXIsIHRoaXMubXV0ZUJ0bi5jb250YWluZXJdKTtcbiAgICB9XG5cbiAgICAvLyBEZWRpY2F0ZWQgY29tcGFjdCBpY29uLWZpcnN0IEJvc3MgQmxpbmQgUnVsZSBCYW5uZXIgcmlnaHQgYmVsb3cgVG9wIEhVRFxuICAgIGlmIChzaG93Qm9zc0JhciAmJiB0aGlzLmN1cnJlbnRCbGluZC5ib3NzUnVsZSkge1xuICAgICAgY29uc3QgcnVsZSA9IHRoaXMuY3VycmVudEJsaW5kLmJvc3NSdWxlO1xuICAgICAgY29uc3QgYmFyVyA9IE1hdGgubWluKHcsIGlzQ29tcGFjdCA/IDI0MCA6IDI4MCk7XG4gICAgICBjb25zdCBiYXJYID0gdGhpcy52aWV3VyAvIDIgLSBiYXJXIC8gMjtcbiAgICAgIGNvbnN0IGJhclkgPSB5ICsgaCArIDY7XG4gICAgICBjb25zdCBiYXJCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBiYXJCZy5maWxsU3R5bGUoMHgyYTA4MWEsIDAuOTQpO1xuICAgICAgYmFyQmcuZmlsbFJvdW5kZWRSZWN0KGJhclgsIGJhclksIGJhclcsIGJvc3NCYXJILCA4KTtcbiAgICAgIGJhckJnLmxpbmVTdHlsZSgxLjYsIE5FT05fUElOSywgMC45Mik7XG4gICAgICBiYXJCZy5zdHJva2VSb3VuZGVkUmVjdChiYXJYLCBiYXJZLCBiYXJXLCBib3NzQmFySCwgOCk7XG4gICAgICBiYXJCZy5saW5lU3R5bGUoMSwgTkVPTl9HT0xELCAwLjQ1KTtcbiAgICAgIGJhckJnLnN0cm9rZVJvdW5kZWRSZWN0KGJhclggKyAyLCBiYXJZICsgMiwgYmFyVyAtIDQsIGJvc3NCYXJIIC0gNCwgNik7XG5cbiAgICAgIGNvbnN0IGN5ID0gYmFyWSArIGJvc3NCYXJIIC8gMjtcbiAgICAgIGNvbnN0IGJJY29uU3ogPSBNYXRoLm1heCgxNiwgYm9zc0JhckggLSA4KTtcbiAgICAgIGNvbnN0IGJvc3NJYyA9IGNyZWF0ZVVpSWNvbkltYWdlKHRoaXMsICdibGluZF9ib3NzJywgdGhpcy52aWV3VyAvIDIgLSA3NCwgY3ksIGJJY29uU3opO1xuICAgICAgY29uc3QgYm9zc0xibCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KHRoaXMudmlld1cgLyAyIC0gNTgsIGN5LCAnQk9TUycsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiBGT05UX0ZBTUlMWSxcbiAgICAgICAgICBmb250U2l6ZTogYCR7aXNDb21wYWN0ID8gMTIgOiAxM31weGAsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjRkZEMTY2JyxcbiAgICAgICAgICBzaGFkb3c6IHsgb2Zmc2V0WDogMCwgb2Zmc2V0WTogMSwgY29sb3I6ICcjMDAwMDAwJywgYmx1cjogMywgZmlsbDogdHJ1ZSB9LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAsIDAuNSlcbiAgICAgICAgLnNldFJlc29sdXRpb24oVEVYVF9SRVMpO1xuXG4gICAgICBjb25zdCBydWxlSWMgPSBjcmVhdGVVaUljb25JbWFnZSh0aGlzLCB0aGlzLmdldEJvc3NSdWxlSWNvbklkKHJ1bGUpLCB0aGlzLnZpZXdXIC8gMiArIDQsIGN5LCBiSWNvblN6KTtcbiAgICAgIGNvbnN0IHJ1bGVUYWcgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCh0aGlzLnZpZXdXIC8gMiArIDIwLCBjeSwgcnVsZS5zaG9ydERlc2MsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiBGT05UX0ZBTUlMWSxcbiAgICAgICAgICBmb250U2l6ZTogYCR7aXNDb21wYWN0ID8gMTIgOiAxNH1weGAsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjRkZENkU4JyxcbiAgICAgICAgICBzaGFkb3c6IHsgb2Zmc2V0WDogMCwgb2Zmc2V0WTogMSwgY29sb3I6ICcjMDAwMDAwJywgYmx1cjogMywgZmlsbDogdHJ1ZSB9LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAsIDAuNSlcbiAgICAgICAgLnNldFJlc29sdXRpb24oVEVYVF9SRVMpO1xuXG4gICAgICB0aGlzLmh1ZExheWVyLmFkZChbYmFyQmcsIGJvc3NJYywgYm9zc0xibCwgcnVsZUljLCBydWxlVGFnXSk7XG4gICAgfVxuXG4gICAgdGhpcy5yZWZyZXNoSHVkVGV4dHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVmcmVzaEh1ZFRleHRzKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5zY2VuZUFjdGl2ZSB8fCAhdGhpcy5yb3VuZFRleHQ/LnNjZW5lKSByZXR1cm47XG4gICAgaWYgKHRoaXMuYmxpbmRJY29uPy5zY2VuZSkge1xuICAgICAgY29uc3QgYktleSA9IHVpSWNvblRleHR1cmVLZXkodGhpcy5nZXRCbGluZEljb25JZCh0aGlzLmN1cnJlbnRCbGluZC5ibGluZFR5cGUpKTtcbiAgICAgIGlmICh0aGlzLnRleHR1cmVzLmV4aXN0cyhiS2V5KSkgdGhpcy5ibGluZEljb24uc2V0VGV4dHVyZShiS2V5KTtcbiAgICB9XG4gICAgdGhpcy5yb3VuZFRleHQuc2V0VGV4dCh0aGlzLmdldEJsaW5kTGFiZWxUZXh0KCkpO1xuICAgIHRoaXMucm91bmRUZXh0LnNldENvbG9yKHRoaXMuZ2V0QmxpbmRMYWJlbENvbG9yKCkpO1xuICAgIGlmICh0aGlzLnNjb3JlVGV4dD8uc2NlbmUpIHRoaXMuc2NvcmVUZXh0LnNldFRleHQoYCR7dGhpcy5zY29yZX1gKTtcbiAgICBpZiAodGhpcy50YXJnZXRUZXh0Py5zY2VuZSkgdGhpcy50YXJnZXRUZXh0LnNldFRleHQoYCR7dGhpcy50YXJnZXRTY29yZX1gKTtcbiAgICBpZiAodGhpcy5jb2luc1RleHQ/LnNjZW5lKSB0aGlzLmNvaW5zVGV4dC5zZXRUZXh0KGAke3RoaXMuY29pbnN9YCk7XG4gICAgaWYgKHRoaXMuaGlnaFNjb3JlVGV4dD8uc2NlbmUpIHRoaXMuaGlnaFNjb3JlVGV4dC5zZXRUZXh0KGAke3RoaXMuaGlnaFNjb3JlfWApO1xuXG4gICAgaWYgKHRoaXMucGxheXNDb3VudFRleHQ/LnNjZW5lKSB0aGlzLnBsYXlzQ291bnRUZXh0LnNldFRleHQoYCR7dGhpcy5wbGF5c0xlZnR9YCk7XG4gICAgaWYgKHRoaXMuZGlzY2FyZHNDb3VudFRleHQ/LnNjZW5lKSB0aGlzLmRpc2NhcmRzQ291bnRUZXh0LnNldFRleHQoYCR7dGhpcy5kaXNjYXJkc0xlZnR9YCk7XG4gICAgaWYgKHRoaXMuZGVja0NvdW50VGV4dD8uc2NlbmUpIHRoaXMuZGVja0NvdW50VGV4dC5zZXRUZXh0KGAke3RoaXMuZGVjay5sZW5ndGh9YCk7XG5cbiAgICBpZiAodGhpcy5wcm9ncmVzc0ZpbGw/LnNjZW5lKSB7XG4gICAgICB0aGlzLnByb2dyZXNzRmlsbC5jbGVhcigpO1xuICAgICAgY29uc3QgeyB4LCB5LCB3LCBoIH0gPSB0aGlzLnByb2dyZXNzQmFyUmVjdDtcbiAgICAgIHRoaXMucHJvZ3Jlc3NGaWxsLmZpbGxTdHlsZSgweDA0MDYwZSwgMC45Nik7XG4gICAgICB0aGlzLnByb2dyZXNzRmlsbC5maWxsUm91bmRlZFJlY3QoeCwgeSwgdywgaCwgMyk7XG4gICAgICB0aGlzLnByb2dyZXNzRmlsbC5saW5lU3R5bGUoMSwgMHgyNjMxNGYsIDAuNzUpO1xuICAgICAgdGhpcy5wcm9ncmVzc0ZpbGwuc3Ryb2tlUm91bmRlZFJlY3QoeCwgeSwgdywgaCwgMyk7XG4gICAgICBjb25zdCBwY3QgPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLnNjb3JlIC8gTWF0aC5tYXgoMSwgdGhpcy50YXJnZXRTY29yZSksIDAsIDEpO1xuICAgICAgaWYgKHBjdCA+IDApIHtcbiAgICAgICAgY29uc3QgZmlsbFcgPSBNYXRoLm1heCg4LCB3ICogcGN0KTtcbiAgICAgICAgY29uc3Qgc3RhcnRDID0gcGN0ID49IDEgPyBORU9OX0dPTEQgOiBORU9OX0NZQU47XG4gICAgICAgIGNvbnN0IGVuZEMgPSBwY3QgPj0gMSA/IDB4ZmZlODk5IDogTkVPTl9QSU5LO1xuICAgICAgICB0aGlzLnByb2dyZXNzRmlsbC5maWxsR3JhZGllbnRTdHlsZShzdGFydEMsIGVuZEMsIHN0YXJ0QywgZW5kQywgMSk7XG4gICAgICAgIHRoaXMucHJvZ3Jlc3NGaWxsLmZpbGxSb3VuZGVkUmVjdCh4LCB5LCBmaWxsVywgaCwgMyk7XG4gICAgICAgIHRoaXMucHJvZ3Jlc3NGaWxsLmZpbGxTdHlsZSgweGZmZmZmZiwgMC4zMik7XG4gICAgICAgIHRoaXMucHJvZ3Jlc3NGaWxsLmZpbGxSb3VuZGVkUmVjdCh4ICsgMSwgeSArIDEsIE1hdGgubWF4KDQsIGZpbGxXIC0gMiksIE1hdGgubWF4KDEuNSwgaCAqIDAuMzUpLCAyKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkSm9rZXJSYWNrKGN4OiBudW1iZXIsIGN5OiBudW1iZXIsIHNsb3RXOiBudW1iZXIsIHNsb3RIOiBudW1iZXIsIGdhcDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5qb2tlckxheWVyLnJlbW92ZUFsbCh0cnVlKTtcbiAgICB0aGlzLmpva2VyU2xvdFBvc2l0aW9ucyA9IFtdO1xuICAgIHRoaXMuam9rZXJSYWNrQ29udGFpbmVycy5jbGVhcigpO1xuXG4gICAgY29uc3QgdG90YWxXID0gTUFYX0pPS0VSUyAqIHNsb3RXICsgKE1BWF9KT0tFUlMgLSAxKSAqIGdhcDtcbiAgICBjb25zdCBzdGFydFggPSBjeCAtIHRvdGFsVyAvIDIgKyBzbG90VyAvIDI7XG5cbiAgICBjb25zdCBwbGF0ZSA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgcGxhdGUuZmlsbFN0eWxlKDB4MDkwYzFhLCAwLjY4KTtcbiAgICBwbGF0ZS5maWxsUm91bmRlZFJlY3QoY3ggLSB0b3RhbFcgLyAyIC0gMTIsIGN5IC0gc2xvdEggLyAyIC0gOCwgdG90YWxXICsgMjQsIHNsb3RIICsgMTYsIDEzKTtcbiAgICBwbGF0ZS5saW5lU3R5bGUoMS40LCBORU9OX0dPTEQsIDAuNDIpO1xuICAgIHBsYXRlLnN0cm9rZVJvdW5kZWRSZWN0KGN4IC0gdG90YWxXIC8gMiAtIDEyLCBjeSAtIHNsb3RIIC8gMiAtIDgsIHRvdGFsVyArIDI0LCBzbG90SCArIDE2LCAxMyk7XG4gICAgdGhpcy5qb2tlckxheWVyLmFkZChwbGF0ZSk7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IE1BWF9KT0tFUlM7IGkrKykge1xuICAgICAgY29uc3Qgc3ggPSBzdGFydFggKyBpICogKHNsb3RXICsgZ2FwKTtcbiAgICAgIHRoaXMuam9rZXJTbG90UG9zaXRpb25zLnB1c2goeyB4OiBzeCwgeTogY3ksIHc6IHNsb3RXLCBoOiBzbG90SCB9KTtcblxuICAgICAgY29uc3Qgc2xvdEJveCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBzbG90Qm94LmZpbGxTdHlsZSgweDBkMTIyNiwgMC41Mik7XG4gICAgICBzbG90Qm94LmZpbGxSb3VuZGVkUmVjdChzeCAtIHNsb3RXIC8gMiwgY3kgLSBzbG90SCAvIDIsIHNsb3RXLCBzbG90SCwgOSk7XG4gICAgICBzbG90Qm94LmxpbmVTdHlsZSgxLjQsIDB4M2I0ZDc4LCAwLjcyKTtcbiAgICAgIHNsb3RCb3guc3Ryb2tlUm91bmRlZFJlY3Qoc3ggLSBzbG90VyAvIDIsIGN5IC0gc2xvdEggLyAyLCBzbG90Vywgc2xvdEgsIDkpO1xuICAgICAgdGhpcy5qb2tlckxheWVyLmFkZChzbG90Qm94KTtcblxuICAgICAgaWYgKGkgPj0gdGhpcy5vd25lZEpva2Vycy5sZW5ndGgpIHtcbiAgICAgICAgY29uc3QgZW1wdHlJY29uID0gY3JlYXRlVWlJY29uSW1hZ2UodGhpcywgJ2pva2VyX3Nsb3QnLCBzeCwgY3ksIE1hdGgubWF4KDIwLCBNYXRoLnJvdW5kKHNsb3RXICogMC40KSkpLnNldEFscGhhKDAuMzYpO1xuICAgICAgICB0aGlzLmpva2VyTGF5ZXIuYWRkKGVtcHR5SWNvbik7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCBvaiA9IHRoaXMub3duZWRKb2tlcnNbaV07XG4gICAgICAgIGNvbnN0IGpWaWV3ID0gY3JlYXRlSm9rZXJDYXJkVmlldyh0aGlzLCBvai5kZWYsIHNsb3RXLCBzbG90SCk7XG4gICAgICAgIGpWaWV3LnNldFBvc2l0aW9uKHN4LCBjeSk7XG4gICAgICAgIGpWaWV3LnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcblxuICAgICAgICAvLyBTbW9vdGggaG92ZXItdG8tem9vbSBvbiBvd25lZCBqb2tlcnMgZm9yIGNsZWFyIGluc3BlY3Rpb25cbiAgICAgICAgalZpZXcub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4ge1xuICAgICAgICAgIHRoaXMuam9rZXJMYXllci5icmluZ1RvVG9wKGpWaWV3KTtcbiAgICAgICAgICB0aGlzLnR3ZWVucy5raWxsVHdlZW5zT2YoalZpZXcpO1xuICAgICAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgICAgICB0YXJnZXRzOiBqVmlldyxcbiAgICAgICAgICAgIHNjYWxlWDogMS4xNixcbiAgICAgICAgICAgIHNjYWxlWTogMS4xNixcbiAgICAgICAgICAgIHk6IGN5IC0gNSxcbiAgICAgICAgICAgIGR1cmF0aW9uOiAxMTUsXG4gICAgICAgICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICAgICAgICB9KTtcbiAgICAgICAgfSk7XG4gICAgICAgIGpWaWV3Lm9uKCdwb2ludGVyb3V0JywgKCkgPT4ge1xuICAgICAgICAgIHRoaXMudHdlZW5zLmtpbGxUd2VlbnNPZihqVmlldyk7XG4gICAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICAgIHRhcmdldHM6IGpWaWV3LFxuICAgICAgICAgICAgc2NhbGVYOiAxLFxuICAgICAgICAgICAgc2NhbGVZOiAxLFxuICAgICAgICAgICAgeTogY3ksXG4gICAgICAgICAgICBkdXJhdGlvbjogMTEwLFxuICAgICAgICAgICAgZWFzZTogJ1NpbmUuZWFzZU91dCcsXG4gICAgICAgICAgfSk7XG4gICAgICAgIH0pO1xuICAgICAgICBqVmlldy5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5U2VsZWN0KHRydWUpO1xuICAgICAgICAgIGlmICh0aGlzLmluc3BlY3RlZEpva2VyVWlkID09PSBvai51aWQpIHtcbiAgICAgICAgICAgIHRoaXMuaW5zcGVjdGVkSm9rZXJVaWQgPSBudWxsO1xuICAgICAgICAgICAgdGhpcy50b29sdGlwTGF5ZXIucmVtb3ZlQWxsKHRydWUpO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICB0aGlzLmluc3BlY3RlZEpva2VyVWlkID0gb2oudWlkO1xuICAgICAgICAgICAgdGhpcy5zaG93Sm9rZXJUb29sdGlwKG9qKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuICAgICAgICB0aGlzLmpva2VyTGF5ZXIuYWRkKGpWaWV3KTtcbiAgICAgICAgdGhpcy5qb2tlclJhY2tDb250YWluZXJzLnNldChvai51aWQsIGpWaWV3KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHB1bHNlT3duZWRKb2tlcih1aWQ6IHN0cmluZywgYmFkZ2VUZXh0OiBzdHJpbmcsIGNvbG9yOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmpva2VyUmFja0NvbnRhaW5lcnMuZ2V0KHVpZCk7XG4gICAgaWYgKCFjb250YWluZXIpIHJldHVybjtcbiAgICBjb25zdCBoZXhDb2xvciA9IGNvbG9yLmluY2x1ZGVzKCdGRjREJykgfHwgY29sb3IuaW5jbHVkZXMoJ0ZGNjYnKSA/IE5FT05fUElOSyA6IGNvbG9yLmluY2x1ZGVzKCcwMEYwJykgPyBORU9OX0NZQU4gOiBORU9OX0dPTEQ7XG4gICAgdGhpcy5zcGF3bkdsb3dSaW5nKGNvbnRhaW5lci54LCBjb250YWluZXIueSwgY29udGFpbmVyLndpZHRoICsgMTAsIGNvbnRhaW5lci5oZWlnaHQgKyAxMCwgMTAsIGhleENvbG9yLCAzNDApO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiBjb250YWluZXIsXG4gICAgICBzY2FsZVg6IDEuMixcbiAgICAgIHNjYWxlWTogMS4yLFxuICAgICAgZHVyYXRpb246IDExMCxcbiAgICAgIHlveW86IHRydWUsXG4gICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICB9KTtcbiAgICBpZiAoYmFkZ2VUZXh0KSB7XG4gICAgICB0aGlzLnNwYXduRmxvYXRpbmdCYW5uZXIoY29udGFpbmVyLngsIGNvbnRhaW5lci55ICsgY29udGFpbmVyLmhlaWdodCAqIDAuNTUsIGJhZGdlVGV4dCwgY29sb3IsIDE2KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkSm9rZXJFZmZlY3RTdHJpcChcbiAgICBkZWY6IEpva2VyRGVmLFxuICAgIGN4OiBudW1iZXIsXG4gICAgY3k6IG51bWJlcixcbiAgICBpY29uU3o6IG51bWJlcixcbiAgICBmb250U2l6ZTogbnVtYmVyXG4gICk6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXIge1xuICAgIGNvbnN0IHN0cmlwID0gdGhpcy5hZGQuY29udGFpbmVyKGN4LCBjeSk7XG4gICAgY29uc3QgaXRlbXM6IEFycmF5PHsgb2JqOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2UgfCBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDsgdzogbnVtYmVyIH0+ID0gW107XG5cbiAgICBpZiAoZGVmLnJlbGF0ZWRIYW5kcyAmJiBkZWYucmVsYXRlZEhhbmRzLmxlbmd0aCA+IDApIHtcbiAgICAgIGRlZi5yZWxhdGVkSGFuZHMuZm9yRWFjaCgoaGlkKSA9PiB7XG4gICAgICAgIGNvbnN0IGljID0gY3JlYXRlSGFuZEljb25JbWFnZSh0aGlzLCBoaWQsIDAsIDAsIGljb25TeiArIDIpO1xuICAgICAgICBpdGVtcy5wdXNoKHsgb2JqOiBpYywgdzogaWNvblN6ICsgMiB9KTtcbiAgICAgIH0pO1xuICAgIH0gZWxzZSBpZiAoZGVmLmVmZmVjdEJhZGdlLmNvbmRJY29uKSB7XG4gICAgICBjb25zdCBjaSA9IGNyZWF0ZVVpSWNvbkltYWdlKHRoaXMsIGRlZi5lZmZlY3RCYWRnZS5jb25kSWNvbiwgMCwgMCwgaWNvblN6KTtcbiAgICAgIGl0ZW1zLnB1c2goeyBvYmo6IGNpLCB3OiBpY29uU3ogfSk7XG4gICAgICBpZiAoZGVmLmVmZmVjdEJhZGdlLmNvbmRWYWx1ZSkge1xuICAgICAgICBjb25zdCBjdiA9IHRoaXMuYWRkXG4gICAgICAgICAgLnRleHQoMCwgMCwgZGVmLmVmZmVjdEJhZGdlLmNvbmRWYWx1ZSwge1xuICAgICAgICAgICAgZm9udEZhbWlseTogRk9OVF9GQU1JTFksXG4gICAgICAgICAgICBmb250U2l6ZTogYCR7Zm9udFNpemV9cHhgLFxuICAgICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgICBjb2xvcjogJyNGRkQxNjYnLFxuICAgICAgICAgIH0pXG4gICAgICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAgICAgLnNldFJlc29sdXRpb24oVEVYVF9SRVMpO1xuICAgICAgICBpdGVtcy5wdXNoKHsgb2JqOiBjdiwgdzogY3Yud2lkdGggfSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKGl0ZW1zLmxlbmd0aCA+IDApIHtcbiAgICAgIGNvbnN0IGFyciA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsICdcdTIxOTInLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogRk9OVF9GQU1JTFksXG4gICAgICAgICAgZm9udFNpemU6IGAke2ZvbnRTaXplfXB4YCxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogJyM3RDk1QzQnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgICAgLnNldFJlc29sdXRpb24oVEVYVF9SRVMpO1xuICAgICAgaXRlbXMucHVzaCh7IG9iajogYXJyLCB3OiBhcnIud2lkdGggfSk7XG4gICAgfVxuXG4gICAgY29uc3Qgc2kgPSBjcmVhdGVVaUljb25JbWFnZSh0aGlzLCBkZWYuZWZmZWN0QmFkZ2Uuc3RhdEljb24sIDAsIDAsIGljb25Teik7XG4gICAgaXRlbXMucHVzaCh7IG9iajogc2ksIHc6IGljb25TeiB9KTtcbiAgICBjb25zdCBzdGF0Q29sb3IgPVxuICAgICAgZGVmLmVmZmVjdEJhZGdlLnN0YXRJY29uID09PSAnY2hpcCdcbiAgICAgICAgPyAnIzRDRjZGRidcbiAgICAgICAgOiBkZWYuZWZmZWN0QmFkZ2Uuc3RhdEljb24gPT09ICdjb2luJ1xuICAgICAgICAgID8gJyNGRkQ4NzUnXG4gICAgICAgICAgOiAnI0ZGNjZBOCc7XG4gICAgY29uc3Qgc3YgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgZGVmLmVmZmVjdEJhZGdlLnN0YXRWYWx1ZSwge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX0ZBTUlMWSxcbiAgICAgICAgZm9udFNpemU6IGAke2ZvbnRTaXplICsgMX1weGAsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogc3RhdENvbG9yLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldFJlc29sdXRpb24oVEVYVF9SRVMpO1xuICAgIGl0ZW1zLnB1c2goeyBvYmo6IHN2LCB3OiBzdi53aWR0aCB9KTtcblxuICAgIGNvbnN0IGdhcCA9IDU7XG4gICAgY29uc3QgdG90YWxXID0gaXRlbXMucmVkdWNlKChzdW0sIGl0KSA9PiBzdW0gKyBpdC53LCAwKSArIGdhcCAqIE1hdGgubWF4KDAsIGl0ZW1zLmxlbmd0aCAtIDEpO1xuICAgIGxldCBjdXJYID0gLXRvdGFsVyAvIDI7XG4gICAgZm9yIChjb25zdCBpdCBvZiBpdGVtcykge1xuICAgICAgaXQub2JqLnNldFgoTWF0aC5yb3VuZChjdXJYICsgaXQudyAvIDIpKTtcbiAgICAgIHN0cmlwLmFkZChpdC5vYmopO1xuICAgICAgY3VyWCArPSBpdC53ICsgZ2FwO1xuICAgIH1cbiAgICByZXR1cm4gc3RyaXA7XG4gIH1cblxuICBwcml2YXRlIHNob3dKb2tlclRvb2x0aXAob2o6IE93bmVkSm9rZXIpOiB2b2lkIHtcbiAgICB0aGlzLnRvb2x0aXBMYXllci5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgY29uc3QgaWR4ID0gdGhpcy5vd25lZEpva2Vycy5maW5kSW5kZXgoKGopID0+IGoudWlkID09PSBvai51aWQpO1xuICAgIGlmIChpZHggPCAwIHx8ICF0aGlzLmpva2VyU2xvdFBvc2l0aW9uc1tpZHhdKSByZXR1cm47XG4gICAgY29uc3QgcG9zID0gdGhpcy5qb2tlclNsb3RQb3NpdGlvbnNbaWR4XTtcblxuICAgIGNvbnN0IHRpcFcgPSBNYXRoLm1pbigyMjAsIHRoaXMudmlld1cgLSAyNCk7XG4gICAgY29uc3QgdGlwSCA9IDExNDtcbiAgICBjb25zdCB0eCA9IFBoYXNlci5NYXRoLkNsYW1wKHBvcy54LCB0aXBXIC8gMiArIDEyLCB0aGlzLnZpZXdXIC0gdGlwVyAvIDIgLSAxMik7XG4gICAgY29uc3QgdHkgPSBwb3MueSArIHBvcy5oIC8gMiArIHRpcEggLyAyICsgMTI7XG5cbiAgICBjb25zdCBjYXJkID0gdGhpcy5hZGQuY29udGFpbmVyKHR4LCB0eSk7XG4gICAgY29uc3QgYmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuZHJhd05lb25QYW5lbChiZywgLXRpcFcgLyAyLCAtdGlwSCAvIDIsIHRpcFcsIHRpcEgsIDExLCBORU9OX0dPTEQsIE5FT05fQ1lBTik7XG4gICAgY2FyZC5hZGQoYmcpO1xuXG4gICAgY29uc3QgdGl0bGUgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLXRpcEggLyAyICsgMTgsIG9qLmRlZi5zaG9ydE5hbWUsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9GQU1JTFksXG4gICAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNGRkQxNjYnLFxuICAgICAgICBzaGFkb3c6IHsgb2Zmc2V0WDogMCwgb2Zmc2V0WTogMSwgY29sb3I6ICcjMDAwMDAwJywgYmx1cjogMywgZmlsbDogdHJ1ZSB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldFJlc29sdXRpb24oVEVYVF9SRVMpO1xuXG4gICAgY29uc3QgZWZmZWN0U3RyaXAgPSB0aGlzLmJ1aWxkSm9rZXJFZmZlY3RTdHJpcChvai5kZWYsIDAsIC00LCAyMCwgMTUpO1xuXG4gICAgY29uc3Qgc2VsbFByaWNlID0gZ2V0Sm9rZXJTZWxsUHJpY2Uob2ouZGVmKTtcbiAgICBjb25zdCBzZWxsQnRuID0gdGhpcy5jcmVhdGVCdXR0b24oXG4gICAgICAwLFxuICAgICAgdGlwSCAvIDIgLSAyMyxcbiAgICAgIDExNixcbiAgICAgIDMwLFxuICAgICAgYCske3NlbGxQcmljZX1gLFxuICAgICAgMHg4ZjE4NDgsXG4gICAgICBORU9OX0dPTEQsXG4gICAgICAxNSxcbiAgICAgICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuaXNBbmltYXRpbmcpIHJldHVybjtcbiAgICAgICAgdGhpcy5jb2lucyArPSBzZWxsUHJpY2U7XG4gICAgICAgIHRoaXMub3duZWRKb2tlcnMgPSB0aGlzLm93bmVkSm9rZXJzLmZpbHRlcigoaikgPT4gai51aWQgIT09IG9qLnVpZCk7XG4gICAgICAgIHRoaXMuaW5zcGVjdGVkSm9rZXJVaWQgPSBudWxsO1xuICAgICAgICB0aGlzLnRvb2x0aXBMYXllci5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheUNvaW4oKTtcbiAgICAgICAgdGhpcy5yZWZyZXNoSHVkVGV4dHMoKTtcbiAgICAgICAgdGhpcy5sYXlvdXRBbGwodGhpcy52aWV3VywgdGhpcy52aWV3SCk7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlblN0YXRlID09PSAnc2hvcCcpIHRoaXMucmVuZGVyU2hvcE92ZXJsYXkoKTtcbiAgICAgIH0sXG4gICAgICAnc2VsbCdcbiAgICApO1xuXG4gICAgY2FyZC5hZGQoW3RpdGxlLCBlZmZlY3RTdHJpcCwgc2VsbEJ0bi5jb250YWluZXJdKTtcbiAgICB0aGlzLnRvb2x0aXBMYXllci5hZGQoY2FyZCk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkVGFibGVTdGFnZShzYWZlWDogbnVtYmVyLCBjb25zb2xlWTogbnVtYmVyLCBib3hIOiBudW1iZXIsIGlzQ29tcGFjdDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMudGFibGVMYXllci5yZW1vdmVBbGwodHJ1ZSk7XG5cbiAgICBjb25zdCBjb25zb2xlVyA9IE1hdGgubWluKDM2OCwgdGhpcy52aWV3VyAtIHNhZmVYICogMik7XG4gICAgdGhpcy5jb25zb2xlQm91bmRzID0geyB4OiB0aGlzLnZpZXdXIC8gMiwgeTogY29uc29sZVksIHc6IGNvbnNvbGVXLCBoOiBib3hIIH07XG5cbiAgICBjb25zdCBjb25zb2xlQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuZHJhd05lb25QYW5lbChcbiAgICAgIGNvbnNvbGVCZyxcbiAgICAgIHRoaXMudmlld1cgLyAyIC0gY29uc29sZVcgLyAyLFxuICAgICAgY29uc29sZVkgLSBib3hIIC8gMixcbiAgICAgIGNvbnNvbGVXLFxuICAgICAgYm94SCxcbiAgICAgIDEzLFxuICAgICAgTkVPTl9HT0xELFxuICAgICAgTkVPTl9DWUFOXG4gICAgKTtcbiAgICB0aGlzLnRhYmxlTGF5ZXIuYWRkKGNvbnNvbGVCZyk7XG5cbiAgICBjb25zdCBjcmlzcFNoYWRvdyA9IHsgb2Zmc2V0WDogMCwgb2Zmc2V0WTogMiwgY29sb3I6ICcjMDAwMDAwJywgYmx1cjogNCwgZmlsbDogdHJ1ZSB9O1xuICAgIGNvbnN0IHRvcFJvd1kgPSBjb25zb2xlWSAtIGJveEggKiAwLjI1O1xuXG4gICAgdGhpcy5wcmV2aWV3SGFuZEljb25TaXplID0gYm94SCA8IDU4ID8gMjAgOiBpc0NvbXBhY3QgPyAyMiA6IDI2O1xuICAgIHRoaXMucHJldmlld0hhbmRJY29uID0gY3JlYXRlSGFuZEljb25JbWFnZShcbiAgICAgIHRoaXMsXG4gICAgICAnaGlnaF9jYXJkJyxcbiAgICAgIHRoaXMudmlld1cgLyAyIC0gNDQsXG4gICAgICB0b3BSb3dZLFxuICAgICAgdGhpcy5wcmV2aWV3SGFuZEljb25TaXplXG4gICAgKS5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIHRoaXMucHJldmlld1N0YXR1c0ljb24gPSBjcmVhdGVVaUljb25JbWFnZShcbiAgICAgIHRoaXMsXG4gICAgICAnc2VsZWN0X2NhcmRzJyxcbiAgICAgIHRoaXMudmlld1cgLyAyIC0gMzAsXG4gICAgICB0b3BSb3dZLFxuICAgICAgdGhpcy5wcmV2aWV3SGFuZEljb25TaXplIC0gMlxuICAgICkuc2V0VmlzaWJsZSh0cnVlKTtcblxuICAgIHRoaXMucHJldmlld0hhbmRUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHRoaXMudmlld1cgLyAyLCB0b3BSb3dZLCAnMS01Jywge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX0ZBTUlMWSxcbiAgICAgICAgZm9udFNpemU6IGlzQ29tcGFjdCA/ICcxNXB4JyA6ICcxN3B4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI0ZGRjhFNycsXG4gICAgICAgIHNoYWRvdzogY3Jpc3BTaGFkb3csXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0UmVzb2x1dGlvbihURVhUX1JFUyk7XG5cbiAgICBjb25zdCBwaWxsVyA9IE1hdGgucm91bmQoY29uc29sZVcgKiAwLjM0KTtcbiAgICBjb25zdCBwaWxsSCA9IGJveEggPCA1OCA/IDI1IDogaXNDb21wYWN0ID8gMzAgOiAzNDtcbiAgICBjb25zdCBwaWxsWSA9IGNvbnNvbGVZICsgYm94SCAqIDAuMjE7XG4gICAgY29uc3QgY2hpcHNDZW50ZXJYID0gdGhpcy52aWV3VyAvIDIgLSBwaWxsVyAvIDIgLSAxODtcbiAgICBjb25zdCBtdWx0Q2VudGVyWCA9IHRoaXMudmlld1cgLyAyICsgcGlsbFcgLyAyICsgMTg7XG4gICAgY29uc3QgcGlsbEljb25TeiA9IE1hdGgubWF4KDE2LCBNYXRoLm1pbigyMiwgcGlsbEggLSA4KSk7XG5cbiAgICB0aGlzLmNoaXBzQmFkZ2VDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoY2hpcHNDZW50ZXJYLCBwaWxsWSk7XG4gICAgY29uc3QgY2hpcHNCb3ggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuZHJhd1RhY3RpbGVCYWRnZShjaGlwc0JveCwgLXBpbGxXIC8gMiwgLXBpbGxIIC8gMiwgcGlsbFcsIHBpbGxILCA4LCAweDBkNTg2ZSwgMHgwNzJiM2EsIDB4MDQxODIyLCBORU9OX0NZQU4pO1xuICAgIGNvbnN0IGNoaXBQaWxsSWNvbiA9IGNyZWF0ZVVpSWNvbkltYWdlKHRoaXMsICdjaGlwJywgLXBpbGxXICogMC4yOCwgLTEsIHBpbGxJY29uU3opO1xuICAgIHRoaXMucHJldmlld0NoaXBzVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChwaWxsVyAqIDAuMTIsIC0xLCAnMCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9GQU1JTFksXG4gICAgICAgIGZvbnRTaXplOiBpc0NvbXBhY3QgPyAnMTZweCcgOiAnMTlweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNDMkZDRkYnLFxuICAgICAgICBzaGFkb3c6IGNyaXNwU2hhZG93LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldFJlc29sdXRpb24oVEVYVF9SRVMpO1xuICAgIHRoaXMuY2hpcHNCYWRnZUNvbnRhaW5lci5hZGQoW2NoaXBzQm94LCBjaGlwUGlsbEljb24sIHRoaXMucHJldmlld0NoaXBzVGV4dF0pO1xuICAgIHRoaXMuY2hpcHNCYWRnZUNvbnRhaW5lci5zZXRTaXplKHBpbGxXLCBwaWxsSCk7XG5cbiAgICB0aGlzLm11bHRCYWRnZUNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcihtdWx0Q2VudGVyWCwgcGlsbFkpO1xuICAgIGNvbnN0IG11bHRCb3ggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuZHJhd1RhY3RpbGVCYWRnZShtdWx0Qm94LCAtcGlsbFcgLyAyLCAtcGlsbEggLyAyLCBwaWxsVywgcGlsbEgsIDgsIDB4N2QxNDQ0LCAweDNkMDkyMiwgMHgyNDA0MTMsIE5FT05fUElOSyk7XG4gICAgY29uc3QgbXVsdFBpbGxJY29uID0gY3JlYXRlVWlJY29uSW1hZ2UodGhpcywgJ211bHQnLCAtcGlsbFcgKiAwLjI4LCAtMSwgcGlsbEljb25Teik7XG4gICAgdGhpcy5wcmV2aWV3TXVsdFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQocGlsbFcgKiAwLjEyLCAtMSwgJzAnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRkFNSUxZLFxuICAgICAgICBmb250U2l6ZTogaXNDb21wYWN0ID8gJzE2cHgnIDogJzE5cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjRkZEMUU2JyxcbiAgICAgICAgc2hhZG93OiBjcmlzcFNoYWRvdyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXRSZXNvbHV0aW9uKFRFWFRfUkVTKTtcbiAgICB0aGlzLm11bHRCYWRnZUNvbnRhaW5lci5hZGQoW211bHRCb3gsIG11bHRQaWxsSWNvbiwgdGhpcy5wcmV2aWV3TXVsdFRleHRdKTtcbiAgICB0aGlzLm11bHRCYWRnZUNvbnRhaW5lci5zZXRTaXplKHBpbGxXLCBwaWxsSCk7XG5cbiAgICBjb25zdCB4U2lnbiA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh0aGlzLnZpZXdXIC8gMiwgcGlsbFkgLSAxLCAnXHUwMEQ3Jywge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX0ZBTUlMWSxcbiAgICAgICAgZm9udFNpemU6IGlzQ29tcGFjdCA/ICcyMHB4JyA6ICcyNHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI0ZGRDE2NicsXG4gICAgICAgIHNoYWRvdzogY3Jpc3BTaGFkb3csXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0UmVzb2x1dGlvbihURVhUX1JFUyk7XG5cbiAgICB0aGlzLnByZXZpZXdUb3RhbFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQodGhpcy52aWV3VyAvIDIgKyBjb25zb2xlVyAvIDIgLSAxMiwgdG9wUm93WSwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9GQU1JTFksXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNGRkQxNjYnLFxuICAgICAgICBzaGFkb3c6IGNyaXNwU2hhZG93LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMSwgMC41KVxuICAgICAgLnNldFJlc29sdXRpb24oVEVYVF9SRVMpO1xuXG4gICAgdGhpcy50YWJsZUxheWVyLmFkZChbXG4gICAgICB0aGlzLmNoaXBzQmFkZ2VDb250YWluZXIsXG4gICAgICB0aGlzLm11bHRCYWRnZUNvbnRhaW5lcixcbiAgICAgIHhTaWduLFxuICAgICAgdGhpcy5wcmV2aWV3SGFuZEljb24sXG4gICAgICB0aGlzLnByZXZpZXdTdGF0dXNJY29uLFxuICAgICAgdGhpcy5wcmV2aWV3SGFuZFRleHQsXG4gICAgICB0aGlzLnByZXZpZXdUb3RhbFRleHQsXG4gICAgXSk7XG5cbiAgICAvLyBQbGF5cyAvIERpc2NhcmRzICYgRGVjayBjb3VudGVycyAoaWNvbiArIG51bWJlcilcbiAgICBjb25zdCB3aWRlU2lkZXMgPSB0aGlzLnZpZXdXID49IDcyMDtcbiAgICBjb25zdCBiYWRnZVcgPSBpc0NvbXBhY3QgPyA3NiA6IDkyO1xuICAgIGNvbnN0IGJhZGdlSCA9IGlzQ29tcGFjdCA/IDQyIDogNTI7XG4gICAgY29uc3QgY291bnRlckljb25TeiA9IGlzQ29tcGFjdCA/IDIyIDogMjY7XG5cbiAgICBjb25zdCBwbGF5c1ggPSB3aWRlU2lkZXMgPyBNYXRoLm1heChzYWZlWCArIGJhZGdlVyAvIDIsIHRoaXMudmlld1cgLyAyIC0gY29uc29sZVcgLyAyIC0gYmFkZ2VXICogMC43MikgOiBzYWZlWCArIGJhZGdlVyAvIDI7XG4gICAgY29uc3QgcGxheXNZID0gd2lkZVNpZGVzID8gY29uc29sZVkgOiBjb25zb2xlWSArIGJveEggLyAyICsgMjg7XG5cbiAgICBjb25zdCBkaXNjWCA9IHdpZGVTaWRlcyA/IHBsYXlzWCAtIGJhZGdlVyAtIDEwIDogc2FmZVggKyBiYWRnZVcgKiAxLjYyO1xuICAgIGNvbnN0IGRpc2NZID0gcGxheXNZO1xuXG4gICAgY29uc3Qgc3RhY2tMZWZ0ID0gd2lkZVNpZGVzICYmIGRpc2NYIC0gYmFkZ2VXIC8gMiA8IHNhZmVYO1xuICAgIGNvbnN0IGZpbmFsUGxheXNYID0gc3RhY2tMZWZ0ID8gc2FmZVggKyBiYWRnZVcgLyAyIDogcGxheXNYO1xuICAgIGNvbnN0IGZpbmFsUGxheXNZID0gc3RhY2tMZWZ0ID8gY29uc29sZVkgLSAyOCA6IHBsYXlzWTtcbiAgICBjb25zdCBmaW5hbERpc2NYID0gc3RhY2tMZWZ0ID8gc2FmZVggKyBiYWRnZVcgLyAyIDogZGlzY1g7XG4gICAgY29uc3QgZmluYWxEaXNjWSA9IHN0YWNrTGVmdCA/IGNvbnNvbGVZICsgMzAgOiBkaXNjWTtcblxuICAgIGNvbnN0IHBCb3ggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuZHJhd1RhY3RpbGVCYWRnZShcbiAgICAgIHBCb3gsXG4gICAgICBmaW5hbFBsYXlzWCAtIGJhZGdlVyAvIDIsXG4gICAgICBmaW5hbFBsYXlzWSAtIGJhZGdlSCAvIDIsXG4gICAgICBiYWRnZVcsXG4gICAgICBiYWRnZUgsXG4gICAgICAxMCxcbiAgICAgIDB4MTEzNjQ3LFxuICAgICAgMHgwODFiMjYsXG4gICAgICAweDA0MGUxNixcbiAgICAgIE5FT05fQ1lBTlxuICAgICk7XG4gICAgY29uc3QgcEljb24gPSBjcmVhdGVVaUljb25JbWFnZSh0aGlzLCAncGxheV9oYW5kJywgZmluYWxQbGF5c1ggLSBiYWRnZVcgKiAwLjIsIGZpbmFsUGxheXNZLCBjb3VudGVySWNvblN6KTtcbiAgICB0aGlzLnBsYXlzQ291bnRUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGZpbmFsUGxheXNYICsgYmFkZ2VXICogMC4yLCBmaW5hbFBsYXlzWSwgYCR7dGhpcy5wbGF5c0xlZnR9YCwge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX0ZBTUlMWSxcbiAgICAgICAgZm9udFNpemU6IGlzQ29tcGFjdCA/ICcyMXB4JyA6ICcyNXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzAwRjBGRicsXG4gICAgICAgIHNoYWRvdzogY3Jpc3BTaGFkb3csXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0UmVzb2x1dGlvbihURVhUX1JFUyk7XG5cbiAgICBjb25zdCBkQm94ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmRyYXdUYWN0aWxlQmFkZ2UoXG4gICAgICBkQm94LFxuICAgICAgZmluYWxEaXNjWCAtIGJhZGdlVyAvIDIsXG4gICAgICBmaW5hbERpc2NZIC0gYmFkZ2VIIC8gMixcbiAgICAgIGJhZGdlVyxcbiAgICAgIGJhZGdlSCxcbiAgICAgIDEwLFxuICAgICAgMHg0ZDEyMmQsXG4gICAgICAweDI2MDgxNixcbiAgICAgIDB4MTQwMzBiLFxuICAgICAgTkVPTl9QSU5LXG4gICAgKTtcbiAgICBjb25zdCBkSWNvbiA9IGNyZWF0ZVVpSWNvbkltYWdlKHRoaXMsICdkaXNjYXJkJywgZmluYWxEaXNjWCAtIGJhZGdlVyAqIDAuMiwgZmluYWxEaXNjWSwgY291bnRlckljb25Teik7XG4gICAgdGhpcy5kaXNjYXJkc0NvdW50VGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChmaW5hbERpc2NYICsgYmFkZ2VXICogMC4yLCBmaW5hbERpc2NZLCBgJHt0aGlzLmRpc2NhcmRzTGVmdH1gLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRkFNSUxZLFxuICAgICAgICBmb250U2l6ZTogaXNDb21wYWN0ID8gJzIxcHgnIDogJzI1cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjRkY1RUEzJyxcbiAgICAgICAgc2hhZG93OiBjcmlzcFNoYWRvdyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXRSZXNvbHV0aW9uKFRFWFRfUkVTKTtcblxuICAgIHRoaXMudGFibGVMYXllci5hZGQoW3BCb3gsIHBJY29uLCB0aGlzLnBsYXlzQ291bnRUZXh0LCBkQm94LCBkSWNvbiwgdGhpcy5kaXNjYXJkc0NvdW50VGV4dF0pO1xuXG4gICAgLy8gRGVjayBwaWxlIG9uIHJpZ2h0IHNpZGU6IGNhcmQgYmFjayBzdGFjayArIFtkZWNrIGljb25dICsgbnVtYmVyIHBpbGxcbiAgICBjb25zdCBkZWNrWCA9IHRoaXMudmlld1cgLSBzYWZlWCAtICh3aWRlU2lkZXMgPyA1NCA6IDQ0KTtcbiAgICBjb25zdCBkZWNrWSA9IHdpZGVTaWRlcyA/IGNvbnNvbGVZIDogcGxheXNZO1xuICAgIGlmICh0aGlzLnRleHR1cmVzLmV4aXN0cygnY2FyZF9iYWNrJykpIHtcbiAgICAgIGNvbnN0IGRlY2tIID0gd2lkZVNpZGVzID8gNzYgOiA0NDtcbiAgICAgIGNvbnN0IGRlY2tXID0gTWF0aC5yb3VuZChkZWNrSCAqICgyNDggLyAzNTQpKTtcbiAgICAgIGNvbnN0IGRlY2tTY2FsZSA9IGRlY2tIIC8gMzU0O1xuICAgICAgY29uc3QgZGVja0dsb3cgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgZGVja0dsb3cubGluZVN0eWxlKDYsIE5FT05fR09MRCwgMC4xNCk7XG4gICAgICBkZWNrR2xvdy5zdHJva2VSb3VuZGVkUmVjdChkZWNrWCAtIGRlY2tXIC8gMiAtIDIsIGRlY2tZIC0gZGVja0ggLyAyIC0gMiwgZGVja1cgKyA0LCBkZWNrSCArIDQsIDgpO1xuICAgICAgZGVja0dsb3cubGluZVN0eWxlKDIsIE5FT05fR09MRCwgMC40NSk7XG4gICAgICBkZWNrR2xvdy5zdHJva2VSb3VuZGVkUmVjdChkZWNrWCAtIGRlY2tXIC8gMiwgZGVja1kgLSBkZWNrSCAvIDIsIGRlY2tXLCBkZWNrSCwgNik7XG4gICAgICBjb25zdCBiYWNrMiA9IHRoaXMuYWRkLmltYWdlKGRlY2tYICsgMywgZGVja1kgLSAzLCAnY2FyZF9iYWNrJywgJ3RyaW1tZWQnKS5zZXRTY2FsZShkZWNrU2NhbGUpLnNldEFscGhhKDAuNzUpO1xuICAgICAgY29uc3QgYmFjazEgPSB0aGlzLmFkZC5pbWFnZShkZWNrWCwgZGVja1ksICdjYXJkX2JhY2snLCAndHJpbW1lZCcpLnNldFNjYWxlKGRlY2tTY2FsZSk7XG4gICAgICB0aGlzLnRhYmxlTGF5ZXIuYWRkKFtkZWNrR2xvdywgYmFjazIsIGJhY2sxXSk7XG4gICAgfVxuICAgIGNvbnN0IGRlY2tQaWxsVyA9IDcyO1xuICAgIGNvbnN0IGRlY2tQaWxsWSA9IGRlY2tZICsgKHdpZGVTaWRlcyA/IDM3IDogMTkpO1xuICAgIGNvbnN0IGRlY2tQaWxsID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmRyYXdUYWN0aWxlQmFkZ2UoXG4gICAgICBkZWNrUGlsbCxcbiAgICAgIGRlY2tYIC0gZGVja1BpbGxXIC8gMixcbiAgICAgIGRlY2tQaWxsWSAtIDEyLFxuICAgICAgZGVja1BpbGxXLFxuICAgICAgMjQsXG4gICAgICA3LFxuICAgICAgMHgxODFmMzgsXG4gICAgICAweDBiMGYxZSxcbiAgICAgIDB4MDUwNzBmLFxuICAgICAgTkVPTl9HT0xEXG4gICAgKTtcbiAgICBjb25zdCBkZWNrSWNvbiA9IGNyZWF0ZVVpSWNvbkltYWdlKHRoaXMsICdkZWNrJywgZGVja1ggLSAxNSwgZGVja1BpbGxZLCAxNik7XG4gICAgdGhpcy5kZWNrQ291bnRUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGRlY2tYICsgMTIsIGRlY2tQaWxsWSwgYCR7dGhpcy5kZWNrLmxlbmd0aH1gLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRkFNSUxZLFxuICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjRkZEMTY2JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXRSZXNvbHV0aW9uKFRFWFRfUkVTKTtcbiAgICB0aGlzLnRhYmxlTGF5ZXIuYWRkKFtkZWNrUGlsbCwgZGVja0ljb24sIHRoaXMuZGVja0NvdW50VGV4dF0pO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZEFjdGlvbkJhcih5OiBudW1iZXIsIGg6IG51bWJlciwgaXNDb21wYWN0OiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgZ2FwID0gaXNDb21wYWN0ID8gOCA6IDE0O1xuICAgIGNvbnN0IHBsYXlXID0gaXNDb21wYWN0ID8gOTggOiAxMjg7XG4gICAgY29uc3QgZGlzY1cgPSBpc0NvbXBhY3QgPyA4OCA6IDExNDtcbiAgICBjb25zdCBzb3J0VyA9IGlzQ29tcGFjdCA/IDc2IDogOTQ7XG4gICAgY29uc3QgdG90YWxXID0gc29ydFcgKiAyICsgcGxheVcgKyBkaXNjVyArIGdhcCAqIDM7XG4gICAgY29uc3Qgc3RhcnRYID0gdGhpcy52aWV3VyAvIDIgLSB0b3RhbFcgLyAyO1xuICAgIGNvbnN0IGZzID0gaXNDb21wYWN0ID8gMTMgOiAxNTtcblxuICAgIHRoaXMuc29ydFJhbmtCdG4gPSB0aGlzLmNyZWF0ZUJ1dHRvbihcbiAgICAgIHN0YXJ0WCArIHNvcnRXIC8gMixcbiAgICAgIHksXG4gICAgICBzb3J0VyxcbiAgICAgIGgsXG4gICAgICAnXHU3MEI5XHU2NTcwJyxcbiAgICAgIDB4MWIyNTQ2LFxuICAgICAgTkVPTl9HT0xELFxuICAgICAgZnMsXG4gICAgICAoKSA9PiB0aGlzLmhhbmRsZVNvcnQoJ3JhbmsnKSxcbiAgICAgICdzb3J0X3JhbmsnXG4gICAgKTtcbiAgICB0aGlzLnNvcnRTdWl0QnRuID0gdGhpcy5jcmVhdGVCdXR0b24oXG4gICAgICBzdGFydFggKyBzb3J0VyArIGdhcCArIHNvcnRXIC8gMixcbiAgICAgIHksXG4gICAgICBzb3J0VyxcbiAgICAgIGgsXG4gICAgICAnXHU4MkIxXHU4MjcyJyxcbiAgICAgIDB4MWIyNTQ2LFxuICAgICAgTkVPTl9HT0xELFxuICAgICAgZnMsXG4gICAgICAoKSA9PiB0aGlzLmhhbmRsZVNvcnQoJ3N1aXQnKSxcbiAgICAgICdzb3J0X3N1aXQnXG4gICAgKTtcbiAgICB0aGlzLnBsYXlCdG4gPSB0aGlzLmNyZWF0ZUJ1dHRvbihcbiAgICAgIHN0YXJ0WCArIChzb3J0VyArIGdhcCkgKiAyICsgcGxheVcgLyAyLFxuICAgICAgeSxcbiAgICAgIHBsYXlXLFxuICAgICAgaCxcbiAgICAgICdcdTUxRkFcdTcyNEMnLFxuICAgICAgMHgwMDdhOGYsXG4gICAgICBORU9OX0dPTEQsXG4gICAgICBmcyArIDIsXG4gICAgICAoKSA9PiB0aGlzLmhhbmRsZVBsYXlIYW5kKCksXG4gICAgICAncGxheV9oYW5kJ1xuICAgICk7XG4gICAgdGhpcy5kaXNjYXJkQnRuID0gdGhpcy5jcmVhdGVCdXR0b24oXG4gICAgICBzdGFydFggKyAoc29ydFcgKyBnYXApICogMiArIHBsYXlXICsgZ2FwICsgZGlzY1cgLyAyLFxuICAgICAgeSxcbiAgICAgIGRpc2NXLFxuICAgICAgaCxcbiAgICAgICdcdTVGMDNcdTcyNEMnLFxuICAgICAgMHg5OTE5NGUsXG4gICAgICBORU9OX1BJTkssXG4gICAgICBmcyArIDEsXG4gICAgICAoKSA9PiB0aGlzLmhhbmRsZURpc2NhcmQoKSxcbiAgICAgICdkaXNjYXJkJ1xuICAgICk7XG5cbiAgICB0aGlzLnRhYmxlTGF5ZXIuYWRkKFtcbiAgICAgIHRoaXMuc29ydFJhbmtCdG4uY29udGFpbmVyLFxuICAgICAgdGhpcy5zb3J0U3VpdEJ0bi5jb250YWluZXIsXG4gICAgICB0aGlzLnBsYXlCdG4uY29udGFpbmVyLFxuICAgICAgdGhpcy5kaXNjYXJkQnRuLmNvbnRhaW5lcixcbiAgICBdKTtcbiAgfVxuXG4gIHByaXZhdGUgY2xlYXJDYXJkVmlld3MoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBjdiBvZiB0aGlzLmNhcmRWaWV3cykgY3YuZGVzdHJveSgpO1xuICAgIHRoaXMuY2FyZFZpZXdzID0gW107XG4gICAgdGhpcy5oYW5kTGF5ZXIucmVtb3ZlQWxsKHRydWUpO1xuICB9XG5cbiAgcHJpdmF0ZSByZXN0b3JlSGFuZFpPcmRlcigpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGN2IG9mIHRoaXMuY2FyZFZpZXdzKSB7XG4gICAgICBpZiAoY3YuY29udGFpbmVyLmFjdGl2ZSkge1xuICAgICAgICB0aGlzLmhhbmRMYXllci5icmluZ1RvVG9wKGN2LmNvbnRhaW5lcik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWJ1aWxkSGFuZFZpZXdzKCk6IHZvaWQge1xuICAgIHRoaXMuY2xlYXJDYXJkVmlld3MoKTtcbiAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICBmb3IgKGNvbnN0IGNhcmQgb2YgdGhpcy5oYW5kKSB7XG4gICAgICBjb25zdCBjdiA9IGNyZWF0ZVBsYXlpbmdDYXJkVmlldyh0aGlzLCBjYXJkLCB0aGlzLmhhbmRDYXJkVywgdGhpcy5oYW5kQ2FyZEgsIHtcbiAgICAgICAgZGVidWZmZWQ6IHRoaXMuaXNDYXJkRGVidWZmZWQoY2FyZCksXG4gICAgICB9KTtcbiAgICAgIGN2LmNvbnRhaW5lci5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgICBjdi5jb250YWluZXIub24oJ3BvaW50ZXJkb3duJywgKCkgPT4gdGhpcy50b2dnbGVDYXJkU2VsZWN0aW9uKGNhcmQuaWQpKTtcbiAgICAgIGN2LmNvbnRhaW5lci5vbigncG9pbnRlcm92ZXInLCAoKSA9PiB7XG4gICAgICAgIGlmICghdGhpcy5pc0FuaW1hdGluZykge1xuICAgICAgICAgIHRoaXMuaGFuZExheWVyLmJyaW5nVG9Ub3AoY3YuY29udGFpbmVyKTtcbiAgICAgICAgICBjdi5zZXRIb3ZlcmVkKHRydWUpO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICAgIGN2LmNvbnRhaW5lci5vbigncG9pbnRlcm91dCcsICgpID0+IHtcbiAgICAgICAgY3Yuc2V0SG92ZXJlZChmYWxzZSk7XG4gICAgICAgIHRoaXMucmVzdG9yZUhhbmRaT3JkZXIoKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5oYW5kTGF5ZXIuYWRkKGN2LmNvbnRhaW5lcik7XG4gICAgICB0aGlzLmNhcmRWaWV3cy5wdXNoKGN2KTtcbiAgICB9XG5cbiAgICB0aGlzLnJlcG9zaXRpb25IYW5kVmlld3MoZmFsc2UpO1xuICAgIGZvciAoY29uc3QgY3Ygb2YgdGhpcy5jYXJkVmlld3MpIHtcbiAgICAgIGN2LnNldFNlbGVjdGVkKHRoaXMuc2VsZWN0ZWRJZHMuaGFzKGN2LmNhcmQuaWQpLCB0cnVlKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlcG9zaXRpb25IYW5kVmlld3MoYW5pbWF0ZTogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IGNvdW50ID0gdGhpcy5jYXJkVmlld3MubGVuZ3RoO1xuICAgIGlmIChjb3VudCA9PT0gMCkgcmV0dXJuO1xuXG4gICAgY29uc3QgbWF4U3ByZWFkID0gTWF0aC5taW4odGhpcy52aWV3VyAtIDMyLCAodGhpcy5oYW5kQ2FyZFcgKyAxMikgKiBNYXRoLm1heCgxLCBjb3VudCAtIDEpICsgdGhpcy5oYW5kQ2FyZFcpO1xuICAgIGNvbnN0IHN0ZXBYID0gY291bnQgPiAxID8gTWF0aC5taW4odGhpcy5oYW5kQ2FyZFcgKyAxMiwgKG1heFNwcmVhZCAtIHRoaXMuaGFuZENhcmRXKSAvIChjb3VudCAtIDEpKSA6IDA7XG4gICAgY29uc3Qgc3RhcnRYID0gdGhpcy52aWV3VyAvIDIgLSAoKGNvdW50IC0gMSkgKiBzdGVwWCkgLyAyO1xuXG4gICAgdGhpcy5jYXJkVmlld3MuZm9yRWFjaCgoY3YsIGkpID0+IHtcbiAgICAgIGNvbnN0IG5vcm0gPSBjb3VudCA+IDEgPyAoaSAvIChjb3VudCAtIDEpKSAqIDIgLSAxIDogMDtcbiAgICAgIGNvbnN0IHggPSBNYXRoLnJvdW5kKHN0YXJ0WCArIGkgKiBzdGVwWCk7XG4gICAgICAvLyBLZWVwIGNhcmRzIHVwcmlnaHQgKGFuZ2xlID0gMCkgd2l0aCBhIGdlbnRsZSBhcmNoIHNvIHNtYWxsIGNvcm5lci9jaGlwIHRleHQgc3RheXMgcmF6b3Itc2hhcnBcbiAgICAgIGNvbnN0IHkgPSBNYXRoLnJvdW5kKHRoaXMuaGFuZENlbnRlclkgKyBub3JtICogbm9ybSAqIDYpO1xuICAgICAgY3YuYmFzZVggPSB4O1xuICAgICAgY3YuYmFzZVkgPSB5O1xuICAgICAgY3YuYmFzZUFuZ2xlID0gMDtcblxuICAgICAgY29uc3QgdGFyZ2V0WSA9IHkgLSAoY3Yuc2VsZWN0ZWQgPyBNYXRoLnJvdW5kKHRoaXMuaGFuZENhcmRIICogMC4xOSkgOiAwKTtcbiAgICAgIGlmIChhbmltYXRlKSB7XG4gICAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgICAgdGFyZ2V0czogY3YuY29udGFpbmVyLFxuICAgICAgICAgIHgsXG4gICAgICAgICAgeTogdGFyZ2V0WSxcbiAgICAgICAgICBhbmdsZTogMCxcbiAgICAgICAgICBkdXJhdGlvbjogMTgwLFxuICAgICAgICAgIGVhc2U6ICdTaW5lLmVhc2VPdXQnLFxuICAgICAgICB9KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGN2LmNvbnRhaW5lci5zZXRQb3NpdGlvbih4LCB0YXJnZXRZKTtcbiAgICAgICAgY3YuY29udGFpbmVyLnNldEFuZ2xlKDApO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBhbmltYXRlSGFuZERlYWwoKTogdm9pZCB7XG4gICAgdGhpcy5jYXJkVmlld3MuZm9yRWFjaCgoY3YsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgZGVzdFkgPSBjdi5jb250YWluZXIueTtcbiAgICAgIGN2LmNvbnRhaW5lci55ID0gZGVzdFkgKyA0NjtcbiAgICAgIGN2LmNvbnRhaW5lci5hbHBoYSA9IDA7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBjdi5jb250YWluZXIsXG4gICAgICAgIHk6IGRlc3RZLFxuICAgICAgICBhbHBoYTogMSxcbiAgICAgICAgZHVyYXRpb246IDIxMCxcbiAgICAgICAgZGVsYXk6IGlkeCAqIDI4LFxuICAgICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICAgIH0pO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVIYW5kUHJldmlld0FuZEJ1dHRvbnMoKTogdm9pZCB7XG4gICAgY29uc3Qgc2VsZWN0ZWRDYXJkcyA9IHRoaXMuaGFuZC5maWx0ZXIoKGMpID0+IHRoaXMuc2VsZWN0ZWRJZHMuaGFzKGMuaWQpKTtcbiAgICBjb25zdCBldmFsUmVzID0gZXZhbHVhdGVQb2tlckhhbmQoc2VsZWN0ZWRDYXJkcyk7XG4gICAgY29uc3QgYmxvY2tlZFJlYXNvbiA9IHRoaXMuZ2V0UGxheUJsb2NrZWRSZWFzb24oc2VsZWN0ZWRDYXJkcywgZXZhbFJlcyk7XG5cbiAgICBpZiAoYmxvY2tlZFJlYXNvbikge1xuICAgICAgdGhpcy5zZXRQcmV2aWV3Q291bnRlcnMoYmxvY2tlZFJlYXNvbiwgZXZhbFJlcz8uYmFzZUNoaXBzID8/IDAsIGV2YWxSZXM/LmJhc2VNdWx0ID8/IDAsIDAsICcjRkY2NkE4JywgdW5kZWZpbmVkLCAnYmFuJyk7XG4gICAgfSBlbHNlIGlmIChldmFsUmVzKSB7XG4gICAgICBjb25zdCBzaG9ydEhhbmROYW1lID0gZXZhbFJlcy5pY29uSWQgPT09ICdyb3lhbF9mbHVzaCcgPyAnXHU3Njg3XHU1QkI2JyA6IGV2YWxSZXMuaGFuZE5hbWU7XG4gICAgICB0aGlzLnNldFByZXZpZXdDb3VudGVycyhcbiAgICAgICAgc2hvcnRIYW5kTmFtZSxcbiAgICAgICAgZXZhbFJlcy5iYXNlQ2hpcHMsXG4gICAgICAgIGV2YWxSZXMuYmFzZU11bHQsXG4gICAgICAgIGV2YWxSZXMuYmFzZUNoaXBzICogZXZhbFJlcy5iYXNlTXVsdCxcbiAgICAgICAgJyNGRkY4RTcnLFxuICAgICAgICBldmFsUmVzLmljb25JZFxuICAgICAgKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgbXVzdEZpdmUgPSB0aGlzLmN1cnJlbnRCbGluZC5ib3NzUnVsZT8uaWQgPT09ICdtdXN0X3BsYXlfZml2ZSc7XG4gICAgICB0aGlzLnNldFByZXZpZXdDb3VudGVycyhcbiAgICAgICAgbXVzdEZpdmUgPyAnNScgOiAnMS01JyxcbiAgICAgICAgMCxcbiAgICAgICAgMCxcbiAgICAgICAgMCxcbiAgICAgICAgbXVzdEZpdmUgPyAnI0ZGNjZBOCcgOiAnI0I4RDRGNScsXG4gICAgICAgIHVuZGVmaW5lZCxcbiAgICAgICAgbXVzdEZpdmUgPyAnY2FyZHNfNScgOiAnc2VsZWN0X2NhcmRzJ1xuICAgICAgKTtcbiAgICB9XG5cbiAgICBjb25zdCBjYW5BY3QgPSB0aGlzLnNjcmVlblN0YXRlID09PSAncGxheWluZycgJiYgIXRoaXMuaXNBbmltYXRpbmc7XG4gICAgY29uc3QgaGFzU2VsID0gc2VsZWN0ZWRDYXJkcy5sZW5ndGggPiAwO1xuICAgIHRoaXMucGxheUJ0bj8uc2V0RW5hYmxlZChjYW5BY3QgJiYgaGFzU2VsICYmIHRoaXMucGxheXNMZWZ0ID4gMCAmJiAhYmxvY2tlZFJlYXNvbik7XG4gICAgdGhpcy5kaXNjYXJkQnRuPy5zZXRFbmFibGVkKGNhbkFjdCAmJiBoYXNTZWwgJiYgdGhpcy5kaXNjYXJkc0xlZnQgPiAwKTtcbiAgICB0aGlzLnNvcnRSYW5rQnRuPy5zZXRFbmFibGVkKGNhbkFjdCk7XG4gICAgdGhpcy5zb3J0U3VpdEJ0bj8uc2V0RW5hYmxlZChjYW5BY3QpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXRQcmV2aWV3Q291bnRlcnMoXG4gICAgaGFuZE5hbWU6IHN0cmluZyxcbiAgICBjaGlwczogbnVtYmVyLFxuICAgIG11bHQ6IG51bWJlcixcbiAgICBwcmV2aWV3VG90YWw6IG51bWJlcixcbiAgICB0aXRsZUNvbG9yID0gJyNGRkY4RTcnLFxuICAgIGljb25JZD86IEhhbmRJY29uSWQsXG4gICAgc3RhdHVzSWNvbklkPzogVWlJY29uSWRcbiAgKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnNjZW5lQWN0aXZlIHx8ICF0aGlzLnByZXZpZXdIYW5kVGV4dD8uc2NlbmUpIHJldHVybjtcbiAgICBjb25zdCBkaXNwbGF5TmFtZSA9IGljb25JZCA9PT0gJ3JveWFsX2ZsdXNoJyA/ICdcdTc2ODdcdTVCQjYnIDogaGFuZE5hbWU7XG4gICAgdGhpcy5wcmV2aWV3SGFuZFRleHQuc2V0VGV4dChkaXNwbGF5TmFtZSk7XG4gICAgdGhpcy5wcmV2aWV3SGFuZFRleHQuc2V0Q29sb3IodGl0bGVDb2xvcik7XG4gICAgaWYgKHRoaXMucHJldmlld0NoaXBzVGV4dD8uc2NlbmUpIHRoaXMucHJldmlld0NoaXBzVGV4dC5zZXRUZXh0KGAke2NoaXBzfWApO1xuICAgIGlmICh0aGlzLnByZXZpZXdNdWx0VGV4dD8uc2NlbmUpIHRoaXMucHJldmlld011bHRUZXh0LnNldFRleHQoYCR7bXVsdH1gKTtcbiAgICBpZiAodGhpcy5wcmV2aWV3VG90YWxUZXh0Py5zY2VuZSkgdGhpcy5wcmV2aWV3VG90YWxUZXh0LnNldFRleHQocHJldmlld1RvdGFsID4gMCA/IGBcdTIyNDggJHtwcmV2aWV3VG90YWx9YCA6ICcnKTtcblxuICAgIGNvbnN0IGFjdGl2ZUljb24gPSBpY29uSWQgPyB0aGlzLnByZXZpZXdIYW5kSWNvbiA6IHN0YXR1c0ljb25JZCA/IHRoaXMucHJldmlld1N0YXR1c0ljb24gOiB1bmRlZmluZWQ7XG4gICAgY29uc3QgaW5hY3RpdmVJY29uID0gaWNvbklkID8gdGhpcy5wcmV2aWV3U3RhdHVzSWNvbiA6IHRoaXMucHJldmlld0hhbmRJY29uO1xuICAgIGlmIChpbmFjdGl2ZUljb24/LnNjZW5lKSBpbmFjdGl2ZUljb24uc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICBpZiAoYWN0aXZlSWNvbj8uc2NlbmUpIHtcbiAgICAgIGNvbnN0IGtleSA9IGljb25JZCA/IGhhbmRJY29uVGV4dHVyZUtleShpY29uSWQpIDogdWlJY29uVGV4dHVyZUtleShzdGF0dXNJY29uSWQhKTtcbiAgICAgIGlmICh0aGlzLnRleHR1cmVzLmV4aXN0cyhrZXkpKSBhY3RpdmVJY29uLnNldFRleHR1cmUoa2V5KTtcbiAgICAgIGNvbnN0IHN6ID0gaWNvbklkID8gdGhpcy5wcmV2aWV3SGFuZEljb25TaXplIDogdGhpcy5wcmV2aWV3SGFuZEljb25TaXplIC0gMjtcbiAgICAgIGFjdGl2ZUljb24uc2V0RGlzcGxheVNpemUoc3osIHN6KTtcbiAgICAgIGFjdGl2ZUljb24uc2V0VmlzaWJsZSh0cnVlKTtcblxuICAgICAgY29uc3QgZ2FwID0gNztcbiAgICAgIGNvbnN0IHRleHRXID0gdGhpcy5wcmV2aWV3SGFuZFRleHQud2lkdGg7XG4gICAgICBjb25zdCB0b3RhbFcgPSBzeiArIGdhcCArIHRleHRXO1xuICAgICAgY29uc3QgY2VudGVyWCA9IHRoaXMuY29uc29sZUJvdW5kcy54IC0gKHByZXZpZXdUb3RhbCA+IDAgPyAyOCA6IDApO1xuICAgICAgY29uc3QgbWluTGVmdCA9IHRoaXMuY29uc29sZUJvdW5kcy54IC0gdGhpcy5jb25zb2xlQm91bmRzLncgLyAyICsgMTI7XG4gICAgICBjb25zdCBsZWZ0WCA9IE1hdGgubWF4KG1pbkxlZnQsIGNlbnRlclggLSB0b3RhbFcgLyAyKTtcblxuICAgICAgYWN0aXZlSWNvbi5zZXRQb3NpdGlvbihNYXRoLnJvdW5kKGxlZnRYICsgc3ogLyAyKSwgTWF0aC5yb3VuZCh0aGlzLnByZXZpZXdIYW5kVGV4dC55KSk7XG4gICAgICB0aGlzLnByZXZpZXdIYW5kVGV4dC5zZXRPcmlnaW4oMCwgMC41KTtcbiAgICAgIHRoaXMucHJldmlld0hhbmRUZXh0LnNldFgoTWF0aC5yb3VuZChsZWZ0WCArIHN6ICsgZ2FwKSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucHJldmlld0hhbmRUZXh0LnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgICB0aGlzLnByZXZpZXdIYW5kVGV4dC5zZXRYKHRoaXMuY29uc29sZUJvdW5kcy54KTtcbiAgICB9XG4gIH1cblxuICAvLyA9PT09PT09PT09PT09PT09PT09PSBPVkVSTEFZUzogVElUTEUsIFNIT1AsIFZJQ1RPUlksIEdBTUUgT1ZFUiwgUEFZVEFCTEUgPT09PT09PT09PT09PT09PT09PT1cblxuICBwcml2YXRlIHJlbmRlclRpdGxlT3ZlcmxheSgpOiB2b2lkIHtcbiAgICB0aGlzLm92ZXJsYXlMYXllci5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgIT09ICd0aXRsZScpIHJldHVybjtcblxuICAgIGNvbnN0IGJhY2tkcm9wID0gdGhpcy5hZGQucmVjdGFuZ2xlKHRoaXMudmlld1cgLyAyLCB0aGlzLnZpZXdIIC8gMiwgdGhpcy52aWV3VywgdGhpcy52aWV3SCwgMHgwNDA2MGYsIDAuNzIpO1xuICAgIGJhY2tkcm9wLnNldEludGVyYWN0aXZlKCk7XG4gICAgdGhpcy5vdmVybGF5TGF5ZXIuYWRkKGJhY2tkcm9wKTtcblxuICAgIGlmICh0aGlzLnRleHR1cmVzLmV4aXN0cygnY2FyZF9iYWNrJykpIHtcbiAgICAgIGNvbnN0IGRlY0xlZnQgPSB0aGlzLmFkZC5pbWFnZSh0aGlzLnZpZXdXIC8gMiAtIDE0OCwgdGhpcy52aWV3SCAqIDAuNDQsICdjYXJkX2JhY2snLCAndHJpbW1lZCcpLnNldFNjYWxlKDAuMzQpLnNldEFuZ2xlKC0xNikuc2V0QWxwaGEoMC43NSk7XG4gICAgICBjb25zdCBkZWNSaWdodCA9IHRoaXMuYWRkLmltYWdlKHRoaXMudmlld1cgLyAyICsgMTQ4LCB0aGlzLnZpZXdIICogMC40NCwgJ2NhcmRfYmFjaycsICd0cmltbWVkJykuc2V0U2NhbGUoMC4zNCkuc2V0QW5nbGUoMTYpLnNldEFscGhhKDAuNzUpO1xuICAgICAgdGhpcy5vdmVybGF5TGF5ZXIuYWRkKFtkZWNMZWZ0LCBkZWNSaWdodF0pO1xuICAgIH1cblxuICAgIGNvbnN0IGlzQ29tcGFjdCA9IHRoaXMudmlld1cgPCA1MjA7XG4gICAgY29uc3QgY2FyZFcgPSBNYXRoLm1pbig0NjQsIHRoaXMudmlld1cgLSAzMik7XG4gICAgY29uc3QgY2FyZEggPSBNYXRoLm1pbigzMTIsIHRoaXMudmlld0ggLSA0MCk7XG4gICAgY29uc3QgcGFuZWwgPSB0aGlzLmFkZC5jb250YWluZXIodGhpcy52aWV3VyAvIDIsIHRoaXMudmlld0ggLyAyKTtcblxuICAgIGNvbnN0IGcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuZHJhd05lb25QYW5lbChnLCAtY2FyZFcgLyAyLCAtY2FyZEggLyAyLCBjYXJkVywgY2FyZEgsIDE4LCBORU9OX0dPTEQsIE5FT05fQ1lBTik7XG4gICAgZy5saW5lU3R5bGUoMi41LCBORU9OX0NZQU4sIDAuODUpO1xuICAgIGcubGluZUJldHdlZW4oLWNhcmRXICogMC4zNCwgLWNhcmRIIC8gMiArIDEsIC1jYXJkVyAqIDAuMDYsIC1jYXJkSCAvIDIgKyAxKTtcbiAgICBnLmxpbmVTdHlsZSgyLjUsIE5FT05fUElOSywgMC44NSk7XG4gICAgZy5saW5lQmV0d2VlbihjYXJkVyAqIDAuMDYsIC1jYXJkSCAvIDIgKyAxLCBjYXJkVyAqIDAuMzQsIC1jYXJkSCAvIDIgKyAxKTtcbiAgICBwYW5lbC5hZGQoZyk7XG5cbiAgICBjb25zdCB0aXRsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtY2FyZEggKiAwLjI4LCAnXHU5NzEzIFx1ODY3OSBcdTcyNEMgXHU2ODRDJywge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX0ZBTUlMWSxcbiAgICAgICAgZm9udFNpemU6IGAke2lzQ29tcGFjdCA/IDM2IDogNDZ9cHhgLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjRkZEMTY2JyxcbiAgICAgICAgc3Ryb2tlOiAnIzE2MEIxOCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNixcbiAgICAgICAgc2hhZG93OiB7IG9mZnNldFg6IDAsIG9mZnNldFk6IDMsIGNvbG9yOiAnI0ZGMkE4NScsIGJsdXI6IDEwLCBmaWxsOiB0cnVlIH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0UmVzb2x1dGlvbihURVhUX1JFUyk7XG4gICAgcGFuZWwuYWRkKHRpdGxlKTtcblxuICAgIC8vIENvbXBhY3QgdmlzdWFsIGljb24gYmFkZ2VzIHJlcGxhY2luZyBsb25nIGludHJvIHBhcmFncmFwaFxuICAgIGNvbnN0IGJhZGdlczogQXJyYXk8eyBpY29uOiBVaUljb25JZDsgdmFsOiBzdHJpbmc7IGJvcmRlcjogbnVtYmVyOyBjb2xvcjogc3RyaW5nIH0+ID0gW1xuICAgICAgeyBpY29uOiAnYmxpbmRfc21hbGwnLCB2YWw6IGBcdTAwRDcke01BWF9BTlRFU31gLCBib3JkZXI6IE5FT05fQ1lBTiwgY29sb3I6ICcjNENGNkZGJyB9LFxuICAgICAgeyBpY29uOiAnYmxpbmRfYm9zcycsIHZhbDogJ0JPU1MnLCBib3JkZXI6IE5FT05fUElOSywgY29sb3I6ICcjRkY2NkE4JyB9LFxuICAgICAgeyBpY29uOiAnam9rZXJfc2xvdCcsIHZhbDogYFx1MDBENyR7TUFYX0pPS0VSU31gLCBib3JkZXI6IE5FT05fR09MRCwgY29sb3I6ICcjRkZEMTY2JyB9LFxuICAgICAgdGhpcy5oaWdoU2NvcmUgPiAwXG4gICAgICAgID8geyBpY29uOiAnY3Jvd24nLCB2YWw6IGAke3RoaXMuaGlnaFNjb3JlfWAsIGJvcmRlcjogTkVPTl9HT0xELCBjb2xvcjogJyNGRkU0ODQnIH1cbiAgICAgICAgOiB7IGljb246ICd0YXJnZXQnLCB2YWw6ICczMDAnLCBib3JkZXI6IE5FT05fQ1lBTiwgY29sb3I6ICcjQThGQkZGJyB9LFxuICAgIF07XG5cbiAgICBjb25zdCBiR2FwID0gaXNDb21wYWN0ID8gNiA6IDEwO1xuICAgIGNvbnN0IGJXID0gTWF0aC5mbG9vcigoY2FyZFcgLSAzNiAtIGJHYXAgKiAoYmFkZ2VzLmxlbmd0aCAtIDEpKSAvIGJhZGdlcy5sZW5ndGgpO1xuICAgIGNvbnN0IGJIID0gNTQ7XG4gICAgY29uc3QgYlkgPSA0O1xuICAgIGNvbnN0IHRvdGFsQlcgPSBiYWRnZXMubGVuZ3RoICogYlcgKyAoYmFkZ2VzLmxlbmd0aCAtIDEpICogYkdhcDtcbiAgICBjb25zdCBzdGFydEJYID0gLXRvdGFsQlcgLyAyICsgYlcgLyAyO1xuXG4gICAgYmFkZ2VzLmZvckVhY2goKGIsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgYnggPSBzdGFydEJYICsgaWR4ICogKGJXICsgYkdhcCk7XG4gICAgICBjb25zdCBiZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBiZy5maWxsU3R5bGUoMHgwYzExMjQsIDAuOTQpO1xuICAgICAgYmcuZmlsbFJvdW5kZWRSZWN0KGJ4IC0gYlcgLyAyLCBiWSAtIGJIIC8gMiwgYlcsIGJILCA5KTtcbiAgICAgIGJnLmxpbmVTdHlsZSgxLjQsIGIuYm9yZGVyLCAwLjc4KTtcbiAgICAgIGJnLnN0cm9rZVJvdW5kZWRSZWN0KGJ4IC0gYlcgLyAyLCBiWSAtIGJIIC8gMiwgYlcsIGJILCA5KTtcbiAgICAgIGNvbnN0IGljID0gY3JlYXRlVWlJY29uSW1hZ2UodGhpcywgYi5pY29uLCBieCwgYlkgLSAxMCwgMjIpO1xuICAgICAgY29uc3QgdHggPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChieCwgYlkgKyAxNCwgYi52YWwsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiBGT05UX0ZBTUlMWSxcbiAgICAgICAgICBmb250U2l6ZTogaXNDb21wYWN0ID8gJzEycHgnIDogJzE0cHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiBiLmNvbG9yLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgICAgLnNldFJlc29sdXRpb24oVEVYVF9SRVMpO1xuICAgICAgcGFuZWwuYWRkKFtiZywgaWMsIHR4XSk7XG4gICAgfSk7XG5cbiAgICBjb25zdCBzdGFydEJ0biA9IHRoaXMuY3JlYXRlQnV0dG9uKFxuICAgICAgMCxcbiAgICAgIGNhcmRIICogMC4zMSxcbiAgICAgIE1hdGgubWluKDIwMCwgY2FyZFcgLSA2NCksXG4gICAgICA1MCxcbiAgICAgICdcdTVGMDBcdTU5Q0InLFxuICAgICAgMHgwMDdhOGYsXG4gICAgICBORU9OX0dPTEQsXG4gICAgICAyMixcbiAgICAgICgpID0+IHtcbiAgICAgICAgdGhpcy5zdGFydE5ld1J1bigpO1xuICAgICAgfSxcbiAgICAgICdzdGFydCdcbiAgICApO1xuXG4gICAgcGFuZWwuYWRkKHN0YXJ0QnRuLmNvbnRhaW5lcik7XG4gICAgdGhpcy5vdmVybGF5TGF5ZXIuYWRkKHBhbmVsKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyU2hvcE92ZXJsYXkoKTogdm9pZCB7XG4gICAgdGhpcy5vdmVybGF5TGF5ZXIucmVtb3ZlQWxsKHRydWUpO1xuICAgIGlmICh0aGlzLnNjcmVlblN0YXRlICE9PSAnc2hvcCcpIHJldHVybjtcblxuICAgIGNvbnN0IG5leHRCbGluZCA9IGdldEJsaW5kQ29uZmlnKHRoaXMucm91bmQgKyAxLCB0aGlzLmJvc3NTY2hlZHVsZSk7XG4gICAgY29uc3QgaXNDb21wYWN0ID0gdGhpcy52aWV3VyA8IDcyMCB8fCB0aGlzLnZpZXdIIDwgNTYwO1xuICAgIGNvbnN0IHBhbmVsVyA9IE1hdGgubWluKDcyMCwgdGhpcy52aWV3VyAtIDI0KTtcbiAgICBjb25zdCByYWNrQm90dG9tID0gKHRoaXMuam9rZXJTbG90UG9zaXRpb25zWzBdPy55ID8/IDEyMCkgKyAodGhpcy5qb2tlclNsb3RQb3NpdGlvbnNbMF0/LmggPz8gOTApIC8gMjtcbiAgICBjb25zdCBhdmFpbEggPSBNYXRoLm1heCgyNDUsIHRoaXMudmlld0ggLSByYWNrQm90dG9tIC0gMTYpO1xuICAgIGNvbnN0IHBhbmVsSCA9IE1hdGgubWluKGF2YWlsSCwgaXNDb21wYWN0ID8gMzM2IDogMzY4KTtcbiAgICBjb25zdCBwYW5lbFkgPSByYWNrQm90dG9tICsgcGFuZWxIIC8gMiArIDEyO1xuXG4gICAgY29uc3QgYmxvY2tlciA9IHRoaXMuYWRkLnJlY3RhbmdsZSh0aGlzLnZpZXdXIC8gMiwgcGFuZWxZLCB0aGlzLnZpZXdXLCBwYW5lbEggKyA0MCwgMHgwMzA1MGQsIDAuNzIpO1xuICAgIGJsb2NrZXIuc2V0SW50ZXJhY3RpdmUoKTtcbiAgICB0aGlzLm92ZXJsYXlMYXllci5hZGQoYmxvY2tlcik7XG5cbiAgICBjb25zdCBzaG9wID0gdGhpcy5hZGQuY29udGFpbmVyKHRoaXMudmlld1cgLyAyLCBwYW5lbFkpO1xuICAgIGNvbnN0IGJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmRyYXdOZW9uUGFuZWwoYmcsIC1wYW5lbFcgLyAyLCAtcGFuZWxIIC8gMiwgcGFuZWxXLCBwYW5lbEgsIDE2LCBORU9OX0dPTEQsIE5FT05fUElOSyk7XG4gICAgc2hvcC5hZGQoYmcpO1xuXG4gICAgLy8gSGVhZGVyOiBbc2hvcEljb25dIFx1NTU0Nlx1NUU5NyAgICsgICBjb21wYWN0IG5leHQtcm91bmQgJiBqb2tlci1zbG90IHBpbGxzXG4gICAgY29uc3QgaGVhZGVyWSA9IC1wYW5lbEggLyAyICsgMjU7XG4gICAgY29uc3Qgc2hvcEljb24gPSBjcmVhdGVVaUljb25JbWFnZSh0aGlzLCAnc2hvcCcsIC1wYW5lbFcgLyAyICsgMzAsIGhlYWRlclksIDI0KTtcbiAgICBjb25zdCB0aXRsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgtcGFuZWxXIC8gMiArIDQ4LCBoZWFkZXJZLCAnXHU1NTQ2XHU1RTk3Jywge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX0ZBTUlMWSxcbiAgICAgICAgZm9udFNpemU6IGlzQ29tcGFjdCA/ICcxOHB4JyA6ICcyMnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI0ZGRDE2NicsXG4gICAgICAgIHNoYWRvdzogeyBvZmZzZXRYOiAwLCBvZmZzZXRZOiAyLCBjb2xvcjogJyMwMDAwMDAnLCBibHVyOiA1LCBmaWxsOiB0cnVlIH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpXG4gICAgICAuc2V0UmVzb2x1dGlvbihURVhUX1JFUyk7XG4gICAgc2hvcC5hZGQoW3Nob3BJY29uLCB0aXRsZV0pO1xuXG4gICAgLy8gUmlnaHQtc2lkZSBjb21wYWN0IHN0YXR1cyBwaWxsczogW25leHRCbGluZEljb25dIFt0YXJnZXRJY29uXSBzY29yZSB8IChib3NzUnVsZSkgfCBbam9rZXJfc2xvdF0gTi81XG4gICAgY29uc3QgcmlnaHRQaWxsczogQXJyYXk8eyBpY29uOiBVaUljb25JZDsgdmFsOiBzdHJpbmc7IGJvcmRlcjogbnVtYmVyOyBjb2xvcjogc3RyaW5nIH0+ID0gW1xuICAgICAge1xuICAgICAgICBpY29uOiB0aGlzLmdldEJsaW5kSWNvbklkKG5leHRCbGluZC5ibGluZFR5cGUpLFxuICAgICAgICB2YWw6IGAke25leHRCbGluZC50YXJnZXRTY29yZX1gLFxuICAgICAgICBib3JkZXI6IG5leHRCbGluZC5ib3NzUnVsZSA/IE5FT05fUElOSyA6IE5FT05fQ1lBTixcbiAgICAgICAgY29sb3I6IG5leHRCbGluZC5ib3NzUnVsZSA/ICcjRkY2NkE4JyA6ICcjNENGNkZGJyxcbiAgICAgIH0sXG4gICAgXTtcbiAgICBpZiAobmV4dEJsaW5kLmJvc3NSdWxlKSB7XG4gICAgICByaWdodFBpbGxzLnB1c2goe1xuICAgICAgICBpY29uOiB0aGlzLmdldEJvc3NSdWxlSWNvbklkKG5leHRCbGluZC5ib3NzUnVsZSksXG4gICAgICAgIHZhbDogbmV4dEJsaW5kLmJvc3NSdWxlLnNob3J0RGVzYyxcbiAgICAgICAgYm9yZGVyOiBORU9OX1BJTkssXG4gICAgICAgIGNvbG9yOiAnI0ZGRDZFOCcsXG4gICAgICB9KTtcbiAgICB9XG4gICAgcmlnaHRQaWxscy5wdXNoKHtcbiAgICAgIGljb246ICdqb2tlcl9zbG90JyxcbiAgICAgIHZhbDogYCR7dGhpcy5vd25lZEpva2Vycy5sZW5ndGh9LyR7TUFYX0pPS0VSU31gLFxuICAgICAgYm9yZGVyOiBORU9OX0dPTEQsXG4gICAgICBjb2xvcjogJyNGRkQxNjYnLFxuICAgIH0pO1xuXG4gICAgbGV0IHBpbGxSaWdodCA9IHBhbmVsVyAvIDIgLSAxNDtcbiAgICBmb3IgKGxldCBpID0gcmlnaHRQaWxscy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcnAgPSByaWdodFBpbGxzW2ldO1xuICAgICAgY29uc3QgdHh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgaGVhZGVyWSwgcnAudmFsLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogRk9OVF9GQU1JTFksXG4gICAgICAgICAgZm9udFNpemU6IGlzQ29tcGFjdCA/ICcxMnB4JyA6ICcxNHB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogcnAuY29sb3IsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgICAuc2V0UmVzb2x1dGlvbihURVhUX1JFUyk7XG4gICAgICBjb25zdCBwdyA9IE1hdGgubWF4KDU4LCBNYXRoLnJvdW5kKHR4dC53aWR0aCArIDMyKSk7XG4gICAgICBjb25zdCBwaCA9IDI2O1xuICAgICAgY29uc3QgcHggPSBwaWxsUmlnaHQgLSBwdyAvIDI7XG4gICAgICBjb25zdCBwZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBwZy5maWxsU3R5bGUoMHgwYzExMjQsIDAuOTQpO1xuICAgICAgcGcuZmlsbFJvdW5kZWRSZWN0KHB4IC0gcHcgLyAyLCBoZWFkZXJZIC0gcGggLyAyLCBwdywgcGgsIDcpO1xuICAgICAgcGcubGluZVN0eWxlKDEuMywgcnAuYm9yZGVyLCAwLjc4KTtcbiAgICAgIHBnLnN0cm9rZVJvdW5kZWRSZWN0KHB4IC0gcHcgLyAyLCBoZWFkZXJZIC0gcGggLyAyLCBwdywgcGgsIDcpO1xuICAgICAgY29uc3QgaWMgPSBjcmVhdGVVaUljb25JbWFnZSh0aGlzLCBycC5pY29uLCBweCAtIHB3IC8gMiArIDE0LCBoZWFkZXJZLCAxNik7XG4gICAgICB0eHQuc2V0WChNYXRoLnJvdW5kKHB4IC0gcHcgLyAyICsgMjYgKyB0eHQud2lkdGggLyAyKSk7XG4gICAgICBzaG9wLmFkZChbcGcsIGljLCB0eHRdKTtcbiAgICAgIHBpbGxSaWdodCAtPSBwdyArIDg7XG4gICAgfVxuXG4gICAgLy8gMyBPZmZlciBjb2x1bW5zIChpY29uLWZpcnN0OiBKb2tlciBjYXJkICsgaWNvbiBlZmZlY3Qgc3RyaXAgKyBjb2luIGJ1eSBidXR0b24pXG4gICAgY29uc3QgY29sR2FwID0gaXNDb21wYWN0ID8gOCA6IDE2O1xuICAgIGNvbnN0IGNvbFcgPSBNYXRoLmZsb29yKChwYW5lbFcgLSAzNiAtIGNvbEdhcCAqIDIpIC8gMyk7XG4gICAgY29uc3QgalcgPSBNYXRoLm1pbihjb2xXIC0gMTQsIHBhbmVsSCA8IDI5MCA/IDU4IDogaXNDb21wYWN0ID8gODIgOiAxMDIpO1xuICAgIGNvbnN0IGpIID0gTWF0aC5yb3VuZChqVyAqIDEuMzIpO1xuICAgIGNvbnN0IGJveFRvcCA9IC1wYW5lbEggLyAyICsgNTI7XG4gICAgY29uc3QgYm94SCA9IHBhbmVsSCAtIDEyMDtcbiAgICBjb25zdCBjYXJkUm93WSA9IGJveFRvcCArIDE4ICsgakggLyAyO1xuXG4gICAgdGhpcy5zaG9wT2ZmZXJzLmZvckVhY2goKG9mZmVyLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGN4ID0gKGlkeCAtIDEpICogKGNvbFcgKyBjb2xHYXApO1xuICAgICAgY29uc3QgYm94ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGJveC5maWxsR3JhZGllbnRTdHlsZSgweDEzMTgzMCwgMHgxMzE4MzAsIDB4MDkwYzFhLCAweDA5MGMxYSwgMC45Mik7XG4gICAgICBib3guZmlsbFJvdW5kZWRSZWN0KGN4IC0gY29sVyAvIDIsIGJveFRvcCwgY29sVywgYm94SCwgMTEpO1xuICAgICAgYm94LmxpbmVTdHlsZSgxLjUsIG9mZmVyLnNvbGQgPyAweDMzM2M1OSA6IE5FT05fQ1lBTiwgb2ZmZXIuc29sZCA/IDAuNDUgOiAwLjY1KTtcbiAgICAgIGJveC5zdHJva2VSb3VuZGVkUmVjdChjeCAtIGNvbFcgLyAyLCBib3hUb3AsIGNvbFcsIGJveEgsIDExKTtcbiAgICAgIHNob3AuYWRkKGJveCk7XG5cbiAgICAgIGlmIChvZmZlci5zb2xkKSB7XG4gICAgICAgIGNvbnN0IHNvbGRJYyA9IGNyZWF0ZVVpSWNvbkltYWdlKHRoaXMsICdqb2tlcl9zbG90JywgY3gsIGJveFRvcCArIGJveEggKiAwLjQyLCAyOCkuc2V0QWxwaGEoMC4zNSk7XG4gICAgICAgIGNvbnN0IHNvbGRUeHQgPSB0aGlzLmFkZFxuICAgICAgICAgIC50ZXh0KGN4LCBib3hUb3AgKyBib3hIICogMC41OCwgJ1x1NURGMlx1OEQyRCcsIHtcbiAgICAgICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRkFNSUxZLFxuICAgICAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgICAgY29sb3I6ICcjNkM3QUEwJyxcbiAgICAgICAgICB9KVxuICAgICAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgICAgIC5zZXRSZXNvbHV0aW9uKFRFWFRfUkVTKTtcbiAgICAgICAgc2hvcC5hZGQoW3NvbGRJYywgc29sZFR4dF0pO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IGFmZm9yZGFibGUgPSB0aGlzLmNvaW5zID49IG9mZmVyLmRlZi5jb3N0O1xuICAgICAgY29uc3QgalZpZXcgPSBjcmVhdGVKb2tlckNhcmRWaWV3KHRoaXMsIG9mZmVyLmRlZiwgalcsIGpILCB7IHNob3dDb3N0OiB0cnVlLCBhZmZvcmRhYmxlIH0pO1xuICAgICAgalZpZXcuc2V0UG9zaXRpb24oY3gsIGNhcmRSb3dZKTtcbiAgICAgIGpWaWV3LnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICAgIGpWaWV3Lm9uKCdwb2ludGVyb3ZlcicsICgpID0+IHtcbiAgICAgICAgc2hvcC5icmluZ1RvVG9wKGpWaWV3KTtcbiAgICAgICAgdGhpcy50d2VlbnMua2lsbFR3ZWVuc09mKGpWaWV3KTtcbiAgICAgICAgdGhpcy50d2VlbnMuYWRkKHsgdGFyZ2V0czogalZpZXcsIHNjYWxlWDogMS4xMiwgc2NhbGVZOiAxLjEyLCBkdXJhdGlvbjogMTEwLCBlYXNlOiAnQmFjay5lYXNlT3V0JyB9KTtcbiAgICAgIH0pO1xuICAgICAgalZpZXcub24oJ3BvaW50ZXJvdXQnLCAoKSA9PiB7XG4gICAgICAgIHRoaXMudHdlZW5zLmtpbGxUd2VlbnNPZihqVmlldyk7XG4gICAgICAgIHRoaXMudHdlZW5zLmFkZCh7IHRhcmdldHM6IGpWaWV3LCBzY2FsZVg6IDEsIHNjYWxlWTogMSwgZHVyYXRpb246IDEwMCwgZWFzZTogJ1NpbmUuZWFzZU91dCcgfSk7XG4gICAgICB9KTtcbiAgICAgIHNob3AuYWRkKGpWaWV3KTtcblxuICAgICAgLy8gSWNvbi1maXJzdCBlZmZlY3Qgc3RyaXAgYmVsb3cgSm9rZXIgY2FyZCAobm8gcHJvc2UgZGVzY3JpcHRpb24hKVxuICAgICAgY29uc3Qgc3RyaXBZID0gTWF0aC5taW4oY2FyZFJvd1kgKyBqSCAvIDIgKyAyMiwgYm94VG9wICsgYm94SCAtIDY0KTtcbiAgICAgIGNvbnN0IHN0cmlwQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgY29uc3Qgc3RyaXBXID0gTWF0aC5taW4oY29sVyAtIDE0LCAxNTIpO1xuICAgICAgY29uc3Qgc3RyaXBIID0gMjg7XG4gICAgICBzdHJpcEJnLmZpbGxTdHlsZSgweDA5MGQxZiwgMC45NCk7XG4gICAgICBzdHJpcEJnLmZpbGxSb3VuZGVkUmVjdChjeCAtIHN0cmlwVyAvIDIsIHN0cmlwWSAtIHN0cmlwSCAvIDIsIHN0cmlwVywgc3RyaXBILCA3KTtcbiAgICAgIHN0cmlwQmcubGluZVN0eWxlKDEuMSwgTkVPTl9DWUFOLCAwLjU1KTtcbiAgICAgIHN0cmlwQmcuc3Ryb2tlUm91bmRlZFJlY3QoY3ggLSBzdHJpcFcgLyAyLCBzdHJpcFkgLSBzdHJpcEggLyAyLCBzdHJpcFcsIHN0cmlwSCwgNyk7XG4gICAgICBjb25zdCBlZmZTdHJpcCA9IHRoaXMuYnVpbGRKb2tlckVmZmVjdFN0cmlwKG9mZmVyLmRlZiwgY3gsIHN0cmlwWSwgaXNDb21wYWN0ID8gMTYgOiAxOSwgaXNDb21wYWN0ID8gMTMgOiAxNSk7XG4gICAgICBzaG9wLmFkZChbc3RyaXBCZywgZWZmU3RyaXBdKTtcblxuICAgICAgY29uc3QgYnV5QnRuID0gdGhpcy5jcmVhdGVCdXR0b24oXG4gICAgICAgIGN4LFxuICAgICAgICBib3hUb3AgKyBib3hIIC0gMjUsXG4gICAgICAgIE1hdGgubWluKGNvbFcgLSAxOCwgMTIwKSxcbiAgICAgICAgMzQsXG4gICAgICAgIGAke29mZmVyLmRlZi5jb3N0fWAsXG4gICAgICAgIGFmZm9yZGFibGUgPyAweDAwN2E4ZiA6IDB4MjQyYjQwLFxuICAgICAgICBhZmZvcmRhYmxlID8gTkVPTl9HT0xEIDogMHg1YzY4ODUsXG4gICAgICAgIGlzQ29tcGFjdCA/IDE0IDogMTYsXG4gICAgICAgICgpID0+IHtcbiAgICAgICAgICBpZiAodGhpcy5jb2lucyA8IG9mZmVyLmRlZi5jb3N0KSB7XG4gICAgICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdCYW5uZXIodGhpcy52aWV3VyAvIDIsIHBhbmVsWSAtIHBhbmVsSCAvIDIgKyAyMCwgJ1x1N0YzQVx1OTFEMScsICcjRkY0RDk0Jyk7XG4gICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgfVxuICAgICAgICAgIGlmICh0aGlzLm93bmVkSm9rZXJzLmxlbmd0aCA+PSBNQVhfSk9LRVJTKSB7XG4gICAgICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdCYW5uZXIodGhpcy52aWV3VyAvIDIsIHBhbmVsWSAtIHBhbmVsSCAvIDIgKyAyMCwgJ1x1NURGMlx1NkVFMScsICcjRkZEMTY2Jyk7XG4gICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgfVxuICAgICAgICAgIHRoaXMuY29pbnMgLT0gb2ZmZXIuZGVmLmNvc3Q7XG4gICAgICAgICAgdGhpcy5vd25lZEpva2Vycy5wdXNoKHtcbiAgICAgICAgICAgIHVpZDogYCR7b2ZmZXIuZGVmLmlkfV8ke0RhdGUubm93KCl9XyR7TWF0aC5yYW5kb20oKS50b1N0cmluZygzNikuc2xpY2UoMiwgNil9YCxcbiAgICAgICAgICAgIGRlZjogb2ZmZXIuZGVmLFxuICAgICAgICAgIH0pO1xuICAgICAgICAgIG9mZmVyLnNvbGQgPSB0cnVlO1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheUJ1eSgpO1xuICAgICAgICAgIHRoaXMucmVmcmVzaEh1ZFRleHRzKCk7XG4gICAgICAgICAgdGhpcy5sYXlvdXRBbGwodGhpcy52aWV3VywgdGhpcy52aWV3SCk7XG4gICAgICAgICAgdGhpcy5yZW5kZXJTaG9wT3ZlcmxheSgpO1xuICAgICAgICB9LFxuICAgICAgICAnY29pbidcbiAgICAgICk7XG4gICAgICBidXlCdG4uc2V0RW5hYmxlZChhZmZvcmRhYmxlKTtcbiAgICAgIHNob3AuYWRkKGJ1eUJ0bi5jb250YWluZXIpO1xuICAgIH0pO1xuXG4gICAgLy8gQm90dG9tIHNob3AgYWN0aW9uIGJ1dHRvbnM6IFtyZXJvbGxdIFx1NTIzN1x1NjVCMCAzICAgJiAgIFtuZXh0L2Jvc3NdIFx1N0VFN1x1N0VFRC9CT1NTXG4gICAgY29uc3QgcmVyb2xsQnRuID0gdGhpcy5jcmVhdGVCdXR0b24oXG4gICAgICAtTWF0aC5taW4oMTI2LCBwYW5lbFcgKiAwLjI0KSxcbiAgICAgIHBhbmVsSCAvIDIgLSAzMixcbiAgICAgIGlzQ29tcGFjdCA/IDEyNCA6IDE0OCxcbiAgICAgIDQwLFxuICAgICAgYFx1NTIzN1x1NjVCMCAke1JFUk9MTF9DT1NUfWAsXG4gICAgICB0aGlzLmNvaW5zID49IFJFUk9MTF9DT1NUID8gMHgyMDJiNTIgOiAweDIyMjgzYyxcbiAgICAgIE5FT05fQ1lBTixcbiAgICAgIGlzQ29tcGFjdCA/IDEzIDogMTUsXG4gICAgICAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLmNvaW5zIDwgUkVST0xMX0NPU1QpIHtcbiAgICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdCYW5uZXIodGhpcy52aWV3VyAvIDIsIHBhbmVsWSAtIHBhbmVsSCAvIDIgKyAyMCwgJ1x1N0YzQVx1OTFEMScsICcjRkY0RDk0Jyk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMuY29pbnMgLT0gUkVST0xMX0NPU1Q7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheUNvaW4oKTtcbiAgICAgICAgY29uc3Qgb3duZWRJZHMgPSBuZXcgU2V0KHRoaXMub3duZWRKb2tlcnMubWFwKChqKSA9PiBqLmRlZi5pZCkpO1xuICAgICAgICB0aGlzLnNob3BPZmZlcnMgPSBwaWNrU2hvcEpva2Vycyhvd25lZElkcywgMykubWFwKChkZWYpID0+ICh7IGRlZiwgc29sZDogZmFsc2UgfSkpO1xuICAgICAgICB0aGlzLnJlZnJlc2hIdWRUZXh0cygpO1xuICAgICAgICB0aGlzLnJlbmRlclNob3BPdmVybGF5KCk7XG4gICAgICB9LFxuICAgICAgJ3Jlcm9sbCdcbiAgICApO1xuICAgIHJlcm9sbEJ0bi5zZXRFbmFibGVkKHRoaXMuY29pbnMgPj0gUkVST0xMX0NPU1QpO1xuXG4gICAgY29uc3QgbmV4dEJ0biA9IHRoaXMuY3JlYXRlQnV0dG9uKFxuICAgICAgTWF0aC5taW4oMTI2LCBwYW5lbFcgKiAwLjI0KSxcbiAgICAgIHBhbmVsSCAvIDIgLSAzMixcbiAgICAgIGlzQ29tcGFjdCA/IDEzMiA6IDE2MCxcbiAgICAgIDQwLFxuICAgICAgbmV4dEJsaW5kLmJvc3NSdWxlID8gJ0JPU1MnIDogJ1x1N0VFN1x1N0VFRCcsXG4gICAgICBuZXh0QmxpbmQuYm9zc1J1bGUgPyAweDk5MTk0ZSA6IDB4MDA3YThmLFxuICAgICAgTkVPTl9HT0xELFxuICAgICAgaXNDb21wYWN0ID8gMTQgOiAxNixcbiAgICAgICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2VsZWN0KHRydWUpO1xuICAgICAgICB0aGlzLmJlZ2luUm91bmQodGhpcy5yb3VuZCArIDEpO1xuICAgICAgfSxcbiAgICAgIG5leHRCbGluZC5ib3NzUnVsZSA/ICdibGluZF9ib3NzJyA6ICduZXh0J1xuICAgICk7XG5cbiAgICBzaG9wLmFkZChbcmVyb2xsQnRuLmNvbnRhaW5lciwgbmV4dEJ0bi5jb250YWluZXJdKTtcbiAgICB0aGlzLm92ZXJsYXlMYXllci5hZGQoc2hvcCk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkU2V0dGxlbWVudFN0YXRDYXJkcyhcbiAgICBtb2RhbDogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcixcbiAgICBtb2RhbFc6IG51bWJlcixcbiAgICB5OiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY29uc3Qgc3RhdHM6IEFycmF5PHsgaWNvbjogVWlJY29uSWQ7IGxhYmVsOiBzdHJpbmc7IHZhbHVlOiBzdHJpbmc7IGJvcmRlcjogbnVtYmVyOyBjb2xvcjogc3RyaW5nIH0+ID0gW1xuICAgICAgeyBpY29uOiAnc2NvcmUnLCBsYWJlbDogJ1x1NTM1NVx1NjI0QicsIHZhbHVlOiBgJHt0aGlzLmJlc3RIYW5kU2NvcmV9YCwgYm9yZGVyOiBORU9OX0NZQU4sIGNvbG9yOiAnIzRDRjZGRicgfSxcbiAgICAgIHsgaWNvbjogJ3RhcmdldCcsIGxhYmVsOiAnXHU2MDNCXHU1MjA2JywgdmFsdWU6IGAke3RoaXMudG90YWxSdW5TY29yZX1gLCBib3JkZXI6IE5FT05fUElOSywgY29sb3I6ICcjRkY5NEM4JyB9LFxuICAgICAge1xuICAgICAgICBpY29uOiAnY3Jvd24nLFxuICAgICAgICBsYWJlbDogdGhpcy5pc05ld0hpZ2hTY29yZSA/ICdcdTY1QjBcdTlBRDgnIDogJ1x1NjcwMFx1OUFEOCcsXG4gICAgICAgIHZhbHVlOiBgJHt0aGlzLmhpZ2hTY29yZX1gLFxuICAgICAgICBib3JkZXI6IE5FT05fR09MRCxcbiAgICAgICAgY29sb3I6ICcjRkZEMTY2JyxcbiAgICAgIH0sXG4gICAgXTtcbiAgICBjb25zdCBnYXAgPSAxMDtcbiAgICBjb25zdCB0aWxlVyA9IE1hdGguZmxvb3IoKG1vZGFsVyAtIDQ0IC0gZ2FwICogMikgLyAzKTtcbiAgICBjb25zdCB0aWxlSCA9IDgyO1xuICAgIGNvbnN0IHN0YXJ0WCA9IC0odGlsZVcgKyBnYXApO1xuXG4gICAgc3RhdHMuZm9yRWFjaCgoc3QsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgdHggPSBzdGFydFggKyBpZHggKiAodGlsZVcgKyBnYXApO1xuICAgICAgY29uc3QgdGcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgdGcuZmlsbFN0eWxlKDB4MGMxMTI0LCAwLjk0KTtcbiAgICAgIHRnLmZpbGxSb3VuZGVkUmVjdCh0eCAtIHRpbGVXIC8gMiwgeSAtIHRpbGVIIC8gMiwgdGlsZVcsIHRpbGVILCAxMCk7XG4gICAgICB0Zy5saW5lU3R5bGUoMS41LCBzdC5ib3JkZXIsIDAuOCk7XG4gICAgICB0Zy5zdHJva2VSb3VuZGVkUmVjdCh0eCAtIHRpbGVXIC8gMiwgeSAtIHRpbGVIIC8gMiwgdGlsZVcsIHRpbGVILCAxMCk7XG5cbiAgICAgIGNvbnN0IGljID0gY3JlYXRlVWlJY29uSW1hZ2UodGhpcywgc3QuaWNvbiwgdHgsIHkgLSAyMCwgMjQpO1xuICAgICAgY29uc3QgbGJsID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQodHgsIHkgKyA0LCBzdC5sYWJlbCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRkFNSUxZLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjOUZCM0Q4JyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAgIC5zZXRSZXNvbHV0aW9uKFRFWFRfUkVTKTtcbiAgICAgIGNvbnN0IHZhbCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KHR4LCB5ICsgMjUsIHN0LnZhbHVlLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogRk9OVF9GQU1JTFksXG4gICAgICAgICAgZm9udFNpemU6ICcxN3B4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogc3QuY29sb3IsXG4gICAgICAgICAgc2hhZG93OiB7IG9mZnNldFg6IDAsIG9mZnNldFk6IDEsIGNvbG9yOiAnIzAwMDAwMCcsIGJsdXI6IDMsIGZpbGw6IHRydWUgfSxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAgIC5zZXRSZXNvbHV0aW9uKFRFWFRfUkVTKTtcbiAgICAgIG1vZGFsLmFkZChbdGcsIGljLCBsYmwsIHZhbF0pO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJWaWN0b3J5T3ZlcmxheSgpOiB2b2lkIHtcbiAgICB0aGlzLm92ZXJsYXlMYXllci5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgIT09ICd2aWN0b3J5JykgcmV0dXJuO1xuXG4gICAgY29uc3QgYmFja2Ryb3AgPSB0aGlzLmFkZC5yZWN0YW5nbGUodGhpcy52aWV3VyAvIDIsIHRoaXMudmlld0ggLyAyLCB0aGlzLnZpZXdXLCB0aGlzLnZpZXdILCAweDA0MDUwZCwgMC44Mik7XG4gICAgYmFja2Ryb3Auc2V0SW50ZXJhY3RpdmUoKTtcbiAgICB0aGlzLm92ZXJsYXlMYXllci5hZGQoYmFja2Ryb3ApO1xuXG4gICAgY29uc3QgdyA9IE1hdGgubWluKDQ0MCwgdGhpcy52aWV3VyAtIDMyKTtcbiAgICBjb25zdCBoID0gMzAwO1xuICAgIGNvbnN0IG1vZGFsID0gdGhpcy5hZGQuY29udGFpbmVyKHRoaXMudmlld1cgLyAyLCB0aGlzLnZpZXdIIC8gMik7XG5cbiAgICBjb25zdCBiZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5kcmF3TmVvblBhbmVsKGJnLCAtdyAvIDIsIC1oIC8gMiwgdywgaCwgMTgsIE5FT05fR09MRCwgTkVPTl9DWUFOKTtcbiAgICBtb2RhbC5hZGQoYmcpO1xuXG4gICAgY29uc3QgaGVhZGVyWSA9IC1oIC8gMiArIDQ0O1xuICAgIGNvbnN0IHRMID0gY3JlYXRlVWlJY29uSW1hZ2UodGhpcywgJ3Ryb3BoeScsIC03NCwgaGVhZGVyWSwgMzIpO1xuICAgIGNvbnN0IHRSID0gY3JlYXRlVWlJY29uSW1hZ2UodGhpcywgJ3Ryb3BoeScsIDc0LCBoZWFkZXJZLCAzMik7XG4gICAgY29uc3QgdGl0bGUgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgaGVhZGVyWSwgJ1x1OTAxQSBcdTUxNzMnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRkFNSUxZLFxuICAgICAgICBmb250U2l6ZTogJzM0cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjRkZEMTY2JyxcbiAgICAgICAgc3Ryb2tlOiAnIzFBMEIxNCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNSxcbiAgICAgICAgc2hhZG93OiB7IG9mZnNldFg6IDAsIG9mZnNldFk6IDIsIGNvbG9yOiAnI0ZGMkE4NScsIGJsdXI6IDEwLCBmaWxsOiB0cnVlIH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0UmVzb2x1dGlvbihURVhUX1JFUyk7XG4gICAgbW9kYWwuYWRkKFt0TCwgdFIsIHRpdGxlXSk7XG5cbiAgICB0aGlzLmJ1aWxkU2V0dGxlbWVudFN0YXRDYXJkcyhtb2RhbCwgdywgNCk7XG5cbiAgICBjb25zdCBlbmRsZXNzQnRuID0gdGhpcy5jcmVhdGVCdXR0b24oXG4gICAgICAtODIsXG4gICAgICBoIC8gMiAtIDQ0LFxuICAgICAgMTQ0LFxuICAgICAgNDYsXG4gICAgICAnXHU2NUUwXHU1QzNEJyxcbiAgICAgIDB4MDA3YThmLFxuICAgICAgTkVPTl9DWUFOLFxuICAgICAgMTcsXG4gICAgICAoKSA9PiB7XG4gICAgICAgIHRoaXMuZW5kbGVzc01vZGUgPSB0cnVlO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZWxlY3QodHJ1ZSk7XG4gICAgICAgIHRoaXMub3BlblNob3AoKTtcbiAgICAgIH0sXG4gICAgICAnZW5kbGVzcydcbiAgICApO1xuICAgIGNvbnN0IHJlc3RhcnRCdG4gPSB0aGlzLmNyZWF0ZUJ1dHRvbihcbiAgICAgIDgyLFxuICAgICAgaCAvIDIgLSA0NCxcbiAgICAgIDE0NCxcbiAgICAgIDQ2LFxuICAgICAgJ1x1OTFDRFx1NUYwMCcsXG4gICAgICAweDk5MTk0ZSxcbiAgICAgIE5FT05fR09MRCxcbiAgICAgIDE3LFxuICAgICAgKCkgPT4ge1xuICAgICAgICB0aGlzLnN0YXJ0TmV3UnVuKCk7XG4gICAgICB9LFxuICAgICAgJ3Jlc3RhcnQnXG4gICAgKTtcblxuICAgIG1vZGFsLmFkZChbZW5kbGVzc0J0bi5jb250YWluZXIsIHJlc3RhcnRCdG4uY29udGFpbmVyXSk7XG4gICAgdGhpcy5vdmVybGF5TGF5ZXIuYWRkKG1vZGFsKTtcbiAgICB0aGlzLnNwYXduR29sZGVuU3BhcmtCdXJzdCh0aGlzLnZpZXdXIC8gMiwgdGhpcy52aWV3SCAvIDIgLSA2MCwgMjIpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJHYW1lT3Zlck92ZXJsYXkoKTogdm9pZCB7XG4gICAgdGhpcy5vdmVybGF5TGF5ZXIucmVtb3ZlQWxsKHRydWUpO1xuICAgIGlmICh0aGlzLnNjcmVlblN0YXRlICE9PSAnZ2FtZW92ZXInKSByZXR1cm47XG5cbiAgICBjb25zdCBiYWNrZHJvcCA9IHRoaXMuYWRkLnJlY3RhbmdsZSh0aGlzLnZpZXdXIC8gMiwgdGhpcy52aWV3SCAvIDIsIHRoaXMudmlld1csIHRoaXMudmlld0gsIDB4MDQwNTBkLCAwLjgpO1xuICAgIGJhY2tkcm9wLnNldEludGVyYWN0aXZlKCk7XG4gICAgdGhpcy5vdmVybGF5TGF5ZXIuYWRkKGJhY2tkcm9wKTtcblxuICAgIGNvbnN0IHcgPSBNYXRoLm1pbig0NDAsIHRoaXMudmlld1cgLSAzMik7XG4gICAgY29uc3QgaCA9IDMyMDtcbiAgICBjb25zdCBtb2RhbCA9IHRoaXMuYWRkLmNvbnRhaW5lcih0aGlzLnZpZXdXIC8gMiwgdGhpcy52aWV3SCAvIDIpO1xuXG4gICAgY29uc3QgYmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuZHJhd05lb25QYW5lbChiZywgLXcgLyAyLCAtaCAvIDIsIHcsIGgsIDE4LCBORU9OX1BJTkssIE5FT05fR09MRCk7XG4gICAgbW9kYWwuYWRkKGJnKTtcblxuICAgIGNvbnN0IGhlYWRlclkgPSAtaCAvIDIgKyA0MDtcbiAgICBjb25zdCBza3VsbEljID0gY3JlYXRlVWlJY29uSW1hZ2UodGhpcywgJ3NrdWxsJywgLTYyLCBoZWFkZXJZLCAzMCk7XG4gICAgY29uc3QgdGl0bGUgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMTAsIGhlYWRlclksICdcdTdFRDMgXHU2NzVGJywge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX0ZBTUlMWSxcbiAgICAgICAgZm9udFNpemU6ICczMnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI0ZGNUVBMycsXG4gICAgICAgIHNoYWRvdzogeyBvZmZzZXRYOiAwLCBvZmZzZXRZOiAyLCBjb2xvcjogJyMwMDAwMDAnLCBibHVyOiA2LCBmaWxsOiB0cnVlIH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0UmVzb2x1dGlvbihURVhUX1JFUyk7XG5cbiAgICAvLyBDb21wYWN0IGZhaWxlZC1yb3VuZCBwaWxsOiBbYmxpbmRJY29uXSAxLzggIFtzY29yZUljb25dIHNjb3JlIC8gdGFyZ2V0XG4gICAgY29uc3QgcGlsbFkgPSAtaCAvIDIgKyA4NDtcbiAgICBjb25zdCBwaWxsVyA9IE1hdGgubWluKDI2NCwgdyAtIDQwKTtcbiAgICBjb25zdCBwaWxsSCA9IDMwO1xuICAgIGNvbnN0IHBpbGxCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgcGlsbEJnLmZpbGxTdHlsZSgweDI0MDkxOSwgMC45NCk7XG4gICAgcGlsbEJnLmZpbGxSb3VuZGVkUmVjdCgtcGlsbFcgLyAyLCBwaWxsWSAtIHBpbGxIIC8gMiwgcGlsbFcsIHBpbGxILCA4KTtcbiAgICBwaWxsQmcubGluZVN0eWxlKDEuMywgTkVPTl9QSU5LLCAwLjc4KTtcbiAgICBwaWxsQmcuc3Ryb2tlUm91bmRlZFJlY3QoLXBpbGxXIC8gMiwgcGlsbFkgLSBwaWxsSCAvIDIsIHBpbGxXLCBwaWxsSCwgOCk7XG4gICAgY29uc3QgYkljID0gY3JlYXRlVWlJY29uSW1hZ2UodGhpcywgdGhpcy5nZXRCbGluZEljb25JZCh0aGlzLmN1cnJlbnRCbGluZC5ibGluZFR5cGUpLCAtcGlsbFcgLyAyICsgMjIsIHBpbGxZLCAxOCk7XG4gICAgY29uc3QgYlR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgtcGlsbFcgLyAyICsgMzYsIHBpbGxZLCB0aGlzLmdldEJsaW5kTGFiZWxUZXh0KCksIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9GQU1JTFksXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogdGhpcy5nZXRCbGluZExhYmVsQ29sb3IoKSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSlcbiAgICAgIC5zZXRSZXNvbHV0aW9uKFRFWFRfUkVTKTtcbiAgICBjb25zdCBzSWMgPSBjcmVhdGVVaUljb25JbWFnZSh0aGlzLCAndGFyZ2V0JywgNCwgcGlsbFksIDE4KTtcbiAgICBjb25zdCBzVHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDE4LCBwaWxsWSwgYCR7dGhpcy5zY29yZX0vJHt0aGlzLnRhcmdldFNjb3JlfWAsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9GQU1JTFksXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNGRkQwRTQnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KVxuICAgICAgLnNldFJlc29sdXRpb24oVEVYVF9SRVMpO1xuICAgIG1vZGFsLmFkZChbc2t1bGxJYywgdGl0bGUsIHBpbGxCZywgYkljLCBiVHh0LCBzSWMsIHNUeHRdKTtcblxuICAgIHRoaXMuYnVpbGRTZXR0bGVtZW50U3RhdENhcmRzKG1vZGFsLCB3LCAxNik7XG5cbiAgICBjb25zdCByZXN0YXJ0QnRuID0gdGhpcy5jcmVhdGVCdXR0b24oXG4gICAgICAwLFxuICAgICAgaCAvIDIgLSA0MixcbiAgICAgIDE4MCxcbiAgICAgIDQ2LFxuICAgICAgJ1x1OTFDRFx1NUYwMCcsXG4gICAgICAweDAwN2E4ZixcbiAgICAgIE5FT05fR09MRCxcbiAgICAgIDE5LFxuICAgICAgKCkgPT4ge1xuICAgICAgICB0aGlzLnN0YXJ0TmV3UnVuKCk7XG4gICAgICB9LFxuICAgICAgJ3Jlc3RhcnQnXG4gICAgKTtcblxuICAgIG1vZGFsLmFkZChyZXN0YXJ0QnRuLmNvbnRhaW5lcik7XG4gICAgdGhpcy5vdmVybGF5TGF5ZXIuYWRkKG1vZGFsKTtcbiAgfVxuXG4gIHByaXZhdGUgdG9nZ2xlUGF5dGFibGUoKTogdm9pZCB7XG4gICAgdGhpcy5wYXl0YWJsZU9wZW4gPSAhdGhpcy5wYXl0YWJsZU9wZW47XG4gICAgdGhpcy5hdWRpby5wbGF5U2VsZWN0KHRoaXMucGF5dGFibGVPcGVuKTtcbiAgICBpZiAodGhpcy5wYXl0YWJsZU9wZW4pIHRoaXMucmVuZGVyUGF5dGFibGVNb2RhbCgpO1xuICAgIGVsc2UgdGhpcy5tb2RhbExheWVyLnJlbW92ZUFsbCh0cnVlKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyUGF5dGFibGVNb2RhbCgpOiB2b2lkIHtcbiAgICB0aGlzLm1vZGFsTGF5ZXIucmVtb3ZlQWxsKHRydWUpO1xuICAgIGlmICghdGhpcy5wYXl0YWJsZU9wZW4pIHJldHVybjtcblxuICAgIGNvbnN0IGJsb2NrZXIgPSB0aGlzLmFkZC5yZWN0YW5nbGUodGhpcy52aWV3VyAvIDIsIHRoaXMudmlld0ggLyAyLCB0aGlzLnZpZXdXLCB0aGlzLnZpZXdILCAweDAzMDUwZCwgMC43Nik7XG4gICAgYmxvY2tlci5zZXRJbnRlcmFjdGl2ZSgpO1xuICAgIGJsb2NrZXIub24oJ3BvaW50ZXJkb3duJywgKCkgPT4gdGhpcy50b2dnbGVQYXl0YWJsZSgpKTtcbiAgICB0aGlzLm1vZGFsTGF5ZXIuYWRkKGJsb2NrZXIpO1xuXG4gICAgY29uc3QgaXNDb21wYWN0ID0gdGhpcy52aWV3VyA8IDUyMCB8fCB0aGlzLnZpZXdIIDwgNTYwO1xuICAgIGNvbnN0IHcgPSBNYXRoLm1pbig0NjAsIHRoaXMudmlld1cgLSAyMik7XG4gICAgY29uc3QgaCA9IE1hdGgubWluKDU0OCwgdGhpcy52aWV3SCAtIDIyKTtcbiAgICBjb25zdCBtb2RhbCA9IHRoaXMuYWRkLmNvbnRhaW5lcih0aGlzLnZpZXdXIC8gMiwgdGhpcy52aWV3SCAvIDIpO1xuXG4gICAgY29uc3QgYmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuZHJhd05lb25QYW5lbChiZywgLXcgLyAyLCAtaCAvIDIsIHcsIGgsIDE2LCBORU9OX0NZQU4sIE5FT05fR09MRCk7XG4gICAgbW9kYWwuYWRkKGJnKTtcblxuICAgIGNvbnN0IGhlYWRlclkgPSAtaCAvIDIgKyAoaXNDb21wYWN0ID8gMjIgOiAyNik7XG4gICAgY29uc3QgaGVhZGVySWMgPSBjcmVhdGVVaUljb25JbWFnZSh0aGlzLCAncGF5dGFibGUnLCAtMzYsIGhlYWRlclksIGlzQ29tcGFjdCA/IDIwIDogMjQpO1xuICAgIGNvbnN0IGhlYWRlciA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgxMiwgaGVhZGVyWSwgJ1x1NzI0Q1x1NTc4QicsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9GQU1JTFksXG4gICAgICAgIGZvbnRTaXplOiBpc0NvbXBhY3QgPyAnMThweCcgOiAnMjJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNGRkQxNjYnLFxuICAgICAgICBzaGFkb3c6IHsgb2Zmc2V0WDogMCwgb2Zmc2V0WTogMiwgY29sb3I6ICcjMDAwMDAwJywgYmx1cjogNSwgZmlsbDogdHJ1ZSB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldFJlc29sdXRpb24oVEVYVF9SRVMpO1xuICAgIG1vZGFsLmFkZChbaGVhZGVySWMsIGhlYWRlcl0pO1xuXG4gICAgY29uc3Qgcm93U3RhcnQgPSAtaCAvIDIgKyAoaXNDb21wYWN0ID8gNDQgOiA1Mik7XG4gICAgY29uc3QgZm9vdGVyU3BhY2UgPSBpc0NvbXBhY3QgPyA1MCA6IDU4O1xuICAgIGNvbnN0IHJvd0ggPSBNYXRoLmZsb29yKChoIC0gKHJvd1N0YXJ0ICsgaCAvIDIpIC0gZm9vdGVyU3BhY2UpIC8gUEFZVEFCTEVfUk9XUy5sZW5ndGgpO1xuICAgIGNvbnN0IGljb25Cb3hTaXplID0gTWF0aC5tYXgoMjQsIE1hdGgubWluKDM2LCByb3dIIC0gNSkpO1xuICAgIGNvbnN0IGljb25TaXplID0gTWF0aC5tYXgoMjAsIGljb25Cb3hTaXplIC0gNCk7XG4gICAgY29uc3QgcGlsbEggPSBNYXRoLm1heCgyMCwgTWF0aC5taW4oMjYsIHJvd0ggLSAxMCkpO1xuICAgIGNvbnN0IGNoaXBzUGlsbFcgPSBpc0NvbXBhY3QgPyA2OCA6IDgwO1xuICAgIGNvbnN0IG11bHRQaWxsVyA9IGlzQ29tcGFjdCA/IDU2IDogNjQ7XG4gICAgY29uc3QgcGlsbEljb25TeiA9IE1hdGgubWF4KDEzLCBNYXRoLm1pbigxNywgcGlsbEggLSA2KSk7XG4gICAgY29uc3QgcmlnaHRQYWQgPSBpc0NvbXBhY3QgPyAxNiA6IDIyO1xuXG4gICAgUEFZVEFCTEVfUk9XUy5mb3JFYWNoKChwLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IHJ5ID0gcm93U3RhcnQgKyBpZHggKiByb3dIICsgcm93SCAvIDI7XG4gICAgICBjb25zdCBpc1JveWFsID0gcC5pY29uSWQgPT09ICdyb3lhbF9mbHVzaCc7XG4gICAgICBjb25zdCBpc1RvcFRpZXIgPSBpc1JveWFsIHx8IHAuaWNvbklkID09PSAnc3RyYWlnaHRfZmx1c2gnO1xuXG4gICAgICBjb25zdCByb3dCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICByb3dCZy5maWxsU3R5bGUoaXNSb3lhbCA/IDB4MjQxODM4IDogaWR4ICUgMiA9PT0gMCA/IDB4MTYxYzM2IDogMHgwZjE0MjgsIGlzUm95YWwgPyAwLjkgOiAwLjgpO1xuICAgICAgcm93QmcuZmlsbFJvdW5kZWRSZWN0KC13IC8gMiArIDEyLCByeSAtIHJvd0ggLyAyICsgMiwgdyAtIDI0LCByb3dIIC0gNCwgNyk7XG4gICAgICBpZiAoaXNUb3BUaWVyKSB7XG4gICAgICAgIHJvd0JnLmxpbmVTdHlsZSgxLjEsIGlzUm95YWwgPyBORU9OX0dPTEQgOiBORU9OX1BJTkssIGlzUm95YWwgPyAwLjY1IDogMC40KTtcbiAgICAgICAgcm93Qmcuc3Ryb2tlUm91bmRlZFJlY3QoLXcgLyAyICsgMTIsIHJ5IC0gcm93SCAvIDIgKyAyLCB3IC0gMjQsIHJvd0ggLSA0LCA3KTtcbiAgICAgIH1cbiAgICAgIG1vZGFsLmFkZChyb3dCZyk7XG5cbiAgICAgIC8vIExlZnQgaWNvbiBzbG90ICsgY3Jpc3AgbmVvbiBwaXhlbC1hcnQgaGFuZCBpY29uXG4gICAgICBjb25zdCBpY29uQ2VudGVyWCA9IC13IC8gMiArIDE4ICsgaWNvbkJveFNpemUgLyAyO1xuICAgICAgY29uc3QgaWNvbkZyYW1lID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGljb25GcmFtZS5maWxsU3R5bGUoMHgwNzBhMTcsIDAuOTYpO1xuICAgICAgaWNvbkZyYW1lLmZpbGxSb3VuZGVkUmVjdChcbiAgICAgICAgaWNvbkNlbnRlclggLSBpY29uQm94U2l6ZSAvIDIsXG4gICAgICAgIHJ5IC0gaWNvbkJveFNpemUgLyAyLFxuICAgICAgICBpY29uQm94U2l6ZSxcbiAgICAgICAgaWNvbkJveFNpemUsXG4gICAgICAgIDZcbiAgICAgICk7XG4gICAgICBpY29uRnJhbWUubGluZVN0eWxlKDEuMiwgaXNSb3lhbCA/IE5FT05fR09MRCA6IGlkeCAlIDIgPT09IDAgPyBORU9OX0NZQU4gOiBORU9OX1BJTkssIDAuNjUpO1xuICAgICAgaWNvbkZyYW1lLnN0cm9rZVJvdW5kZWRSZWN0KFxuICAgICAgICBpY29uQ2VudGVyWCAtIGljb25Cb3hTaXplIC8gMixcbiAgICAgICAgcnkgLSBpY29uQm94U2l6ZSAvIDIsXG4gICAgICAgIGljb25Cb3hTaXplLFxuICAgICAgICBpY29uQm94U2l6ZSxcbiAgICAgICAgNlxuICAgICAgKTtcbiAgICAgIGNvbnN0IGhhbmRJY29uID0gY3JlYXRlSGFuZEljb25JbWFnZSh0aGlzLCBwLmljb25JZCwgaWNvbkNlbnRlclgsIHJ5LCBpY29uU2l6ZSk7XG4gICAgICBtb2RhbC5hZGQoW2ljb25GcmFtZSwgaGFuZEljb25dKTtcblxuICAgICAgLy8gU2hvcnQgaGFuZCBsYWJlbCBkaXJlY3RseSB0byB0aGUgcmlnaHQgb2YgdGhlIGljb25cbiAgICAgIGNvbnN0IG5hbWVYID0gaWNvbkNlbnRlclggKyBpY29uQm94U2l6ZSAvIDIgKyAoaXNDb21wYWN0ID8gOCA6IDEyKTtcbiAgICAgIGNvbnN0IG5hbWUgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChuYW1lWCwgcnksIHAubmFtZSwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRkFNSUxZLFxuICAgICAgICAgIGZvbnRTaXplOiBpc0NvbXBhY3QgPyAnMTRweCcgOiAnMTZweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6IGlzUm95YWwgPyAnI0ZGRDcwMCcgOiAnI0ZGRjhFNycsXG4gICAgICAgICAgc2hhZG93OiB7IG9mZnNldFg6IDAsIG9mZnNldFk6IDEsIGNvbG9yOiAnIzAwMDAwMCcsIGJsdXI6IDMsIGZpbGw6IHRydWUgfSxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLCAwLjUpXG4gICAgICAgIC5zZXRSZXNvbHV0aW9uKFRFWFRfUkVTKTtcblxuICAgICAgLy8gUmlnaHQtYWxpZ25lZCBbY2hpcEljb25dIE4gXHUwMEQ3IFttdWx0SWNvbl0gTSBuZW9uIHBpbGxzXG4gICAgICBjb25zdCBtdWx0UmlnaHRYID0gdyAvIDIgLSByaWdodFBhZDtcbiAgICAgIGNvbnN0IG11bHRDZW50ZXJYID0gbXVsdFJpZ2h0WCAtIG11bHRQaWxsVyAvIDI7XG4gICAgICBjb25zdCB4U2lnblggPSBtdWx0UmlnaHRYIC0gbXVsdFBpbGxXIC0gKGlzQ29tcGFjdCA/IDEwIDogMTIpO1xuICAgICAgY29uc3QgY2hpcHNDZW50ZXJYID0geFNpZ25YIC0gKGlzQ29tcGFjdCA/IDEwIDogMTIpIC0gY2hpcHNQaWxsVyAvIDI7XG5cbiAgICAgIGNvbnN0IHBpbGxzR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIHBpbGxzR2Z4LmZpbGxTdHlsZSgweDA3MjYzNiwgMC45Nik7XG4gICAgICBwaWxsc0dmeC5maWxsUm91bmRlZFJlY3QoY2hpcHNDZW50ZXJYIC0gY2hpcHNQaWxsVyAvIDIsIHJ5IC0gcGlsbEggLyAyLCBjaGlwc1BpbGxXLCBwaWxsSCwgNik7XG4gICAgICBwaWxsc0dmeC5saW5lU3R5bGUoMS4yLCBORU9OX0NZQU4sIDAuOCk7XG4gICAgICBwaWxsc0dmeC5zdHJva2VSb3VuZGVkUmVjdChjaGlwc0NlbnRlclggLSBjaGlwc1BpbGxXIC8gMiwgcnkgLSBwaWxsSCAvIDIsIGNoaXBzUGlsbFcsIHBpbGxILCA2KTtcblxuICAgICAgcGlsbHNHZnguZmlsbFN0eWxlKDB4MzYwODIwLCAwLjk2KTtcbiAgICAgIHBpbGxzR2Z4LmZpbGxSb3VuZGVkUmVjdChtdWx0Q2VudGVyWCAtIG11bHRQaWxsVyAvIDIsIHJ5IC0gcGlsbEggLyAyLCBtdWx0UGlsbFcsIHBpbGxILCA2KTtcbiAgICAgIHBpbGxzR2Z4LmxpbmVTdHlsZSgxLjIsIE5FT05fUElOSywgMC44NSk7XG4gICAgICBwaWxsc0dmeC5zdHJva2VSb3VuZGVkUmVjdChtdWx0Q2VudGVyWCAtIG11bHRQaWxsVyAvIDIsIHJ5IC0gcGlsbEggLyAyLCBtdWx0UGlsbFcsIHBpbGxILCA2KTtcblxuICAgICAgY29uc3QgY0ljID0gY3JlYXRlVWlJY29uSW1hZ2UodGhpcywgJ2NoaXAnLCBjaGlwc0NlbnRlclggLSBjaGlwc1BpbGxXICogMC4yNiwgcnksIHBpbGxJY29uU3opO1xuICAgICAgY29uc3QgY2hpcHNUeHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChjaGlwc0NlbnRlclggKyBjaGlwc1BpbGxXICogMC4xNCwgcnksIGAke3AuYmFzZUNoaXBzfWAsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiBGT05UX0ZBTUlMWSxcbiAgICAgICAgICBmb250U2l6ZTogaXNDb21wYWN0ID8gJzEzcHgnIDogJzE0cHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnI0E4RkJGRicsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAgIC5zZXRSZXNvbHV0aW9uKFRFWFRfUkVTKTtcblxuICAgICAgY29uc3QgeFR4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KHhTaWduWCwgcnksICdcdTAwRDcnLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogRk9OVF9GQU1JTFksXG4gICAgICAgICAgZm9udFNpemU6IGlzQ29tcGFjdCA/ICcxNHB4JyA6ICcxNnB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogJyNGRkQ3MDAnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgICAuc2V0UmVzb2x1dGlvbihURVhUX1JFUyk7XG5cbiAgICAgIGNvbnN0IG1JYyA9IGNyZWF0ZVVpSWNvbkltYWdlKHRoaXMsICdtdWx0JywgbXVsdENlbnRlclggLSBtdWx0UGlsbFcgKiAwLjI1LCByeSwgcGlsbEljb25Teik7XG4gICAgICBjb25zdCBtdWx0VHh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQobXVsdENlbnRlclggKyBtdWx0UGlsbFcgKiAwLjE2LCByeSwgYCR7cC5iYXNlTXVsdH1gLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogRk9OVF9GQU1JTFksXG4gICAgICAgICAgZm9udFNpemU6IGlzQ29tcGFjdCA/ICcxM3B4JyA6ICcxNHB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogJyNGRkQxRTYnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgICAuc2V0UmVzb2x1dGlvbihURVhUX1JFUyk7XG5cbiAgICAgIG1vZGFsLmFkZChbbmFtZSwgcGlsbHNHZngsIGNJYywgY2hpcHNUeHQsIHhUeHQsIG1JYywgbXVsdFR4dF0pO1xuICAgIH0pO1xuXG4gICAgY29uc3QgY2xvc2VCdG4gPSB0aGlzLmNyZWF0ZUJ1dHRvbihcbiAgICAgIDAsXG4gICAgICBoIC8gMiAtIChpc0NvbXBhY3QgPyAyNSA6IDI5KSxcbiAgICAgIDExOCxcbiAgICAgIGlzQ29tcGFjdCA/IDMyIDogMzYsXG4gICAgICAnXHU1MTczXHU5NUVEJyxcbiAgICAgIDB4MWEyMzQyLFxuICAgICAgTkVPTl9HT0xELFxuICAgICAgMTUsXG4gICAgICAoKSA9PiB7XG4gICAgICAgIHRoaXMudG9nZ2xlUGF5dGFibGUoKTtcbiAgICAgIH0sXG4gICAgICAnY2xvc2UnXG4gICAgKTtcbiAgICBtb2RhbC5hZGQoY2xvc2VCdG4uY29udGFpbmVyKTtcbiAgICB0aGlzLm1vZGFsTGF5ZXIuYWRkKG1vZGFsKTtcbiAgfVxuXG4gIC8vID09PT09PT09PT09PT09PT09PT09IFZJU1VBTCBIRUxQRVJTICYgRkVFREJBQ0sgPT09PT09PT09PT09PT09PT09PT1cblxuICBwcml2YXRlIHNoaWZ0Q29sb3IoaGV4OiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiBudW1iZXIge1xuICAgIGNvbnN0IHIgPSBQaGFzZXIuTWF0aC5DbGFtcCgoKGhleCA+PiAxNikgJiAweGZmKSArIGRlbHRhLCAwLCAyNTUpO1xuICAgIGNvbnN0IGcgPSBQaGFzZXIuTWF0aC5DbGFtcCgoKGhleCA+PiA4KSAmIDB4ZmYpICsgZGVsdGEsIDAsIDI1NSk7XG4gICAgY29uc3QgYiA9IFBoYXNlci5NYXRoLkNsYW1wKChoZXggJiAweGZmKSArIGRlbHRhLCAwLCAyNTUpO1xuICAgIHJldHVybiAociA8PCAxNikgfCAoZyA8PCA4KSB8IGI7XG4gIH1cblxuICBwcml2YXRlIGRyYXdOZW9uUGFuZWwoXG4gICAgZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgdzogbnVtYmVyLFxuICAgIGg6IG51bWJlcixcbiAgICByYWRpdXM6IG51bWJlcixcbiAgICBib3JkZXJDb2xvcjogbnVtYmVyLFxuICAgIGlubmVyQWNjZW50PzogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGcubGluZVN0eWxlKDgsIGJvcmRlckNvbG9yLCAwLjEpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoeCAtIDMsIHkgLSAzLCB3ICsgNiwgaCArIDYsIHJhZGl1cyArIDMpO1xuICAgIGcubGluZVN0eWxlKDQsIGJvcmRlckNvbG9yLCAwLjIpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoeCAtIDEsIHkgLSAxLCB3ICsgMiwgaCArIDIsIHJhZGl1cyArIDEpO1xuXG4gICAgZy5maWxsU3R5bGUoMHgwMjAzMDksIDAuNjUpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KHggKyAyLCB5ICsgNSwgdywgaCwgcmFkaXVzKTtcblxuICAgIGcuZmlsbFN0eWxlKDB4MDkwYzFhLCAwLjk2KTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdCh4LCB5LCB3LCBoLCByYWRpdXMpO1xuICAgIGcuZmlsbFN0eWxlKDB4MTYxYzM2LCAwLjQ1KTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdCh4ICsgMSwgeSArIDEsIHcgLSAyLCBNYXRoLm1heCgxMiwgaCAqIDAuNDIpLCB7XG4gICAgICB0bDogTWF0aC5tYXgoNCwgcmFkaXVzIC0gMSksXG4gICAgICB0cjogTWF0aC5tYXgoNCwgcmFkaXVzIC0gMSksXG4gICAgICBibDogMixcbiAgICAgIGJyOiAyLFxuICAgIH0pO1xuXG4gICAgZy5saW5lU3R5bGUoMS40LCAweGZmZmZmZiwgMC4yKTtcbiAgICBnLmxpbmVCZXR3ZWVuKHggKyByYWRpdXMsIHkgKyAyLCB4ICsgdyAtIHJhZGl1cywgeSArIDIpO1xuXG4gICAgZy5saW5lU3R5bGUoMi4yLCBib3JkZXJDb2xvciwgMC45NCk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdCh4LCB5LCB3LCBoLCByYWRpdXMpO1xuXG4gICAgaWYgKGlubmVyQWNjZW50ICE9PSB1bmRlZmluZWQgJiYgdyA+IDgwICYmIGggPiA0MCkge1xuICAgICAgZy5saW5lU3R5bGUoMSwgaW5uZXJBY2NlbnQsIDAuMjgpO1xuICAgICAgZy5zdHJva2VSb3VuZGVkUmVjdCh4ICsgNSwgeSArIDUsIHcgLSAxMCwgaCAtIDEwLCBNYXRoLm1heCg0LCByYWRpdXMgLSA0KSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3VGFjdGlsZUJhZGdlKFxuICAgIGc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcyxcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICAgcmFkaXVzOiBudW1iZXIsXG4gICAgdG9wQ29sb3I6IG51bWJlcixcbiAgICBib3R0b21Db2xvcjogbnVtYmVyLFxuICAgIGxpcENvbG9yOiBudW1iZXIsXG4gICAgYm9yZGVyQ29sb3I6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBnLmZpbGxTdHlsZSgweDAyMDMwYSwgMC42Mik7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoeCArIDEsIHkgKyA1LCB3LCBoLCByYWRpdXMpO1xuXG4gICAgZy5maWxsU3R5bGUobGlwQ29sb3IsIDEpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KHgsIHkgKyAzLCB3LCBoLCByYWRpdXMpO1xuXG4gICAgZy5maWxsU3R5bGUoYm90dG9tQ29sb3IsIDEpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KHgsIHksIHcsIGggLSAxLCByYWRpdXMpO1xuICAgIGcuZmlsbFN0eWxlKHRvcENvbG9yLCAwLjgyKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdCh4ICsgMSwgeSArIDEsIHcgLSAyLCBNYXRoLm1heCg2LCAoaCAtIDIpICogMC41MiksIHtcbiAgICAgIHRsOiBNYXRoLm1heCgzLCByYWRpdXMgLSAxKSxcbiAgICAgIHRyOiBNYXRoLm1heCgzLCByYWRpdXMgLSAxKSxcbiAgICAgIGJsOiAyLFxuICAgICAgYnI6IDIsXG4gICAgfSk7XG5cbiAgICBnLmZpbGxTdHlsZSgweGZmZmZmZiwgMC4xMik7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoeCArIDMsIHkgKyAyLCB3IC0gNiwgTWF0aC5tYXgoNCwgaCAqIDAuMjgpLCB7XG4gICAgICB0bDogTWF0aC5tYXgoMiwgcmFkaXVzIC0gMiksXG4gICAgICB0cjogTWF0aC5tYXgoMiwgcmFkaXVzIC0gMiksXG4gICAgICBibDogMixcbiAgICAgIGJyOiAyLFxuICAgIH0pO1xuXG4gICAgZy5saW5lU3R5bGUoMS4yLCAweGZmZmZmZiwgMC4zNik7XG4gICAgZy5saW5lQmV0d2Vlbih4ICsgcmFkaXVzLCB5ICsgMS41LCB4ICsgdyAtIHJhZGl1cywgeSArIDEuNSk7XG5cbiAgICBnLmxpbmVTdHlsZSgxLjgsIGJvcmRlckNvbG9yLCAwLjkyKTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KHgsIHksIHcsIGggLSAxLCByYWRpdXMpO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkdsb3dSaW5nKFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgdzogbnVtYmVyLFxuICAgIGg6IG51bWJlcixcbiAgICByYWRpdXM6IG51bWJlcixcbiAgICBjb2xvcjogbnVtYmVyLFxuICAgIGR1cmF0aW9uID0gMzgwXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHJpbmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHJpbmcuc2V0UG9zaXRpb24oeCwgeSk7XG4gICAgcmluZy5saW5lU3R5bGUoOSwgY29sb3IsIDAuMjIpO1xuICAgIHJpbmcuc3Ryb2tlUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIsIHcsIGgsIHJhZGl1cyk7XG4gICAgcmluZy5saW5lU3R5bGUoMy4yLCBjb2xvciwgMC44Mik7XG4gICAgcmluZy5zdHJva2VSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgcmFkaXVzKTtcbiAgICByaW5nLnNldFNjYWxlKDAuOTQpO1xuICAgIHRoaXMuZnhMYXllci5hZGQocmluZyk7XG5cbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogcmluZyxcbiAgICAgIHNjYWxlWDogMS4xNCxcbiAgICAgIHNjYWxlWTogMS4xNCxcbiAgICAgIGFscGhhOiAwLFxuICAgICAgZHVyYXRpb24sXG4gICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiByaW5nLmRlc3Ryb3koKSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25Hb2xkZW5TcGFya0J1cnN0KHg6IG51bWJlciwgeTogbnVtYmVyLCBjb3VudCA9IDEwKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhbmdsZSA9IChNYXRoLlBJICogMiAqIGkpIC8gY291bnQgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjQ1O1xuICAgICAgY29uc3QgZGlzdCA9IDI4ICsgTWF0aC5yYW5kb20oKSAqIDU0O1xuICAgICAgY29uc3QgciA9IDIuMiArIE1hdGgucmFuZG9tKCkgKiAyLjQ7XG4gICAgICBjb25zdCBjb2xvciA9IGkgJSAyID09PSAwID8gTkVPTl9HT0xEIDogTkVPTl9HT0xEX0JSSUdIVDtcbiAgICAgIGNvbnN0IHNwYXJrID0gdGhpcy5hZGQuY2lyY2xlKHgsIHksIHIsIGNvbG9yLCAwLjk1KTtcbiAgICAgIHRoaXMuZnhMYXllci5hZGQoc3BhcmspO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogc3BhcmssXG4gICAgICAgIHg6IHggKyBNYXRoLmNvcyhhbmdsZSkgKiBkaXN0LFxuICAgICAgICB5OiB5ICsgTWF0aC5zaW4oYW5nbGUpICogZGlzdCAtIDEwLFxuICAgICAgICBzY2FsZVg6IDAuMixcbiAgICAgICAgc2NhbGVZOiAwLjIsXG4gICAgICAgIGFscGhhOiAwLFxuICAgICAgICBkdXJhdGlvbjogMzYwICsgTWF0aC5yYW5kb20oKSAqIDE4MCxcbiAgICAgICAgZWFzZTogJ0N1YmljLmVhc2VPdXQnLFxuICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiBzcGFyay5kZXN0cm95KCksXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHB1bHNlQmFkZ2UodGFyZ2V0OiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyIHwgdW5kZWZpbmVkLCBjb2xvcjogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKCF0YXJnZXQgfHwgIXRhcmdldC5hY3RpdmUpIHJldHVybjtcbiAgICB0aGlzLnR3ZWVucy5raWxsVHdlZW5zT2YodGFyZ2V0KTtcbiAgICB0YXJnZXQuc2V0U2NhbGUoMSk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRhcmdldCxcbiAgICAgIHNjYWxlWDogMS4xMyxcbiAgICAgIHNjYWxlWTogMS4xMyxcbiAgICAgIGR1cmF0aW9uOiA5NSxcbiAgICAgIHlveW86IHRydWUsXG4gICAgICBlYXNlOiAnUXVhZC5lYXNlT3V0JyxcbiAgICB9KTtcbiAgICB0aGlzLnNwYXduR2xvd1JpbmcodGFyZ2V0LngsIHRhcmdldC55LCB0YXJnZXQud2lkdGggKyA2LCB0YXJnZXQuaGVpZ2h0ICsgNiwgOSwgY29sb3IsIDI4MCk7XG4gIH1cblxuICBwcml2YXRlIHB1bHNlSHVkU2NvcmUoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NvcmVUZXh0Py5zY2VuZSkge1xuICAgICAgdGhpcy50d2VlbnMua2lsbFR3ZWVuc09mKHRoaXMuc2NvcmVUZXh0KTtcbiAgICAgIHRoaXMuc2NvcmVUZXh0LnNldFNjYWxlKDEpO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogdGhpcy5zY29yZVRleHQsXG4gICAgICAgIHNjYWxlWDogMS4yLFxuICAgICAgICBzY2FsZVk6IDEuMixcbiAgICAgICAgZHVyYXRpb246IDEzMCxcbiAgICAgICAgeW95bzogdHJ1ZSxcbiAgICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgICB9KTtcbiAgICB9XG4gICAgY29uc3QgeyB4LCB5LCB3LCBoIH0gPSB0aGlzLnByb2dyZXNzQmFyUmVjdDtcbiAgICB0aGlzLnNwYXduR2xvd1JpbmcoeCArIHcgLyAyLCB5ICsgaCAvIDIsIHcgKyA4LCBoICsgMTAsIDYsIE5FT05fR09MRCwgMzgwKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlQnV0dG9uKFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgdzogbnVtYmVyLFxuICAgIGg6IG51bWJlcixcbiAgICB0ZXh0OiBzdHJpbmcsXG4gICAgZmlsbENvbG9yOiBudW1iZXIsXG4gICAgYm9yZGVyQ29sb3I6IG51bWJlcixcbiAgICBmb250U2l6ZTogbnVtYmVyLFxuICAgIG9uQ2xpY2s6ICgpID0+IHZvaWQsXG4gICAgaWNvbklkPzogVWlJY29uSWRcbiAgKTogQWN0aW9uQnV0dG9uIHtcbiAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoeCwgeSk7XG4gICAgY29uc3QgYmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNvbnN0IGxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC0xLCB0ZXh0LCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRkFNSUxZLFxuICAgICAgICBmb250U2l6ZTogYCR7Zm9udFNpemV9cHhgLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjRkZGRkZGJyxcbiAgICAgICAgc2hhZG93OiB7IG9mZnNldFg6IDAsIG9mZnNldFk6IDIsIGNvbG9yOiAnIzAwMDAwMCcsIGJsdXI6IDMsIGZpbGw6IHRydWUgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXRSZXNvbHV0aW9uKFRFWFRfUkVTKTtcblxuICAgIGNvbnN0IGljb25TaXplID0gTWF0aC5tYXgoMTUsIE1hdGgubWluKDI0LCBNYXRoLnJvdW5kKGggKiAwLjU2KSkpO1xuICAgIGxldCBpY29uOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2UgfCB1bmRlZmluZWQ7XG4gICAgaWYgKGljb25JZCkge1xuICAgICAgaWNvbiA9IGNyZWF0ZVVpSWNvbkltYWdlKHRoaXMsIGljb25JZCwgMCwgLTEsIGljb25TaXplKTtcbiAgICB9XG5cbiAgICBjb25zdCBsYXlvdXRDb250ZW50ID0gKCkgPT4ge1xuICAgICAgY29uc3QgaGFzVGV4dCA9IGxhYmVsLnRleHQubGVuZ3RoID4gMDtcbiAgICAgIGxhYmVsLnNldFZpc2libGUoaGFzVGV4dCk7XG4gICAgICBpZiAoaWNvbiAmJiBoYXNUZXh0KSB7XG4gICAgICAgIGNvbnN0IGdhcCA9IE1hdGgubWF4KDQsIE1hdGgucm91bmQoaWNvblNpemUgKiAwLjI1KSk7XG4gICAgICAgIGNvbnN0IHRvdGFsVyA9IGljb25TaXplICsgZ2FwICsgbGFiZWwud2lkdGg7XG4gICAgICAgIGljb24uc2V0WChNYXRoLnJvdW5kKC10b3RhbFcgLyAyICsgaWNvblNpemUgLyAyKSk7XG4gICAgICAgIGxhYmVsLnNldFgoTWF0aC5yb3VuZCgtdG90YWxXIC8gMiArIGljb25TaXplICsgZ2FwICsgbGFiZWwud2lkdGggLyAyKSk7XG4gICAgICB9IGVsc2UgaWYgKGljb24pIHtcbiAgICAgICAgaWNvbi5zZXRYKDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgbGFiZWwuc2V0WCgwKTtcbiAgICAgIH1cbiAgICB9O1xuICAgIGxheW91dENvbnRlbnQoKTtcblxuICAgIGNvbnRhaW5lci5hZGQoaWNvbiA/IFtiZywgaWNvbiwgbGFiZWxdIDogW2JnLCBsYWJlbF0pO1xuICAgIGNvbnRhaW5lci5zZXRTaXplKHcsIGgpO1xuICAgIGNvbnRhaW5lci5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICBsZXQgZW5hYmxlZCA9IHRydWU7XG4gICAgbGV0IGlzSG92ZXJlZCA9IGZhbHNlO1xuICAgIGxldCBpc1ByZXNzZWQgPSBmYWxzZTtcblxuICAgIGNvbnN0IGRyYXcgPSAoKSA9PiB7XG4gICAgICBiZy5jbGVhcigpO1xuICAgICAgY29uc3QgcmFkaXVzID0gOTtcbiAgICAgIGNvbnN0IGJhc2VGaWxsID0gZW5hYmxlZCA/IGZpbGxDb2xvciA6IDB4MWUyNDM2O1xuICAgICAgY29uc3QgYm9yZGVyID0gZW5hYmxlZCA/IGJvcmRlckNvbG9yIDogMHg0MzRkNjg7XG4gICAgICBjb25zdCB0b3BGaWxsID0gZW5hYmxlZCA/IHRoaXMuc2hpZnRDb2xvcihiYXNlRmlsbCwgaXNIb3ZlcmVkID8gMzQgOiAxOCkgOiAweDI2MmQ0MjtcbiAgICAgIGNvbnN0IGJvdEZpbGwgPSBlbmFibGVkID8gdGhpcy5zaGlmdENvbG9yKGJhc2VGaWxsLCAtMjIpIDogMHgxNjFiMjk7XG4gICAgICBjb25zdCBsaXBGaWxsID0gZW5hYmxlZCA/IHRoaXMuc2hpZnRDb2xvcihiYXNlRmlsbCwgLTQ4KSA6IDB4MGUxMTFjO1xuICAgICAgY29uc3QgeU9mZiA9IGlzUHJlc3NlZCAmJiBlbmFibGVkID8gMiA6IDA7XG4gICAgICBjb25zdCBsaXBEZXB0aCA9IGlzUHJlc3NlZCAmJiBlbmFibGVkID8gMiA6IDQ7XG5cbiAgICAgIGlmIChlbmFibGVkKSB7XG4gICAgICAgIGJnLmxpbmVTdHlsZSg3LCBib3JkZXIsIGlzSG92ZXJlZCA/IDAuMjQgOiAwLjEpO1xuICAgICAgICBiZy5zdHJva2VSb3VuZGVkUmVjdCgtdyAvIDIgLSAyLCAtaCAvIDIgLSAyICsgeU9mZiwgdyArIDQsIGggKyA0LCByYWRpdXMgKyAyKTtcbiAgICAgIH1cblxuICAgICAgYmcuZmlsbFN0eWxlKDB4MDIwMzA5LCBpc1ByZXNzZWQgPyAwLjQgOiAwLjY1KTtcbiAgICAgIGJnLmZpbGxSb3VuZGVkUmVjdCgtdyAvIDIgKyAxLCAtaCAvIDIgKyA1LCB3LCBoLCByYWRpdXMpO1xuXG4gICAgICBiZy5maWxsU3R5bGUobGlwRmlsbCwgMSk7XG4gICAgICBiZy5maWxsUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIgKyB5T2ZmICsgbGlwRGVwdGgsIHcsIGggLSAxLCByYWRpdXMpO1xuXG4gICAgICBiZy5maWxsU3R5bGUoYm90RmlsbCwgZW5hYmxlZCA/IDEgOiAwLjg1KTtcbiAgICAgIGJnLmZpbGxSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiArIHlPZmYsIHcsIGggLSAxLCByYWRpdXMpO1xuXG4gICAgICBiZy5maWxsU3R5bGUodG9wRmlsbCwgZW5hYmxlZCA/IDAuODggOiAwLjYpO1xuICAgICAgYmcuZmlsbFJvdW5kZWRSZWN0KC13IC8gMiArIDEsIC1oIC8gMiArIHlPZmYgKyAxLCB3IC0gMiwgTWF0aC5tYXgoNiwgKGggLSAyKSAqIDAuNTIpLCB7XG4gICAgICAgIHRsOiBNYXRoLm1heCg0LCByYWRpdXMgLSAxKSxcbiAgICAgICAgdHI6IE1hdGgubWF4KDQsIHJhZGl1cyAtIDEpLFxuICAgICAgICBibDogMixcbiAgICAgICAgYnI6IDIsXG4gICAgICB9KTtcblxuICAgICAgaWYgKGVuYWJsZWQpIHtcbiAgICAgICAgYmcuZmlsbFN0eWxlKDB4ZmZmZmZmLCBpc0hvdmVyZWQgPyAwLjE2IDogMC4xKTtcbiAgICAgICAgYmcuZmlsbFJvdW5kZWRSZWN0KC13IC8gMiArIDMsIC1oIC8gMiArIHlPZmYgKyAyLCB3IC0gNiwgTWF0aC5tYXgoNCwgaCAqIDAuMjgpLCB7XG4gICAgICAgICAgdGw6IE1hdGgubWF4KDMsIHJhZGl1cyAtIDIpLFxuICAgICAgICAgIHRyOiBNYXRoLm1heCgzLCByYWRpdXMgLSAyKSxcbiAgICAgICAgICBibDogMixcbiAgICAgICAgICBicjogMixcbiAgICAgICAgfSk7XG5cbiAgICAgICAgYmcubGluZVN0eWxlKDEuNCwgMHhmZmZmZmYsIGlzSG92ZXJlZCA/IDAuNTUgOiAwLjM4KTtcbiAgICAgICAgYmcubGluZUJldHdlZW4oLXcgLyAyICsgcmFkaXVzLCAtaCAvIDIgKyB5T2ZmICsgMS41LCB3IC8gMiAtIHJhZGl1cywgLWggLyAyICsgeU9mZiArIDEuNSk7XG4gICAgICB9XG5cbiAgICAgIGJnLmxpbmVTdHlsZSgyLCBib3JkZXIsIGVuYWJsZWQgPyAxIDogMC40NSk7XG4gICAgICBiZy5zdHJva2VSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiArIHlPZmYsIHcsIGggLSAxLCByYWRpdXMpO1xuXG4gICAgICBsYWJlbC5zZXRZKC0xICsgeU9mZik7XG4gICAgICBsYWJlbC5zZXRBbHBoYShlbmFibGVkID8gMSA6IDAuNDUpO1xuICAgICAgaWYgKGljb24pIHtcbiAgICAgICAgaWNvbi5zZXRZKC0xICsgeU9mZik7XG4gICAgICAgIGljb24uc2V0QWxwaGEoZW5hYmxlZCA/IDEgOiAwLjQ1KTtcbiAgICAgIH1cbiAgICB9O1xuICAgIGRyYXcoKTtcblxuICAgIGNvbnRhaW5lci5vbigncG9pbnRlcm92ZXInLCAoKSA9PiB7XG4gICAgICBpZiAoIWVuYWJsZWQpIHJldHVybjtcbiAgICAgIGlzSG92ZXJlZCA9IHRydWU7XG4gICAgICBkcmF3KCk7XG4gICAgICBjb250YWluZXIuc2V0U2NhbGUoMS4wMyk7XG4gICAgfSk7XG4gICAgY29udGFpbmVyLm9uKCdwb2ludGVyb3V0JywgKCkgPT4ge1xuICAgICAgaXNIb3ZlcmVkID0gZmFsc2U7XG4gICAgICBpc1ByZXNzZWQgPSBmYWxzZTtcbiAgICAgIGRyYXcoKTtcbiAgICAgIGNvbnRhaW5lci5zZXRTY2FsZSgxKTtcbiAgICB9KTtcbiAgICBjb250YWluZXIub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKCFlbmFibGVkKSByZXR1cm47XG4gICAgICBpc1ByZXNzZWQgPSB0cnVlO1xuICAgICAgZHJhdygpO1xuICAgICAgY29udGFpbmVyLnNldFNjYWxlKDAuOTcpO1xuICAgICAgb25DbGljaygpO1xuICAgIH0pO1xuICAgIGNvbnRhaW5lci5vbigncG9pbnRlcnVwJywgKCkgPT4ge1xuICAgICAgaXNQcmVzc2VkID0gZmFsc2U7XG4gICAgICBpZiAoZW5hYmxlZCkge1xuICAgICAgICBkcmF3KCk7XG4gICAgICAgIGNvbnRhaW5lci5zZXRTY2FsZShpc0hvdmVyZWQgPyAxLjAzIDogMSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICByZXR1cm4ge1xuICAgICAgY29udGFpbmVyLFxuICAgICAgYmcsXG4gICAgICBsYWJlbCxcbiAgICAgIGljb24sXG4gICAgICB3aWR0aDogdyxcbiAgICAgIGhlaWdodDogaCxcbiAgICAgIGVuYWJsZWQsXG4gICAgICBzZXRFbmFibGVkKGVuOiBib29sZWFuKSB7XG4gICAgICAgIGVuYWJsZWQgPSBlbjtcbiAgICAgICAgdGhpcy5lbmFibGVkID0gZW47XG4gICAgICAgIGlmICghZW4pIHtcbiAgICAgICAgICBpc0hvdmVyZWQgPSBmYWxzZTtcbiAgICAgICAgICBpc1ByZXNzZWQgPSBmYWxzZTtcbiAgICAgICAgICBjb250YWluZXIuc2V0U2NhbGUoMSk7XG4gICAgICAgIH1cbiAgICAgICAgZHJhdygpO1xuICAgICAgfSxcbiAgICAgIHNldFRleHQodHh0OiBzdHJpbmcpIHtcbiAgICAgICAgbGFiZWwuc2V0VGV4dCh0eHQpO1xuICAgICAgICBsYXlvdXRDb250ZW50KCk7XG4gICAgICB9LFxuICAgICAgc2V0SWNvbihuZXh0SWNvbklkOiBVaUljb25JZCkge1xuICAgICAgICBpZiAoIWljb24pIHJldHVybjtcbiAgICAgICAgY29uc3Qga2V5ID0gdWlJY29uVGV4dHVyZUtleShuZXh0SWNvbklkKTtcbiAgICAgICAgaWYgKHRoaXMuY29udGFpbmVyLnNjZW5lPy50ZXh0dXJlcy5leGlzdHMoa2V5KSkge1xuICAgICAgICAgIGljb24uc2V0VGV4dHVyZShrZXkpO1xuICAgICAgICAgIGljb24uc2V0RGlzcGxheVNpemUoaWNvblNpemUsIGljb25TaXplKTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkZsb2F0aW5nQmFubmVyKHg6IG51bWJlciwgeTogbnVtYmVyLCB0ZXh0OiBzdHJpbmcsIGNvbG9yID0gJyNGRkQxNjYnLCBmb250U2l6ZSA9IDE4KTogdm9pZCB7XG4gICAgY29uc3QgdHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHgsIHksIHRleHQsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9GQU1JTFksXG4gICAgICAgIGZvbnRTaXplOiBgJHtmb250U2l6ZX1weGAsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcixcbiAgICAgICAgc3Ryb2tlOiAnIzA3MDkxNCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgICAgc2hhZG93OiB7IG9mZnNldFg6IDAsIG9mZnNldFk6IDIsIGNvbG9yOiAnIzAwMDAwMCcsIGJsdXI6IDYsIGZpbGw6IHRydWUgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXRSZXNvbHV0aW9uKFRFWFRfUkVTKTtcbiAgICB0aGlzLmZ4TGF5ZXIuYWRkKHR4dCk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHR4dCxcbiAgICAgIHk6IHkgLSAzNixcbiAgICAgIGFscGhhOiAwLFxuICAgICAgZHVyYXRpb246IDc4MCxcbiAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHR4dC5kZXN0cm95KCksXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduSGFuZFNldHRsZW1lbnRCYW5uZXIoXG4gICAgeDogbnVtYmVyLFxuICAgIHk6IG51bWJlcixcbiAgICBpY29uSWQ6IEhhbmRJY29uSWQsXG4gICAgaGFuZE5hbWU6IHN0cmluZyxcbiAgICBnYWluZWQ6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBjb25zdCBiYW5uZXIgPSB0aGlzLmFkZC5jb250YWluZXIoeCwgeSk7XG4gICAgY29uc3QgaWNvblNpemUgPSAzNjtcbiAgICBjb25zdCBwYWRYID0gMTQ7XG4gICAgY29uc3QgZ2FwID0gMTA7XG5cbiAgICBjb25zdCBzaG9ydEhhbmQgPSBpY29uSWQgPT09ICdyb3lhbF9mbHVzaCcgPyAnXHU3Njg3XHU1QkI2JyA6IGhhbmROYW1lO1xuICAgIGNvbnN0IGhhbmRMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtMTAsIHNob3J0SGFuZCwge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX0ZBTUlMWSxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzAwRjBGRicsXG4gICAgICAgIHNoYWRvdzogeyBvZmZzZXRYOiAwLCBvZmZzZXRZOiAxLCBjb2xvcjogJyMwMDAwMDAnLCBibHVyOiAzLCBmaWxsOiB0cnVlIH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpXG4gICAgICAuc2V0UmVzb2x1dGlvbihURVhUX1JFUyk7XG5cbiAgICBjb25zdCBzY29yZUxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDEwLCBgKyR7Z2FpbmVkfWAsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9GQU1JTFksXG4gICAgICAgIGZvbnRTaXplOiAnMjRweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNGRkU0ODQnLFxuICAgICAgICBzdHJva2U6ICcjMDcwOTE0JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgICBzaGFkb3c6IHsgb2Zmc2V0WDogMCwgb2Zmc2V0WTogMiwgY29sb3I6ICcjMDAwMDAwJywgYmx1cjogNSwgZmlsbDogdHJ1ZSB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KVxuICAgICAgLnNldFJlc29sdXRpb24oVEVYVF9SRVMpO1xuXG4gICAgY29uc3QgdGV4dENvbFcgPSBNYXRoLm1heChoYW5kTGFiZWwud2lkdGgsIHNjb3JlTGFiZWwud2lkdGgpO1xuICAgIGNvbnN0IHRvdGFsVyA9IE1hdGgubWF4KDE3NiwgcGFkWCAqIDIgKyBpY29uU2l6ZSArIGdhcCArIHRleHRDb2xXKTtcbiAgICBjb25zdCB0b3RhbEggPSA1NjtcblxuICAgIGNvbnN0IHBsYXRlID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmRyYXdOZW9uUGFuZWwocGxhdGUsIC10b3RhbFcgLyAyLCAtdG90YWxIIC8gMiwgdG90YWxXLCB0b3RhbEgsIDEyLCBORU9OX0dPTEQsIE5FT05fUElOSyk7XG5cbiAgICBjb25zdCBpY29uWCA9IC10b3RhbFcgLyAyICsgcGFkWCArIGljb25TaXplIC8gMjtcbiAgICBjb25zdCBpY29uU2xvdCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgaWNvblNsb3QuZmlsbFN0eWxlKDB4MDcwYTE3LCAwLjk2KTtcbiAgICBpY29uU2xvdC5maWxsUm91bmRlZFJlY3QoaWNvblggLSBpY29uU2l6ZSAvIDIgLSAzLCAtaWNvblNpemUgLyAyIC0gMywgaWNvblNpemUgKyA2LCBpY29uU2l6ZSArIDYsIDcpO1xuICAgIGljb25TbG90LmxpbmVTdHlsZSgxLjQsIE5FT05fQ1lBTiwgMC44KTtcbiAgICBpY29uU2xvdC5zdHJva2VSb3VuZGVkUmVjdChpY29uWCAtIGljb25TaXplIC8gMiAtIDMsIC1pY29uU2l6ZSAvIDIgLSAzLCBpY29uU2l6ZSArIDYsIGljb25TaXplICsgNiwgNyk7XG5cbiAgICBjb25zdCBpY29uID0gY3JlYXRlSGFuZEljb25JbWFnZSh0aGlzLCBpY29uSWQsIGljb25YLCAwLCBpY29uU2l6ZSk7XG5cbiAgICBjb25zdCB0ZXh0U3RhcnRYID0gaWNvblggKyBpY29uU2l6ZSAvIDIgKyBnYXA7XG4gICAgaGFuZExhYmVsLnNldFgodGV4dFN0YXJ0WCk7XG4gICAgc2NvcmVMYWJlbC5zZXRYKHRleHRTdGFydFgpO1xuXG4gICAgYmFubmVyLmFkZChbcGxhdGUsIGljb25TbG90LCBpY29uLCBoYW5kTGFiZWwsIHNjb3JlTGFiZWxdKTtcbiAgICBiYW5uZXIuc2V0U2NhbGUoMC43NSk7XG4gICAgdGhpcy5meExheWVyLmFkZChiYW5uZXIpO1xuXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IGJhbm5lcixcbiAgICAgIHNjYWxlWDogMSxcbiAgICAgIHNjYWxlWTogMSxcbiAgICAgIGR1cmF0aW9uOiAxNjAsXG4gICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICB9KTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogYmFubmVyLFxuICAgICAgeTogeSAtIDQyLFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBkZWxheTogMzYwLFxuICAgICAgZHVyYXRpb246IDU0MCxcbiAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IGJhbm5lci5kZXN0cm95KHRydWUpLFxuICAgIH0pO1xuICB9XG59XG5cbiIsICJjb25zdCBISUdIX1NDT1JFX0tFWSA9ICduZW9uX3RhYmxlX2hpZ2hfc2NvcmUnO1xuY29uc3QgTVVURV9LRVkgPSAnbmVvbl90YWJsZV9tdXRlZCc7XG5cbmNvbnN0IG1lbW9yeVN0b3JlID0gbmV3IE1hcDxzdHJpbmcsIHVua25vd24+KCk7XG5cbmZ1bmN0aW9uIHNhZmVMb2NhbEdldDxUPihrZXk6IHN0cmluZywgZmFsbGJhY2s6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSB3aW5kb3cubG9jYWxTdG9yYWdlLmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsKSByZXR1cm4gZmFsbGJhY2s7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gbWVtb3J5U3RvcmUuaGFzKGtleSkgPyAobWVtb3J5U3RvcmUuZ2V0KGtleSkgYXMgVCkgOiBmYWxsYmFjaztcbiAgfVxufVxuXG5mdW5jdGlvbiBzYWZlTG9jYWxTZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogdm9pZCB7XG4gIG1lbW9yeVN0b3JlLnNldChrZXksIHZhbHVlKTtcbiAgdHJ5IHtcbiAgICB3aW5kb3cubG9jYWxTdG9yYWdlLnNldEl0ZW0oa2V5LCBKU09OLnN0cmluZ2lmeSh2YWx1ZSkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBTYW5kYm94ZWQgaWZyYW1lIGJsb2NrcyBsb2NhbFN0b3JhZ2U7IG1lbW9yeVN0b3JlIGhhbmRsZXMgbG9jYWwgc2Vzc2lvbiBmYWxsYmFjay5cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiB3aXRoVGltZW91dDxUPihwcm9taXNlOiBQcm9taXNlPFQ+LCBtczogbnVtYmVyLCBmYWxsYmFjazogVCk6IFByb21pc2U8VD4ge1xuICBsZXQgdGltZXI6IG51bWJlciB8IHVuZGVmaW5lZDtcbiAgdHJ5IHtcbiAgICByZXR1cm4gYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgIHByb21pc2UsXG4gICAgICBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSkgPT4ge1xuICAgICAgICB0aW1lciA9IHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHJlc29sdmUoZmFsbGJhY2spLCBtcyk7XG4gICAgICB9KSxcbiAgICBdKTtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGZhbGxiYWNrO1xuICB9IGZpbmFsbHkge1xuICAgIGlmICh0aW1lciAhPT0gdW5kZWZpbmVkKSB3aW5kb3cuY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgfVxufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZEhpZ2hTY29yZSgpOiBQcm9taXNlPG51bWJlcj4ge1xuICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlKSB7XG4gICAgY29uc3QgdmFsID0gYXdhaXQgd2l0aFRpbWVvdXQoc3RvcmFnZS5nZXQ8bnVtYmVyPihISUdIX1NDT1JFX0tFWSwgMCksIDgwMCwgMCk7XG4gICAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdudW1iZXInICYmIE51bWJlci5pc0Zpbml0ZSh2YWwpICYmIHZhbCA+IDAgPyBNYXRoLmZsb29yKHZhbCkgOiAwO1xuICB9XG4gIGNvbnN0IGxvY2FsID0gc2FmZUxvY2FsR2V0PG51bWJlcj4oSElHSF9TQ09SRV9LRVksIDApO1xuICByZXR1cm4gdHlwZW9mIGxvY2FsID09PSAnbnVtYmVyJyAmJiBOdW1iZXIuaXNGaW5pdGUobG9jYWwpICYmIGxvY2FsID4gMCA/IE1hdGguZmxvb3IobG9jYWwpIDogMDtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVIaWdoU2NvcmUoc2NvcmU6IG51bWJlcik6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBjbGVhbiA9IE1hdGgubWF4KDAsIE1hdGguZmxvb3Ioc2NvcmUpKTtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBzdG9yYWdlLnNldChISUdIX1NDT1JFX0tFWSwgY2xlYW4pO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbGJhY2sgYmVsb3dcbiAgICB9XG4gIH1cbiAgc2FmZUxvY2FsU2V0KEhJR0hfU0NPUkVfS0VZLCBjbGVhbik7XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkTXV0ZWQoKTogUHJvbWlzZTxib29sZWFuPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2UpIHtcbiAgICBjb25zdCB2YWwgPSBhd2FpdCB3aXRoVGltZW91dChzdG9yYWdlLmdldDxib29sZWFuPihNVVRFX0tFWSwgZmFsc2UpLCA1MDAsIGZhbHNlKTtcbiAgICByZXR1cm4gQm9vbGVhbih2YWwpO1xuICB9XG4gIHJldHVybiBCb29sZWFuKHNhZmVMb2NhbEdldDxib29sZWFuPihNVVRFX0tFWSwgZmFsc2UpKTtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVNdXRlZChtdXRlZDogYm9vbGVhbik6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IHN0b3JhZ2Uuc2V0KE1VVEVfS0VZLCBtdXRlZCk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsYmFjayBiZWxvd1xuICAgIH1cbiAgfVxuICBzYWZlTG9jYWxTZXQoTVVURV9LRVksIG11dGVkKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoZ2V0SGlnaFNjb3JlOiAoKSA9PiBudW1iZXIpOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoIXN0b3JhZ2U/Lm9uQXV0b1NhdmUpIHJldHVybiAoKSA9PiB7fTtcbiAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShcbiAgICAoKSA9PiAoe1xuICAgICAgW0hJR0hfU0NPUkVfS0VZXTogTWF0aC5tYXgoMCwgTWF0aC5mbG9vcihnZXRIaWdoU2NvcmUoKSkpLFxuICAgIH0pLFxuICAgIHsgaW50ZXJ2YWxNczogMTAwMDAgfVxuICApO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGxvYWRNdXRlZCwgc2F2ZU11dGVkIH0gZnJvbSAnLi9wbGF0Zm9ybSc7XG5cbmV4cG9ydCBjbGFzcyBBdWRpb01hbmFnZXIge1xuICBwcml2YXRlIHNjZW5lOiBQaGFzZXIuU2NlbmU7XG4gIHByaXZhdGUgbXV0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ20/OiBQaGFzZXIuU291bmQuQmFzZVNvdW5kO1xuICBwcml2YXRlIHVubG9ja2VkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3Ioc2NlbmU6IFBoYXNlci5TY2VuZSkge1xuICAgIHRoaXMuc2NlbmUgPSBzY2VuZTtcbiAgICB2b2lkIGxvYWRNdXRlZCgpLnRoZW4oKG0pID0+IHtcbiAgICAgIHRoaXMubXV0ZWQgPSBtO1xuICAgICAgaWYgKHRoaXMuYmdtICYmICdzZXRNdXRlJyBpbiB0aGlzLmJnbSkge1xuICAgICAgICAodGhpcy5iZ20gYXMgUGhhc2VyLlNvdW5kLldlYkF1ZGlvU291bmQpLnNldE11dGUobSk7XG4gICAgICB9XG4gICAgICB0aGlzLnNjZW5lLnNvdW5kLm11dGUgPSBtO1xuICAgIH0pO1xuICB9XG5cbiAgc3RhdGljIHByZWxvYWQoc2NlbmU6IFBoYXNlci5TY2VuZSk6IHZvaWQge1xuICAgIHNjZW5lLmxvYWQuYXVkaW8oJ2JnbV9sb3VuZ2UnLCAnYXNzZXRzL2F1ZGlvL2JnbV9sb3VuZ2UubXAzJyk7XG4gICAgc2NlbmUubG9hZC5hdWRpbygnc2Z4X2NhcmRfc2VsZWN0JywgJ2Fzc2V0cy9hdWRpby9zZnhfY2FyZF9zZWxlY3Qud2F2Jyk7XG4gICAgc2NlbmUubG9hZC5hdWRpbygnc2Z4X2NhcmRfcGxheScsICdhc3NldHMvYXVkaW8vc2Z4X2NhcmRfcGxheS53YXYnKTtcbiAgICBzY2VuZS5sb2FkLmF1ZGlvKCdzZnhfY2hpcCcsICdhc3NldHMvYXVkaW8vc2Z4X2NoaXAud2F2Jyk7XG4gICAgc2NlbmUubG9hZC5hdWRpbygnc2Z4X211bHQnLCAnYXNzZXRzL2F1ZGlvL3NmeF9tdWx0LndhdicpO1xuICAgIHNjZW5lLmxvYWQuYXVkaW8oJ3NmeF9jb2luJywgJ2Fzc2V0cy9hdWRpby9zZnhfY29pbi53YXYnKTtcbiAgICBzY2VuZS5sb2FkLmF1ZGlvKCdzZnhfYnV5JywgJ2Fzc2V0cy9hdWRpby9zZnhfYnV5LndhdicpO1xuICAgIHNjZW5lLmxvYWQuYXVkaW8oJ3NmeF93aW4nLCAnYXNzZXRzL2F1ZGlvL3NmeF93aW4ud2F2Jyk7XG4gICAgc2NlbmUubG9hZC5hdWRpbygnc2Z4X2dhbWVvdmVyJywgJ2Fzc2V0cy9hdWRpby9zZnhfZ2FtZW92ZXIud2F2Jyk7XG4gIH1cblxuICB1bmxvY2tBbmRTdGFydE11c2ljKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnVubG9ja2VkKSByZXR1cm47XG4gICAgdGhpcy51bmxvY2tlZCA9IHRydWU7XG4gICAgdHJ5IHtcbiAgICAgIHRoaXMuc2NlbmUuc291bmQubXV0ZSA9IHRoaXMubXV0ZWQ7XG4gICAgICBpZiAoIXRoaXMuYmdtICYmIHRoaXMuc2NlbmUuY2FjaGUuYXVkaW8uZXhpc3RzKCdiZ21fbG91bmdlJykpIHtcbiAgICAgICAgdGhpcy5iZ20gPSB0aGlzLnNjZW5lLnNvdW5kLmFkZCgnYmdtX2xvdW5nZScsIHtcbiAgICAgICAgICBsb29wOiB0cnVlLFxuICAgICAgICAgIHZvbHVtZTogMC4yOCxcbiAgICAgICAgfSk7XG4gICAgICAgIHRoaXMuYmdtLnBsYXkoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBhdWRpbyBlcnJvcnMgaW4gaGVhZGxlc3MgZW52aXJvbm1lbnRzIHdpdGhvdXQgYXVkaW8gZGV2aWNlLlxuICAgIH1cbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMubXV0ZWQgPSAhdGhpcy5tdXRlZDtcbiAgICB0aGlzLnNjZW5lLnNvdW5kLm11dGUgPSB0aGlzLm11dGVkO1xuICAgIHZvaWQgc2F2ZU11dGVkKHRoaXMubXV0ZWQpO1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHJpdmF0ZSBwbGF5U2Z4KGtleTogc3RyaW5nLCB2b2x1bWUgPSAwLjY1LCByYXRlID0gMS4wKTogdm9pZCB7XG4gICAgaWYgKHRoaXMubXV0ZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgaWYgKHRoaXMuc2NlbmUuY2FjaGUuYXVkaW8uZXhpc3RzKGtleSkpIHtcbiAgICAgICAgdGhpcy5zY2VuZS5zb3VuZC5wbGF5KGtleSwgeyB2b2x1bWUsIHJhdGUgfSk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTYWZlIGZhbGxiYWNrXG4gICAgfVxuICB9XG5cbiAgcGxheVNlbGVjdChzZWxlY3Rpbmc6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnBsYXlTZngoJ3NmeF9jYXJkX3NlbGVjdCcsIDAuNTUsIHNlbGVjdGluZyA/IDEuMDggOiAwLjg4KTtcbiAgfVxuXG4gIHBsYXlQbGF5KCk6IHZvaWQge1xuICAgIHRoaXMucGxheVNmeCgnc2Z4X2NhcmRfcGxheScsIDAuNjgsIDEuMCk7XG4gIH1cblxuICBwbGF5Q2hpcChzdGVwID0gMCk6IHZvaWQge1xuICAgIGNvbnN0IHJhdGUgPSBNYXRoLm1pbigxLjY1LCAwLjk2ICsgc3RlcCAqIDAuMDY1KTtcbiAgICB0aGlzLnBsYXlTZngoJ3NmeF9jaGlwJywgMC42MiwgcmF0ZSk7XG4gIH1cblxuICBwbGF5TXVsdChzdGVwID0gMCk6IHZvaWQge1xuICAgIGNvbnN0IHJhdGUgPSBNYXRoLm1pbigxLjUsIDEuMCArIHN0ZXAgKiAwLjA3KTtcbiAgICB0aGlzLnBsYXlTZngoJ3NmeF9tdWx0JywgMC42NSwgcmF0ZSk7XG4gIH1cblxuICBwbGF5Q29pbigpOiB2b2lkIHtcbiAgICB0aGlzLnBsYXlTZngoJ3NmeF9jb2luJywgMC42NSwgMS4wKTtcbiAgfVxuXG4gIHBsYXlCdXkoKTogdm9pZCB7XG4gICAgdGhpcy5wbGF5U2Z4KCdzZnhfYnV5JywgMC42OCwgMS4wKTtcbiAgfVxuXG4gIHBsYXlXaW4oKTogdm9pZCB7XG4gICAgdGhpcy5wbGF5U2Z4KCdzZnhfd2luJywgMC43MiwgMS4wKTtcbiAgfVxuXG4gIHBsYXlHYW1lT3ZlcigpOiB2b2lkIHtcbiAgICB0aGlzLnBsYXlTZngoJ3NmeF9nYW1lb3ZlcicsIDAuNjgsIDEuMCk7XG4gIH1cbn1cbiIsICJpbXBvcnQge1xuICBCbGluZENvbmZpZyxcbiAgQmxpbmRUeXBlLFxuICBCb3NzUnVsZURlZixcbiAgQm9zc1J1bGVJZCxcbiAgQ2FyZERhdGEsXG4gIEhhbmRFdmFsUmVzdWx0LFxuICBIYW5kSWNvbklkLFxuICBQb2tlckhhbmRDb25maWcsXG4gIFBva2VySGFuZElkLFxuICBSYW5rLFxuICBTdWl0LFxufSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IE1BWF9BTlRFUyA9IDg7XG5cbmV4cG9ydCBjb25zdCBTVUlUUzogU3VpdFtdID0gWydzcGFkZXMnLCAnaGVhcnRzJywgJ2NsdWJzJywgJ2RpYW1vbmRzJ107XG5leHBvcnQgY29uc3QgUkFOS1M6IFJhbmtbXSA9IFsyLCAzLCA0LCA1LCA2LCA3LCA4LCA5LCAxMCwgMTEsIDEyLCAxMywgMTRdO1xuXG5leHBvcnQgY29uc3QgU1VJVF9TWU1CT0w6IFJlY29yZDxTdWl0LCBzdHJpbmc+ID0ge1xuICBzcGFkZXM6ICdcdTI2NjAnLFxuICBoZWFydHM6ICdcdTI2NjUnLFxuICBkaWFtb25kczogJ1x1MjY2NicsXG4gIGNsdWJzOiAnXHUyNjYzJyxcbn07XG5cbmV4cG9ydCBjb25zdCBTVUlUX05BTUVfWkg6IFJlY29yZDxTdWl0LCBzdHJpbmc+ID0ge1xuICBzcGFkZXM6ICdcdTlFRDFcdTY4NDMnLFxuICBoZWFydHM6ICdcdTdFQTJcdTY4NDMnLFxuICBkaWFtb25kczogJ1x1NjVCOVx1NTc1NycsXG4gIGNsdWJzOiAnXHU2ODg1XHU4MkIxJyxcbn07XG5cbmV4cG9ydCBmdW5jdGlvbiByYW5rTGFiZWwocmFuazogUmFuayk6IHN0cmluZyB7XG4gIGlmIChyYW5rID09PSAxNCkgcmV0dXJuICdBJztcbiAgaWYgKHJhbmsgPT09IDEzKSByZXR1cm4gJ0snO1xuICBpZiAocmFuayA9PT0gMTIpIHJldHVybiAnUSc7XG4gIGlmIChyYW5rID09PSAxMSkgcmV0dXJuICdKJztcbiAgcmV0dXJuIFN0cmluZyhyYW5rKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJhbmtDaGlwcyhyYW5rOiBSYW5rKTogbnVtYmVyIHtcbiAgaWYgKHJhbmsgPT09IDE0KSByZXR1cm4gMTE7XG4gIGlmIChyYW5rID49IDEwKSByZXR1cm4gMTA7XG4gIHJldHVybiByYW5rO1xufVxuXG5leHBvcnQgY29uc3QgUE9LRVJfSEFORFM6IFBva2VySGFuZENvbmZpZ1tdID0gW1xuICB7IGlkOiAnc3RyYWlnaHRfZmx1c2gnLCBpY29uSWQ6ICdzdHJhaWdodF9mbHVzaCcsIG5hbWU6ICdcdTU0MENcdTgyQjFcdTk4N0EnLCBiYXNlQ2hpcHM6IDEwMCwgYmFzZU11bHQ6IDgsIGV4YW1wbGU6ICdcdTU0MENcdTgyQjFcdTgyNzJcdTc2ODQgNS02LTctOC05JyB9LFxuICB7IGlkOiAnZm91cl9vZl9hX2tpbmQnLCBpY29uSWQ6ICdmb3VyX29mX2Ffa2luZCcsIG5hbWU6ICdcdTU2REJcdTY3NjEnLCBiYXNlQ2hpcHM6IDYwLCBiYXNlTXVsdDogNywgZXhhbXBsZTogJ1x1NTZEQlx1NUYyMCBLICsgXHU0RUZCXHU2MTBGIDEgXHU1RjIwJyB9LFxuICB7IGlkOiAnZnVsbF9ob3VzZScsIGljb25JZDogJ2Z1bGxfaG91c2UnLCBuYW1lOiAnXHU4NDZCXHU4MkE2JywgYmFzZUNoaXBzOiA0MCwgYmFzZU11bHQ6IDQsIGV4YW1wbGU6ICdcdTRFMDlcdTVGMjAgUSArIFx1NEUyNFx1NUYyMCA3JyB9LFxuICB7IGlkOiAnZmx1c2gnLCBpY29uSWQ6ICdmbHVzaCcsIG5hbWU6ICdcdTU0MENcdTgyQjEnLCBiYXNlQ2hpcHM6IDM1LCBiYXNlTXVsdDogNCwgZXhhbXBsZTogJ1x1NEU5NFx1NUYyMFx1NzZGOFx1NTQwQ1x1ODJCMVx1ODI3MicgfSxcbiAgeyBpZDogJ3N0cmFpZ2h0JywgaWNvbklkOiAnc3RyYWlnaHQnLCBuYW1lOiAnXHU5ODdBXHU1QjUwJywgYmFzZUNoaXBzOiAzMCwgYmFzZU11bHQ6IDQsIGV4YW1wbGU6ICc2LTctOC05LTEwIFx1NEUwRFx1NTQwQ1x1ODJCMVx1ODI3MicgfSxcbiAgeyBpZDogJ3RocmVlX29mX2Ffa2luZCcsIGljb25JZDogJ3RocmVlX29mX2Ffa2luZCcsIG5hbWU6ICdcdTRFMDlcdTY3NjEnLCBiYXNlQ2hpcHM6IDMwLCBiYXNlTXVsdDogMywgZXhhbXBsZTogJ1x1NEUwOVx1NUYyMCA5JyB9LFxuICB7IGlkOiAndHdvX3BhaXInLCBpY29uSWQ6ICd0d29fcGFpcicsIG5hbWU6ICdcdTRFMjRcdTVCRjknLCBiYXNlQ2hpcHM6IDIwLCBiYXNlTXVsdDogMiwgZXhhbXBsZTogJ1x1NEUyNFx1NUYyMCBKICsgXHU0RTI0XHU1RjIwIDQnIH0sXG4gIHsgaWQ6ICdvbmVfcGFpcicsIGljb25JZDogJ29uZV9wYWlyJywgbmFtZTogJ1x1NUJGOVx1NUI1MCcsIGJhc2VDaGlwczogMTAsIGJhc2VNdWx0OiAyLCBleGFtcGxlOiAnXHU0RTI0XHU1RjIwIEEnIH0sXG4gIHsgaWQ6ICdoaWdoX2NhcmQnLCBpY29uSWQ6ICdoaWdoX2NhcmQnLCBuYW1lOiAnXHU5QUQ4XHU3MjRDJywgYmFzZUNoaXBzOiA1LCBiYXNlTXVsdDogMSwgZXhhbXBsZTogJ1x1NTM1NVx1NUYyMFx1NTkyN1x1NzI0Q1x1OEJBMVx1NTIwNicgfSxcbl07XG5cbmV4cG9ydCBpbnRlcmZhY2UgUGF5dGFibGVSb3cge1xuICBpZDogUG9rZXJIYW5kSWQ7XG4gIGljb25JZDogSGFuZEljb25JZDtcbiAgbmFtZTogc3RyaW5nO1xuICBiYXNlQ2hpcHM6IG51bWJlcjtcbiAgYmFzZU11bHQ6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNvbnN0IFBBWVRBQkxFX1JPV1M6IFBheXRhYmxlUm93W10gPSBbXG4gIHsgaWQ6ICdzdHJhaWdodF9mbHVzaCcsIGljb25JZDogJ3JveWFsX2ZsdXNoJywgbmFtZTogJ1x1NzY4N1x1NUJCNicsIGJhc2VDaGlwczogMTAwLCBiYXNlTXVsdDogOCB9LFxuICAuLi5QT0tFUl9IQU5EUy5tYXAoKGgpID0+ICh7XG4gICAgaWQ6IGguaWQsXG4gICAgaWNvbklkOiBoLmljb25JZCA/PyBoLmlkLFxuICAgIG5hbWU6IGgubmFtZSxcbiAgICBiYXNlQ2hpcHM6IGguYmFzZUNoaXBzLFxuICAgIGJhc2VNdWx0OiBoLmJhc2VNdWx0LFxuICB9KSksXG5dO1xuXG5jb25zdCBIQU5EX01BUCA9IG5ldyBNYXA8UG9rZXJIYW5kSWQsIFBva2VySGFuZENvbmZpZz4oUE9LRVJfSEFORFMubWFwKChoKSA9PiBbaC5pZCwgaF0pKTtcblxuZXhwb3J0IGNvbnN0IEJPU1NfUlVMRVM6IEJvc3NSdWxlRGVmW10gPSBbXG4gIHtcbiAgICBpZDogJ2RlYnVmZl9oZWFydHMnLFxuICAgIG5hbWU6ICdcdTdFQTJcdTVGQzNcdTVDMDFcdTUzNzAnLFxuICAgIGRlc2NyaXB0aW9uOiAnXHU2MjQwXHU2NzA5XHU3RUEyXHU2ODQzXHU3MjRDXHU1OTMxXHU2NTQ4XHVGRjBDXHU0RTBEXHU4QkExXHU3Qjc5XHU3ODAxXHU0RTBFXHU1QzBGXHU0RTExXHU1MzU1XHU3MjRDXHU2NTQ4XHU2NzlDJyxcbiAgICBzaG9ydERlc2M6ICdcdTdFQTJcdTY4NDNcdTAwRDcnLFxuICAgIGljb25UYWc6ICdcdTc5ODFcdTc1MjgnLFxuICAgIGRlYnVmZmVkU3VpdDogJ2hlYXJ0cycsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2RlYnVmZl9zcGFkZXMnLFxuICAgIG5hbWU6ICdcdTlFRDFcdTY4NDNcdTVDMDFcdTUzNzAnLFxuICAgIGRlc2NyaXB0aW9uOiAnXHU2MjQwXHU2NzA5XHU5RUQxXHU2ODQzXHU3MjRDXHU1OTMxXHU2NTQ4XHVGRjBDXHU0RTBEXHU4QkExXHU3Qjc5XHU3ODAxXHU0RTBFXHU1QzBGXHU0RTExXHU1MzU1XHU3MjRDXHU2NTQ4XHU2NzlDJyxcbiAgICBzaG9ydERlc2M6ICdcdTlFRDFcdTY4NDNcdTAwRDcnLFxuICAgIGljb25UYWc6ICdcdTc5ODFcdTc1MjgnLFxuICAgIGRlYnVmZmVkU3VpdDogJ3NwYWRlcycsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2RlYnVmZl9kaWFtb25kcycsXG4gICAgbmFtZTogJ1x1NjVCOVx1NTc1N1x1NUMwMVx1NTM3MCcsXG4gICAgZGVzY3JpcHRpb246ICdcdTYyNDBcdTY3MDlcdTY1QjlcdTU3NTdcdTcyNENcdTU5MzFcdTY1NDhcdUZGMENcdTRFMERcdThCQTFcdTdCNzlcdTc4MDFcdTRFMEVcdTVDMEZcdTRFMTFcdTUzNTVcdTcyNENcdTY1NDhcdTY3OUMnLFxuICAgIHNob3J0RGVzYzogJ1x1NjVCOVx1NTc1N1x1MDBENycsXG4gICAgaWNvblRhZzogJ1x1Nzk4MVx1NzUyOCcsXG4gICAgZGVidWZmZWRTdWl0OiAnZGlhbW9uZHMnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdkZWJ1ZmZfY2x1YnMnLFxuICAgIG5hbWU6ICdcdTY4ODVcdTgyQjFcdTVDMDFcdTUzNzAnLFxuICAgIGRlc2NyaXB0aW9uOiAnXHU2MjQwXHU2NzA5XHU2ODg1XHU4MkIxXHU3MjRDXHU1OTMxXHU2NTQ4XHVGRjBDXHU0RTBEXHU4QkExXHU3Qjc5XHU3ODAxXHU0RTBFXHU1QzBGXHU0RTExXHU1MzU1XHU3MjRDXHU2NTQ4XHU2NzlDJyxcbiAgICBzaG9ydERlc2M6ICdcdTY4ODVcdTgyQjFcdTAwRDcnLFxuICAgIGljb25UYWc6ICdcdTc5ODFcdTc1MjgnLFxuICAgIGRlYnVmZmVkU3VpdDogJ2NsdWJzJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnbm9fZGlzY2FyZHMnLFxuICAgIG5hbWU6ICdcdTc5ODFcdTVGMDNcdTk0QzFcdTVGOEInLFxuICAgIGRlc2NyaXB0aW9uOiAnXHU2NzJDXHU4RjZFXHU3OTgxXHU2QjYyXHU1RjAzXHU3MjRDXHVGRjA4XHU1RjAzXHU3MjRDXHU2QjIxXHU2NTcwXHU1RjUyXHU5NkY2XHVGRjA5JyxcbiAgICBzaG9ydERlc2M6ICdcdTVGMDNcdTcyNEMwJyxcbiAgICBpY29uVGFnOiAnMCcsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2Zld2VyX3BsYXlzJyxcbiAgICBuYW1lOiAnXHU5QUQ4XHU1MzhCXHU5MDFGXHU2MjE4JyxcbiAgICBkZXNjcmlwdGlvbjogJ1x1NjcyQ1x1OEY2RVx1NTFGQVx1NzI0Q1x1NkIyMVx1NjU3MCAtMVx1RkYwOFx1NEVDNVx1OTY1MCAzIFx1NkIyMVx1NTFGQVx1NzI0Q1x1RkYwOScsXG4gICAgc2hvcnREZXNjOiAnXHU1MUZBXHU3MjRDLTEnLFxuICAgIGljb25UYWc6ICctMScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ211c3RfcGxheV9maXZlJyxcbiAgICBuYW1lOiAnXHU2RUUxXHU2MjRCXHU0RTRCXHU4QTkzJyxcbiAgICBkZXNjcmlwdGlvbjogJ1x1NkJDRlx1NkIyMVx1NTFGQVx1NzI0Q1x1NUZDNVx1OTg3Qlx1NjA3MFx1NTk3RFx1NjI1M1x1NTFGQSA1IFx1NUYyMFx1NzI0QycsXG4gICAgc2hvcnREZXNjOiAnXHU1RkM1NVx1NUYyMCcsXG4gICAgaWNvblRhZzogJzUnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdub19yZXBlYXRfaGFuZCcsXG4gICAgbmFtZTogJ1x1NTM1NVx1NEUwMFx1NzI0Q1x1NTc4QicsXG4gICAgZGVzY3JpcHRpb246ICdcdTY3MkNcdThGNkVcdTRFMERcdTgwRkRcdTkxQ0RcdTU5MERcdTYyNTNcdTUxRkFcdTc2RjhcdTU0MENcdTc2ODRcdTYyNTFcdTUxNEJcdTcyNENcdTU3OEInLFxuICAgIHNob3J0RGVzYzogJ1x1Nzk4MVx1OTFDRFx1NTkwRCcsXG4gICAgaWNvblRhZzogJ1x1Nzk4MVx1OTFDRCcsXG4gIH0sXG5dO1xuXG5jb25zdCBCT1NTX1JVTEVfTUFQID0gbmV3IE1hcDxCb3NzUnVsZUlkLCBCb3NzUnVsZURlZj4oQk9TU19SVUxFUy5tYXAoKGIpID0+IFtiLmlkLCBiXSkpO1xuXG5leHBvcnQgZnVuY3Rpb24gZ2V0Qm9zc1J1bGVCeUlkKGlkOiBCb3NzUnVsZUlkKTogQm9zc1J1bGVEZWYge1xuICByZXR1cm4gQk9TU19SVUxFX01BUC5nZXQoaWQpID8/IEJPU1NfUlVMRVNbMF07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVCb3NzU2NoZWR1bGUoKTogQm9zc1J1bGVJZFtdIHtcbiAgY29uc3Qgc3VpdERlYnVmZnM6IEJvc3NSdWxlSWRbXSA9IFsnZGVidWZmX2hlYXJ0cycsICdkZWJ1ZmZfc3BhZGVzJywgJ2RlYnVmZl9kaWFtb25kcycsICdkZWJ1ZmZfY2x1YnMnXTtcbiAgY29uc3QgdGFjdGljYWxSdWxlczogQm9zc1J1bGVJZFtdID0gWydub19kaXNjYXJkcycsICdmZXdlcl9wbGF5cycsICdtdXN0X3BsYXlfZml2ZScsICdub19yZXBlYXRfaGFuZCddO1xuXG4gIC8vIFNodWZmbGUgYm90aCBwb29sc1xuICBjb25zdCBzaHVmZmxlID0gPFQsPihhcnI6IFRbXSk6IFRbXSA9PiB7XG4gICAgY29uc3Qgb3V0ID0gWy4uLmFycl07XG4gICAgZm9yIChsZXQgaSA9IG91dC5sZW5ndGggLSAxOyBpID4gMDsgaS0tKSB7XG4gICAgICBjb25zdCBqID0gTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogKGkgKyAxKSk7XG4gICAgICBbb3V0W2ldLCBvdXRbal1dID0gW291dFtqXSwgb3V0W2ldXTtcbiAgICB9XG4gICAgcmV0dXJuIG91dDtcbiAgfTtcblxuICBjb25zdCBzUG9vbCA9IHNodWZmbGUoc3VpdERlYnVmZnMpO1xuICBjb25zdCB0UG9vbCA9IHNodWZmbGUodGFjdGljYWxSdWxlcyk7XG5cbiAgLy8gQW50ZSAxIEJvc3MgaXMgYWx3YXlzIGEgc3VpdCBkZWJ1ZmYgKGFwcHJvYWNoYWJsZSBpbnRybyB0byBCb3NzIG1lY2hhbmljcyk7XG4gIC8vIEFudGUgOCBGaW5hbCBCb3NzIGlzIGFsd2F5cyBhIHRhY3RpY2FsIHJ1bGU7IEFudGVzIDIuLjcgaW50ZXJsZWF2ZSB0aGUgcmVtYWluaW5nIDYgcnVsZXMuXG4gIGNvbnN0IG1pZGRsZSA9IHNodWZmbGUoW3NQb29sWzFdLCBzUG9vbFsyXSwgc1Bvb2xbM10sIHRQb29sWzBdLCB0UG9vbFsxXSwgdFBvb2xbMl1dKTtcbiAgcmV0dXJuIFtzUG9vbFswXSwgLi4ubWlkZGxlLCB0UG9vbFszXV07XG59XG5cbi8vIFRhcmdldCBzY29yZXMgZm9yIEFudGVzIDEuLjg6IFtTbWFsbCBCbGluZCwgQmlnIEJsaW5kLCBCb3NzIEJsaW5kXVxuLy8gQ2FyZWZ1bGx5IHR1bmVkIGZvciA0IGhhbmRzIC8gMyBkaXNjYXJkcyBhbmQgYSA1LUpva2VyIGVjb25vbXk6XG4vLyBBbnRlIDEgU21hbGwgQmxpbmQgPSAzMDAgKGNvbWZvcnRhYmx5IHJlYWNoYWJsZSB3aXRoIHN0YXJ0aW5nIGRlY2spXG4vLyBBbnRlIDggQm9zcyBCbGluZCA9IDMyLDAwMCAoY2hhbGxlbmdpbmcgeWV0IGJlYXRhYmxlIHdpdGggYm90aCBGbHVzaC9TdHJhaWdodCBhbmQgUGFpci9GdWxsLUhvdXNlIEpva2VyIGJ1aWxkcylcbmNvbnN0IEFOVEVfVEFSR0VUUzogQXJyYXk8W251bWJlciwgbnVtYmVyLCBudW1iZXJdPiA9IFtcbiAgWzMwMCwgNDUwLCA2MDBdLCAgICAgICAgLy8gQW50ZSAxXG4gIFs4MDAsIDExMDAsIDE1MDBdLCAgICAgIC8vIEFudGUgMlxuICBbMTgwMCwgMjQwMCwgMzIwMF0sICAgICAvLyBBbnRlIDNcbiAgWzM2MDAsIDQ2MDAsIDU4MDBdLCAgICAgLy8gQW50ZSA0XG4gIFs2NDAwLCA4MjAwLCAxMDAwMF0sICAgIC8vIEFudGUgNVxuICBbMTEwMDAsIDEzNTAwLCAxNjUwMF0sICAvLyBBbnRlIDZcbiAgWzE3NTAwLCAyMTAwMCwgMjQwMDBdLCAgLy8gQW50ZSA3XG4gIFsyNDAwMCwgMjgwMDAsIDMyMDAwXSwgIC8vIEFudGUgOFxuXTtcblxuY29uc3QgQkxJTkRfTUVUQTogQXJyYXk8eyB0eXBlOiBCbGluZFR5cGU7IG5hbWU6IHN0cmluZzsgcmV3YXJkOiBudW1iZXIgfT4gPSBbXG4gIHsgdHlwZTogJ3NtYWxsJywgbmFtZTogJ1x1NUMwRlx1NzZGMlx1NkNFOCcsIHJld2FyZDogMyB9LFxuICB7IHR5cGU6ICdiaWcnLCBuYW1lOiAnXHU1OTI3XHU3NkYyXHU2Q0U4JywgcmV3YXJkOiA0IH0sXG4gIHsgdHlwZTogJ2Jvc3MnLCBuYW1lOiAnQk9TUyBcdTc2RjJcdTZDRTgnLCByZXdhcmQ6IDYgfSxcbl07XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRCbGluZENvbmZpZyhyb3VuZDogbnVtYmVyLCBib3NzU2NoZWR1bGU/OiBCb3NzUnVsZUlkW10pOiBCbGluZENvbmZpZyB7XG4gIGNvbnN0IHNhZmVSb3VuZCA9IE1hdGgubWF4KDEsIE1hdGguZmxvb3Iocm91bmQpKTtcbiAgY29uc3QgYW50ZSA9IE1hdGguZmxvb3IoKHNhZmVSb3VuZCAtIDEpIC8gMykgKyAxO1xuICBjb25zdCBibGluZEluZGV4ID0gKHNhZmVSb3VuZCAtIDEpICUgMztcbiAgY29uc3QgbWV0YSA9IEJMSU5EX01FVEFbYmxpbmRJbmRleF07XG5cbiAgbGV0IHRhcmdldFNjb3JlOiBudW1iZXI7XG4gIGlmIChhbnRlIDw9IEFOVEVfVEFSR0VUUy5sZW5ndGgpIHtcbiAgICB0YXJnZXRTY29yZSA9IEFOVEVfVEFSR0VUU1thbnRlIC0gMV1bYmxpbmRJbmRleF07XG4gIH0gZWxzZSB7XG4gICAgY29uc3QgZW5kbGVzc0ZhY3RvciA9IE1hdGgucG93KDEuNDUsIGFudGUgLSBBTlRFX1RBUkdFVFMubGVuZ3RoKTtcbiAgICBjb25zdCBiYXNlID0gQU5URV9UQVJHRVRTW0FOVEVfVEFSR0VUUy5sZW5ndGggLSAxXVtibGluZEluZGV4XTtcbiAgICB0YXJnZXRTY29yZSA9IE1hdGgucm91bmQoKGJhc2UgKiBlbmRsZXNzRmFjdG9yKSAvIDEwMCkgKiAxMDA7XG4gIH1cblxuICBsZXQgYm9zc1J1bGU6IEJvc3NSdWxlRGVmIHwgdW5kZWZpbmVkO1xuICBpZiAobWV0YS50eXBlID09PSAnYm9zcycpIHtcbiAgICBjb25zdCBydWxlSWQgPVxuICAgICAgYm9zc1NjaGVkdWxlICYmIGJvc3NTY2hlZHVsZS5sZW5ndGggPiAwXG4gICAgICAgID8gYm9zc1NjaGVkdWxlWyhhbnRlIC0gMSkgJSBib3NzU2NoZWR1bGUubGVuZ3RoXVxuICAgICAgICA6IEJPU1NfUlVMRVNbKGFudGUgLSAxKSAlIEJPU1NfUlVMRVMubGVuZ3RoXS5pZDtcbiAgICBib3NzUnVsZSA9IGdldEJvc3NSdWxlQnlJZChydWxlSWQpO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICByb3VuZDogc2FmZVJvdW5kLFxuICAgIGFudGUsXG4gICAgYmxpbmRJbmRleCxcbiAgICBibGluZFR5cGU6IG1ldGEudHlwZSxcbiAgICBibGluZE5hbWU6IG1ldGEubmFtZSxcbiAgICB0YXJnZXRTY29yZSxcbiAgICBiYXNlUmV3YXJkOiBtZXRhLnJld2FyZCxcbiAgICBib3NzUnVsZSxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldFRhcmdldFNjb3JlRm9yUm91bmQocm91bmQ6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBnZXRCbGluZENvbmZpZyhyb3VuZCkudGFyZ2V0U2NvcmU7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVEZWNrKCk6IENhcmREYXRhW10ge1xuICBjb25zdCBkZWNrOiBDYXJkRGF0YVtdID0gW107XG4gIGZvciAoY29uc3Qgc3VpdCBvZiBTVUlUUykge1xuICAgIGZvciAoY29uc3QgcmFuayBvZiBSQU5LUykge1xuICAgICAgZGVjay5wdXNoKHtcbiAgICAgICAgaWQ6IGAke3N1aXR9XyR7cmFua31gLFxuICAgICAgICBzdWl0LFxuICAgICAgICByYW5rLFxuICAgICAgICBjaGlwczogcmFua0NoaXBzKHJhbmspLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG4gIHJldHVybiBzaHVmZmxlRGVjayhkZWNrKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHNodWZmbGVEZWNrKGNhcmRzOiBDYXJkRGF0YVtdKTogQ2FyZERhdGFbXSB7XG4gIGNvbnN0IGFyciA9IFsuLi5jYXJkc107XG4gIGZvciAobGV0IGkgPSBhcnIubGVuZ3RoIC0gMTsgaSA+IDA7IGktLSkge1xuICAgIGNvbnN0IGogPSBNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiAoaSArIDEpKTtcbiAgICBbYXJyW2ldLCBhcnJbal1dID0gW2FycltqXSwgYXJyW2ldXTtcbiAgfVxuICByZXR1cm4gYXJyO1xufVxuXG5jb25zdCBTVUlUX09SREVSOiBSZWNvcmQ8U3VpdCwgbnVtYmVyPiA9IHtcbiAgc3BhZGVzOiAwLFxuICBoZWFydHM6IDEsXG4gIGNsdWJzOiAyLFxuICBkaWFtb25kczogMyxcbn07XG5cbmV4cG9ydCBmdW5jdGlvbiBzb3J0Q2FyZHNCeVJhbmsoY2FyZHM6IENhcmREYXRhW10pOiBDYXJkRGF0YVtdIHtcbiAgcmV0dXJuIFsuLi5jYXJkc10uc29ydCgoYSwgYikgPT4ge1xuICAgIGlmIChiLnJhbmsgIT09IGEucmFuaykgcmV0dXJuIGIucmFuayAtIGEucmFuaztcbiAgICByZXR1cm4gU1VJVF9PUkRFUlthLnN1aXRdIC0gU1VJVF9PUkRFUltiLnN1aXRdO1xuICB9KTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHNvcnRDYXJkc0J5U3VpdChjYXJkczogQ2FyZERhdGFbXSk6IENhcmREYXRhW10ge1xuICByZXR1cm4gWy4uLmNhcmRzXS5zb3J0KChhLCBiKSA9PiB7XG4gICAgaWYgKFNVSVRfT1JERVJbYS5zdWl0XSAhPT0gU1VJVF9PUkRFUltiLnN1aXRdKSB7XG4gICAgICByZXR1cm4gU1VJVF9PUkRFUlthLnN1aXRdIC0gU1VJVF9PUkRFUltiLnN1aXRdO1xuICAgIH1cbiAgICByZXR1cm4gYi5yYW5rIC0gYS5yYW5rO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gaXNTdHJhaWdodFJhbmtzKHNvcnRlZERlc2NSYW5rczogbnVtYmVyW10pOiBib29sZWFuIHtcbiAgaWYgKHNvcnRlZERlc2NSYW5rcy5sZW5ndGggIT09IDUpIHJldHVybiBmYWxzZTtcbiAgbGV0IHN0YW5kYXJkID0gdHJ1ZTtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCA0OyBpKyspIHtcbiAgICBpZiAoc29ydGVkRGVzY1JhbmtzW2ldIC0gMSAhPT0gc29ydGVkRGVzY1JhbmtzW2kgKyAxXSkge1xuICAgICAgc3RhbmRhcmQgPSBmYWxzZTtcbiAgICAgIGJyZWFrO1xuICAgIH1cbiAgfVxuICBpZiAoc3RhbmRhcmQpIHJldHVybiB0cnVlO1xuICAvLyBBY2UtbG93IHdoZWVsIHN0cmFpZ2h0OiBBLTUtNC0zLTIgLT4gWzE0LCA1LCA0LCAzLCAyXVxuICByZXR1cm4gKFxuICAgIHNvcnRlZERlc2NSYW5rc1swXSA9PT0gMTQgJiZcbiAgICBzb3J0ZWREZXNjUmFua3NbMV0gPT09IDUgJiZcbiAgICBzb3J0ZWREZXNjUmFua3NbMl0gPT09IDQgJiZcbiAgICBzb3J0ZWREZXNjUmFua3NbM10gPT09IDMgJiZcbiAgICBzb3J0ZWREZXNjUmFua3NbNF0gPT09IDJcbiAgKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGV2YWx1YXRlUG9rZXJIYW5kKGNhcmRzOiBDYXJkRGF0YVtdKTogSGFuZEV2YWxSZXN1bHQgfCBudWxsIHtcbiAgaWYgKGNhcmRzLmxlbmd0aCA9PT0gMCkgcmV0dXJuIG51bGw7XG5cbiAgY29uc3Qgc29ydGVkID0gc29ydENhcmRzQnlSYW5rKGNhcmRzKTtcbiAgY29uc3QgcmFua0dyb3VwcyA9IG5ldyBNYXA8UmFuaywgQ2FyZERhdGFbXT4oKTtcbiAgZm9yIChjb25zdCBjIG9mIHNvcnRlZCkge1xuICAgIGNvbnN0IGcgPSByYW5rR3JvdXBzLmdldChjLnJhbmspO1xuICAgIGlmIChnKSBnLnB1c2goYyk7XG4gICAgZWxzZSByYW5rR3JvdXBzLnNldChjLnJhbmssIFtjXSk7XG4gIH1cblxuICBjb25zdCBncm91cHMgPSBBcnJheS5mcm9tKHJhbmtHcm91cHMudmFsdWVzKCkpLnNvcnQoKGEsIGIpID0+IHtcbiAgICBpZiAoYi5sZW5ndGggIT09IGEubGVuZ3RoKSByZXR1cm4gYi5sZW5ndGggLSBhLmxlbmd0aDtcbiAgICByZXR1cm4gYlswXS5yYW5rIC0gYVswXS5yYW5rO1xuICB9KTtcblxuICBjb25zdCBpc0ZpdmUgPSBzb3J0ZWQubGVuZ3RoID09PSA1O1xuICBjb25zdCBpc0ZsdXNoID0gaXNGaXZlICYmIHNvcnRlZC5ldmVyeSgoYykgPT4gYy5zdWl0ID09PSBzb3J0ZWRbMF0uc3VpdCk7XG4gIGNvbnN0IGlzU3RyYWlnaHQgPSBpc0ZpdmUgJiYgZ3JvdXBzLmxlbmd0aCA9PT0gNSAmJiBpc1N0cmFpZ2h0UmFua3Moc29ydGVkLm1hcCgoYykgPT4gYy5yYW5rKSk7XG5cbiAgbGV0IGhhbmRJZDogUG9rZXJIYW5kSWQgPSAnaGlnaF9jYXJkJztcbiAgbGV0IHNjb3JpbmdDYXJkczogQ2FyZERhdGFbXSA9IFtdO1xuXG4gIGlmIChpc0ZsdXNoICYmIGlzU3RyYWlnaHQpIHtcbiAgICBoYW5kSWQgPSAnc3RyYWlnaHRfZmx1c2gnO1xuICAgIHNjb3JpbmdDYXJkcyA9IHNvcnRlZDtcbiAgfSBlbHNlIGlmIChncm91cHNbMF0ubGVuZ3RoID09PSA0KSB7XG4gICAgaGFuZElkID0gJ2ZvdXJfb2ZfYV9raW5kJztcbiAgICBzY29yaW5nQ2FyZHMgPSBncm91cHNbMF07XG4gIH0gZWxzZSBpZiAoZ3JvdXBzWzBdLmxlbmd0aCA9PT0gMyAmJiBncm91cHNbMV0/Lmxlbmd0aCA9PT0gMikge1xuICAgIGhhbmRJZCA9ICdmdWxsX2hvdXNlJztcbiAgICBzY29yaW5nQ2FyZHMgPSBzb3J0ZWQ7XG4gIH0gZWxzZSBpZiAoaXNGbHVzaCkge1xuICAgIGhhbmRJZCA9ICdmbHVzaCc7XG4gICAgc2NvcmluZ0NhcmRzID0gc29ydGVkO1xuICB9IGVsc2UgaWYgKGlzU3RyYWlnaHQpIHtcbiAgICBoYW5kSWQgPSAnc3RyYWlnaHQnO1xuICAgIHNjb3JpbmdDYXJkcyA9IHNvcnRlZDtcbiAgfSBlbHNlIGlmIChncm91cHNbMF0ubGVuZ3RoID09PSAzKSB7XG4gICAgaGFuZElkID0gJ3RocmVlX29mX2Ffa2luZCc7XG4gICAgc2NvcmluZ0NhcmRzID0gZ3JvdXBzWzBdO1xuICB9IGVsc2UgaWYgKGdyb3Vwc1swXS5sZW5ndGggPT09IDIgJiYgZ3JvdXBzWzFdPy5sZW5ndGggPT09IDIpIHtcbiAgICBoYW5kSWQgPSAndHdvX3BhaXInO1xuICAgIHNjb3JpbmdDYXJkcyA9IFsuLi5ncm91cHNbMF0sIC4uLmdyb3Vwc1sxXV07XG4gIH0gZWxzZSBpZiAoZ3JvdXBzWzBdLmxlbmd0aCA9PT0gMikge1xuICAgIGhhbmRJZCA9ICdvbmVfcGFpcic7XG4gICAgc2NvcmluZ0NhcmRzID0gZ3JvdXBzWzBdO1xuICB9IGVsc2Uge1xuICAgIGhhbmRJZCA9ICdoaWdoX2NhcmQnO1xuICAgIHNjb3JpbmdDYXJkcyA9IFtzb3J0ZWRbMF1dO1xuICB9XG5cbiAgY29uc3QgY2ZnID0gSEFORF9NQVAuZ2V0KGhhbmRJZCkhO1xuICBjb25zdCBpc1JveWFsRmx1c2ggPVxuICAgIGhhbmRJZCA9PT0gJ3N0cmFpZ2h0X2ZsdXNoJyAmJiBzb3J0ZWRbMF0/LnJhbmsgPT09IDE0ICYmIHNvcnRlZFs0XT8ucmFuayA9PT0gMTA7XG5cbiAgcmV0dXJuIHtcbiAgICBoYW5kSWQsXG4gICAgaWNvbklkOiBpc1JveWFsRmx1c2ggPyAncm95YWxfZmx1c2gnIDogaGFuZElkLFxuICAgIGhhbmROYW1lOiBpc1JveWFsRmx1c2ggPyAnXHU3Njg3XHU1QkI2XHU1NDBDXHU4MkIxXHU5ODdBJyA6IGNmZy5uYW1lLFxuICAgIGJhc2VDaGlwczogY2ZnLmJhc2VDaGlwcyxcbiAgICBiYXNlTXVsdDogY2ZnLmJhc2VNdWx0LFxuICAgIHNjb3JpbmdDYXJkcyxcbiAgfTtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5cbi8vIFVuaWZpZWQgbmVvbi1jYXNpbm8gcGl4ZWwtYXJ0IHBhbGV0dGUgKGRhcmsgb3V0bGluZSwgbmVvbiBwaW5rLCBjeWFuLCBnb2xkKVxuY29uc3QgUCA9IHtcbiAgTzogJyMwNzA5MTQnLCAvLyBEYXJrIG91dGxpbmVcbiAgRDogJyMxNDFhMzMnLCAvLyBEYXJrIGZpbGxcbiAgVzogJyNmZmY4ZTcnLCAvLyBXYXJtIGl2b3J5IC8gd2hpdGVcbiAgUzogJyNjZmQ4ZWInLCAvLyBDYXJkIHNoYWRlXG4gIFA6ICcjZmYzYjlhJywgLy8gTmVvbiBwaW5rXG4gIHA6ICcjYTYxNDViJywgLy8gUGluayBkYXJrXG4gIGg6ICcjZmY5NmNhJywgLy8gUGluayBoaWdobGlnaHRcbiAgQzogJyMwMGYwZmYnLCAvLyBOZW9uIGN5YW5cbiAgYzogJyMwMDg4OWUnLCAvLyBDeWFuIGRhcmtcbiAgaTogJyM5Y2ZhZmYnLCAvLyBDeWFuIGhpZ2hsaWdodFxuICBHOiAnI2ZmZDI0YycsIC8vIE5lb24gZ29sZFxuICBnOiAnI2I1NzgwMCcsIC8vIEdvbGQgZGFya1xuICB5OiAnI2ZmZjRiOCcsIC8vIEdvbGQgaGlnaGxpZ2h0XG4gIFI6ICcjZmYzMzU1JywgLy8gQWxlcnQgcmVkLXBpbmtcbiAgcjogJyM5ZTExMmInLCAvLyBBbGVydCBkYXJrXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgdHlwZSBVaUljb25JZCA9XG4gIHwgJ2JsaW5kX3NtYWxsJ1xuICB8ICdibGluZF9iaWcnXG4gIHwgJ2JsaW5kX2Jvc3MnXG4gIHwgJ3Njb3JlJ1xuICB8ICd0YXJnZXQnXG4gIHwgJ2Nyb3duJ1xuICB8ICdjb2luJ1xuICB8ICdjaGlwJ1xuICB8ICdtdWx0J1xuICB8ICdwbGF5X2hhbmQnXG4gIHwgJ2Rpc2NhcmQnXG4gIHwgJ2RlY2snXG4gIHwgJ2pva2VyX3Nsb3QnXG4gIHwgJ3N0YXJ0J1xuICB8ICdzb3J0X3JhbmsnXG4gIHwgJ3NvcnRfc3VpdCdcbiAgfCAncGF5dGFibGUnXG4gIHwgJ2F1ZGlvX29uJ1xuICB8ICdhdWRpb19vZmYnXG4gIHwgJ3Jlcm9sbCdcbiAgfCAnbmV4dCdcbiAgfCAncmVzdGFydCdcbiAgfCAnY2xvc2UnXG4gIHwgJ3Nob3AnXG4gIHwgJ3NlbGwnXG4gIHwgJ2VuZGxlc3MnXG4gIHwgJ3Ryb3BoeSdcbiAgfCAnc2t1bGwnXG4gIHwgJ3NlbGVjdF9jYXJkcydcbiAgfCAnc3VpdF9oZWFydHMnXG4gIHwgJ3N1aXRfc3BhZGVzJ1xuICB8ICdzdWl0X2RpYW1vbmRzJ1xuICB8ICdzdWl0X2NsdWJzJ1xuICB8ICdyZXRyaWdnZXInXG4gIHwgJ2JhbidcbiAgfCAnY2FyZHNfNSdcbiAgfCAnY2FyZHNfM3BsdXMnO1xuXG5jb25zdCBHUklEID0gMjA7XG5jb25zdCBTQ0FMRSA9IDQ7IC8vIDIweDIwIC0+IDgweDgwIGNyaXNwIEhpRFBJIG5lYXJlc3QtbmVpZ2hib3IgdGV4dHVyZVxuXG5leHBvcnQgZnVuY3Rpb24gdWlJY29uVGV4dHVyZUtleShpZDogVWlJY29uSWQpOiBzdHJpbmcge1xuICByZXR1cm4gYHVpX2ljb25fJHtpZH1gO1xufVxuXG5jbGFzcyBJY29uR3JpZCB7XG4gIHByaXZhdGUgY2VsbHM6IEFycmF5PHN0cmluZyB8IG51bGw+O1xuXG4gIGNvbnN0cnVjdG9yKHB1YmxpYyByZWFkb25seSBzaXplID0gR1JJRCkge1xuICAgIHRoaXMuY2VsbHMgPSBuZXcgQXJyYXk8c3RyaW5nIHwgbnVsbD4oc2l6ZSAqIHNpemUpLmZpbGwobnVsbCk7XG4gIH1cblxuICBweCh4OiBudW1iZXIsIHk6IG51bWJlciwgY29sb3I6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IGl4ID0gTWF0aC5yb3VuZCh4KTtcbiAgICBjb25zdCBpeSA9IE1hdGgucm91bmQoeSk7XG4gICAgaWYgKGl4IDwgMCB8fCBpeSA8IDAgfHwgaXggPj0gdGhpcy5zaXplIHx8IGl5ID49IHRoaXMuc2l6ZSkgcmV0dXJuO1xuICAgIHRoaXMuY2VsbHNbaXkgKiB0aGlzLnNpemUgKyBpeF0gPSBjb2xvcjtcbiAgfVxuXG4gIGdldCh4OiBudW1iZXIsIHk6IG51bWJlcik6IHN0cmluZyB8IG51bGwge1xuICAgIGlmICh4IDwgMCB8fCB5IDwgMCB8fCB4ID49IHRoaXMuc2l6ZSB8fCB5ID49IHRoaXMuc2l6ZSkgcmV0dXJuIG51bGw7XG4gICAgcmV0dXJuIHRoaXMuY2VsbHNbeSAqIHRoaXMuc2l6ZSArIHhdO1xuICB9XG5cbiAgcmVjdCh4OiBudW1iZXIsIHk6IG51bWJlciwgdzogbnVtYmVyLCBoOiBudW1iZXIsIGNvbG9yOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBkeSA9IDA7IGR5IDwgaDsgZHkrKykge1xuICAgICAgZm9yIChsZXQgZHggPSAwOyBkeCA8IHc7IGR4KyspIHtcbiAgICAgICAgdGhpcy5weCh4ICsgZHgsIHkgKyBkeSwgY29sb3IpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNpcmNsZShjeDogbnVtYmVyLCBjeTogbnVtYmVyLCByOiBudW1iZXIsIGNvbG9yOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCByMiA9IHIgKiByO1xuICAgIGZvciAobGV0IHkgPSAwOyB5IDwgdGhpcy5zaXplOyB5KyspIHtcbiAgICAgIGZvciAobGV0IHggPSAwOyB4IDwgdGhpcy5zaXplOyB4KyspIHtcbiAgICAgICAgY29uc3QgZHggPSB4IC0gY3g7XG4gICAgICAgIGNvbnN0IGR5ID0geSAtIGN5O1xuICAgICAgICBpZiAoZHggKiBkeCArIGR5ICogZHkgPD0gcjIpIHtcbiAgICAgICAgICB0aGlzLnB4KHgsIHksIGNvbG9yKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGxpbmUoeDA6IG51bWJlciwgeTA6IG51bWJlciwgeDE6IG51bWJlciwgeTE6IG51bWJlciwgY29sb3I6IHN0cmluZyk6IHZvaWQge1xuICAgIGxldCBjeCA9IE1hdGgucm91bmQoeDApO1xuICAgIGxldCBjeSA9IE1hdGgucm91bmQoeTApO1xuICAgIGNvbnN0IHR4ID0gTWF0aC5yb3VuZCh4MSk7XG4gICAgY29uc3QgdHkgPSBNYXRoLnJvdW5kKHkxKTtcbiAgICBjb25zdCBkeCA9IE1hdGguYWJzKHR4IC0gY3gpO1xuICAgIGNvbnN0IGR5ID0gTWF0aC5hYnModHkgLSBjeSk7XG4gICAgY29uc3Qgc3ggPSBjeCA8IHR4ID8gMSA6IC0xO1xuICAgIGNvbnN0IHN5ID0gY3kgPCB0eSA/IDEgOiAtMTtcbiAgICBsZXQgZXJyID0gZHggLSBkeTtcbiAgICB3aGlsZSAodHJ1ZSkge1xuICAgICAgdGhpcy5weChjeCwgY3ksIGNvbG9yKTtcbiAgICAgIGlmIChjeCA9PT0gdHggJiYgY3kgPT09IHR5KSBicmVhaztcbiAgICAgIGNvbnN0IGUyID0gMiAqIGVycjtcbiAgICAgIGlmIChlMiA+IC1keSkge1xuICAgICAgICBlcnIgLT0gZHk7XG4gICAgICAgIGN4ICs9IHN4O1xuICAgICAgfVxuICAgICAgaWYgKGUyIDwgZHgpIHtcbiAgICAgICAgZXJyICs9IGR4O1xuICAgICAgICBjeSArPSBzeTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBzdGFtcChveDogbnVtYmVyLCBveTogbnVtYmVyLCBwYXR0ZXJuOiBzdHJpbmdbXSwgbWFwOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+KTogdm9pZCB7XG4gICAgZm9yIChsZXQgciA9IDA7IHIgPCBwYXR0ZXJuLmxlbmd0aDsgcisrKSB7XG4gICAgICBjb25zdCByb3cgPSBwYXR0ZXJuW3JdO1xuICAgICAgZm9yIChsZXQgYyA9IDA7IGMgPCByb3cubGVuZ3RoOyBjKyspIHtcbiAgICAgICAgY29uc3QgY2ggPSByb3dbY107XG4gICAgICAgIGlmIChjaCAhPT0gJyAnICYmIG1hcFtjaF0pIHtcbiAgICAgICAgICB0aGlzLnB4KG94ICsgYywgb3kgKyByLCBtYXBbY2hdKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGFkZE91dGxpbmUob3V0bGluZUNvbG9yID0gUC5PKTogdm9pZCB7XG4gICAgY29uc3QgdG9PdXRsaW5lOiBBcnJheTxbbnVtYmVyLCBudW1iZXJdPiA9IFtdO1xuICAgIGNvbnN0IGRpcnMgPSBbXG4gICAgICBbLTEsIDBdLFxuICAgICAgWzEsIDBdLFxuICAgICAgWzAsIC0xXSxcbiAgICAgIFswLCAxXSxcbiAgICBdO1xuICAgIGZvciAobGV0IHkgPSAwOyB5IDwgdGhpcy5zaXplOyB5KyspIHtcbiAgICAgIGZvciAobGV0IHggPSAwOyB4IDwgdGhpcy5zaXplOyB4KyspIHtcbiAgICAgICAgaWYgKHRoaXMuZ2V0KHgsIHkpICE9PSBudWxsKSBjb250aW51ZTtcbiAgICAgICAgZm9yIChjb25zdCBbZHgsIGR5XSBvZiBkaXJzKSB7XG4gICAgICAgICAgY29uc3QgbmIgPSB0aGlzLmdldCh4ICsgZHgsIHkgKyBkeSk7XG4gICAgICAgICAgaWYgKG5iICE9PSBudWxsICYmIG5iICE9PSBvdXRsaW5lQ29sb3IpIHtcbiAgICAgICAgICAgIHRvT3V0bGluZS5wdXNoKFt4LCB5XSk7XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gICAgZm9yIChjb25zdCBbeCwgeV0gb2YgdG9PdXRsaW5lKSB7XG4gICAgICB0aGlzLnB4KHgsIHksIG91dGxpbmVDb2xvcik7XG4gICAgfVxuICB9XG5cbiAgdG9DYW52YXMoc2NhbGUgPSBTQ0FMRSk6IEhUTUxDYW52YXNFbGVtZW50IHtcbiAgICBjb25zdCBjYW52YXMgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdjYW52YXMnKTtcbiAgICBjYW52YXMud2lkdGggPSB0aGlzLnNpemUgKiBzY2FsZTtcbiAgICBjYW52YXMuaGVpZ2h0ID0gdGhpcy5zaXplICogc2NhbGU7XG4gICAgY29uc3QgY3R4ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjdHgpIHJldHVybiBjYW52YXM7XG4gICAgY3R4LmltYWdlU21vb3RoaW5nRW5hYmxlZCA9IGZhbHNlO1xuICAgIGN0eC5jbGVhclJlY3QoMCwgMCwgY2FudmFzLndpZHRoLCBjYW52YXMuaGVpZ2h0KTtcbiAgICBmb3IgKGxldCB5ID0gMDsgeSA8IHRoaXMuc2l6ZTsgeSsrKSB7XG4gICAgICBmb3IgKGxldCB4ID0gMDsgeCA8IHRoaXMuc2l6ZTsgeCsrKSB7XG4gICAgICAgIGNvbnN0IGNvbCA9IHRoaXMuY2VsbHNbeSAqIHRoaXMuc2l6ZSArIHhdO1xuICAgICAgICBpZiAoIWNvbCkgY29udGludWU7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBjb2w7XG4gICAgICAgIGN0eC5maWxsUmVjdCh4ICogc2NhbGUsIHkgKiBzY2FsZSwgc2NhbGUsIHNjYWxlKTtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIGNhbnZhcztcbiAgfVxufVxuXG5mdW5jdGlvbiBkcmF3UG9rZXJDaGlwKGc6IEljb25HcmlkLCBtYWluOiBzdHJpbmcsIGRhcms6IHN0cmluZywgaGk6IHN0cmluZywgY2VudGVyOiBzdHJpbmcpOiB2b2lkIHtcbiAgZy5jaXJjbGUoOS41LCA5LjUsIDcuMiwgZGFyayk7XG4gIGcuY2lyY2xlKDkuNSwgOS4wLCA2LjgsIG1haW4pO1xuICAvLyBXaGl0ZS9icmlnaHQgcmltIG5vdGNoZXNcbiAgZy5yZWN0KDgsIDIsIDQsIDIsIFAuVyk7XG4gIGcucmVjdCg4LCAxNiwgNCwgMiwgUC5XKTtcbiAgZy5yZWN0KDIsIDgsIDIsIDQsIFAuVyk7XG4gIGcucmVjdCgxNiwgOCwgMiwgNCwgUC5XKTtcbiAgLy8gSW5uZXIgcmluZ1xuICBnLmNpcmNsZSg5LjUsIDkuNSwgNC40LCBQLkQpO1xuICBnLmNpcmNsZSg5LjUsIDkuNSwgMy4yLCBjZW50ZXIpO1xuICBnLnB4KDgsIDgsIGhpKTtcbiAgZy5weCg5LCA3LCBoaSk7XG59XG5cbmZ1bmN0aW9uIGJ1aWxkVWlJY29uKGlkOiBVaUljb25JZCk6IEljb25HcmlkIHtcbiAgY29uc3QgZyA9IG5ldyBJY29uR3JpZChHUklEKTtcblxuICBzd2l0Y2ggKGlkKSB7XG4gICAgY2FzZSAnYmxpbmRfc21hbGwnOiB7XG4gICAgICBkcmF3UG9rZXJDaGlwKGcsIFAuQywgUC5jLCBQLmksIFAuQyk7XG4gICAgICBnLnJlY3QoOSwgOCwgMiwgNCwgUC5XKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ2JsaW5kX2JpZyc6IHtcbiAgICAgIGRyYXdQb2tlckNoaXAoZywgUC5HLCBQLmcsIFAueSwgUC5HKTtcbiAgICAgIC8vIERpYW1vbmQgY2VudGVyXG4gICAgICBnLnB4KDksIDgsIFAuVyk7XG4gICAgICBnLnB4KDEwLCA4LCBQLlcpO1xuICAgICAgZy5yZWN0KDgsIDksIDQsIDIsIFAuVyk7XG4gICAgICBnLnB4KDksIDExLCBQLlcpO1xuICAgICAgZy5weCgxMCwgMTEsIFAuVyk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdibGluZF9ib3NzJzoge1xuICAgICAgLy8gUGluay9Hb2xkIEJvc3MgU2t1bGwtQ3Jvd24gU2hpZWxkXG4gICAgICBnLnN0YW1wKFxuICAgICAgICAyLFxuICAgICAgICAyLFxuICAgICAgICBbXG4gICAgICAgICAgJyAgIEcgICBHRyAgIEcgICAnLFxuICAgICAgICAgICcgIEd5RyBHeXlHIEd5RyAgJyxcbiAgICAgICAgICAnICBHR0dHR0dHR0dHR0cgICcsXG4gICAgICAgICAgJyAgZ1BQUFBQUFBQUFBnICAnLFxuICAgICAgICAgICcgIFBQUGhQUFBQUFBwUCAgJyxcbiAgICAgICAgICAnIFBQaFBQUFBQUFBQcHBQICcsXG4gICAgICAgICAgJyBQUFBERFBQUFBERHBwUCAnLFxuICAgICAgICAgICcgUFBQRERQUFBQRERwcFAgJyxcbiAgICAgICAgICAnIFBQUFBQUFBQUFBQUHBQICcsXG4gICAgICAgICAgJyAgUFBQUFBHUFBQUFBwICAnLFxuICAgICAgICAgICcgIFBQcFBQUFBQUHBwUCAgJyxcbiAgICAgICAgICAnICAgUFBwUHBwUHBQUCAgICcsXG4gICAgICAgICAgJyAgICBQUHBQUHBQUCAgICAnLFxuICAgICAgICAgICcgICAgIHBwcHBwcCAgICAgJyxcbiAgICAgICAgXSxcbiAgICAgICAgeyBHOiBQLkcsIGc6IFAuZywgeTogUC55LCBQOiBQLlAsIHA6IFAucCwgaDogUC5oLCBEOiBQLkQgfVxuICAgICAgKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ3Njb3JlJzoge1xuICAgICAgLy8gR2xvd2luZyBHb2xkZW4gU3RhciB3aXRoIGN5YW4gaGlnaGxpZ2h0XG4gICAgICBnLnN0YW1wKFxuICAgICAgICAyLFxuICAgICAgICAyLFxuICAgICAgICBbXG4gICAgICAgICAgJyAgICAgICBHRyAgICAgICAnLFxuICAgICAgICAgICcgICAgICBHeXlHICAgICAgJyxcbiAgICAgICAgICAnICAgICAgR3lHRyAgICAgICcsXG4gICAgICAgICAgJyAgICAgR0d5R0dHICAgICAnLFxuICAgICAgICAgICcgR0dHR0d5R0dHR0dHR0cgJyxcbiAgICAgICAgICAnIEd5eUdHR0dHR0dHR0dnICcsXG4gICAgICAgICAgJyAgR0dHR0dHR0dHR0dnICAnLFxuICAgICAgICAgICcgICBHR0dHR0dHR2dnICAgJyxcbiAgICAgICAgICAnICAgIEdHR0dHR2dnICAgICcsXG4gICAgICAgICAgJyAgIEdHR0dHR0dHZ2cgICAnLFxuICAgICAgICAgICcgICBHR0dnICBnR0dnICAgJyxcbiAgICAgICAgICAnICBHR2dnICAgIGdnR2cgICcsXG4gICAgICAgICAgJyAgR2dnICAgICAgZ2dHICAnLFxuICAgICAgICAgICcgIGcgICAgICAgICAgZyAgJyxcbiAgICAgICAgXSxcbiAgICAgICAgeyBHOiBQLkcsIGc6IFAuZywgeTogUC55IH1cbiAgICAgICk7XG4gICAgICBnLnB4KDksIDYsIFAuQyk7XG4gICAgICBnLnB4KDEwLCA2LCBQLlcpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAndGFyZ2V0Jzoge1xuICAgICAgLy8gTmVvbiBDeWFuICYgUGluayBDcm9zc2hhaXIgQnVsbHNleWVcbiAgICAgIGcuY2lyY2xlKDkuNSwgOS41LCA3LjIsIFAuQyk7XG4gICAgICBnLmNpcmNsZSg5LjUsIDkuNSwgNS4yLCBQLkQpO1xuICAgICAgZy5jaXJjbGUoOS41LCA5LjUsIDMuNiwgUC5QKTtcbiAgICAgIGcuY2lyY2xlKDkuNSwgOS41LCAxLjgsIFAuRyk7XG4gICAgICAvLyBDcm9zc2hhaXIgdGlja3NcbiAgICAgIGcucmVjdCg5LCAxLCAyLCA0LCBQLmkpO1xuICAgICAgZy5yZWN0KDksIDE1LCAyLCA0LCBQLmkpO1xuICAgICAgZy5yZWN0KDEsIDksIDQsIDIsIFAuaSk7XG4gICAgICBnLnJlY3QoMTUsIDksIDQsIDIsIFAuaSk7XG4gICAgICBnLnB4KDksIDksIFAuVyk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdjcm93bic6IHtcbiAgICAgIC8vIEdvbGRlbiBDcm93biB3aXRoIHBpbmsgJiBjeWFuIGpld2Vsc1xuICAgICAgZy5zdGFtcChcbiAgICAgICAgMixcbiAgICAgICAgNCxcbiAgICAgICAgW1xuICAgICAgICAgICcgICAgICAgR0cgICAgICAgJyxcbiAgICAgICAgICAnIEcgICAgR3l5RyAgICBHICcsXG4gICAgICAgICAgJ0d5RyAgR0d5eUdHICBHeUcnLFxuICAgICAgICAgICdHR0dHR0d5R0dHR0dHR0dHJyxcbiAgICAgICAgICAnR3l5R0dHR0dHR0dHR0dHZycsXG4gICAgICAgICAgJ0dHR0NHR0dQUEdHR0NHR2cnLFxuICAgICAgICAgICdHR2dHR0dHR0dHR0dHZ2dHJyxcbiAgICAgICAgICAnR2dnZ2dnZ2dnZ2dnZ2dnRycsXG4gICAgICAgICAgJyBnZ2dnZ2dnZ2dnZ2dnZyAnLFxuICAgICAgICBdLFxuICAgICAgICB7IEc6IFAuRywgZzogUC5nLCB5OiBQLnksIFA6IFAuUCwgQzogUC5DIH1cbiAgICAgICk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdjb2luJzoge1xuICAgICAgLy8gQ3Jpc3AgR29sZCBQaXhlbCBDb2luXG4gICAgICBnLmNpcmNsZSg5LjUsIDkuNSwgNy4wLCBQLmcpO1xuICAgICAgZy5jaXJjbGUoOS41LCA5LjAsIDYuNCwgUC5HKTtcbiAgICAgIGcuY2lyY2xlKDkuNSwgOS41LCA0LjgsIFAuZyk7XG4gICAgICBnLmNpcmNsZSg5LjUsIDkuMywgNC4zLCBQLkcpO1xuICAgICAgLy8gSGlnaGxpZ2h0ICsgdmVydGljYWwgZ2xlYW1cbiAgICAgIGcucmVjdCg5LCA2LCAyLCA4LCBQLnkpO1xuICAgICAgZy5yZWN0KDcsIDgsIDYsIDEsIFAueSk7XG4gICAgICBnLnJlY3QoNywgMTEsIDYsIDEsIFAuZyk7XG4gICAgICBnLnB4KDYsIDUsIFAuVyk7XG4gICAgICBnLnB4KDcsIDQsIFAueSk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdjaGlwJzoge1xuICAgICAgLy8gQ3lhbiBDYXNpbm8gQ2hpcCAoZm9yIENoaXBzIGNvdW50ZXIpXG4gICAgICBkcmF3UG9rZXJDaGlwKGcsIFAuQywgUC5jLCBQLmksIFAuaSk7XG4gICAgICBnLnJlY3QoOSwgOCwgMiwgNCwgUC5jKTtcbiAgICAgIGcucmVjdCg4LCA5LCA0LCAyLCBQLmMpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnbXVsdCc6IHtcbiAgICAgIC8vIEJvbGQgTmVvbiBQaW5rICdcdTAwRDcnIE11bHRpcGxpZXIgZW1ibGVtIHdpdGggZ29sZCBzcGFya3NcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTI7IGkrKykge1xuICAgICAgICBnLnJlY3QoMyArIGksIDMgKyBpLCAzLCAyLCBpIDwgNCA/IFAuaCA6IGkgPiA4ID8gUC5wIDogUC5QKTtcbiAgICAgICAgZy5yZWN0KDE0IC0gaSwgMyArIGksIDMsIDIsIGkgPCA0ID8gUC5oIDogaSA+IDggPyBQLnAgOiBQLlApO1xuICAgICAgfVxuICAgICAgZy5yZWN0KDksIDgsIDIsIDMsIFAuVyk7XG4gICAgICBnLnB4KDEwLCAyLCBQLkcpO1xuICAgICAgZy5weCgxMCwgMTcsIFAuRyk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdwbGF5X2hhbmQnOiB7XG4gICAgICAvLyBUd28gZmFubmVkIHBsYXlpbmcgY2FyZHMgKyBicmlnaHQgY3lhbiB1cHdhcmQgYXJyb3dcbiAgICAgIC8vIEJhY2sgY2FyZFxuICAgICAgZy5yZWN0KDMsIDYsIDgsIDExLCBQLlMpO1xuICAgICAgZy5yZWN0KDQsIDcsIDYsIDksIFAuVyk7XG4gICAgICBnLnJlY3QoNCwgNywgNiwgMiwgUC5QKTtcbiAgICAgIC8vIEZyb250IGNhcmRcbiAgICAgIGcucmVjdCg5LCA1LCA4LCAxMSwgUC5TKTtcbiAgICAgIGcucmVjdCgxMCwgNiwgNiwgOSwgUC5XKTtcbiAgICAgIGcucmVjdCgxMCwgNiwgNiwgMiwgUC5DKTtcbiAgICAgIC8vIFVwd2FyZCBsYXVuY2ggYXJyb3cgb3ZlcmxheVxuICAgICAgZy5zdGFtcChcbiAgICAgICAgNixcbiAgICAgICAgMSxcbiAgICAgICAgW1xuICAgICAgICAgICcgICBpaSAgICcsXG4gICAgICAgICAgJyAgaUNDaSAgJyxcbiAgICAgICAgICAnIGlDQ0NDaSAnLFxuICAgICAgICAgICdpQ0NDQ0NDaScsXG4gICAgICAgICAgJyAgQ0NDQyAgJyxcbiAgICAgICAgICAnICBDQ2NjICAnLFxuICAgICAgICBdLFxuICAgICAgICB7IEM6IFAuQywgYzogUC5jLCBpOiBQLmkgfVxuICAgICAgKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ2Rpc2NhcmQnOiB7XG4gICAgICAvLyBDYXJkICsgbmVvbiBwaW5rIGN1cnZlZCBkaXNjYXJkIC8gdHJhc2ggYXJyb3dcbiAgICAgIGcucmVjdCgzLCA0LCA5LCAxMiwgUC5TKTtcbiAgICAgIGcucmVjdCg0LCA1LCA3LCAxMCwgUC5XKTtcbiAgICAgIGcucmVjdCg0LCA1LCA3LCAyLCBQLlApO1xuICAgICAgLy8gUGluayBYIC8gc3dlZXAgYXJyb3cgb24gYm90dG9tLXJpZ2h0XG4gICAgICBnLnN0YW1wKFxuICAgICAgICA4LFxuICAgICAgICA3LFxuICAgICAgICBbXG4gICAgICAgICAgJyAgaFBQICAgUFAgJyxcbiAgICAgICAgICAnICBoUFBQIFBQUCAnLFxuICAgICAgICAgICcgICBQUFBQUFAgICcsXG4gICAgICAgICAgJyAgICBQUFBQICAgJyxcbiAgICAgICAgICAnICAgUFBQUHBwICAnLFxuICAgICAgICAgICcgIFBQUCAgcHBwICcsXG4gICAgICAgICAgJyAgUFAgICAgcHAgJyxcbiAgICAgICAgXSxcbiAgICAgICAgeyBQOiBQLlAsIHA6IFAucCwgaDogUC5oIH1cbiAgICAgICk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdkZWNrJzoge1xuICAgICAgLy8gU3RhY2tlZCBuZW9uLWdvbGQgY2FyZCBkZWNrXG4gICAgICBnLnJlY3QoNiwgMiwgMTAsIDEzLCBQLmcpO1xuICAgICAgZy5yZWN0KDcsIDMsIDgsIDExLCBQLkQpO1xuICAgICAgZy5yZWN0KDQsIDQsIDEwLCAxMywgUC5HKTtcbiAgICAgIGcucmVjdCg1LCA1LCA4LCAxMSwgUC5EKTtcbiAgICAgIGcucmVjdCg2LCA2LCA2LCA5LCBQLnApO1xuICAgICAgLy8gQ2VudGVyIGRpYW1vbmQgb24gY2FyZCBiYWNrXG4gICAgICBnLnB4KDksIDgsIFAuRyk7XG4gICAgICBnLnJlY3QoOCwgOSwgMywgMiwgUC5HKTtcbiAgICAgIGcucHgoOSwgMTEsIFAuRyk7XG4gICAgICBnLnB4KDgsIDksIFAueSk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdqb2tlcl9zbG90Jzoge1xuICAgICAgLy8gUGl4ZWwgSmVzdGVyIEhhdCAvIFN0YXIgZW1ibGVtIGluIG5lb24gcGluaywgY3lhbiwgZ29sZFxuICAgICAgZy5zdGFtcChcbiAgICAgICAgMixcbiAgICAgICAgMyxcbiAgICAgICAgW1xuICAgICAgICAgICcgRyAgICAgR0cgICAgIEcgJyxcbiAgICAgICAgICAnR3lHICAgR3l5RyAgIEd5RycsXG4gICAgICAgICAgJyBQUCAgIENDQ0MgICBQUCAnLFxuICAgICAgICAgICcgIFBQICBDQ0NDICBQUCAgJyxcbiAgICAgICAgICAnICBQUFBDQ0NDQ0NQUFAgICcsXG4gICAgICAgICAgJyAgIFBQQ0NDQ0NDUFAgICAnLFxuICAgICAgICAgICcgICBQUHBDQ0NDcFBQICAgJyxcbiAgICAgICAgICAnICAgIEdHR0dHR0dHICAgICcsXG4gICAgICAgICAgJyAgICBHeXl5eXl5RyAgICAnLFxuICAgICAgICAgICcgICAgZ2dnZ2dnZ2cgICAgJyxcbiAgICAgICAgXSxcbiAgICAgICAgeyBHOiBQLkcsIGc6IFAuZywgeTogUC55LCBQOiBQLlAsIHA6IFAucCwgQzogUC5DIH1cbiAgICAgICk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdzdGFydCc6IHtcbiAgICAgIC8vIEJvbGQgZ2xvd2luZyBQbGF5IFRyaWFuZ2xlIGluIGdvbGQgJiBjeWFuXG4gICAgICBmb3IgKGxldCByID0gMDsgciA8IDE0OyByKyspIHtcbiAgICAgICAgY29uc3QgdyA9IE1hdGgubWF4KDIsIE1hdGgucm91bmQoKDcgLSBNYXRoLmFicyhyIC0gNi41KSkgKiAxLjkpKTtcbiAgICAgICAgY29uc3QgY29sID0gciA8IDQgPyBQLnkgOiByID4gMTAgPyBQLmcgOiBQLkc7XG4gICAgICAgIGcucmVjdCg0LCAzICsgciwgdywgMSwgY29sKTtcbiAgICAgIH1cbiAgICAgIGcucmVjdCg1LCA2LCAyLCA3LCBQLlcpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnc29ydF9yYW5rJzoge1xuICAgICAgLy8gQXNjZW5kaW5nIGJhciBjaGFydCArIGdvbGQgZG93bi1hcnJvdyAoSyAtPiAyKVxuICAgICAgZy5yZWN0KDMsIDEyLCAzLCA1LCBQLkMpO1xuICAgICAgZy5yZWN0KDcsIDksIDMsIDgsIFAuRyk7XG4gICAgICBnLnJlY3QoMTEsIDUsIDMsIDEyLCBQLlApO1xuICAgICAgZy5yZWN0KDMsIDEyLCAzLCAxLCBQLmkpO1xuICAgICAgZy5yZWN0KDcsIDksIDMsIDEsIFAueSk7XG4gICAgICBnLnJlY3QoMTEsIDUsIDMsIDEsIFAuaCk7XG4gICAgICAvLyBBcnJvdyBvbiByaWdodFxuICAgICAgZy5yZWN0KDE2LCA0LCAyLCAxMCwgUC5HKTtcbiAgICAgIGcucmVjdCgxNSwgMTIsIDQsIDIsIFAuRyk7XG4gICAgICBnLnJlY3QoMTYsIDE0LCAyLCAyLCBQLnkpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnc29ydF9zdWl0Jzoge1xuICAgICAgLy8gNCBtaW5pIHN1aXQgZ2VtcyBpbiBhIDJ4MiBncmlkIChTcGFkZSBjeWFuLCBIZWFydCBwaW5rLCBEaWFtb25kIGdvbGQsIENsdWIgY3lhbilcbiAgICAgIC8vIFRvcC1sZWZ0OiBjeWFuIHNwYWRlXG4gICAgICBnLnB4KDUsIDMsIFAuQyk7XG4gICAgICBnLnJlY3QoNCwgNCwgMywgMiwgUC5DKTtcbiAgICAgIGcucmVjdCgzLCA1LCA1LCAyLCBQLkMpO1xuICAgICAgZy5weCg1LCA3LCBQLmMpO1xuICAgICAgLy8gVG9wLXJpZ2h0OiBwaW5rIGhlYXJ0XG4gICAgICBnLnB4KDEzLCA0LCBQLlApO1xuICAgICAgZy5weCgxNSwgNCwgUC5QKTtcbiAgICAgIGcucmVjdCgxMiwgNSwgNSwgMiwgUC5QKTtcbiAgICAgIGcucmVjdCgxMywgNywgMywgMSwgUC5wKTtcbiAgICAgIGcucHgoMTQsIDgsIFAucCk7XG4gICAgICAvLyBCb3R0b20tbGVmdDogZ29sZCBkaWFtb25kXG4gICAgICBnLnB4KDUsIDExLCBQLnkpO1xuICAgICAgZy5yZWN0KDQsIDEyLCAzLCAxLCBQLkcpO1xuICAgICAgZy5yZWN0KDMsIDEzLCA1LCAxLCBQLkcpO1xuICAgICAgZy5yZWN0KDQsIDE0LCAzLCAxLCBQLmcpO1xuICAgICAgZy5weCg1LCAxNSwgUC5nKTtcbiAgICAgIC8vIEJvdHRvbS1yaWdodDogY3lhbiBjbHViXG4gICAgICBnLnJlY3QoMTMsIDExLCAzLCAyLCBQLmkpO1xuICAgICAgZy5yZWN0KDEyLCAxMywgNSwgMiwgUC5DKTtcbiAgICAgIGcucHgoMTQsIDE1LCBQLmMpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAncGF5dGFibGUnOiB7XG4gICAgICAvLyBOZW9uIHRhYmxlIC8gbGlzdCBjYXJkIHdpdGggZ29sZCBoZWFkZXIgYW5kIGN5YW4vcGluayByb3dzXG4gICAgICBnLnJlY3QoMywgMiwgMTQsIDE2LCBQLkQpO1xuICAgICAgZy5yZWN0KDMsIDIsIDE0LCAzLCBQLkcpO1xuICAgICAgZy5yZWN0KDQsIDMsIDEyLCAxLCBQLnkpO1xuICAgICAgLy8gMyByb3dzXG4gICAgICBnLnJlY3QoNSwgNywgMywgMiwgUC5QKTtcbiAgICAgIGcucmVjdCgxMCwgNywgNSwgMiwgUC5DKTtcbiAgICAgIGcucmVjdCg1LCAxMCwgMywgMiwgUC5HKTtcbiAgICAgIGcucmVjdCgxMCwgMTAsIDUsIDIsIFAuQyk7XG4gICAgICBnLnJlY3QoNSwgMTMsIDMsIDIsIFAuQyk7XG4gICAgICBnLnJlY3QoMTAsIDEzLCA1LCAyLCBQLlApO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnYXVkaW9fb24nOiB7XG4gICAgICAvLyBTcGVha2VyICsgY3lhbiBzb3VuZCB3YXZlc1xuICAgICAgZy5yZWN0KDMsIDcsIDMsIDYsIFAuRyk7XG4gICAgICBnLnJlY3QoNiwgNSwgMiwgMTAsIFAuRyk7XG4gICAgICBnLnJlY3QoOCwgMywgMiwgMTQsIFAueSk7XG4gICAgICAvLyBTb3VuZCB3YXZlc1xuICAgICAgZy5yZWN0KDEyLCA3LCAyLCA2LCBQLkMpO1xuICAgICAgZy5yZWN0KDE1LCA1LCAyLCAxMCwgUC5pKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ2F1ZGlvX29mZic6IHtcbiAgICAgIC8vIE11dGVkIHNwZWFrZXIgKyBuZW9uIHBpbmsgWFxuICAgICAgZy5yZWN0KDMsIDcsIDMsIDYsIFAuUyk7XG4gICAgICBnLnJlY3QoNiwgNSwgMiwgMTAsIFAuUyk7XG4gICAgICBnLnJlY3QoOCwgNCwgMiwgMTIsIFAuVyk7XG4gICAgICAvLyBQaW5rIFhcbiAgICAgIGcubGluZSgxMiwgNiwgMTcsIDEzLCBQLlApO1xuICAgICAgZy5saW5lKDEzLCA2LCAxNywgMTIsIFAuUCk7XG4gICAgICBnLmxpbmUoMTcsIDYsIDEyLCAxMywgUC5QKTtcbiAgICAgIGcubGluZSgxNiwgNiwgMTIsIDEyLCBQLlApO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAncmVyb2xsJzoge1xuICAgICAgLy8gQ2lyY3VsYXIgY3lhbi9nb2xkIHJlZnJlc2ggYXJyb3dzXG4gICAgICBnLnJlY3QoNiwgMywgOCwgMiwgUC5DKTtcbiAgICAgIGcucmVjdCg0LCA1LCAyLCA0LCBQLkMpO1xuICAgICAgZy5yZWN0KDE0LCA1LCAyLCAzLCBQLmkpO1xuICAgICAgLy8gVG9wLXJpZ2h0IGFycm93aGVhZFxuICAgICAgZy5yZWN0KDEzLCAzLCA0LCAzLCBQLkcpO1xuICAgICAgZy5weCgxNiwgNiwgUC5HKTtcbiAgICAgIC8vIEJvdHRvbSBhcmNcbiAgICAgIGcucmVjdCg2LCAxNSwgOCwgMiwgUC5DKTtcbiAgICAgIGcucmVjdCgxNCwgMTEsIDIsIDQsIFAuQyk7XG4gICAgICBnLnJlY3QoNCwgMTIsIDIsIDMsIFAuaSk7XG4gICAgICAvLyBCb3R0b20tbGVmdCBhcnJvd2hlYWRcbiAgICAgIGcucmVjdCgzLCAxNCwgNCwgMywgUC5HKTtcbiAgICAgIGcucHgoMywgMTMsIFAuRyk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICduZXh0Jzoge1xuICAgICAgLy8gRG91YmxlIG5lb24tZ29sZC9jeWFuIGZvcndhcmQgY2hldnJvbnNcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNjsgaSsrKSB7XG4gICAgICAgIGcucmVjdCg0ICsgaSwgNCArIGksIDMsIDIsIFAuQyk7XG4gICAgICAgIGcucmVjdCg0ICsgaSwgMTQgLSBpLCAzLCAyLCBQLkMpO1xuICAgICAgICBnLnJlY3QoMTAgKyBpLCA0ICsgaSwgMywgMiwgUC5HKTtcbiAgICAgICAgZy5yZWN0KDEwICsgaSwgMTQgLSBpLCAzLCAyLCBQLkcpO1xuICAgICAgfVxuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAncmVzdGFydCc6IHtcbiAgICAgIC8vIENvdW50ZXItY2xvY2t3aXNlIHJlcGxheSBhcnJvdyBpbiBnb2xkICYgY3lhblxuICAgICAgZy5yZWN0KDYsIDMsIDgsIDIsIFAuRyk7XG4gICAgICBnLnJlY3QoMTQsIDUsIDIsIDEwLCBQLkcpO1xuICAgICAgZy5yZWN0KDYsIDE1LCA4LCAyLCBQLkcpO1xuICAgICAgZy5yZWN0KDQsIDExLCAyLCA0LCBQLmcpO1xuICAgICAgLy8gVG9wLWxlZnQgYXJyb3doZWFkXG4gICAgICBnLnJlY3QoMywgMywgNCwgNCwgUC5DKTtcbiAgICAgIGcucmVjdCgyLCA1LCAyLCAyLCBQLmkpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnY2xvc2UnOiB7XG4gICAgICAvLyBDcmlzcCBuZW9uLXBpbmsgWFxuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxMDsgaSsrKSB7XG4gICAgICAgIGcucmVjdCg0ICsgaSwgNCArIGksIDMsIDIsIGkgPCAzID8gUC5oIDogUC5QKTtcbiAgICAgICAgZy5yZWN0KDEzIC0gaSwgNCArIGksIDMsIDIsIGkgPCAzID8gUC5oIDogUC5QKTtcbiAgICAgIH1cbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ3Nob3AnOiB7XG4gICAgICAvLyBOZW9uIGNhc2lubyBzaG9wIGF3bmluZyArIHN0b3JlZnJvbnRcbiAgICAgIGcucmVjdCgyLCAzLCAxNiwgNCwgUC5QKTtcbiAgICAgIGcucmVjdCg1LCAzLCAzLCA0LCBQLlcpO1xuICAgICAgZy5yZWN0KDExLCAzLCAzLCA0LCBQLlcpO1xuICAgICAgZy5yZWN0KDMsIDcsIDE0LCAxMCwgUC5EKTtcbiAgICAgIGcucmVjdCgzLCA3LCAxNCwgMiwgUC5HKTtcbiAgICAgIGcucmVjdCg1LCAxMCwgNCwgNSwgUC5DKTtcbiAgICAgIGcucmVjdCgxMSwgMTAsIDQsIDUsIFAuRyk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdzZWxsJzoge1xuICAgICAgLy8gR29sZCBjb2luICsgcGluay9jeWFuIHVwd2FyZCBjYXNoLW91dCBhcnJvd1xuICAgICAgZy5jaXJjbGUoOCwgMTIsIDQuNSwgUC5HKTtcbiAgICAgIGcuY2lyY2xlKDgsIDEyLCAyLjUsIFAueSk7XG4gICAgICBnLnJlY3QoMTMsIDQsIDIsIDksIFAuQyk7XG4gICAgICBnLnJlY3QoMTEsIDYsIDYsIDIsIFAuaSk7XG4gICAgICBnLnJlY3QoMTIsIDQsIDQsIDIsIFAuaSk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdlbmRsZXNzJzoge1xuICAgICAgLy8gTmVvbiBjeWFuICYgZ29sZCBpbmZpbml0eSBzeW1ib2wgXHUyMjFFXG4gICAgICBnLnN0YW1wKFxuICAgICAgICAxLFxuICAgICAgICA1LFxuICAgICAgICBbXG4gICAgICAgICAgJyAgQ0NDQyAgICAgIEdHR0cgICcsXG4gICAgICAgICAgJyBDaUNDaUMgICAgR3lHR3lHICcsXG4gICAgICAgICAgJyBDQyAgQ0NDICBHR0cgIEdHICcsXG4gICAgICAgICAgJyBDQyAgIENDR0dHQyAgIEdHICcsXG4gICAgICAgICAgJyBDQyAgIEdHR0dDQyAgIEdHICcsXG4gICAgICAgICAgJyBDQyAgR0dHICBDQ0MgIEdHICcsXG4gICAgICAgICAgJyBDQ0NDQyAgICAgR0dHR0dHICcsXG4gICAgICAgICAgJyAgY2NjICAgICAgIGdnZ2cgICcsXG4gICAgICAgIF0sXG4gICAgICAgIHsgQzogUC5DLCBjOiBQLmMsIGk6IFAuaSwgRzogUC5HLCBnOiBQLmcsIHk6IFAueSB9XG4gICAgICApO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAndHJvcGh5Jzoge1xuICAgICAgLy8gR29sZGVuIENhc2lubyBUcm9waHlcbiAgICAgIGcuc3RhbXAoXG4gICAgICAgIDIsXG4gICAgICAgIDIsXG4gICAgICAgIFtcbiAgICAgICAgICAnICBHR0dHR0dHR0dHR0cgICcsXG4gICAgICAgICAgJ0cgR3l5R0dHR0dHR0dnIEcnLFxuICAgICAgICAgICdHIEdHR0dHR0dHR0dHZyBHJyxcbiAgICAgICAgICAnRyAgR0dHR0dHR0dHZyAgRycsXG4gICAgICAgICAgJyBHRyBHR0dHR0dHZyBHRyAnLFxuICAgICAgICAgICcgICBHR0dHR0dHR2cgICAgJyxcbiAgICAgICAgICAnICAgIEdHR0dHR2cgICAgICcsXG4gICAgICAgICAgJyAgICAgIEdHR2cgICAgICAnLFxuICAgICAgICAgICcgICAgICBHR0dnICAgICAgJyxcbiAgICAgICAgICAnICAgICBHR0dHR2cgICAgICcsXG4gICAgICAgICAgJyAgICBHeXl5eXlHZyAgICAnLFxuICAgICAgICAgICcgICBHR0dHR0dHR0dHICAgJyxcbiAgICAgICAgICAnICAgZ2dnZ2dnZ2dnZyAgICcsXG4gICAgICAgIF0sXG4gICAgICAgIHsgRzogUC5HLCBnOiBQLmcsIHk6IFAueSB9XG4gICAgICApO1xuICAgICAgZy5weCg5LCA1LCBQLlApO1xuICAgICAgZy5weCgxMCwgNSwgUC5QKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ3NrdWxsJzoge1xuICAgICAgLy8gTmVvbiBQaW5rIFNrdWxsIChHYW1lIE92ZXIpXG4gICAgICBnLnN0YW1wKFxuICAgICAgICAzLFxuICAgICAgICAyLFxuICAgICAgICBbXG4gICAgICAgICAgJyAgIFBQUFBQUFBQICAgJyxcbiAgICAgICAgICAnICBQUGhQUFBQUFBwICAnLFxuICAgICAgICAgICcgUFBoUFBQUFBQUHBQICcsXG4gICAgICAgICAgJyBQUFBQUFBQUFBQcFAgJyxcbiAgICAgICAgICAnIFBQRERQUFBQRERwUCAnLFxuICAgICAgICAgICcgUFBERFBQUFBERHBQICcsXG4gICAgICAgICAgJyBQUFBQUEREUFBQcFAgJyxcbiAgICAgICAgICAnICBQUFBQUFBQUHBwICAnLFxuICAgICAgICAgICcgICBQUHBQUHBQUCAgICcsXG4gICAgICAgICAgJyAgIFBQcFBQcFBQICAgJyxcbiAgICAgICAgICAnICAgIHBwcHBwcCAgICAnLFxuICAgICAgICBdLFxuICAgICAgICB7IFA6IFAuUCwgcDogUC5wLCBoOiBQLmgsIEQ6IFAuRCB9XG4gICAgICApO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnc2VsZWN0X2NhcmRzJzoge1xuICAgICAgLy8gVGhyZWUgbWluaSBmYW5uZWQgY2FyZHMgd2l0aCBnb2xkIGdsaW50XG4gICAgICBnLnJlY3QoMiwgNiwgNiwgMTAsIFAuUyk7XG4gICAgICBnLnJlY3QoMywgNywgNCwgOCwgUC5XKTtcbiAgICAgIGcucmVjdCgzLCA3LCA0LCAyLCBQLkMpO1xuICAgICAgZy5yZWN0KDcsIDQsIDYsIDEwLCBQLlMpO1xuICAgICAgZy5yZWN0KDgsIDUsIDQsIDgsIFAuVyk7XG4gICAgICBnLnJlY3QoOCwgNSwgNCwgMiwgUC5HKTtcbiAgICAgIGcucmVjdCgxMiwgNiwgNiwgMTAsIFAuUyk7XG4gICAgICBnLnJlY3QoMTMsIDcsIDQsIDgsIFAuVyk7XG4gICAgICBnLnJlY3QoMTMsIDcsIDQsIDIsIFAuUCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdzdWl0X2hlYXJ0cyc6IHtcbiAgICAgIGcuc3RhbXAoXG4gICAgICAgIDMsXG4gICAgICAgIDMsXG4gICAgICAgIFtcbiAgICAgICAgICAnICBQUFAgICBQUFAgICcsXG4gICAgICAgICAgJyBQaFBQUCBQcHBQUCAnLFxuICAgICAgICAgICdQaFBQUFBQUFBQUHBQJyxcbiAgICAgICAgICAnUFBQUFBQUFBQUFBwUCcsXG4gICAgICAgICAgJ1BQUFBQUFBQUFBwcFAnLFxuICAgICAgICAgICcgUFBQUFBQUFBQcFAgJyxcbiAgICAgICAgICAnICBQUFBQUFBQcHAgICcsXG4gICAgICAgICAgJyAgIFBQUFBQcHAgICAnLFxuICAgICAgICAgICcgICAgUFBQcHAgICAgJyxcbiAgICAgICAgICAnICAgICBQcHAgICAgICcsXG4gICAgICAgICAgJyAgICAgIHAgICAgICAnLFxuICAgICAgICBdLFxuICAgICAgICB7IFA6IFAuUCwgcDogUC5wLCBoOiBQLmggfVxuICAgICAgKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ3N1aXRfc3BhZGVzJzoge1xuICAgICAgZy5zdGFtcChcbiAgICAgICAgMyxcbiAgICAgICAgMixcbiAgICAgICAgW1xuICAgICAgICAgICcgICAgICBDICAgICAgJyxcbiAgICAgICAgICAnICAgICBDaUMgICAgICcsXG4gICAgICAgICAgJyAgICBDaUNDQyAgICAnLFxuICAgICAgICAgICcgICBDaUNDQ0NjICAgJyxcbiAgICAgICAgICAnICBDaUNDQ0NDQ2MgICcsXG4gICAgICAgICAgJyBDQ0NDQ0NDQ0NDYyAnLFxuICAgICAgICAgICdDQ0NDQ0NDQ0NDQ2NDJyxcbiAgICAgICAgICAnQ0NDQ0NDQ0NDQ0NjQycsXG4gICAgICAgICAgJyBDQ0NDQ2NDQ0NDYyAnLFxuICAgICAgICAgICcgIENDQyBjIENDQyAgJyxcbiAgICAgICAgICAnICAgICBDY2MgICAgICcsXG4gICAgICAgICAgJyAgICBDQ2NjYyAgICAnLFxuICAgICAgICBdLFxuICAgICAgICB7IEM6IFAuQywgYzogUC5jLCBpOiBQLmkgfVxuICAgICAgKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ3N1aXRfZGlhbW9uZHMnOiB7XG4gICAgICBnLnN0YW1wKFxuICAgICAgICAzLFxuICAgICAgICAyLFxuICAgICAgICBbXG4gICAgICAgICAgJyAgICAgIEcgICAgICAnLFxuICAgICAgICAgICcgICAgIEd5RyAgICAgJyxcbiAgICAgICAgICAnICAgIEd5R0dHICAgICcsXG4gICAgICAgICAgJyAgIEd5R0dHR2cgICAnLFxuICAgICAgICAgICcgIEd5R0dHR0dHZyAgJyxcbiAgICAgICAgICAnIEd5R0dHR0dHR0dnICcsXG4gICAgICAgICAgJyAgR0dHR0dHR0dnICAnLFxuICAgICAgICAgICcgICBHR0dHR0dnICAgJyxcbiAgICAgICAgICAnICAgIEdHR0dnICAgICcsXG4gICAgICAgICAgJyAgICAgR0dnICAgICAnLFxuICAgICAgICAgICcgICAgICBnICAgICAgJyxcbiAgICAgICAgXSxcbiAgICAgICAgeyBHOiBQLkcsIGc6IFAuZywgeTogUC55IH1cbiAgICAgICk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdzdWl0X2NsdWJzJzoge1xuICAgICAgZy5zdGFtcChcbiAgICAgICAgMyxcbiAgICAgICAgMixcbiAgICAgICAgW1xuICAgICAgICAgICcgICAgaUNDQyAgICAgJyxcbiAgICAgICAgICAnICAgaUNDQ0NDICAgICcsXG4gICAgICAgICAgJyAgIENDQ0NDQ2MgICAnLFxuICAgICAgICAgICcgICAgQ0NDQ2MgICAgJyxcbiAgICAgICAgICAnIGlDQ0MgIENDQ0MgICcsXG4gICAgICAgICAgJ2lDQ0NDQ0NDQ0NDYyAnLFxuICAgICAgICAgICdDQ0NDQ0NDQ0NDQ2MgJyxcbiAgICAgICAgICAnIENDQ2NDQ2NDQ0MgICcsXG4gICAgICAgICAgJyAgICAgQ0NjICAgICAnLFxuICAgICAgICAgICcgICAgQ0NjY2MgICAgJyxcbiAgICAgICAgICAnICAgQ0NDY2NjYyAgICcsXG4gICAgICAgIF0sXG4gICAgICAgIHsgQzogUC5DLCBjOiBQLmMsIGk6IFAuaSB9XG4gICAgICApO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAncmV0cmlnZ2VyJzoge1xuICAgICAgLy8gTWlycm9yIC8gRWNobyBkb3VibGUtY2FyZCBsb29wIGluIG5lb24gcGluayAmIGdvbGRcbiAgICAgIGcucmVjdCgzLCA1LCA3LCAxMCwgUC5QKTtcbiAgICAgIGcucmVjdCg0LCA2LCA1LCA4LCBQLlcpO1xuICAgICAgZy5yZWN0KDEwLCA0LCA3LCAxMCwgUC5HKTtcbiAgICAgIGcucmVjdCgxMSwgNSwgNSwgOCwgUC55KTtcbiAgICAgIGcucmVjdCg3LCAxMywgNiwgMiwgUC5DKTtcbiAgICAgIGcucmVjdCgxMiwgMTIsIDMsIDQsIFAuaSk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdiYW4nOiB7XG4gICAgICAvLyBQcm9oaWJpdGlvbiBjaXJjbGUgd2l0aCBkaWFnb25hbCBzbGFzaCBpbiBuZW9uIHBpbmstcmVkXG4gICAgICBnLmNpcmNsZSg5LjUsIDkuNSwgNy4yLCBQLlIpO1xuICAgICAgZy5jaXJjbGUoOS41LCA5LjUsIDQuOCwgUC5EKTtcbiAgICAgIGZvciAobGV0IGkgPSAtNTsgaSA8PSA1OyBpKyspIHtcbiAgICAgICAgZy5yZWN0KDkgKyBpLCA5ICsgaSwgMiwgMiwgUC5SKTtcbiAgICAgIH1cbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ2NhcmRzXzUnOiB7XG4gICAgICAvLyA1IHRpZ2h0bHkgZmFubmVkIG1pbmkgY2FyZHNcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNTsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGN4ID0gMiArIGkgKiAzO1xuICAgICAgICBjb25zdCBjeSA9IDYgLSBNYXRoLmFicyhpIC0gMik7XG4gICAgICAgIGcucmVjdChjeCwgY3ksIDQsIDEwLCBQLlcpO1xuICAgICAgICBnLnJlY3QoY3gsIGN5LCA0LCAyLCBpICUgMiA9PT0gMCA/IFAuQyA6IFAuUCk7XG4gICAgICB9XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdjYXJkc18zcGx1cyc6IHtcbiAgICAgIC8vIDMgZ2xvd2luZyBjYXJkcyArIGdvbGQgJysnIGJhZGdlXG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM7IGkrKykge1xuICAgICAgICBnLnJlY3QoMiArIGkgKiA0LCA2IC0gKGkgPT09IDEgPyAyIDogMCksIDUsIDEwLCBQLlcpO1xuICAgICAgICBnLnJlY3QoMiArIGkgKiA0LCA2IC0gKGkgPT09IDEgPyAyIDogMCksIDUsIDIsIFAuRyk7XG4gICAgICB9XG4gICAgICBnLnJlY3QoMTQsIDExLCA1LCAyLCBQLkMpO1xuICAgICAgZy5yZWN0KDE2LCA5LCAyLCA2LCBQLkMpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuICB9XG5cbiAgZy5hZGRPdXRsaW5lKFAuTyk7XG4gIHJldHVybiBnO1xufVxuXG5jb25zdCBBTExfVUlfSUNPTl9JRFM6IFVpSWNvbklkW10gPSBbXG4gICdibGluZF9zbWFsbCcsXG4gICdibGluZF9iaWcnLFxuICAnYmxpbmRfYm9zcycsXG4gICdzY29yZScsXG4gICd0YXJnZXQnLFxuICAnY3Jvd24nLFxuICAnY29pbicsXG4gICdjaGlwJyxcbiAgJ211bHQnLFxuICAncGxheV9oYW5kJyxcbiAgJ2Rpc2NhcmQnLFxuICAnZGVjaycsXG4gICdqb2tlcl9zbG90JyxcbiAgJ3N0YXJ0JyxcbiAgJ3NvcnRfcmFuaycsXG4gICdzb3J0X3N1aXQnLFxuICAncGF5dGFibGUnLFxuICAnYXVkaW9fb24nLFxuICAnYXVkaW9fb2ZmJyxcbiAgJ3Jlcm9sbCcsXG4gICduZXh0JyxcbiAgJ3Jlc3RhcnQnLFxuICAnY2xvc2UnLFxuICAnc2hvcCcsXG4gICdzZWxsJyxcbiAgJ2VuZGxlc3MnLFxuICAndHJvcGh5JyxcbiAgJ3NrdWxsJyxcbiAgJ3NlbGVjdF9jYXJkcycsXG4gICdzdWl0X2hlYXJ0cycsXG4gICdzdWl0X3NwYWRlcycsXG4gICdzdWl0X2RpYW1vbmRzJyxcbiAgJ3N1aXRfY2x1YnMnLFxuICAncmV0cmlnZ2VyJyxcbiAgJ2JhbicsXG4gICdjYXJkc181JyxcbiAgJ2NhcmRzXzNwbHVzJyxcbl07XG5cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlclVpSWNvblRleHR1cmVzKHNjZW5lOiBQaGFzZXIuU2NlbmUpOiB2b2lkIHtcbiAgZm9yIChjb25zdCBpZCBvZiBBTExfVUlfSUNPTl9JRFMpIHtcbiAgICBjb25zdCBrZXkgPSB1aUljb25UZXh0dXJlS2V5KGlkKTtcbiAgICBpZiAoc2NlbmUudGV4dHVyZXMuZXhpc3RzKGtleSkpIGNvbnRpbnVlO1xuICAgIGNvbnN0IGdyaWQgPSBidWlsZFVpSWNvbihpZCk7XG4gICAgY29uc3QgY2FudmFzID0gZ3JpZC50b0NhbnZhcyhTQ0FMRSk7XG4gICAgY29uc3QgdGV4ID0gc2NlbmUudGV4dHVyZXMuYWRkQ2FudmFzKGtleSwgY2FudmFzKTtcbiAgICBpZiAodGV4KSB7XG4gICAgICB0ZXguc2V0RmlsdGVyKFBoYXNlci5UZXh0dXJlcy5GaWx0ZXJNb2RlLk5FQVJFU1QpO1xuICAgIH1cbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlVWlJY29uSW1hZ2UoXG4gIHNjZW5lOiBQaGFzZXIuU2NlbmUsXG4gIGlkOiBVaUljb25JZCxcbiAgeDogbnVtYmVyLFxuICB5OiBudW1iZXIsXG4gIGRpc3BsYXlTaXplOiBudW1iZXJcbik6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZSB7XG4gIGNvbnN0IGtleSA9IHVpSWNvblRleHR1cmVLZXkoaWQpO1xuICBpZiAoIXNjZW5lLnRleHR1cmVzLmV4aXN0cyhrZXkpKSB7XG4gICAgcmVnaXN0ZXJVaUljb25UZXh0dXJlcyhzY2VuZSk7XG4gIH1cbiAgY29uc3QgaW1nID0gc2NlbmUuYWRkLmltYWdlKHgsIHksIGtleSk7XG4gIGltZy5zZXREaXNwbGF5U2l6ZShkaXNwbGF5U2l6ZSwgZGlzcGxheVNpemUpO1xuICBpbWcuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgcmV0dXJuIGltZztcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyByYW5rTGFiZWwsIFNVSVRfU1lNQk9MIH0gZnJvbSAnLi9wb2tlcic7XG5pbXBvcnQgeyBDYXJkRGF0YSwgSm9rZXJEZWYsIEpva2VyUmFyaXR5IH0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQgeyBjcmVhdGVVaUljb25JbWFnZSB9IGZyb20gJy4vdWlJY29ucyc7XG5cbmV4cG9ydCBjb25zdCBGT05UX0ZBTUlMWSA9XG4gIFwiJ1NwYWNlTW9ubycsICdQaW5nRmFuZyBTQycsICdOb3RvIFNhbnMgU0MnLCAnTWljcm9zb2Z0IFlhSGVpJywgJ1dlblF1YW5ZaSBaZW4gSGVpJywgc2Fucy1zZXJpZlwiO1xuXG5leHBvcnQgY29uc3QgVEVYVF9SRVMgPSAzO1xuXG5leHBvcnQgY29uc3QgTkVPTl9QSU5LID0gMHhmZjJhODU7XG5leHBvcnQgY29uc3QgTkVPTl9DWUFOID0gMHgwMGYwZmY7XG5leHBvcnQgY29uc3QgTkVPTl9HT0xEID0gMHhmZmQxNjY7XG5leHBvcnQgY29uc3QgTkVPTl9HT0xEX0JSSUdIVCA9IDB4ZmZlOTk5O1xuXG5leHBvcnQgaW50ZXJmYWNlIENhcmRWaWV3IHtcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBjYXJkOiBDYXJkRGF0YTtcbiAgYmdHbG93OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIGJhc2VYOiBudW1iZXI7XG4gIGJhc2VZOiBudW1iZXI7XG4gIGJhc2VBbmdsZTogbnVtYmVyO1xuICBzZWxlY3RlZDogYm9vbGVhbjtcbiAgZGVidWZmZWQ6IGJvb2xlYW47XG4gIHdpZHRoOiBudW1iZXI7XG4gIGhlaWdodDogbnVtYmVyO1xuICBzZXRTZWxlY3RlZDogKHNlbDogYm9vbGVhbiwgaW5zdGFudD86IGJvb2xlYW4pID0+IHZvaWQ7XG4gIHNldEhvdmVyZWQ6IChob3Y6IGJvb2xlYW4pID0+IHZvaWQ7XG4gIGZsYXNoR2xvdzogKGNvbG9yPzogbnVtYmVyKSA9PiB2b2lkO1xuICBkZXN0cm95OiAoKSA9PiB2b2lkO1xufVxuXG5mdW5jdGlvbiBkcmF3U29mdEdsb3dSZWN0KFxuICBnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gIHg6IG51bWJlcixcbiAgeTogbnVtYmVyLFxuICB3OiBudW1iZXIsXG4gIGg6IG51bWJlcixcbiAgcmFkaXVzOiBudW1iZXIsXG4gIGNvbG9yOiBudW1iZXIsXG4gIGludGVuc2l0eTogbnVtYmVyXG4pOiB2b2lkIHtcbiAgLy8gTXVsdGktbGF5ZXJlZCBzb2Z0IG91dGVyIGJsb29tIGZvciByZWZpbmVkIG5lb24vZ29sZCBlZGdlIGdsb3dcbiAgZy5saW5lU3R5bGUoMTAsIGNvbG9yLCAwLjEyICogaW50ZW5zaXR5KTtcbiAgZy5zdHJva2VSb3VuZGVkUmVjdCh4IC0gNSwgeSAtIDUsIHcgKyAxMCwgaCArIDEwLCByYWRpdXMgKyA1KTtcbiAgZy5saW5lU3R5bGUoNS41LCBjb2xvciwgMC4yOCAqIGludGVuc2l0eSk7XG4gIGcuc3Ryb2tlUm91bmRlZFJlY3QoeCAtIDIuNSwgeSAtIDIuNSwgdyArIDUsIGggKyA1LCByYWRpdXMgKyAyLjUpO1xuICBnLmxpbmVTdHlsZSgyLjUsIGNvbG9yLCAwLjkyICogaW50ZW5zaXR5KTtcbiAgZy5zdHJva2VSb3VuZGVkUmVjdCh4IC0gMC41LCB5IC0gMC41LCB3ICsgMSwgaCArIDEsIHJhZGl1cyArIDAuNSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVQbGF5aW5nQ2FyZFZpZXcoXG4gIHNjZW5lOiBQaGFzZXIuU2NlbmUsXG4gIGNhcmQ6IENhcmREYXRhLFxuICBjYXJkVzogbnVtYmVyLFxuICBjYXJkSDogbnVtYmVyLFxuICBvcHRpb25zOiB7IGRlYnVmZmVkPzogYm9vbGVhbiB9ID0ge31cbik6IENhcmRWaWV3IHtcbiAgY29uc3QgZGVidWZmZWQgPSBCb29sZWFuKG9wdGlvbnMuZGVidWZmZWQpO1xuICBjb25zdCBjb250YWluZXIgPSBzY2VuZS5hZGQuY29udGFpbmVyKDAsIDApO1xuICBjb25zdCBoYWxmVyA9IGNhcmRXIC8gMjtcbiAgY29uc3QgaGFsZkggPSBjYXJkSCAvIDI7XG4gIGNvbnN0IHJhZGl1cyA9IE1hdGgubWF4KDgsIE1hdGgucm91bmQoY2FyZFcgKiAwLjExKSk7XG5cbiAgLy8gU29mdCBhbWJpZW50IGVkZ2UgZ2xvdyBhdCByZXN0IHNvIGNhcmRzIHBvcCBjbGVhbmx5IG9mZiB0aGUgZGFyayB2ZWx2ZXQgZmVsdFxuICBjb25zdCBhbWJpZW50R2xvdyA9IHNjZW5lLmFkZC5ncmFwaGljcygpO1xuICBkcmF3U29mdEdsb3dSZWN0KFxuICAgIGFtYmllbnRHbG93LFxuICAgIC1oYWxmVyxcbiAgICAtaGFsZkgsXG4gICAgY2FyZFcsXG4gICAgY2FyZEgsXG4gICAgcmFkaXVzLFxuICAgIGRlYnVmZmVkID8gMHg3YTFjMzggOiBORU9OX0NZQU4sXG4gICAgZGVidWZmZWQgPyAwLjMgOiAwLjI0XG4gICk7XG4gIGNvbnRhaW5lci5hZGQoYW1iaWVudEdsb3cpO1xuXG4gIC8vIEludGVyYWN0aXZlIHNlbGVjdGlvbiAvIGhvdmVyIC8gc2NvcmluZyBnbG93IGJlaGluZCBjYXJkXG4gIGNvbnN0IGJnR2xvdyA9IHNjZW5lLmFkZC5ncmFwaGljcygpO1xuICBiZ0dsb3cuc2V0VmlzaWJsZShmYWxzZSk7XG4gIGNvbnRhaW5lci5hZGQoYmdHbG93KTtcblxuICAvLyBEZWVwIGxheWVyZWQgZHJvcCBzaGFkb3dcbiAgY29uc3Qgc2hhZG93ID0gc2NlbmUuYWRkLmdyYXBoaWNzKCk7XG4gIHNoYWRvdy5maWxsU3R5bGUoMHgwMjAzMGEsIDAuNjIpO1xuICBzaGFkb3cuZmlsbFJvdW5kZWRSZWN0KC1oYWxmVyArIDMsIC1oYWxmSCArIDcsIGNhcmRXLCBjYXJkSCwgcmFkaXVzKTtcbiAgc2hhZG93LmZpbGxTdHlsZSgweDAyMDMwYSwgMC4zNCk7XG4gIHNoYWRvdy5maWxsUm91bmRlZFJlY3QoLWhhbGZXICsgMSwgLWhhbGZIICsgMTAsIGNhcmRXLCBjYXJkSCwgcmFkaXVzKTtcbiAgY29udGFpbmVyLmFkZChzaGFkb3cpO1xuXG4gIC8vIEx1bWlub3VzIHBlYXJsLWl2b3J5IGNhcmQgYm9keSAobXV0ZWQgd2FybS1zbGF0ZSBpZiBkZWJ1ZmZlZCBieSBCb3NzIEJsaW5kKVxuICBjb25zdCBmYWNlID0gc2NlbmUuYWRkLmdyYXBoaWNzKCk7XG4gIGZhY2UuZmlsbFN0eWxlKGRlYnVmZmVkID8gMHhjOGMwYzggOiAweGY5ZjVlYiwgMSk7XG4gIGZhY2UuZmlsbFJvdW5kZWRSZWN0KC1oYWxmVywgLWhhbGZILCBjYXJkVywgY2FyZEgsIHJhZGl1cyk7XG5cbiAgLy8gU21vb3RoIGdsb3NzeSB1cHBlciBzaGVlbiBiYW5kXG4gIGNvbnN0IHNoZWVuSCA9IE1hdGgucm91bmQoY2FyZEggKiAwLjMyKTtcbiAgZmFjZS5maWxsU3R5bGUoMHhmZmZmZmYsIGRlYnVmZmVkID8gMC4yIDogMC41OCk7XG4gIGZhY2UuZmlsbFJvdW5kZWRSZWN0KC1oYWxmVyArIDIsIC1oYWxmSCArIDIsIGNhcmRXIC0gNCwgc2hlZW5ILCB7XG4gICAgdGw6IE1hdGgubWF4KDQsIHJhZGl1cyAtIDIpLFxuICAgIHRyOiBNYXRoLm1heCg0LCByYWRpdXMgLSAyKSxcbiAgICBibDogMixcbiAgICBicjogMixcbiAgfSk7XG5cbiAgLy8gU3VidGxlIGJvdHRvbSBpbm5lciBiZXZlbCBlZGdlXG4gIGZhY2UuZmlsbFN0eWxlKGRlYnVmZmVkID8gMHg5OThlOWMgOiAweGQ4Y2JiMCwgMC41NSk7XG4gIGZhY2UuZmlsbFJvdW5kZWRSZWN0KC1oYWxmVyArIDIsIGhhbGZIIC0gNCwgY2FyZFcgLSA0LCAzLCAyKTtcblxuICAvLyBDcmlzcCBvdXRlciByaW0gKyB3YXJtIGdvbGQgaW5uZXIgaGFpcmxpbmVcbiAgZmFjZS5saW5lU3R5bGUoMiwgZGVidWZmZWQgPyAweDZlMWEzNiA6IDB4MTYxOTI2LCAwLjk2KTtcbiAgZmFjZS5zdHJva2VSb3VuZGVkUmVjdCgtaGFsZlcsIC1oYWxmSCwgY2FyZFcsIGNhcmRILCByYWRpdXMpO1xuXG4gIGNvbnN0IGluc2V0ID0gTWF0aC5tYXgoNCwgTWF0aC5yb3VuZChjYXJkVyAqIDAuMDU1KSk7XG4gIGZhY2UubGluZVN0eWxlKDEuMiwgZGVidWZmZWQgPyAweDljMzY1OCA6IDB4ZDRhZjM3LCAwLjYyKTtcbiAgZmFjZS5zdHJva2VSb3VuZGVkUmVjdChcbiAgICAtaGFsZlcgKyBpbnNldCxcbiAgICAtaGFsZkggKyBpbnNldCxcbiAgICBjYXJkVyAtIGluc2V0ICogMixcbiAgICBjYXJkSCAtIGluc2V0ICogMixcbiAgICBNYXRoLm1heCg0LCByYWRpdXMgLSAzKVxuICApO1xuICBjb250YWluZXIuYWRkKGZhY2UpO1xuXG4gIGNvbnN0IGlzUmVkID0gY2FyZC5zdWl0ID09PSAnaGVhcnRzJyB8fCBjYXJkLnN1aXQgPT09ICdkaWFtb25kcyc7XG4gIGNvbnN0IGlua0NvbG9yID0gZGVidWZmZWQgPyAnIzYxNEE1OCcgOiBpc1JlZCA/ICcjRDYxNDM5JyA6ICcjMEIxMDFDJztcbiAgY29uc3QgYWNjZW50Q29sb3IgPSBkZWJ1ZmZlZCA/IDB4NjE0YTU4IDogaXNSZWQgPyAweGQ2MTQzOSA6IDB4MGIxMDFjO1xuICBjb25zdCBsYWJlbCA9IHJhbmtMYWJlbChjYXJkLnJhbmspO1xuICBjb25zdCBzeW1ib2wgPSBTVUlUX1NZTUJPTFtjYXJkLnN1aXRdO1xuXG4gIC8vIFJlZmluZWQgY2VudGVyIG1lZGFsbGlvbiBiYWNraW5nXG4gIGNvbnN0IG1lZGFsbGlvbiA9IHNjZW5lLmFkZC5ncmFwaGljcygpO1xuICBjb25zdCBtZWRSID0gTWF0aC5taW4oY2FyZFcsIGNhcmRIKSAqIDAuMjU1O1xuICBtZWRhbGxpb24uZmlsbFN0eWxlKGFjY2VudENvbG9yLCAwLjA2NSk7XG4gIG1lZGFsbGlvbi5maWxsQ2lyY2xlKDAsIC0xLCBtZWRSKTtcbiAgbWVkYWxsaW9uLmxpbmVTdHlsZSgxLjEsIGRlYnVmZmVkID8gMHg4ZjMzNTMgOiAweGQ0YWYzNywgMC4zNik7XG4gIG1lZGFsbGlvbi5zdHJva2VDaXJjbGUoMCwgLTEsIG1lZFIgKyAyKTtcbiAgY29udGFpbmVyLmFkZChtZWRhbGxpb24pO1xuXG4gIC8vIEVubGFyZ2VkLCB1bHRyYS1jcmlzcCB1cHJpZ2h0IGNvcm5lciByYW5rICYgc3VpdCAodG9wLWxlZnQsIG5vIGZ1enp5IHN1YnBpeGVsIHN0cm9rZSlcbiAgY29uc3QgYmFzZUNvcm5lclJhbmsgPSBNYXRoLm1heCgyMSwgTWF0aC5yb3VuZChjYXJkVyAqIDAuMzA1KSk7XG4gIGNvbnN0IGNvcm5lckZvbnRTaXplID0gbGFiZWwubGVuZ3RoID4gMSA/IE1hdGgucm91bmQoYmFzZUNvcm5lclJhbmsgKiAwLjg0KSA6IGJhc2VDb3JuZXJSYW5rO1xuICBjb25zdCBjb3JuZXJTdWl0U2l6ZSA9IE1hdGgubWF4KDE4LCBNYXRoLnJvdW5kKGNhcmRXICogMC4yNDUpKTtcbiAgY29uc3QgcGFkWCA9IE1hdGgucm91bmQoLWhhbGZXICsgY2FyZFcgKiAwLjIxNSk7XG4gIGNvbnN0IHBhZFkgPSBNYXRoLnJvdW5kKC1oYWxmSCArIGNhcmRIICogMC4wNDUpO1xuXG4gIGNvbnN0IHRsUmFuayA9IHNjZW5lLmFkZFxuICAgIC50ZXh0KHBhZFgsIHBhZFksIGxhYmVsLCB7XG4gICAgICBmb250RmFtaWx5OiBGT05UX0ZBTUlMWSxcbiAgICAgIGZvbnRTaXplOiBgJHtjb3JuZXJGb250U2l6ZX1weGAsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiBpbmtDb2xvcixcbiAgICB9KVxuICAgIC5zZXRPcmlnaW4oMC41LCAwKVxuICAgIC5zZXRSZXNvbHV0aW9uKFRFWFRfUkVTKTtcblxuICBjb25zdCB0bFN1aXQgPSBzY2VuZS5hZGRcbiAgICAudGV4dChwYWRYLCBwYWRZICsgTWF0aC5yb3VuZChjb3JuZXJGb250U2l6ZSAqIDAuOTYpLCBzeW1ib2wsIHtcbiAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRkFNSUxZLFxuICAgICAgZm9udFNpemU6IGAke2Nvcm5lclN1aXRTaXplfXB4YCxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6IGlua0NvbG9yLFxuICAgIH0pXG4gICAgLnNldE9yaWdpbigwLjUsIDApXG4gICAgLnNldFJlc29sdXRpb24oVEVYVF9SRVMpO1xuXG4gIC8vIFVwcmlnaHQgdG9wLXJpZ2h0IHN1aXQgcGlwIChhdm9pZHMgcm90YXRpbmcgc21hbGwgdGV4dCAxODBcdTAwQjAgd2hpY2ggY2F1c2VzIHN1YnBpeGVsIGJsdXIpXG4gIGNvbnN0IHRyU3VpdCA9IHNjZW5lLmFkZFxuICAgIC50ZXh0KE1hdGgucm91bmQoaGFsZlcgLSBjYXJkVyAqIDAuMTkpLCBNYXRoLnJvdW5kKC1oYWxmSCArIGNhcmRIICogMC4wNjUpLCBzeW1ib2wsIHtcbiAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRkFNSUxZLFxuICAgICAgZm9udFNpemU6IGAke01hdGgubWF4KDE1LCBNYXRoLnJvdW5kKGNhcmRXICogMC4yMDUpKX1weGAsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiBpbmtDb2xvcixcbiAgICB9KVxuICAgIC5zZXRPcmlnaW4oMC41LCAwKVxuICAgIC5zZXRBbHBoYSgwLjg1KVxuICAgIC5zZXRSZXNvbHV0aW9uKFRFWFRfUkVTKTtcblxuICBjb250YWluZXIuYWRkKFt0bFJhbmssIHRsU3VpdCwgdHJTdWl0XSk7XG5cbiAgLy8gTGFyZ2UsIHNoYXJwIGNlbnRlciBwaXAgb3IgY291cnQgZW1ibGVtXG4gIGNvbnN0IGlzQ291cnQgPSBjYXJkLnJhbmsgPj0gMTE7XG4gIGNvbnN0IGNlbnRlclNpemUgPSBpc0NvdXJ0ID8gTWF0aC5yb3VuZChjYXJkVyAqIDAuMzYpIDogTWF0aC5yb3VuZChjYXJkVyAqIDAuNTEpO1xuICBjb25zdCBjZW50ZXJUZXh0ID0gaXNDb3VydCA/IGAke2xhYmVsfSR7c3ltYm9sfWAgOiBzeW1ib2w7XG4gIGNvbnN0IGNlbnRlck1haW4gPSBzY2VuZS5hZGRcbiAgICAudGV4dCgwLCBpc0NvdXJ0ID8gNiA6IDMsIGNlbnRlclRleHQsIHtcbiAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRkFNSUxZLFxuICAgICAgZm9udFNpemU6IGAke2NlbnRlclNpemV9cHhgLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogaW5rQ29sb3IsXG4gICAgICBzaGFkb3c6IHtcbiAgICAgICAgb2Zmc2V0WDogMCxcbiAgICAgICAgb2Zmc2V0WTogMSxcbiAgICAgICAgY29sb3I6ICdyZ2JhKDAsMCwwLDAuMTYpJyxcbiAgICAgICAgYmx1cjogMixcbiAgICAgICAgZmlsbDogdHJ1ZSxcbiAgICAgIH0sXG4gICAgfSlcbiAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgIC5zZXRSZXNvbHV0aW9uKFRFWFRfUkVTKTtcbiAgY29udGFpbmVyLmFkZChjZW50ZXJNYWluKTtcblxuICAvLyBCb3NzIGRlYnVmZiBjcmltc29uIFggc2VhbCBhY3Jvc3MgY2FyZCBjZW50ZXIgd2hlbiBkZWJ1ZmZlZFxuICBpZiAoZGVidWZmZWQpIHtcbiAgICBjb25zdCBzZWFsID0gc2NlbmUuYWRkLmdyYXBoaWNzKCk7XG4gICAgY29uc3QgeExlbiA9IE1hdGgucm91bmQoY2FyZFcgKiAwLjI4KTtcbiAgICBzZWFsLmxpbmVTdHlsZSg0LCAweGQ2MTQzOSwgMC44NSk7XG4gICAgc2VhbC5saW5lQmV0d2VlbigteExlbiwgLXhMZW4sIHhMZW4sIHhMZW4pO1xuICAgIHNlYWwubGluZUJldHdlZW4oeExlbiwgLXhMZW4sIC14TGVuLCB4TGVuKTtcbiAgICBjb250YWluZXIuYWRkKHNlYWwpO1xuICB9XG5cbiAgLy8gRW5sYXJnZWQsIGhpZ2gtY29udHJhc3QgdXByaWdodCBjaGlwIHZhbHVlIHBpbGwgb24gYm90dG9tIGVkZ2VcbiAgY29uc3QgY2hpcEZvbnRTaXplID0gTWF0aC5tYXgoMTMsIE1hdGgucm91bmQoY2FyZFcgKiAwLjE2NSkpO1xuICBjb25zdCBjaGlwUGlsbFcgPSBNYXRoLnJvdW5kKGNhcmRXICogMC41NCk7XG4gIGNvbnN0IGNoaXBQaWxsSCA9IE1hdGgubWF4KDE5LCBNYXRoLnJvdW5kKGNoaXBGb250U2l6ZSAqIDEuMzIpKTtcbiAgY29uc3QgY2hpcFBpbGxZID0gTWF0aC5yb3VuZChoYWxmSCAtIGNhcmRIICogMC4xMTUpO1xuXG4gIGNvbnN0IGNoaXBQaWxsQmcgPSBzY2VuZS5hZGQuZ3JhcGhpY3MoKTtcbiAgY2hpcFBpbGxCZy5maWxsU3R5bGUoZGVidWZmZWQgPyAweDM4MGMxYyA6IDB4MDcxYjI4LCAwLjk1KTtcbiAgY2hpcFBpbGxCZy5maWxsUm91bmRlZFJlY3QoLWNoaXBQaWxsVyAvIDIsIGNoaXBQaWxsWSAtIGNoaXBQaWxsSCAvIDIsIGNoaXBQaWxsVywgY2hpcFBpbGxILCA1KTtcbiAgY2hpcFBpbGxCZy5saW5lU3R5bGUoMS40LCBkZWJ1ZmZlZCA/IE5FT05fUElOSyA6IE5FT05fQ1lBTiwgMC44NSk7XG4gIGNoaXBQaWxsQmcuc3Ryb2tlUm91bmRlZFJlY3QoLWNoaXBQaWxsVyAvIDIsIGNoaXBQaWxsWSAtIGNoaXBQaWxsSCAvIDIsIGNoaXBQaWxsVywgY2hpcFBpbGxILCA1KTtcbiAgY29udGFpbmVyLmFkZChjaGlwUGlsbEJnKTtcblxuICBjb25zdCBjaGlwSGludCA9IHNjZW5lLmFkZFxuICAgIC50ZXh0KDAsIGNoaXBQaWxsWSwgZGVidWZmZWQgPyAnXHUwMEQ3MCcgOiBgKyR7Y2FyZC5jaGlwc31gLCB7XG4gICAgICBmb250RmFtaWx5OiBGT05UX0ZBTUlMWSxcbiAgICAgIGZvbnRTaXplOiBgJHtjaGlwRm9udFNpemV9cHhgLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogZGVidWZmZWQgPyAnI0ZGODhCNCcgOiAnI0E4RkJGRicsXG4gICAgfSlcbiAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgIC5zZXRSZXNvbHV0aW9uKFRFWFRfUkVTKTtcbiAgY29udGFpbmVyLmFkZChjaGlwSGludCk7XG5cbiAgY29udGFpbmVyLnNldFNpemUoY2FyZFcsIGNhcmRIKTtcblxuICBsZXQgc2VsZWN0ZWQgPSBmYWxzZTtcbiAgbGV0IGhvdmVyZWQgPSBmYWxzZTtcbiAgbGV0IGFjdGl2ZVR3ZWVuOiBQaGFzZXIuVHdlZW5zLlR3ZWVuIHwgdW5kZWZpbmVkO1xuICBsZXQgZ2xvd1R3ZWVuOiBQaGFzZXIuVHdlZW5zLlR3ZWVuIHwgdW5kZWZpbmVkO1xuXG4gIGNvbnN0IHJlZHJhd0dsb3cgPSAoKSA9PiB7XG4gICAgYmdHbG93LmNsZWFyKCk7XG4gICAgaWYgKHNlbGVjdGVkKSB7XG4gICAgICBiZ0dsb3cuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgIGJnR2xvdy5zZXRBbHBoYSgxKTtcbiAgICAgIC8vIFdhcm0gZ29sZCBpbm5lciBnbG93ICsgc29mdCBuZW9uIHBpbmsgb3V0ZXIgYXVyYVxuICAgICAgZHJhd1NvZnRHbG93UmVjdChiZ0dsb3csIC1oYWxmVyAtIDEsIC1oYWxmSCAtIDEsIGNhcmRXICsgMiwgY2FyZEggKyAyLCByYWRpdXMgKyAxLCBORU9OX0dPTEQsIDEuMDUpO1xuICAgICAgYmdHbG93LmxpbmVTdHlsZSgxMiwgTkVPTl9QSU5LLCAwLjE2KTtcbiAgICAgIGJnR2xvdy5zdHJva2VSb3VuZGVkUmVjdCgtaGFsZlcgLSA2LCAtaGFsZkggLSA2LCBjYXJkVyArIDEyLCBjYXJkSCArIDEyLCByYWRpdXMgKyA1KTtcbiAgICB9IGVsc2UgaWYgKGhvdmVyZWQpIHtcbiAgICAgIGJnR2xvdy5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgYmdHbG93LnNldEFscGhhKDEpO1xuICAgICAgZHJhd1NvZnRHbG93UmVjdChiZ0dsb3csIC1oYWxmVyAtIDEsIC1oYWxmSCAtIDEsIGNhcmRXICsgMiwgY2FyZEggKyAyLCByYWRpdXMgKyAxLCBORU9OX0dPTEQsIDAuOTIpO1xuICAgIH0gZWxzZSB7XG4gICAgICBiZ0dsb3cuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFwcGx5UG9zZSA9IChpbnN0YW50ID0gZmFsc2UpID0+IHtcbiAgICBjb25zdCBsaWZ0WSA9IHNlbGVjdGVkXG4gICAgICA/IGhvdmVyZWRcbiAgICAgICAgPyBNYXRoLnJvdW5kKGNhcmRIICogMC4yNSlcbiAgICAgICAgOiBNYXRoLnJvdW5kKGNhcmRIICogMC4xOSlcbiAgICAgIDogaG92ZXJlZFxuICAgICAgICA/IE1hdGgucm91bmQoY2FyZEggKiAwLjE0KVxuICAgICAgICA6IDA7XG4gICAgY29uc3QgdGFyZ2V0WSA9IHZpZXcuYmFzZVkgLSBsaWZ0WTtcbiAgICBjb25zdCB0YXJnZXRTY2FsZSA9IGhvdmVyZWQgPyAoc2VsZWN0ZWQgPyAxLjIgOiAxLjE4KSA6IHNlbGVjdGVkID8gMS4wNiA6IDEuMDtcblxuICAgIGlmIChhY3RpdmVUd2VlbikgYWN0aXZlVHdlZW4uc3RvcCgpO1xuICAgIGlmIChpbnN0YW50KSB7XG4gICAgICBjb250YWluZXIueSA9IHRhcmdldFk7XG4gICAgICBjb250YWluZXIuc2V0U2NhbGUodGFyZ2V0U2NhbGUpO1xuICAgIH0gZWxzZSB7XG4gICAgICBhY3RpdmVUd2VlbiA9IHNjZW5lLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBjb250YWluZXIsXG4gICAgICAgIHk6IHRhcmdldFksXG4gICAgICAgIHNjYWxlWDogdGFyZ2V0U2NhbGUsXG4gICAgICAgIHNjYWxlWTogdGFyZ2V0U2NhbGUsXG4gICAgICAgIGR1cmF0aW9uOiBob3ZlcmVkID8gMTIwIDogMTM1LFxuICAgICAgICBlYXNlOiBob3ZlcmVkID8gJ0JhY2suZWFzZU91dCcgOiAnU2luZS5lYXNlT3V0JyxcbiAgICAgIH0pO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCB2aWV3OiBDYXJkVmlldyA9IHtcbiAgICBjb250YWluZXIsXG4gICAgY2FyZCxcbiAgICBiZ0dsb3csXG4gICAgYmFzZVg6IDAsXG4gICAgYmFzZVk6IDAsXG4gICAgYmFzZUFuZ2xlOiAwLFxuICAgIHNlbGVjdGVkOiBmYWxzZSxcbiAgICBkZWJ1ZmZlZCxcbiAgICB3aWR0aDogY2FyZFcsXG4gICAgaGVpZ2h0OiBjYXJkSCxcbiAgICBzZXRTZWxlY3RlZChzZWw6IGJvb2xlYW4sIGluc3RhbnQgPSBmYWxzZSkge1xuICAgICAgc2VsZWN0ZWQgPSBzZWw7XG4gICAgICB2aWV3LnNlbGVjdGVkID0gc2VsO1xuICAgICAgcmVkcmF3R2xvdygpO1xuICAgICAgYXBwbHlQb3NlKGluc3RhbnQpO1xuICAgIH0sXG4gICAgc2V0SG92ZXJlZChob3Y6IGJvb2xlYW4pIHtcbiAgICAgIGhvdmVyZWQgPSBob3Y7XG4gICAgICByZWRyYXdHbG93KCk7XG4gICAgICBhcHBseVBvc2UoZmFsc2UpO1xuICAgIH0sXG4gICAgZmxhc2hHbG93KGNvbG9yID0gTkVPTl9HT0xEKSB7XG4gICAgICBpZiAoZ2xvd1R3ZWVuKSBnbG93VHdlZW4uc3RvcCgpO1xuICAgICAgYmdHbG93LmNsZWFyKCk7XG4gICAgICBiZ0dsb3cuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgIGJnR2xvdy5zZXRBbHBoYSgxKTtcbiAgICAgIC8vIFJhZGlhbnQgb3V0ZXIgZ29sZGVuIGJsb29tICsgaW5uZXIgd2FybSBmaWxsIGF1cmFcbiAgICAgIGJnR2xvdy5maWxsU3R5bGUoY29sb3IsIDAuMjQpO1xuICAgICAgYmdHbG93LmZpbGxSb3VuZGVkUmVjdCgtaGFsZlcgLSA3LCAtaGFsZkggLSA3LCBjYXJkVyArIDE0LCBjYXJkSCArIDE0LCByYWRpdXMgKyA1KTtcbiAgICAgIGRyYXdTb2Z0R2xvd1JlY3QoYmdHbG93LCAtaGFsZlcgLSAyLCAtaGFsZkggLSAyLCBjYXJkVyArIDQsIGNhcmRIICsgNCwgcmFkaXVzICsgMiwgY29sb3IsIDEuMzUpO1xuICAgICAgZ2xvd1R3ZWVuID0gc2NlbmUudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IGJnR2xvdyxcbiAgICAgICAgYWxwaGE6IDAuMTIsXG4gICAgICAgIGR1cmF0aW9uOiA0MjAsXG4gICAgICAgIGVhc2U6ICdTaW5lLmVhc2VPdXQnLFxuICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiB7XG4gICAgICAgICAgaWYgKCFzZWxlY3RlZCAmJiAhaG92ZXJlZCkge1xuICAgICAgICAgICAgYmdHbG93LnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgICAgICAgYmdHbG93LnNldEFscGhhKDEpO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICByZWRyYXdHbG93KCk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgfSk7XG4gICAgfSxcbiAgICBkZXN0cm95KCkge1xuICAgICAgaWYgKGFjdGl2ZVR3ZWVuKSBhY3RpdmVUd2Vlbi5zdG9wKCk7XG4gICAgICBpZiAoZ2xvd1R3ZWVuKSBnbG93VHdlZW4uc3RvcCgpO1xuICAgICAgY29udGFpbmVyLmRlc3Ryb3kodHJ1ZSk7XG4gICAgfSxcbiAgfTtcblxuICByZXR1cm4gdmlldztcbn1cblxuY29uc3QgUkFSSVRZX0NPTE9SOiBSZWNvcmQ8Sm9rZXJSYXJpdHksIG51bWJlcj4gPSB7XG4gIGNvbW1vbjogTkVPTl9DWUFOLFxuICByYXJlOiBORU9OX0dPTEQsXG4gIGxlZ2VuZGFyeTogTkVPTl9QSU5LLFxufTtcblxuY29uc3QgUkFSSVRZX1BJUFM6IFJlY29yZDxKb2tlclJhcml0eSwgbnVtYmVyPiA9IHtcbiAgY29tbW9uOiAxLFxuICByYXJlOiAyLFxuICBsZWdlbmRhcnk6IDMsXG59O1xuXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlSm9rZXJDYXJkVmlldyhcbiAgc2NlbmU6IFBoYXNlci5TY2VuZSxcbiAgZGVmOiBKb2tlckRlZixcbiAgY2FyZFc6IG51bWJlcixcbiAgY2FyZEg6IG51bWJlcixcbiAgb3B0aW9uczogeyBzaG93Q29zdD86IGJvb2xlYW47IGFmZm9yZGFibGU/OiBib29sZWFuIH0gPSB7fVxuKTogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lciB7XG4gIGNvbnN0IGNvbnRhaW5lciA9IHNjZW5lLmFkZC5jb250YWluZXIoMCwgMCk7XG4gIGNvbnN0IGhhbGZXID0gY2FyZFcgLyAyO1xuICBjb25zdCBoYWxmSCA9IGNhcmRIIC8gMjtcbiAgY29uc3QgcmFkaXVzID0gTWF0aC5tYXgoOCwgTWF0aC5yb3VuZChjYXJkVyAqIDAuMTEpKTtcbiAgY29uc3QgcmltQ29sb3IgPSBSQVJJVFlfQ09MT1JbZGVmLnJhcml0eV07XG5cbiAgLy8gU29mdCBuZW9uL2dvbGQgZWRnZSBnbG93IGJlaGluZCBqb2tlciBjYXJkXG4gIGNvbnN0IG91dGVyR2xvdyA9IHNjZW5lLmFkZC5ncmFwaGljcygpO1xuICBkcmF3U29mdEdsb3dSZWN0KG91dGVyR2xvdywgLWhhbGZXLCAtaGFsZkgsIGNhcmRXLCBjYXJkSCwgcmFkaXVzLCByaW1Db2xvciwgMC42Mik7XG4gIGNvbnRhaW5lci5hZGQob3V0ZXJHbG93KTtcblxuICAvLyBEcm9wIHNoYWRvd1xuICBjb25zdCBzaGFkb3cgPSBzY2VuZS5hZGQuZ3JhcGhpY3MoKTtcbiAgc2hhZG93LmZpbGxTdHlsZSgweDAyMDMwYSwgMC43KTtcbiAgc2hhZG93LmZpbGxSb3VuZGVkUmVjdCgtaGFsZlcgKyAzLCAtaGFsZkggKyA2LCBjYXJkVywgY2FyZEgsIHJhZGl1cyk7XG4gIGNvbnRhaW5lci5hZGQoc2hhZG93KTtcblxuICAvLyBEZWVwIG9ic2lkaWFuLXZlbHZldCBncmFkaWVudCBjYXJkIGJvZHkgd2l0aCBtZXRhbGxpYyByaW0gJiBnbG9zc3kgdG9wIGhpZ2hsaWdodFxuICBjb25zdCBiZyA9IHNjZW5lLmFkZC5ncmFwaGljcygpO1xuICBiZy5maWxsR3JhZGllbnRTdHlsZSgweDFiMjAzYSwgMHgxYjIwM2EsIDB4MGMwZjFmLCAweDA5MGIxNywgMSk7XG4gIGJnLmZpbGxSb3VuZGVkUmVjdCgtaGFsZlcsIC1oYWxmSCwgY2FyZFcsIGNhcmRILCByYWRpdXMpO1xuXG4gIC8vIFRvcCBzcGVjdWxhciBiZXZlbCBsaW5lXG4gIGJnLmxpbmVTdHlsZSgxLjQsIDB4ZmZmZmZmLCAwLjI0KTtcbiAgYmcubGluZUJldHdlZW4oLWhhbGZXICsgcmFkaXVzLCAtaGFsZkggKyAyLCBoYWxmVyAtIHJhZGl1cywgLWhhbGZIICsgMik7XG5cbiAgLy8gQ3Jpc3AgbmVvbiByYXJpdHkgYm9yZGVyXG4gIGJnLmxpbmVTdHlsZSgyLjIsIHJpbUNvbG9yLCAwLjk2KTtcbiAgYmcuc3Ryb2tlUm91bmRlZFJlY3QoLWhhbGZXLCAtaGFsZkgsIGNhcmRXLCBjYXJkSCwgcmFkaXVzKTtcblxuICAvLyBJbm5lciBicnVzaGVkIGdvbGQgZnJhbWUgYXJvdW5kIGFydCB3aW5kb3dcbiAgY29uc3QgYXJ0UGFkWCA9IE1hdGgucm91bmQoY2FyZFcgKiAwLjA4KTtcbiAgY29uc3QgYXJ0VG9wID0gLWhhbGZIICsgTWF0aC5yb3VuZChjYXJkSCAqIDAuMDY1KTtcbiAgY29uc3QgYXJ0SCA9IE1hdGgucm91bmQoY2FyZEggKiAwLjUxKTtcbiAgYmcuZmlsbEdyYWRpZW50U3R5bGUoMHgxMjE2MmIsIDB4MTIxNjJiLCAweDA3MDkxNCwgMHgwNzA5MTQsIDEpO1xuICBiZy5maWxsUm91bmRlZFJlY3QoLWhhbGZXICsgYXJ0UGFkWCwgYXJ0VG9wLCBjYXJkVyAtIGFydFBhZFggKiAyLCBhcnRILCBNYXRoLm1heCg1LCByYWRpdXMgLSAzKSk7XG4gIC8vIFN1YnRsZSBnbG93IGF1cmEgaW5zaWRlIGFydCB3aW5kb3dcbiAgYmcuZmlsbFN0eWxlKHJpbUNvbG9yLCAwLjA4KTtcbiAgYmcuZmlsbENpcmNsZSgwLCBhcnRUb3AgKyBhcnRIICogMC41LCBNYXRoLm1pbihjYXJkVywgYXJ0SCkgKiAwLjQyKTtcbiAgYmcubGluZVN0eWxlKDEuMywgMHhmZmQxNjYsIDAuNzIpO1xuICBiZy5zdHJva2VSb3VuZGVkUmVjdCgtaGFsZlcgKyBhcnRQYWRYLCBhcnRUb3AsIGNhcmRXIC0gYXJ0UGFkWCAqIDIsIGFydEgsIE1hdGgubWF4KDUsIHJhZGl1cyAtIDMpKTtcbiAgY29udGFpbmVyLmFkZChiZyk7XG5cbiAgLy8gSm9rZXIgcmFzdGVyIGVtYmxlbSBmcm9tIGpva2Vyc19zaGVldF80eDRcbiAgaWYgKHNjZW5lLnRleHR1cmVzLmV4aXN0cygnam9rZXJzX3NoZWV0JykpIHtcbiAgICBjb25zdCBpY29uU2l6ZSA9IE1hdGgubWluKGNhcmRXIC0gYXJ0UGFkWCAqIDIuMiwgYXJ0SCAqIDAuODgpO1xuICAgIGNvbnN0IHNwcml0ZSA9IHNjZW5lLmFkZC5pbWFnZSgwLCBhcnRUb3AgKyBhcnRIICogMC41LCAnam9rZXJzX3NoZWV0JywgZGVmLmZyYW1lKTtcbiAgICBzcHJpdGUuc2V0T3JpZ2luKDAuNSwgMC42OSk7XG4gICAgc3ByaXRlLnNldFNjYWxlKChpY29uU2l6ZSAqIDEuNDIpIC8gNTEyKTtcbiAgICBjb250YWluZXIuYWRkKHNwcml0ZSk7XG4gIH1cblxuICAvLyBDcmlzcCAyLWNoYXIgc2hvcnQgbmFtZVxuICBjb25zdCBuYW1lU2l6ZSA9IE1hdGgubWF4KDEyLCBNYXRoLnJvdW5kKGNhcmRXICogMC4xNjUpKTtcbiAgY29uc3QgbmFtZVRleHQgPSBzY2VuZS5hZGRcbiAgICAudGV4dCgwLCBhcnRUb3AgKyBhcnRIICsgTWF0aC5yb3VuZChjYXJkSCAqIDAuMDM4KSwgZGVmLnNob3J0TmFtZSwge1xuICAgICAgZm9udEZhbWlseTogRk9OVF9GQU1JTFksXG4gICAgICBmb250U2l6ZTogYCR7bmFtZVNpemV9cHhgLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogJyNGRkY5RTgnLFxuICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgc2hhZG93OiB7XG4gICAgICAgIG9mZnNldFg6IDAsXG4gICAgICAgIG9mZnNldFk6IDEsXG4gICAgICAgIGNvbG9yOiAnIzAwMDAwMCcsXG4gICAgICAgIGJsdXI6IDMsXG4gICAgICAgIGZpbGw6IHRydWUsXG4gICAgICB9LFxuICAgIH0pXG4gICAgLnNldE9yaWdpbigwLjUsIDApXG4gICAgLnNldFJlc29sdXRpb24oVEVYVF9SRVMpO1xuICBjb250YWluZXIuYWRkKG5hbWVUZXh0KTtcblxuICAvLyBJY29uLWZpcnN0IGVmZmVjdCBwaWxsIGF0IGJvdHRvbSBvZiBjYXJkOiBbY29uZEljb24/XSBbc3RhdEljb25dICtOXG4gIGNvbnN0IHRhZ1kgPSBoYWxmSCAtIE1hdGgucm91bmQoY2FyZEggKiAwLjE0NSk7XG4gIGNvbnN0IHRhZ0ggPSBNYXRoLm1heCgxOSwgTWF0aC5yb3VuZChjYXJkSCAqIDAuMTkpKTtcbiAgY29uc3QgdGFnQmcgPSBzY2VuZS5hZGQuZ3JhcGhpY3MoKTtcbiAgdGFnQmcuZmlsbFN0eWxlKDB4MDYwODEyLCAwLjk2KTtcbiAgdGFnQmcuZmlsbFJvdW5kZWRSZWN0KC1oYWxmVyArIDQsIHRhZ1kgLSB0YWdIIC8gMiwgY2FyZFcgLSA4LCB0YWdILCA1KTtcbiAgdGFnQmcubGluZVN0eWxlKDEuMiwgcmltQ29sb3IsIDAuNzgpO1xuICB0YWdCZy5zdHJva2VSb3VuZGVkUmVjdCgtaGFsZlcgKyA0LCB0YWdZIC0gdGFnSCAvIDIsIGNhcmRXIC0gOCwgdGFnSCwgNSk7XG4gIGNvbnRhaW5lci5hZGQodGFnQmcpO1xuXG4gIGNvbnN0IGJhZGdlID0gZGVmLmVmZmVjdEJhZGdlO1xuICBjb25zdCBzdGF0Q29sb3IgPVxuICAgIGJhZGdlLnN0YXRJY29uID09PSAnY2hpcCdcbiAgICAgID8gJyM0Q0Y2RkYnXG4gICAgICA6IGJhZGdlLnN0YXRJY29uID09PSAnY29pbidcbiAgICAgICAgPyAnI0ZGRDg3NSdcbiAgICAgICAgOiAnI0ZGNjZBOCc7XG4gIGNvbnN0IGVmZkljb25TeiA9IE1hdGgubWF4KDEyLCBNYXRoLm1pbigxNiwgdGFnSCAtIDQpKTtcbiAgY29uc3QgdmFsRm9udFNpemUgPSBNYXRoLm1heCgxMSwgTWF0aC5yb3VuZChjYXJkVyAqIDAuMTQ1KSk7XG5cbiAgY29uc3QgaXRlbXM6IEFycmF5PHsgb2JqOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2UgfCBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDsgdzogbnVtYmVyIH0+ID0gW107XG4gIGlmIChiYWRnZS5jb25kSWNvbikge1xuICAgIGNvbnN0IGNpID0gY3JlYXRlVWlJY29uSW1hZ2Uoc2NlbmUsIGJhZGdlLmNvbmRJY29uLCAwLCB0YWdZLCBlZmZJY29uU3opO1xuICAgIGl0ZW1zLnB1c2goeyBvYmo6IGNpLCB3OiBlZmZJY29uU3ogfSk7XG4gIH1cbiAgY29uc3Qgc2kgPSBjcmVhdGVVaUljb25JbWFnZShzY2VuZSwgYmFkZ2Uuc3RhdEljb24sIDAsIHRhZ1ksIGVmZkljb25Teik7XG4gIGl0ZW1zLnB1c2goeyBvYmo6IHNpLCB3OiBlZmZJY29uU3ogfSk7XG4gIGNvbnN0IHZ0ID0gc2NlbmUuYWRkXG4gICAgLnRleHQoMCwgdGFnWSwgYmFkZ2Uuc3RhdFZhbHVlLCB7XG4gICAgICBmb250RmFtaWx5OiBGT05UX0ZBTUlMWSxcbiAgICAgIGZvbnRTaXplOiBgJHt2YWxGb250U2l6ZX1weGAsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiBzdGF0Q29sb3IsXG4gICAgfSlcbiAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgIC5zZXRSZXNvbHV0aW9uKFRFWFRfUkVTKTtcbiAgaXRlbXMucHVzaCh7IG9iajogdnQsIHc6IHZ0LndpZHRoIH0pO1xuXG4gIGNvbnN0IGdhcCA9IE1hdGgubWF4KDIsIE1hdGgucm91bmQoY2FyZFcgKiAwLjAzKSk7XG4gIGNvbnN0IHRvdGFsVyA9IGl0ZW1zLnJlZHVjZSgoc3VtLCBpdCkgPT4gc3VtICsgaXQudywgMCkgKyBnYXAgKiBNYXRoLm1heCgwLCBpdGVtcy5sZW5ndGggLSAxKTtcbiAgbGV0IGN1clggPSAtdG90YWxXIC8gMjtcbiAgZm9yIChjb25zdCBpdCBvZiBpdGVtcykge1xuICAgIGl0Lm9iai5zZXRYKE1hdGgucm91bmQoY3VyWCArIGl0LncgLyAyKSk7XG4gICAgY29udGFpbmVyLmFkZChpdC5vYmopO1xuICAgIGN1clggKz0gaXQudyArIGdhcDtcbiAgfVxuXG4gIC8vIE9wdGlvbmFsIDNEIHRhY3RpbGUgZ29sZCBjb3N0IGJhZGdlIGZvciBzaG9wIChjb2luIGljb24gKyBudW1iZXIpXG4gIGlmIChvcHRpb25zLnNob3dDb3N0KSB7XG4gICAgY29uc3QgY2FuQWZmb3JkID0gb3B0aW9ucy5hZmZvcmRhYmxlID8/IHRydWU7XG4gICAgY29uc3QgYmFkZ2VXID0gTWF0aC5tYXgoNDQsIE1hdGgucm91bmQoY2FyZFcgKiAwLjU4KSk7XG4gICAgY29uc3QgYmFkZ2VIID0gTWF0aC5tYXgoMjAsIE1hdGgucm91bmQoY2FyZEggKiAwLjE4NSkpO1xuICAgIGNvbnN0IGJhZGdlWSA9IC1oYWxmSCAtIGJhZGdlSCAqIDAuNDU7XG4gICAgY29uc3QgYmFkZ2VHZnggPSBzY2VuZS5hZGQuZ3JhcGhpY3MoKTtcbiAgICBiYWRnZUdmeC5maWxsU3R5bGUoY2FuQWZmb3JkID8gMHg5ZTZmMDAgOiAweDJhMzE0MCwgMSk7XG4gICAgYmFkZ2VHZnguZmlsbFJvdW5kZWRSZWN0KC1iYWRnZVcgLyAyLCBiYWRnZVkgKyAyLCBiYWRnZVcsIGJhZGdlSCwgNik7XG4gICAgYmFkZ2VHZnguZmlsbEdyYWRpZW50U3R5bGUoXG4gICAgICBjYW5BZmZvcmQgPyAweGZmZTQ4NCA6IDB4NTI1YzcwLFxuICAgICAgY2FuQWZmb3JkID8gMHhmZmU0ODQgOiAweDUyNWM3MCxcbiAgICAgIGNhbkFmZm9yZCA/IDB4ZTVhMTAwIDogMHgzYTQyNTQsXG4gICAgICBjYW5BZmZvcmQgPyAweGU1YTEwMCA6IDB4M2E0MjU0LFxuICAgICAgMVxuICAgICk7XG4gICAgYmFkZ2VHZnguZmlsbFJvdW5kZWRSZWN0KC1iYWRnZVcgLyAyLCBiYWRnZVksIGJhZGdlVywgYmFkZ2VILCA2KTtcbiAgICBiYWRnZUdmeC5saW5lU3R5bGUoMS41LCBjYW5BZmZvcmQgPyAweGZmZjNjNCA6IDB4NmI3NzkwLCAwLjkpO1xuICAgIGJhZGdlR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KC1iYWRnZVcgLyAyLCBiYWRnZVksIGJhZGdlVywgYmFkZ2VILCA2KTtcbiAgICBjb250YWluZXIuYWRkKGJhZGdlR2Z4KTtcblxuICAgIGNvbnN0IGNJY29uU3ogPSBNYXRoLm1heCgxMiwgTWF0aC5taW4oMTYsIGJhZGdlSCAtIDUpKTtcbiAgICBjb25zdCBjb3N0VGV4dCA9IHNjZW5lLmFkZFxuICAgICAgLnRleHQoMCwgYmFkZ2VZICsgYmFkZ2VIIC8gMiwgYCR7ZGVmLmNvc3R9YCwge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX0ZBTUlMWSxcbiAgICAgICAgZm9udFNpemU6IGAke01hdGgubWF4KDEyLCBNYXRoLnJvdW5kKGNhcmRXICogMC4xNSkpfXB4YCxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiBjYW5BZmZvcmQgPyAnIzFBMTEwNCcgOiAnI0UyRThGMCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXRSZXNvbHV0aW9uKFRFWFRfUkVTKTtcbiAgICBjb25zdCB0b3RhbENvc3RXID0gY0ljb25TeiArIDMgKyBjb3N0VGV4dC53aWR0aDtcbiAgICBjb25zdCBjb2luSW1nID0gY3JlYXRlVWlJY29uSW1hZ2Uoc2NlbmUsICdjb2luJywgTWF0aC5yb3VuZCgtdG90YWxDb3N0VyAvIDIgKyBjSWNvblN6IC8gMiksIGJhZGdlWSArIGJhZGdlSCAvIDIsIGNJY29uU3opO1xuICAgIGNvc3RUZXh0LnNldFgoTWF0aC5yb3VuZCgtdG90YWxDb3N0VyAvIDIgKyBjSWNvblN6ICsgMyArIGNvc3RUZXh0LndpZHRoIC8gMikpO1xuICAgIGNvbnRhaW5lci5hZGQoW2NvaW5JbWcsIGNvc3RUZXh0XSk7XG4gIH0gZWxzZSB7XG4gICAgLy8gTWluaW1hbCByYXJpdHkgcGlwcyBpbiB0b3AtcmlnaHQgY29ybmVyIG9mIGFydCB3aW5kb3cgKG5vIENoaW5lc2UgcmFyaXR5IHdvcmQpXG4gICAgY29uc3QgcGlwcyA9IFJBUklUWV9QSVBTW2RlZi5yYXJpdHldO1xuICAgIGNvbnN0IHBpcEdmeCA9IHNjZW5lLmFkZC5ncmFwaGljcygpO1xuICAgIGNvbnN0IHBpcFIgPSBNYXRoLm1heCgyLCBNYXRoLnJvdW5kKGNhcmRXICogMC4wMzIpKTtcbiAgICBjb25zdCBwaXBHYXAgPSBwaXBSICogMiArIDI7XG4gICAgY29uc3QgcmlnaHRYID0gaGFsZlcgLSBhcnRQYWRYIC0gNCAtIHBpcFI7XG4gICAgY29uc3QgcGlwWSA9IGFydFRvcCArIDUgKyBwaXBSO1xuICAgIGZvciAobGV0IHAgPSAwOyBwIDwgcGlwczsgcCsrKSB7XG4gICAgICBjb25zdCBweCA9IHJpZ2h0WCAtIHAgKiBwaXBHYXA7XG4gICAgICBwaXBHZnguZmlsbFN0eWxlKDB4MDcwOTE0LCAwLjkpO1xuICAgICAgcGlwR2Z4LmZpbGxDaXJjbGUocHgsIHBpcFksIHBpcFIgKyAxLjIpO1xuICAgICAgcGlwR2Z4LmZpbGxTdHlsZShyaW1Db2xvciwgMSk7XG4gICAgICBwaXBHZnguZmlsbENpcmNsZShweCwgcGlwWSwgcGlwUik7XG4gICAgfVxuICAgIGNvbnRhaW5lci5hZGQocGlwR2Z4KTtcbiAgfVxuXG4gIGNvbnRhaW5lci5zZXRTaXplKGNhcmRXLCBjYXJkSCk7XG4gIHJldHVybiBjb250YWluZXI7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgSGFuZEljb25JZCB9IGZyb20gJy4vdHlwZXMnO1xuXG4vLyBVbmlmaWVkIG5lb24tY2FzaW5vIHBpeGVsLWFydCBwYWxldHRlIG1hdGNoaW5nIHRoZSBjYXNpbm8gdGFibGUgYWVzdGhldGljXG5jb25zdCBQQUxFVFRFID0ge1xuICBPVVRMSU5FOiAnIzA3MDkxNCcsXG4gIERBUktfQkc6ICcjMTExNjJiJyxcbiAgQ0FSRF9GQUNFOiAnI2ZmZjhlNycsXG4gIENBUkRfU0hBREU6ICcjZDdkZmVmJyxcbiAgQ0FSRF9FREdFOiAnIzIzMmM0ZCcsXG4gIFBJTks6ICcjZmY0ZDllJyxcbiAgUElOS19EQVJLOiAnI2IzMTk2NCcsXG4gIFBJTktfSEk6ICcjZmY5ZWM5JyxcbiAgQ1lBTjogJyMwMGYwZmYnLFxuICBDWUFOX0RBUks6ICcjMDA4ZmEzJyxcbiAgQ1lBTl9ISTogJyM5ZWZhZmYnLFxuICBHT0xEOiAnI2ZmZDcwMCcsXG4gIEdPTERfREFSSzogJyNiODdkMDAnLFxuICBHT0xEX0hJOiAnI2ZmZjZiMCcsXG4gIFdISVRFOiAnI2ZmZmZmZicsXG59IGFzIGNvbnN0O1xuXG5jb25zdCBHUklEX1NJWkUgPSAzMjtcbmNvbnN0IFBJWEVMX1NDQUxFID0gNDsgLy8gMzJ4MzIgLT4gMTI4eDEyOCBjcmlzcCBIaURQSSBjYW52YXMgdGV4dHVyZVxuXG5leHBvcnQgY29uc3QgQUxMX0hBTkRfSUNPTl9JRFM6IEhhbmRJY29uSWRbXSA9IFtcbiAgJ3JveWFsX2ZsdXNoJyxcbiAgJ3N0cmFpZ2h0X2ZsdXNoJyxcbiAgJ2ZvdXJfb2ZfYV9raW5kJyxcbiAgJ2Z1bGxfaG91c2UnLFxuICAnZmx1c2gnLFxuICAnc3RyYWlnaHQnLFxuICAndGhyZWVfb2ZfYV9raW5kJyxcbiAgJ3R3b19wYWlyJyxcbiAgJ29uZV9wYWlyJyxcbiAgJ2hpZ2hfY2FyZCcsXG5dO1xuXG5leHBvcnQgZnVuY3Rpb24gaGFuZEljb25UZXh0dXJlS2V5KGlkOiBIYW5kSWNvbklkKTogc3RyaW5nIHtcbiAgcmV0dXJuIGBoYW5kX2ljb25fJHtpZH1gO1xufVxuXG5jbGFzcyBQaXhlbENhbnZhcyB7XG4gIHByaXZhdGUgY2VsbHM6IEFycmF5PHN0cmluZyB8IG51bGw+O1xuXG4gIGNvbnN0cnVjdG9yKHB1YmxpYyByZWFkb25seSBzaXplID0gR1JJRF9TSVpFKSB7XG4gICAgdGhpcy5jZWxscyA9IG5ldyBBcnJheTxzdHJpbmcgfCBudWxsPihzaXplICogc2l6ZSkuZmlsbChudWxsKTtcbiAgfVxuXG4gIHB4KHg6IG51bWJlciwgeTogbnVtYmVyLCBjb2xvcjogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgaXggPSBNYXRoLnJvdW5kKHgpO1xuICAgIGNvbnN0IGl5ID0gTWF0aC5yb3VuZCh5KTtcbiAgICBpZiAoaXggPCAwIHx8IGl5IDwgMCB8fCBpeCA+PSB0aGlzLnNpemUgfHwgaXkgPj0gdGhpcy5zaXplKSByZXR1cm47XG4gICAgdGhpcy5jZWxsc1tpeSAqIHRoaXMuc2l6ZSArIGl4XSA9IGNvbG9yO1xuICB9XG5cbiAgZ2V0KHg6IG51bWJlciwgeTogbnVtYmVyKTogc3RyaW5nIHwgbnVsbCB7XG4gICAgaWYgKHggPCAwIHx8IHkgPCAwIHx8IHggPj0gdGhpcy5zaXplIHx8IHkgPj0gdGhpcy5zaXplKSByZXR1cm4gbnVsbDtcbiAgICByZXR1cm4gdGhpcy5jZWxsc1t5ICogdGhpcy5zaXplICsgeF07XG4gIH1cblxuICByZWN0KHg6IG51bWJlciwgeTogbnVtYmVyLCB3OiBudW1iZXIsIGg6IG51bWJlciwgY29sb3I6IHN0cmluZyk6IHZvaWQge1xuICAgIGZvciAobGV0IGR5ID0gMDsgZHkgPCBoOyBkeSsrKSB7XG4gICAgICBmb3IgKGxldCBkeCA9IDA7IGR4IDwgdzsgZHgrKykge1xuICAgICAgICB0aGlzLnB4KHggKyBkeCwgeSArIGR5LCBjb2xvcik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgbGluZSh4MDogbnVtYmVyLCB5MDogbnVtYmVyLCB4MTogbnVtYmVyLCB5MTogbnVtYmVyLCBjb2xvcjogc3RyaW5nKTogdm9pZCB7XG4gICAgbGV0IGN4ID0gTWF0aC5yb3VuZCh4MCk7XG4gICAgbGV0IGN5ID0gTWF0aC5yb3VuZCh5MCk7XG4gICAgY29uc3QgdHggPSBNYXRoLnJvdW5kKHgxKTtcbiAgICBjb25zdCB0eSA9IE1hdGgucm91bmQoeTEpO1xuICAgIGNvbnN0IGR4ID0gTWF0aC5hYnModHggLSBjeCk7XG4gICAgY29uc3QgZHkgPSBNYXRoLmFicyh0eSAtIGN5KTtcbiAgICBjb25zdCBzeCA9IGN4IDwgdHggPyAxIDogLTE7XG4gICAgY29uc3Qgc3kgPSBjeSA8IHR5ID8gMSA6IC0xO1xuICAgIGxldCBlcnIgPSBkeCAtIGR5O1xuICAgIHdoaWxlICh0cnVlKSB7XG4gICAgICB0aGlzLnB4KGN4LCBjeSwgY29sb3IpO1xuICAgICAgaWYgKGN4ID09PSB0eCAmJiBjeSA9PT0gdHkpIGJyZWFrO1xuICAgICAgY29uc3QgZTIgPSAyICogZXJyO1xuICAgICAgaWYgKGUyID4gLWR5KSB7XG4gICAgICAgIGVyciAtPSBkeTtcbiAgICAgICAgY3ggKz0gc3g7XG4gICAgICB9XG4gICAgICBpZiAoZTIgPCBkeCkge1xuICAgICAgICBlcnIgKz0gZHg7XG4gICAgICAgIGN5ICs9IHN5O1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIC8qKlxuICAgKiBEcmF3cyBhIGNyaXNwIHBpeGVsLWFydCBtaW5pIHBsYXlpbmcgY2FyZCB3aXRoIGRhcmsgb3V0bGluZSwgaXZvcnkgZmFjZSxcbiAgICogYm90dG9tLXJpZ2h0IHNoYWRpbmcsIGFuZCBvcHRpb25hbCBuZW9uIHRyaW0gJiBjZW50ZXIgcGlwLlxuICAgKi9cbiAgY2FyZChcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICAgb3B0czoge1xuICAgICAgdHJpbT86IHN0cmluZztcbiAgICAgIGZhY2U/OiBzdHJpbmc7XG4gICAgICBzaGFkZT86IHN0cmluZztcbiAgICAgIHBpcD86ICdoZWFydCcgfCAnZGlhbW9uZCcgfCAnc3BhZGUnIHwgJ2RvdCcgfCAnYWNlJyB8ICdub25lJztcbiAgICAgIHBpcENvbG9yPzogc3RyaW5nO1xuICAgICAgcGlwRGFyaz86IHN0cmluZztcbiAgICB9ID0ge31cbiAgKTogdm9pZCB7XG4gICAgY29uc3QgZmFjZSA9IG9wdHMuZmFjZSA/PyBQQUxFVFRFLkNBUkRfRkFDRTtcbiAgICBjb25zdCBzaGFkZSA9IG9wdHMuc2hhZGUgPz8gUEFMRVRURS5DQVJEX1NIQURFO1xuXG4gICAgLy8gRGFyayBvdXRlciBvdXRsaW5lIChyb3VuZGVkIDFweCBwaXhlbCBjb3JuZXJzKVxuICAgIGZvciAobGV0IGR5ID0gMDsgZHkgPCBoOyBkeSsrKSB7XG4gICAgICBmb3IgKGxldCBkeCA9IDA7IGR4IDwgdzsgZHgrKykge1xuICAgICAgICBjb25zdCBpc0Nvcm5lciA9IChkeCA9PT0gMCB8fCBkeCA9PT0gdyAtIDEpICYmIChkeSA9PT0gMCB8fCBkeSA9PT0gaCAtIDEpO1xuICAgICAgICBpZiAoaXNDb3JuZXIpIGNvbnRpbnVlO1xuICAgICAgICBjb25zdCBpc0VkZ2UgPSBkeCA9PT0gMCB8fCBkeCA9PT0gdyAtIDEgfHwgZHkgPT09IDAgfHwgZHkgPT09IGggLSAxO1xuICAgICAgICBpZiAoaXNFZGdlKSB7XG4gICAgICAgICAgdGhpcy5weCh4ICsgZHgsIHkgKyBkeSwgUEFMRVRURS5PVVRMSU5FKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLnB4KHggKyBkeCwgeSArIGR5LCBmYWNlKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFN1YnRsZSBpbm5lciBzaGFkaW5nIG9uIGJvdHRvbSAmIHJpZ2h0XG4gICAgZm9yIChsZXQgZHggPSAxOyBkeCA8IHcgLSAxOyBkeCsrKSB7XG4gICAgICB0aGlzLnB4KHggKyBkeCwgeSArIGggLSAyLCBzaGFkZSk7XG4gICAgfVxuICAgIGZvciAobGV0IGR5ID0gMjsgZHkgPCBoIC0gMTsgZHkrKykge1xuICAgICAgdGhpcy5weCh4ICsgdyAtIDIsIHkgKyBkeSwgc2hhZGUpO1xuICAgIH1cblxuICAgIC8vIE9wdGlvbmFsIG5lb24gaW5uZXIgdHJpbSBhbG9uZyB0b3AgYmFyIG9yIGJvcmRlclxuICAgIGlmIChvcHRzLnRyaW0pIHtcbiAgICAgIGZvciAobGV0IGR4ID0gMTsgZHggPCB3IC0gMTsgZHgrKykge1xuICAgICAgICB0aGlzLnB4KHggKyBkeCwgeSArIDEsIG9wdHMudHJpbSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgY29uc3QgY3ggPSBNYXRoLmZsb29yKHggKyB3IC8gMik7XG4gICAgY29uc3QgY3kgPSBNYXRoLmZsb29yKHkgKyBoIC8gMik7XG4gICAgY29uc3QgcGlwQ29sID0gb3B0cy5waXBDb2xvciA/PyBQQUxFVFRFLlBJTks7XG4gICAgY29uc3QgcGlwRGFyayA9IG9wdHMucGlwRGFyayA/PyBQQUxFVFRFLlBJTktfREFSSztcblxuICAgIGlmIChvcHRzLnBpcCA9PT0gJ2RpYW1vbmQnKSB7XG4gICAgICB0aGlzLnB4KGN4LCBjeSAtIDIsIHBpcENvbCk7XG4gICAgICB0aGlzLnJlY3QoY3ggLSAxLCBjeSAtIDEsIDMsIDEsIHBpcENvbCk7XG4gICAgICB0aGlzLnJlY3QoY3ggLSAyLCBjeSwgNSwgMSwgcGlwQ29sKTtcbiAgICAgIHRoaXMucmVjdChjeCAtIDEsIGN5ICsgMSwgMywgMSwgcGlwRGFyayk7XG4gICAgICB0aGlzLnB4KGN4LCBjeSArIDIsIHBpcERhcmspO1xuICAgICAgdGhpcy5weChjeCAtIDEsIGN5IC0gMSwgUEFMRVRURS5XSElURSk7XG4gICAgfSBlbHNlIGlmIChvcHRzLnBpcCA9PT0gJ2hlYXJ0Jykge1xuICAgICAgdGhpcy5weChjeCAtIDEsIGN5IC0gMSwgcGlwQ29sKTtcbiAgICAgIHRoaXMucHgoY3ggKyAxLCBjeSAtIDEsIHBpcENvbCk7XG4gICAgICB0aGlzLnJlY3QoY3ggLSAyLCBjeSwgNSwgMSwgcGlwQ29sKTtcbiAgICAgIHRoaXMucmVjdChjeCAtIDEsIGN5ICsgMSwgMywgMSwgcGlwRGFyayk7XG4gICAgICB0aGlzLnB4KGN4LCBjeSArIDIsIHBpcERhcmspO1xuICAgICAgdGhpcy5weChjeCAtIDEsIGN5IC0gMSwgUEFMRVRURS5QSU5LX0hJKTtcbiAgICB9IGVsc2UgaWYgKG9wdHMucGlwID09PSAnc3BhZGUnKSB7XG4gICAgICB0aGlzLnB4KGN4LCBjeSAtIDIsIHBpcENvbCk7XG4gICAgICB0aGlzLnJlY3QoY3ggLSAxLCBjeSAtIDEsIDMsIDEsIHBpcENvbCk7XG4gICAgICB0aGlzLnJlY3QoY3ggLSAyLCBjeSwgNSwgMSwgcGlwQ29sKTtcbiAgICAgIHRoaXMucHgoY3gsIGN5ICsgMSwgcGlwRGFyayk7XG4gICAgICB0aGlzLnJlY3QoY3ggLSAxLCBjeSArIDIsIDMsIDEsIHBpcERhcmspO1xuICAgIH0gZWxzZSBpZiAob3B0cy5waXAgPT09ICdkb3QnKSB7XG4gICAgICB0aGlzLnJlY3QoY3ggLSAxLCBjeSAtIDEsIDMsIDMsIHBpcENvbCk7XG4gICAgICB0aGlzLnB4KGN4ICsgMSwgY3kgKyAxLCBwaXBEYXJrKTtcbiAgICAgIHRoaXMucHgoY3ggLSAxLCBjeSAtIDEsIFBBTEVUVEUuV0hJVEUpO1xuICAgIH0gZWxzZSBpZiAob3B0cy5waXAgPT09ICdhY2UnKSB7XG4gICAgICAvLyBDcmlzcCA1eDUgcGl4ZWwgJ0EnXG4gICAgICB0aGlzLnJlY3QoY3ggLSAxLCBjeSAtIDMsIDMsIDEsIHBpcENvbCk7XG4gICAgICB0aGlzLnB4KGN4IC0gMiwgY3kgLSAyLCBwaXBDb2wpO1xuICAgICAgdGhpcy5weChjeCArIDIsIGN5IC0gMiwgcGlwQ29sKTtcbiAgICAgIHRoaXMucmVjdChjeCAtIDIsIGN5IC0gMSwgNSwgMSwgcGlwQ29sKTtcbiAgICAgIHRoaXMucHgoY3ggLSAyLCBjeSwgcGlwRGFyayk7XG4gICAgICB0aGlzLnB4KGN4ICsgMiwgY3ksIHBpcERhcmspO1xuICAgICAgdGhpcy5weChjeCAtIDIsIGN5ICsgMSwgcGlwRGFyayk7XG4gICAgICB0aGlzLnB4KGN4ICsgMiwgY3kgKyAxLCBwaXBEYXJrKTtcbiAgICB9XG4gIH1cblxuICAvKiogTGFyZ2UgMTF4MTAgcGl4ZWwgaGVhcnQgZW1ibGVtIHdpdGggZGFyayBvdXRsaW5lICovXG4gIGJpZ0hlYXJ0KGN4OiBudW1iZXIsIGN5OiBudW1iZXIsIGZpbGwgPSBQQUxFVFRFLlBJTkssIGRhcmsgPSBQQUxFVFRFLlBJTktfREFSSywgaGkgPSBQQUxFVFRFLlBJTktfSEkpOiB2b2lkIHtcbiAgICBjb25zdCBwYXR0ZXJuID0gW1xuICAgICAgJyAgT09PIE9PTyAgJyxcbiAgICAgICcgT1BQUE9wcFBPICcsXG4gICAgICAnT1BoaFBQUHBwUE8nLFxuICAgICAgJ09QaFBQUFBwcFBPJyxcbiAgICAgICdPUFBQUFBwcHBQTycsXG4gICAgICAnIE9QUFBQcHBQTyAnLFxuICAgICAgJyAgT1BQUHBwTyAgJyxcbiAgICAgICcgICBPUHBwTyAgICcsXG4gICAgICAnICAgIE9wTyAgICAnLFxuICAgICAgJyAgICAgTyAgICAgJyxcbiAgICBdO1xuICAgIGNvbnN0IG94ID0gTWF0aC5mbG9vcihjeCAtIDUpO1xuICAgIGNvbnN0IG95ID0gTWF0aC5mbG9vcihjeSAtIDUpO1xuICAgIHBhdHRlcm4uZm9yRWFjaCgocm93LCByKSA9PiB7XG4gICAgICBmb3IgKGxldCBjID0gMDsgYyA8IHJvdy5sZW5ndGg7IGMrKykge1xuICAgICAgICBjb25zdCBjaCA9IHJvd1tjXTtcbiAgICAgICAgaWYgKGNoID09PSAnTycpIHRoaXMucHgob3ggKyBjLCBveSArIHIsIFBBTEVUVEUuT1VUTElORSk7XG4gICAgICAgIGVsc2UgaWYgKGNoID09PSAnUCcpIHRoaXMucHgob3ggKyBjLCBveSArIHIsIGZpbGwpO1xuICAgICAgICBlbHNlIGlmIChjaCA9PT0gJ3AnKSB0aGlzLnB4KG94ICsgYywgb3kgKyByLCBkYXJrKTtcbiAgICAgICAgZWxzZSBpZiAoY2ggPT09ICdoJykgdGhpcy5weChveCArIGMsIG95ICsgciwgaGkpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgLyoqIExhcmdlIDExeDExIHBpeGVsIHNwYWRlIGVtYmxlbSB3aXRoIGRhcmsgb3V0bGluZSAqL1xuICBiaWdTcGFkZShjeDogbnVtYmVyLCBjeTogbnVtYmVyLCBmaWxsID0gUEFMRVRURS5DWUFOLCBkYXJrID0gUEFMRVRURS5DWUFOX0RBUkssIGhpID0gUEFMRVRURS5DWUFOX0hJKTogdm9pZCB7XG4gICAgY29uc3QgcGF0dGVybiA9IFtcbiAgICAgICcgICAgIE8gICAgICcsXG4gICAgICAnICAgIE9DTyAgICAnLFxuICAgICAgJyAgIE9DaENPICAgJyxcbiAgICAgICcgIE9DaENDY08gICcsXG4gICAgICAnIE9DQ2hDQ0NjTyAnLFxuICAgICAgJ09DQ0NDQ0NDY2NPJyxcbiAgICAgICdPQ0NDQ0NDQ2NjTycsXG4gICAgICAnIE9DQ09jQ2NjTyAnLFxuICAgICAgJyAgT09PY09PTyAgJyxcbiAgICAgICcgICBPQ2NjTyAgICcsXG4gICAgICAnICBPT09PT09PICAnLFxuICAgIF07XG4gICAgY29uc3Qgb3ggPSBNYXRoLmZsb29yKGN4IC0gNSk7XG4gICAgY29uc3Qgb3kgPSBNYXRoLmZsb29yKGN5IC0gNSk7XG4gICAgcGF0dGVybi5mb3JFYWNoKChyb3csIHIpID0+IHtcbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgcm93Lmxlbmd0aDsgYysrKSB7XG4gICAgICAgIGNvbnN0IGNoID0gcm93W2NdO1xuICAgICAgICBpZiAoY2ggPT09ICdPJykgdGhpcy5weChveCArIGMsIG95ICsgciwgUEFMRVRURS5PVVRMSU5FKTtcbiAgICAgICAgZWxzZSBpZiAoY2ggPT09ICdDJykgdGhpcy5weChveCArIGMsIG95ICsgciwgZmlsbCk7XG4gICAgICAgIGVsc2UgaWYgKGNoID09PSAnYycpIHRoaXMucHgob3ggKyBjLCBveSArIHIsIGRhcmspO1xuICAgICAgICBlbHNlIGlmIChjaCA9PT0gJ2gnKSB0aGlzLnB4KG94ICsgYywgb3kgKyByLCBoaSk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICAvKiogQ3Jpc3AgMTV4OSBwaXhlbCByb3lhbCBnb2xkZW4gY3Jvd24gd2l0aCBuZW9uIHBpbmsgJiBjeWFuIGpld2VscyAqL1xuICBjcm93bihjeDogbnVtYmVyLCBjeTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgcGF0dGVybiA9IFtcbiAgICAgICcgICAgICAgTyAgICAgICAnLFxuICAgICAgJyBPICAgIE9HTyAgICBPICcsXG4gICAgICAnT0dPICBPR2hHTyAgT0dPJyxcbiAgICAgICdPR0dPT0dHaEdHT09HR08nLFxuICAgICAgJ09HaEdHR0dHR0dHR2dHTycsXG4gICAgICAnT0dHQ1BHR1BHR0NHZ0dPJyxcbiAgICAgICdPR2dHR0dHR0dHR0dnR08nLFxuICAgICAgJ09nZ2dnZ2dnZ2dnZ2dnTycsXG4gICAgICAnIE9PT09PT09PT09PT08gJyxcbiAgICBdO1xuICAgIGNvbnN0IG94ID0gTWF0aC5mbG9vcihjeCAtIDcpO1xuICAgIGNvbnN0IG95ID0gTWF0aC5mbG9vcihjeSAtIDQpO1xuICAgIHBhdHRlcm4uZm9yRWFjaCgocm93LCByKSA9PiB7XG4gICAgICBmb3IgKGxldCBjID0gMDsgYyA8IHJvdy5sZW5ndGg7IGMrKykge1xuICAgICAgICBjb25zdCBjaCA9IHJvd1tjXTtcbiAgICAgICAgaWYgKGNoID09PSAnTycpIHRoaXMucHgob3ggKyBjLCBveSArIHIsIFBBTEVUVEUuT1VUTElORSk7XG4gICAgICAgIGVsc2UgaWYgKGNoID09PSAnRycpIHRoaXMucHgob3ggKyBjLCBveSArIHIsIFBBTEVUVEUuR09MRCk7XG4gICAgICAgIGVsc2UgaWYgKGNoID09PSAnZycpIHRoaXMucHgob3ggKyBjLCBveSArIHIsIFBBTEVUVEUuR09MRF9EQVJLKTtcbiAgICAgICAgZWxzZSBpZiAoY2ggPT09ICdoJykgdGhpcy5weChveCArIGMsIG95ICsgciwgUEFMRVRURS5HT0xEX0hJKTtcbiAgICAgICAgZWxzZSBpZiAoY2ggPT09ICdQJykgdGhpcy5weChveCArIGMsIG95ICsgciwgUEFMRVRURS5QSU5LKTtcbiAgICAgICAgZWxzZSBpZiAoY2ggPT09ICdDJykgdGhpcy5weChveCArIGMsIG95ICsgciwgUEFMRVRURS5DWUFOKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIC8qKiA1eDUgbmVvbiBjcm9zcyBzcGFya2xlICovXG4gIHNwYXJrbGUoY3g6IG51bWJlciwgY3k6IG51bWJlciwgY29sb3I6IHN0cmluZywgY29yZSA9IFBBTEVUVEUuV0hJVEUpOiB2b2lkIHtcbiAgICB0aGlzLnB4KGN4LCBjeSAtIDIsIGNvbG9yKTtcbiAgICB0aGlzLnB4KGN4LCBjeSAtIDEsIGNvbG9yKTtcbiAgICB0aGlzLnB4KGN4LCBjeSArIDEsIGNvbG9yKTtcbiAgICB0aGlzLnB4KGN4LCBjeSArIDIsIGNvbG9yKTtcbiAgICB0aGlzLnB4KGN4IC0gMiwgY3ksIGNvbG9yKTtcbiAgICB0aGlzLnB4KGN4IC0gMSwgY3ksIGNvbG9yKTtcbiAgICB0aGlzLnB4KGN4ICsgMSwgY3ksIGNvbG9yKTtcbiAgICB0aGlzLnB4KGN4ICsgMiwgY3ksIGNvbG9yKTtcbiAgICB0aGlzLnB4KGN4LCBjeSwgY29yZSk7XG4gIH1cblxuICAvKiogM3gzIG1pbmkgc3BhcmtsZSAqL1xuICBtaW5pU3BhcmtsZShjeDogbnVtYmVyLCBjeTogbnVtYmVyLCBjb2xvcjogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5weChjeCwgY3kgLSAxLCBjb2xvcik7XG4gICAgdGhpcy5weChjeCwgY3kgKyAxLCBjb2xvcik7XG4gICAgdGhpcy5weChjeCAtIDEsIGN5LCBjb2xvcik7XG4gICAgdGhpcy5weChjeCArIDEsIGN5LCBjb2xvcik7XG4gICAgdGhpcy5weChjeCwgY3ksIFBBTEVUVEUuV0hJVEUpO1xuICB9XG5cbiAgLyoqIERyYXdzIGEgc3VidGxlIGRhcmsgbmVvbiBjYXNpbm8gYmFja3BsYXRlIHJpbmcgYmVoaW5kIGljb25zIHNvIHRoZXkgc3RheSBjcmlzcCBvbiBhbnkgc3VyZmFjZSAqL1xuICBuZW9uSGFsbyhjeDogbnVtYmVyLCBjeTogbnVtYmVyLCByeDogbnVtYmVyLCByeTogbnVtYmVyLCBjb2xvcjogc3RyaW5nKTogdm9pZCB7XG4gICAgZm9yIChsZXQgeSA9IDE7IHkgPCB0aGlzLnNpemUgLSAxOyB5KyspIHtcbiAgICAgIGZvciAobGV0IHggPSAxOyB4IDwgdGhpcy5zaXplIC0gMTsgeCsrKSB7XG4gICAgICAgIGNvbnN0IG54ID0gKHggLSBjeCkgLyByeDtcbiAgICAgICAgY29uc3QgbnkgPSAoeSAtIGN5KSAvIHJ5O1xuICAgICAgICBjb25zdCBkID0gbnggKiBueCArIG55ICogbnk7XG4gICAgICAgIGlmIChkIDw9IDEuMCAmJiBkID49IDAuNzIpIHtcbiAgICAgICAgICBpZiAoIXRoaXMuZ2V0KHgsIHkpKSB0aGlzLnB4KHgsIHksIGNvbG9yKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIC8qKiBFbnN1cmVzIGV2ZXJ5IG5vbi1lbXB0eSBwaXhlbCBjbHVzdGVyIGlzIGNsZWFubHkgd3JhcHBlZCBpbiBhIDFweCBkYXJrIG91dGxpbmUgKi9cbiAgYWRkU2lsaG91ZXR0ZU91dGxpbmUob3V0bGluZUNvbG9yID0gUEFMRVRURS5PVVRMSU5FKTogdm9pZCB7XG4gICAgY29uc3QgdG9PdXRsaW5lOiBBcnJheTxbbnVtYmVyLCBudW1iZXJdPiA9IFtdO1xuICAgIGNvbnN0IGRpcnMgPSBbXG4gICAgICBbLTEsIDBdLFxuICAgICAgWzEsIDBdLFxuICAgICAgWzAsIC0xXSxcbiAgICAgIFswLCAxXSxcbiAgICBdO1xuICAgIGZvciAobGV0IHkgPSAwOyB5IDwgdGhpcy5zaXplOyB5KyspIHtcbiAgICAgIGZvciAobGV0IHggPSAwOyB4IDwgdGhpcy5zaXplOyB4KyspIHtcbiAgICAgICAgaWYgKHRoaXMuZ2V0KHgsIHkpICE9PSBudWxsKSBjb250aW51ZTtcbiAgICAgICAgZm9yIChjb25zdCBbZHgsIGR5XSBvZiBkaXJzKSB7XG4gICAgICAgICAgY29uc3QgbmIgPSB0aGlzLmdldCh4ICsgZHgsIHkgKyBkeSk7XG4gICAgICAgICAgaWYgKG5iICE9PSBudWxsICYmIG5iICE9PSBvdXRsaW5lQ29sb3IpIHtcbiAgICAgICAgICAgIHRvT3V0bGluZS5wdXNoKFt4LCB5XSk7XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gICAgZm9yIChjb25zdCBbeCwgeV0gb2YgdG9PdXRsaW5lKSB7XG4gICAgICB0aGlzLnB4KHgsIHksIG91dGxpbmVDb2xvcik7XG4gICAgfVxuICB9XG5cbiAgdG9DYW52YXMoc2NhbGUgPSBQSVhFTF9TQ0FMRSk6IEhUTUxDYW52YXNFbGVtZW50IHtcbiAgICBjb25zdCBjYW52YXMgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdjYW52YXMnKTtcbiAgICBjYW52YXMud2lkdGggPSB0aGlzLnNpemUgKiBzY2FsZTtcbiAgICBjYW52YXMuaGVpZ2h0ID0gdGhpcy5zaXplICogc2NhbGU7XG4gICAgY29uc3QgY3R4ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjdHgpIHJldHVybiBjYW52YXM7XG4gICAgY3R4LmltYWdlU21vb3RoaW5nRW5hYmxlZCA9IGZhbHNlO1xuICAgIGN0eC5jbGVhclJlY3QoMCwgMCwgY2FudmFzLndpZHRoLCBjYW52YXMuaGVpZ2h0KTtcblxuICAgIGZvciAobGV0IHkgPSAwOyB5IDwgdGhpcy5zaXplOyB5KyspIHtcbiAgICAgIGZvciAobGV0IHggPSAwOyB4IDwgdGhpcy5zaXplOyB4KyspIHtcbiAgICAgICAgY29uc3QgY29sID0gdGhpcy5jZWxsc1t5ICogdGhpcy5zaXplICsgeF07XG4gICAgICAgIGlmICghY29sKSBjb250aW51ZTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGNvbDtcbiAgICAgICAgY3R4LmZpbGxSZWN0KHggKiBzY2FsZSwgeSAqIHNjYWxlLCBzY2FsZSwgc2NhbGUpO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gY2FudmFzO1xuICB9XG59XG5cbmZ1bmN0aW9uIGJ1aWxkSGFuZEljb25HcmlkKGlkOiBIYW5kSWNvbklkKTogUGl4ZWxDYW52YXMge1xuICBjb25zdCBnID0gbmV3IFBpeGVsQ2FudmFzKEdSSURfU0laRSk7XG5cbiAgc3dpdGNoIChpZCkge1xuICAgIGNhc2UgJ2hpZ2hfY2FyZCc6IHtcbiAgICAgIC8vIFNpbmdsZSBwcm9taW5lbnQgQWNlIGNhcmQgd2l0aCBnb2xkIHRyaW0sIGN5YW4gJ0EnICYgZ29sZCBzcGFya2xlXG4gICAgICBnLmNhcmQoOCwgNSwgMTYsIDIyLCB7XG4gICAgICAgIHRyaW06IFBBTEVUVEUuQ1lBTixcbiAgICAgICAgcGlwOiAnYWNlJyxcbiAgICAgICAgcGlwQ29sb3I6IFBBTEVUVEUuR09MRCxcbiAgICAgICAgcGlwRGFyazogUEFMRVRURS5HT0xEX0RBUkssXG4gICAgICB9KTtcbiAgICAgIC8vIFNtYWxsIGN5YW4gY29ybmVyIHBpcCBhdCB0b3AtbGVmdCAmIGJvdHRvbS1yaWdodCBpbnNpZGUgY2FyZFxuICAgICAgZy5yZWN0KDEwLCA4LCAyLCAyLCBQQUxFVFRFLkNZQU4pO1xuICAgICAgZy5yZWN0KDIwLCAyMiwgMiwgMiwgUEFMRVRURS5DWUFOKTtcbiAgICAgIGcuc3BhcmtsZSgyNSwgNywgUEFMRVRURS5HT0xEKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ29uZV9wYWlyJzoge1xuICAgICAgLy8gVHdvIG1hdGNoaW5nIG92ZXJsYXBwaW5nIGNhcmRzIHdpdGggZ2xvd2luZyBuZW9uLXBpbmsgaGVhcnRzICYgZ29sZCBsaW5rIGdsZWFtXG4gICAgICBnLmNhcmQoNCwgNywgMTMsIDE5LCB7XG4gICAgICAgIHRyaW06IFBBTEVUVEUuUElOSyxcbiAgICAgICAgcGlwOiAnaGVhcnQnLFxuICAgICAgICBwaXBDb2xvcjogUEFMRVRURS5QSU5LLFxuICAgICAgICBwaXBEYXJrOiBQQUxFVFRFLlBJTktfREFSSyxcbiAgICAgIH0pO1xuICAgICAgZy5jYXJkKDE1LCA2LCAxMywgMTksIHtcbiAgICAgICAgdHJpbTogUEFMRVRURS5QSU5LLFxuICAgICAgICBwaXA6ICdoZWFydCcsXG4gICAgICAgIHBpcENvbG9yOiBQQUxFVFRFLlBJTkssXG4gICAgICAgIHBpcERhcms6IFBBTEVUVEUuUElOS19EQVJLLFxuICAgICAgfSk7XG4gICAgICAvLyBHb2xkZW4gcGFpciBpbmRpY2F0b3IgZ2xlYW0gYXQgdG9wIGNlbnRlclxuICAgICAgZy5zcGFya2xlKDE2LCA0LCBQQUxFVFRFLkdPTEQpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAndHdvX3BhaXInOiB7XG4gICAgICAvLyBMZWZ0IHBhaXIgKG5lb24gY3lhbikgKyBSaWdodCBwYWlyIChuZW9uIHBpbmspIGNsZWFybHkgZ3JvdXBlZCAyICsgMlxuICAgICAgLy8gTGVmdCBwYWlyXG4gICAgICBnLmNhcmQoMiwgOSwgMTAsIDE2LCB7XG4gICAgICAgIHRyaW06IFBBTEVUVEUuQ1lBTixcbiAgICAgICAgcGlwOiAnZGlhbW9uZCcsXG4gICAgICAgIHBpcENvbG9yOiBQQUxFVFRFLkNZQU4sXG4gICAgICAgIHBpcERhcms6IFBBTEVUVEUuQ1lBTl9EQVJLLFxuICAgICAgfSk7XG4gICAgICBnLmNhcmQoNywgNiwgMTAsIDE2LCB7XG4gICAgICAgIHRyaW06IFBBTEVUVEUuQ1lBTixcbiAgICAgICAgcGlwOiAnZGlhbW9uZCcsXG4gICAgICAgIHBpcENvbG9yOiBQQUxFVFRFLkNZQU4sXG4gICAgICAgIHBpcERhcms6IFBBTEVUVEUuQ1lBTl9EQVJLLFxuICAgICAgfSk7XG4gICAgICAvLyBSaWdodCBwYWlyXG4gICAgICBnLmNhcmQoMTYsIDEwLCAxMCwgMTYsIHtcbiAgICAgICAgdHJpbTogUEFMRVRURS5QSU5LLFxuICAgICAgICBwaXA6ICdoZWFydCcsXG4gICAgICAgIHBpcENvbG9yOiBQQUxFVFRFLlBJTkssXG4gICAgICAgIHBpcERhcms6IFBBTEVUVEUuUElOS19EQVJLLFxuICAgICAgfSk7XG4gICAgICBnLmNhcmQoMjEsIDcsIDEwLCAxNiwge1xuICAgICAgICB0cmltOiBQQUxFVFRFLlBJTkssXG4gICAgICAgIHBpcDogJ2hlYXJ0JyxcbiAgICAgICAgcGlwQ29sb3I6IFBBTEVUVEUuUElOSyxcbiAgICAgICAgcGlwRGFyazogUEFMRVRURS5QSU5LX0RBUkssXG4gICAgICB9KTtcbiAgICAgIGcubWluaVNwYXJrbGUoMTYsIDQsIFBBTEVUVEUuR09MRCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICd0aHJlZV9vZl9hX2tpbmQnOiB7XG4gICAgICAvLyBUaHJlZSBtYXRjaGluZyBmYW5uZWQgY2FyZHMgd2l0aCBnb2xkIHRyaW0gYW5kIG1hdGNoaW5nIHBpbmsgZGlhbW9uZHNcbiAgICAgIGcuY2FyZCgzLCA5LCAxMSwgMTcsIHtcbiAgICAgICAgdHJpbTogUEFMRVRURS5HT0xELFxuICAgICAgICBwaXA6ICdkaWFtb25kJyxcbiAgICAgICAgcGlwQ29sb3I6IFBBTEVUVEUuUElOSyxcbiAgICAgICAgcGlwRGFyazogUEFMRVRURS5QSU5LX0RBUkssXG4gICAgICB9KTtcbiAgICAgIGcuY2FyZCgxOCwgOSwgMTEsIDE3LCB7XG4gICAgICAgIHRyaW06IFBBTEVUVEUuR09MRCxcbiAgICAgICAgcGlwOiAnZGlhbW9uZCcsXG4gICAgICAgIHBpcENvbG9yOiBQQUxFVFRFLlBJTkssXG4gICAgICAgIHBpcERhcms6IFBBTEVUVEUuUElOS19EQVJLLFxuICAgICAgfSk7XG4gICAgICAvLyBDZW50ZXIgcmFpc2VkIGhlcm8gY2FyZFxuICAgICAgZy5jYXJkKDEwLCA2LCAxMiwgMTgsIHtcbiAgICAgICAgdHJpbTogUEFMRVRURS5HT0xELFxuICAgICAgICBwaXA6ICdkaWFtb25kJyxcbiAgICAgICAgcGlwQ29sb3I6IFBBTEVUVEUuUElOSyxcbiAgICAgICAgcGlwRGFyazogUEFMRVRURS5QSU5LX0RBUkssXG4gICAgICB9KTtcbiAgICAgIC8vIFRyaXBsZSBnb2xkIHN0YXJzIGFib3ZlXG4gICAgICBnLm1pbmlTcGFya2xlKDgsIDQsIFBBTEVUVEUuR09MRCk7XG4gICAgICBnLnNwYXJrbGUoMTYsIDMsIFBBTEVUVEUuR09MRCk7XG4gICAgICBnLm1pbmlTcGFya2xlKDI0LCA0LCBQQUxFVFRFLkdPTEQpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnc3RyYWlnaHQnOiB7XG4gICAgICAvLyA1IGFzY2VuZGluZyBzdGFpcmNhc2UgY2FyZHMgZnJvbSBib3R0b20tbGVmdCB0byB0b3AtcmlnaHQgKyBjeWFuIGFycm93IHN0cmVha1xuICAgICAgY29uc3QgdHJpbXMgPSBbUEFMRVRURS5DWUFOLCBQQUxFVFRFLkNZQU4sIFBBTEVUVEUuR09MRCwgUEFMRVRURS5QSU5LLCBQQUxFVFRFLlBJTktdO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCA1OyBpKyspIHtcbiAgICAgICAgY29uc3QgY3ggPSAyICsgaSAqIDU7XG4gICAgICAgIGNvbnN0IGN5ID0gMTMgLSBpICogMjtcbiAgICAgICAgZy5jYXJkKGN4LCBjeSwgOSwgMTQsIHtcbiAgICAgICAgICB0cmltOiB0cmltc1tpXSxcbiAgICAgICAgICBwaXA6ICdkb3QnLFxuICAgICAgICAgIHBpcENvbG9yOiB0cmltc1tpXSxcbiAgICAgICAgICBwaXBEYXJrOiBpIDwgMiA/IFBBTEVUVEUuQ1lBTl9EQVJLIDogaSA9PT0gMiA/IFBBTEVUVEUuR09MRF9EQVJLIDogUEFMRVRURS5QSU5LX0RBUkssXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgICAgLy8gQXNjZW5kaW5nIG5lb24tZ29sZCBhcnJvdyB1bmRlciB0aGUgc3RhaXJjYXNlXG4gICAgICBnLmxpbmUoNSwgMjgsIDI2LCAyMCwgUEFMRVRURS5HT0xEKTtcbiAgICAgIGcubGluZSg1LCAyNywgMjUsIDE5LCBQQUxFVFRFLkNZQU4pO1xuICAgICAgLy8gQXJyb3doZWFkXG4gICAgICBnLnJlY3QoMjQsIDE4LCAzLCAxLCBQQUxFVFRFLkdPTEQpO1xuICAgICAgZy5yZWN0KDI2LCAxOSwgMSwgMywgUEFMRVRURS5HT0xEKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ2ZsdXNoJzoge1xuICAgICAgLy8gNSBtYXRjaGluZy1zdWl0IGNhcmRzIGZhbm5lZCBpbiBuZW9uLXBpbmsgdGludCArIGJpZyBpY29uaWMgbmVvbi1waW5rIGhlYXJ0IGluIGZyb250XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDU7IGkrKykge1xuICAgICAgICBjb25zdCBjeCA9IDIgKyBpICogNC41O1xuICAgICAgICBjb25zdCBjeSA9IDYgKyBNYXRoLmFicyhpIC0gMikgKiAxLjU7XG4gICAgICAgIGcuY2FyZChNYXRoLnJvdW5kKGN4KSwgTWF0aC5yb3VuZChjeSksIDEwLCAxNiwge1xuICAgICAgICAgIHRyaW06IFBBTEVUVEUuUElOSyxcbiAgICAgICAgICBwaXA6ICdub25lJyxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgICAvLyBQcm9taW5lbnQgbmVvbi1waW5rIGhlYXJ0IGVtYmxlbSBjZW50ZXJlZCBpbiBmb3JlZ3JvdW5kXG4gICAgICBnLmJpZ0hlYXJ0KDE2LCAxNywgUEFMRVRURS5QSU5LLCBQQUxFVFRFLlBJTktfREFSSywgUEFMRVRURS5QSU5LX0hJKTtcbiAgICAgIGcubWluaVNwYXJrbGUoNiwgNSwgUEFMRVRURS5HT0xEKTtcbiAgICAgIGcubWluaVNwYXJrbGUoMjYsIDUsIFBBTEVUVEUuQ1lBTik7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdmdWxsX2hvdXNlJzoge1xuICAgICAgLy8gVG9wIHJvdzogMyBtYXRjaGluZyBnb2xkLXRyaW1tZWQgY2FyZHM7IGJvdHRvbSByb3c6IDIgbWF0Y2hpbmcgY3lhbi10cmltbWVkIGNhcmRzICgzICsgMilcbiAgICAgIC8vIEJhY2sgdHJpbyAoMylcbiAgICAgIGcuY2FyZCgzLCAzLCAxMCwgMTQsIHtcbiAgICAgICAgdHJpbTogUEFMRVRURS5HT0xELFxuICAgICAgICBwaXA6ICdkaWFtb25kJyxcbiAgICAgICAgcGlwQ29sb3I6IFBBTEVUVEUuR09MRCxcbiAgICAgICAgcGlwRGFyazogUEFMRVRURS5HT0xEX0RBUkssXG4gICAgICB9KTtcbiAgICAgIGcuY2FyZCgxOSwgMywgMTAsIDE0LCB7XG4gICAgICAgIHRyaW06IFBBTEVUVEUuR09MRCxcbiAgICAgICAgcGlwOiAnZGlhbW9uZCcsXG4gICAgICAgIHBpcENvbG9yOiBQQUxFVFRFLkdPTEQsXG4gICAgICAgIHBpcERhcms6IFBBTEVUVEUuR09MRF9EQVJLLFxuICAgICAgfSk7XG4gICAgICBnLmNhcmQoMTEsIDIsIDEwLCAxNCwge1xuICAgICAgICB0cmltOiBQQUxFVFRFLkdPTEQsXG4gICAgICAgIHBpcDogJ2RpYW1vbmQnLFxuICAgICAgICBwaXBDb2xvcjogUEFMRVRURS5HT0xELFxuICAgICAgICBwaXBEYXJrOiBQQUxFVFRFLkdPTERfREFSSyxcbiAgICAgIH0pO1xuICAgICAgLy8gRnJvbnQgcGFpciAoMilcbiAgICAgIGcuY2FyZCg2LCAxNCwgMTAsIDE1LCB7XG4gICAgICAgIHRyaW06IFBBTEVUVEUuQ1lBTixcbiAgICAgICAgcGlwOiAnaGVhcnQnLFxuICAgICAgICBwaXBDb2xvcjogUEFMRVRURS5QSU5LLFxuICAgICAgICBwaXBEYXJrOiBQQUxFVFRFLlBJTktfREFSSyxcbiAgICAgIH0pO1xuICAgICAgZy5jYXJkKDE2LCAxNCwgMTAsIDE1LCB7XG4gICAgICAgIHRyaW06IFBBTEVUVEUuQ1lBTixcbiAgICAgICAgcGlwOiAnaGVhcnQnLFxuICAgICAgICBwaXBDb2xvcjogUEFMRVRURS5QSU5LLFxuICAgICAgICBwaXBEYXJrOiBQQUxFVFRFLlBJTktfREFSSyxcbiAgICAgIH0pO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnZm91cl9vZl9hX2tpbmQnOiB7XG4gICAgICAvLyBOZW9uIHN0YXJidXJzdCBiZWhpbmQgNCBtYXRjaGluZyBjYXJkc1xuICAgICAgZy5uZW9uSGFsbygxNiwgMTYsIDE0LCAxMiwgUEFMRVRURS5DWUFOX0RBUkspO1xuICAgICAgLy8gNCBpZGVudGljYWwgY2FyZHMgZmFubmVkIGNsZWFubHkgYWNyb3NzIHdpZHRoXG4gICAgICBjb25zdCB4cyA9IFsyLCA4LCAxNCwgMjBdO1xuICAgICAgY29uc3QgeXMgPSBbOSwgNywgNywgOV07XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDQ7IGkrKykge1xuICAgICAgICBnLmNhcmQoeHNbaV0sIHlzW2ldLCAxMCwgMTcsIHtcbiAgICAgICAgICB0cmltOiBQQUxFVFRFLkdPTEQsXG4gICAgICAgICAgcGlwOiAnc3BhZGUnLFxuICAgICAgICAgIHBpcENvbG9yOiBQQUxFVFRFLkNZQU4sXG4gICAgICAgICAgcGlwRGFyazogUEFMRVRURS5DWUFOX0RBUkssXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgICAgLy8gR29sZCAmIHBpbmsgcXVhZCBoaWdobGlnaHQgc3BhcmtsZXNcbiAgICAgIGcuc3BhcmtsZSgxNiwgNCwgUEFMRVRURS5QSU5LKTtcbiAgICAgIGcubWluaVNwYXJrbGUoNiwgNSwgUEFMRVRURS5HT0xEKTtcbiAgICAgIGcubWluaVNwYXJrbGUoMjYsIDUsIFBBTEVUVEUuR09MRCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdzdHJhaWdodF9mbHVzaCc6IHtcbiAgICAgIC8vIEFzY2VuZGluZyBzdGFpcmNhc2Ugb2YgNSBjeWFuLXRyaW1tZWQgY2FyZHMgKyBnbG93aW5nIG5lb24tY3lhbiBzcGFkZSArIHBpbmsgY29tZXQgdGFpbFxuICAgICAgLy8gRGlhZ29uYWwgcGluay1nb2xkIHN0cmVhayBiZWhpbmQgc3RhaXJjYXNlXG4gICAgICBnLmxpbmUoMywgMjUsIDI3LCA3LCBQQUxFVFRFLlBJTkspO1xuICAgICAgZy5saW5lKDMsIDI2LCAyNywgOCwgUEFMRVRURS5HT0xEKTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNTsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGN4ID0gMiArIGkgKiA1O1xuICAgICAgICBjb25zdCBjeSA9IDEzIC0gaSAqIDI7XG4gICAgICAgIGcuY2FyZChjeCwgY3ksIDksIDE0LCB7XG4gICAgICAgICAgdHJpbTogUEFMRVRURS5DWUFOLFxuICAgICAgICAgIHBpcDogJ25vbmUnLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICAgIC8vIEZvcmVncm91bmQgbmVvbi1jeWFuIHNwYWRlIGVtYmxlbVxuICAgICAgZy5iaWdTcGFkZSgxNiwgMTgsIFBBTEVUVEUuQ1lBTiwgUEFMRVRURS5DWUFOX0RBUkssIFBBTEVUVEUuQ1lBTl9ISSk7XG4gICAgICBnLnNwYXJrbGUoMjcsIDUsIFBBTEVUVEUuR09MRCk7XG4gICAgICBnLm1pbmlTcGFya2xlKDUsIDgsIFBBTEVUVEUuUElOSyk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdyb3lhbF9mbHVzaCc6IHtcbiAgICAgIC8vIDUgcmVnYWwgYXNjZW5kaW5nIGNhcmRzIGluIGdvbGQgJiBwaW5rIHRyaW0gKyBnb2xkZW4gUm95YWwgQ3Jvd24gb24gdG9wXG4gICAgICBnLm5lb25IYWxvKDE2LCAxOCwgMTQsIDExLCBQQUxFVFRFLkdPTERfREFSSyk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDU7IGkrKykge1xuICAgICAgICBjb25zdCBjeCA9IDIgKyBpICogNTtcbiAgICAgICAgY29uc3QgY3kgPSAxNSAtIE1hdGguYWJzKGkgLSAyKTtcbiAgICAgICAgZy5jYXJkKGN4LCBjeSwgOSwgMTQsIHtcbiAgICAgICAgICB0cmltOiBpICUgMiA9PT0gMCA/IFBBTEVUVEUuR09MRCA6IFBBTEVUVEUuUElOSyxcbiAgICAgICAgICBwaXA6IGkgPT09IDIgPyAnYWNlJyA6ICdkaWFtb25kJyxcbiAgICAgICAgICBwaXBDb2xvcjogaSA9PT0gMiA/IFBBTEVUVEUuUElOSyA6IFBBTEVUVEUuQ1lBTixcbiAgICAgICAgICBwaXBEYXJrOiBpID09PSAyID8gUEFMRVRURS5QSU5LX0RBUksgOiBQQUxFVFRFLkNZQU5fREFSSyxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgICAvLyBHb2xkZW4gUm95YWwgQ3Jvd24gd2l0aCBuZW9uIGpld2VscyBwZXJjaGVkIGNsZWFubHkgYXQgdGhlIHRvcFxuICAgICAgZy5jcm93bigxNiwgNyk7XG4gICAgICBnLnNwYXJrbGUoNCwgNiwgUEFMRVRURS5DWUFOKTtcbiAgICAgIGcuc3BhcmtsZSgyOCwgNiwgUEFMRVRURS5QSU5LKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cbiAgfVxuXG4gIC8vIEVuc3VyZSBjcmlzcCBkYXJrIHBpeGVsLWFydCBvdXRsaW5lIGFyb3VuZCBhbnkgZXhwb3NlZCBnbG93aW5nIGRldGFpbHNcbiAgZy5hZGRTaWxob3VldHRlT3V0bGluZShQQUxFVFRFLk9VVExJTkUpO1xuICByZXR1cm4gZztcbn1cblxuLyoqXG4gKiBHZW5lcmF0ZXMgYW5kIHJlZ2lzdGVycyBhbGwgMTAgY3Jpc3AgbmVvbi1jYXNpbm8gcGl4ZWwtYXJ0IHBva2VyIGhhbmQgaWNvblxuICogdGV4dHVyZXMgaW50byB0aGUgUGhhc2VyIHNjZW5lIHRleHR1cmUgbWFuYWdlci5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVySGFuZEljb25UZXh0dXJlcyhzY2VuZTogUGhhc2VyLlNjZW5lKTogdm9pZCB7XG4gIGZvciAoY29uc3QgaWQgb2YgQUxMX0hBTkRfSUNPTl9JRFMpIHtcbiAgICBjb25zdCBrZXkgPSBoYW5kSWNvblRleHR1cmVLZXkoaWQpO1xuICAgIGlmIChzY2VuZS50ZXh0dXJlcy5leGlzdHMoa2V5KSkgY29udGludWU7XG4gICAgY29uc3QgZ3JpZCA9IGJ1aWxkSGFuZEljb25HcmlkKGlkKTtcbiAgICBjb25zdCBjYW52YXMgPSBncmlkLnRvQ2FudmFzKFBJWEVMX1NDQUxFKTtcbiAgICBjb25zdCB0ZXggPSBzY2VuZS50ZXh0dXJlcy5hZGRDYW52YXMoa2V5LCBjYW52YXMpO1xuICAgIGlmICh0ZXgpIHtcbiAgICAgIHRleC5zZXRGaWx0ZXIoUGhhc2VyLlRleHR1cmVzLkZpbHRlck1vZGUuTkVBUkVTVCk7XG4gICAgfVxuICB9XG59XG5cbi8qKlxuICogQ3JlYXRlcyBhIGNyaXNwIFBoYXNlciBJbWFnZSBkaXNwbGF5aW5nIGEgcG9rZXIgaGFuZCBpY29uIGF0IHRoZSByZXF1ZXN0ZWRcbiAqIGxvZ2ljYWwgQ1NTIHBpeGVsIHNpemUuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVIYW5kSWNvbkltYWdlKFxuICBzY2VuZTogUGhhc2VyLlNjZW5lLFxuICBpZDogSGFuZEljb25JZCxcbiAgeDogbnVtYmVyLFxuICB5OiBudW1iZXIsXG4gIGRpc3BsYXlTaXplOiBudW1iZXJcbik6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZSB7XG4gIGNvbnN0IGtleSA9IGhhbmRJY29uVGV4dHVyZUtleShpZCk7XG4gIGlmICghc2NlbmUudGV4dHVyZXMuZXhpc3RzKGtleSkpIHtcbiAgICByZWdpc3RlckhhbmRJY29uVGV4dHVyZXMoc2NlbmUpO1xuICB9XG4gIGNvbnN0IGltZyA9IHNjZW5lLmFkZC5pbWFnZSh4LCB5LCBrZXkpO1xuICBpbWcuc2V0RGlzcGxheVNpemUoZGlzcGxheVNpemUsIGRpc3BsYXlTaXplKTtcbiAgaW1nLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gIHJldHVybiBpbWc7XG59XG4iLCAiaW1wb3J0IHsgSm9rZXJEZWYgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IEpPS0VSX0NBVEFMT0c6IEpva2VyRGVmW10gPSBbXG4gIHtcbiAgICBpZDogJ2NsYXNzaWNfamVzdGVyJyxcbiAgICBmcmFtZTogMCxcbiAgICBuYW1lOiAnXHU3RUNGXHU1MTc4XHU1QzBGXHU0RTExJyxcbiAgICBzaG9ydE5hbWU6ICdcdTVDMEZcdTRFMTEnLFxuICAgIHNob3J0VGFnOiAnKzQnLFxuICAgIGRlc2NyaXB0aW9uOiAnKzQnLFxuICAgIGVmZmVjdEJhZGdlOiB7IHN0YXRJY29uOiAnbXVsdCcsIHN0YXRWYWx1ZTogJys0JyB9LFxuICAgIGNvc3Q6IDQsXG4gICAgcmFyaXR5OiAnY29tbW9uJyxcbiAgICBvbkhhbmRTY29yZTogKCkgPT4gKHsgYWRkTXVsdDogNCwgbGFiZWw6ICcrNCcgfSksXG4gIH0sXG4gIHtcbiAgICBpZDogJ25lb25fY2hpcCcsXG4gICAgZnJhbWU6IDEsXG4gICAgbmFtZTogJ1x1OTcxM1x1ODY3OVx1N0I3OVx1NzgwMScsXG4gICAgc2hvcnROYW1lOiAnXHU3Qjc5XHU3ODAxJyxcbiAgICBzaG9ydFRhZzogJys1MCcsXG4gICAgZGVzY3JpcHRpb246ICcrNTAnLFxuICAgIGVmZmVjdEJhZGdlOiB7IHN0YXRJY29uOiAnY2hpcCcsIHN0YXRWYWx1ZTogJys1MCcgfSxcbiAgICBjb3N0OiA0LFxuICAgIHJhcml0eTogJ2NvbW1vbicsXG4gICAgb25IYW5kU2NvcmU6ICgpID0+ICh7IGFkZENoaXBzOiA1MCwgbGFiZWw6ICcrNTAnIH0pLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjcmltc29uX2hlYXJ0JyxcbiAgICBmcmFtZTogMixcbiAgICBuYW1lOiAnXHU3RUEyXHU1RkMzXHU1OTczXHU3Njg3JyxcbiAgICBzaG9ydE5hbWU6ICdcdTdFQTJcdTVGQzMnLFxuICAgIHNob3J0VGFnOiAnXHUyNjY1ICs0JyxcbiAgICBkZXNjcmlwdGlvbjogJ1x1MjY2NSArNCcsXG4gICAgZWZmZWN0QmFkZ2U6IHsgY29uZEljb246ICdzdWl0X2hlYXJ0cycsIHN0YXRJY29uOiAnbXVsdCcsIHN0YXRWYWx1ZTogJys0JyB9LFxuICAgIGNvc3Q6IDUsXG4gICAgcmFyaXR5OiAnY29tbW9uJyxcbiAgICBvbkNhcmRTY29yZTogKGNhcmQpID0+IChjYXJkLnN1aXQgPT09ICdoZWFydHMnID8geyBhZGRNdWx0OiA0LCBsYWJlbDogJys0JyB9IDogbnVsbCksXG4gIH0sXG4gIHtcbiAgICBpZDogJ29ic2lkaWFuX3NwYWRlJyxcbiAgICBmcmFtZTogMyxcbiAgICBuYW1lOiAnXHU5RUQxXHU2ODQzXHU3MzhCXHU3MjRDJyxcbiAgICBzaG9ydE5hbWU6ICdcdTlFRDFcdTY4NDMnLFxuICAgIHNob3J0VGFnOiAnXHUyNjYwICs0JyxcbiAgICBkZXNjcmlwdGlvbjogJ1x1MjY2MCArNCcsXG4gICAgZWZmZWN0QmFkZ2U6IHsgY29uZEljb246ICdzdWl0X3NwYWRlcycsIHN0YXRJY29uOiAnbXVsdCcsIHN0YXRWYWx1ZTogJys0JyB9LFxuICAgIGNvc3Q6IDUsXG4gICAgcmFyaXR5OiAnY29tbW9uJyxcbiAgICBvbkNhcmRTY29yZTogKGNhcmQpID0+IChjYXJkLnN1aXQgPT09ICdzcGFkZXMnID8geyBhZGRNdWx0OiA0LCBsYWJlbDogJys0JyB9IDogbnVsbCksXG4gIH0sXG4gIHtcbiAgICBpZDogJ2dvbGRlbl9kaWNlJyxcbiAgICBmcmFtZTogNCxcbiAgICBuYW1lOiAnXHU5RUM0XHU5MUQxXHU5QUIwXHU1QjUwJyxcbiAgICBzaG9ydE5hbWU6ICdcdTlBQjBcdTVCNTAnLFxuICAgIHNob3J0VGFnOiAnKzEwJyxcbiAgICBkZXNjcmlwdGlvbjogJysxMCcsXG4gICAgZWZmZWN0QmFkZ2U6IHsgc3RhdEljb246ICdtdWx0Jywgc3RhdFZhbHVlOiAnKzEwJyB9LFxuICAgIGNvc3Q6IDUsXG4gICAgcmFyaXR5OiAnY29tbW9uJyxcbiAgICByZWxhdGVkSGFuZHM6IFsnb25lX3BhaXInLCAndHdvX3BhaXInLCAnZnVsbF9ob3VzZSddLFxuICAgIG9uSGFuZFNjb3JlOiAoeyBoYW5kUmVzdWx0IH0pID0+IHtcbiAgICAgIGlmIChcbiAgICAgICAgaGFuZFJlc3VsdC5oYW5kSWQgPT09ICdvbmVfcGFpcicgfHxcbiAgICAgICAgaGFuZFJlc3VsdC5oYW5kSWQgPT09ICd0d29fcGFpcicgfHxcbiAgICAgICAgaGFuZFJlc3VsdC5oYW5kSWQgPT09ICdmdWxsX2hvdXNlJ1xuICAgICAgKSB7XG4gICAgICAgIHJldHVybiB7IGFkZE11bHQ6IDEwLCBsYWJlbDogJysxMCcgfTtcbiAgICAgIH1cbiAgICAgIHJldHVybiBudWxsO1xuICAgIH0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2x1Y2t5X2hvcnNlc2hvZScsXG4gICAgZnJhbWU6IDUsXG4gICAgbmFtZTogJ1x1NUU3OFx1OEZEMFx1OUE2Q1x1OEU0NCcsXG4gICAgc2hvcnROYW1lOiAnXHU5QTZDXHU4RTQ0JyxcbiAgICBzaG9ydFRhZzogJysxNicsXG4gICAgZGVzY3JpcHRpb246ICcrMTYnLFxuICAgIGVmZmVjdEJhZGdlOiB7IHN0YXRJY29uOiAnbXVsdCcsIHN0YXRWYWx1ZTogJysxNicgfSxcbiAgICBjb3N0OiA2LFxuICAgIHJhcml0eTogJ3JhcmUnLFxuICAgIHJlbGF0ZWRIYW5kczogWyd0aHJlZV9vZl9hX2tpbmQnLCAnZnVsbF9ob3VzZScsICdmb3VyX29mX2Ffa2luZCddLFxuICAgIG9uSGFuZFNjb3JlOiAoeyBoYW5kUmVzdWx0IH0pID0+IHtcbiAgICAgIGlmIChcbiAgICAgICAgaGFuZFJlc3VsdC5oYW5kSWQgPT09ICd0aHJlZV9vZl9hX2tpbmQnIHx8XG4gICAgICAgIGhhbmRSZXN1bHQuaGFuZElkID09PSAnZnVsbF9ob3VzZScgfHxcbiAgICAgICAgaGFuZFJlc3VsdC5oYW5kSWQgPT09ICdmb3VyX29mX2Ffa2luZCdcbiAgICAgICkge1xuICAgICAgICByZXR1cm4geyBhZGRNdWx0OiAxNiwgbGFiZWw6ICcrMTYnIH07XG4gICAgICB9XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICduZW9uX2V4cHJlc3MnLFxuICAgIGZyYW1lOiA2LFxuICAgIG5hbWU6ICdcdTk4N0FcdTVCNTBcdTUyMTdcdThGNjYnLFxuICAgIHNob3J0TmFtZTogJ1x1NTIxN1x1OEY2NicsXG4gICAgc2hvcnRUYWc6ICdcdTAwRDcyLjUnLFxuICAgIGRlc2NyaXB0aW9uOiAnXHUwMEQ3Mi41JyxcbiAgICBlZmZlY3RCYWRnZTogeyBzdGF0SWNvbjogJ211bHQnLCBzdGF0VmFsdWU6ICdcdTAwRDcyLjUnIH0sXG4gICAgY29zdDogNyxcbiAgICByYXJpdHk6ICdyYXJlJyxcbiAgICByZWxhdGVkSGFuZHM6IFsnc3RyYWlnaHQnLCAnc3RyYWlnaHRfZmx1c2gnXSxcbiAgICBvbkhhbmRTY29yZTogKHsgaGFuZFJlc3VsdCB9KSA9PiB7XG4gICAgICBpZiAoaGFuZFJlc3VsdC5oYW5kSWQgPT09ICdzdHJhaWdodCcgfHwgaGFuZFJlc3VsdC5oYW5kSWQgPT09ICdzdHJhaWdodF9mbHVzaCcpIHtcbiAgICAgICAgcmV0dXJuIHsgbXVsTXVsdDogMi41LCBsYWJlbDogJ1x1MDBENzIuNScgfTtcbiAgICAgIH1cbiAgICAgIHJldHVybiBudWxsO1xuICAgIH0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3ByaXNtX2ZsdXNoJyxcbiAgICBmcmFtZTogNyxcbiAgICBuYW1lOiAnXHU2OEYxXHU5NTVDXHU1NDBDXHU4MkIxJyxcbiAgICBzaG9ydE5hbWU6ICdcdTY4RjFcdTk1NUMnLFxuICAgIHNob3J0VGFnOiAnXHUwMEQ3Mi41JyxcbiAgICBkZXNjcmlwdGlvbjogJ1x1MDBENzIuNScsXG4gICAgZWZmZWN0QmFkZ2U6IHsgc3RhdEljb246ICdtdWx0Jywgc3RhdFZhbHVlOiAnXHUwMEQ3Mi41JyB9LFxuICAgIGNvc3Q6IDcsXG4gICAgcmFyaXR5OiAncmFyZScsXG4gICAgcmVsYXRlZEhhbmRzOiBbJ2ZsdXNoJywgJ3N0cmFpZ2h0X2ZsdXNoJ10sXG4gICAgb25IYW5kU2NvcmU6ICh7IGhhbmRSZXN1bHQgfSkgPT4ge1xuICAgICAgaWYgKGhhbmRSZXN1bHQuaGFuZElkID09PSAnZmx1c2gnIHx8IGhhbmRSZXN1bHQuaGFuZElkID09PSAnc3RyYWlnaHRfZmx1c2gnKSB7XG4gICAgICAgIHJldHVybiB7IG11bE11bHQ6IDIuNSwgbGFiZWw6ICdcdTAwRDcyLjUnIH07XG4gICAgICB9XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdnb2xkZW5fZ29ibGV0JyxcbiAgICBmcmFtZTogOCxcbiAgICBuYW1lOiAnXHU4MDVBXHU1QjlEXHU5MUQxXHU2NzZGJyxcbiAgICBzaG9ydE5hbWU6ICdcdTkxRDFcdTY3NkYnLFxuICAgIHNob3J0VGFnOiAnKzQnLFxuICAgIGRlc2NyaXB0aW9uOiAnKzQnLFxuICAgIGVmZmVjdEJhZGdlOiB7IHN0YXRJY29uOiAnY29pbicsIHN0YXRWYWx1ZTogJys0JyB9LFxuICAgIGNvc3Q6IDUsXG4gICAgcmFyaXR5OiAnY29tbW9uJyxcbiAgICByb3VuZEVuZENvaW5zOiA0LFxuICB9LFxuICB7XG4gICAgaWQ6ICdlY2hvX21pcnJvcicsXG4gICAgZnJhbWU6IDksXG4gICAgbmFtZTogJ1x1NTkwRFx1NTIzQlx1OUI1NFx1OTU1QycsXG4gICAgc2hvcnROYW1lOiAnXHU5QjU0XHU5NTVDJyxcbiAgICBzaG9ydFRhZzogJ1x1MDBENzInLFxuICAgIGRlc2NyaXB0aW9uOiAnXHUwMEQ3MicsXG4gICAgZWZmZWN0QmFkZ2U6IHsgc3RhdEljb246ICdyZXRyaWdnZXInLCBzdGF0VmFsdWU6ICdcdTAwRDcyJyB9LFxuICAgIGNvc3Q6IDgsXG4gICAgcmFyaXR5OiAnbGVnZW5kYXJ5JyxcbiAgICByZXRyaWdnZXJGaXJzdENhcmQ6IHRydWUsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2hpZ2hfcm9sbGVyJyxcbiAgICBmcmFtZTogMTAsXG4gICAgbmFtZTogJ1x1OEY2RVx1NzZEOFx1OEM2QVx1NUJBMicsXG4gICAgc2hvcnROYW1lOiAnXHU4QzZBXHU1QkEyJyxcbiAgICBzaG9ydFRhZzogJzVcdTIxOTIrMicsXG4gICAgZGVzY3JpcHRpb246ICc1XHUyMTkyKzInLFxuICAgIGVmZmVjdEJhZGdlOiB7IGNvbmRJY29uOiAnY29pbicsIGNvbmRWYWx1ZTogJzUnLCBzdGF0SWNvbjogJ211bHQnLCBzdGF0VmFsdWU6ICcrMicgfSxcbiAgICBjb3N0OiA2LFxuICAgIHJhcml0eTogJ3JhcmUnLFxuICAgIG9uSGFuZFNjb3JlOiAoeyBjb2lucyB9KSA9PiB7XG4gICAgICBjb25zdCBib251cyA9IE1hdGguZmxvb3IoY29pbnMgLyA1KSAqIDI7XG4gICAgICByZXR1cm4gYm9udXMgPiAwID8geyBhZGRNdWx0OiBib251cywgbGFiZWw6IGArJHtib251c31gIH0gOiBudWxsO1xuICAgIH0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3JveWFsX2Nyb3duJyxcbiAgICBmcmFtZTogMTEsXG4gICAgbmFtZTogJ1x1NzY4N1x1NUJCNlx1NzM4Qlx1NTFBMCcsXG4gICAgc2hvcnROYW1lOiAnXHU3MzhCXHU1MUEwJyxcbiAgICBzaG9ydFRhZzogJzMrIFx1MDBENzInLFxuICAgIGRlc2NyaXB0aW9uOiAnMysgXHUwMEQ3MicsXG4gICAgZWZmZWN0QmFkZ2U6IHsgY29uZEljb246ICdjYXJkc18zcGx1cycsIHN0YXRJY29uOiAnbXVsdCcsIHN0YXRWYWx1ZTogJ1x1MDBENzInIH0sXG4gICAgY29zdDogOCxcbiAgICByYXJpdHk6ICdsZWdlbmRhcnknLFxuICAgIG9uSGFuZFNjb3JlOiAoeyBoYW5kUmVzdWx0IH0pID0+IHtcbiAgICAgIGlmIChoYW5kUmVzdWx0LnNjb3JpbmdDYXJkcy5sZW5ndGggPj0gMykge1xuICAgICAgICByZXR1cm4geyBtdWxNdWx0OiAyLCBsYWJlbDogJ1x1MDBENzInIH07XG4gICAgICB9XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9LFxuICB9LFxuXTtcblxuZXhwb3J0IGZ1bmN0aW9uIGdldEpva2VyU2VsbFByaWNlKGRlZjogSm9rZXJEZWYpOiBudW1iZXIge1xuICByZXR1cm4gTWF0aC5tYXgoMiwgTWF0aC5mbG9vcihkZWYuY29zdCAvIDIpKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHBpY2tTaG9wSm9rZXJzKGV4Y2x1ZGVJZHM6IFNldDxzdHJpbmc+LCBjb3VudCA9IDMpOiBKb2tlckRlZltdIHtcbiAgY29uc3QgcG9vbCA9IEpPS0VSX0NBVEFMT0cuZmlsdGVyKChqKSA9PiAhZXhjbHVkZUlkcy5oYXMoai5pZCkpO1xuICBjb25zdCBzb3VyY2UgPSBwb29sLmxlbmd0aCA+PSBjb3VudCA/IFsuLi5wb29sXSA6IFsuLi5KT0tFUl9DQVRBTE9HXTtcbiAgZm9yIChsZXQgaSA9IHNvdXJjZS5sZW5ndGggLSAxOyBpID4gMDsgaS0tKSB7XG4gICAgY29uc3QgaiA9IE1hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIChpICsgMSkpO1xuICAgIFtzb3VyY2VbaV0sIHNvdXJjZVtqXV0gPSBbc291cmNlW2pdLCBzb3VyY2VbaV1dO1xuICB9XG4gIHJldHVybiBzb3VyY2Uuc2xpY2UoMCwgY291bnQpO1xufVxuIl0sCiAgIm1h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LEVBQUUsQ0FBQztBQUVuQyxVQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUUsQ0FBQztBQUNkLFVBQUUsR0FBRyxJQUFJLEdBQUcsRUFBRSxDQUFDO0FBQ2YsVUFBRSxLQUFLLEdBQUcsR0FBRyxHQUFHLEdBQUcsRUFBRSxDQUFDO0FBQ3RCLFVBQUUsR0FBRyxHQUFHLElBQUksRUFBRSxDQUFDO0FBQ2YsVUFBRSxHQUFHLElBQUksSUFBSSxFQUFFLENBQUM7QUFDaEI7QUFBQSxNQUNGO0FBQUEsTUFFQSxLQUFLLGNBQWM7QUFFakIsVUFBRTtBQUFBLFVBQ0E7QUFBQSxVQUNBO0FBQUEsVUFDQTtBQUFBLFlBQ0U7QUFBQSxZQUNBO0FBQUEsWUFDQTtBQUFBLFlBQ0E7QUFBQSxZQUNBO0FBQUEsWUFDQTtBQUFBLFlBQ0E7QUFBQSxZQUNBO0FBQUEsWUFDQTtBQUFBLFlBQ0E7QUFBQSxZQUNBO0FBQUEsWUFDQTtBQUFBLFlBQ0E7QUFBQSxZQUNBO0FBQUEsVUFDRjtBQUFBLFVBQ0EsRUFBRSxHQUFHLEVBQUUsR0FBRyxHQUFHLEVBQUUsR0FBRyxHQUFHLEVBQUUsR0FBRyxHQUFHLEVBQUUsR0FBRyxHQUFHLEVBQUUsR0FBRyxHQUFHLEVBQUUsR0FBRyxHQUFHLEVBQUUsRUFBRTtBQUFBLFFBQzNEO0FBQ0E7QUFBQSxNQUNGO0FBQUEsTUFFQSxLQUFLLFNBQVM7QUFFWixVQUFFO0FBQUEsVUFDQTtBQUFBLFVBQ0E7QUFBQSxVQUNBO0FBQUEsWUFDRTtBQUFBLFlBQ0E7QUFBQSxZQUNBO0FBQUEsWUFDQTtBQUFBLFlBQ0E7QUFBQSxZQUNBO0FBQUEsWUFDQTtBQUFBLFlBQ0E7QUFBQSxZQUNBO0FBQUEsWUFDQTtBQUFBLFlBQ0E7QUFBQSxZQUNBO0FBQUEsWUFDQTtBQUFBLFlBQ0E7QUFBQSxVQUNGO0FBQUEsVUFDQSxFQUFFLEdBQUcsRUFBRSxHQUFHLEdBQUcsRUFBRSxHQUFHLEdBQUcsRUFBRSxFQUFFO0FBQUEsUUFDM0I7QUFDQSxVQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUUsQ0FBQztBQUNkLFVBQUUsR0FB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TyxJQUFJLGVBQUFBLFFBQU8sS0FBSyxNQUFNO0FBQ25DLFNBQUssU0FBUyxJQUFJLGFBQWEsVUFBVTtBQUN6QyxTQUFLLFNBQVMsSUFBSSxXQUFXLE9BQU87QUFFcEMsVUFBTSxpQkFBaUIsTUFBTTtBQUMzQixVQUFJLENBQUMsS0FBSyxZQUFZLENBQUMsS0FBSyxVQUFVLENBQUMsS0FBSyxNQUFPO0FBQ25ELFlBQU0sT0FBTyxXQUFXO0FBQ3hCLFlBQU0sTUFBTSxpQkFBaUIsS0FBSyxHQUFHLEtBQUssQ0FBQztBQUMzQyxZQUFNLFNBQVMsS0FBSyxNQUFNLEtBQUssSUFBSSxHQUFHO0FBQ3RDLFlBQU0sU0FBUyxLQUFLLE1BQU0sS0FBSyxJQUFJLEdBQUc7QUFFdEMsV0FBSyxTQUFTLElBQUksYUFBYSxHQUFHO0FBQ2xDLFdBQUssU0FBUyxJQUFJLFdBQVcsSUFBSTtBQUVqQyxXQUFLLE1BQU0sUUFBUSxJQUFJLEdBQUc7QUFDMUIsVUFBSSxLQUFLLE1BQU0sVUFBVSxVQUFVLEtBQUssTUFBTSxXQUFXLFFBQVE7QUFDL0QsYUFBSyxNQUFNLE9BQU8sUUFBUSxNQUFNO0FBQUEsTUFDbEM7QUFDQSxVQUFJLEtBQUssUUFBUTtBQUNmLGFBQUssT0FBTyxNQUFNLFFBQVEsR0FBRyxLQUFLLENBQUM7QUFDbkMsYUFBSyxPQUFPLE1BQU0sU0FBUyxHQUFHLEtBQUssQ0FBQztBQUFBLE1BQ3RDO0FBQ0EsV0FBSyxNQUFNLFFBQVE7QUFBQSxJQUNyQjtBQUVBLFNBQUssT0FBTyxLQUFLLGVBQUFBLFFBQU8sS0FBSyxPQUFPLE9BQU8sTUFBTTtBQUMvQyxxQkFBZTtBQUNmLFVBQUksS0FBSyxRQUFRO0FBQ2YsYUFBSyxPQUFPLGlCQUFpQixvQkFBb0IsQ0FBQyxNQUFNO0FBQ3RELFlBQUUsZUFBZTtBQUFBLFFBQ25CLENBQUM7QUFBQSxNQUNIO0FBQ0EsYUFBTyxpQkFBaUIsVUFBVSxjQUFjO0FBQ2hELFVBQUksT0FBTyxtQkFBbUIsZUFBZSxNQUFNO0FBQ2pELGNBQU0sS0FBSyxJQUFJLGVBQWUsTUFBTSxlQUFlLENBQUM7QUFDcEQsV0FBRyxRQUFRLElBQUk7QUFBQSxNQUNqQjtBQUFBLElBQ0YsQ0FBQztBQUFBLEVBQ0g7QUFFQSxPQUFLLEtBQUs7IiwKICAibmFtZXMiOiBbImltcG9ydF9waGFzZXIiLCAiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiUGhhc2VyIiwgIlBoYXNlciJdCn0K
