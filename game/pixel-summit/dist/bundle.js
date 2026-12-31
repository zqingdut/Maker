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

  // ../tmp/pf-build-phaser-shim-RDOZb0/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-RDOZb0/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser5 = __toESM(require_phaser_global_shim());

  // src/scenes/BootScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/textures.ts
  function ensurePixelTextures(scene) {
    createGrassCliffTile(scene, "tile_cliff_grass");
    createCliffBodyTile(scene, "tile_cliff_body");
    createRuinTopTile(scene, "tile_ruin_top");
    createRuinBodyTile(scene, "tile_ruin_body");
    createMineTopTile(scene, "tile_mine_top");
    createMineBodyTile(scene, "tile_mine_body");
    createMineLanternTexture(scene, "prop_mine_lantern");
    createWaterfallTile(scene, "tile_waterfall");
    createWaterSurfaceTile(scene, "tile_water_surface");
    createBridgePlankTile(scene, "tile_bridge");
    createRailTile(scene, "tile_rail");
    createStoneAqueductTexture(scene, "prop_aqueduct");
    createHeartEmptyTexture(scene, "hud_heart_empty");
    createSlashArcTexture(scene, "fx_slash");
    createPixelParticleTexture(scene, "fx_pixel");
    createClockIcon(scene, "ui_icon_clock");
    createSkullIcon(scene, "ui_icon_skull");
    createPeakIcon(scene, "ui_icon_peak");
    createSoundOnIcon(scene, "ui_icon_sound_on");
    createSoundOffIcon(scene, "ui_icon_sound_off");
    createCodexIcon(scene, "ui_icon_codex");
    createCloseIcon(scene, "ui_icon_close");
    createPlayIcon(scene, "ui_icon_play");
    createReplayIcon(scene, "ui_icon_replay");
    createMoveIcon(scene, "ui_icon_move");
    createJumpIcon(scene, "ui_icon_jump");
    createSwordIcon(scene, "ui_icon_sword");
    createTrophyIcon(scene, "ui_icon_trophy");
    createCheckpointBadge(scene, "badge_checkpoint_idle", false);
    createCheckpointBadge(scene, "badge_checkpoint_active", true);
    createSpringUpBadge(scene, "badge_spring_up");
    createAqueductFlowBadge(scene, "badge_aqueduct_flow");
    createCartDirBadge(scene, "badge_cart_dir");
  }
  function makeCanvas(scene, key, w, h, draw) {
    if (scene.textures.exists(key)) return;
    const tex = scene.textures.createCanvas(key, w, h);
    if (!tex) return;
    const ctx = tex.getContext();
    ctx.imageSmoothingEnabled = false;
    draw(ctx);
    tex.refresh();
  }
  function px(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x * 2, y * 2, w * 2, h * 2);
  }
  function createGrassCliffTile(scene, key) {
    makeCanvas(scene, key, 32, 32, (ctx) => {
      px(ctx, 0, 5, 16, 11, "#C25E2E");
      px(ctx, 1, 6, 6, 4, "#E0823D");
      px(ctx, 9, 7, 5, 4, "#E0823D");
      px(ctx, 3, 11, 5, 3, "#E0823D");
      px(ctx, 0, 12, 3, 4, "#8B3D22");
      px(ctx, 7, 10, 3, 6, "#8B3D22");
      px(ctx, 13, 12, 3, 4, "#8B3D22");
      px(ctx, 0, 15, 16, 1, "#141E36");
      px(ctx, 0, 0, 16, 1, "#141E36");
      px(ctx, 0, 1, 16, 2, "#A3E635");
      px(ctx, 0, 3, 16, 2, "#22C55E");
      const scallops = [
        [0, 5, 3, 2],
        [4, 5, 2, 1],
        [7, 5, 3, 2],
        [11, 5, 2, 1],
        [13, 5, 3, 2]
      ];
      for (const [x, y, w, h] of scallops) {
        px(ctx, x, y, w, h, "#15803D");
        px(ctx, x, y + h, w, 1, "#141E36");
      }
      px(ctx, 3, 5, 1, 1, "#141E36");
      px(ctx, 6, 5, 1, 1, "#141E36");
      px(ctx, 10, 5, 1, 1, "#141E36");
      px(ctx, 2, 1, 2, 1, "#D9F99D");
      px(ctx, 9, 1, 3, 1, "#D9F99D");
    });
  }
  function createCliffBodyTile(scene, key) {
    makeCanvas(scene, key, 32, 32, (ctx) => {
      px(ctx, 0, 0, 16, 16, "#B4532A");
      px(ctx, 1, 1, 7, 5, "#D97736");
      px(ctx, 2, 2, 4, 2, "#E0823D");
      px(ctx, 10, 2, 5, 6, "#D97736");
      px(ctx, 0, 8, 5, 6, "#C25E2E");
      px(ctx, 6, 9, 6, 5, "#D97736");
      px(ctx, 7, 10, 3, 2, "#E0823D");
      px(ctx, 8, 1, 2, 6, "#9A4322");
      px(ctx, 1, 6, 6, 2, "#9A4322");
      px(ctx, 12, 9, 4, 3, "#8B3D22");
      px(ctx, 5, 14, 7, 2, "#8B3D22");
    });
  }
  function createRuinTopTile(scene, key) {
    makeCanvas(scene, key, 32, 32, (ctx) => {
      px(ctx, 0, 4, 16, 12, "#64748B");
      px(ctx, 1, 5, 6, 4, "#94A3B8");
      px(ctx, 9, 5, 6, 4, "#94A3B8");
      px(ctx, 0, 10, 4, 4, "#94A3B8");
      px(ctx, 6, 10, 6, 4, "#94A3B8");
      px(ctx, 0, 9, 16, 1, "#141E36");
      px(ctx, 7, 4, 1, 5, "#141E36");
      px(ctx, 5, 10, 1, 5, "#141E36");
      px(ctx, 13, 10, 1, 5, "#141E36");
      px(ctx, 0, 15, 16, 1, "#141E36");
      px(ctx, 0, 0, 16, 1, "#141E36");
      px(ctx, 0, 1, 16, 2, "#84CC16");
      px(ctx, 0, 3, 16, 1, "#22C55E");
      px(ctx, 2, 4, 3, 2, "#15803D");
      px(ctx, 10, 4, 4, 2, "#15803D");
      px(ctx, 0, 4, 16, 1, "#141E36");
      px(ctx, 2, 4, 3, 1, "#22C55E");
      px(ctx, 10, 4, 4, 1, "#22C55E");
    });
  }
  function createRuinBodyTile(scene, key) {
    makeCanvas(scene, key, 32, 32, (ctx) => {
      px(ctx, 0, 0, 16, 16, "#475569");
      px(ctx, 1, 1, 6, 6, "#64748B");
      px(ctx, 9, 1, 6, 6, "#64748B");
      px(ctx, 0, 9, 4, 6, "#64748B");
      px(ctx, 6, 9, 6, 6, "#64748B");
      px(ctx, 14, 9, 2, 6, "#64748B");
      px(ctx, 0, 7, 16, 1, "#141E36");
      px(ctx, 0, 15, 16, 1, "#141E36");
      px(ctx, 7, 0, 1, 7, "#141E36");
      px(ctx, 5, 8, 1, 7, "#141E36");
      px(ctx, 13, 8, 1, 7, "#141E36");
    });
  }
  function createWaterfallTile(scene, key) {
    makeCanvas(scene, key, 64, 64, (ctx) => {
      px(ctx, 0, 0, 32, 32, "#0EA5E9");
      px(ctx, 0, 0, 1, 32, "#141E36");
      px(ctx, 31, 0, 1, 32, "#141E36");
      px(ctx, 2, 0, 5, 32, "#38BDF8");
      px(ctx, 11, 0, 9, 32, "#38BDF8");
      px(ctx, 24, 0, 5, 32, "#38BDF8");
      px(ctx, 4, 2, 2, 9, "#E0F2FE");
      px(ctx, 4, 17, 2, 11, "#E0F2FE");
      px(ctx, 13, 5, 3, 12, "#FFFFFF");
      px(ctx, 13, 22, 3, 8, "#E0F2FE");
      px(ctx, 25, 1, 2, 10, "#E0F2FE");
      px(ctx, 25, 16, 2, 12, "#FFFFFF");
    });
  }
  function createWaterSurfaceTile(scene, key) {
    makeCanvas(scene, key, 64, 32, (ctx) => {
      px(ctx, 0, 3, 32, 13, "#0284C7");
      px(ctx, 0, 2, 32, 3, "#38BDF8");
      px(ctx, 0, 1, 32, 1, "#E0F2FE");
      px(ctx, 4, 6, 8, 2, "#38BDF8");
      px(ctx, 18, 9, 9, 2, "#38BDF8");
      px(ctx, 2, 1, 6, 1, "#FFFFFF");
      px(ctx, 16, 1, 7, 1, "#FFFFFF");
    });
  }
  function createBridgePlankTile(scene, key) {
    makeCanvas(scene, key, 32, 24, (ctx) => {
      px(ctx, 0, 1, 16, 1, "#78350F");
      px(ctx, 0, 2, 16, 1, "#D97706");
      px(ctx, 2, 2, 1, 5, "#92400E");
      px(ctx, 13, 2, 1, 5, "#92400E");
      px(ctx, 0, 6, 16, 1, "#141E36");
      px(ctx, 0, 7, 7, 3, "#B45309");
      px(ctx, 1, 7, 5, 1, "#F59E0B");
      px(ctx, 7, 7, 1, 3, "#141E36");
      px(ctx, 8, 7, 7, 3, "#B45309");
      px(ctx, 9, 7, 5, 1, "#F59E0B");
      px(ctx, 15, 7, 1, 3, "#141E36");
      px(ctx, 0, 10, 16, 1, "#141E36");
    });
  }
  function createRailTile(scene, key) {
    makeCanvas(scene, key, 32, 16, (ctx) => {
      px(ctx, 2, 5, 3, 3, "#78350F");
      px(ctx, 11, 5, 3, 3, "#78350F");
      px(ctx, 0, 2, 16, 1, "#141E36");
      px(ctx, 0, 3, 16, 2, "#94A3B8");
      px(ctx, 0, 3, 16, 1, "#E2E8F0");
      px(ctx, 0, 5, 16, 1, "#141E36");
    });
  }
  function createStoneAqueductTexture(scene, key) {
    makeCanvas(scene, key, 96, 80, (ctx) => {
      px(ctx, 2, 4, 22, 34, "#64748B");
      px(ctx, 4, 6, 18, 30, "#94A3B8");
      px(ctx, 1, 3, 24, 1, "#141E36");
      px(ctx, 1, 3, 1, 36, "#141E36");
      px(ctx, 24, 3, 1, 36, "#141E36");
      px(ctx, 2, 1, 22, 3, "#22C55E");
      px(ctx, 4, 1, 16, 1, "#A3E635");
      px(ctx, 20, 18, 22, 12, "#92400E");
      px(ctx, 20, 20, 20, 8, "#B45309");
      px(ctx, 20, 17, 23, 1, "#141E36");
      px(ctx, 20, 30, 23, 1, "#141E36");
      px(ctx, 25, 18, 2, 12, "#334155");
      px(ctx, 35, 18, 2, 12, "#334155");
      px(ctx, 38, 21, 9, 19, "#38BDF8");
      px(ctx, 41, 22, 3, 17, "#E0F2FE");
    });
  }
  function createHeartEmptyTexture(scene, key) {
    makeCanvas(scene, key, 32, 32, (ctx) => {
      const shape = [
        "00111000011100",
        "01222100122210",
        "12222211222221",
        "12222222222221",
        "12222222222221",
        "01222222222210",
        "00122222222100",
        "00012222221000",
        "00001222210000",
        "00000122100000",
        "00000011000000"
      ];
      for (let r = 0; r < shape.length; r++) {
        for (let c = 0; c < shape[r].length; c++) {
          const ch = shape[r][c];
          if (ch === "1") px(ctx, c + 1, r + 2, 1, 1, "#141E36");
          else if (ch === "2") px(ctx, c + 1, r + 2, 1, 1, "#334155");
        }
      }
    });
  }
  function createSlashArcTexture(scene, key) {
    makeCanvas(scene, key, 64, 48, (ctx) => {
      px(ctx, 4, 2, 14, 2, "#E0F2FE");
      px(ctx, 14, 4, 10, 3, "#FFFFFF");
      px(ctx, 20, 7, 7, 5, "#FFFFFF");
      px(ctx, 21, 12, 6, 5, "#7DD3FC");
      px(ctx, 16, 17, 9, 3, "#38BDF8");
      px(ctx, 6, 20, 12, 2, "#0EA5E9");
    });
  }
  function createPixelParticleTexture(scene, key) {
    makeCanvas(scene, key, 8, 8, (ctx) => {
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, 8, 8);
    });
  }
  function createMineTopTile(scene, key) {
    makeCanvas(scene, key, 32, 32, (ctx) => {
      px(ctx, 0, 4, 16, 12, "#334155");
      px(ctx, 1, 6, 6, 4, "#475569");
      px(ctx, 9, 6, 6, 4, "#475569");
      px(ctx, 3, 11, 7, 3, "#475569");
      px(ctx, 12, 11, 3, 3, "#1E293B");
      px(ctx, 0, 15, 16, 1, "#141E36");
      px(ctx, 2, 8, 2, 2, "#38BDF8");
      px(ctx, 3, 7, 1, 1, "#E0F2FE");
      px(ctx, 11, 11, 2, 2, "#F59E0B");
      px(ctx, 12, 10, 1, 1, "#FEF08A");
      px(ctx, 0, 0, 16, 1, "#141E36");
      px(ctx, 0, 1, 16, 3, "#92400E");
      px(ctx, 0, 1, 16, 1, "#D97706");
      px(ctx, 0, 4, 16, 1, "#141E36");
      px(ctx, 2, 2, 1, 1, "#94A3B8");
      px(ctx, 7, 2, 2, 1, "#141E36");
      px(ctx, 13, 2, 1, 1, "#94A3B8");
    });
  }
  function createMineBodyTile(scene, key) {
    makeCanvas(scene, key, 32, 32, (ctx) => {
      px(ctx, 0, 0, 16, 16, "#1E293B");
      px(ctx, 1, 1, 6, 6, "#334155");
      px(ctx, 9, 2, 6, 5, "#334155");
      px(ctx, 2, 9, 5, 5, "#334155");
      px(ctx, 9, 9, 6, 6, "#334155");
      px(ctx, 0, 7, 16, 1, "#141E36");
      px(ctx, 0, 15, 16, 1, "#141E36");
      px(ctx, 7, 0, 1, 8, "#141E36");
      px(ctx, 8, 8, 1, 8, "#141E36");
      px(ctx, 4, 3, 2, 2, "#0EA5E9");
      px(ctx, 11, 11, 2, 2, "#38BDF8");
    });
  }
  function createMineLanternTexture(scene, key) {
    makeCanvas(scene, key, 32, 48, (ctx) => {
      px(ctx, 6, 4, 4, 20, "#78350F");
      px(ctx, 7, 4, 2, 20, "#B45309");
      px(ctx, 5, 4, 1, 20, "#141E36");
      px(ctx, 10, 4, 1, 20, "#141E36");
      px(ctx, 5, 3, 9, 2, "#92400E");
      px(ctx, 5, 2, 9, 1, "#141E36");
      px(ctx, 5, 5, 9, 1, "#141E36");
      px(ctx, 11, 6, 3, 1, "#141E36");
      px(ctx, 10, 7, 5, 5, "#141E36");
      px(ctx, 11, 8, 3, 3, "#FBBF24");
      px(ctx, 12, 8, 1, 2, "#FEF08A");
      px(ctx, 9, 8, 1, 1, "#FDE047");
      px(ctx, 15, 9, 1, 1, "#FDE047");
      px(ctx, 12, 12, 1, 1, "#F59E0B");
    });
  }
  function drawPixelGrid(scene, key, grid, palette) {
    const rows = grid.length;
    const cols = grid[0]?.length ?? 16;
    makeCanvas(scene, key, cols * 2, rows * 2, (ctx) => {
      for (let r = 0; r < rows; r++) {
        const row = grid[r];
        for (let c = 0; c < row.length; c++) {
          const ch = row[c];
          if (ch === "." || ch === " ") continue;
          const color = palette[ch];
          if (color) px(ctx, c, r, 1, 1, color);
        }
      }
    });
  }
  function createClockIcon(scene, key) {
    drawPixelGrid(
      scene,
      key,
      [
        ".....OOOOOO.....",
        ".....OGGGGO.....",
        "....OOYYYYOO....",
        "..OOYBBBBBBYOO..",
        ".OYBBWWBBBBBBYO.",
        ".OYBWWBBOBBBBYO.",
        "OYBBBBBBOBBBBBYO",
        "OYBBBBBBOBBBBBYO",
        "OYBBBBBBOBBBBBYO",
        "OYBBBBBBBOOBBBYO",
        ".OYBBBBBBBOOBYO.",
        ".OYBBBBBBBBBBYO.",
        "..OOYBBBBBBYOO..",
        "....OOYYYYOO....",
        "......OOOO......",
        "................"
      ],
      {
        O: "#141E36",
        Y: "#FACC15",
        G: "#FEF08A",
        B: "#E0F2FE",
        W: "#FFFFFF"
      }
    );
  }
  function createSkullIcon(scene, key) {
    drawPixelGrid(
      scene,
      key,
      [
        "....OOOOOOOO....",
        "..OOWWWWWWWWOO..",
        ".OWWWWWWWWWWWWO.",
        ".OWWWPPPPWWWWWO.",
        "OWWWWWWWWWWWWWWO",
        "OWWOOOWWWWOOOWWO",
        "OWWOOOWWWWOOOWWO",
        "OWWOOOWWWWOOOWWO",
        "OWWWWWWOOWWWWWWO",
        ".OWWWWWWWWWWWWO.",
        "..OOWWWWWWWWOO..",
        "...OWOOWWOOWO...",
        "...OWOOWWOOWO...",
        "....OOOOOOOO....",
        "................",
        "................"
      ],
      {
        O: "#141E36",
        W: "#FFE4E6",
        P: "#FFFFFF"
      }
    );
  }
  function createPeakIcon(scene, key) {
    drawPixelGrid(
      scene,
      key,
      [
        "........OOOOO...",
        "........OYYYO...",
        "........OYYYO...",
        "........O....",
        ".......OO.......",
        "......OWWO......",
        ".....OWWWWO.....",
        "....OWWWWWWO....",
        "...OSSWWWWWOO...",
        "..OSSSSSSSDDDO..",
        ".OSSSSSSDDDDDDO.",
        ".OSSSSSDDDDDDDO.",
        "OSSSSSSDDDDDDDDO",
        "OGGGGGGGGGGGGGGO",
        "OOOOOOOOOOOOOOOO",
        "................"
      ].map((r) => r.padEnd(16, ".")),
      {
        O: "#141E36",
        Y: "#FACC15",
        W: "#F8FAFC",
        S: "#94A3B8",
        D: "#475569",
        G: "#22C55E"
      }
    );
  }
  function createSoundOnIcon(scene, key) {
    drawPixelGrid(
      scene,
      key,
      [
        ".......OO.......",
        "......OWO..OO...",
        ".....OWWO...OG..",
        "..OOOWWWO..O.OG.",
        ".OWWWWWWO..OG.OG",
        ".OWWWWWWO...OG.G",
        ".OWWWWWWO...OG.G",
        ".OWWWWWWO...OG.G",
        ".OWWWWWWO..OG.OG",
        "..OOOWWWO..O.OG.",
        ".....OWWO...OG..",
        "......OWO..OO...",
        ".......OO.......",
        "................",
        "................",
        "................"
      ],
      {
        O: "#141E36",
        W: "#E2E8F0",
        G: "#A3E635"
      }
    );
  }
  function createSoundOffIcon(scene, key) {
    drawPixelGrid(
      scene,
      key,
      [
        ".......OO.......",
        "......OGO.......",
        ".....OGGO.......",
        "..OOOGGGO.R...R.",
        ".OGGGGGGO.RR.RR.",
        ".OGGGGGGO..RRR..",
        ".OGGGGGGO..RRR..",
        ".OGGGGGGO.RR.RR.",
        ".OGGGGGGO.R...R.",
        "..OOOGGGO.......",
        ".....OGGO.......",
        "......OGO.......",
        ".......OO.......",
        "................",
        "................",
        "................"
      ],
      {
        O: "#141E36",
        G: "#94A3B8",
        R: "#F43F5E"
      }
    );
  }
  function createCodexIcon(scene, key) {
    drawPixelGrid(
      scene,
      key,
      [
        "..OOOOOOOOOOOO..",
        ".OYYYYYYYYYYYYO.",
        ".OYOAAAAAAAAAYO.",
        ".OYOAAAAAAAAAYO.",
        ".OYOAAACCAAAAYO.",
        ".OYOAACCCCAAAYO.",
        ".OYOAAACCAAAAYO.",
        ".OYOAAAAAAAAAYO.",
        ".OYOAAAAAAAAAYO.",
        ".OYOAAAAAAAAAYO.",
        ".OYOOOOOOOOOOYO.",
        ".OYYYYYYYYYYYYO.",
        ".OWWWWWWWWWWWWO.",
        "..OOOOOOOOOOOO..",
        "................",
        "................"
      ],
      {
        O: "#141E36",
        Y: "#F59E0B",
        A: "#FDE047",
        C: "#38BDF8",
        W: "#FEF3C7"
      }
    );
  }
  function createCloseIcon(scene, key) {
    drawPixelGrid(
      scene,
      key,
      [
        "................",
        "..OOO......OOO..",
        ".ORRRO....ORRRO.",
        ".ORRRRO..ORRRRO.",
        "..ORRRROORRRRO..",
        "...ORRRRRRRRO...",
        "....ORRRRRRO....",
        "....ORRRRRRO....",
        "...ORRRRRRRRO...",
        "..ORRRROORRRRO..",
        ".ORRRRO..ORRRRO.",
        ".ORRRO....ORRRO.",
        "..OOO......OOO..",
        "................",
        "................",
        "................"
      ],
      {
        O: "#141E36",
        R: "#FB7185"
      }
    );
  }
  function createPlayIcon(scene, key) {
    drawPixelGrid(
      scene,
      key,
      [
        "................",
        "...OOO..........",
        "...OYYOO........",
        "...OYYYYOO......",
        "...OYYYYYYOO....",
        "...OYYYYYYYYOO..",
        "...OYYYYYYYYYYO.",
        "...OYYYYYYYYYYO.",
        "...OYYYYYYYYOO..",
        "...OYYYYYYOO....",
        "...OYYYYOO......",
        "...OYYOO........",
        "...OOO..........",
        "................",
        "................",
        "................"
      ],
      {
        O: "#141E36",
        Y: "#FEF08A"
      }
    );
  }
  function createReplayIcon(scene, key) {
    drawPixelGrid(
      scene,
      key,
      [
        ".....OOOOOO.....",
        "...OOYYYYYYOO...",
        "..OYYYYYYYYYYO..",
        ".OYYYOOOOOOYYYO.",
        ".OYYO......OYYO.",
        ".OYYO....OOYYYO.",
        ".OYYO...OYYYYYO.",
        ".OYYO....OOOOOO.",
        ".OYYO...........",
        ".OYYYOOOOOO.....",
        "..OYYYYYYYYO....",
        "...OOYYYYYYO....",
        ".....OOOOOO.....",
        "................",
        "................",
        "................"
      ],
      {
        O: "#141E36",
        Y: "#FEF08A"
      }
    );
  }
  function createMoveIcon(scene, key) {
    drawPixelGrid(
      scene,
      key,
      [
        "................",
        "................",
        "....OO....OO....",
        "...OCO....OCO...",
        "..OCCO....OCCO..",
        ".OCCCOOOOOOCCCO.",
        "OCCCCCCCCCCCCCCO",
        "OCCCCCCCCCCCCCCO",
        ".OCCCOOOOOOCCCO.",
        "..OCCO....OCCO..",
        "...OCO....OCO...",
        "....OO....OO....",
        "................",
        "................",
        "................",
        "................"
      ],
      {
        O: "#141E36",
        C: "#38BDF8"
      }
    );
  }
  function createJumpIcon(scene, key) {
    drawPixelGrid(
      scene,
      key,
      [
        ".......OO.......",
        "......OGGO......",
        ".....OGGGGO.....",
        "....OGGGGGGO....",
        "...OGGGOOGGGO...",
        "..OGGGO..OGGGO..",
        "..OOOO....OOOO..",
        ".......OO.......",
        "......OGGO......",
        ".....OGGGGO.....",
        "....OGGGGGGO....",
        "...OGGGOOGGGO...",
        "..OGGGO..OGGGO..",
        "..OOOO....OOOO..",
        "................",
        "................"
      ],
      {
        O: "#141E36",
        G: "#A3E635"
      }
    );
  }
  function createSwordIcon(scene, key) {
    drawPixelGrid(
      scene,
      key,
      [
        "...........OOOO.",
        "..........OWWWO.",
        ".........OWWCWO.",
        "........OWWCWO..",
        ".......OWWCWO...",
        "......OWWCWO....",
        "..OO.OWWCWO.....",
        "..OYOOWCWO......",
        "...OYYWOO.......",
        "...OYYYO........",
        "..OYOYYYO.......",
        ".OYYO.OYO.......",
        ".OYO...OO.......",
        ".OO.............",
        "................",
        "................"
      ],
      {
        O: "#141E36",
        W: "#F8FAFC",
        C: "#38BDF8",
        Y: "#F59E0B"
      }
    );
  }
  function createTrophyIcon(scene, key) {
    drawPixelGrid(
      scene,
      key,
      [
        "..OOOOOOOOOOOO..",
        ".OYYYYYYYYYYYYO.",
        "OOYGGYYYYYYYYYOO",
        "OYOYYGYYYYYYYYOY",
        "OYOYYYYYYYYYYYOY",
        "OOOYGYYYYYYYYOOO",
        "..OYYYYYYYYYYO..",
        "...OYYYYYYYYO...",
        "....OOYYYYOO....",
        "......OYYO......",
        "......OYYO......",
        "....OOYYYYOO....",
        "...OYYYYYYYYO...",
        "..OAAAAAAAAAAO..",
        "..OOOOOOOOOOOO..",
        "................"
      ],
      {
        O: "#141E36",
        Y: "#FACC15",
        G: "#FEF08A",
        A: "#D97706"
      }
    );
  }
  function createCheckpointBadge(scene, key, active) {
    drawPixelGrid(
      scene,
      key,
      [
        ".......OO.......",
        "......OAAO......",
        ".....OAAAAO.....",
        "..OOOOAAAAOOOO..",
        ".OAAAAAAAAAAAAO.",
        "..OAAABBBBAAAO..",
        "...OAAABBBAAO...",
        "...OAAAAAAAAO...",
        "..OAAAAOOAAAAO..",
        "..OAAAOO.OAAAO..",
        "..OOOO....OOOO..",
        "................"
      ],
      {
        O: "#141E36",
        A: active ? "#4ADE80" : "#94A3B8",
        B: active ? "#FEF08A" : "#CBD5E1"
      }
    );
  }
  function createSpringUpBadge(scene, key) {
    drawPixelGrid(
      scene,
      key,
      [
        ".......OO.......",
        "......OCCO......",
        ".....OCWWCO.....",
        "....OCWCCWCO....",
        "...OCCO..OCCO...",
        "..OOOO....OOOO..",
        ".......OO.......",
        "......OCCO......",
        ".....OCWWCO.....",
        "....OCWCCWCO....",
        "...OCCO..OCCO...",
        "..OOOO....OOOO.."
      ],
      {
        O: "#141E36",
        C: "#38BDF8",
        W: "#E0F2FE"
      }
    );
  }
  function createAqueductFlowBadge(scene, key) {
    drawPixelGrid(
      scene,
      key,
      [
        "....OO..........",
        "...OCCO....OO...",
        "..OCWWCO...OCO..",
        "..OCWCCO..OCCO..",
        ".OCCCCCCOOCCCCO.",
        ".OCCCCCCCCCCCCO.",
        "..OCCCCCOOCCCCO.",
        "...OOOO...OCCO..",
        "...........OCO..",
        "...........OO..."
      ],
      {
        O: "#141E36",
        C: "#38BDF8",
        W: "#E0F2FE"
      }
    );
  }
  function createCartDirBadge(scene, key) {
    drawPixelGrid(
      scene,
      key,
      [
        "........OO......",
        "........OYO.....",
        ".OOOOOO.OYYO....",
        "OYYYYYYOOYYYO...",
        "OYYYYYYYYYYYYO..",
        "OYYYYYYOOYYYO...",
        ".OOOOOO.OYYO....",
        "........OYO.....",
        "........OO......"
      ],
      {
        O: "#141E36",
        Y: "#FACC15"
      }
    );
  }

  // src/scenes/BootScene.ts
  var BootScene = class extends import_phaser.default.Scene {
    constructor() {
      super("BootScene");
    }
    preload() {
      const cx = this.scale.width / 2;
      const cy = this.scale.height / 2;
      const barBg = this.add.graphics();
      barBg.fillStyle(1318454, 0.9);
      barBg.fillRoundedRect(cx - 140, cy - 16, 280, 32, 6);
      barBg.lineStyle(3, 10741301, 1);
      barBg.strokeRoundedRect(cx - 140, cy - 16, 280, 32, 6);
      const barFill = this.add.graphics();
      this.add.text(cx, cy - 36, "\u50CF\u7D20\u5C71\u9876\u5927\u5192\u9669", {
        fontFamily: "'Noto Sans CJK SC', 'PingFang SC', 'Microsoft YaHei', sans-serif",
        fontSize: "22px",
        fontStyle: "bold",
        color: "#FEF08A",
        stroke: "#141E36",
        strokeThickness: 5
      }).setOrigin(0.5);
      this.load.on("progress", (val) => {
        barFill.clear();
        barFill.fillStyle(2278750, 1);
        barFill.fillRect(cx - 132, cy - 8, Math.max(8, 264 * val), 16);
      });
      this.load.image("bg_sky_castle", "assets/backgrounds/sky_castle.png");
      this.load.image("hero", "assets/sprites/hero.png");
      this.load.image("slime_red", "assets/sprites/slime_red.png");
      this.load.image("slime_orange", "assets/sprites/slime_orange.png");
      this.load.image("bat_purple", "assets/sprites/bat_purple.png");
      this.load.image("golem_rock", "assets/sprites/golem_rock.png");
      this.load.image("wisp_shadow", "assets/sprites/wisp_shadow.png");
      this.load.image("blacksmith_forge", "assets/sprites/blacksmith_forge.png");
      this.load.image("apple_tree", "assets/sprites/apple_tree.png");
      this.load.image("crate_arrow", "assets/sprites/crate_arrow.png");
      this.load.image("spring_pad", "assets/sprites/spring_pad.png");
      this.load.image("minecart", "assets/sprites/minecart.png");
      this.load.image("pulley_lift", "assets/sprites/pulley_lift.png");
      this.load.image("summit_shrine", "assets/sprites/summit_shrine.png");
      this.load.image("checkpoint_flag", "assets/sprites/checkpoint_flag.png");
      this.load.image("coin", "assets/sprites/coin.png");
      this.load.image("sapphire", "assets/sprites/sapphire.png");
      this.load.image("heart", "assets/sprites/heart.png");
      this.load.image("star", "assets/sprites/star.png");
      this.load.image("mushroom", "assets/sprites/mushroom.png");
      this.load.image("potion", "assets/sprites/potion.png");
      this.load.spritesheet("hero_run", "assets/sprites/hero_run_8x4.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("hero_attack", "assets/sprites/hero_attack_8x4.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("hero_jump", "assets/sprites/hero_jump_8x4.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("slime_red_hop", "assets/sprites/slime_red_hop_8x4.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("bat_purple_fly", "assets/sprites/bat_purple_fly_8x4.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("golem_rock_walk", "assets/sprites/golem_rock_walk_8x4.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.audio("bgm_adventure", "assets/audio/bgm_adventure.wav");
      this.load.audio("sfx_jump", "assets/audio/sfx_jump.wav");
      this.load.audio("sfx_double_jump", "assets/audio/sfx_double_jump.wav");
      this.load.audio("sfx_land", "assets/audio/sfx_land.wav");
      this.load.audio("sfx_slash", "assets/audio/sfx_slash.wav");
      this.load.audio("sfx_hit", "assets/audio/sfx_hit.wav");
      this.load.audio("sfx_coin", "assets/audio/sfx_coin.wav");
      this.load.audio("sfx_gem", "assets/audio/sfx_gem.wav");
      this.load.audio("sfx_heal", "assets/audio/sfx_heal.wav");
      this.load.audio("sfx_hurt", "assets/audio/sfx_hurt.wav");
      this.load.audio("sfx_spring", "assets/audio/sfx_spring.wav");
      this.load.audio("sfx_checkpoint", "assets/audio/sfx_checkpoint.wav");
      this.load.audio("sfx_victory", "assets/audio/sfx_victory.wav");
    }
    create() {
      ensurePixelTextures(this);
      this.registerAnimations();
      const startScenes = () => {
        this.scene.start("GameScene");
        this.scene.launch("HudScene");
      };
      if (document.fonts && document.fonts.ready) {
        Promise.race([
          document.fonts.ready,
          new Promise((resolve) => setTimeout(resolve, 400))
        ]).then(startScenes);
      } else {
        startScenes();
      }
    }
    registerAnimations() {
      if (!this.anims.exists("hero_run_anim")) {
        this.anims.create({
          key: "hero_run_anim",
          frames: this.anims.generateFrameNumbers("hero_run", { start: 2, end: 13 }),
          frameRate: 13,
          repeat: -1
        });
      }
      if (!this.anims.exists("hero_attack_anim")) {
        this.anims.create({
          key: "hero_attack_anim",
          frames: this.anims.generateFrameNumbers("hero_attack", {
            frames: [1, 3, 5, 7, 9, 11]
          }),
          frameRate: 20,
          repeat: 0
        });
      }
      if (!this.anims.exists("hero_jump_anim")) {
        this.anims.create({
          key: "hero_jump_anim",
          frames: this.anims.generateFrameNumbers("hero_jump", { start: 2, end: 11 }),
          frameRate: 12,
          repeat: 0
        });
      }
      if (!this.anims.exists("slime_red_anim")) {
        this.anims.create({
          key: "slime_red_anim",
          frames: this.anims.generateFrameNumbers("slime_red_hop", { start: 0, end: 13 }),
          frameRate: 10,
          repeat: -1
        });
      }
      if (!this.anims.exists("bat_purple_anim")) {
        this.anims.create({
          key: "bat_purple_anim",
          frames: this.anims.generateFrameNumbers("bat_purple_fly", { start: 0, end: 11 }),
          frameRate: 11,
          repeat: -1
        });
      }
      if (!this.anims.exists("golem_rock_anim")) {
        this.anims.create({
          key: "golem_rock_anim",
          frames: this.anims.generateFrameNumbers("golem_rock_walk", { start: 0, end: 13 }),
          frameRate: 9,
          repeat: -1
        });
      }
    }
  };

  // src/scenes/GameScene.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());
  var AudioManager = class {
    scene;
    bgm = null;
    unlocked = false;
    muted = false;
    constructor(scene) {
      this.scene = scene;
    }
    unlockAndStartBgm() {
      if (this.unlocked) {
        if (this.bgm && !this.bgm.isPlaying && !this.muted) {
          this.bgm.play();
        }
        return;
      }
      this.unlocked = true;
      const soundMgr = this.scene.sound;
      if (soundMgr.locked) {
        soundMgr.once(import_phaser2.default.Sound.Events.UNLOCKED, () => {
          this.startBgmInternal();
        });
      } else {
        this.startBgmInternal();
      }
    }
    startBgmInternal() {
      if (this.muted) return;
      if (!this.scene.cache.audio.exists("bgm_adventure")) return;
      if (!this.bgm) {
        this.bgm = this.scene.sound.add("bgm_adventure", {
          loop: true,
          volume: 0.34
        });
      }
      if (!this.bgm.isPlaying) {
        try {
          this.bgm.play();
        } catch {
        }
      }
    }
    playSfx(key, volume = 0.52) {
      if (this.muted) return;
      if (!this.scene.cache.audio.exists(key)) return;
      try {
        this.scene.sound.play(key, { volume });
      } catch {
      }
    }
    toggleMute() {
      this.muted = !this.muted;
      this.scene.sound.mute = this.muted;
      return this.muted;
    }
    isMuted() {
      return this.muted;
    }
    destroy() {
      if (this.bgm) {
        this.bgm.stop();
        this.bgm.destroy();
        this.bgm = null;
      }
    }
  };

  // src/levelData.ts
  var Y_SHIFT = 960;
  var WORLD_W = 1440;
  var WORLD_H = 2688 + Y_SHIFT;
  var START_POS = { x: 176, y: 2460 + Y_SHIFT };
  var OLD_SUMMIT_POS = { x: 720, y: 256 + Y_SHIFT };
  var SUMMIT_POS = { x: 720, y: 256 };
  var PLATFORMS = [
    // =========================================================================
    // TIER 1: 山脚溪谷与铁匠营地 (v3 y = 2560..2240 -> shifted +960)
    // =========================================================================
    // P00: Starting left mossy cliff
    { x: 0, y: 2528 + Y_SHIFT, w: 384, h: 160, style: "grass" },
    // P01-P02: Stepping stone islands across the base river
    { x: 448, y: 2560 + Y_SHIFT, w: 96, h: 128, style: "grass" },
    { x: 608, y: 2528 + Y_SHIFT, w: 128, h: 160, style: "grass" },
    // P03: Right lower cliff: Blacksmith Forge Camp! (ends at 1184 so P04 has zero overhang)
    { x: 800, y: 2496 + Y_SHIFT, w: 384, h: 192, style: "grass" },
    // P04: Step up on far right beside blacksmith camp (dy=112 from P03, zero overhang)
    { x: 1216, y: 2384 + Y_SHIFT, w: 224, h: 32, style: "grass" },
    // P05: Mid-right terrace above blacksmith roof (dy=112 from P04, 192px clearance over P03)
    { x: 832, y: 2272 + Y_SHIFT, w: 320, h: 32, style: "grass" },
    // P06: Left cliff above starting valley (128px clearance over P00, clear launch at x=288..384)
    { x: 0, y: 2368 + Y_SHIFT, w: 256, h: 32, style: "grass" },
    // P07: Mid-left stepping terrace (dy=128 from P06, 146px clearance under Rope Bridge)
    { x: 352, y: 2240 + Y_SHIFT, w: 224, h: 32, style: "grass" },
    // =========================================================================
    // TIER 2: 吊桥与中央大瀑布 (v3 y = 2144..1728 -> shifted +960)
    // =========================================================================
    // P08: Left Apple Tree cliff (256px clearance over P06)
    { x: 0, y: 2080 + Y_SHIFT, w: 320, h: 32, style: "grass" },
    // P09: Iconic Suspension Rope Bridge spanning the central chasm!
    { x: 320, y: 2080 + Y_SHIFT, w: 288, h: 32, style: "bridge" },
    // P10: Central grassy plaza at the foot of the Central Waterfall (160px clearance over P05)
    { x: 608, y: 2080 + Y_SHIFT, w: 480, h: 32, style: "grass" },
    // P11: Right cliff beside the pulley lift (dy=128 from P05, 208px clearance over P04)
    { x: 1184, y: 2144 + Y_SHIFT, w: 256, h: 32, style: "grass" },
    // P12: Mid-left floating grassy island (128px clearance over P09)
    { x: 352, y: 1920 + Y_SHIFT, w: 224, h: 32, style: "grass" },
    // P13: Mid-left upper cliff (dy=128 from P12, 256px clearance over P08)
    { x: 0, y: 1792 + Y_SHIFT, w: 288, h: 32, style: "grass" },
    // P14: Top of the Central Waterfall cliff (320px clearance over P10)
    { x: 672, y: 1728 + Y_SHIFT, w: 416, h: 32, style: "grass" },
    // P15: Far-right mossy stone tower terrace (224px clearance over P11)
    { x: 1184, y: 1888 + Y_SHIFT, w: 256, h: 32, style: "ruin" },
    // =========================================================================
    // TIER 3: 遗迹石阶与机关箱 (v3 y = 1632..1184 -> shifted +960)
    // =========================================================================
    // P16: Floating stepping island from waterfall top toward left ruins (256px clearance over P12)
    { x: 384, y: 1632 + Y_SHIFT, w: 224, h: 32, style: "ruin" },
    // P17: Left Stone Ruin Deck (Rock Golem patrol! 256px clearance over P13)
    { x: 0, y: 1504 + Y_SHIFT, w: 352, h: 32, style: "ruin" },
    // P18: Central ancient ruin arch platform (192px clearance over P16)
    { x: 448, y: 1408 + Y_SHIFT, w: 352, h: 32, style: "ruin" },
    // P19: Right stone ruin cliff (352px clearance over P14)
    { x: 896, y: 1344 + Y_SHIFT, w: 544, h: 32, style: "ruin" },
    // P20: Upper-right ruin ledge (128px clearance over P19, clear launch at x=960..1152)
    { x: 1152, y: 1184 + Y_SHIFT, w: 288, h: 32, style: "ruin" },
    // P21: Central-left upper ruin terrace (Checkpoint 4, 192px clearance over P18)
    { x: 576, y: 1184 + Y_SHIFT, w: 416, h: 32, style: "ruin" },
    // P22: Far-left treasure alcove (256px clearance over P17)
    { x: 64, y: 1216 + Y_SHIFT, w: 256, h: 32, style: "grass" },
    // =========================================================================
    // TIER 4: 矿车铁道与暗影崖 (v3 y = 1024..608 -> shifted +960)
    // =========================================================================
    // P23: Left minecart station (160px clearance over P22)
    { x: 0, y: 1024 + Y_SHIFT, w: 320, h: 32, style: "ruin" },
    // P24: Right minecart station (Minecart 1 bridges x=352..992, 128px clearance over P20)
    { x: 1024, y: 1024 + Y_SHIFT, w: 416, h: 32, style: "ruin" },
    // P25: Upper-right cliff step (128px clearance over P24, clear launch at x=1024..1184)
    { x: 1184, y: 864 + Y_SHIFT, w: 256, h: 32, style: "grass" },
    // P26: Upper minecart station right (dy=64 from P25, 192px clearance over Minecart 1)
    { x: 864, y: 800 + Y_SHIFT, w: 288, h: 32, style: "ruin" },
    // P27: Upper minecart station left (Minecart 2 bridges x=352..832, 192px clearance over P23)
    { x: 0, y: 800 + Y_SHIFT, w: 320, h: 32, style: "ruin" },
    // P28: Floating sky bridge island (128px clearance over Minecart 2)
    { x: 352, y: 640 + Y_SHIFT, w: 288, h: 32, style: "grass" },
    // P29: Checkpoint 6 plateau (160px clearance over P26)
    { x: 704, y: 608 + Y_SHIFT, w: 448, h: 32, style: "grass" },
    // =========================================================================
    // TIER 5: 云巅驿站 (Original Summit Ascent, v3 y = 480..256 -> shifted +960)
    // =========================================================================
    // P30: Right sky cliff (dy=128 from P29, zero overhang)
    { x: 1184, y: 480 + Y_SHIFT, w: 256, h: 32, style: "grass" },
    // P31: Left sky cliff (288px clearance over P27, zero overhang over P28)
    { x: 64, y: 480 + Y_SHIFT, w: 256, h: 32, style: "grass" },
    // P32: Guarded penultimate sky terrace (160px clearance over P29)
    { x: 448, y: 416 + Y_SHIFT, w: 544, h: 32, style: "ruin" },
    // P33: Original Mountain Summit Plateau -> Now Gateway Checkpoint to the Sky Mine!
    { x: 544, y: 256 + Y_SHIFT, w: 352, h: 32, style: "grass" },
    // =========================================================================
    // TIER 6 (NEW!): 云霄晶矿洞与空中铁道 (y = 1088 up to 256)
    // =========================================================================
    // P34: Sky Mine East Entrance Deck (dy=128 from P33, zero overhang, 320px over P30)
    { x: 960, y: 1088, w: 384, h: 32, style: "mine" },
    // P35: Sky Mine West Rail Terminal (Minecart 3 bridges x=384..928 at y=1024)
    { x: 64, y: 1024, w: 288, h: 32, style: "mine" },
    // P36: West Crystal Ledge (128px clearance over P35; open launch at x=224..352)
    { x: 0, y: 864, w: 224, h: 32, style: "mine" },
    // P37: Central Crystal Cavern Hub (dy=128 from P36, Checkpoint 8, 256px over Minecart 3)
    { x: 320, y: 736, w: 448, h: 32, style: "mine" },
    // P38: East Cavern Shaft Deck (horizontal gap=128 from P37, 320px clearance over P34)
    { x: 896, y: 736, w: 544, h: 32, style: "mine" },
    // P39: Upper East Express Rail Terminal (128px over P38; open spring launch at x=896..1024)
    { x: 1024, y: 576, w: 416, h: 32, style: "mine" },
    // P40: Upper West Outpost (Minecart 4 bridges x=416..992 at y=576; Checkpoint 9)
    { x: 64, y: 576, w: 320, h: 32, style: "mine" },
    // P41: Final Sky Mine Suspension Bridge (146px clearance over P40, clear launch at x=64..288)
    { x: 288, y: 416, w: 288, h: 32, style: "bridge" },
    // P42: Optional East Sky Crystal Terrace (128px clearance over P39, bonus treasure)
    { x: 864, y: 416, w: 288, h: 32, style: "ruin" },
    // P43: True Final Cloud-Summit Shrine Plateau! (128px clearance over P41, wide launch deck)
    { x: 544, y: 256, w: 352, h: 32, style: "grass" }
  ];
  var WATERFALLS = [
    // Central cascading waterfall right beside the central plaza & pulley lift
    { x: 832, topY: 1728 + Y_SHIFT, bottomY: 2080 + Y_SHIFT, width: 64 },
    // Lower waterfall spill from central cliff into the base river
    { x: 704, topY: 2112 + Y_SHIFT, bottomY: 2624 + Y_SHIFT, width: 48 }
  ];
  var MINE_LANTERNS = [
    { x: 1008, y: 1088 },
    { x: 1300, y: 1088 },
    { x: 112, y: 1024 },
    { x: 368, y: 736 },
    { x: 728, y: 736 },
    { x: 1384, y: 736 },
    { x: 1392, y: 576 },
    { x: 104, y: 576 }
  ];
  var CHECKPOINTS = [
    { id: 1, x: 880, y: 2496 + Y_SHIFT, tierName: "\u94C1\u5320\u8425\u5730" },
    { id: 2, x: 736, y: 2080 + Y_SHIFT, tierName: "\u7011\u5E03\u6808\u9053" },
    { id: 3, x: 760, y: 1728 + Y_SHIFT, tierName: "\u7011\u5E03\u5D16\u9876" },
    { id: 4, x: 672, y: 1184 + Y_SHIFT, tierName: "\u53E4\u8FF9\u77F3\u53F0" },
    { id: 5, x: 1088, y: 1024 + Y_SHIFT, tierName: "\u94C1\u9053\u4E1C\u7AD9" },
    { id: 6, x: 896, y: 608 + Y_SHIFT, tierName: "\u4E91\u7AEF\u77FF\u9053" },
    { id: 7, x: 720, y: 256 + Y_SHIFT, tierName: "\u4E91\u5DC5\u9A7F\u7AD9" },
    { id: 8, x: 400, y: 736, tierName: "\u6676\u77FF\u4E2D\u8F6C\u7AD9" },
    { id: 9, x: 160, y: 576, tierName: "\u5929\u7A79\u524D\u54E8" }
  ];
  var PULLEY_LIFTS = [
    // Iconic central waterfall wooden pulley lift (in clear shaft between P10 & P11)
    { x: 1136, topY: 1744 + Y_SHIFT, bottomY: 2080 + Y_SHIFT, speed: 95 },
    // Upper summit approach pulley lift on the left cliff (clear shaft between P31 & P32)
    { x: 384, topY: 272 + Y_SHIFT, bottomY: 480 + Y_SHIFT, speed: 105 }
  ];
  var MINECARTS = [
    // Lower minecart rail track (Tier 4)
    { minX: 352, maxX: 992, y: 1024 + Y_SHIFT, speed: 135 },
    // Upper minecart rail track (Tier 4)
    { minX: 352, maxX: 832, y: 800 + Y_SHIFT, speed: 155 },
    // Sky Mine Lower Express Rail (Tier 6)
    { minX: 384, maxX: 928, y: 1024, speed: 165 },
    // Sky Mine Upper Express Rail (Tier 6)
    { minX: 416, maxX: 992, y: 576, speed: 175 }
  ];
  var SPRINGS = [
    { x: 1152, y: 2496 + Y_SHIFT, power: -720 },
    // Clear sky on P03 right edge
    { x: 1248, y: 1888 + Y_SHIFT, power: -720 },
    // Clear sky on P15
    { x: 256, y: 1792 + Y_SHIFT, power: -640 },
    // Gentle boost on P13 toward P16
    { x: 1088, y: 1344 + Y_SHIFT, power: -720 },
    // Clear sky on P19 launching to P20
    { x: 1120, y: 1024 + Y_SHIFT, power: -700 },
    // Clear sky on P24 launching to P25
    { x: 1280, y: 480 + Y_SHIFT, power: -720 },
    // Clear sky on P30 launching to P32
    { x: 944, y: 736, power: -720 }
    // Clear sky shaft on P38 launching to P39
  ];
  var CRATES = [
    { x: 1112, y: 2272 + Y_SHIFT, bouncePower: -640, hasBonusCoin: true },
    // Clear sky on P05 right edge
    { x: 496, y: 1632 + Y_SHIFT, bouncePower: -640, hasBonusCoin: true },
    // P16
    { x: 624, y: 1408 + Y_SHIFT, bouncePower: -640, hasBonusCoin: true },
    // P18
    { x: 928, y: 1184 + Y_SHIFT, bouncePower: -660, hasBonusCoin: true },
    // Clear sky on P21 right edge
    { x: 464, y: 640 + Y_SHIFT, bouncePower: -660, hasBonusCoin: true },
    // Clear sky on P28
    { x: 288, y: 1024, bouncePower: -660, hasBonusCoin: true },
    // Clear sky on P35 launching to P36
    { x: 240, y: 576, bouncePower: -660, hasBonusCoin: true }
    // Clear sky on P40 launching to P41
  ];
  var ENEMIES = [
    // Tier 1
    { type: "slime_red", x: 960, y: 2496 + Y_SHIFT, minX: 832, maxX: 1104, speed: 65 },
    { type: "slime_orange", x: 960, y: 2272 + Y_SHIFT, minX: 864, maxX: 1072, speed: 75 },
    // Tier 2
    { type: "slime_red", x: 140, y: 2080 + Y_SHIFT, minX: 48, maxX: 280, speed: 60 },
    { type: "slime_orange", x: 920, y: 1728 + Y_SHIFT, minX: 816, maxX: 1048, speed: 75 },
    { type: "bat_purple", x: 460, y: 1990 + Y_SHIFT, minX: 280, maxX: 640, speed: 95 },
    // Tier 3
    { type: "golem_rock", x: 180, y: 1504 + Y_SHIFT, minX: 48, maxX: 310, speed: 55 },
    { type: "bat_purple", x: 680, y: 1296 + Y_SHIFT, minX: 480, maxX: 880, speed: 105 },
    { type: "slime_orange", x: 1160, y: 1344 + Y_SHIFT, minX: 928, maxX: 1380, speed: 80 },
    { type: "slime_red", x: 780, y: 1184 + Y_SHIFT, minX: 710, maxX: 890, speed: 70 },
    // Tier 4
    { type: "wisp_shadow", x: 640, y: 928 + Y_SHIFT, minX: 360, maxX: 920, speed: 110 },
    { type: "slime_orange", x: 1260, y: 1024 + Y_SHIFT, minX: 1168, maxX: 1400, speed: 80 },
    { type: "bat_purple", x: 600, y: 716 + Y_SHIFT, minX: 320, maxX: 840, speed: 110 },
    { type: "wisp_shadow", x: 960, y: 528 + Y_SHIFT, minX: 740, maxX: 1140, speed: 115 },
    // Tier 5
    { type: "golem_rock", x: 720, y: 416 + Y_SHIFT, minX: 544, maxX: 896, speed: 62 },
    // Tier 6 (Post-Summit Sky Mine & Rails - smooth escalation)
    { type: "slime_orange", x: 1152, y: 1088, minX: 1024, maxX: 1296, speed: 85 },
    { type: "bat_purple", x: 640, y: 928, minX: 400, maxX: 880, speed: 112 },
    { type: "golem_rock", x: 620, y: 736, minX: 496, maxX: 736, speed: 65 },
    { type: "slime_red", x: 1160, y: 736, minX: 1024, maxX: 1360, speed: 82 },
    { type: "wisp_shadow", x: 700, y: 484, minX: 460, maxX: 940, speed: 118 },
    { type: "bat_purple", x: 680, y: 344, minX: 432, maxX: 928, speed: 110 }
  ];
  var COLLECTIBLES = [
    // Tier 1 coins & mushroom
    { type: "coin", x: 256, y: 2480 + Y_SHIFT },
    { type: "coin", x: 320, y: 2480 + Y_SHIFT },
    { type: "coin", x: 496, y: 2512 + Y_SHIFT },
    { type: "coin", x: 672, y: 2480 + Y_SHIFT },
    { type: "mushroom", x: 1328, y: 2336 + Y_SHIFT },
    { type: "coin", x: 912, y: 2224 + Y_SHIFT },
    { type: "coin", x: 976, y: 2224 + Y_SHIFT },
    { type: "sapphire", x: 464, y: 2192 + Y_SHIFT },
    // Tier 2 bridge & waterfall
    { type: "coin", x: 384, y: 2032 + Y_SHIFT },
    { type: "coin", x: 448, y: 2024 + Y_SHIFT },
    { type: "coin", x: 512, y: 2032 + Y_SHIFT },
    { type: "coin", x: 896, y: 2032 + Y_SHIFT },
    { type: "heart", x: 464, y: 1872 + Y_SHIFT },
    { type: "coin", x: 1136, y: 1940 + Y_SHIFT },
    { type: "coin", x: 1136, y: 1856 + Y_SHIFT },
    { type: "sapphire", x: 1328, y: 1840 + Y_SHIFT },
    { type: "coin", x: 832, y: 1680 + Y_SHIFT },
    { type: "coin", x: 896, y: 1680 + Y_SHIFT },
    // Tier 3 ruins
    { type: "coin", x: 512, y: 1360 + Y_SHIFT },
    { type: "coin", x: 576, y: 1360 + Y_SHIFT },
    { type: "star", x: 160, y: 1456 + Y_SHIFT },
    { type: "potion", x: 1296, y: 1136 + Y_SHIFT },
    { type: "sapphire", x: 192, y: 1168 + Y_SHIFT },
    { type: "coin", x: 768, y: 1136 + Y_SHIFT },
    { type: "coin", x: 832, y: 1136 + Y_SHIFT },
    // Tier 4 minecarts & sky cliffs
    { type: "coin", x: 528, y: 960 + Y_SHIFT },
    { type: "coin", x: 640, y: 960 + Y_SHIFT },
    { type: "coin", x: 752, y: 960 + Y_SHIFT },
    { type: "heart", x: 1312, y: 816 + Y_SHIFT },
    { type: "coin", x: 512, y: 736 + Y_SHIFT },
    { type: "coin", x: 608, y: 736 + Y_SHIFT },
    { type: "sapphire", x: 144, y: 752 + Y_SHIFT },
    { type: "star", x: 528, y: 592 + Y_SHIFT },
    // Tier 5 original summit gateway
    { type: "coin", x: 192, y: 432 + Y_SHIFT },
    { type: "coin", x: 1248, y: 432 + Y_SHIFT },
    { type: "sapphire", x: 560, y: 368 + Y_SHIFT },
    { type: "sapphire", x: 880, y: 368 + Y_SHIFT },
    { type: "coin", x: 624, y: 208 + Y_SHIFT },
    { type: "coin", x: 816, y: 208 + Y_SHIFT },
    // Tier 6 (NEW!) Post-Summit Sky Mine & Rails
    { type: "coin", x: 1088, y: 1040 },
    { type: "coin", x: 1184, y: 1040 },
    { type: "coin", x: 512, y: 960 },
    { type: "coin", x: 640, y: 960 },
    { type: "coin", x: 768, y: 960 },
    { type: "heart", x: 112, y: 816 },
    { type: "coin", x: 544, y: 688 },
    { type: "coin", x: 640, y: 688 },
    { type: "sapphire", x: 1248, y: 688 },
    { type: "coin", x: 1184, y: 528 },
    { type: "coin", x: 1264, y: 528 },
    { type: "coin", x: 560, y: 512 },
    { type: "sapphire", x: 704, y: 512 },
    { type: "coin", x: 848, y: 512 },
    { type: "potion", x: 104, y: 528 },
    { type: "coin", x: 384, y: 368 },
    { type: "coin", x: 464, y: 368 },
    { type: "sapphire", x: 1008, y: 368 },
    { type: "star", x: 624, y: 208 },
    { type: "star", x: 816, y: 208 }
  ];

  // src/platform.ts
  var RECORD_KEY = "pixel_summit_records_v1";
  var memoryFallback = /* @__PURE__ */ new Map();
  var DEFAULT_RECORD = {
    bestTimeMs: null,
    bestCoins: 0,
    summitsReached: 0
  };
  function safeLocalGet(key) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return memoryFallback.get(key) ?? null;
    }
  }
  function safeLocalSet(key, value) {
    memoryFallback.set(key, value);
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
    }
  }
  async function loadLifetimeRecord() {
    try {
      const storage = window.pillowfort?.storage;
      let raw = null;
      if (storage) {
        raw = await Promise.race([
          storage.get(RECORD_KEY, null),
          new Promise((resolve) => setTimeout(() => resolve(null), 600))
        ]);
      } else {
        raw = safeLocalGet(RECORD_KEY);
      }
      if (!raw || typeof raw !== "object") {
        return { ...DEFAULT_RECORD };
      }
      const obj = raw;
      return {
        bestTimeMs: typeof obj.bestTimeMs === "number" && Number.isFinite(obj.bestTimeMs) && obj.bestTimeMs > 0 ? obj.bestTimeMs : null,
        bestCoins: typeof obj.bestCoins === "number" && Number.isFinite(obj.bestCoins) && obj.bestCoins >= 0 ? obj.bestCoins : 0,
        summitsReached: typeof obj.summitsReached === "number" && Number.isFinite(obj.summitsReached) && obj.summitsReached >= 0 ? obj.summitsReached : 0
      };
    } catch {
      return { ...DEFAULT_RECORD };
    }
  }
  async function saveLifetimeRecord(record) {
    try {
      const storage = window.pillowfort?.storage;
      if (storage) {
        await storage.set(RECORD_KEY, record);
      } else {
        safeLocalSet(RECORD_KEY, record);
      }
    } catch {
    }
  }
  function setTouchGamepadActive(active) {
    try {
      if (active) {
        window.pillowfort?.gamepad?.setControls({
          dpad: "arrows",
          a: { label: "\u8DF3\u8DC3", key: "Space" },
          b: { label: "\u6325\u5251", key: "J" }
        });
      } else {
        window.pillowfort?.gamepad?.setControls(null);
      }
    } catch {
    }
  }

  // src/scenes/GameScene.ts
  var HERO_SCALE = 0.21;
  var MOVE_SPEED = 242;
  var JUMP_VY = -560;
  var DOUBLE_JUMP_VY = -520;
  var COYOTE_MS = 115;
  var JUMP_BUFFER_MS = 120;
  var ATTACK_DURATION_MS = 260;
  var ATTACK_COOLDOWN_MS = 320;
  var INVULN_MS = 1100;
  var MAX_LIVES = 3;
  var GameScene = class extends import_phaser3.default.Scene {
    audio;
    screen = "title";
    record = { bestTimeMs: null, bestCoins: 0, summitsReached: 0 };
    // World layers
    bgTile;
    waterfallTiles = [];
    riverSurface;
    platforms;
    springs;
    crates;
    collectibles;
    movingPlatforms = [];
    enemies = [];
    checkpoints = [];
    mechanismBadges = [];
    summitZone;
    // Player state
    player;
    facing = 1;
    lives = MAX_LIVES;
    deaths = 0;
    score = 0;
    coins = 0;
    sapphires = 0;
    stars = 0;
    elapsedMs = 0;
    speedBoostUntil = 0;
    invulnUntil = 0;
    canDoubleJump = true;
    coyoteTimer = 0;
    jumpBufferTimer = 0;
    wasOnGround = true;
    peakFallVy = 0;
    squashTween = null;
    isAttacking = false;
    attackTimer = 0;
    attackCooldown = 0;
    attackHitIds = /* @__PURE__ */ new Set();
    slashFx = null;
    respawnPos = { x: START_POS.x, y: START_POS.y };
    currentCheckpointId = 0;
    currentTierName = "\u5C71\u811A\u6EAA\u8C37";
    paused = false;
    // Input
    cursors;
    keys;
    prevGpJump = false;
    prevGpAttack = false;
    resizeHandler = null;
    constructor() {
      super("GameScene");
    }
    init() {
      this.screen = "title";
      this.facing = 1;
      this.lives = MAX_LIVES;
      this.deaths = 0;
      this.score = 0;
      this.coins = 0;
      this.sapphires = 0;
      this.stars = 0;
      this.elapsedMs = 0;
      this.speedBoostUntil = 0;
      this.invulnUntil = 0;
      this.canDoubleJump = true;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      this.wasOnGround = true;
      this.peakFallVy = 0;
      this.squashTween = null;
      this.isAttacking = false;
      this.attackTimer = 0;
      this.attackCooldown = 0;
      this.attackHitIds.clear();
      this.respawnPos = { x: START_POS.x, y: START_POS.y };
      this.currentCheckpointId = 0;
      this.currentTierName = "\u5C71\u811A\u6EAA\u8C37";
      this.paused = false;
      this.waterfallTiles = [];
      this.movingPlatforms = [];
      this.enemies = [];
      this.checkpoints = [];
      this.mechanismBadges = [];
      this.slashFx = null;
    }
    create() {
      this.audio = new AudioManager(this);
      loadLifetimeRecord().then((rec) => {
        this.record = rec;
        this.emitStateUpdate();
      });
      this.physics.world.setBounds(0, 0, WORLD_W, WORLD_H);
      this.bgTile = this.add.tileSprite(0, 0, 1280, 720, "bg_sky_castle").setOrigin(0, 0).setScrollFactor(0).setDepth(-50);
      this.buildWaterfallsAndRiver();
      this.buildPlatforms();
      this.buildLandmarks();
      this.buildCheckpoints();
      this.buildMechanisms();
      this.buildCollectibles();
      this.buildEnemies();
      this.buildPlayer();
      this.setupColliders();
      this.cameras.main.setBounds(0, 0, WORLD_W, WORLD_H);
      this.cameras.main.startFollow(this.player, true, 0.12, 0.14);
      this.applyResponsiveCamera();
      this.resizeHandler = () => this.applyResponsiveCamera();
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = null;
        }
        setTouchGamepadActive(false);
        this.audio.destroy();
      });
      this.setupInput();
      this.registerWindowHandle();
      setTouchGamepadActive(false);
      this.emitStateUpdate();
    }
    applyResponsiveCamera() {
      const cam = this.cameras.main;
      if (!cam) return;
      const vw = this.scale.width;
      const vh = this.scale.height;
      const targetVisibleW = vw < 680 ? 520 : vw < 960 ? 680 : 800;
      const zoom = import_phaser3.default.Math.Clamp(vw / targetVisibleW, 1, 2);
      cam.setZoom(zoom);
      if (this.bgTile) {
        const bgW = Math.ceil(vw / zoom) + 4;
        const bgH = Math.ceil(vh / zoom) + 4;
        this.bgTile.setSize(bgW, bgH);
        const scaleY = bgH / 1024;
        this.bgTile.setTileScale(scaleY, scaleY);
        this.bgTile.setPosition((vw - bgW) / 2, (vh - bgH) / 2);
      }
    }
    buildWaterfallsAndRiver() {
      for (const wf of WATERFALLS) {
        const h = wf.bottomY - wf.topY;
        const ts = this.add.tileSprite(wf.x, wf.topY, wf.width, h, "tile_waterfall").setOrigin(0, 0).setDepth(-15);
        this.waterfallTiles.push(ts);
        const foam = this.add.graphics().setDepth(-12);
        foam.fillStyle(14742270, 0.9);
        foam.fillRect(wf.x - 10, wf.bottomY - 8, wf.width + 20, 10);
        foam.fillStyle(16777215, 1);
        foam.fillRect(wf.x - 4, wf.bottomY - 12, wf.width + 8, 6);
      }
      this.riverSurface = this.add.tileSprite(0, WORLD_H - 64, WORLD_W, 64, "tile_water_surface").setOrigin(0, 0).setDepth(-10);
    }
    buildPlatforms() {
      this.platforms = this.physics.add.staticGroup();
      for (const p of PLATFORMS) {
        if (p.style === "bridge") {
          this.add.tileSprite(p.x, p.y - 6, p.w, 24, "tile_bridge").setOrigin(0, 0).setDepth(2);
        } else {
          const topKey = p.style === "grass" ? "tile_cliff_grass" : p.style === "mine" ? "tile_mine_top" : "tile_ruin_top";
          const bodyKey = p.style === "grass" ? "tile_cliff_body" : p.style === "mine" ? "tile_mine_body" : "tile_ruin_body";
          this.add.tileSprite(p.x, p.y, p.w, 32, topKey).setOrigin(0, 0).setDepth(2);
          if (p.h > 32) {
            this.add.tileSprite(p.x, p.y + 32, p.w, p.h - 32, bodyKey).setOrigin(0, 0).setDepth(1);
          }
          const outline = this.add.graphics().setDepth(3);
          outline.fillStyle(1318454, 1);
          outline.fillRect(p.x, p.y, 2, p.h);
          outline.fillRect(p.x + p.w - 2, p.y, 2, p.h);
          outline.fillRect(p.x, p.y + p.h - 2, p.w, 2);
          if (p.style === "grass" && p.w >= 160) {
            outline.fillStyle(1409085, 1);
            outline.fillRect(p.x + 18, p.y + 14, 6, 18);
            outline.fillStyle(8702998, 1);
            outline.fillRect(p.x + 20, p.y + 16, 4, 12);
            outline.fillStyle(1409085, 1);
            outline.fillRect(p.x + p.w - 26, p.y + 14, 6, 22);
            outline.fillStyle(4906624, 1);
            outline.fillRect(p.x + p.w - 24, p.y + 16, 4, 16);
          }
        }
        const colliderH = p.style === "bridge" ? 14 : p.h;
        const zone = this.add.zone(p.x + p.w / 2, p.y + colliderH / 2, p.w, colliderH);
        this.physics.add.existing(zone, true);
        this.platforms.add(zone);
      }
      for (const mc of MINECARTS) {
        const railW = mc.maxX - mc.minX + 64;
        this.add.tileSprite(mc.minX - 32, mc.y - 6, railW, 16, "tile_rail").setOrigin(0, 0).setDepth(1);
        const bumper = this.add.graphics().setDepth(2);
        for (const bx of [mc.minX - 32, mc.maxX + 24]) {
          bumper.fillStyle(1318454, 1);
          bumper.fillRect(bx, mc.y - 16, 8, 16);
          bumper.fillStyle(16436245, 1);
          bumper.fillRect(bx + 2, mc.y - 14, 4, 4);
          bumper.fillStyle(15680580, 1);
          bumper.fillRect(bx + 2, mc.y - 8, 4, 4);
        }
      }
    }
    buildLandmarks() {
      this.add.image(348, 2530 + Y_SHIFT, "prop_aqueduct").setOrigin(0.5, 1).setScale(0.76).setDepth(0);
      const aqBadgeY = 2530 + Y_SHIFT - 70;
      const aqBadge = this.add.image(356, aqBadgeY, "badge_aqueduct_flow").setOrigin(0.5).setScale(0.72).setDepth(3);
      this.mechanismBadges.push({ sprite: aqBadge, baseY: aqBadgeY, phase: 0.4 });
      this.add.image(1016, 2500 + Y_SHIFT, "blacksmith_forge").setOrigin(0.5, 1).setScale(0.38).setDepth(0);
      this.add.image(112, 2084 + Y_SHIFT, "apple_tree").setOrigin(0.5, 1).setScale(0.38).setDepth(0);
      this.add.image(OLD_SUMMIT_POS.x - 128, OLD_SUMMIT_POS.y + 2, "prop_mine_lantern").setOrigin(0.5, 1).setDepth(0);
      this.add.image(OLD_SUMMIT_POS.x + 128, OLD_SUMMIT_POS.y + 2, "prop_mine_lantern").setOrigin(0.5, 1).setFlipX(true).setDepth(0);
      for (const ln of MINE_LANTERNS) {
        this.add.image(ln.x, ln.y + 2, "prop_mine_lantern").setOrigin(0.5, 1).setDepth(0);
      }
      this.add.image(SUMMIT_POS.x, SUMMIT_POS.y + 4, "summit_shrine").setOrigin(0.5, 1).setScale(0.46).setDepth(1);
      this.summitZone = this.add.zone(SUMMIT_POS.x, SUMMIT_POS.y - 54, 88, 108);
      this.physics.add.existing(this.summitZone, true);
    }
    buildCheckpoints() {
      for (const cp of CHECKPOINTS) {
        const sp = this.add.image(cp.x, cp.y + 2, "checkpoint_flag").setOrigin(0.5, 1).setScale(0.24).setDepth(2).setAlpha(0.75);
        const badgeY = cp.y - 68;
        const badge = this.add.image(cp.x, badgeY, "badge_checkpoint_idle").setOrigin(0.5).setScale(0.75).setDepth(4);
        this.mechanismBadges.push({
          sprite: badge,
          baseY: badgeY,
          phase: cp.id * 1.1
        });
        this.checkpoints.push({
          id: cp.id,
          x: cp.x,
          y: cp.y,
          tierName: cp.tierName,
          sprite: sp,
          badge,
          activated: false
        });
      }
    }
    buildMechanisms() {
      this.springs = this.physics.add.staticGroup();
      for (const s of SPRINGS) {
        const sp = this.springs.create(s.x, s.y + 2, "spring_pad");
        sp.setOrigin(0.5, 1).setScale(0.18).setDepth(4);
        sp.setData("power", s.power ?? -760);
        sp.refreshBody();
        const upY = s.y - 46;
        const upBadge = this.add.image(s.x, upY, "badge_spring_up").setOrigin(0.5).setScale(0.72).setDepth(6);
        this.mechanismBadges.push({
          sprite: upBadge,
          baseY: upY,
          phase: s.x * 0.02 % (Math.PI * 2)
        });
      }
      this.crates = this.physics.add.staticGroup();
      for (const c of CRATES) {
        const cr = this.crates.create(c.x, c.y + 2, "crate_arrow");
        cr.setOrigin(0.5, 1).setScale(0.18).setDepth(4);
        cr.setData("bouncePower", c.bouncePower ?? -650);
        cr.setData("hasBonusCoin", c.hasBonusCoin ?? true);
        cr.refreshBody();
      }
      for (const pl of PULLEY_LIFTS) {
        const ropeGfx = this.add.graphics().setDepth(1);
        const lift = this.physics.add.image(pl.x, pl.bottomY, "pulley_lift").setOrigin(0.5, 1).setScale(0.24).setDepth(5);
        const body = lift.body;
        body.setAllowGravity(false);
        body.setImmovable(true);
        body.setSize(190, 48, false);
        body.setOffset(33, 200);
        this.movingPlatforms.push({
          sprite: lift,
          kind: "pulley",
          minX: pl.x,
          maxX: pl.x,
          minY: pl.topY,
          maxY: pl.bottomY,
          speed: pl.speed,
          dir: -1,
          prevX: pl.x,
          prevY: pl.bottomY,
          ropeGfx
        });
      }
      for (const mc of MINECARTS) {
        const cart = this.physics.add.image(mc.minX, mc.y + 2, "minecart").setOrigin(0.5, 1).setScale(0.24).setDepth(5);
        const body = cart.body;
        body.setAllowGravity(false);
        body.setImmovable(true);
        body.setSize(220, 140, false);
        body.setOffset(18, 108);
        const dirBadge = this.add.image(mc.minX, mc.y - 54, "badge_cart_dir").setOrigin(0.5).setScale(0.72).setDepth(6);
        this.movingPlatforms.push({
          sprite: cart,
          kind: "minecart",
          minX: mc.minX,
          maxX: mc.maxX,
          minY: mc.y + 2,
          maxY: mc.y + 2,
          speed: mc.speed,
          dir: 1,
          prevX: mc.minX,
          prevY: mc.y + 2,
          dirBadge
        });
      }
    }
    buildCollectibles() {
      this.collectibles = this.physics.add.group({ allowGravity: false });
      for (const c of COLLECTIBLES) {
        const item = this.collectibles.create(c.x, c.y, c.type);
        const scale = c.type === "coin" ? 0.11 : c.type === "star" ? 0.13 : 0.12;
        item.setScale(scale).setDepth(6);
        item.setData("itemType", c.type);
        item.setData("baseY", c.y);
        item.setData("phase", (c.x * 0.03 + c.y * 0.02) % (Math.PI * 2));
        const body = item.body;
        body.setSize(190, 190);
        body.setOffset(33, 33);
      }
    }
    buildEnemies() {
      for (const def of ENEMIES) {
        const isFlying = def.type === "bat_purple" || def.type === "wisp_shadow";
        const initialKey = def.type === "slime_red" ? "slime_red_hop" : def.type === "bat_purple" ? "bat_purple_fly" : def.type === "golem_rock" ? "golem_rock_walk" : def.type;
        const sp = this.physics.add.sprite(def.x, def.y, initialKey).setDepth(7);
        const body = sp.body;
        body.setAllowGravity(false);
        if (def.type === "slime_red") {
          sp.setOrigin(0.5, 1).setScale(0.15);
          sp.play("slime_red_anim");
          body.setSize(220, 175, false);
          body.setOffset(146, 330);
        } else if (def.type === "slime_orange") {
          sp.setOrigin(0.5, 1).setScale(0.15);
          body.setSize(220, 175, false);
          body.setOffset(18, 76);
        } else if (def.type === "bat_purple") {
          sp.setOrigin(0.5, 0.5).setScale(0.16);
          sp.play("bat_purple_anim");
          body.setSize(190, 160, false);
          body.setOffset(161, 176);
        } else if (def.type === "golem_rock") {
          sp.setOrigin(0.5, 1).setScale(0.24);
          sp.play("golem_rock_anim");
          body.setSize(185, 225, false);
          body.setOffset(164, 282);
        } else {
          sp.setOrigin(0.5, 0.5).setScale(0.18);
          body.setSize(160, 140, false);
          body.setOffset(48, 60);
        }
        const hp = def.type === "golem_rock" ? 2 : 1;
        this.enemies.push({
          sprite: sp,
          def,
          hp,
          dir: isFlying ? -1 : 1,
          baseY: def.y,
          phase: def.x * 0.02 % (Math.PI * 2),
          hurtUntil: 0,
          dead: false
        });
      }
    }
    buildPlayer() {
      this.player = this.physics.add.sprite(START_POS.x, START_POS.y, "hero").setOrigin(0.5, 1).setScale(HERO_SCALE).setDepth(10);
      const body = this.player.body;
      body.setCollideWorldBounds(true);
      body.setMaxVelocity(360, 900);
      this.syncHeroBody();
      this.player.on("animationstart", () => this.syncHeroBody());
      this.player.on("animationupdate", () => this.syncHeroBody());
    }
    syncHeroBody() {
      if (!this.player || !this.player.body) return;
      const body = this.player.body;
      const fw = this.player.frame?.width ?? 256;
      const bw = 105;
      const bh = 181;
      body.setSize(bw, bh, false);
      if (fw >= 512) {
        body.setOffset((512 - bw) / 2, 508 - bh);
      } else {
        body.setOffset((256 - bw) / 2, 252 - bh);
      }
    }
    setupColliders() {
      this.physics.add.collider(this.player, this.platforms);
      for (const mp of this.movingPlatforms) {
        this.physics.add.collider(this.player, mp.sprite);
      }
      this.physics.add.collider(this.player, this.springs, (_p, springObj) => {
        const sp = springObj;
        const pBody = this.player.body;
        if (pBody.touching.down || pBody.blocked.down) {
          const power = sp.getData("power") || -760;
          pBody.setVelocityY(power);
          this.canDoubleJump = true;
          this.audio.playSfx("sfx_spring", 0.55);
          this.spawnBurst(sp.x, sp.y - 24, 3718648, 10);
          this.tweens.add({
            targets: sp,
            scaleY: 0.12,
            duration: 70,
            yoyo: true
          });
        }
      });
      this.physics.add.collider(this.player, this.crates, (_p, crateObj) => {
        const cr = crateObj;
        const pBody = this.player.body;
        if (pBody.touching.down || pBody.blocked.down) {
          const bounce = cr.getData("bouncePower") || -650;
          pBody.setVelocityY(bounce);
          this.canDoubleJump = true;
          this.audio.playSfx("sfx_spring", 0.45);
          this.spawnBurst(cr.x, cr.y - 32, 16498468, 8);
          this.tweens.add({
            targets: cr,
            scaleY: 0.14,
            duration: 70,
            yoyo: true
          });
        }
      });
      this.physics.add.overlap(this.player, this.collectibles, (_p, itemObj) => {
        const item = itemObj;
        if (!item.active) return;
        const type = item.getData("itemType");
        const ix = item.x;
        const iy = item.y;
        item.destroy();
        if (type === "coin") {
          this.coins += 1;
          this.score += 100;
          this.audio.playSfx("sfx_coin", 0.45);
          this.spawnBurst(ix, iy, 16436245, 6);
        } else if (type === "sapphire") {
          this.sapphires += 1;
          this.score += 300;
          this.audio.playSfx("sfx_gem", 0.52);
          this.spawnBurst(ix, iy, 3718648, 10);
          this.showFloatingToast(ix, iy - 16, "+1", "#38BDF8", "sapphire");
        } else if (type === "star") {
          this.stars += 1;
          this.score += 500;
          this.audio.playSfx("sfx_gem", 0.58);
          this.spawnBurst(ix, iy, 16638023, 12);
          this.showFloatingToast(ix, iy - 16, "+1", "#FDE047", "star");
        } else if (type === "heart") {
          if (this.lives < MAX_LIVES) {
            this.lives += 1;
            this.showFloatingToast(ix, iy - 16, "+1", "#F43F5E", "heart");
          } else {
            this.score += 200;
            this.showFloatingToast(ix, iy - 16, "+200", "#F43F5E", "heart");
          }
          this.audio.playSfx("sfx_heal", 0.55);
          this.spawnBurst(ix, iy, 16007006, 10);
        } else if (type === "mushroom") {
          this.score += 250;
          this.speedBoostUntil = this.time.now + 7e3;
          this.audio.playSfx("sfx_heal", 0.52);
          this.spawnBurst(ix, iy, 16347926, 10);
          this.showFloatingToast(ix, iy - 16, "\u52A0\u901F", "#FB923C", "mushroom");
        } else if (type === "potion") {
          this.lives = MAX_LIVES;
          this.speedBoostUntil = this.time.now + 8e3;
          this.score += 300;
          this.audio.playSfx("sfx_heal", 0.58);
          this.spawnBurst(ix, iy, 2282478, 12);
          this.showFloatingToast(ix, iy - 16, "\u6EE1\u8840", "#22D3EE", "potion");
        }
        this.emitStateUpdate();
      });
      this.physics.add.overlap(this.player, this.summitZone, () => {
        if (this.screen === "playing") {
          this.triggerVictory();
        }
      });
    }
    setupInput() {
      const kb = this.input.keyboard;
      if (!kb) return;
      this.cursors = kb.createCursorKeys();
      this.keys = {
        a: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.A),
        d: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.D),
        w: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.W),
        space: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.SPACE),
        j: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.J),
        z: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.Z),
        enter: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.ENTER),
        r: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.R)
      };
      this.input.on("pointerdown", () => this.audio.unlockAndStartBgm());
      kb.on("keydown", () => this.audio.unlockAndStartBgm());
      this.keys.r.on("down", () => {
        if (this.screen === "playing" || this.screen === "victory") {
          this.restartRun();
        }
      });
    }
    setPaused(paused) {
      this.paused = paused;
      if (paused) {
        this.physics.world.pause();
      } else {
        this.physics.world.resume();
      }
    }
    startRun() {
      if (this.screen === "playing") return;
      this.audio.unlockAndStartBgm();
      this.screen = "playing";
      setTouchGamepadActive(true);
      this.emitStateUpdate();
    }
    restartRun() {
      this.audio.unlockAndStartBgm();
      this.scene.restart();
      this.time.delayedCall(20, () => {
        const gs = this.scene.get("GameScene");
        if (gs) gs.startRun();
      });
    }
    update(time, delta) {
      const dt = Math.min(delta, 50);
      this.bgTile.tilePositionX = this.cameras.main.scrollX * 0.14;
      for (const wf of this.waterfallTiles) {
        wf.tilePositionY -= dt * 0.14;
      }
      this.riverSurface.tilePositionX += dt * 0.03;
      const tSec = time * 4e-3;
      for (const child of this.collectibles.getChildren()) {
        const item = child;
        if (!item.active) continue;
        const baseY = item.getData("baseY");
        const phase = item.getData("phase");
        item.y = baseY + Math.sin(tSec + phase) * 3.5;
      }
      for (const mb of this.mechanismBadges) {
        if (!mb.sprite.active) continue;
        mb.sprite.y = mb.baseY + Math.sin(tSec * 1.15 + mb.phase) * 3;
      }
      if (this.paused) return;
      this.updateMovingPlatforms(dt);
      this.updateEnemies(time, dt);
      if (this.screen !== "playing") {
        if (this.screen === "title" && (import_phaser3.default.Input.Keyboard.JustDown(this.keys.space) || import_phaser3.default.Input.Keyboard.JustDown(this.keys.enter))) {
          this.startRun();
        }
        return;
      }
      this.elapsedMs += dt;
      this.updatePlayer(time, dt);
      this.checkCheckpoints();
      this.checkEnemyContacts(time);
      this.checkRiverHazard();
      this.emitStateUpdate();
    }
    updateMovingPlatforms(dt) {
      const dtSec = dt / 1e3;
      const pBody = this.player?.body;
      for (const mp of this.movingPlatforms) {
        mp.prevX = mp.sprite.x;
        mp.prevY = mp.sprite.y;
        if (mp.kind === "pulley") {
          mp.sprite.y += mp.dir * mp.speed * dtSec;
          if (mp.sprite.y <= mp.minY) {
            mp.sprite.y = mp.minY;
            mp.dir = 1;
          } else if (mp.sprite.y >= mp.maxY) {
            mp.sprite.y = mp.maxY;
            mp.dir = -1;
          }
          if (mp.ropeGfx) {
            mp.ropeGfx.clear();
            const anchorY = mp.minY - 70;
            mp.ropeGfx.lineStyle(3, 7877903, 1);
            mp.ropeGfx.lineBetween(mp.sprite.x - 18, anchorY, mp.sprite.x - 18, mp.sprite.y - 54);
            mp.ropeGfx.lineBetween(mp.sprite.x + 18, anchorY, mp.sprite.x + 18, mp.sprite.y - 54);
            mp.ropeGfx.fillStyle(9584654, 1);
            mp.ropeGfx.fillRect(mp.sprite.x - 28, anchorY - 8, 56, 10);
            mp.ropeGfx.lineStyle(2, 1318454, 1);
            mp.ropeGfx.strokeRect(mp.sprite.x - 28, anchorY - 8, 56, 10);
          }
        } else {
          mp.sprite.x += mp.dir * mp.speed * dtSec;
          if (mp.sprite.x >= mp.maxX) {
            mp.sprite.x = mp.maxX;
            mp.dir = -1;
            mp.sprite.setFlipX(true);
          } else if (mp.sprite.x <= mp.minX) {
            mp.sprite.x = mp.minX;
            mp.dir = 1;
            mp.sprite.setFlipX(false);
          }
          if (mp.dirBadge) {
            mp.dirBadge.setPosition(mp.sprite.x, mp.sprite.y - 56).setFlipX(mp.dir < 0);
          }
        }
        const body = mp.sprite.body;
        body.updateFromGameObject();
        if (this.screen === "playing" && pBody && pBody.blocked.down) {
          const dx = mp.sprite.x - mp.prevX;
          const dy = mp.sprite.y - mp.prevY;
          const platBounds = body;
          const onTop = Math.abs(pBody.bottom - platBounds.top) <= 8 && pBody.right > platBounds.left + 4 && pBody.left < platBounds.right - 4;
          if (onTop) {
            this.player.x += dx;
            this.player.y += dy;
          }
        }
      }
    }
    updateEnemies(time, dt) {
      const dtSec = dt / 1e3;
      for (const e of this.enemies) {
        if (e.dead || !e.sprite.active) continue;
        const spd = e.def.speed ?? 70;
        e.sprite.x += e.dir * spd * dtSec;
        if (e.sprite.x <= e.def.minX) {
          e.sprite.x = e.def.minX;
          e.dir = 1;
        } else if (e.sprite.x >= e.def.maxX) {
          e.sprite.x = e.def.maxX;
          e.dir = -1;
        }
        if (e.def.type === "bat_purple" || e.def.type === "wisp_shadow") {
          e.sprite.y = e.baseY + Math.sin(time * 4e-3 + e.phase) * 26;
        } else if (e.def.type === "slime_orange") {
          const hop = Math.abs(Math.sin(time * 6e-3 + e.phase));
          e.sprite.setScale(0.15 + (1 - hop) * 0.015, 0.14 + hop * 0.02);
        }
        const nativeRight = e.def.type === "slime_red" || e.def.type === "bat_purple" || e.def.type === "golem_rock";
        e.sprite.setFlipX(nativeRight ? e.dir < 0 : e.dir > 0);
        if (e.hurtUntil > 0 && time > e.hurtUntil) {
          e.hurtUntil = 0;
          e.sprite.clearTint().setTintMode(import_phaser3.default.TintModes.MULTIPLY);
        }
      }
    }
    readGamepadInput() {
      let moveX = 0;
      let jumpNow = false;
      let attackNow = false;
      try {
        const pads = navigator.getGamepads ? navigator.getGamepads() : [];
        for (const pad of pads) {
          if (!pad) continue;
          if (Math.abs(pad.axes[0] ?? 0) > 0.25) moveX = pad.axes[0] > 0 ? 1 : -1;
          if (pad.buttons[14]?.pressed) moveX = -1;
          if (pad.buttons[15]?.pressed) moveX = 1;
          if (pad.buttons[0]?.pressed) jumpNow = true;
          if (pad.buttons[1]?.pressed || pad.buttons[2]?.pressed) attackNow = true;
          break;
        }
      } catch {
      }
      const jumpJustPressed = jumpNow && !this.prevGpJump;
      const attackJustPressed = attackNow && !this.prevGpAttack;
      this.prevGpJump = jumpNow;
      this.prevGpAttack = attackNow;
      return { moveX, jumpJustPressed, attackJustPressed };
    }
    updatePlayer(time, dt) {
      const body = this.player.body;
      const gp = this.readGamepadInput();
      const left = this.cursors.left.isDown || this.keys.a.isDown || gp.moveX < 0;
      const right = this.cursors.right.isDown || this.keys.d.isDown || gp.moveX > 0;
      const jumpJustPressed = import_phaser3.default.Input.Keyboard.JustDown(this.cursors.up) || import_phaser3.default.Input.Keyboard.JustDown(this.keys.w) || import_phaser3.default.Input.Keyboard.JustDown(this.keys.space) || gp.jumpJustPressed;
      const attackJustPressed = import_phaser3.default.Input.Keyboard.JustDown(this.keys.j) || import_phaser3.default.Input.Keyboard.JustDown(this.keys.z) || import_phaser3.default.Input.Keyboard.JustDown(this.keys.enter) || gp.attackJustPressed;
      const speedMult = time < this.speedBoostUntil ? 1.24 : 1;
      const maxSpd = MOVE_SPEED * speedMult;
      if (left && !right) {
        body.setVelocityX(-maxSpd);
        this.facing = -1;
        this.player.setFlipX(true);
      } else if (right && !left) {
        body.setVelocityX(maxSpd);
        this.facing = 1;
        this.player.setFlipX(false);
      } else {
        body.setVelocityX(body.velocity.x * 0.72);
        if (Math.abs(body.velocity.x) < 12) body.setVelocityX(0);
      }
      const onGround = body.blocked.down || body.touching.down;
      if (!onGround) {
        this.peakFallVy = Math.max(this.peakFallVy, body.velocity.y);
      }
      if (!this.wasOnGround && onGround) {
        if (this.peakFallVy > 90) {
          const heavy = this.peakFallVy > 380;
          const vol = import_phaser3.default.Math.Clamp(this.peakFallVy / 760, 0.28, 0.54);
          this.audio.playSfx("sfx_land", vol);
          this.spawnLandingDust(this.player.x, this.player.y, heavy ? 8 : 5);
          this.playHeroSquash(heavy ? 1.22 : 1.15, heavy ? 0.8 : 0.86);
        }
        this.peakFallVy = 0;
      }
      if (onGround) {
        this.coyoteTimer = COYOTE_MS;
        this.canDoubleJump = true;
      } else {
        this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
      }
      if (jumpJustPressed) {
        this.jumpBufferTimer = JUMP_BUFFER_MS;
      } else {
        this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
      }
      let jumpedThisFrame = false;
      if (this.jumpBufferTimer > 0) {
        if (this.coyoteTimer > 0) {
          body.setVelocityY(JUMP_VY);
          this.coyoteTimer = 0;
          this.jumpBufferTimer = 0;
          jumpedThisFrame = true;
          this.audio.playSfx("sfx_jump", 0.48);
          this.spawnBurst(this.player.x, this.player.y, 14742270, 5);
          this.playHeroSquash(0.88, 1.14);
        } else if (this.canDoubleJump) {
          body.setVelocityY(DOUBLE_JUMP_VY);
          this.canDoubleJump = false;
          this.jumpBufferTimer = 0;
          jumpedThisFrame = true;
          this.audio.playSfx("sfx_double_jump", 0.5);
          this.spawnBurst(this.player.x, this.player.y - 6, 3718648, 9);
          this.playHeroSquash(0.88, 1.14);
        }
      }
      this.wasOnGround = onGround && !jumpedThisFrame;
      this.attackCooldown = Math.max(0, this.attackCooldown - dt);
      if (attackJustPressed && !this.isAttacking && this.attackCooldown <= 0) {
        this.startSwordAttack();
      }
      if (this.isAttacking) {
        this.attackTimer -= dt;
        this.updateSwordHitbox(time);
        if (this.attackTimer <= 0) {
          this.isAttacking = false;
          if (this.slashFx) {
            this.slashFx.destroy();
            this.slashFx = null;
          }
        }
      }
      if (time < this.invulnUntil) {
        this.player.setAlpha(Math.floor(time / 70) % 2 === 0 ? 0.45 : 1);
      } else {
        this.player.setAlpha(1);
      }
      if (this.isAttacking) {
        if (this.player.anims.currentAnim?.key !== "hero_attack_anim") {
          this.player.play("hero_attack_anim", true);
        }
      } else if (!onGround) {
        if (this.player.anims.currentAnim?.key !== "hero_jump_anim") {
          this.player.play("hero_jump_anim", true);
        }
      } else if (Math.abs(body.velocity.x) > 20) {
        if (this.player.anims.currentAnim?.key !== "hero_run_anim") {
          this.player.play("hero_run_anim", true);
        }
      } else {
        if (this.player.anims.isPlaying) {
          this.player.anims.stop();
        }
        if (this.player.texture.key !== "hero") {
          this.player.setTexture("hero");
          this.syncHeroBody();
        }
      }
    }
    startSwordAttack() {
      this.isAttacking = true;
      this.attackTimer = ATTACK_DURATION_MS;
      this.attackCooldown = ATTACK_COOLDOWN_MS;
      this.attackHitIds.clear();
      this.audio.playSfx("sfx_slash", 0.48);
      this.player.play("hero_attack_anim", true);
      if (this.slashFx) {
        this.slashFx.destroy();
      }
      this.slashFx = this.add.image(this.player.x + this.facing * 26, this.player.y - 24, "fx_slash").setFlipX(this.facing < 0).setDepth(12).setScale(0.9);
    }
    updateSwordHitbox(time) {
      const cx = this.player.x + this.facing * 30;
      const cy = this.player.y - 24;
      if (this.slashFx) {
        this.slashFx.setPosition(cx, cy).setFlipX(this.facing < 0);
      }
      const slashRect = new import_phaser3.default.Geom.Rectangle(cx - 28, cy - 22, 56, 44);
      for (const e of this.enemies) {
        if (e.dead || !e.sprite.active || this.attackHitIds.has(e)) continue;
        const eb = e.sprite.body;
        const eRect = new import_phaser3.default.Geom.Rectangle(eb.x, eb.y, eb.width, eb.height);
        if (import_phaser3.default.Geom.Intersects.RectangleToRectangle(slashRect, eRect)) {
          this.attackHitIds.add(e);
          this.damageEnemy(e, time);
        }
      }
      for (const child of this.crates.getChildren()) {
        const cr = child;
        if (!cr.active || !cr.getData("hasBonusCoin")) continue;
        const cb = cr.body;
        const cRect = new import_phaser3.default.Geom.Rectangle(cb.x, cb.y, cb.width, cb.height);
        if (import_phaser3.default.Geom.Intersects.RectangleToRectangle(slashRect, cRect)) {
          cr.setData("hasBonusCoin", false);
          this.coins += 2;
          this.score += 200;
          this.audio.playSfx("sfx_coin", 0.5);
          this.spawnBurst(cr.x, cr.y - 28, 16436245, 10);
          this.showFloatingToast(cr.x, cr.y - 44, "+2", "#FACC15", "coin");
          this.tweens.add({ targets: cr, scaleY: 0.14, duration: 75, yoyo: true });
        }
      }
    }
    damageEnemy(e, time) {
      e.hp -= 1;
      this.audio.playSfx("sfx_hit", 0.55);
      this.spawnBurst(e.sprite.x, e.sprite.y - 16, 3718648, 8);
      if (e.hp <= 0) {
        e.dead = true;
        this.score += e.def.type === "golem_rock" ? 350 : 150;
        this.spawnBurst(e.sprite.x, e.sprite.y - 16, 16436245, 14);
        e.sprite.destroy();
      } else {
        e.hurtUntil = time + 160;
        e.sprite.setTint(16777215).setTintMode(import_phaser3.default.TintModes.FILL);
        e.sprite.x += this.facing * 18;
      }
    }
    checkEnemyContacts(time) {
      if (time < this.invulnUntil) return;
      const pb = this.player.body;
      const pRect = new import_phaser3.default.Geom.Rectangle(pb.x, pb.y, pb.width, pb.height);
      for (const e of this.enemies) {
        if (e.dead || !e.sprite.active) continue;
        const eb = e.sprite.body;
        const eRect = new import_phaser3.default.Geom.Rectangle(eb.x, eb.y, eb.width, eb.height);
        if (import_phaser3.default.Geom.Intersects.RectangleToRectangle(pRect, eRect)) {
          this.damagePlayer(e.sprite.x, time);
          break;
        }
      }
    }
    damagePlayer(sourceX, time) {
      this.lives -= 1;
      this.invulnUntil = time + INVULN_MS;
      this.audio.playSfx("sfx_hurt", 0.58);
      this.cameras.main.shake(150, 8e-3);
      this.spawnBurst(this.player.x, this.player.y - 20, 16007006, 10);
      const pb = this.player.body;
      const knockDir = this.player.x < sourceX ? -1 : 1;
      pb.setVelocity(knockDir * 210, -320);
      if (this.lives <= 0) {
        this.deaths += 1;
        this.respawnAtCheckpoint(true);
      }
      this.emitStateUpdate();
    }
    checkRiverHazard() {
      if (this.player.y >= WORLD_H - 22) {
        this.audio.playSfx("sfx_hurt", 0.52);
        this.deaths += 1;
        this.lives -= 1;
        const restoreFull = this.lives <= 0;
        this.respawnAtCheckpoint(restoreFull);
      }
    }
    respawnAtCheckpoint(restoreFullHearts = true) {
      if (restoreFullHearts) {
        this.lives = MAX_LIVES;
      }
      this.player.setPosition(this.respawnPos.x, this.respawnPos.y - 16);
      const pb = this.player.body;
      pb.setVelocity(0, 0);
      this.invulnUntil = this.time.now + 900;
      this.canDoubleJump = true;
      this.wasOnGround = false;
      this.peakFallVy = 0;
      this.spawnBurst(this.player.x, this.player.y - 20, 2282478, 14);
      this.showFloatingToast(this.player.x, this.player.y - 54, "\u91CD\u751F", "#38BDF8", "badge_checkpoint_active");
      this.emitStateUpdate();
    }
    checkCheckpoints() {
      for (const cp of this.checkpoints) {
        if (cp.activated) continue;
        const dist = import_phaser3.default.Math.Distance.Between(this.player.x, this.player.y, cp.x, cp.y);
        if (dist < 56) {
          cp.activated = true;
          cp.sprite.setAlpha(1);
          cp.badge.setTexture("badge_checkpoint_active").setScale(0.9);
          this.tweens.add({
            targets: cp.badge,
            scale: 1.2,
            duration: 180,
            yoyo: true,
            ease: "Back.easeOut"
          });
          this.currentCheckpointId = cp.id;
          this.currentTierName = cp.tierName;
          this.respawnPos = { x: cp.x, y: cp.y };
          this.lives = MAX_LIVES;
          this.audio.playSfx("sfx_checkpoint", 0.58);
          this.spawnBurst(cp.x, cp.y - 36, 4906624, 14);
          this.showFloatingToast(cp.x, cp.y - 74, "\u5B58\u6863", "#4ADE80", "badge_checkpoint_active");
          this.emitStateUpdate();
        }
      }
    }
    triggerVictory() {
      this.screen = "victory";
      setTouchGamepadActive(false);
      const pb = this.player.body;
      pb.setVelocity(0, 0);
      this.audio.playSfx("sfx_victory", 0.65);
      this.spawnBurst(SUMMIT_POS.x, SUMMIT_POS.y - 54, 16638023, 26);
      const newBestTime = this.record.bestTimeMs === null ? Math.round(this.elapsedMs) : Math.min(this.record.bestTimeMs, Math.round(this.elapsedMs));
      this.record = {
        bestTimeMs: newBestTime,
        bestCoins: Math.max(this.record.bestCoins, this.coins),
        summitsReached: this.record.summitsReached + 1
      };
      saveLifetimeRecord(this.record);
      this.emitStateUpdate();
    }
    playHeroSquash(multX, multY) {
      if (!this.player) return;
      if (this.squashTween) {
        this.squashTween.stop();
        this.squashTween = null;
      }
      this.player.setScale(HERO_SCALE * multX, HERO_SCALE * multY);
      this.squashTween = this.tweens.add({
        targets: this.player,
        scaleX: HERO_SCALE,
        scaleY: HERO_SCALE,
        duration: 105,
        ease: "Back.easeOut",
        onComplete: () => {
          this.squashTween = null;
        }
      });
    }
    spawnLandingDust(x, y, count) {
      for (let i = 0; i < count; i++) {
        const side = i % 2 === 0 ? -1 : 1;
        const tint = i % 3 === 0 ? 16708551 : 14870768;
        const p = this.add.image(x + side * (4 + Math.random() * 6), y - 2, "fx_pixel").setTint(tint).setScale(0.75 + Math.random() * 0.35).setDepth(14);
        const dx = side * (12 + Math.random() * 18);
        const dy = -(4 + Math.random() * 10);
        this.tweens.add({
          targets: p,
          x: p.x + dx,
          y: p.y + dy,
          alpha: 0,
          scale: 0.15,
          duration: 210 + Math.random() * 110,
          ease: "Quad.easeOut",
          onComplete: () => p.destroy()
        });
      }
    }
    spawnBurst(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const p = this.add.image(x, y, "fx_pixel").setTint(color).setDepth(15);
        const angle = Math.PI * 2 * i / count + Math.random() * 0.5;
        const dist = 16 + Math.random() * 28;
        this.tweens.add({
          targets: p,
          x: x + Math.cos(angle) * dist,
          y: y + Math.sin(angle) * dist - 6,
          alpha: 0,
          scale: 0.2,
          duration: 260 + Math.random() * 140,
          onComplete: () => p.destroy()
        });
      }
    }
    showFloatingToast(x, y, label, color, iconKey) {
      const container = this.add.container(x, y).setDepth(20);
      const txt = this.add.text(iconKey ? 10 : 0, 0, label, {
        fontFamily: "'Silkscreen', 'Noto Sans CJK SC', 'PingFang SC', 'Microsoft YaHei', sans-serif",
        fontSize: "13px",
        fontStyle: "bold",
        color,
        stroke: "#141E36",
        strokeThickness: 4
      }).setOrigin(iconKey ? 0 : 0.5, 0.5);
      if (iconKey && this.textures.exists(iconKey)) {
        const icon = this.add.image(-2, 0, iconKey).setOrigin(1, 0.5);
        const fw = icon.width || 32;
        icon.setScale(fw >= 128 ? 18 / fw : 0.65);
        container.add([icon, txt]);
      } else {
        container.add(txt);
      }
      this.tweens.add({
        targets: container,
        y: y - 30,
        alpha: 0,
        duration: 950,
        ease: "Cubic.easeOut",
        onComplete: () => container.destroy()
      });
    }
    getStateSnapshot() {
      const pb = this.player?.body;
      const totalClimb = START_POS.y - SUMMIT_POS.y;
      const alt = import_phaser3.default.Math.Clamp(
        Math.round((START_POS.y - (this.player?.y ?? START_POS.y)) / totalClimb * 100),
        0,
        100
      );
      const checkpointMilestones = this.checkpoints.map((cp) => ({
        id: cp.id,
        percent: import_phaser3.default.Math.Clamp(Math.round((START_POS.y - cp.y) / totalClimb * 100), 0, 100),
        activated: cp.activated
      }));
      return {
        screen: this.screen,
        score: this.score,
        coins: this.coins,
        sapphires: this.sapphires,
        stars: this.stars,
        lives: this.lives,
        maxLives: MAX_LIVES,
        deaths: this.deaths,
        elapsedMs: Math.round(this.elapsedMs),
        altitudePercent: alt,
        checkpointMilestones,
        player: {
          x: Math.round(this.player?.x ?? START_POS.x),
          y: Math.round(this.player?.y ?? START_POS.y),
          vx: Math.round(pb?.velocity.x ?? 0),
          vy: Math.round(pb?.velocity.y ?? 0),
          onGround: Boolean(pb?.blocked.down || pb?.touching.down),
          facing: this.facing,
          canDoubleJump: this.canDoubleJump,
          isAttacking: this.isAttacking,
          checkpointId: this.currentCheckpointId,
          tierName: this.currentTierName
        },
        bestTimeMs: this.record.bestTimeMs,
        bestCoins: this.record.bestCoins
      };
    }
    emitStateUpdate() {
      const snap = this.getStateSnapshot();
      if (window.game) {
        window.game.state = snap;
      }
      this.events.emit("state-changed", snap);
    }
    registerWindowHandle() {
      const scene = this;
      window.game = {
        state: this.getStateSnapshot(),
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds * 60));
          for (let i = 0; i < steps; i++) {
            scene.physics.world.step(1 / 60);
            scene.update(scene.time.now + i * 16.67, 16.67);
          }
        },
        pause() {
          scene.paused = true;
          scene.physics.world.pause();
        },
        resume() {
          scene.paused = false;
          scene.physics.world.resume();
        },
        startGame() {
          scene.startRun();
        },
        restartGame() {
          scene.restartRun();
        },
        teleportToSummit() {
          if (scene.screen !== "playing") scene.startRun();
          scene.player.setPosition(SUMMIT_POS.x, SUMMIT_POS.y - 24);
        },
        teleportToMine() {
          if (scene.screen !== "playing") scene.startRun();
          scene.player.setPosition(OLD_SUMMIT_POS.x, OLD_SUMMIT_POS.y - 24);
        }
      };
    }
  };

  // src/scenes/HudScene.ts
  var import_phaser4 = __toESM(require_phaser_global_shim());
  var FONT_FAMILY = "'Silkscreen', 'Noto Sans CJK SC', 'PingFang SC', 'Microsoft YaHei', sans-serif";
  var CODEX_ENTRIES = [
    { key: "coin", name: "\u91D1\u5E01", desc: "\u6536\u96C6\u52A0\u5206\uFF0C\u8BA1\u5165\u901A\u5173\u6210\u7EE9", accent: "#FEF08A" },
    { key: "sapphire", name: "\u84DD\u5B9D\u77F3", desc: "\u7A00\u6709\u5B9D\u7269\uFF0C\u9AD8\u989D\u5206\u6570\u5956\u52B1", accent: "#7DD3FC" },
    { key: "heart", name: "\u7EA2\u5FC3", desc: "\u6062\u590D1\u9897\u751F\u547D\uFF0C\u6EE1\u8840\u52A0\u5206", accent: "#FDA4AF" },
    { key: "star", name: "\u661F\u661F", desc: "\u9690\u85CF\u661F\u8FB0\uFF0C\u8D85\u9AD8\u5206\u6570\u5956\u52B1", accent: "#FDE047" },
    { key: "mushroom", name: "\u8611\u83C7", desc: "\u89E6\u53D1\u77ED\u65F6\u75BE\u98CE\u52A0\u901F", accent: "#FDBA74" },
    { key: "potion", name: "\u836F\u6C34", desc: "\u56DE\u6EE1\u751F\u547D\u5E76\u83B7\u5F97\u75BE\u98CE\u52A0\u901F", accent: "#67E8F9" }
  ];
  function formatTime(ms) {
    const totalSec = Math.floor(ms / 1e3);
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    const tenths = Math.floor(ms % 1e3 / 100);
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}.${tenths}`;
  }
  var HudScene = class extends import_phaser4.default.Scene {
    leftContainer;
    heartIcons = [];
    timerText;
    deathText;
    progressContainer;
    progressPctText;
    progressBarGfx;
    rightContainer;
    coinText;
    gemText;
    muteBtn;
    muteIcon;
    codexBtn;
    titleOverlay;
    victoryOverlay;
    victoryTimeText;
    victoryDeathText;
    victoryCoinText;
    victoryGemText;
    victoryStarText;
    victoryBestRow;
    victoryBestText;
    codexBackdrop;
    codexOverlay;
    codexOpen = false;
    currentScreen = "title";
    resizeHandler = null;
    stateHandler = null;
    escKey = null;
    constructor() {
      super("HudScene");
    }
    init() {
      this.heartIcons = [];
      this.codexOpen = false;
      this.currentScreen = "title";
    }
    create() {
      this.buildTopLeftPanel();
      this.buildTopCenterProgressBar();
      this.buildTopRightBadges();
      this.buildTitleOverlay();
      this.buildVictoryOverlay();
      this.buildCodexOverlay();
      this.layoutHud();
      const gameScene = this.scene.get("GameScene");
      this.stateHandler = (snap) => this.syncFromState(snap);
      gameScene.events.on("state-changed", this.stateHandler);
      if (this.input.keyboard) {
        this.escKey = this.input.keyboard.addKey(import_phaser4.default.Input.Keyboard.KeyCodes.ESC);
        this.escKey.on("down", () => {
          if (this.codexOpen) {
            this.setCodexOpen(false);
          }
        });
      }
      this.syncFromState(gameScene.getStateSnapshot());
      this.resizeHandler = () => this.layoutHud();
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = null;
        }
        if (this.stateHandler && gameScene?.events) {
          gameScene.events.off("state-changed", this.stateHandler);
          this.stateHandler = null;
        }
        if (this.escKey) {
          this.escKey.destroy();
          this.escKey = null;
        }
      });
    }
    buildTopLeftPanel() {
      this.leftContainer = this.add.container(0, 0).setDepth(100);
      const heartBg = this.add.graphics();
      heartBg.fillStyle(1318454, 0.86);
      heartBg.fillRoundedRect(0, 0, 122, 32, 6);
      heartBg.lineStyle(2, 16007006, 0.9);
      heartBg.strokeRoundedRect(0, 0, 122, 32, 6);
      this.leftContainer.add(heartBg);
      for (let i = 0; i < 3; i++) {
        const h = this.add.image(25 + i * 36, 16, "heart").setScale(0.11);
        this.heartIcons.push(h);
        this.leftContainer.add(h);
      }
      const statsBg = this.add.graphics();
      statsBg.fillStyle(1318454, 0.88);
      statsBg.fillRoundedRect(0, 38, 176, 28, 6);
      statsBg.lineStyle(2, 3718648, 0.88);
      statsBg.strokeRoundedRect(0, 38, 176, 28, 6);
      const clockIcon = this.add.image(17, 52, "ui_icon_clock").setScale(0.62);
      this.timerText = this.add.text(31, 52, "00:00.0", {
        fontFamily: FONT_FAMILY,
        fontSize: "12px",
        fontStyle: "bold",
        color: "#FEF08A",
        padding: { top: 2, bottom: 2 }
      }).setOrigin(0, 0.5);
      const divider = this.add.text(114, 52, "|", {
        fontFamily: FONT_FAMILY,
        fontSize: "12px",
        color: "#475569"
      }).setOrigin(0.5);
      const skullIcon = this.add.image(131, 52, "ui_icon_skull").setScale(0.62);
      this.deathText = this.add.text(145, 52, "0", {
        fontFamily: FONT_FAMILY,
        fontSize: "13px",
        fontStyle: "bold",
        color: "#CBD5E1",
        padding: { top: 2, bottom: 2 }
      }).setOrigin(0, 0.5);
      this.leftContainer.add([
        statsBg,
        clockIcon,
        this.timerText,
        divider,
        skullIcon,
        this.deathText
      ]);
      this.leftContainer.setScrollFactor(0, 0, true);
    }
    buildTopCenterProgressBar() {
      this.progressContainer = this.add.container(0, 0).setDepth(100);
      const plateW = 256;
      const plateH = 38;
      const plate = this.add.graphics();
      plate.fillStyle(1318454, 0.92);
      plate.fillRoundedRect(-plateW / 2, 0, plateW, plateH, 8);
      plate.lineStyle(3, 16498468, 1);
      plate.strokeRoundedRect(-plateW / 2, 0, plateW, plateH, 8);
      plate.lineStyle(1, 3718648, 0.5);
      plate.strokeRoundedRect(-plateW / 2 + 3, 3, plateW - 6, plateH - 6, 5);
      const peakIcon = this.add.image(-plateW / 2 + 21, plateH / 2, "ui_icon_peak").setScale(0.75);
      this.progressBarGfx = this.add.graphics();
      this.progressPctText = this.add.text(plateW / 2 - 12, plateH / 2, "0%", {
        fontFamily: FONT_FAMILY,
        fontSize: "13px",
        fontStyle: "bold",
        color: "#FDE047",
        padding: { top: 2, bottom: 2 }
      }).setOrigin(1, 0.5);
      this.progressContainer.add([plate, peakIcon, this.progressBarGfx, this.progressPctText]);
      this.progressContainer.setScrollFactor(0, 0, true);
    }
    redrawProgressBar(percent, milestones) {
      const g = this.progressBarGfx;
      g.clear();
      const barX = -88;
      const barY = 12;
      const barW = 148;
      const barH = 14;
      g.fillStyle(988970, 1);
      g.fillRoundedRect(barX, barY, barW, barH, 3);
      g.lineStyle(2, 4674921, 1);
      g.strokeRoundedRect(barX, barY, barW, barH, 3);
      const ratio = import_phaser4.default.Math.Clamp(percent / 100, 0, 1);
      const fillW = Math.max(ratio > 0 ? 6 : 0, Math.round((barW - 4) * ratio));
      if (fillW > 0) {
        const inSkyMine = percent >= 70;
        const baseColor = inSkyMine ? 16096779 : 2278750;
        const hiColor = inSkyMine ? 16707722 : 10741301;
        g.fillStyle(baseColor, 1);
        g.fillRect(barX + 2, barY + 2, fillW, barH - 4);
        g.fillStyle(hiColor, 1);
        g.fillRect(barX + 2, barY + 2, fillW, 4);
      }
      for (const cp of milestones) {
        const tx = barX + 2 + Math.round((barW - 4) * import_phaser4.default.Math.Clamp(cp.percent / 100, 0, 1));
        g.fillStyle(cp.activated ? 4906624 : 6583435, 1);
        g.fillRect(tx - 1, barY + 1, 2, barH - 2);
      }
      const tipX = barX + 2 + Math.round((barW - 4) * ratio);
      g.fillStyle(1318454, 1);
      g.fillRect(tipX - 3, barY - 2, 6, barH + 4);
      g.fillStyle(16707722, 1);
      g.fillRect(tipX - 2, barY - 1, 4, barH + 2);
    }
    buildTopRightBadges() {
      this.rightContainer = this.add.container(0, 0).setDepth(100);
      const pillW = 152;
      const pill = this.add.graphics();
      pill.fillStyle(1318454, 0.88);
      pill.fillRoundedRect(-pillW, 0, pillW, 32, 6);
      pill.lineStyle(2, 3718648, 0.9);
      pill.strokeRoundedRect(-pillW, 0, pillW, 32, 6);
      const coinIcon = this.add.image(-pillW + 18, 16, "coin").setScale(0.088);
      this.coinText = this.add.text(-pillW + 34, 16, "0", {
        fontFamily: FONT_FAMILY,
        fontSize: "14px",
        fontStyle: "bold",
        color: "#FEF08A",
        padding: { top: 2, bottom: 2 }
      }).setOrigin(0, 0.5);
      const gemIcon = this.add.image(-pillW + 90, 16, "sapphire").setScale(0.088);
      this.gemText = this.add.text(-pillW + 106, 16, "0", {
        fontFamily: FONT_FAMILY,
        fontSize: "14px",
        fontStyle: "bold",
        color: "#7DD3FC",
        padding: { top: 2, bottom: 2 }
      }).setOrigin(0, 0.5);
      this.codexBtn = this.add.container(-pillW - 24, 16);
      const codexBg = this.add.graphics();
      const drawCodexBg = (hover) => {
        codexBg.clear();
        codexBg.fillStyle(hover ? 1976635 : 1318454, 0.92);
        codexBg.fillRoundedRect(-16, -16, 32, 32, 6);
        codexBg.lineStyle(2, hover ? 16638023 : 16096779, 0.95);
        codexBg.strokeRoundedRect(-16, -16, 32, 32, 6);
      };
      drawCodexBg(false);
      const codexIcon = this.add.image(0, 0, "ui_icon_codex").setScale(0.72);
      this.codexBtn.add([codexBg, codexIcon]);
      this.codexBtn.setSize(32, 32).setInteractive({ useHandCursor: true });
      this.codexBtn.on("pointerover", () => drawCodexBg(true));
      this.codexBtn.on("pointerout", () => drawCodexBg(false));
      this.codexBtn.on("pointerdown", () => {
        this.setCodexOpen(!this.codexOpen);
      });
      this.muteBtn = this.add.container(-pillW - 62, 16);
      const muteBg = this.add.graphics();
      const drawMuteBg = (hover) => {
        muteBg.clear();
        muteBg.fillStyle(hover ? 1976635 : 1318454, 0.92);
        muteBg.fillRoundedRect(-16, -16, 32, 32, 6);
        muteBg.lineStyle(2, hover ? 10741301 : 6583435, 0.95);
        muteBg.strokeRoundedRect(-16, -16, 32, 32, 6);
      };
      drawMuteBg(false);
      this.muteIcon = this.add.image(0, 0, "ui_icon_sound_on").setScale(0.72);
      this.muteBtn.add([muteBg, this.muteIcon]);
      this.muteBtn.setSize(32, 32).setInteractive({ useHandCursor: true });
      this.muteBtn.on("pointerover", () => drawMuteBg(true));
      this.muteBtn.on("pointerout", () => drawMuteBg(false));
      this.muteBtn.on("pointerdown", () => {
        const gs = this.scene.get("GameScene");
        const muted = gs.audio.toggleMute();
        this.muteIcon.setTexture(muted ? "ui_icon_sound_off" : "ui_icon_sound_on");
      });
      this.rightContainer.add([
        pill,
        coinIcon,
        this.coinText,
        gemIcon,
        this.gemText,
        this.codexBtn,
        this.muteBtn
      ]);
      this.rightContainer.setScrollFactor(0, 0, true);
    }
    buildTitleOverlay() {
      this.titleOverlay = this.add.container(0, 0).setDepth(200);
      const panelW = 444;
      const panelH = 236;
      const bg = this.add.graphics();
      bg.fillStyle(1318454, 0.9);
      bg.fillRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, 12);
      bg.lineStyle(4, 2282478, 1);
      bg.strokeRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, 12);
      bg.lineStyle(2, 10741301, 0.85);
      bg.strokeRoundedRect(-panelW / 2 + 6, -panelH / 2 + 6, panelW - 12, panelH - 12, 8);
      const title = this.add.text(0, -68, "\u50CF\u7D20\u5C71\u9876\u5927\u5192\u9669", {
        fontFamily: FONT_FAMILY,
        fontSize: "34px",
        fontStyle: "bold",
        color: "#FEF08A",
        stroke: "#0F172A",
        strokeThickness: 6
      }).setOrigin(0.5);
      const btnW = 172;
      const btnH = 46;
      const btn = this.add.container(0, 2);
      const btnBg = this.add.graphics();
      const drawBtn = (hover) => {
        btnBg.clear();
        btnBg.fillStyle(hover ? 4906624 : 2278750, 1);
        btnBg.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 8);
        btnBg.lineStyle(3, 1318454, 1);
        btnBg.strokeRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 8);
      };
      drawBtn(false);
      const playIcon = this.add.image(-30, 0, "ui_icon_play").setScale(0.75);
      const btnTxt = this.add.text(14, 0, "\u5F00\u59CB", {
        fontFamily: FONT_FAMILY,
        fontSize: "21px",
        fontStyle: "bold",
        color: "#141E36"
      }).setOrigin(0.5);
      btn.add([btnBg, playIcon, btnTxt]);
      btn.setSize(btnW, btnH).setInteractive({ useHandCursor: true });
      btn.on("pointerover", () => drawBtn(true));
      btn.on("pointerout", () => drawBtn(false));
      btn.on("pointerdown", () => {
        if (this.codexOpen) this.setCodexOpen(false);
        const gs = this.scene.get("GameScene");
        gs.startRun();
      });
      const controls = [
        { key: "A/D", icon: "ui_icon_move", label: "\u79FB\u52A8" },
        { key: "\u7A7A\u683C", icon: "ui_icon_jump", label: "\u8DF3\u8DC3" },
        { key: "J", icon: "ui_icon_sword", label: "\u653B\u51FB" },
        { key: "R", icon: "ui_icon_replay", label: "\u91CD\u5F00" }
      ];
      const chipW = 94;
      const chipH = 54;
      const chipGap = 10;
      const totalW = controls.length * chipW + (controls.length - 1) * chipGap;
      const startX = -totalW / 2 + chipW / 2;
      const chipY = 72;
      const chipNodes = [];
      for (let i = 0; i < controls.length; i++) {
        const c = controls[i];
        const cx = startX + i * (chipW + chipGap);
        const chip = this.add.container(cx, chipY);
        const cBg = this.add.graphics();
        cBg.fillStyle(988970, 0.92);
        cBg.fillRoundedRect(-chipW / 2, -chipH / 2, chipW, chipH, 6);
        cBg.lineStyle(2, 3359061, 1);
        cBg.strokeRoundedRect(-chipW / 2, -chipH / 2, chipW, chipH, 6);
        cBg.fillStyle(1976635, 1);
        cBg.fillRoundedRect(-24, -21, 48, 18, 4);
        cBg.lineStyle(1, 6583435, 1);
        cBg.strokeRoundedRect(-24, -21, 48, 18, 4);
        const keyTxt = this.add.text(0, -12, c.key, {
          fontFamily: FONT_FAMILY,
          fontSize: "10px",
          fontStyle: "bold",
          color: "#FEF08A"
        }).setOrigin(0.5);
        const icon = this.add.image(-18, 12, c.icon).setScale(0.58);
        const lbl = this.add.text(12, 12, c.label, {
          fontFamily: FONT_FAMILY,
          fontSize: "12px",
          fontStyle: "bold",
          color: "#E2E8F0"
        }).setOrigin(0.5);
        chip.add([cBg, keyTxt, icon, lbl]);
        chipNodes.push(chip);
      }
      this.titleOverlay.add([bg, title, btn, ...chipNodes]);
      this.titleOverlay.setScrollFactor(0, 0, true);
    }
    buildVictoryOverlay() {
      this.victoryOverlay = this.add.container(0, 0).setDepth(210).setVisible(false);
      const panelW = 420;
      const panelH = 280;
      const bg = this.add.graphics();
      bg.fillStyle(1318454, 0.94);
      bg.fillRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, 12);
      bg.lineStyle(4, 16436245, 1);
      bg.strokeRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, 12);
      bg.lineStyle(2, 3718648, 0.55);
      bg.strokeRoundedRect(-panelW / 2 + 6, -panelH / 2 + 6, panelW - 12, panelH - 12, 8);
      const trophyIcon = this.add.image(-86, -94, "ui_icon_trophy").setScale(1.15);
      const heading = this.add.text(18, -94, "\u767B\u9876\u6210\u529F", {
        fontFamily: FONT_FAMILY,
        fontSize: "30px",
        fontStyle: "bold",
        color: "#FDE047",
        stroke: "#0F172A",
        strokeThickness: 6
      }).setOrigin(0.5);
      const row1Gfx = this.add.graphics();
      row1Gfx.fillStyle(988970, 0.92);
      row1Gfx.fillRoundedRect(-170, -56, 186, 38, 6);
      row1Gfx.lineStyle(2, 3718648, 0.8);
      row1Gfx.strokeRoundedRect(-170, -56, 186, 38, 6);
      row1Gfx.fillStyle(988970, 0.92);
      row1Gfx.fillRoundedRect(30, -56, 140, 38, 6);
      row1Gfx.lineStyle(2, 16007006, 0.8);
      row1Gfx.strokeRoundedRect(30, -56, 140, 38, 6);
      const vClockIcon = this.add.image(-146, -37, "ui_icon_clock").setScale(0.75);
      this.victoryTimeText = this.add.text(-124, -37, "00:00.0", {
        fontFamily: FONT_FAMILY,
        fontSize: "18px",
        fontStyle: "bold",
        color: "#FEF08A"
      }).setOrigin(0, 0.5);
      const vSkullIcon = this.add.image(56, -37, "ui_icon_skull").setScale(0.75);
      this.victoryDeathText = this.add.text(80, -37, "0", {
        fontFamily: FONT_FAMILY,
        fontSize: "18px",
        fontStyle: "bold",
        color: "#FDA4AF"
      }).setOrigin(0, 0.5);
      const row2Gfx = this.add.graphics();
      const pillXs = [-170, -52, 66];
      const pillW = 104;
      for (const px2 of pillXs) {
        row2Gfx.fillStyle(988970, 0.92);
        row2Gfx.fillRoundedRect(px2, -6, pillW, 38, 6);
        row2Gfx.lineStyle(2, 4674921, 0.9);
        row2Gfx.strokeRoundedRect(px2, -6, pillW, 38, 6);
      }
      const vCoinIcon = this.add.image(-144, 13, "coin").setScale(0.1);
      this.victoryCoinText = this.add.text(-122, 13, "0", {
        fontFamily: FONT_FAMILY,
        fontSize: "16px",
        fontStyle: "bold",
        color: "#FEF08A"
      }).setOrigin(0, 0.5);
      const vGemIcon = this.add.image(-26, 13, "sapphire").setScale(0.1);
      this.victoryGemText = this.add.text(-4, 13, "0", {
        fontFamily: FONT_FAMILY,
        fontSize: "16px",
        fontStyle: "bold",
        color: "#7DD3FC"
      }).setOrigin(0, 0.5);
      const vStarIcon = this.add.image(92, 13, "star").setScale(0.1);
      this.victoryStarText = this.add.text(114, 13, "0", {
        fontFamily: FONT_FAMILY,
        fontSize: "16px",
        fontStyle: "bold",
        color: "#FDE047"
      }).setOrigin(0, 0.5);
      this.victoryBestRow = this.add.container(0, 50);
      const bestIcon = this.add.image(-52, 0, "ui_icon_trophy").setScale(0.62);
      this.victoryBestText = this.add.text(-34, 0, "00:00.0", {
        fontFamily: FONT_FAMILY,
        fontSize: "14px",
        fontStyle: "bold",
        color: "#7DD3FC"
      }).setOrigin(0, 0.5);
      this.victoryBestRow.add([bestIcon, this.victoryBestText]);
      const btnW = 166;
      const btnH = 44;
      const btn = this.add.container(0, 96);
      const btnBg = this.add.graphics();
      const drawBtn = (hover) => {
        btnBg.clear();
        btnBg.fillStyle(hover ? 3718648 : 2282478, 1);
        btnBg.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 8);
        btnBg.lineStyle(3, 1318454, 1);
        btnBg.strokeRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 8);
      };
      drawBtn(false);
      const replayIcon = this.add.image(-28, 0, "ui_icon_replay").setScale(0.75);
      const btnTxt = this.add.text(14, 0, "\u91CD\u73A9", {
        fontFamily: FONT_FAMILY,
        fontSize: "19px",
        fontStyle: "bold",
        color: "#141E36"
      }).setOrigin(0.5);
      btn.add([btnBg, replayIcon, btnTxt]);
      btn.setSize(btnW, btnH).setInteractive({ useHandCursor: true });
      btn.on("pointerover", () => drawBtn(true));
      btn.on("pointerout", () => drawBtn(false));
      btn.on("pointerdown", () => {
        const gs = this.scene.get("GameScene");
        gs.restartRun();
      });
      this.victoryOverlay.add([
        bg,
        trophyIcon,
        heading,
        row1Gfx,
        vClockIcon,
        this.victoryTimeText,
        vSkullIcon,
        this.victoryDeathText,
        row2Gfx,
        vCoinIcon,
        this.victoryCoinText,
        vGemIcon,
        this.victoryGemText,
        vStarIcon,
        this.victoryStarText,
        this.victoryBestRow,
        btn
      ]);
      this.victoryOverlay.setScrollFactor(0, 0, true);
    }
    buildCodexOverlay() {
      this.codexBackdrop = this.add.rectangle(0, 0, 1280, 720, 593178, 0.65).setOrigin(0, 0).setDepth(218).setScrollFactor(0).setVisible(false).setInteractive();
      this.codexBackdrop.on("pointerdown", () => {
        this.setCodexOpen(false);
      });
      this.codexOverlay = this.add.container(0, 0).setDepth(220).setVisible(false);
      const panelW = 436;
      const panelH = 376;
      const bg = this.add.graphics();
      bg.fillStyle(1318454, 0.96);
      bg.fillRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, 12);
      bg.lineStyle(4, 16096779, 1);
      bg.strokeRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, 12);
      bg.lineStyle(2, 3718648, 0.5);
      bg.strokeRoundedRect(-panelW / 2 + 6, -panelH / 2 + 6, panelW - 12, panelH - 12, 8);
      const headerIcon = this.add.image(-panelW / 2 + 32, -panelH / 2 + 30, "ui_icon_codex").setScale(0.8);
      const headerTitle = this.add.text(-panelW / 2 + 52, -panelH / 2 + 30, "\u56FE\u9274", {
        fontFamily: FONT_FAMILY,
        fontSize: "20px",
        fontStyle: "bold",
        color: "#FEF08A"
      }).setOrigin(0, 0.5);
      const closeBtn = this.add.container(panelW / 2 - 28, -panelH / 2 + 30);
      const closeBg = this.add.graphics();
      const drawCloseBg = (hover) => {
        closeBg.clear();
        closeBg.fillStyle(hover ? 3359061 : 988970, 1);
        closeBg.fillRoundedRect(-15, -15, 30, 30, 6);
        closeBg.lineStyle(2, hover ? 16478597 : 6583435, 1);
        closeBg.strokeRoundedRect(-15, -15, 30, 30, 6);
      };
      drawCloseBg(false);
      const closeIcon = this.add.image(0, 0, "ui_icon_close").setScale(0.65);
      closeBtn.add([closeBg, closeIcon]);
      closeBtn.setSize(30, 30).setInteractive({ useHandCursor: true });
      closeBtn.on("pointerover", () => drawCloseBg(true));
      closeBtn.on("pointerout", () => drawCloseBg(false));
      closeBtn.on("pointerdown", () => this.setCodexOpen(false));
      const rows = [bg, headerIcon, headerTitle, closeBtn];
      const rowW = panelW - 36;
      const rowH = 44;
      const rowGap = 6;
      const firstY = -panelH / 2 + 80;
      for (let i = 0; i < CODEX_ENTRIES.length; i++) {
        const entry = CODEX_ENTRIES[i];
        const ry = firstY + i * (rowH + rowGap);
        const rowGfx = this.add.graphics();
        rowGfx.fillStyle(988970, 0.92);
        rowGfx.fillRoundedRect(-rowW / 2, ry - rowH / 2, rowW, rowH, 6);
        rowGfx.lineStyle(2, 3359061, 1);
        rowGfx.strokeRoundedRect(-rowW / 2, ry - rowH / 2, rowW, rowH, 6);
        rowGfx.fillStyle(1976635, 1);
        rowGfx.fillRoundedRect(-rowW / 2 + 6, ry - 17, 34, 34, 5);
        const icon = this.add.image(-rowW / 2 + 23, ry, entry.key).setScale(0.11);
        const nameTxt = this.add.text(-rowW / 2 + 52, ry, entry.name, {
          fontFamily: FONT_FAMILY,
          fontSize: "15px",
          fontStyle: "bold",
          color: entry.accent
        }).setOrigin(0, 0.5);
        const descTxt = this.add.text(-rowW / 2 + 116, ry, entry.desc, {
          fontFamily: FONT_FAMILY,
          fontSize: "13px",
          color: "#E2E8F0"
        }).setOrigin(0, 0.5);
        rows.push(rowGfx, icon, nameTxt, descTxt);
      }
      this.codexOverlay.add(rows);
      this.codexOverlay.setScrollFactor(0, 0, true);
    }
    setCodexOpen(open) {
      this.codexOpen = open;
      this.codexBackdrop.setVisible(open);
      this.codexOverlay.setVisible(open);
      const gs = this.scene.get("GameScene");
      if (gs && this.currentScreen === "playing") {
        gs.setPaused(open);
      }
    }
    layoutHud() {
      const w = this.scale.width;
      const h = this.scale.height;
      const compact = w < 780;
      const sideScale = compact ? Math.max(0.76, w / 680) : 1;
      const barScale = compact ? Math.min(0.92, (w - 32) / 256) : 1;
      this.leftContainer.setPosition(14, 12).setScale(sideScale);
      this.rightContainer.setPosition(w - 14, 12).setScale(sideScale);
      if (compact) {
        this.progressContainer.setPosition(w / 2, 12 + Math.round(70 * sideScale)).setScale(barScale);
      } else {
        this.progressContainer.setPosition(w / 2, 12).setScale(1);
      }
      this.titleOverlay.setPosition(w / 2, h / 2);
      this.victoryOverlay.setPosition(w / 2, h / 2);
      this.codexOverlay.setPosition(w / 2, h / 2);
      this.codexBackdrop.setSize(w, h);
      const uiScale = w < 520 ? Math.max(0.74, w / 520) : 1;
      const codexScale = Math.min(1, (w - 28) / 436, (h - 28) / 376);
      this.titleOverlay.setScale(uiScale);
      this.victoryOverlay.setScale(uiScale);
      this.codexOverlay.setScale(Math.max(0.68, codexScale));
    }
    syncFromState(s) {
      this.currentScreen = s.screen;
      for (let i = 0; i < this.heartIcons.length; i++) {
        const filled = i < s.lives;
        this.heartIcons[i].setTexture(filled ? "heart" : "hud_heart_empty");
        this.heartIcons[i].setScale(filled ? 0.11 : 0.9);
      }
      this.timerText.setText(formatTime(s.elapsedMs));
      this.deathText.setText(String(s.deaths)).setColor(s.deaths > 0 ? "#FB7185" : "#CBD5E1");
      this.progressPctText.setText(`${s.altitudePercent}%`);
      this.redrawProgressBar(s.altitudePercent, s.checkpointMilestones);
      this.coinText.setText(String(s.coins));
      this.gemText.setText(String(s.sapphires));
      this.titleOverlay.setVisible(s.screen === "title");
      this.victoryOverlay.setVisible(s.screen === "victory");
      if (s.screen === "victory") {
        if (this.codexOpen) this.setCodexOpen(false);
        this.victoryTimeText.setText(formatTime(s.elapsedMs));
        this.victoryDeathText.setText(String(s.deaths));
        this.victoryCoinText.setText(String(s.coins));
        this.victoryGemText.setText(String(s.sapphires));
        this.victoryStarText.setText(String(s.stars));
        if (s.bestTimeMs !== null) {
          this.victoryBestRow.setVisible(true);
          this.victoryBestText.setText(formatTime(s.bestTimeMs));
        } else {
          this.victoryBestRow.setVisible(false);
        }
      }
    }
  };

  // src/main.ts
  var config = {
    type: import_phaser5.default.AUTO,
    parent: "game-container",
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: "#22D3EE",
    pixelArt: true,
    roundPixels: true,
    scale: {
      mode: import_phaser5.default.Scale.RESIZE,
      autoCenter: import_phaser5.default.Scale.CENTER_BOTH
    },
    physics: {
      default: "arcade",
      arcade: {
        gravity: { x: 0, y: 1280 },
        debug: false
      }
    },
    scene: [BootScene, GameScene, HudScene]
  };
  var game = new import_phaser5.default.Game(config);
  game.events.once("ready", () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
      });
    }
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVJET1piMC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uL3NyYy90ZXh0dXJlcy50cyIsICIuLi9zcmMvc2NlbmVzL0dhbWVTY2VuZS50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL2xldmVsRGF0YS50cyIsICIuLi9zcmMvcGxhdGZvcm0udHMiLCAiLi4vc3JjL3NjZW5lcy9IdWRTY2VuZS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBCb290U2NlbmUgfSBmcm9tICcuL3NjZW5lcy9Cb290U2NlbmUnO1xuaW1wb3J0IHsgR2FtZVNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvR2FtZVNjZW5lJztcbmltcG9ydCB7IEh1ZFNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvSHVkU2NlbmUnO1xuXG5jb25zdCBjb25maWc6IFBoYXNlci5UeXBlcy5Db3JlLkdhbWVDb25maWcgPSB7XG4gIHR5cGU6IFBoYXNlci5BVVRPLFxuICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gIGJhY2tncm91bmRDb2xvcjogJyMyMkQzRUUnLFxuICBwaXhlbEFydDogdHJ1ZSxcbiAgcm91bmRQaXhlbHM6IHRydWUsXG4gIHNjYWxlOiB7XG4gICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuQ0VOVEVSX0JPVEgsXG4gIH0sXG4gIHBoeXNpY3M6IHtcbiAgICBkZWZhdWx0OiAnYXJjYWRlJyxcbiAgICBhcmNhZGU6IHtcbiAgICAgIGdyYXZpdHk6IHsgeDogMCwgeTogMTI4MCB9LFxuICAgICAgZGVidWc6IGZhbHNlLFxuICAgIH0sXG4gIH0sXG4gIHNjZW5lOiBbQm9vdFNjZW5lLCBHYW1lU2NlbmUsIEh1ZFNjZW5lXSxcbn07XG5cbmNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoY29uZmlnKTtcblxuLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG5nYW1lLmV2ZW50cy5vbmNlKCdyZWFkeScsICgpID0+IHtcbiAgY29uc3QgY2FudmFzID0gZ2FtZS5jYW52YXM7XG4gIGlmIChjYW52YXMpIHtcbiAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgfSk7XG4gIH1cbn0pO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGVuc3VyZVBpeGVsVGV4dHVyZXMgfSBmcm9tICcuLi90ZXh0dXJlcyc7XG5cbmV4cG9ydCBjbGFzcyBCb290U2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcignQm9vdFNjZW5lJyk7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICBjb25zdCBjeCA9IHRoaXMuc2NhbGUud2lkdGggLyAyO1xuICAgIGNvbnN0IGN5ID0gdGhpcy5zY2FsZS5oZWlnaHQgLyAyO1xuICAgIGNvbnN0IGJhckJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBiYXJCZy5maWxsU3R5bGUoMHgxNDFlMzYsIDAuOSk7XG4gICAgYmFyQmcuZmlsbFJvdW5kZWRSZWN0KGN4IC0gMTQwLCBjeSAtIDE2LCAyODAsIDMyLCA2KTtcbiAgICBiYXJCZy5saW5lU3R5bGUoMywgMHhhM2U2MzUsIDEpO1xuICAgIGJhckJnLnN0cm9rZVJvdW5kZWRSZWN0KGN4IC0gMTQwLCBjeSAtIDE2LCAyODAsIDMyLCA2KTtcblxuICAgIGNvbnN0IGJhckZpbGwgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuYWRkXG4gICAgICAudGV4dChjeCwgY3kgLSAzNiwgJ1x1NTBDRlx1N0QyMFx1NUM3MVx1OTg3Nlx1NTkyN1x1NTE5Mlx1OTY2OScsIHtcbiAgICAgICAgZm9udEZhbWlseTogXCInTm90byBTYW5zIENKSyBTQycsICdQaW5nRmFuZyBTQycsICdNaWNyb3NvZnQgWWFIZWknLCBzYW5zLXNlcmlmXCIsXG4gICAgICAgIGZvbnRTaXplOiAnMjJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNGRUYwOEEnLFxuICAgICAgICBzdHJva2U6ICcjMTQxRTM2JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA1LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMubG9hZC5vbigncHJvZ3Jlc3MnLCAodmFsOiBudW1iZXIpID0+IHtcbiAgICAgIGJhckZpbGwuY2xlYXIoKTtcbiAgICAgIGJhckZpbGwuZmlsbFN0eWxlKDB4MjJjNTVlLCAxKTtcbiAgICAgIGJhckZpbGwuZmlsbFJlY3QoY3ggLSAxMzIsIGN5IC0gOCwgTWF0aC5tYXgoOCwgMjY0ICogdmFsKSwgMTYpO1xuICAgIH0pO1xuXG4gICAgLy8gQmFja2dyb3VuZFxuICAgIHRoaXMubG9hZC5pbWFnZSgnYmdfc2t5X2Nhc3RsZScsICdhc3NldHMvYmFja2dyb3VuZHMvc2t5X2Nhc3RsZS5wbmcnKTtcblxuICAgIC8vIFN0YXRpYyBzcHJpdGVzXG4gICAgdGhpcy5sb2FkLmltYWdlKCdoZXJvJywgJ2Fzc2V0cy9zcHJpdGVzL2hlcm8ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzbGltZV9yZWQnLCAnYXNzZXRzL3Nwcml0ZXMvc2xpbWVfcmVkLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc2xpbWVfb3JhbmdlJywgJ2Fzc2V0cy9zcHJpdGVzL3NsaW1lX29yYW5nZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2JhdF9wdXJwbGUnLCAnYXNzZXRzL3Nwcml0ZXMvYmF0X3B1cnBsZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2dvbGVtX3JvY2snLCAnYXNzZXRzL3Nwcml0ZXMvZ29sZW1fcm9jay5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3dpc3Bfc2hhZG93JywgJ2Fzc2V0cy9zcHJpdGVzL3dpc3Bfc2hhZG93LnBuZycpO1xuXG4gICAgLy8gUHJvcHMgJiBNZWNoYW5pc21zXG4gICAgdGhpcy5sb2FkLmltYWdlKCdibGFja3NtaXRoX2ZvcmdlJywgJ2Fzc2V0cy9zcHJpdGVzL2JsYWNrc21pdGhfZm9yZ2UucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdhcHBsZV90cmVlJywgJ2Fzc2V0cy9zcHJpdGVzL2FwcGxlX3RyZWUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjcmF0ZV9hcnJvdycsICdhc3NldHMvc3ByaXRlcy9jcmF0ZV9hcnJvdy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3NwcmluZ19wYWQnLCAnYXNzZXRzL3Nwcml0ZXMvc3ByaW5nX3BhZC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ21pbmVjYXJ0JywgJ2Fzc2V0cy9zcHJpdGVzL21pbmVjYXJ0LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncHVsbGV5X2xpZnQnLCAnYXNzZXRzL3Nwcml0ZXMvcHVsbGV5X2xpZnQucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzdW1taXRfc2hyaW5lJywgJ2Fzc2V0cy9zcHJpdGVzL3N1bW1pdF9zaHJpbmUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjaGVja3BvaW50X2ZsYWcnLCAnYXNzZXRzL3Nwcml0ZXMvY2hlY2twb2ludF9mbGFnLnBuZycpO1xuXG4gICAgLy8gQ29sbGVjdGlibGVzXG4gICAgdGhpcy5sb2FkLmltYWdlKCdjb2luJywgJ2Fzc2V0cy9zcHJpdGVzL2NvaW4ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzYXBwaGlyZScsICdhc3NldHMvc3ByaXRlcy9zYXBwaGlyZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2hlYXJ0JywgJ2Fzc2V0cy9zcHJpdGVzL2hlYXJ0LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc3RhcicsICdhc3NldHMvc3ByaXRlcy9zdGFyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbXVzaHJvb20nLCAnYXNzZXRzL3Nwcml0ZXMvbXVzaHJvb20ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwb3Rpb24nLCAnYXNzZXRzL3Nwcml0ZXMvcG90aW9uLnBuZycpO1xuXG4gICAgLy8gQW5pbWF0ZWQgc3ByaXRlc2hlZXRzICg1MTJ4NTEyIHVuaWZvcm0gZnJhbWVzKVxuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnaGVyb19ydW4nLCAnYXNzZXRzL3Nwcml0ZXMvaGVyb19ydW5fOHg0LnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDUxMixcbiAgICAgIGZyYW1lSGVpZ2h0OiA1MTIsXG4gICAgfSk7XG4gICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KCdoZXJvX2F0dGFjaycsICdhc3NldHMvc3ByaXRlcy9oZXJvX2F0dGFja184eDQucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogNTEyLFxuICAgICAgZnJhbWVIZWlnaHQ6IDUxMixcbiAgICB9KTtcbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ2hlcm9fanVtcCcsICdhc3NldHMvc3ByaXRlcy9oZXJvX2p1bXBfOHg0LnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDUxMixcbiAgICAgIGZyYW1lSGVpZ2h0OiA1MTIsXG4gICAgfSk7XG4gICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KCdzbGltZV9yZWRfaG9wJywgJ2Fzc2V0cy9zcHJpdGVzL3NsaW1lX3JlZF9ob3BfOHg0LnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDUxMixcbiAgICAgIGZyYW1lSGVpZ2h0OiA1MTIsXG4gICAgfSk7XG4gICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KCdiYXRfcHVycGxlX2ZseScsICdhc3NldHMvc3ByaXRlcy9iYXRfcHVycGxlX2ZseV84eDQucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogNTEyLFxuICAgICAgZnJhbWVIZWlnaHQ6IDUxMixcbiAgICB9KTtcbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ2dvbGVtX3JvY2tfd2FsaycsICdhc3NldHMvc3ByaXRlcy9nb2xlbV9yb2NrX3dhbGtfOHg0LnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDUxMixcbiAgICAgIGZyYW1lSGVpZ2h0OiA1MTIsXG4gICAgfSk7XG5cbiAgICAvLyBBdWRpb1xuICAgIHRoaXMubG9hZC5hdWRpbygnYmdtX2FkdmVudHVyZScsICdhc3NldHMvYXVkaW8vYmdtX2FkdmVudHVyZS53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9qdW1wJywgJ2Fzc2V0cy9hdWRpby9zZnhfanVtcC53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9kb3VibGVfanVtcCcsICdhc3NldHMvYXVkaW8vc2Z4X2RvdWJsZV9qdW1wLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X2xhbmQnLCAnYXNzZXRzL2F1ZGlvL3NmeF9sYW5kLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X3NsYXNoJywgJ2Fzc2V0cy9hdWRpby9zZnhfc2xhc2gud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfaGl0JywgJ2Fzc2V0cy9hdWRpby9zZnhfaGl0LndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X2NvaW4nLCAnYXNzZXRzL2F1ZGlvL3NmeF9jb2luLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X2dlbScsICdhc3NldHMvYXVkaW8vc2Z4X2dlbS53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9oZWFsJywgJ2Fzc2V0cy9hdWRpby9zZnhfaGVhbC53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9odXJ0JywgJ2Fzc2V0cy9hdWRpby9zZnhfaHVydC53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9zcHJpbmcnLCAnYXNzZXRzL2F1ZGlvL3NmeF9zcHJpbmcud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfY2hlY2twb2ludCcsICdhc3NldHMvYXVkaW8vc2Z4X2NoZWNrcG9pbnQud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfdmljdG9yeScsICdhc3NldHMvYXVkaW8vc2Z4X3ZpY3Rvcnkud2F2Jyk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIGVuc3VyZVBpeGVsVGV4dHVyZXModGhpcyk7XG4gICAgdGhpcy5yZWdpc3RlckFuaW1hdGlvbnMoKTtcblxuICAgIGNvbnN0IHN0YXJ0U2NlbmVzID0gKCk6IHZvaWQgPT4ge1xuICAgICAgdGhpcy5zY2VuZS5zdGFydCgnR2FtZVNjZW5lJyk7XG4gICAgICB0aGlzLnNjZW5lLmxhdW5jaCgnSHVkU2NlbmUnKTtcbiAgICB9O1xuXG4gICAgaWYgKGRvY3VtZW50LmZvbnRzICYmIGRvY3VtZW50LmZvbnRzLnJlYWR5KSB7XG4gICAgICBQcm9taXNlLnJhY2UoW1xuICAgICAgICBkb2N1bWVudC5mb250cy5yZWFkeSxcbiAgICAgICAgbmV3IFByb21pc2U8dm9pZD4oKHJlc29sdmUpID0+IHNldFRpbWVvdXQocmVzb2x2ZSwgNDAwKSksXG4gICAgICBdKS50aGVuKHN0YXJ0U2NlbmVzKTtcbiAgICB9IGVsc2Uge1xuICAgICAgc3RhcnRTY2VuZXMoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlZ2lzdGVyQW5pbWF0aW9ucygpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuYW5pbXMuZXhpc3RzKCdoZXJvX3J1bl9hbmltJykpIHtcbiAgICAgIHRoaXMuYW5pbXMuY3JlYXRlKHtcbiAgICAgICAga2V5OiAnaGVyb19ydW5fYW5pbScsXG4gICAgICAgIGZyYW1lczogdGhpcy5hbmltcy5nZW5lcmF0ZUZyYW1lTnVtYmVycygnaGVyb19ydW4nLCB7IHN0YXJ0OiAyLCBlbmQ6IDEzIH0pLFxuICAgICAgICBmcmFtZVJhdGU6IDEzLFxuICAgICAgICByZXBlYXQ6IC0xLFxuICAgICAgfSk7XG4gICAgfVxuICAgIGlmICghdGhpcy5hbmltcy5leGlzdHMoJ2hlcm9fYXR0YWNrX2FuaW0nKSkge1xuICAgICAgdGhpcy5hbmltcy5jcmVhdGUoe1xuICAgICAgICBrZXk6ICdoZXJvX2F0dGFja19hbmltJyxcbiAgICAgICAgZnJhbWVzOiB0aGlzLmFuaW1zLmdlbmVyYXRlRnJhbWVOdW1iZXJzKCdoZXJvX2F0dGFjaycsIHtcbiAgICAgICAgICBmcmFtZXM6IFsxLCAzLCA1LCA3LCA5LCAxMV0sXG4gICAgICAgIH0pLFxuICAgICAgICBmcmFtZVJhdGU6IDIwLFxuICAgICAgICByZXBlYXQ6IDAsXG4gICAgICB9KTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLmFuaW1zLmV4aXN0cygnaGVyb19qdW1wX2FuaW0nKSkge1xuICAgICAgdGhpcy5hbmltcy5jcmVhdGUoe1xuICAgICAgICBrZXk6ICdoZXJvX2p1bXBfYW5pbScsXG4gICAgICAgIGZyYW1lczogdGhpcy5hbmltcy5nZW5lcmF0ZUZyYW1lTnVtYmVycygnaGVyb19qdW1wJywgeyBzdGFydDogMiwgZW5kOiAxMSB9KSxcbiAgICAgICAgZnJhbWVSYXRlOiAxMixcbiAgICAgICAgcmVwZWF0OiAwLFxuICAgICAgfSk7XG4gICAgfVxuICAgIGlmICghdGhpcy5hbmltcy5leGlzdHMoJ3NsaW1lX3JlZF9hbmltJykpIHtcbiAgICAgIHRoaXMuYW5pbXMuY3JlYXRlKHtcbiAgICAgICAga2V5OiAnc2xpbWVfcmVkX2FuaW0nLFxuICAgICAgICBmcmFtZXM6IHRoaXMuYW5pbXMuZ2VuZXJhdGVGcmFtZU51bWJlcnMoJ3NsaW1lX3JlZF9ob3AnLCB7IHN0YXJ0OiAwLCBlbmQ6IDEzIH0pLFxuICAgICAgICBmcmFtZVJhdGU6IDEwLFxuICAgICAgICByZXBlYXQ6IC0xLFxuICAgICAgfSk7XG4gICAgfVxuICAgIGlmICghdGhpcy5hbmltcy5leGlzdHMoJ2JhdF9wdXJwbGVfYW5pbScpKSB7XG4gICAgICB0aGlzLmFuaW1zLmNyZWF0ZSh7XG4gICAgICAgIGtleTogJ2JhdF9wdXJwbGVfYW5pbScsXG4gICAgICAgIGZyYW1lczogdGhpcy5hbmltcy5nZW5lcmF0ZUZyYW1lTnVtYmVycygnYmF0X3B1cnBsZV9mbHknLCB7IHN0YXJ0OiAwLCBlbmQ6IDExIH0pLFxuICAgICAgICBmcmFtZVJhdGU6IDExLFxuICAgICAgICByZXBlYXQ6IC0xLFxuICAgICAgfSk7XG4gICAgfVxuICAgIGlmICghdGhpcy5hbmltcy5leGlzdHMoJ2dvbGVtX3JvY2tfYW5pbScpKSB7XG4gICAgICB0aGlzLmFuaW1zLmNyZWF0ZSh7XG4gICAgICAgIGtleTogJ2dvbGVtX3JvY2tfYW5pbScsXG4gICAgICAgIGZyYW1lczogdGhpcy5hbmltcy5nZW5lcmF0ZUZyYW1lTnVtYmVycygnZ29sZW1fcm9ja193YWxrJywgeyBzdGFydDogMCwgZW5kOiAxMyB9KSxcbiAgICAgICAgZnJhbWVSYXRlOiA5LFxuICAgICAgICByZXBlYXQ6IC0xLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuXG4vKipcbiAqIEdlbmVyYXRlcyBjcmlzcCwgaGFyZC1lZGdlZCAxNi1iaXQgcGl4ZWwtYXJ0IG1vZHVsYXIgdGVycmFpbiB0aWxlcywgd2F0ZXJmYWxsLFxuICogc3RvbmUgYXF1ZWR1Y3QsIHN1c3BlbnNpb24gYnJpZGdlLCBpcm9uIHJhaWxzLCBoZWFydCBIVUQgaWNvbnMsIGFuZCBwaXhlbCBwYXJ0aWNsZXNcbiAqIHN0cmljdGx5IG1hdGNoaW5nIHRoZSByZWZlcmVuY2UgcGFsZXR0ZTpcbiAqICAtIERhcmsgbmF2eSBvdXRsaW5lOiAjMTQxRTM2XG4gKiAgLSBUZXJyYWNvdHRhIGNsaWZmIHJvY2s6ICNFMDgyM0QsICNDMjVFMkUsICM4QjNEMjIsIHNsYXRlIHNoYWRvdyAjMzM0MTU1XG4gKiAgLSBWaWJyYW50IGdyYXNzOiAjQTNFNjM1LCAjNEFERTgwLCAjMjJDNTVFLCAjMTU4MDNEXG4gKiAgLSBTbGF0ZSBydWluIHN0b25lOiAjOTRBM0I4LCAjNjQ3NDhCLCAjNDc1NTY5XG4gKiAgLSBXYXRlcmZhbGwgY3lhbjogI0UwRjJGRSwgIzM4QkRGOCwgIzBFQTVFOVxuICovXG5leHBvcnQgZnVuY3Rpb24gZW5zdXJlUGl4ZWxUZXh0dXJlcyhzY2VuZTogUGhhc2VyLlNjZW5lKTogdm9pZCB7XG4gIGNyZWF0ZUdyYXNzQ2xpZmZUaWxlKHNjZW5lLCAndGlsZV9jbGlmZl9ncmFzcycpO1xuICBjcmVhdGVDbGlmZkJvZHlUaWxlKHNjZW5lLCAndGlsZV9jbGlmZl9ib2R5Jyk7XG4gIGNyZWF0ZVJ1aW5Ub3BUaWxlKHNjZW5lLCAndGlsZV9ydWluX3RvcCcpO1xuICBjcmVhdGVSdWluQm9keVRpbGUoc2NlbmUsICd0aWxlX3J1aW5fYm9keScpO1xuICBjcmVhdGVNaW5lVG9wVGlsZShzY2VuZSwgJ3RpbGVfbWluZV90b3AnKTtcbiAgY3JlYXRlTWluZUJvZHlUaWxlKHNjZW5lLCAndGlsZV9taW5lX2JvZHknKTtcbiAgY3JlYXRlTWluZUxhbnRlcm5UZXh0dXJlKHNjZW5lLCAncHJvcF9taW5lX2xhbnRlcm4nKTtcbiAgY3JlYXRlV2F0ZXJmYWxsVGlsZShzY2VuZSwgJ3RpbGVfd2F0ZXJmYWxsJyk7XG4gIGNyZWF0ZVdhdGVyU3VyZmFjZVRpbGUoc2NlbmUsICd0aWxlX3dhdGVyX3N1cmZhY2UnKTtcbiAgY3JlYXRlQnJpZGdlUGxhbmtUaWxlKHNjZW5lLCAndGlsZV9icmlkZ2UnKTtcbiAgY3JlYXRlUmFpbFRpbGUoc2NlbmUsICd0aWxlX3JhaWwnKTtcbiAgY3JlYXRlU3RvbmVBcXVlZHVjdFRleHR1cmUoc2NlbmUsICdwcm9wX2FxdWVkdWN0Jyk7XG4gIGNyZWF0ZUhlYXJ0RW1wdHlUZXh0dXJlKHNjZW5lLCAnaHVkX2hlYXJ0X2VtcHR5Jyk7XG4gIGNyZWF0ZVNsYXNoQXJjVGV4dHVyZShzY2VuZSwgJ2Z4X3NsYXNoJyk7XG4gIGNyZWF0ZVBpeGVsUGFydGljbGVUZXh0dXJlKHNjZW5lLCAnZnhfcGl4ZWwnKTtcblxuICAvLyBDcmlzcCAxNngxNiBwaXhlbC1hcnQgVUkgaWNvbnMgKDMyeDMyIEAgMngyIHRleGVscywgZGFyayAjMTQxRTM2IG91dGxpbmUpXG4gIGNyZWF0ZUNsb2NrSWNvbihzY2VuZSwgJ3VpX2ljb25fY2xvY2snKTtcbiAgY3JlYXRlU2t1bGxJY29uKHNjZW5lLCAndWlfaWNvbl9za3VsbCcpO1xuICBjcmVhdGVQZWFrSWNvbihzY2VuZSwgJ3VpX2ljb25fcGVhaycpO1xuICBjcmVhdGVTb3VuZE9uSWNvbihzY2VuZSwgJ3VpX2ljb25fc291bmRfb24nKTtcbiAgY3JlYXRlU291bmRPZmZJY29uKHNjZW5lLCAndWlfaWNvbl9zb3VuZF9vZmYnKTtcbiAgY3JlYXRlQ29kZXhJY29uKHNjZW5lLCAndWlfaWNvbl9jb2RleCcpO1xuICBjcmVhdGVDbG9zZUljb24oc2NlbmUsICd1aV9pY29uX2Nsb3NlJyk7XG4gIGNyZWF0ZVBsYXlJY29uKHNjZW5lLCAndWlfaWNvbl9wbGF5Jyk7XG4gIGNyZWF0ZVJlcGxheUljb24oc2NlbmUsICd1aV9pY29uX3JlcGxheScpO1xuICBjcmVhdGVNb3ZlSWNvbihzY2VuZSwgJ3VpX2ljb25fbW92ZScpO1xuICBjcmVhdGVKdW1wSWNvbihzY2VuZSwgJ3VpX2ljb25fanVtcCcpO1xuICBjcmVhdGVTd29yZEljb24oc2NlbmUsICd1aV9pY29uX3N3b3JkJyk7XG4gIGNyZWF0ZVRyb3BoeUljb24oc2NlbmUsICd1aV9pY29uX3Ryb3BoeScpO1xuXG4gIC8vIENyaXNwIHBpeGVsLWFydCBpbi13b3JsZCBjaGVja3BvaW50ICYgbWVjaGFuaXNtIGluZGljYXRvciBiYWRnZXNcbiAgY3JlYXRlQ2hlY2twb2ludEJhZGdlKHNjZW5lLCAnYmFkZ2VfY2hlY2twb2ludF9pZGxlJywgZmFsc2UpO1xuICBjcmVhdGVDaGVja3BvaW50QmFkZ2Uoc2NlbmUsICdiYWRnZV9jaGVja3BvaW50X2FjdGl2ZScsIHRydWUpO1xuICBjcmVhdGVTcHJpbmdVcEJhZGdlKHNjZW5lLCAnYmFkZ2Vfc3ByaW5nX3VwJyk7XG4gIGNyZWF0ZUFxdWVkdWN0Rmxvd0JhZGdlKHNjZW5lLCAnYmFkZ2VfYXF1ZWR1Y3RfZmxvdycpO1xuICBjcmVhdGVDYXJ0RGlyQmFkZ2Uoc2NlbmUsICdiYWRnZV9jYXJ0X2RpcicpO1xufVxuXG5mdW5jdGlvbiBtYWtlQ2FudmFzKFxuICBzY2VuZTogUGhhc2VyLlNjZW5lLFxuICBrZXk6IHN0cmluZyxcbiAgdzogbnVtYmVyLFxuICBoOiBudW1iZXIsXG4gIGRyYXc6IChjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCkgPT4gdm9pZCxcbik6IHZvaWQge1xuICBpZiAoc2NlbmUudGV4dHVyZXMuZXhpc3RzKGtleSkpIHJldHVybjtcbiAgY29uc3QgdGV4ID0gc2NlbmUudGV4dHVyZXMuY3JlYXRlQ2FudmFzKGtleSwgdywgaCk7XG4gIGlmICghdGV4KSByZXR1cm47XG4gIGNvbnN0IGN0eCA9IHRleC5nZXRDb250ZXh0KCk7XG4gIGN0eC5pbWFnZVNtb290aGluZ0VuYWJsZWQgPSBmYWxzZTtcbiAgZHJhdyhjdHgpO1xuICB0ZXgucmVmcmVzaCgpO1xufVxuXG5mdW5jdGlvbiBweChjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgeDogbnVtYmVyLCB5OiBudW1iZXIsIHc6IG51bWJlciwgaDogbnVtYmVyLCBjb2xvcjogc3RyaW5nKTogdm9pZCB7XG4gIGN0eC5maWxsU3R5bGUgPSBjb2xvcjtcbiAgY3R4LmZpbGxSZWN0KHggKiAyLCB5ICogMiwgdyAqIDIsIGggKiAyKTtcbn1cblxuZnVuY3Rpb24gY3JlYXRlR3Jhc3NDbGlmZlRpbGUoc2NlbmU6IFBoYXNlci5TY2VuZSwga2V5OiBzdHJpbmcpOiB2b2lkIHtcbiAgLy8gMzJ4MzIgdGV4dHVyZSBkcmF3biBvbiBhIGNyaXNwIDE2eDE2IHBpeGVsIGdyaWQgKDJ4MiB0ZXhlbHMgcGVyIHBpeGVsKVxuICBtYWtlQ2FudmFzKHNjZW5lLCBrZXksIDMyLCAzMiwgKGN0eCkgPT4ge1xuICAgIC8vIEJhc2UgdGVycmFjb3R0YSByb2NrXG4gICAgcHgoY3R4LCAwLCA1LCAxNiwgMTEsICcjQzI1RTJFJyk7XG4gICAgLy8gVG9wLWxlZnQgc3VubGl0IHJvY2sgZmFjZXRzXG4gICAgcHgoY3R4LCAxLCA2LCA2LCA0LCAnI0UwODIzRCcpO1xuICAgIHB4KGN0eCwgOSwgNywgNSwgNCwgJyNFMDgyM0QnKTtcbiAgICBweChjdHgsIDMsIDExLCA1LCAzLCAnI0UwODIzRCcpO1xuICAgIC8vIExvd2VyIHJvY2sgc2hhZG93c1xuICAgIHB4KGN0eCwgMCwgMTIsIDMsIDQsICcjOEIzRDIyJyk7XG4gICAgcHgoY3R4LCA3LCAxMCwgMywgNiwgJyM4QjNEMjInKTtcbiAgICBweChjdHgsIDEzLCAxMiwgMywgNCwgJyM4QjNEMjInKTtcbiAgICAvLyBEYXJrIG91dGxpbmUgYXQgYm90dG9tIHJpbVxuICAgIHB4KGN0eCwgMCwgMTUsIDE2LCAxLCAnIzE0MUUzNicpO1xuXG4gICAgLy8gRGFyayBuYXZ5IHRvcCBvdXRsaW5lIG9mIGdyYXNzXG4gICAgcHgoY3R4LCAwLCAwLCAxNiwgMSwgJyMxNDFFMzYnKTtcbiAgICAvLyBCcmlnaHQgbGltZSBoaWdobGlnaHQgc3RyaXBcbiAgICBweChjdHgsIDAsIDEsIDE2LCAyLCAnI0EzRTYzNScpO1xuICAgIC8vIE1pZCBicmlnaHQgZ3JlZW4gZ3Jhc3MgYm9keVxuICAgIHB4KGN0eCwgMCwgMywgMTYsIDIsICcjMjJDNTVFJyk7XG4gICAgLy8gU2NhbGxvcGVkIGhhbmdpbmcgZ3Jhc3MgZnJpbmdlXG4gICAgY29uc3Qgc2NhbGxvcHMgPSBbXG4gICAgICBbMCwgNSwgMywgMl0sXG4gICAgICBbNCwgNSwgMiwgMV0sXG4gICAgICBbNywgNSwgMywgMl0sXG4gICAgICBbMTEsIDUsIDIsIDFdLFxuICAgICAgWzEzLCA1LCAzLCAyXSxcbiAgICBdO1xuICAgIGZvciAoY29uc3QgW3gsIHksIHcsIGhdIG9mIHNjYWxsb3BzKSB7XG4gICAgICBweChjdHgsIHgsIHksIHcsIGgsICcjMTU4MDNEJyk7XG4gICAgICBweChjdHgsIHgsIHkgKyBoLCB3LCAxLCAnIzE0MUUzNicpO1xuICAgIH1cbiAgICAvLyBDcmlzcCBkYXJrIGJvcmRlciBiZXR3ZWVuIGdyYXNzIGFuZCByb2NrXG4gICAgcHgoY3R4LCAzLCA1LCAxLCAxLCAnIzE0MUUzNicpO1xuICAgIHB4KGN0eCwgNiwgNSwgMSwgMSwgJyMxNDFFMzYnKTtcbiAgICBweChjdHgsIDEwLCA1LCAxLCAxLCAnIzE0MUUzNicpO1xuICAgIC8vIFN1YnRsZSBncmFzcyBwaXhlbCBoaWdobGlnaHRzXG4gICAgcHgoY3R4LCAyLCAxLCAyLCAxLCAnI0Q5Rjk5RCcpO1xuICAgIHB4KGN0eCwgOSwgMSwgMywgMSwgJyNEOUY5OUQnKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIGNyZWF0ZUNsaWZmQm9keVRpbGUoc2NlbmU6IFBoYXNlci5TY2VuZSwga2V5OiBzdHJpbmcpOiB2b2lkIHtcbiAgbWFrZUNhbnZhcyhzY2VuZSwga2V5LCAzMiwgMzIsIChjdHgpID0+IHtcbiAgICAvLyBTZWFtbGVzcyB3YXJtIHRlcnJhY290dGEgcm9jayBiYXNlXG4gICAgcHgoY3R4LCAwLCAwLCAxNiwgMTYsICcjQjQ1MzJBJyk7XG4gICAgLy8gTGFyZ2Ugc3VubGl0IHRvcC1sZWZ0IHRlcnJhY290dGEgZmFjZXRzIChsb3ctbm9pc2UsIG9yZ2FuaWMpXG4gICAgcHgoY3R4LCAxLCAxLCA3LCA1LCAnI0Q5NzczNicpO1xuICAgIHB4KGN0eCwgMiwgMiwgNCwgMiwgJyNFMDgyM0QnKTtcbiAgICBweChjdHgsIDEwLCAyLCA1LCA2LCAnI0Q5NzczNicpO1xuICAgIHB4KGN0eCwgMCwgOCwgNSwgNiwgJyNDMjVFMkUnKTtcbiAgICBweChjdHgsIDYsIDksIDYsIDUsICcjRDk3NzM2Jyk7XG4gICAgcHgoY3R4LCA3LCAxMCwgMywgMiwgJyNFMDgyM0QnKTtcbiAgICAvLyBTdWJ0bGUgd2FybSBzaGFkb3cgY3JldmljZXNcbiAgICBweChjdHgsIDgsIDEsIDIsIDYsICcjOUE0MzIyJyk7XG4gICAgcHgoY3R4LCAxLCA2LCA2LCAyLCAnIzlBNDMyMicpO1xuICAgIHB4KGN0eCwgMTIsIDksIDQsIDMsICcjOEIzRDIyJyk7XG4gICAgcHgoY3R4LCA1LCAxNCwgNywgMiwgJyM4QjNEMjInKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIGNyZWF0ZVJ1aW5Ub3BUaWxlKHNjZW5lOiBQaGFzZXIuU2NlbmUsIGtleTogc3RyaW5nKTogdm9pZCB7XG4gIG1ha2VDYW52YXMoc2NlbmUsIGtleSwgMzIsIDMyLCAoY3R4KSA9PiB7XG4gICAgLy8gU2xhdGUgc3RvbmUgYnJpY2tzXG4gICAgcHgoY3R4LCAwLCA0LCAxNiwgMTIsICcjNjQ3NDhCJyk7XG4gICAgcHgoY3R4LCAxLCA1LCA2LCA0LCAnIzk0QTNCOCcpO1xuICAgIHB4KGN0eCwgOSwgNSwgNiwgNCwgJyM5NEEzQjgnKTtcbiAgICBweChjdHgsIDAsIDEwLCA0LCA0LCAnIzk0QTNCOCcpO1xuICAgIHB4KGN0eCwgNiwgMTAsIDYsIDQsICcjOTRBM0I4Jyk7XG4gICAgLy8gQnJpY2sgbW9ydGFyIGxpbmVzXG4gICAgcHgoY3R4LCAwLCA5LCAxNiwgMSwgJyMxNDFFMzYnKTtcbiAgICBweChjdHgsIDcsIDQsIDEsIDUsICcjMTQxRTM2Jyk7XG4gICAgcHgoY3R4LCA1LCAxMCwgMSwgNSwgJyMxNDFFMzYnKTtcbiAgICBweChjdHgsIDEzLCAxMCwgMSwgNSwgJyMxNDFFMzYnKTtcbiAgICBweChjdHgsIDAsIDE1LCAxNiwgMSwgJyMxNDFFMzYnKTtcbiAgICAvLyBNb3NzeSBncmFzcyBjYXBcbiAgICBweChjdHgsIDAsIDAsIDE2LCAxLCAnIzE0MUUzNicpO1xuICAgIHB4KGN0eCwgMCwgMSwgMTYsIDIsICcjODRDQzE2Jyk7XG4gICAgcHgoY3R4LCAwLCAzLCAxNiwgMSwgJyMyMkM1NUUnKTtcbiAgICBweChjdHgsIDIsIDQsIDMsIDIsICcjMTU4MDNEJyk7XG4gICAgcHgoY3R4LCAxMCwgNCwgNCwgMiwgJyMxNTgwM0QnKTtcbiAgICBweChjdHgsIDAsIDQsIDE2LCAxLCAnIzE0MUUzNicpO1xuICAgIHB4KGN0eCwgMiwgNCwgMywgMSwgJyMyMkM1NUUnKTtcbiAgICBweChjdHgsIDEwLCA0LCA0LCAxLCAnIzIyQzU1RScpO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gY3JlYXRlUnVpbkJvZHlUaWxlKHNjZW5lOiBQaGFzZXIuU2NlbmUsIGtleTogc3RyaW5nKTogdm9pZCB7XG4gIG1ha2VDYW52YXMoc2NlbmUsIGtleSwgMzIsIDMyLCAoY3R4KSA9PiB7XG4gICAgcHgoY3R4LCAwLCAwLCAxNiwgMTYsICcjNDc1NTY5Jyk7XG4gICAgcHgoY3R4LCAxLCAxLCA2LCA2LCAnIzY0NzQ4QicpO1xuICAgIHB4KGN0eCwgOSwgMSwgNiwgNiwgJyM2NDc0OEInKTtcbiAgICBweChjdHgsIDAsIDksIDQsIDYsICcjNjQ3NDhCJyk7XG4gICAgcHgoY3R4LCA2LCA5LCA2LCA2LCAnIzY0NzQ4QicpO1xuICAgIHB4KGN0eCwgMTQsIDksIDIsIDYsICcjNjQ3NDhCJyk7XG4gICAgcHgoY3R4LCAwLCA3LCAxNiwgMSwgJyMxNDFFMzYnKTtcbiAgICBweChjdHgsIDAsIDE1LCAxNiwgMSwgJyMxNDFFMzYnKTtcbiAgICBweChjdHgsIDcsIDAsIDEsIDcsICcjMTQxRTM2Jyk7XG4gICAgcHgoY3R4LCA1LCA4LCAxLCA3LCAnIzE0MUUzNicpO1xuICAgIHB4KGN0eCwgMTMsIDgsIDEsIDcsICcjMTQxRTM2Jyk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiBjcmVhdGVXYXRlcmZhbGxUaWxlKHNjZW5lOiBQaGFzZXIuU2NlbmUsIGtleTogc3RyaW5nKTogdm9pZCB7XG4gIG1ha2VDYW52YXMoc2NlbmUsIGtleSwgNjQsIDY0LCAoY3R4KSA9PiB7XG4gICAgLy8gUmljaCBjeWFuIHdhdGVyZmFsbCBjb3JlXG4gICAgcHgoY3R4LCAwLCAwLCAzMiwgMzIsICcjMEVBNUU5Jyk7XG4gICAgLy8gRGFyayBuYXZ5IHZlcnRpY2FsIGJvcmRlcnNcbiAgICBweChjdHgsIDAsIDAsIDEsIDMyLCAnIzE0MUUzNicpO1xuICAgIHB4KGN0eCwgMzEsIDAsIDEsIDMyLCAnIzE0MUUzNicpO1xuICAgIC8vIEJyaWdodCBjeWFuIGlubmVyIGJhbmRzXG4gICAgcHgoY3R4LCAyLCAwLCA1LCAzMiwgJyMzOEJERjgnKTtcbiAgICBweChjdHgsIDExLCAwLCA5LCAzMiwgJyMzOEJERjgnKTtcbiAgICBweChjdHgsIDI0LCAwLCA1LCAzMiwgJyMzOEJERjgnKTtcbiAgICAvLyBXaGl0ZSBjYXNjYWRpbmcgZm9hbSBzdHJlYWtzXG4gICAgcHgoY3R4LCA0LCAyLCAyLCA5LCAnI0UwRjJGRScpO1xuICAgIHB4KGN0eCwgNCwgMTcsIDIsIDExLCAnI0UwRjJGRScpO1xuICAgIHB4KGN0eCwgMTMsIDUsIDMsIDEyLCAnI0ZGRkZGRicpO1xuICAgIHB4KGN0eCwgMTMsIDIyLCAzLCA4LCAnI0UwRjJGRScpO1xuICAgIHB4KGN0eCwgMjUsIDEsIDIsIDEwLCAnI0UwRjJGRScpO1xuICAgIHB4KGN0eCwgMjUsIDE2LCAyLCAxMiwgJyNGRkZGRkYnKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIGNyZWF0ZVdhdGVyU3VyZmFjZVRpbGUoc2NlbmU6IFBoYXNlci5TY2VuZSwga2V5OiBzdHJpbmcpOiB2b2lkIHtcbiAgbWFrZUNhbnZhcyhzY2VuZSwga2V5LCA2NCwgMzIsIChjdHgpID0+IHtcbiAgICBweChjdHgsIDAsIDMsIDMyLCAxMywgJyMwMjg0QzcnKTtcbiAgICBweChjdHgsIDAsIDIsIDMyLCAzLCAnIzM4QkRGOCcpO1xuICAgIHB4KGN0eCwgMCwgMSwgMzIsIDEsICcjRTBGMkZFJyk7XG4gICAgcHgoY3R4LCA0LCA2LCA4LCAyLCAnIzM4QkRGOCcpO1xuICAgIHB4KGN0eCwgMTgsIDksIDksIDIsICcjMzhCREY4Jyk7XG4gICAgcHgoY3R4LCAyLCAxLCA2LCAxLCAnI0ZGRkZGRicpO1xuICAgIHB4KGN0eCwgMTYsIDEsIDcsIDEsICcjRkZGRkZGJyk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiBjcmVhdGVCcmlkZ2VQbGFua1RpbGUoc2NlbmU6IFBoYXNlci5TY2VuZSwga2V5OiBzdHJpbmcpOiB2b2lkIHtcbiAgbWFrZUNhbnZhcyhzY2VuZSwga2V5LCAzMiwgMjQsIChjdHgpID0+IHtcbiAgICAvLyBSb3BlIHJhaWxpbmdzXG4gICAgcHgoY3R4LCAwLCAxLCAxNiwgMSwgJyM3ODM1MEYnKTtcbiAgICBweChjdHgsIDAsIDIsIDE2LCAxLCAnI0Q5NzcwNicpO1xuICAgIC8vIFZlcnRpY2FsIHJvcGUgY29yZHNcbiAgICBweChjdHgsIDIsIDIsIDEsIDUsICcjOTI0MDBFJyk7XG4gICAgcHgoY3R4LCAxMywgMiwgMSwgNSwgJyM5MjQwMEUnKTtcbiAgICAvLyBXb29kZW4gZGVjayBwbGFua3Mgd2l0aCBkYXJrIG91dGxpbmVcbiAgICBweChjdHgsIDAsIDYsIDE2LCAxLCAnIzE0MUUzNicpO1xuICAgIHB4KGN0eCwgMCwgNywgNywgMywgJyNCNDUzMDknKTtcbiAgICBweChjdHgsIDEsIDcsIDUsIDEsICcjRjU5RTBCJyk7XG4gICAgcHgoY3R4LCA3LCA3LCAxLCAzLCAnIzE0MUUzNicpO1xuICAgIHB4KGN0eCwgOCwgNywgNywgMywgJyNCNDUzMDknKTtcbiAgICBweChjdHgsIDksIDcsIDUsIDEsICcjRjU5RTBCJyk7XG4gICAgcHgoY3R4LCAxNSwgNywgMSwgMywgJyMxNDFFMzYnKTtcbiAgICBweChjdHgsIDAsIDEwLCAxNiwgMSwgJyMxNDFFMzYnKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIGNyZWF0ZVJhaWxUaWxlKHNjZW5lOiBQaGFzZXIuU2NlbmUsIGtleTogc3RyaW5nKTogdm9pZCB7XG4gIG1ha2VDYW52YXMoc2NlbmUsIGtleSwgMzIsIDE2LCAoY3R4KSA9PiB7XG4gICAgLy8gV29vZGVuIHRpZXNcbiAgICBweChjdHgsIDIsIDUsIDMsIDMsICcjNzgzNTBGJyk7XG4gICAgcHgoY3R4LCAxMSwgNSwgMywgMywgJyM3ODM1MEYnKTtcbiAgICAvLyBTdGVlbCByYWlsIGJhclxuICAgIHB4KGN0eCwgMCwgMiwgMTYsIDEsICcjMTQxRTM2Jyk7XG4gICAgcHgoY3R4LCAwLCAzLCAxNiwgMiwgJyM5NEEzQjgnKTtcbiAgICBweChjdHgsIDAsIDMsIDE2LCAxLCAnI0UyRThGMCcpO1xuICAgIHB4KGN0eCwgMCwgNSwgMTYsIDEsICcjMTQxRTM2Jyk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiBjcmVhdGVTdG9uZUFxdWVkdWN0VGV4dHVyZShzY2VuZTogUGhhc2VyLlNjZW5lLCBrZXk6IHN0cmluZyk6IHZvaWQge1xuICAvLyBPcmlnaW5hbCBjYXJ2ZWQgc3RvbmUgYXF1ZWR1Y3QgJiB3b29kZW4gd2F0ZXIgY2h1dGUgKG5vIGdyZWVuIHBpcGVzISlcbiAgbWFrZUNhbnZhcyhzY2VuZSwga2V5LCA5NiwgODAsIChjdHgpID0+IHtcbiAgICAvLyBTdG9uZSB0b3dlciBwaWxsYXJcbiAgICBweChjdHgsIDIsIDQsIDIyLCAzNCwgJyM2NDc0OEInKTtcbiAgICBweChjdHgsIDQsIDYsIDE4LCAzMCwgJyM5NEEzQjgnKTtcbiAgICAvLyBEYXJrIG5hdnkgb3V0bGluZVxuICAgIHB4KGN0eCwgMSwgMywgMjQsIDEsICcjMTQxRTM2Jyk7XG4gICAgcHgoY3R4LCAxLCAzLCAxLCAzNiwgJyMxNDFFMzYnKTtcbiAgICBweChjdHgsIDI0LCAzLCAxLCAzNiwgJyMxNDFFMzYnKTtcbiAgICAvLyBNb3NzIGNhcCBvbiB0b3Agb2YgYXF1ZWR1Y3RcbiAgICBweChjdHgsIDIsIDEsIDIyLCAzLCAnIzIyQzU1RScpO1xuICAgIHB4KGN0eCwgNCwgMSwgMTYsIDEsICcjQTNFNjM1Jyk7XG4gICAgLy8gV29vZGVuIHdhdGVyIGNodXRlIHNwb3V0IGV4dGVuZGluZyByaWdodFxuICAgIHB4KGN0eCwgMjAsIDE4LCAyMiwgMTIsICcjOTI0MDBFJyk7XG4gICAgcHgoY3R4LCAyMCwgMjAsIDIwLCA4LCAnI0I0NTMwOScpO1xuICAgIHB4KGN0eCwgMjAsIDE3LCAyMywgMSwgJyMxNDFFMzYnKTtcbiAgICBweChjdHgsIDIwLCAzMCwgMjMsIDEsICcjMTQxRTM2Jyk7XG4gICAgLy8gSXJvbiBiYW5kcyBvbiB3b29kZW4gY2h1dGVcbiAgICBweChjdHgsIDI1LCAxOCwgMiwgMTIsICcjMzM0MTU1Jyk7XG4gICAgcHgoY3R4LCAzNSwgMTgsIDIsIDEyLCAnIzMzNDE1NScpO1xuICAgIC8vIFBvdXJpbmcgd2F0ZXIgc3RyZWFtXG4gICAgcHgoY3R4LCAzOCwgMjEsIDksIDE5LCAnIzM4QkRGOCcpO1xuICAgIHB4KGN0eCwgNDEsIDIyLCAzLCAxNywgJyNFMEYyRkUnKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIGNyZWF0ZUhlYXJ0RW1wdHlUZXh0dXJlKHNjZW5lOiBQaGFzZXIuU2NlbmUsIGtleTogc3RyaW5nKTogdm9pZCB7XG4gIG1ha2VDYW52YXMoc2NlbmUsIGtleSwgMzIsIDMyLCAoY3R4KSA9PiB7XG4gICAgY29uc3Qgc2hhcGUgPSBbXG4gICAgICAnMDAxMTEwMDAwMTExMDAnLFxuICAgICAgJzAxMjIyMTAwMTIyMjEwJyxcbiAgICAgICcxMjIyMjIxMTIyMjIyMScsXG4gICAgICAnMTIyMjIyMjIyMjIyMjEnLFxuICAgICAgJzEyMjIyMjIyMjIyMjIxJyxcbiAgICAgICcwMTIyMjIyMjIyMjIxMCcsXG4gICAgICAnMDAxMjIyMjIyMjIxMDAnLFxuICAgICAgJzAwMDEyMjIyMjIxMDAwJyxcbiAgICAgICcwMDAwMTIyMjIxMDAwMCcsXG4gICAgICAnMDAwMDAxMjIxMDAwMDAnLFxuICAgICAgJzAwMDAwMDExMDAwMDAwJyxcbiAgICBdO1xuICAgIGZvciAobGV0IHIgPSAwOyByIDwgc2hhcGUubGVuZ3RoOyByKyspIHtcbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgc2hhcGVbcl0ubGVuZ3RoOyBjKyspIHtcbiAgICAgICAgY29uc3QgY2ggPSBzaGFwZVtyXVtjXTtcbiAgICAgICAgaWYgKGNoID09PSAnMScpIHB4KGN0eCwgYyArIDEsIHIgKyAyLCAxLCAxLCAnIzE0MUUzNicpO1xuICAgICAgICBlbHNlIGlmIChjaCA9PT0gJzInKSBweChjdHgsIGMgKyAxLCByICsgMiwgMSwgMSwgJyMzMzQxNTUnKTtcbiAgICAgIH1cbiAgICB9XG4gIH0pO1xufVxuXG5mdW5jdGlvbiBjcmVhdGVTbGFzaEFyY1RleHR1cmUoc2NlbmU6IFBoYXNlci5TY2VuZSwga2V5OiBzdHJpbmcpOiB2b2lkIHtcbiAgbWFrZUNhbnZhcyhzY2VuZSwga2V5LCA2NCwgNDgsIChjdHgpID0+IHtcbiAgICAvLyBDcmlzcCBwaXhlbCBjcmVzY2VudCBzbGFzaFxuICAgIHB4KGN0eCwgNCwgMiwgMTQsIDIsICcjRTBGMkZFJyk7XG4gICAgcHgoY3R4LCAxNCwgNCwgMTAsIDMsICcjRkZGRkZGJyk7XG4gICAgcHgoY3R4LCAyMCwgNywgNywgNSwgJyNGRkZGRkYnKTtcbiAgICBweChjdHgsIDIxLCAxMiwgNiwgNSwgJyM3REQzRkMnKTtcbiAgICBweChjdHgsIDE2LCAxNywgOSwgMywgJyMzOEJERjgnKTtcbiAgICBweChjdHgsIDYsIDIwLCAxMiwgMiwgJyMwRUE1RTknKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIGNyZWF0ZVBpeGVsUGFydGljbGVUZXh0dXJlKHNjZW5lOiBQaGFzZXIuU2NlbmUsIGtleTogc3RyaW5nKTogdm9pZCB7XG4gIG1ha2VDYW52YXMoc2NlbmUsIGtleSwgOCwgOCwgKGN0eCkgPT4ge1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI0ZGRkZGRic7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIDgsIDgpO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gY3JlYXRlTWluZVRvcFRpbGUoc2NlbmU6IFBoYXNlci5TY2VuZSwga2V5OiBzdHJpbmcpOiB2b2lkIHtcbiAgLy8gMzJ4MzIgZGVlcCBzbGF0ZSBtaW5lIHJvY2sgdG9wcGVkIHdpdGggcml2ZXRlZCB0aW1iZXIgYmVhbXMgYW5kIGdsb3dpbmcgY3J5c3RhbCBmbGVja3NcbiAgbWFrZUNhbnZhcyhzY2VuZSwga2V5LCAzMiwgMzIsIChjdHgpID0+IHtcbiAgICAvLyBEZWVwIGNhdmVybiBzbGF0ZSBib2R5XG4gICAgcHgoY3R4LCAwLCA0LCAxNiwgMTIsICcjMzM0MTU1Jyk7XG4gICAgcHgoY3R4LCAxLCA2LCA2LCA0LCAnIzQ3NTU2OScpO1xuICAgIHB4KGN0eCwgOSwgNiwgNiwgNCwgJyM0NzU1NjknKTtcbiAgICBweChjdHgsIDMsIDExLCA3LCAzLCAnIzQ3NTU2OScpO1xuICAgIHB4KGN0eCwgMTIsIDExLCAzLCAzLCAnIzFFMjkzQicpO1xuICAgIHB4KGN0eCwgMCwgMTUsIDE2LCAxLCAnIzE0MUUzNicpO1xuXG4gICAgLy8gR2xvd2luZyBjeWFuICYgYW1iZXIgY3J5c3RhbCBvcmUgc2hhcmRzIGluIHJvY2tcbiAgICBweChjdHgsIDIsIDgsIDIsIDIsICcjMzhCREY4Jyk7XG4gICAgcHgoY3R4LCAzLCA3LCAxLCAxLCAnI0UwRjJGRScpO1xuICAgIHB4KGN0eCwgMTEsIDExLCAyLCAyLCAnI0Y1OUUwQicpO1xuICAgIHB4KGN0eCwgMTIsIDEwLCAxLCAxLCAnI0ZFRjA4QScpO1xuXG4gICAgLy8gRGFyayBuYXZ5IHRvcCBib3JkZXIgJiB3YXJtIG1pbmUgdGltYmVyIGJlYW0gY2FwXG4gICAgcHgoY3R4LCAwLCAwLCAxNiwgMSwgJyMxNDFFMzYnKTtcbiAgICBweChjdHgsIDAsIDEsIDE2LCAzLCAnIzkyNDAwRScpO1xuICAgIHB4KGN0eCwgMCwgMSwgMTYsIDEsICcjRDk3NzA2Jyk7XG4gICAgcHgoY3R4LCAwLCA0LCAxNiwgMSwgJyMxNDFFMzYnKTtcbiAgICAvLyBJcm9uIHJpdmV0cyBvbiB0aW1iZXIgYmVhbVxuICAgIHB4KGN0eCwgMiwgMiwgMSwgMSwgJyM5NEEzQjgnKTtcbiAgICBweChjdHgsIDcsIDIsIDIsIDEsICcjMTQxRTM2Jyk7XG4gICAgcHgoY3R4LCAxMywgMiwgMSwgMSwgJyM5NEEzQjgnKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIGNyZWF0ZU1pbmVCb2R5VGlsZShzY2VuZTogUGhhc2VyLlNjZW5lLCBrZXk6IHN0cmluZyk6IHZvaWQge1xuICBtYWtlQ2FudmFzKHNjZW5lLCBrZXksIDMyLCAzMiwgKGN0eCkgPT4ge1xuICAgIHB4KGN0eCwgMCwgMCwgMTYsIDE2LCAnIzFFMjkzQicpO1xuICAgIHB4KGN0eCwgMSwgMSwgNiwgNiwgJyMzMzQxNTUnKTtcbiAgICBweChjdHgsIDksIDIsIDYsIDUsICcjMzM0MTU1Jyk7XG4gICAgcHgoY3R4LCAyLCA5LCA1LCA1LCAnIzMzNDE1NScpO1xuICAgIHB4KGN0eCwgOSwgOSwgNiwgNiwgJyMzMzQxNTUnKTtcbiAgICBweChjdHgsIDAsIDcsIDE2LCAxLCAnIzE0MUUzNicpO1xuICAgIHB4KGN0eCwgMCwgMTUsIDE2LCAxLCAnIzE0MUUzNicpO1xuICAgIHB4KGN0eCwgNywgMCwgMSwgOCwgJyMxNDFFMzYnKTtcbiAgICBweChjdHgsIDgsIDgsIDEsIDgsICcjMTQxRTM2Jyk7XG4gICAgLy8gU3VidGxlIGN5YW4gb3JlIHZlaW5cbiAgICBweChjdHgsIDQsIDMsIDIsIDIsICcjMEVBNUU5Jyk7XG4gICAgcHgoY3R4LCAxMSwgMTEsIDIsIDIsICcjMzhCREY4Jyk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiBjcmVhdGVNaW5lTGFudGVyblRleHR1cmUoc2NlbmU6IFBoYXNlci5TY2VuZSwga2V5OiBzdHJpbmcpOiB2b2lkIHtcbiAgLy8gMzJ4NDggd29vZGVuIG1pbmUgcG9zdCB3aXRoIGdsb3dpbmcgd2FybSBsYW50ZXJuIChkZWNvcmF0aXZlIGJhY2tncm91bmQgcHJvcClcbiAgbWFrZUNhbnZhcyhzY2VuZSwga2V5LCAzMiwgNDgsIChjdHgpID0+IHtcbiAgICAvLyBUaW1iZXIgcG9zdFxuICAgIHB4KGN0eCwgNiwgNCwgNCwgMjAsICcjNzgzNTBGJyk7XG4gICAgcHgoY3R4LCA3LCA0LCAyLCAyMCwgJyNCNDUzMDknKTtcbiAgICBweChjdHgsIDUsIDQsIDEsIDIwLCAnIzE0MUUzNicpO1xuICAgIHB4KGN0eCwgMTAsIDQsIDEsIDIwLCAnIzE0MUUzNicpO1xuICAgIC8vIFRvcCBhcm0gYmVhbVxuICAgIHB4KGN0eCwgNSwgMywgOSwgMiwgJyM5MjQwMEUnKTtcbiAgICBweChjdHgsIDUsIDIsIDksIDEsICcjMTQxRTM2Jyk7XG4gICAgcHgoY3R4LCA1LCA1LCA5LCAxLCAnIzE0MUUzNicpO1xuICAgIC8vIEhhbmdpbmcgbGFudGVybiBob3VzaW5nXG4gICAgcHgoY3R4LCAxMSwgNiwgMywgMSwgJyMxNDFFMzYnKTtcbiAgICBweChjdHgsIDEwLCA3LCA1LCA1LCAnIzE0MUUzNicpO1xuICAgIHB4KGN0eCwgMTEsIDgsIDMsIDMsICcjRkJCRjI0Jyk7XG4gICAgcHgoY3R4LCAxMiwgOCwgMSwgMiwgJyNGRUYwOEEnKTtcbiAgICAvLyBXYXJtIGdsb3cgaGFsbyAoZGl0aGVyZWQgcGl4ZWwgZG90cylcbiAgICBweChjdHgsIDksIDgsIDEsIDEsICcjRkRFMDQ3Jyk7XG4gICAgcHgoY3R4LCAxNSwgOSwgMSwgMSwgJyNGREUwNDcnKTtcbiAgICBweChjdHgsIDEyLCAxMiwgMSwgMSwgJyNGNTlFMEInKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIGRyYXdQaXhlbEdyaWQoXG4gIHNjZW5lOiBQaGFzZXIuU2NlbmUsXG4gIGtleTogc3RyaW5nLFxuICBncmlkOiBzdHJpbmdbXSxcbiAgcGFsZXR0ZTogUmVjb3JkPHN0cmluZywgc3RyaW5nPixcbik6IHZvaWQge1xuICBjb25zdCByb3dzID0gZ3JpZC5sZW5ndGg7XG4gIGNvbnN0IGNvbHMgPSBncmlkWzBdPy5sZW5ndGggPz8gMTY7XG4gIG1ha2VDYW52YXMoc2NlbmUsIGtleSwgY29scyAqIDIsIHJvd3MgKiAyLCAoY3R4KSA9PiB7XG4gICAgZm9yIChsZXQgciA9IDA7IHIgPCByb3dzOyByKyspIHtcbiAgICAgIGNvbnN0IHJvdyA9IGdyaWRbcl07XG4gICAgICBmb3IgKGxldCBjID0gMDsgYyA8IHJvdy5sZW5ndGg7IGMrKykge1xuICAgICAgICBjb25zdCBjaCA9IHJvd1tjXTtcbiAgICAgICAgaWYgKGNoID09PSAnLicgfHwgY2ggPT09ICcgJykgY29udGludWU7XG4gICAgICAgIGNvbnN0IGNvbG9yID0gcGFsZXR0ZVtjaF07XG4gICAgICAgIGlmIChjb2xvcikgcHgoY3R4LCBjLCByLCAxLCAxLCBjb2xvcik7XG4gICAgICB9XG4gICAgfVxuICB9KTtcbn1cblxuZnVuY3Rpb24gY3JlYXRlQ2xvY2tJY29uKHNjZW5lOiBQaGFzZXIuU2NlbmUsIGtleTogc3RyaW5nKTogdm9pZCB7XG4gIGRyYXdQaXhlbEdyaWQoXG4gICAgc2NlbmUsXG4gICAga2V5LFxuICAgIFtcbiAgICAgICcuLi4uLk9PT09PTy4uLi4uJyxcbiAgICAgICcuLi4uLk9HR0dHTy4uLi4uJyxcbiAgICAgICcuLi4uT09ZWVlZT08uLi4uJyxcbiAgICAgICcuLk9PWUJCQkJCQllPTy4uJyxcbiAgICAgICcuT1lCQldXQkJCQkJCWU8uJyxcbiAgICAgICcuT1lCV1dCQk9CQkJCWU8uJyxcbiAgICAgICdPWUJCQkJCQk9CQkJCQllPJyxcbiAgICAgICdPWUJCQkJCQk9CQkJCQllPJyxcbiAgICAgICdPWUJCQkJCQk9CQkJCQllPJyxcbiAgICAgICdPWUJCQkJCQkJPT0JCQllPJyxcbiAgICAgICcuT1lCQkJCQkJCT09CWU8uJyxcbiAgICAgICcuT1lCQkJCQkJCQkJCWU8uJyxcbiAgICAgICcuLk9PWUJCQkJCQllPTy4uJyxcbiAgICAgICcuLi4uT09ZWVlZT08uLi4uJyxcbiAgICAgICcuLi4uLi5PT09PLi4uLi4uJyxcbiAgICAgICcuLi4uLi4uLi4uLi4uLi4uJyxcbiAgICBdLFxuICAgIHtcbiAgICAgIE86ICcjMTQxRTM2JyxcbiAgICAgIFk6ICcjRkFDQzE1JyxcbiAgICAgIEc6ICcjRkVGMDhBJyxcbiAgICAgIEI6ICcjRTBGMkZFJyxcbiAgICAgIFc6ICcjRkZGRkZGJyxcbiAgICB9LFxuICApO1xufVxuXG5mdW5jdGlvbiBjcmVhdGVTa3VsbEljb24oc2NlbmU6IFBoYXNlci5TY2VuZSwga2V5OiBzdHJpbmcpOiB2b2lkIHtcbiAgZHJhd1BpeGVsR3JpZChcbiAgICBzY2VuZSxcbiAgICBrZXksXG4gICAgW1xuICAgICAgJy4uLi5PT09PT09PTy4uLi4nLFxuICAgICAgJy4uT09XV1dXV1dXV09PLi4nLFxuICAgICAgJy5PV1dXV1dXV1dXV1dXTy4nLFxuICAgICAgJy5PV1dXUFBQUFdXV1dXTy4nLFxuICAgICAgJ09XV1dXV1dXV1dXV1dXV08nLFxuICAgICAgJ09XV09PT1dXV1dPT09XV08nLFxuICAgICAgJ09XV09PT1dXV1dPT09XV08nLFxuICAgICAgJ09XV09PT1dXV1dPT09XV08nLFxuICAgICAgJ09XV1dXV1dPT1dXV1dXV08nLFxuICAgICAgJy5PV1dXV1dXV1dXV1dXTy4nLFxuICAgICAgJy4uT09XV1dXV1dXV09PLi4nLFxuICAgICAgJy4uLk9XT09XV09PV08uLi4nLFxuICAgICAgJy4uLk9XT09XV09PV08uLi4nLFxuICAgICAgJy4uLi5PT09PT09PTy4uLi4nLFxuICAgICAgJy4uLi4uLi4uLi4uLi4uLi4nLFxuICAgICAgJy4uLi4uLi4uLi4uLi4uLi4nLFxuICAgIF0sXG4gICAge1xuICAgICAgTzogJyMxNDFFMzYnLFxuICAgICAgVzogJyNGRkU0RTYnLFxuICAgICAgUDogJyNGRkZGRkYnLFxuICAgIH0sXG4gICk7XG59XG5cbmZ1bmN0aW9uIGNyZWF0ZVBlYWtJY29uKHNjZW5lOiBQaGFzZXIuU2NlbmUsIGtleTogc3RyaW5nKTogdm9pZCB7XG4gIGRyYXdQaXhlbEdyaWQoXG4gICAgc2NlbmUsXG4gICAga2V5LFxuICAgIFtcbiAgICAgICcuLi4uLi4uLk9PT09PLi4uJyxcbiAgICAgICcuLi4uLi4uLk9ZWVlPLi4uJyxcbiAgICAgICcuLi4uLi4uLk9ZWVlPLi4uJyxcbiAgICAgICcuLi4uLi4uLk8uLi4uJyxcbiAgICAgICcuLi4uLi4uT08uLi4uLi4uJyxcbiAgICAgICcuLi4uLi5PV1dPLi4uLi4uJyxcbiAgICAgICcuLi4uLk9XV1dXTy4uLi4uJyxcbiAgICAgICcuLi4uT1dXV1dXV08uLi4uJyxcbiAgICAgICcuLi5PU1NXV1dXV09PLi4uJyxcbiAgICAgICcuLk9TU1NTU1NTRERETy4uJyxcbiAgICAgICcuT1NTU1NTU0RERERERE8uJyxcbiAgICAgICcuT1NTU1NTRERERERERE8uJyxcbiAgICAgICdPU1NTU1NTRERERERERERPJyxcbiAgICAgICdPR0dHR0dHR0dHR0dHR0dPJyxcbiAgICAgICdPT09PT09PT09PT09PT09PJyxcbiAgICAgICcuLi4uLi4uLi4uLi4uLi4uJyxcbiAgICBdLm1hcCgocikgPT4gci5wYWRFbmQoMTYsICcuJykpLFxuICAgIHtcbiAgICAgIE86ICcjMTQxRTM2JyxcbiAgICAgIFk6ICcjRkFDQzE1JyxcbiAgICAgIFc6ICcjRjhGQUZDJyxcbiAgICAgIFM6ICcjOTRBM0I4JyxcbiAgICAgIEQ6ICcjNDc1NTY5JyxcbiAgICAgIEc6ICcjMjJDNTVFJyxcbiAgICB9LFxuICApO1xufVxuXG5mdW5jdGlvbiBjcmVhdGVTb3VuZE9uSWNvbihzY2VuZTogUGhhc2VyLlNjZW5lLCBrZXk6IHN0cmluZyk6IHZvaWQge1xuICBkcmF3UGl4ZWxHcmlkKFxuICAgIHNjZW5lLFxuICAgIGtleSxcbiAgICBbXG4gICAgICAnLi4uLi4uLk9PLi4uLi4uLicsXG4gICAgICAnLi4uLi4uT1dPLi5PTy4uLicsXG4gICAgICAnLi4uLi5PV1dPLi4uT0cuLicsXG4gICAgICAnLi5PT09XV1dPLi5PLk9HLicsXG4gICAgICAnLk9XV1dXV1dPLi5PRy5PRycsXG4gICAgICAnLk9XV1dXV1dPLi4uT0cuRycsXG4gICAgICAnLk9XV1dXV1dPLi4uT0cuRycsXG4gICAgICAnLk9XV1dXV1dPLi4uT0cuRycsXG4gICAgICAnLk9XV1dXV1dPLi5PRy5PRycsXG4gICAgICAnLi5PT09XV1dPLi5PLk9HLicsXG4gICAgICAnLi4uLi5PV1dPLi4uT0cuLicsXG4gICAgICAnLi4uLi4uT1dPLi5PTy4uLicsXG4gICAgICAnLi4uLi4uLk9PLi4uLi4uLicsXG4gICAgICAnLi4uLi4uLi4uLi4uLi4uLicsXG4gICAgICAnLi4uLi4uLi4uLi4uLi4uLicsXG4gICAgICAnLi4uLi4uLi4uLi4uLi4uLicsXG4gICAgXSxcbiAgICB7XG4gICAgICBPOiAnIzE0MUUzNicsXG4gICAgICBXOiAnI0UyRThGMCcsXG4gICAgICBHOiAnI0EzRTYzNScsXG4gICAgfSxcbiAgKTtcbn1cblxuZnVuY3Rpb24gY3JlYXRlU291bmRPZmZJY29uKHNjZW5lOiBQaGFzZXIuU2NlbmUsIGtleTogc3RyaW5nKTogdm9pZCB7XG4gIGRyYXdQaXhlbEdyaWQoXG4gICAgc2NlbmUsXG4gICAga2V5LFxuICAgIFtcbiAgICAgICcuLi4uLi4uT08uLi4uLi4uJyxcbiAgICAgICcuLi4uLi5PR08uLi4uLi4uJyxcbiAgICAgICcuLi4uLk9HR08uLi4uLi4uJyxcbiAgICAgICcuLk9PT0dHR08uUi4uLlIuJyxcbiAgICAgICcuT0dHR0dHR08uUlIuUlIuJyxcbiAgICAgICcuT0dHR0dHR08uLlJSUi4uJyxcbiAgICAgICcuT0dHR0dHR08uLlJSUi4uJyxcbiAgICAgICcuT0dHR0dHR08uUlIuUlIuJyxcbiAgICAgICcuT0dHR0dHR08uUi4uLlIuJyxcbiAgICAgICcuLk9PT0dHR08uLi4uLi4uJyxcbiAgICAgICcuLi4uLk9HR08uLi4uLi4uJyxcbiAgICAgICcuLi4uLi5PR08uLi4uLi4uJyxcbiAgICAgICcuLi4uLi4uT08uLi4uLi4uJyxcbiAgICAgICcuLi4uLi4uLi4uLi4uLi4uJyxcbiAgICAgICcuLi4uLi4uLi4uLi4uLi4uJyxcbiAgICAgICcuLi4uLi4uLi4uLi4uLi4uJyxcbiAgICBdLFxuICAgIHtcbiAgICAgIE86ICcjMTQxRTM2JyxcbiAgICAgIEc6ICcjOTRBM0I4JyxcbiAgICAgIFI6ICcjRjQzRjVFJyxcbiAgICB9LFxuICApO1xufVxuXG5mdW5jdGlvbiBjcmVhdGVDb2RleEljb24oc2NlbmU6IFBoYXNlci5TY2VuZSwga2V5OiBzdHJpbmcpOiB2b2lkIHtcbiAgZHJhd1BpeGVsR3JpZChcbiAgICBzY2VuZSxcbiAgICBrZXksXG4gICAgW1xuICAgICAgJy4uT09PT09PT09PT09PLi4nLFxuICAgICAgJy5PWVlZWVlZWVlZWVlZTy4nLFxuICAgICAgJy5PWU9BQUFBQUFBQUFZTy4nLFxuICAgICAgJy5PWU9BQUFBQUFBQUFZTy4nLFxuICAgICAgJy5PWU9BQUFDQ0FBQUFZTy4nLFxuICAgICAgJy5PWU9BQUNDQ0NBQUFZTy4nLFxuICAgICAgJy5PWU9BQUFDQ0FBQUFZTy4nLFxuICAgICAgJy5PWU9BQUFBQUFBQUFZTy4nLFxuICAgICAgJy5PWU9BQUFBQUFBQUFZTy4nLFxuICAgICAgJy5PWU9BQUFBQUFBQUFZTy4nLFxuICAgICAgJy5PWU9PT09PT09PT09ZTy4nLFxuICAgICAgJy5PWVlZWVlZWVlZWVlZTy4nLFxuICAgICAgJy5PV1dXV1dXV1dXV1dXTy4nLFxuICAgICAgJy4uT09PT09PT09PT09PLi4nLFxuICAgICAgJy4uLi4uLi4uLi4uLi4uLi4nLFxuICAgICAgJy4uLi4uLi4uLi4uLi4uLi4nLFxuICAgIF0sXG4gICAge1xuICAgICAgTzogJyMxNDFFMzYnLFxuICAgICAgWTogJyNGNTlFMEInLFxuICAgICAgQTogJyNGREUwNDcnLFxuICAgICAgQzogJyMzOEJERjgnLFxuICAgICAgVzogJyNGRUYzQzcnLFxuICAgIH0sXG4gICk7XG59XG5cbmZ1bmN0aW9uIGNyZWF0ZUNsb3NlSWNvbihzY2VuZTogUGhhc2VyLlNjZW5lLCBrZXk6IHN0cmluZyk6IHZvaWQge1xuICBkcmF3UGl4ZWxHcmlkKFxuICAgIHNjZW5lLFxuICAgIGtleSxcbiAgICBbXG4gICAgICAnLi4uLi4uLi4uLi4uLi4uLicsXG4gICAgICAnLi5PT08uLi4uLi5PT08uLicsXG4gICAgICAnLk9SUlJPLi4uLk9SUlJPLicsXG4gICAgICAnLk9SUlJSTy4uT1JSUlJPLicsXG4gICAgICAnLi5PUlJSUk9PUlJSUk8uLicsXG4gICAgICAnLi4uT1JSUlJSUlJSTy4uLicsXG4gICAgICAnLi4uLk9SUlJSUlJPLi4uLicsXG4gICAgICAnLi4uLk9SUlJSUlJPLi4uLicsXG4gICAgICAnLi4uT1JSUlJSUlJSTy4uLicsXG4gICAgICAnLi5PUlJSUk9PUlJSUk8uLicsXG4gICAgICAnLk9SUlJSTy4uT1JSUlJPLicsXG4gICAgICAnLk9SUlJPLi4uLk9SUlJPLicsXG4gICAgICAnLi5PT08uLi4uLi5PT08uLicsXG4gICAgICAnLi4uLi4uLi4uLi4uLi4uLicsXG4gICAgICAnLi4uLi4uLi4uLi4uLi4uLicsXG4gICAgICAnLi4uLi4uLi4uLi4uLi4uLicsXG4gICAgXSxcbiAgICB7XG4gICAgICBPOiAnIzE0MUUzNicsXG4gICAgICBSOiAnI0ZCNzE4NScsXG4gICAgfSxcbiAgKTtcbn1cblxuZnVuY3Rpb24gY3JlYXRlUGxheUljb24oc2NlbmU6IFBoYXNlci5TY2VuZSwga2V5OiBzdHJpbmcpOiB2b2lkIHtcbiAgZHJhd1BpeGVsR3JpZChcbiAgICBzY2VuZSxcbiAgICBrZXksXG4gICAgW1xuICAgICAgJy4uLi4uLi4uLi4uLi4uLi4nLFxuICAgICAgJy4uLk9PTy4uLi4uLi4uLi4nLFxuICAgICAgJy4uLk9ZWU9PLi4uLi4uLi4nLFxuICAgICAgJy4uLk9ZWVlZT08uLi4uLi4nLFxuICAgICAgJy4uLk9ZWVlZWVlPTy4uLi4nLFxuICAgICAgJy4uLk9ZWVlZWVlZWU9PLi4nLFxuICAgICAgJy4uLk9ZWVlZWVlZWVlZTy4nLFxuICAgICAgJy4uLk9ZWVlZWVlZWVlZTy4nLFxuICAgICAgJy4uLk9ZWVlZWVlZWU9PLi4nLFxuICAgICAgJy4uLk9ZWVlZWVlPTy4uLi4nLFxuICAgICAgJy4uLk9ZWVlZT08uLi4uLi4nLFxuICAgICAgJy4uLk9ZWU9PLi4uLi4uLi4nLFxuICAgICAgJy4uLk9PTy4uLi4uLi4uLi4nLFxuICAgICAgJy4uLi4uLi4uLi4uLi4uLi4nLFxuICAgICAgJy4uLi4uLi4uLi4uLi4uLi4nLFxuICAgICAgJy4uLi4uLi4uLi4uLi4uLi4nLFxuICAgIF0sXG4gICAge1xuICAgICAgTzogJyMxNDFFMzYnLFxuICAgICAgWTogJyNGRUYwOEEnLFxuICAgIH0sXG4gICk7XG59XG5cbmZ1bmN0aW9uIGNyZWF0ZVJlcGxheUljb24oc2NlbmU6IFBoYXNlci5TY2VuZSwga2V5OiBzdHJpbmcpOiB2b2lkIHtcbiAgZHJhd1BpeGVsR3JpZChcbiAgICBzY2VuZSxcbiAgICBrZXksXG4gICAgW1xuICAgICAgJy4uLi4uT09PT09PLi4uLi4nLFxuICAgICAgJy4uLk9PWVlZWVlZT08uLi4nLFxuICAgICAgJy4uT1lZWVlZWVlZWVlPLi4nLFxuICAgICAgJy5PWVlZT09PT09PWVlZTy4nLFxuICAgICAgJy5PWVlPLi4uLi4uT1lZTy4nLFxuICAgICAgJy5PWVlPLi4uLk9PWVlZTy4nLFxuICAgICAgJy5PWVlPLi4uT1lZWVlZTy4nLFxuICAgICAgJy5PWVlPLi4uLk9PT09PTy4nLFxuICAgICAgJy5PWVlPLi4uLi4uLi4uLi4nLFxuICAgICAgJy5PWVlZT09PT09PLi4uLi4nLFxuICAgICAgJy4uT1lZWVlZWVlZTy4uLi4nLFxuICAgICAgJy4uLk9PWVlZWVlZTy4uLi4nLFxuICAgICAgJy4uLi4uT09PT09PLi4uLi4nLFxuICAgICAgJy4uLi4uLi4uLi4uLi4uLi4nLFxuICAgICAgJy4uLi4uLi4uLi4uLi4uLi4nLFxuICAgICAgJy4uLi4uLi4uLi4uLi4uLi4nLFxuICAgIF0sXG4gICAge1xuICAgICAgTzogJyMxNDFFMzYnLFxuICAgICAgWTogJyNGRUYwOEEnLFxuICAgIH0sXG4gICk7XG59XG5cbmZ1bmN0aW9uIGNyZWF0ZU1vdmVJY29uKHNjZW5lOiBQaGFzZXIuU2NlbmUsIGtleTogc3RyaW5nKTogdm9pZCB7XG4gIGRyYXdQaXhlbEdyaWQoXG4gICAgc2NlbmUsXG4gICAga2V5LFxuICAgIFtcbiAgICAgICcuLi4uLi4uLi4uLi4uLi4uJyxcbiAgICAgICcuLi4uLi4uLi4uLi4uLi4uJyxcbiAgICAgICcuLi4uT08uLi4uT08uLi4uJyxcbiAgICAgICcuLi5PQ08uLi4uT0NPLi4uJyxcbiAgICAgICcuLk9DQ08uLi4uT0NDTy4uJyxcbiAgICAgICcuT0NDQ09PT09PT0NDQ08uJyxcbiAgICAgICdPQ0NDQ0NDQ0NDQ0NDQ0NPJyxcbiAgICAgICdPQ0NDQ0NDQ0NDQ0NDQ0NPJyxcbiAgICAgICcuT0NDQ09PT09PT0NDQ08uJyxcbiAgICAgICcuLk9DQ08uLi4uT0NDTy4uJyxcbiAgICAgICcuLi5PQ08uLi4uT0NPLi4uJyxcbiAgICAgICcuLi4uT08uLi4uT08uLi4uJyxcbiAgICAgICcuLi4uLi4uLi4uLi4uLi4uJyxcbiAgICAgICcuLi4uLi4uLi4uLi4uLi4uJyxcbiAgICAgICcuLi4uLi4uLi4uLi4uLi4uJyxcbiAgICAgICcuLi4uLi4uLi4uLi4uLi4uJyxcbiAgICBdLFxuICAgIHtcbiAgICAgIE86ICcjMTQxRTM2JyxcbiAgICAgIEM6ICcjMzhCREY4JyxcbiAgICB9LFxuICApO1xufVxuXG5mdW5jdGlvbiBjcmVhdGVKdW1wSWNvbihzY2VuZTogUGhhc2VyLlNjZW5lLCBrZXk6IHN0cmluZyk6IHZvaWQge1xuICBkcmF3UGl4ZWxHcmlkKFxuICAgIHNjZW5lLFxuICAgIGtleSxcbiAgICBbXG4gICAgICAnLi4uLi4uLk9PLi4uLi4uLicsXG4gICAgICAnLi4uLi4uT0dHTy4uLi4uLicsXG4gICAgICAnLi4uLi5PR0dHR08uLi4uLicsXG4gICAgICAnLi4uLk9HR0dHR0dPLi4uLicsXG4gICAgICAnLi4uT0dHR09PR0dHTy4uLicsXG4gICAgICAnLi5PR0dHTy4uT0dHR08uLicsXG4gICAgICAnLi5PT09PLi4uLk9PT08uLicsXG4gICAgICAnLi4uLi4uLk9PLi4uLi4uLicsXG4gICAgICAnLi4uLi4uT0dHTy4uLi4uLicsXG4gICAgICAnLi4uLi5PR0dHR08uLi4uLicsXG4gICAgICAnLi4uLk9HR0dHR0dPLi4uLicsXG4gICAgICAnLi4uT0dHR09PR0dHTy4uLicsXG4gICAgICAnLi5PR0dHTy4uT0dHR08uLicsXG4gICAgICAnLi5PT09PLi4uLk9PT08uLicsXG4gICAgICAnLi4uLi4uLi4uLi4uLi4uLicsXG4gICAgICAnLi4uLi4uLi4uLi4uLi4uLicsXG4gICAgXSxcbiAgICB7XG4gICAgICBPOiAnIzE0MUUzNicsXG4gICAgICBHOiAnI0EzRTYzNScsXG4gICAgfSxcbiAgKTtcbn1cblxuZnVuY3Rpb24gY3JlYXRlU3dvcmRJY29uKHNjZW5lOiBQaGFzZXIuU2NlbmUsIGtleTogc3RyaW5nKTogdm9pZCB7XG4gIGRyYXdQaXhlbEdyaWQoXG4gICAgc2NlbmUsXG4gICAga2V5LFxuICAgIFtcbiAgICAgICcuLi4uLi4uLi4uLk9PT08uJyxcbiAgICAgICcuLi4uLi4uLi4uT1dXV08uJyxcbiAgICAgICcuLi4uLi4uLi5PV1dDV08uJyxcbiAgICAgICcuLi4uLi4uLk9XV0NXTy4uJyxcbiAgICAgICcuLi4uLi4uT1dXQ1dPLi4uJyxcbiAgICAgICcuLi4uLi5PV1dDV08uLi4uJyxcbiAgICAgICcuLk9PLk9XV0NXTy4uLi4uJyxcbiAgICAgICcuLk9ZT09XQ1dPLi4uLi4uJyxcbiAgICAgICcuLi5PWVlXT08uLi4uLi4uJyxcbiAgICAgICcuLi5PWVlZTy4uLi4uLi4uJyxcbiAgICAgICcuLk9ZT1lZWU8uLi4uLi4uJyxcbiAgICAgICcuT1lZTy5PWU8uLi4uLi4uJyxcbiAgICAgICcuT1lPLi4uT08uLi4uLi4uJyxcbiAgICAgICcuT08uLi4uLi4uLi4uLi4uJyxcbiAgICAgICcuLi4uLi4uLi4uLi4uLi4uJyxcbiAgICAgICcuLi4uLi4uLi4uLi4uLi4uJyxcbiAgICBdLFxuICAgIHtcbiAgICAgIE86ICcjMTQxRTM2JyxcbiAgICAgIFc6ICcjRjhGQUZDJyxcbiAgICAgIEM6ICcjMzhCREY4JyxcbiAgICAgIFk6ICcjRjU5RTBCJyxcbiAgICB9LFxuICApO1xufVxuXG5mdW5jdGlvbiBjcmVhdGVUcm9waHlJY29uKHNjZW5lOiBQaGFzZXIuU2NlbmUsIGtleTogc3RyaW5nKTogdm9pZCB7XG4gIGRyYXdQaXhlbEdyaWQoXG4gICAgc2NlbmUsXG4gICAga2V5LFxuICAgIFtcbiAgICAgICcuLk9PT09PT09PT09PTy4uJyxcbiAgICAgICcuT1lZWVlZWVlZWVlZWU8uJyxcbiAgICAgICdPT1lHR1lZWVlZWVlZWU9PJyxcbiAgICAgICdPWU9ZWUdZWVlZWVlZWU9ZJyxcbiAgICAgICdPWU9ZWVlZWVlZWVlZWU9ZJyxcbiAgICAgICdPT09ZR1lZWVlZWVlZT09PJyxcbiAgICAgICcuLk9ZWVlZWVlZWVlZTy4uJyxcbiAgICAgICcuLi5PWVlZWVlZWVlPLi4uJyxcbiAgICAgICcuLi4uT09ZWVlZT08uLi4uJyxcbiAgICAgICcuLi4uLi5PWVlPLi4uLi4uJyxcbiAgICAgICcuLi4uLi5PWVlPLi4uLi4uJyxcbiAgICAgICcuLi4uT09ZWVlZT08uLi4uJyxcbiAgICAgICcuLi5PWVlZWVlZWVlPLi4uJyxcbiAgICAgICcuLk9BQUFBQUFBQUFBTy4uJyxcbiAgICAgICcuLk9PT09PT09PT09PTy4uJyxcbiAgICAgICcuLi4uLi4uLi4uLi4uLi4uJyxcbiAgICBdLFxuICAgIHtcbiAgICAgIE86ICcjMTQxRTM2JyxcbiAgICAgIFk6ICcjRkFDQzE1JyxcbiAgICAgIEc6ICcjRkVGMDhBJyxcbiAgICAgIEE6ICcjRDk3NzA2JyxcbiAgICB9LFxuICApO1xufVxuXG5mdW5jdGlvbiBjcmVhdGVDaGVja3BvaW50QmFkZ2Uoc2NlbmU6IFBoYXNlci5TY2VuZSwga2V5OiBzdHJpbmcsIGFjdGl2ZTogYm9vbGVhbik6IHZvaWQge1xuICBkcmF3UGl4ZWxHcmlkKFxuICAgIHNjZW5lLFxuICAgIGtleSxcbiAgICBbXG4gICAgICAnLi4uLi4uLk9PLi4uLi4uLicsXG4gICAgICAnLi4uLi4uT0FBTy4uLi4uLicsXG4gICAgICAnLi4uLi5PQUFBQU8uLi4uLicsXG4gICAgICAnLi5PT09PQUFBQU9PT08uLicsXG4gICAgICAnLk9BQUFBQUFBQUFBQUFPLicsXG4gICAgICAnLi5PQUFBQkJCQkFBQU8uLicsXG4gICAgICAnLi4uT0FBQUJCQkFBTy4uLicsXG4gICAgICAnLi4uT0FBQUFBQUFBTy4uLicsXG4gICAgICAnLi5PQUFBQU9PQUFBQU8uLicsXG4gICAgICAnLi5PQUFBT08uT0FBQU8uLicsXG4gICAgICAnLi5PT09PLi4uLk9PT08uLicsXG4gICAgICAnLi4uLi4uLi4uLi4uLi4uLicsXG4gICAgXSxcbiAgICB7XG4gICAgICBPOiAnIzE0MUUzNicsXG4gICAgICBBOiBhY3RpdmUgPyAnIzRBREU4MCcgOiAnIzk0QTNCOCcsXG4gICAgICBCOiBhY3RpdmUgPyAnI0ZFRjA4QScgOiAnI0NCRDVFMScsXG4gICAgfSxcbiAgKTtcbn1cblxuZnVuY3Rpb24gY3JlYXRlU3ByaW5nVXBCYWRnZShzY2VuZTogUGhhc2VyLlNjZW5lLCBrZXk6IHN0cmluZyk6IHZvaWQge1xuICBkcmF3UGl4ZWxHcmlkKFxuICAgIHNjZW5lLFxuICAgIGtleSxcbiAgICBbXG4gICAgICAnLi4uLi4uLk9PLi4uLi4uLicsXG4gICAgICAnLi4uLi4uT0NDTy4uLi4uLicsXG4gICAgICAnLi4uLi5PQ1dXQ08uLi4uLicsXG4gICAgICAnLi4uLk9DV0NDV0NPLi4uLicsXG4gICAgICAnLi4uT0NDTy4uT0NDTy4uLicsXG4gICAgICAnLi5PT09PLi4uLk9PT08uLicsXG4gICAgICAnLi4uLi4uLk9PLi4uLi4uLicsXG4gICAgICAnLi4uLi4uT0NDTy4uLi4uLicsXG4gICAgICAnLi4uLi5PQ1dXQ08uLi4uLicsXG4gICAgICAnLi4uLk9DV0NDV0NPLi4uLicsXG4gICAgICAnLi4uT0NDTy4uT0NDTy4uLicsXG4gICAgICAnLi5PT09PLi4uLk9PT08uLicsXG4gICAgXSxcbiAgICB7XG4gICAgICBPOiAnIzE0MUUzNicsXG4gICAgICBDOiAnIzM4QkRGOCcsXG4gICAgICBXOiAnI0UwRjJGRScsXG4gICAgfSxcbiAgKTtcbn1cblxuZnVuY3Rpb24gY3JlYXRlQXF1ZWR1Y3RGbG93QmFkZ2Uoc2NlbmU6IFBoYXNlci5TY2VuZSwga2V5OiBzdHJpbmcpOiB2b2lkIHtcbiAgZHJhd1BpeGVsR3JpZChcbiAgICBzY2VuZSxcbiAgICBrZXksXG4gICAgW1xuICAgICAgJy4uLi5PTy4uLi4uLi4uLi4nLFxuICAgICAgJy4uLk9DQ08uLi4uT08uLi4nLFxuICAgICAgJy4uT0NXV0NPLi4uT0NPLi4nLFxuICAgICAgJy4uT0NXQ0NPLi5PQ0NPLi4nLFxuICAgICAgJy5PQ0NDQ0NDT09DQ0NDTy4nLFxuICAgICAgJy5PQ0NDQ0NDQ0NDQ0NDTy4nLFxuICAgICAgJy4uT0NDQ0NDT09DQ0NDTy4nLFxuICAgICAgJy4uLk9PT08uLi5PQ0NPLi4nLFxuICAgICAgJy4uLi4uLi4uLi4uT0NPLi4nLFxuICAgICAgJy4uLi4uLi4uLi4uT08uLi4nLFxuICAgIF0sXG4gICAge1xuICAgICAgTzogJyMxNDFFMzYnLFxuICAgICAgQzogJyMzOEJERjgnLFxuICAgICAgVzogJyNFMEYyRkUnLFxuICAgIH0sXG4gICk7XG59XG5cbmZ1bmN0aW9uIGNyZWF0ZUNhcnREaXJCYWRnZShzY2VuZTogUGhhc2VyLlNjZW5lLCBrZXk6IHN0cmluZyk6IHZvaWQge1xuICBkcmF3UGl4ZWxHcmlkKFxuICAgIHNjZW5lLFxuICAgIGtleSxcbiAgICBbXG4gICAgICAnLi4uLi4uLi5PTy4uLi4uLicsXG4gICAgICAnLi4uLi4uLi5PWU8uLi4uLicsXG4gICAgICAnLk9PT09PTy5PWVlPLi4uLicsXG4gICAgICAnT1lZWVlZWU9PWVlZTy4uLicsXG4gICAgICAnT1lZWVlZWVlZWVlZWU8uLicsXG4gICAgICAnT1lZWVlZWU9PWVlZTy4uLicsXG4gICAgICAnLk9PT09PTy5PWVlPLi4uLicsXG4gICAgICAnLi4uLi4uLi5PWU8uLi4uLicsXG4gICAgICAnLi4uLi4uLi5PTy4uLi4uLicsXG4gICAgXSxcbiAgICB7XG4gICAgICBPOiAnIzE0MUUzNicsXG4gICAgICBZOiAnI0ZBQ0MxNScsXG4gICAgfSxcbiAgKTtcbn1cblxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEF1ZGlvTWFuYWdlciB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7XG4gIENIRUNLUE9JTlRTLFxuICBDT0xMRUNUSUJMRVMsXG4gIENSQVRFUyxcbiAgRU5FTUlFUyxcbiAgTUlORV9MQU5URVJOUyxcbiAgTUlORUNBUlRTLFxuICBPTERfU1VNTUlUX1BPUyxcbiAgUExBVEZPUk1TLFxuICBQVUxMRVlfTElGVFMsXG4gIFNQUklOR1MsXG4gIFNUQVJUX1BPUyxcbiAgU1VNTUlUX1BPUyxcbiAgV0FURVJGQUxMUyxcbiAgV09STERfSCxcbiAgV09STERfVyxcbiAgWV9TSElGVCxcbiAgdHlwZSBFbmVteURlZixcbn0gZnJvbSAnLi4vbGV2ZWxEYXRhJztcbmltcG9ydCB7IGxvYWRMaWZldGltZVJlY29yZCwgc2F2ZUxpZmV0aW1lUmVjb3JkLCBzZXRUb3VjaEdhbWVwYWRBY3RpdmUgfSBmcm9tICcuLi9wbGF0Zm9ybSc7XG5pbXBvcnQgdHlwZSB7IEdhbWVTY3JlZW4sIEdhbWVTdGF0ZVNuYXBzaG90LCBMaWZldGltZVJlY29yZCB9IGZyb20gJy4uL3R5cGVzJztcblxuY29uc3QgSEVST19TQ0FMRSA9IDAuMjE7XG5jb25zdCBNT1ZFX1NQRUVEID0gMjQyO1xuY29uc3QgSlVNUF9WWSA9IC01NjA7XG5jb25zdCBET1VCTEVfSlVNUF9WWSA9IC01MjA7XG5jb25zdCBDT1lPVEVfTVMgPSAxMTU7XG5jb25zdCBKVU1QX0JVRkZFUl9NUyA9IDEyMDtcbmNvbnN0IEFUVEFDS19EVVJBVElPTl9NUyA9IDI2MDtcbmNvbnN0IEFUVEFDS19DT09MRE9XTl9NUyA9IDMyMDtcbmNvbnN0IElOVlVMTl9NUyA9IDExMDA7XG5jb25zdCBNQVhfTElWRVMgPSAzO1xuXG5pbnRlcmZhY2UgTW92aW5nUGxhdGZvcm1FbnRpdHkge1xuICBzcHJpdGU6IFBoYXNlci5QaHlzaWNzLkFyY2FkZS5JbWFnZTtcbiAga2luZDogJ3B1bGxleScgfCAnbWluZWNhcnQnO1xuICBtaW5YOiBudW1iZXI7XG4gIG1heFg6IG51bWJlcjtcbiAgbWluWTogbnVtYmVyO1xuICBtYXhZOiBudW1iZXI7XG4gIHNwZWVkOiBudW1iZXI7XG4gIGRpcjogbnVtYmVyO1xuICBwcmV2WDogbnVtYmVyO1xuICBwcmV2WTogbnVtYmVyO1xuICByb3BlR2Z4PzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBkaXJCYWRnZT86IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbn1cblxuaW50ZXJmYWNlIEVuZW15RW50aXR5IHtcbiAgc3ByaXRlOiBQaGFzZXIuUGh5c2ljcy5BcmNhZGUuU3ByaXRlO1xuICBkZWY6IEVuZW15RGVmO1xuICBocDogbnVtYmVyO1xuICBkaXI6IG51bWJlcjtcbiAgYmFzZVk6IG51bWJlcjtcbiAgcGhhc2U6IG51bWJlcjtcbiAgaHVydFVudGlsOiBudW1iZXI7XG4gIGRlYWQ6IGJvb2xlYW47XG59XG5cbmludGVyZmFjZSBDaGVja3BvaW50RW50aXR5IHtcbiAgaWQ6IG51bWJlcjtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHRpZXJOYW1lOiBzdHJpbmc7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBiYWRnZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBhY3RpdmF0ZWQ6IGJvb2xlYW47XG59XG5cbmV4cG9ydCBjbGFzcyBHYW1lU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwdWJsaWMgYXVkaW8hOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgc2NyZWVuOiBHYW1lU2NyZWVuID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSByZWNvcmQ6IExpZmV0aW1lUmVjb3JkID0geyBiZXN0VGltZU1zOiBudWxsLCBiZXN0Q29pbnM6IDAsIHN1bW1pdHNSZWFjaGVkOiAwIH07XG5cbiAgLy8gV29ybGQgbGF5ZXJzXG4gIHByaXZhdGUgYmdUaWxlITogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgd2F0ZXJmYWxsVGlsZXM6IFBoYXNlci5HYW1lT2JqZWN0cy5UaWxlU3ByaXRlW10gPSBbXTtcbiAgcHJpdmF0ZSByaXZlclN1cmZhY2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSBwbGF0Zm9ybXMhOiBQaGFzZXIuUGh5c2ljcy5BcmNhZGUuU3RhdGljR3JvdXA7XG4gIHByaXZhdGUgc3ByaW5ncyE6IFBoYXNlci5QaHlzaWNzLkFyY2FkZS5TdGF0aWNHcm91cDtcbiAgcHJpdmF0ZSBjcmF0ZXMhOiBQaGFzZXIuUGh5c2ljcy5BcmNhZGUuU3RhdGljR3JvdXA7XG4gIHByaXZhdGUgY29sbGVjdGlibGVzITogUGhhc2VyLlBoeXNpY3MuQXJjYWRlLkdyb3VwO1xuICBwcml2YXRlIG1vdmluZ1BsYXRmb3JtczogTW92aW5nUGxhdGZvcm1FbnRpdHlbXSA9IFtdO1xuICBwcml2YXRlIGVuZW1pZXM6IEVuZW15RW50aXR5W10gPSBbXTtcbiAgcHJpdmF0ZSBjaGVja3BvaW50czogQ2hlY2twb2ludEVudGl0eVtdID0gW107XG4gIHByaXZhdGUgbWVjaGFuaXNtQmFkZ2VzOiB7IHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlOyBiYXNlWTogbnVtYmVyOyBwaGFzZTogbnVtYmVyIH1bXSA9IFtdO1xuICBwcml2YXRlIHN1bW1pdFpvbmUhOiBQaGFzZXIuR2FtZU9iamVjdHMuWm9uZTtcblxuICAvLyBQbGF5ZXIgc3RhdGVcbiAgcHJpdmF0ZSBwbGF5ZXIhOiBQaGFzZXIuUGh5c2ljcy5BcmNhZGUuU3ByaXRlO1xuICBwcml2YXRlIGZhY2luZzogMSB8IC0xID0gMTtcbiAgcHJpdmF0ZSBsaXZlcyA9IE1BWF9MSVZFUztcbiAgcHJpdmF0ZSBkZWF0aHMgPSAwO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBjb2lucyA9IDA7XG4gIHByaXZhdGUgc2FwcGhpcmVzID0gMDtcbiAgcHJpdmF0ZSBzdGFycyA9IDA7XG4gIHByaXZhdGUgZWxhcHNlZE1zID0gMDtcbiAgcHJpdmF0ZSBzcGVlZEJvb3N0VW50aWwgPSAwO1xuICBwcml2YXRlIGludnVsblVudGlsID0gMDtcbiAgcHJpdmF0ZSBjYW5Eb3VibGVKdW1wID0gdHJ1ZTtcbiAgcHJpdmF0ZSBjb3lvdGVUaW1lciA9IDA7XG4gIHByaXZhdGUganVtcEJ1ZmZlclRpbWVyID0gMDtcbiAgcHJpdmF0ZSB3YXNPbkdyb3VuZCA9IHRydWU7XG4gIHByaXZhdGUgcGVha0ZhbGxWeSA9IDA7XG4gIHByaXZhdGUgc3F1YXNoVHdlZW46IFBoYXNlci5Ud2VlbnMuVHdlZW4gfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBpc0F0dGFja2luZyA9IGZhbHNlO1xuICBwcml2YXRlIGF0dGFja1RpbWVyID0gMDtcbiAgcHJpdmF0ZSBhdHRhY2tDb29sZG93biA9IDA7XG4gIHByaXZhdGUgYXR0YWNrSGl0SWRzID0gbmV3IFNldDxFbmVteUVudGl0eT4oKTtcbiAgcHJpdmF0ZSBzbGFzaEZ4OiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2UgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSByZXNwYXduUG9zID0geyB4OiBTVEFSVF9QT1MueCwgeTogU1RBUlRfUE9TLnkgfTtcbiAgcHJpdmF0ZSBjdXJyZW50Q2hlY2twb2ludElkID0gMDtcbiAgcHJpdmF0ZSBjdXJyZW50VGllck5hbWUgPSAnXHU1QzcxXHU4MTFBXHU2RUFBXHU4QzM3JztcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcblxuICAvLyBJbnB1dFxuICBwcml2YXRlIGN1cnNvcnMhOiBQaGFzZXIuVHlwZXMuSW5wdXQuS2V5Ym9hcmQuQ3Vyc29yS2V5cztcbiAgcHJpdmF0ZSBrZXlzIToge1xuICAgIGE6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgZDogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICB3OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIHNwYWNlOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIGo6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgejogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBlbnRlcjogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICByOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICB9O1xuICBwcml2YXRlIHByZXZHcEp1bXAgPSBmYWxzZTtcbiAgcHJpdmF0ZSBwcmV2R3BBdHRhY2sgPSBmYWxzZTtcbiAgcHJpdmF0ZSByZXNpemVIYW5kbGVyOiAoKCkgPT4gdm9pZCkgfCBudWxsID0gbnVsbDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcignR2FtZVNjZW5lJyk7XG4gIH1cblxuICBwdWJsaWMgaW5pdCgpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICd0aXRsZSc7XG4gICAgdGhpcy5mYWNpbmcgPSAxO1xuICAgIHRoaXMubGl2ZXMgPSBNQVhfTElWRVM7XG4gICAgdGhpcy5kZWF0aHMgPSAwO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMuY29pbnMgPSAwO1xuICAgIHRoaXMuc2FwcGhpcmVzID0gMDtcbiAgICB0aGlzLnN0YXJzID0gMDtcbiAgICB0aGlzLmVsYXBzZWRNcyA9IDA7XG4gICAgdGhpcy5zcGVlZEJvb3N0VW50aWwgPSAwO1xuICAgIHRoaXMuaW52dWxuVW50aWwgPSAwO1xuICAgIHRoaXMuY2FuRG91YmxlSnVtcCA9IHRydWU7XG4gICAgdGhpcy5jb3lvdGVUaW1lciA9IDA7XG4gICAgdGhpcy5qdW1wQnVmZmVyVGltZXIgPSAwO1xuICAgIHRoaXMud2FzT25Hcm91bmQgPSB0cnVlO1xuICAgIHRoaXMucGVha0ZhbGxWeSA9IDA7XG4gICAgdGhpcy5zcXVhc2hUd2VlbiA9IG51bGw7XG4gICAgdGhpcy5pc0F0dGFja2luZyA9IGZhbHNlO1xuICAgIHRoaXMuYXR0YWNrVGltZXIgPSAwO1xuICAgIHRoaXMuYXR0YWNrQ29vbGRvd24gPSAwO1xuICAgIHRoaXMuYXR0YWNrSGl0SWRzLmNsZWFyKCk7XG4gICAgdGhpcy5yZXNwYXduUG9zID0geyB4OiBTVEFSVF9QT1MueCwgeTogU1RBUlRfUE9TLnkgfTtcbiAgICB0aGlzLmN1cnJlbnRDaGVja3BvaW50SWQgPSAwO1xuICAgIHRoaXMuY3VycmVudFRpZXJOYW1lID0gJ1x1NUM3MVx1ODExQVx1NkVBQVx1OEMzNyc7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLndhdGVyZmFsbFRpbGVzID0gW107XG4gICAgdGhpcy5tb3ZpbmdQbGF0Zm9ybXMgPSBbXTtcbiAgICB0aGlzLmVuZW1pZXMgPSBbXTtcbiAgICB0aGlzLmNoZWNrcG9pbnRzID0gW107XG4gICAgdGhpcy5tZWNoYW5pc21CYWRnZXMgPSBbXTtcbiAgICB0aGlzLnNsYXNoRnggPSBudWxsO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvID0gbmV3IEF1ZGlvTWFuYWdlcih0aGlzKTtcblxuICAgIGxvYWRMaWZldGltZVJlY29yZCgpLnRoZW4oKHJlYykgPT4ge1xuICAgICAgdGhpcy5yZWNvcmQgPSByZWM7XG4gICAgICB0aGlzLmVtaXRTdGF0ZVVwZGF0ZSgpO1xuICAgIH0pO1xuXG4gICAgLy8gV29ybGQgcGh5c2ljcyBib3VuZHNcbiAgICB0aGlzLnBoeXNpY3Mud29ybGQuc2V0Qm91bmRzKDAsIDAsIFdPUkxEX1csIFdPUkxEX0gpO1xuXG4gICAgLy8gMS4gQmFja2dyb3VuZCBMYXllciAoQ3lhbi10ZWFsIHNreSwgY2xvdWRzLCBmbG9hdGluZyBpc2xhbmRzLCBkaXN0YW50IGNhc3RsZSlcbiAgICB0aGlzLmJnVGlsZSA9IHRoaXMuYWRkXG4gICAgICAudGlsZVNwcml0ZSgwLCAwLCAxMjgwLCA3MjAsICdiZ19za3lfY2FzdGxlJylcbiAgICAgIC5zZXRPcmlnaW4oMCwgMClcbiAgICAgIC5zZXRTY3JvbGxGYWN0b3IoMClcbiAgICAgIC5zZXREZXB0aCgtNTApO1xuXG4gICAgLy8gMi4gUGxhdGZvcm0gJiBMYW5kbWFyayBMYXllclxuICAgIHRoaXMuYnVpbGRXYXRlcmZhbGxzQW5kUml2ZXIoKTtcbiAgICB0aGlzLmJ1aWxkUGxhdGZvcm1zKCk7XG4gICAgdGhpcy5idWlsZExhbmRtYXJrcygpO1xuICAgIHRoaXMuYnVpbGRDaGVja3BvaW50cygpO1xuICAgIHRoaXMuYnVpbGRNZWNoYW5pc21zKCk7XG5cbiAgICAvLyAzLiBDb2xsZWN0aWJsZXMgTGF5ZXJcbiAgICB0aGlzLmJ1aWxkQ29sbGVjdGlibGVzKCk7XG5cbiAgICAvLyA0LiBFbmVteSBMYXllclxuICAgIHRoaXMuYnVpbGRFbmVtaWVzKCk7XG5cbiAgICAvLyA1LiBQbGF5ZXIgTGF5ZXJcbiAgICB0aGlzLmJ1aWxkUGxheWVyKCk7XG5cbiAgICAvLyBDb2xsaWRlcnNcbiAgICB0aGlzLnNldHVwQ29sbGlkZXJzKCk7XG5cbiAgICAvLyBDYW1lcmEgc2V0dXBcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zZXRCb3VuZHMoMCwgMCwgV09STERfVywgV09STERfSCk7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc3RhcnRGb2xsb3codGhpcy5wbGF5ZXIsIHRydWUsIDAuMTIsIDAuMTQpO1xuICAgIHRoaXMuYXBwbHlSZXNwb25zaXZlQ2FtZXJhKCk7XG5cbiAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSAoKSA9PiB0aGlzLmFwcGx5UmVzcG9uc2l2ZUNhbWVyYSgpO1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSBudWxsO1xuICAgICAgfVxuICAgICAgc2V0VG91Y2hHYW1lcGFkQWN0aXZlKGZhbHNlKTtcbiAgICAgIHRoaXMuYXVkaW8uZGVzdHJveSgpO1xuICAgIH0pO1xuXG4gICAgLy8gSW5wdXQgc2V0dXBcbiAgICB0aGlzLnNldHVwSW5wdXQoKTtcblxuICAgIC8vIFJlZ2lzdGVyIGdsb2JhbCBkZXRlcm1pbmlzdGljIGRlYnVnL3Rlc3QgaGFuZGxlXG4gICAgdGhpcy5yZWdpc3RlcldpbmRvd0hhbmRsZSgpO1xuICAgIHNldFRvdWNoR2FtZXBhZEFjdGl2ZShmYWxzZSk7XG4gICAgdGhpcy5lbWl0U3RhdGVVcGRhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlSZXNwb25zaXZlQ2FtZXJhKCk6IHZvaWQge1xuICAgIGNvbnN0IGNhbSA9IHRoaXMuY2FtZXJhcy5tYWluO1xuICAgIGlmICghY2FtKSByZXR1cm47XG4gICAgY29uc3QgdncgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IHZoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG5cbiAgICAvLyBGaXQgYSBnZW5lcm91cyByZWFkYWJsZSBob3Jpem9udGFsICYgdmVydGljYWwgc2xpY2Ugb2YgdGhlIHBpeGVsIG1vdW50YWluXG4gICAgY29uc3QgdGFyZ2V0VmlzaWJsZVcgPSB2dyA8IDY4MCA/IDUyMCA6IHZ3IDwgOTYwID8gNjgwIDogODAwO1xuICAgIGNvbnN0IHpvb20gPSBQaGFzZXIuTWF0aC5DbGFtcCh2dyAvIHRhcmdldFZpc2libGVXLCAxLjAsIDIuMCk7XG4gICAgY2FtLnNldFpvb20oem9vbSk7XG5cbiAgICAvLyBLZWVwIGJhY2tncm91bmQgZmlsbGluZyB0aGUgY2FtZXJhIHZpZXdwb3J0IGNsZWFubHlcbiAgICBpZiAodGhpcy5iZ1RpbGUpIHtcbiAgICAgIGNvbnN0IGJnVyA9IE1hdGguY2VpbCh2dyAvIHpvb20pICsgNDtcbiAgICAgIGNvbnN0IGJnSCA9IE1hdGguY2VpbCh2aCAvIHpvb20pICsgNDtcbiAgICAgIHRoaXMuYmdUaWxlLnNldFNpemUoYmdXLCBiZ0gpO1xuICAgICAgY29uc3Qgc2NhbGVZID0gYmdIIC8gMTAyNDtcbiAgICAgIHRoaXMuYmdUaWxlLnNldFRpbGVTY2FsZShzY2FsZVksIHNjYWxlWSk7XG4gICAgICB0aGlzLmJnVGlsZS5zZXRQb3NpdGlvbigodncgLSBiZ1cpIC8gMiwgKHZoIC0gYmdIKSAvIDIpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRXYXRlcmZhbGxzQW5kUml2ZXIoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCB3ZiBvZiBXQVRFUkZBTExTKSB7XG4gICAgICBjb25zdCBoID0gd2YuYm90dG9tWSAtIHdmLnRvcFk7XG4gICAgICBjb25zdCB0cyA9IHRoaXMuYWRkXG4gICAgICAgIC50aWxlU3ByaXRlKHdmLngsIHdmLnRvcFksIHdmLndpZHRoLCBoLCAndGlsZV93YXRlcmZhbGwnKVxuICAgICAgICAuc2V0T3JpZ2luKDAsIDApXG4gICAgICAgIC5zZXREZXB0aCgtMTUpO1xuICAgICAgdGhpcy53YXRlcmZhbGxUaWxlcy5wdXNoKHRzKTtcblxuICAgICAgLy8gV2hpdGUgZm9hbSBzcGxhc2ggY2FwIGF0IGJvdHRvbSBvZiB3YXRlcmZhbGxcbiAgICAgIGNvbnN0IGZvYW0gPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKC0xMik7XG4gICAgICBmb2FtLmZpbGxTdHlsZSgweGUwZjJmZSwgMC45KTtcbiAgICAgIGZvYW0uZmlsbFJlY3Qod2YueCAtIDEwLCB3Zi5ib3R0b21ZIC0gOCwgd2Yud2lkdGggKyAyMCwgMTApO1xuICAgICAgZm9hbS5maWxsU3R5bGUoMHhmZmZmZmYsIDEpO1xuICAgICAgZm9hbS5maWxsUmVjdCh3Zi54IC0gNCwgd2YuYm90dG9tWSAtIDEyLCB3Zi53aWR0aCArIDgsIDYpO1xuICAgIH1cblxuICAgIC8vIEJhc2UgdmFsbGV5IHJpdmVyIGF0IGJvdHRvbSBvZiBtb3VudGFpblxuICAgIHRoaXMucml2ZXJTdXJmYWNlID0gdGhpcy5hZGRcbiAgICAgIC50aWxlU3ByaXRlKDAsIFdPUkxEX0ggLSA2NCwgV09STERfVywgNjQsICd0aWxlX3dhdGVyX3N1cmZhY2UnKVxuICAgICAgLnNldE9yaWdpbigwLCAwKVxuICAgICAgLnNldERlcHRoKC0xMCk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkUGxhdGZvcm1zKCk6IHZvaWQge1xuICAgIHRoaXMucGxhdGZvcm1zID0gdGhpcy5waHlzaWNzLmFkZC5zdGF0aWNHcm91cCgpO1xuXG4gICAgZm9yIChjb25zdCBwIG9mIFBMQVRGT1JNUykge1xuICAgICAgLy8gVmlzdWFsIHRpbGVkIHBsYXRmb3JtXG4gICAgICBpZiAocC5zdHlsZSA9PT0gJ2JyaWRnZScpIHtcbiAgICAgICAgdGhpcy5hZGQudGlsZVNwcml0ZShwLngsIHAueSAtIDYsIHAudywgMjQsICd0aWxlX2JyaWRnZScpLnNldE9yaWdpbigwLCAwKS5zZXREZXB0aCgyKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IHRvcEtleSA9XG4gICAgICAgICAgcC5zdHlsZSA9PT0gJ2dyYXNzJ1xuICAgICAgICAgICAgPyAndGlsZV9jbGlmZl9ncmFzcydcbiAgICAgICAgICAgIDogcC5zdHlsZSA9PT0gJ21pbmUnXG4gICAgICAgICAgICAgID8gJ3RpbGVfbWluZV90b3AnXG4gICAgICAgICAgICAgIDogJ3RpbGVfcnVpbl90b3AnO1xuICAgICAgICBjb25zdCBib2R5S2V5ID1cbiAgICAgICAgICBwLnN0eWxlID09PSAnZ3Jhc3MnXG4gICAgICAgICAgICA/ICd0aWxlX2NsaWZmX2JvZHknXG4gICAgICAgICAgICA6IHAuc3R5bGUgPT09ICdtaW5lJ1xuICAgICAgICAgICAgICA/ICd0aWxlX21pbmVfYm9keSdcbiAgICAgICAgICAgICAgOiAndGlsZV9ydWluX2JvZHknO1xuXG4gICAgICAgIC8vIFRvcCAzMnB4IHJvd1xuICAgICAgICB0aGlzLmFkZC50aWxlU3ByaXRlKHAueCwgcC55LCBwLncsIDMyLCB0b3BLZXkpLnNldE9yaWdpbigwLCAwKS5zZXREZXB0aCgyKTtcbiAgICAgICAgLy8gQm9keSByb3dzIHVuZGVybmVhdGhcbiAgICAgICAgaWYgKHAuaCA+IDMyKSB7XG4gICAgICAgICAgdGhpcy5hZGQudGlsZVNwcml0ZShwLngsIHAueSArIDMyLCBwLncsIHAuaCAtIDMyLCBib2R5S2V5KS5zZXRPcmlnaW4oMCwgMCkuc2V0RGVwdGgoMSk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBDcmlzcCBkYXJrIG5hdnkgdmVydGljYWwgc2lkZSBvdXRsaW5lcyBzbyBjbGlmZnMgcG9wIGxpa2UgdGhlIDcgcmVmZXJlbmNlIGltYWdlc1xuICAgICAgICBjb25zdCBvdXRsaW5lID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgzKTtcbiAgICAgICAgb3V0bGluZS5maWxsU3R5bGUoMHgxNDFlMzYsIDEpO1xuICAgICAgICBvdXRsaW5lLmZpbGxSZWN0KHAueCwgcC55LCAyLCBwLmgpO1xuICAgICAgICBvdXRsaW5lLmZpbGxSZWN0KHAueCArIHAudyAtIDIsIHAueSwgMiwgcC5oKTtcbiAgICAgICAgb3V0bGluZS5maWxsUmVjdChwLngsIHAueSArIHAuaCAtIDIsIHAudywgMik7XG5cbiAgICAgICAgLy8gRGVjb3JhdGl2ZSBoYW5naW5nIHZpbmVzIG9uIGdyYXNzeSBjbGlmZnNcbiAgICAgICAgaWYgKHAuc3R5bGUgPT09ICdncmFzcycgJiYgcC53ID49IDE2MCkge1xuICAgICAgICAgIG91dGxpbmUuZmlsbFN0eWxlKDB4MTU4MDNkLCAxKTtcbiAgICAgICAgICBvdXRsaW5lLmZpbGxSZWN0KHAueCArIDE4LCBwLnkgKyAxNCwgNiwgMTgpO1xuICAgICAgICAgIG91dGxpbmUuZmlsbFN0eWxlKDB4ODRjYzE2LCAxKTtcbiAgICAgICAgICBvdXRsaW5lLmZpbGxSZWN0KHAueCArIDIwLCBwLnkgKyAxNiwgNCwgMTIpO1xuICAgICAgICAgIG91dGxpbmUuZmlsbFN0eWxlKDB4MTU4MDNkLCAxKTtcbiAgICAgICAgICBvdXRsaW5lLmZpbGxSZWN0KHAueCArIHAudyAtIDI2LCBwLnkgKyAxNCwgNiwgMjIpO1xuICAgICAgICAgIG91dGxpbmUuZmlsbFN0eWxlKDB4NGFkZTgwLCAxKTtcbiAgICAgICAgICBvdXRsaW5lLmZpbGxSZWN0KHAueCArIHAudyAtIDI0LCBwLnkgKyAxNiwgNCwgMTYpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIFBoeXNpY3Mgc3RhdGljIGNvbGxpZGVyIGJvZHlcbiAgICAgIGNvbnN0IGNvbGxpZGVySCA9IHAuc3R5bGUgPT09ICdicmlkZ2UnID8gMTQgOiBwLmg7XG4gICAgICBjb25zdCB6b25lID0gdGhpcy5hZGQuem9uZShwLnggKyBwLncgLyAyLCBwLnkgKyBjb2xsaWRlckggLyAyLCBwLncsIGNvbGxpZGVySCk7XG4gICAgICB0aGlzLnBoeXNpY3MuYWRkLmV4aXN0aW5nKHpvbmUsIHRydWUpO1xuICAgICAgdGhpcy5wbGF0Zm9ybXMuYWRkKHpvbmUpO1xuICAgIH1cblxuICAgIC8vIElyb24gbWluZWNhcnQgcmFpbHMgdmlzdWFscyArIGljb25pYyBlbmQtc3RvcCBidW1wZXJzXG4gICAgZm9yIChjb25zdCBtYyBvZiBNSU5FQ0FSVFMpIHtcbiAgICAgIGNvbnN0IHJhaWxXID0gbWMubWF4WCAtIG1jLm1pblggKyA2NDtcbiAgICAgIHRoaXMuYWRkLnRpbGVTcHJpdGUobWMubWluWCAtIDMyLCBtYy55IC0gNiwgcmFpbFcsIDE2LCAndGlsZV9yYWlsJykuc2V0T3JpZ2luKDAsIDApLnNldERlcHRoKDEpO1xuICAgICAgY29uc3QgYnVtcGVyID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyKTtcbiAgICAgIGZvciAoY29uc3QgYnggb2YgW21jLm1pblggLSAzMiwgbWMubWF4WCArIDI0XSkge1xuICAgICAgICBidW1wZXIuZmlsbFN0eWxlKDB4MTQxZTM2LCAxKTtcbiAgICAgICAgYnVtcGVyLmZpbGxSZWN0KGJ4LCBtYy55IC0gMTYsIDgsIDE2KTtcbiAgICAgICAgYnVtcGVyLmZpbGxTdHlsZSgweGZhY2MxNSwgMSk7XG4gICAgICAgIGJ1bXBlci5maWxsUmVjdChieCArIDIsIG1jLnkgLSAxNCwgNCwgNCk7XG4gICAgICAgIGJ1bXBlci5maWxsU3R5bGUoMHhlZjQ0NDQsIDEpO1xuICAgICAgICBidW1wZXIuZmlsbFJlY3QoYnggKyAyLCBtYy55IC0gOCwgNCwgNCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBidWlsZExhbmRtYXJrcygpOiB2b2lkIHtcbiAgICAvLyBPcmlnaW5hbCBTdG9uZSBBcXVlZHVjdCAmIFdvb2RlbiBXYXRlciBDaHV0ZSAobG93ZXIgaGVpZ2h0LCBkZWNvcmF0aXZlIHBhc3MtdGhyb3VnaCBvbmx5LCB6ZXJvIGRhbWFnZSlcbiAgICB0aGlzLmFkZFxuICAgICAgLmltYWdlKDM0OCwgMjUzMCArIFlfU0hJRlQsICdwcm9wX2FxdWVkdWN0JylcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAxKVxuICAgICAgLnNldFNjYWxlKDAuNzYpXG4gICAgICAuc2V0RGVwdGgoMCk7XG4gICAgY29uc3QgYXFCYWRnZVkgPSAyNTMwICsgWV9TSElGVCAtIDcwO1xuICAgIGNvbnN0IGFxQmFkZ2UgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDM1NiwgYXFCYWRnZVksICdiYWRnZV9hcXVlZHVjdF9mbG93JylcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldFNjYWxlKDAuNzIpXG4gICAgICAuc2V0RGVwdGgoMyk7XG4gICAgdGhpcy5tZWNoYW5pc21CYWRnZXMucHVzaCh7IHNwcml0ZTogYXFCYWRnZSwgYmFzZVk6IGFxQmFkZ2VZLCBwaGFzZTogMC40IH0pO1xuXG4gICAgLy8gQ296eSBCbGFja3NtaXRoIEZvcmdlIENhbXAgYXQgbG93ZXItcmlnaHQgY2xpZmYgKFRpZXIgMSlcbiAgICB0aGlzLmFkZFxuICAgICAgLmltYWdlKDEwMTYsIDI1MDAgKyBZX1NISUZULCAnYmxhY2tzbWl0aF9mb3JnZScpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMSlcbiAgICAgIC5zZXRTY2FsZSgwLjM4KVxuICAgICAgLnNldERlcHRoKDApO1xuXG4gICAgLy8gTHVzaCBBcHBsZSBUcmVlIG9uIFRpZXIgMiBsZWZ0IGNsaWZmIGJlc2lkZSB0aGUgc3VzcGVuc2lvbiBicmlkZ2VcbiAgICB0aGlzLmFkZFxuICAgICAgLmltYWdlKDExMiwgMjA4NCArIFlfU0hJRlQsICdhcHBsZV90cmVlJylcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAxKVxuICAgICAgLnNldFNjYWxlKDAuMzgpXG4gICAgICAuc2V0RGVwdGgoMCk7XG5cbiAgICAvLyBHYXRld2F5IGxhbnRlcm5zICYgc2lnbnBvc3QgZnJhbWluZyB0aGUgb2xkIHN1bW1pdCBwbGF0ZWF1IChlbnRyeSB0byBUaWVyIDYgU2t5IE1pbmUpXG4gICAgdGhpcy5hZGQuaW1hZ2UoT0xEX1NVTU1JVF9QT1MueCAtIDEyOCwgT0xEX1NVTU1JVF9QT1MueSArIDIsICdwcm9wX21pbmVfbGFudGVybicpLnNldE9yaWdpbigwLjUsIDEpLnNldERlcHRoKDApO1xuICAgIHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoT0xEX1NVTU1JVF9QT1MueCArIDEyOCwgT0xEX1NVTU1JVF9QT1MueSArIDIsICdwcm9wX21pbmVfbGFudGVybicpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMSlcbiAgICAgIC5zZXRGbGlwWCh0cnVlKVxuICAgICAgLnNldERlcHRoKDApO1xuXG4gICAgLy8gVGllciA2IEhpZ2gtQWx0aXR1ZGUgQ3J5c3RhbCBNaW5lIGxhbnRlcm5zXG4gICAgZm9yIChjb25zdCBsbiBvZiBNSU5FX0xBTlRFUk5TKSB7XG4gICAgICB0aGlzLmFkZC5pbWFnZShsbi54LCBsbi55ICsgMiwgJ3Byb3BfbWluZV9sYW50ZXJuJykuc2V0T3JpZ2luKDAuNSwgMSkuc2V0RGVwdGgoMCk7XG4gICAgfVxuXG4gICAgLy8gVHJ1ZSBGaW5hbCBTdW1taXQgU2hyaW5lICYgR29sZGVuIFZpY3RvcnkgQmFubmVyIGF0IHRoZSBtb3VudGFpbiBwZWFrIVxuICAgIHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoU1VNTUlUX1BPUy54LCBTVU1NSVRfUE9TLnkgKyA0LCAnc3VtbWl0X3NocmluZScpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMSlcbiAgICAgIC5zZXRTY2FsZSgwLjQ2KVxuICAgICAgLnNldERlcHRoKDEpO1xuXG4gICAgdGhpcy5zdW1taXRab25lID0gdGhpcy5hZGQuem9uZShTVU1NSVRfUE9TLngsIFNVTU1JVF9QT1MueSAtIDU0LCA4OCwgMTA4KTtcbiAgICB0aGlzLnBoeXNpY3MuYWRkLmV4aXN0aW5nKHRoaXMuc3VtbWl0Wm9uZSwgdHJ1ZSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkQ2hlY2twb2ludHMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBjcCBvZiBDSEVDS1BPSU5UUykge1xuICAgICAgY29uc3Qgc3AgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoY3AueCwgY3AueSArIDIsICdjaGVja3BvaW50X2ZsYWcnKVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMSlcbiAgICAgICAgLnNldFNjYWxlKDAuMjQpXG4gICAgICAgIC5zZXREZXB0aCgyKVxuICAgICAgICAuc2V0QWxwaGEoMC43NSk7XG4gICAgICBjb25zdCBiYWRnZVkgPSBjcC55IC0gNjg7XG4gICAgICBjb25zdCBiYWRnZSA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZShjcC54LCBiYWRnZVksICdiYWRnZV9jaGVja3BvaW50X2lkbGUnKVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgICAgLnNldFNjYWxlKDAuNzUpXG4gICAgICAgIC5zZXREZXB0aCg0KTtcbiAgICAgIHRoaXMubWVjaGFuaXNtQmFkZ2VzLnB1c2goe1xuICAgICAgICBzcHJpdGU6IGJhZGdlLFxuICAgICAgICBiYXNlWTogYmFkZ2VZLFxuICAgICAgICBwaGFzZTogY3AuaWQgKiAxLjEsXG4gICAgICB9KTtcbiAgICAgIHRoaXMuY2hlY2twb2ludHMucHVzaCh7XG4gICAgICAgIGlkOiBjcC5pZCxcbiAgICAgICAgeDogY3AueCxcbiAgICAgICAgeTogY3AueSxcbiAgICAgICAgdGllck5hbWU6IGNwLnRpZXJOYW1lLFxuICAgICAgICBzcHJpdGU6IHNwLFxuICAgICAgICBiYWRnZSxcbiAgICAgICAgYWN0aXZhdGVkOiBmYWxzZSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRNZWNoYW5pc21zKCk6IHZvaWQge1xuICAgIHRoaXMuc3ByaW5ncyA9IHRoaXMucGh5c2ljcy5hZGQuc3RhdGljR3JvdXAoKTtcbiAgICBmb3IgKGNvbnN0IHMgb2YgU1BSSU5HUykge1xuICAgICAgY29uc3Qgc3AgPSB0aGlzLnNwcmluZ3MuY3JlYXRlKHMueCwgcy55ICsgMiwgJ3NwcmluZ19wYWQnKSBhcyBQaGFzZXIuUGh5c2ljcy5BcmNhZGUuSW1hZ2U7XG4gICAgICBzcC5zZXRPcmlnaW4oMC41LCAxKS5zZXRTY2FsZSgwLjE4KS5zZXREZXB0aCg0KTtcbiAgICAgIHNwLnNldERhdGEoJ3Bvd2VyJywgcy5wb3dlciA/PyAtNzYwKTtcbiAgICAgIHNwLnJlZnJlc2hCb2R5KCk7XG5cbiAgICAgIGNvbnN0IHVwWSA9IHMueSAtIDQ2O1xuICAgICAgY29uc3QgdXBCYWRnZSA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZShzLngsIHVwWSwgJ2JhZGdlX3NwcmluZ191cCcpXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgICAuc2V0U2NhbGUoMC43MilcbiAgICAgICAgLnNldERlcHRoKDYpO1xuICAgICAgdGhpcy5tZWNoYW5pc21CYWRnZXMucHVzaCh7XG4gICAgICAgIHNwcml0ZTogdXBCYWRnZSxcbiAgICAgICAgYmFzZVk6IHVwWSxcbiAgICAgICAgcGhhc2U6IChzLnggKiAwLjAyKSAlIChNYXRoLlBJICogMiksXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLmNyYXRlcyA9IHRoaXMucGh5c2ljcy5hZGQuc3RhdGljR3JvdXAoKTtcbiAgICBmb3IgKGNvbnN0IGMgb2YgQ1JBVEVTKSB7XG4gICAgICBjb25zdCBjciA9IHRoaXMuY3JhdGVzLmNyZWF0ZShjLngsIGMueSArIDIsICdjcmF0ZV9hcnJvdycpIGFzIFBoYXNlci5QaHlzaWNzLkFyY2FkZS5JbWFnZTtcbiAgICAgIGNyLnNldE9yaWdpbigwLjUsIDEpLnNldFNjYWxlKDAuMTgpLnNldERlcHRoKDQpO1xuICAgICAgY3Iuc2V0RGF0YSgnYm91bmNlUG93ZXInLCBjLmJvdW5jZVBvd2VyID8/IC02NTApO1xuICAgICAgY3Iuc2V0RGF0YSgnaGFzQm9udXNDb2luJywgYy5oYXNCb251c0NvaW4gPz8gdHJ1ZSk7XG4gICAgICBjci5yZWZyZXNoQm9keSgpO1xuICAgIH1cblxuICAgIC8vIFB1bGxleSBsaWZ0c1xuICAgIGZvciAoY29uc3QgcGwgb2YgUFVMTEVZX0xJRlRTKSB7XG4gICAgICBjb25zdCByb3BlR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxKTtcbiAgICAgIGNvbnN0IGxpZnQgPSB0aGlzLnBoeXNpY3MuYWRkXG4gICAgICAgIC5pbWFnZShwbC54LCBwbC5ib3R0b21ZLCAncHVsbGV5X2xpZnQnKVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMSlcbiAgICAgICAgLnNldFNjYWxlKDAuMjQpXG4gICAgICAgIC5zZXREZXB0aCg1KTtcbiAgICAgIGNvbnN0IGJvZHkgPSBsaWZ0LmJvZHkgYXMgUGhhc2VyLlBoeXNpY3MuQXJjYWRlLkJvZHk7XG4gICAgICBib2R5LnNldEFsbG93R3Jhdml0eShmYWxzZSk7XG4gICAgICBib2R5LnNldEltbW92YWJsZSh0cnVlKTtcbiAgICAgIGJvZHkuc2V0U2l6ZSgxOTAsIDQ4LCBmYWxzZSk7XG4gICAgICBib2R5LnNldE9mZnNldCgzMywgMjAwKTtcblxuICAgICAgdGhpcy5tb3ZpbmdQbGF0Zm9ybXMucHVzaCh7XG4gICAgICAgIHNwcml0ZTogbGlmdCxcbiAgICAgICAga2luZDogJ3B1bGxleScsXG4gICAgICAgIG1pblg6IHBsLngsXG4gICAgICAgIG1heFg6IHBsLngsXG4gICAgICAgIG1pblk6IHBsLnRvcFksXG4gICAgICAgIG1heFk6IHBsLmJvdHRvbVksXG4gICAgICAgIHNwZWVkOiBwbC5zcGVlZCxcbiAgICAgICAgZGlyOiAtMSxcbiAgICAgICAgcHJldlg6IHBsLngsXG4gICAgICAgIHByZXZZOiBwbC5ib3R0b21ZLFxuICAgICAgICByb3BlR2Z4LFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gTWluZWNhcnRzXG4gICAgZm9yIChjb25zdCBtYyBvZiBNSU5FQ0FSVFMpIHtcbiAgICAgIGNvbnN0IGNhcnQgPSB0aGlzLnBoeXNpY3MuYWRkXG4gICAgICAgIC5pbWFnZShtYy5taW5YLCBtYy55ICsgMiwgJ21pbmVjYXJ0JylcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDEpXG4gICAgICAgIC5zZXRTY2FsZSgwLjI0KVxuICAgICAgICAuc2V0RGVwdGgoNSk7XG4gICAgICBjb25zdCBib2R5ID0gY2FydC5ib2R5IGFzIFBoYXNlci5QaHlzaWNzLkFyY2FkZS5Cb2R5O1xuICAgICAgYm9keS5zZXRBbGxvd0dyYXZpdHkoZmFsc2UpO1xuICAgICAgYm9keS5zZXRJbW1vdmFibGUodHJ1ZSk7XG4gICAgICBib2R5LnNldFNpemUoMjIwLCAxNDAsIGZhbHNlKTtcbiAgICAgIGJvZHkuc2V0T2Zmc2V0KDE4LCAxMDgpO1xuXG4gICAgICBjb25zdCBkaXJCYWRnZSA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZShtYy5taW5YLCBtYy55IC0gNTQsICdiYWRnZV9jYXJ0X2RpcicpXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgICAuc2V0U2NhbGUoMC43MilcbiAgICAgICAgLnNldERlcHRoKDYpO1xuXG4gICAgICB0aGlzLm1vdmluZ1BsYXRmb3Jtcy5wdXNoKHtcbiAgICAgICAgc3ByaXRlOiBjYXJ0LFxuICAgICAgICBraW5kOiAnbWluZWNhcnQnLFxuICAgICAgICBtaW5YOiBtYy5taW5YLFxuICAgICAgICBtYXhYOiBtYy5tYXhYLFxuICAgICAgICBtaW5ZOiBtYy55ICsgMixcbiAgICAgICAgbWF4WTogbWMueSArIDIsXG4gICAgICAgIHNwZWVkOiBtYy5zcGVlZCxcbiAgICAgICAgZGlyOiAxLFxuICAgICAgICBwcmV2WDogbWMubWluWCxcbiAgICAgICAgcHJldlk6IG1jLnkgKyAyLFxuICAgICAgICBkaXJCYWRnZSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRDb2xsZWN0aWJsZXMoKTogdm9pZCB7XG4gICAgdGhpcy5jb2xsZWN0aWJsZXMgPSB0aGlzLnBoeXNpY3MuYWRkLmdyb3VwKHsgYWxsb3dHcmF2aXR5OiBmYWxzZSB9KTtcbiAgICBmb3IgKGNvbnN0IGMgb2YgQ09MTEVDVElCTEVTKSB7XG4gICAgICBjb25zdCBpdGVtID0gdGhpcy5jb2xsZWN0aWJsZXMuY3JlYXRlKGMueCwgYy55LCBjLnR5cGUpIGFzIFBoYXNlci5QaHlzaWNzLkFyY2FkZS5JbWFnZTtcbiAgICAgIGNvbnN0IHNjYWxlID0gYy50eXBlID09PSAnY29pbicgPyAwLjExIDogYy50eXBlID09PSAnc3RhcicgPyAwLjEzIDogMC4xMjtcbiAgICAgIGl0ZW0uc2V0U2NhbGUoc2NhbGUpLnNldERlcHRoKDYpO1xuICAgICAgaXRlbS5zZXREYXRhKCdpdGVtVHlwZScsIGMudHlwZSk7XG4gICAgICBpdGVtLnNldERhdGEoJ2Jhc2VZJywgYy55KTtcbiAgICAgIGl0ZW0uc2V0RGF0YSgncGhhc2UnLCAoYy54ICogMC4wMyArIGMueSAqIDAuMDIpICUgKE1hdGguUEkgKiAyKSk7XG4gICAgICBjb25zdCBib2R5ID0gaXRlbS5ib2R5IGFzIFBoYXNlci5QaHlzaWNzLkFyY2FkZS5Cb2R5O1xuICAgICAgYm9keS5zZXRTaXplKDE5MCwgMTkwKTtcbiAgICAgIGJvZHkuc2V0T2Zmc2V0KDMzLCAzMyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBidWlsZEVuZW1pZXMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBkZWYgb2YgRU5FTUlFUykge1xuICAgICAgY29uc3QgaXNGbHlpbmcgPSBkZWYudHlwZSA9PT0gJ2JhdF9wdXJwbGUnIHx8IGRlZi50eXBlID09PSAnd2lzcF9zaGFkb3cnO1xuICAgICAgY29uc3QgaW5pdGlhbEtleSA9XG4gICAgICAgIGRlZi50eXBlID09PSAnc2xpbWVfcmVkJ1xuICAgICAgICAgID8gJ3NsaW1lX3JlZF9ob3AnXG4gICAgICAgICAgOiBkZWYudHlwZSA9PT0gJ2JhdF9wdXJwbGUnXG4gICAgICAgICAgICA/ICdiYXRfcHVycGxlX2ZseSdcbiAgICAgICAgICAgIDogZGVmLnR5cGUgPT09ICdnb2xlbV9yb2NrJ1xuICAgICAgICAgICAgICA/ICdnb2xlbV9yb2NrX3dhbGsnXG4gICAgICAgICAgICAgIDogZGVmLnR5cGU7XG5cbiAgICAgIGNvbnN0IHNwID0gdGhpcy5waHlzaWNzLmFkZC5zcHJpdGUoZGVmLngsIGRlZi55LCBpbml0aWFsS2V5KS5zZXREZXB0aCg3KTtcbiAgICAgIGNvbnN0IGJvZHkgPSBzcC5ib2R5IGFzIFBoYXNlci5QaHlzaWNzLkFyY2FkZS5Cb2R5O1xuICAgICAgYm9keS5zZXRBbGxvd0dyYXZpdHkoZmFsc2UpO1xuXG4gICAgICBpZiAoZGVmLnR5cGUgPT09ICdzbGltZV9yZWQnKSB7XG4gICAgICAgIHNwLnNldE9yaWdpbigwLjUsIDEpLnNldFNjYWxlKDAuMTUpO1xuICAgICAgICBzcC5wbGF5KCdzbGltZV9yZWRfYW5pbScpO1xuICAgICAgICBib2R5LnNldFNpemUoMjIwLCAxNzUsIGZhbHNlKTtcbiAgICAgICAgYm9keS5zZXRPZmZzZXQoMTQ2LCAzMzApO1xuICAgICAgfSBlbHNlIGlmIChkZWYudHlwZSA9PT0gJ3NsaW1lX29yYW5nZScpIHtcbiAgICAgICAgc3Auc2V0T3JpZ2luKDAuNSwgMSkuc2V0U2NhbGUoMC4xNSk7XG4gICAgICAgIGJvZHkuc2V0U2l6ZSgyMjAsIDE3NSwgZmFsc2UpO1xuICAgICAgICBib2R5LnNldE9mZnNldCgxOCwgNzYpO1xuICAgICAgfSBlbHNlIGlmIChkZWYudHlwZSA9PT0gJ2JhdF9wdXJwbGUnKSB7XG4gICAgICAgIHNwLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0U2NhbGUoMC4xNik7XG4gICAgICAgIHNwLnBsYXkoJ2JhdF9wdXJwbGVfYW5pbScpO1xuICAgICAgICBib2R5LnNldFNpemUoMTkwLCAxNjAsIGZhbHNlKTtcbiAgICAgICAgYm9keS5zZXRPZmZzZXQoMTYxLCAxNzYpO1xuICAgICAgfSBlbHNlIGlmIChkZWYudHlwZSA9PT0gJ2dvbGVtX3JvY2snKSB7XG4gICAgICAgIHNwLnNldE9yaWdpbigwLjUsIDEpLnNldFNjYWxlKDAuMjQpO1xuICAgICAgICBzcC5wbGF5KCdnb2xlbV9yb2NrX2FuaW0nKTtcbiAgICAgICAgYm9keS5zZXRTaXplKDE4NSwgMjI1LCBmYWxzZSk7XG4gICAgICAgIGJvZHkuc2V0T2Zmc2V0KDE2NCwgMjgyKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIHdpc3Bfc2hhZG93XG4gICAgICAgIHNwLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0U2NhbGUoMC4xOCk7XG4gICAgICAgIGJvZHkuc2V0U2l6ZSgxNjAsIDE0MCwgZmFsc2UpO1xuICAgICAgICBib2R5LnNldE9mZnNldCg0OCwgNjApO1xuICAgICAgfVxuXG4gICAgICBjb25zdCBocCA9IGRlZi50eXBlID09PSAnZ29sZW1fcm9jaycgPyAyIDogMTtcbiAgICAgIHRoaXMuZW5lbWllcy5wdXNoKHtcbiAgICAgICAgc3ByaXRlOiBzcCxcbiAgICAgICAgZGVmLFxuICAgICAgICBocCxcbiAgICAgICAgZGlyOiBpc0ZseWluZyA/IC0xIDogMSxcbiAgICAgICAgYmFzZVk6IGRlZi55LFxuICAgICAgICBwaGFzZTogKGRlZi54ICogMC4wMikgJSAoTWF0aC5QSSAqIDIpLFxuICAgICAgICBodXJ0VW50aWw6IDAsXG4gICAgICAgIGRlYWQ6IGZhbHNlLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFBsYXllcigpOiB2b2lkIHtcbiAgICB0aGlzLnBsYXllciA9IHRoaXMucGh5c2ljcy5hZGRcbiAgICAgIC5zcHJpdGUoU1RBUlRfUE9TLngsIFNUQVJUX1BPUy55LCAnaGVybycpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMSlcbiAgICAgIC5zZXRTY2FsZShIRVJPX1NDQUxFKVxuICAgICAgLnNldERlcHRoKDEwKTtcblxuICAgIGNvbnN0IGJvZHkgPSB0aGlzLnBsYXllci5ib2R5IGFzIFBoYXNlci5QaHlzaWNzLkFyY2FkZS5Cb2R5O1xuICAgIGJvZHkuc2V0Q29sbGlkZVdvcmxkQm91bmRzKHRydWUpO1xuICAgIGJvZHkuc2V0TWF4VmVsb2NpdHkoMzYwLCA5MDApO1xuICAgIHRoaXMuc3luY0hlcm9Cb2R5KCk7XG5cbiAgICB0aGlzLnBsYXllci5vbignYW5pbWF0aW9uc3RhcnQnLCAoKSA9PiB0aGlzLnN5bmNIZXJvQm9keSgpKTtcbiAgICB0aGlzLnBsYXllci5vbignYW5pbWF0aW9udXBkYXRlJywgKCkgPT4gdGhpcy5zeW5jSGVyb0JvZHkoKSk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNIZXJvQm9keSgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMucGxheWVyIHx8ICF0aGlzLnBsYXllci5ib2R5KSByZXR1cm47XG4gICAgY29uc3QgYm9keSA9IHRoaXMucGxheWVyLmJvZHkgYXMgUGhhc2VyLlBoeXNpY3MuQXJjYWRlLkJvZHk7XG4gICAgY29uc3QgZncgPSB0aGlzLnBsYXllci5mcmFtZT8ud2lkdGggPz8gMjU2O1xuICAgIGNvbnN0IGJ3ID0gMTA1O1xuICAgIGNvbnN0IGJoID0gMTgxO1xuICAgIGJvZHkuc2V0U2l6ZShidywgYmgsIGZhbHNlKTtcbiAgICBpZiAoZncgPj0gNTEyKSB7XG4gICAgICBib2R5LnNldE9mZnNldCgoNTEyIC0gYncpIC8gMiwgNTA4IC0gYmgpO1xuICAgIH0gZWxzZSB7XG4gICAgICBib2R5LnNldE9mZnNldCgoMjU2IC0gYncpIC8gMiwgMjUyIC0gYmgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2V0dXBDb2xsaWRlcnMoKTogdm9pZCB7XG4gICAgdGhpcy5waHlzaWNzLmFkZC5jb2xsaWRlcih0aGlzLnBsYXllciwgdGhpcy5wbGF0Zm9ybXMpO1xuXG4gICAgLy8gTW92aW5nIHBsYXRmb3JtcyAocHVsbGV5IGxpZnRzICYgbWluZWNhcnRzKVxuICAgIGZvciAoY29uc3QgbXAgb2YgdGhpcy5tb3ZpbmdQbGF0Zm9ybXMpIHtcbiAgICAgIHRoaXMucGh5c2ljcy5hZGQuY29sbGlkZXIodGhpcy5wbGF5ZXIsIG1wLnNwcml0ZSk7XG4gICAgfVxuXG4gICAgLy8gU3RvbmUgZ2VhciBzcHJpbmcgcGFkc1xuICAgIHRoaXMucGh5c2ljcy5hZGQuY29sbGlkZXIodGhpcy5wbGF5ZXIsIHRoaXMuc3ByaW5ncywgKF9wLCBzcHJpbmdPYmopID0+IHtcbiAgICAgIGNvbnN0IHNwID0gc3ByaW5nT2JqIGFzIFBoYXNlci5QaHlzaWNzLkFyY2FkZS5JbWFnZTtcbiAgICAgIGNvbnN0IHBCb2R5ID0gdGhpcy5wbGF5ZXIuYm9keSBhcyBQaGFzZXIuUGh5c2ljcy5BcmNhZGUuQm9keTtcbiAgICAgIGlmIChwQm9keS50b3VjaGluZy5kb3duIHx8IHBCb2R5LmJsb2NrZWQuZG93bikge1xuICAgICAgICBjb25zdCBwb3dlciA9IChzcC5nZXREYXRhKCdwb3dlcicpIGFzIG51bWJlcikgfHwgLTc2MDtcbiAgICAgICAgcEJvZHkuc2V0VmVsb2NpdHlZKHBvd2VyKTtcbiAgICAgICAgdGhpcy5jYW5Eb3VibGVKdW1wID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzZnhfc3ByaW5nJywgMC41NSk7XG4gICAgICAgIHRoaXMuc3Bhd25CdXJzdChzcC54LCBzcC55IC0gMjQsIDB4MzhiZGY4LCAxMCk7XG4gICAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgICAgdGFyZ2V0czogc3AsXG4gICAgICAgICAgc2NhbGVZOiAwLjEyLFxuICAgICAgICAgIGR1cmF0aW9uOiA3MCxcbiAgICAgICAgICB5b3lvOiB0cnVlLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIERpcmVjdGlvbmFsIHdvb2RlbiBib3VuY2UgY3JhdGVzXG4gICAgdGhpcy5waHlzaWNzLmFkZC5jb2xsaWRlcih0aGlzLnBsYXllciwgdGhpcy5jcmF0ZXMsIChfcCwgY3JhdGVPYmopID0+IHtcbiAgICAgIGNvbnN0IGNyID0gY3JhdGVPYmogYXMgUGhhc2VyLlBoeXNpY3MuQXJjYWRlLkltYWdlO1xuICAgICAgY29uc3QgcEJvZHkgPSB0aGlzLnBsYXllci5ib2R5IGFzIFBoYXNlci5QaHlzaWNzLkFyY2FkZS5Cb2R5O1xuICAgICAgaWYgKHBCb2R5LnRvdWNoaW5nLmRvd24gfHwgcEJvZHkuYmxvY2tlZC5kb3duKSB7XG4gICAgICAgIGNvbnN0IGJvdW5jZSA9IChjci5nZXREYXRhKCdib3VuY2VQb3dlcicpIGFzIG51bWJlcikgfHwgLTY1MDtcbiAgICAgICAgcEJvZHkuc2V0VmVsb2NpdHlZKGJvdW5jZSk7XG4gICAgICAgIHRoaXMuY2FuRG91YmxlSnVtcCA9IHRydWU7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc2Z4X3NwcmluZycsIDAuNDUpO1xuICAgICAgICB0aGlzLnNwYXduQnVyc3QoY3IueCwgY3IueSAtIDMyLCAweGZiYmYyNCwgOCk7XG4gICAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgICAgdGFyZ2V0czogY3IsXG4gICAgICAgICAgc2NhbGVZOiAwLjE0LFxuICAgICAgICAgIGR1cmF0aW9uOiA3MCxcbiAgICAgICAgICB5b3lvOiB0cnVlLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIENvbGxlY3RpYmxlc1xuICAgIHRoaXMucGh5c2ljcy5hZGQub3ZlcmxhcCh0aGlzLnBsYXllciwgdGhpcy5jb2xsZWN0aWJsZXMsIChfcCwgaXRlbU9iaikgPT4ge1xuICAgICAgY29uc3QgaXRlbSA9IGl0ZW1PYmogYXMgUGhhc2VyLlBoeXNpY3MuQXJjYWRlLkltYWdlO1xuICAgICAgaWYgKCFpdGVtLmFjdGl2ZSkgcmV0dXJuO1xuICAgICAgY29uc3QgdHlwZSA9IGl0ZW0uZ2V0RGF0YSgnaXRlbVR5cGUnKSBhcyBzdHJpbmc7XG4gICAgICBjb25zdCBpeCA9IGl0ZW0ueDtcbiAgICAgIGNvbnN0IGl5ID0gaXRlbS55O1xuICAgICAgaXRlbS5kZXN0cm95KCk7XG5cbiAgICAgIGlmICh0eXBlID09PSAnY29pbicpIHtcbiAgICAgICAgdGhpcy5jb2lucyArPSAxO1xuICAgICAgICB0aGlzLnNjb3JlICs9IDEwMDtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzZnhfY29pbicsIDAuNDUpO1xuICAgICAgICB0aGlzLnNwYXduQnVyc3QoaXgsIGl5LCAweGZhY2MxNSwgNik7XG4gICAgICB9IGVsc2UgaWYgKHR5cGUgPT09ICdzYXBwaGlyZScpIHtcbiAgICAgICAgdGhpcy5zYXBwaGlyZXMgKz0gMTtcbiAgICAgICAgdGhpcy5zY29yZSArPSAzMDA7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc2Z4X2dlbScsIDAuNTIpO1xuICAgICAgICB0aGlzLnNwYXduQnVyc3QoaXgsIGl5LCAweDM4YmRmOCwgMTApO1xuICAgICAgICB0aGlzLnNob3dGbG9hdGluZ1RvYXN0KGl4LCBpeSAtIDE2LCAnKzEnLCAnIzM4QkRGOCcsICdzYXBwaGlyZScpO1xuICAgICAgfSBlbHNlIGlmICh0eXBlID09PSAnc3RhcicpIHtcbiAgICAgICAgdGhpcy5zdGFycyArPSAxO1xuICAgICAgICB0aGlzLnNjb3JlICs9IDUwMDtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzZnhfZ2VtJywgMC41OCk7XG4gICAgICAgIHRoaXMuc3Bhd25CdXJzdChpeCwgaXksIDB4ZmRlMDQ3LCAxMik7XG4gICAgICAgIHRoaXMuc2hvd0Zsb2F0aW5nVG9hc3QoaXgsIGl5IC0gMTYsICcrMScsICcjRkRFMDQ3JywgJ3N0YXInKTtcbiAgICAgIH0gZWxzZSBpZiAodHlwZSA9PT0gJ2hlYXJ0Jykge1xuICAgICAgICBpZiAodGhpcy5saXZlcyA8IE1BWF9MSVZFUykge1xuICAgICAgICAgIHRoaXMubGl2ZXMgKz0gMTtcbiAgICAgICAgICB0aGlzLnNob3dGbG9hdGluZ1RvYXN0KGl4LCBpeSAtIDE2LCAnKzEnLCAnI0Y0M0Y1RScsICdoZWFydCcpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMuc2NvcmUgKz0gMjAwO1xuICAgICAgICAgIHRoaXMuc2hvd0Zsb2F0aW5nVG9hc3QoaXgsIGl5IC0gMTYsICcrMjAwJywgJyNGNDNGNUUnLCAnaGVhcnQnKTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3NmeF9oZWFsJywgMC41NSk7XG4gICAgICAgIHRoaXMuc3Bhd25CdXJzdChpeCwgaXksIDB4ZjQzZjVlLCAxMCk7XG4gICAgICB9IGVsc2UgaWYgKHR5cGUgPT09ICdtdXNocm9vbScpIHtcbiAgICAgICAgdGhpcy5zY29yZSArPSAyNTA7XG4gICAgICAgIHRoaXMuc3BlZWRCb29zdFVudGlsID0gdGhpcy50aW1lLm5vdyArIDcwMDA7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc2Z4X2hlYWwnLCAwLjUyKTtcbiAgICAgICAgdGhpcy5zcGF3bkJ1cnN0KGl4LCBpeSwgMHhmOTczMTYsIDEwKTtcbiAgICAgICAgdGhpcy5zaG93RmxvYXRpbmdUb2FzdChpeCwgaXkgLSAxNiwgJ1x1NTJBMFx1OTAxRicsICcjRkI5MjNDJywgJ211c2hyb29tJyk7XG4gICAgICB9IGVsc2UgaWYgKHR5cGUgPT09ICdwb3Rpb24nKSB7XG4gICAgICAgIHRoaXMubGl2ZXMgPSBNQVhfTElWRVM7XG4gICAgICAgIHRoaXMuc3BlZWRCb29zdFVudGlsID0gdGhpcy50aW1lLm5vdyArIDgwMDA7XG4gICAgICAgIHRoaXMuc2NvcmUgKz0gMzAwO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3NmeF9oZWFsJywgMC41OCk7XG4gICAgICAgIHRoaXMuc3Bhd25CdXJzdChpeCwgaXksIDB4MjJkM2VlLCAxMik7XG4gICAgICAgIHRoaXMuc2hvd0Zsb2F0aW5nVG9hc3QoaXgsIGl5IC0gMTYsICdcdTZFRTFcdTg4NDAnLCAnIzIyRDNFRScsICdwb3Rpb24nKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuZW1pdFN0YXRlVXBkYXRlKCk7XG4gICAgfSk7XG5cbiAgICAvLyBTdW1taXQgU2hyaW5lIG92ZXJsYXAgLT4gVmljdG9yeSFcbiAgICB0aGlzLnBoeXNpY3MuYWRkLm92ZXJsYXAodGhpcy5wbGF5ZXIsIHRoaXMuc3VtbWl0Wm9uZSwgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgdGhpcy50cmlnZ2VyVmljdG9yeSgpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXR1cElucHV0KCk6IHZvaWQge1xuICAgIGNvbnN0IGtiID0gdGhpcy5pbnB1dC5rZXlib2FyZDtcbiAgICBpZiAoIWtiKSByZXR1cm47XG4gICAgdGhpcy5jdXJzb3JzID0ga2IuY3JlYXRlQ3Vyc29yS2V5cygpO1xuICAgIHRoaXMua2V5cyA9IHtcbiAgICAgIGE6IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuQSksXG4gICAgICBkOiBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkQpLFxuICAgICAgdzoga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5XKSxcbiAgICAgIHNwYWNlOiBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlNQQUNFKSxcbiAgICAgIGo6IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuSiksXG4gICAgICB6OiBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlopLFxuICAgICAgZW50ZXI6IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRU5URVIpLFxuICAgICAgcjoga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5SKSxcbiAgICB9O1xuXG4gICAgLy8gVW5sb2NrIGF1ZGlvIG9uIGZpcnN0IHBvaW50ZXIgb3Iga2V5IGludGVyYWN0aW9uXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCkpO1xuICAgIGtiLm9uKCdrZXlkb3duJywgKCkgPT4gdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpKTtcblxuICAgIC8vIFF1aWNrIHJlc3RhcnQgb24gUiBkdXJpbmcgcGxheWluZyBvciB2aWN0b3J5XG4gICAgdGhpcy5rZXlzLnIub24oJ2Rvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyB8fCB0aGlzLnNjcmVlbiA9PT0gJ3ZpY3RvcnknKSB7XG4gICAgICAgIHRoaXMucmVzdGFydFJ1bigpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHNldFBhdXNlZChwYXVzZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnBhdXNlZCA9IHBhdXNlZDtcbiAgICBpZiAocGF1c2VkKSB7XG4gICAgICB0aGlzLnBoeXNpY3Mud29ybGQucGF1c2UoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5waHlzaWNzLndvcmxkLnJlc3VtZSgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzdGFydFJ1bigpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICBzZXRUb3VjaEdhbWVwYWRBY3RpdmUodHJ1ZSk7XG4gICAgdGhpcy5lbWl0U3RhdGVVcGRhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyByZXN0YXJ0UnVuKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLnNjZW5lLnJlc3RhcnQoKTtcbiAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoMjAsICgpID0+IHtcbiAgICAgIGNvbnN0IGdzID0gdGhpcy5zY2VuZS5nZXQoJ0dhbWVTY2VuZScpIGFzIEdhbWVTY2VuZTtcbiAgICAgIGlmIChncykgZ3Muc3RhcnRSdW4oKTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUodGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSwgNTApO1xuXG4gICAgLy8gQW5pbWF0ZSBwYXJhbGxheCBza3ksIHdhdGVyZmFsbHMsIGFuZCBiYXNlIHJpdmVyIGV2ZW4gb24gVGl0bGUgc2NyZWVuXG4gICAgdGhpcy5iZ1RpbGUudGlsZVBvc2l0aW9uWCA9IHRoaXMuY2FtZXJhcy5tYWluLnNjcm9sbFggKiAwLjE0O1xuICAgIGZvciAoY29uc3Qgd2Ygb2YgdGhpcy53YXRlcmZhbGxUaWxlcykge1xuICAgICAgd2YudGlsZVBvc2l0aW9uWSAtPSBkdCAqIDAuMTQ7XG4gICAgfVxuICAgIHRoaXMucml2ZXJTdXJmYWNlLnRpbGVQb3NpdGlvblggKz0gZHQgKiAwLjAzO1xuXG4gICAgLy8gR2VudGxlIGNvbGxlY3RpYmxlICYgbWVjaGFuaXNtIGJhZGdlIGJvYmJpbmdcbiAgICBjb25zdCB0U2VjID0gdGltZSAqIDAuMDA0O1xuICAgIGZvciAoY29uc3QgY2hpbGQgb2YgdGhpcy5jb2xsZWN0aWJsZXMuZ2V0Q2hpbGRyZW4oKSkge1xuICAgICAgY29uc3QgaXRlbSA9IGNoaWxkIGFzIFBoYXNlci5QaHlzaWNzLkFyY2FkZS5JbWFnZTtcbiAgICAgIGlmICghaXRlbS5hY3RpdmUpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgYmFzZVkgPSBpdGVtLmdldERhdGEoJ2Jhc2VZJykgYXMgbnVtYmVyO1xuICAgICAgY29uc3QgcGhhc2UgPSBpdGVtLmdldERhdGEoJ3BoYXNlJykgYXMgbnVtYmVyO1xuICAgICAgaXRlbS55ID0gYmFzZVkgKyBNYXRoLnNpbih0U2VjICsgcGhhc2UpICogMy41O1xuICAgIH1cbiAgICBmb3IgKGNvbnN0IG1iIG9mIHRoaXMubWVjaGFuaXNtQmFkZ2VzKSB7XG4gICAgICBpZiAoIW1iLnNwcml0ZS5hY3RpdmUpIGNvbnRpbnVlO1xuICAgICAgbWIuc3ByaXRlLnkgPSBtYi5iYXNlWSArIE1hdGguc2luKHRTZWMgKiAxLjE1ICsgbWIucGhhc2UpICogMztcbiAgICB9XG5cbiAgICBpZiAodGhpcy5wYXVzZWQpIHJldHVybjtcblxuICAgIHRoaXMudXBkYXRlTW92aW5nUGxhdGZvcm1zKGR0KTtcbiAgICB0aGlzLnVwZGF0ZUVuZW1pZXModGltZSwgZHQpO1xuXG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHtcbiAgICAgIC8vIEFsbG93IEVudGVyIG9yIFNwYWNlIG9uIHRpdGxlL3ZpY3Rvcnkgc2NyZWVuXG4gICAgICBpZiAoXG4gICAgICAgIHRoaXMuc2NyZWVuID09PSAndGl0bGUnICYmXG4gICAgICAgIChQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuSnVzdERvd24odGhpcy5rZXlzLnNwYWNlKSB8fFxuICAgICAgICAgIFBoYXNlci5JbnB1dC5LZXlib2FyZC5KdXN0RG93bih0aGlzLmtleXMuZW50ZXIpKVxuICAgICAgKSB7XG4gICAgICAgIHRoaXMuc3RhcnRSdW4oKTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLmVsYXBzZWRNcyArPSBkdDtcbiAgICB0aGlzLnVwZGF0ZVBsYXllcih0aW1lLCBkdCk7XG4gICAgdGhpcy5jaGVja0NoZWNrcG9pbnRzKCk7XG4gICAgdGhpcy5jaGVja0VuZW15Q29udGFjdHModGltZSk7XG4gICAgdGhpcy5jaGVja1JpdmVySGF6YXJkKCk7XG4gICAgdGhpcy5lbWl0U3RhdGVVcGRhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlTW92aW5nUGxhdGZvcm1zKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdFNlYyA9IGR0IC8gMTAwMDtcbiAgICBjb25zdCBwQm9keSA9IHRoaXMucGxheWVyPy5ib2R5IGFzIFBoYXNlci5QaHlzaWNzLkFyY2FkZS5Cb2R5IHwgdW5kZWZpbmVkO1xuXG4gICAgZm9yIChjb25zdCBtcCBvZiB0aGlzLm1vdmluZ1BsYXRmb3Jtcykge1xuICAgICAgbXAucHJldlggPSBtcC5zcHJpdGUueDtcbiAgICAgIG1wLnByZXZZID0gbXAuc3ByaXRlLnk7XG5cbiAgICAgIGlmIChtcC5raW5kID09PSAncHVsbGV5Jykge1xuICAgICAgICBtcC5zcHJpdGUueSArPSBtcC5kaXIgKiBtcC5zcGVlZCAqIGR0U2VjO1xuICAgICAgICBpZiAobXAuc3ByaXRlLnkgPD0gbXAubWluWSkge1xuICAgICAgICAgIG1wLnNwcml0ZS55ID0gbXAubWluWTtcbiAgICAgICAgICBtcC5kaXIgPSAxO1xuICAgICAgICB9IGVsc2UgaWYgKG1wLnNwcml0ZS55ID49IG1wLm1heFkpIHtcbiAgICAgICAgICBtcC5zcHJpdGUueSA9IG1wLm1heFk7XG4gICAgICAgICAgbXAuZGlyID0gLTE7XG4gICAgICAgIH1cbiAgICAgICAgLy8gRHJhdyB3b29kZW4gcHVsbGV5IHJvcGVzIGZyb20gdG9wIGJlYW0gdG8gY2xpZmYgYW5jaG9yXG4gICAgICAgIGlmIChtcC5yb3BlR2Z4KSB7XG4gICAgICAgICAgbXAucm9wZUdmeC5jbGVhcigpO1xuICAgICAgICAgIGNvbnN0IGFuY2hvclkgPSBtcC5taW5ZIC0gNzA7XG4gICAgICAgICAgbXAucm9wZUdmeC5saW5lU3R5bGUoMywgMHg3ODM1MGYsIDEpO1xuICAgICAgICAgIG1wLnJvcGVHZngubGluZUJldHdlZW4obXAuc3ByaXRlLnggLSAxOCwgYW5jaG9yWSwgbXAuc3ByaXRlLnggLSAxOCwgbXAuc3ByaXRlLnkgLSA1NCk7XG4gICAgICAgICAgbXAucm9wZUdmeC5saW5lQmV0d2VlbihtcC5zcHJpdGUueCArIDE4LCBhbmNob3JZLCBtcC5zcHJpdGUueCArIDE4LCBtcC5zcHJpdGUueSAtIDU0KTtcbiAgICAgICAgICBtcC5yb3BlR2Z4LmZpbGxTdHlsZSgweDkyNDAwZSwgMSk7XG4gICAgICAgICAgbXAucm9wZUdmeC5maWxsUmVjdChtcC5zcHJpdGUueCAtIDI4LCBhbmNob3JZIC0gOCwgNTYsIDEwKTtcbiAgICAgICAgICBtcC5yb3BlR2Z4LmxpbmVTdHlsZSgyLCAweDE0MWUzNiwgMSk7XG4gICAgICAgICAgbXAucm9wZUdmeC5zdHJva2VSZWN0KG1wLnNwcml0ZS54IC0gMjgsIGFuY2hvclkgLSA4LCA1NiwgMTApO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBtcC5zcHJpdGUueCArPSBtcC5kaXIgKiBtcC5zcGVlZCAqIGR0U2VjO1xuICAgICAgICBpZiAobXAuc3ByaXRlLnggPj0gbXAubWF4WCkge1xuICAgICAgICAgIG1wLnNwcml0ZS54ID0gbXAubWF4WDtcbiAgICAgICAgICBtcC5kaXIgPSAtMTtcbiAgICAgICAgICBtcC5zcHJpdGUuc2V0RmxpcFgodHJ1ZSk7XG4gICAgICAgIH0gZWxzZSBpZiAobXAuc3ByaXRlLnggPD0gbXAubWluWCkge1xuICAgICAgICAgIG1wLnNwcml0ZS54ID0gbXAubWluWDtcbiAgICAgICAgICBtcC5kaXIgPSAxO1xuICAgICAgICAgIG1wLnNwcml0ZS5zZXRGbGlwWChmYWxzZSk7XG4gICAgICAgIH1cbiAgICAgICAgaWYgKG1wLmRpckJhZGdlKSB7XG4gICAgICAgICAgbXAuZGlyQmFkZ2Uuc2V0UG9zaXRpb24obXAuc3ByaXRlLngsIG1wLnNwcml0ZS55IC0gNTYpLnNldEZsaXBYKG1wLmRpciA8IDApO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IGJvZHkgPSBtcC5zcHJpdGUuYm9keSBhcyBQaGFzZXIuUGh5c2ljcy5BcmNhZGUuQm9keTtcbiAgICAgIGJvZHkudXBkYXRlRnJvbUdhbWVPYmplY3QoKTtcblxuICAgICAgLy8gQ2FycnkgcGxheWVyIHNtb290aGx5IGlmIHN0YW5kaW5nIG9uIHRvcCBvZiBtb3ZpbmcgcGxhdGZvcm1cbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIHBCb2R5ICYmIHBCb2R5LmJsb2NrZWQuZG93bikge1xuICAgICAgICBjb25zdCBkeCA9IG1wLnNwcml0ZS54IC0gbXAucHJldlg7XG4gICAgICAgIGNvbnN0IGR5ID0gbXAuc3ByaXRlLnkgLSBtcC5wcmV2WTtcbiAgICAgICAgY29uc3QgcGxhdEJvdW5kcyA9IGJvZHk7XG4gICAgICAgIGNvbnN0IG9uVG9wID1cbiAgICAgICAgICBNYXRoLmFicyhwQm9keS5ib3R0b20gLSBwbGF0Qm91bmRzLnRvcCkgPD0gOCAmJlxuICAgICAgICAgIHBCb2R5LnJpZ2h0ID4gcGxhdEJvdW5kcy5sZWZ0ICsgNCAmJlxuICAgICAgICAgIHBCb2R5LmxlZnQgPCBwbGF0Qm91bmRzLnJpZ2h0IC0gNDtcbiAgICAgICAgaWYgKG9uVG9wKSB7XG4gICAgICAgICAgdGhpcy5wbGF5ZXIueCArPSBkeDtcbiAgICAgICAgICB0aGlzLnBsYXllci55ICs9IGR5O1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVFbmVtaWVzKHRpbWU6IG51bWJlciwgZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0U2VjID0gZHQgLyAxMDAwO1xuICAgIGZvciAoY29uc3QgZSBvZiB0aGlzLmVuZW1pZXMpIHtcbiAgICAgIGlmIChlLmRlYWQgfHwgIWUuc3ByaXRlLmFjdGl2ZSkgY29udGludWU7XG4gICAgICBjb25zdCBzcGQgPSBlLmRlZi5zcGVlZCA/PyA3MDtcbiAgICAgIGUuc3ByaXRlLnggKz0gZS5kaXIgKiBzcGQgKiBkdFNlYztcblxuICAgICAgaWYgKGUuc3ByaXRlLnggPD0gZS5kZWYubWluWCkge1xuICAgICAgICBlLnNwcml0ZS54ID0gZS5kZWYubWluWDtcbiAgICAgICAgZS5kaXIgPSAxO1xuICAgICAgfSBlbHNlIGlmIChlLnNwcml0ZS54ID49IGUuZGVmLm1heFgpIHtcbiAgICAgICAgZS5zcHJpdGUueCA9IGUuZGVmLm1heFg7XG4gICAgICAgIGUuZGlyID0gLTE7XG4gICAgICB9XG5cbiAgICAgIC8vIFNpbmUtd2F2ZSBmbGlnaHQgZm9yIHB1cnBsZSBiYXRzICYgc2hhZG93IHdpc3BzXG4gICAgICBpZiAoZS5kZWYudHlwZSA9PT0gJ2JhdF9wdXJwbGUnIHx8IGUuZGVmLnR5cGUgPT09ICd3aXNwX3NoYWRvdycpIHtcbiAgICAgICAgZS5zcHJpdGUueSA9IGUuYmFzZVkgKyBNYXRoLnNpbih0aW1lICogMC4wMDQgKyBlLnBoYXNlKSAqIDI2O1xuICAgICAgfSBlbHNlIGlmIChlLmRlZi50eXBlID09PSAnc2xpbWVfb3JhbmdlJykge1xuICAgICAgICAvLyBDdXRlIGJvdW5jZSBzcXVhc2ggZm9yIHN0YXRpYyBvcmFuZ2Ugc3Byb3V0IHNsaW1lXG4gICAgICAgIGNvbnN0IGhvcCA9IE1hdGguYWJzKE1hdGguc2luKHRpbWUgKiAwLjAwNiArIGUucGhhc2UpKTtcbiAgICAgICAgZS5zcHJpdGUuc2V0U2NhbGUoMC4xNSArICgxIC0gaG9wKSAqIDAuMDE1LCAwLjE0ICsgaG9wICogMC4wMik7XG4gICAgICB9XG5cbiAgICAgIC8vIE1hdGNoIGZhY2luZyBkaXJlY3Rpb25cbiAgICAgIGNvbnN0IG5hdGl2ZVJpZ2h0ID1cbiAgICAgICAgZS5kZWYudHlwZSA9PT0gJ3NsaW1lX3JlZCcgfHwgZS5kZWYudHlwZSA9PT0gJ2JhdF9wdXJwbGUnIHx8IGUuZGVmLnR5cGUgPT09ICdnb2xlbV9yb2NrJztcbiAgICAgIGUuc3ByaXRlLnNldEZsaXBYKG5hdGl2ZVJpZ2h0ID8gZS5kaXIgPCAwIDogZS5kaXIgPiAwKTtcblxuICAgICAgLy8gQ2xlYXIgaGl0IGZsYXNoIHRpbnRcbiAgICAgIGlmIChlLmh1cnRVbnRpbCA+IDAgJiYgdGltZSA+IGUuaHVydFVudGlsKSB7XG4gICAgICAgIGUuaHVydFVudGlsID0gMDtcbiAgICAgICAgZS5zcHJpdGUuY2xlYXJUaW50KCkuc2V0VGludE1vZGUoUGhhc2VyLlRpbnRNb2Rlcy5NVUxUSVBMWSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWFkR2FtZXBhZElucHV0KCk6IHsgbW92ZVg6IG51bWJlcjsganVtcEp1c3RQcmVzc2VkOiBib29sZWFuOyBhdHRhY2tKdXN0UHJlc3NlZDogYm9vbGVhbiB9IHtcbiAgICBsZXQgbW92ZVggPSAwO1xuICAgIGxldCBqdW1wTm93ID0gZmFsc2U7XG4gICAgbGV0IGF0dGFja05vdyA9IGZhbHNlO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzID8gbmF2aWdhdG9yLmdldEdhbWVwYWRzKCkgOiBbXTtcbiAgICAgIGZvciAoY29uc3QgcGFkIG9mIHBhZHMpIHtcbiAgICAgICAgaWYgKCFwYWQpIGNvbnRpbnVlO1xuICAgICAgICBpZiAoTWF0aC5hYnMocGFkLmF4ZXNbMF0gPz8gMCkgPiAwLjI1KSBtb3ZlWCA9IHBhZC5heGVzWzBdID4gMCA/IDEgOiAtMTtcbiAgICAgICAgaWYgKHBhZC5idXR0b25zWzE0XT8ucHJlc3NlZCkgbW92ZVggPSAtMTtcbiAgICAgICAgaWYgKHBhZC5idXR0b25zWzE1XT8ucHJlc3NlZCkgbW92ZVggPSAxO1xuICAgICAgICBpZiAocGFkLmJ1dHRvbnNbMF0/LnByZXNzZWQpIGp1bXBOb3cgPSB0cnVlO1xuICAgICAgICBpZiAocGFkLmJ1dHRvbnNbMV0/LnByZXNzZWQgfHwgcGFkLmJ1dHRvbnNbMl0/LnByZXNzZWQpIGF0dGFja05vdyA9IHRydWU7XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gSWdub3JlIGdhbWVwYWQgZXJyb3JzXG4gICAgfVxuICAgIGNvbnN0IGp1bXBKdXN0UHJlc3NlZCA9IGp1bXBOb3cgJiYgIXRoaXMucHJldkdwSnVtcDtcbiAgICBjb25zdCBhdHRhY2tKdXN0UHJlc3NlZCA9IGF0dGFja05vdyAmJiAhdGhpcy5wcmV2R3BBdHRhY2s7XG4gICAgdGhpcy5wcmV2R3BKdW1wID0ganVtcE5vdztcbiAgICB0aGlzLnByZXZHcEF0dGFjayA9IGF0dGFja05vdztcbiAgICByZXR1cm4geyBtb3ZlWCwganVtcEp1c3RQcmVzc2VkLCBhdHRhY2tKdXN0UHJlc3NlZCB9O1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVQbGF5ZXIodGltZTogbnVtYmVyLCBkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgYm9keSA9IHRoaXMucGxheWVyLmJvZHkgYXMgUGhhc2VyLlBoeXNpY3MuQXJjYWRlLkJvZHk7XG4gICAgY29uc3QgZ3AgPSB0aGlzLnJlYWRHYW1lcGFkSW5wdXQoKTtcblxuICAgIGNvbnN0IGxlZnQgPSB0aGlzLmN1cnNvcnMubGVmdC5pc0Rvd24gfHwgdGhpcy5rZXlzLmEuaXNEb3duIHx8IGdwLm1vdmVYIDwgMDtcbiAgICBjb25zdCByaWdodCA9IHRoaXMuY3Vyc29ycy5yaWdodC5pc0Rvd24gfHwgdGhpcy5rZXlzLmQuaXNEb3duIHx8IGdwLm1vdmVYID4gMDtcbiAgICBjb25zdCBqdW1wSnVzdFByZXNzZWQgPVxuICAgICAgUGhhc2VyLklucHV0LktleWJvYXJkLkp1c3REb3duKHRoaXMuY3Vyc29ycy51cCkgfHxcbiAgICAgIFBoYXNlci5JbnB1dC5LZXlib2FyZC5KdXN0RG93bih0aGlzLmtleXMudykgfHxcbiAgICAgIFBoYXNlci5JbnB1dC5LZXlib2FyZC5KdXN0RG93bih0aGlzLmtleXMuc3BhY2UpIHx8XG4gICAgICBncC5qdW1wSnVzdFByZXNzZWQ7XG4gICAgY29uc3QgYXR0YWNrSnVzdFByZXNzZWQgPVxuICAgICAgUGhhc2VyLklucHV0LktleWJvYXJkLkp1c3REb3duKHRoaXMua2V5cy5qKSB8fFxuICAgICAgUGhhc2VyLklucHV0LktleWJvYXJkLkp1c3REb3duKHRoaXMua2V5cy56KSB8fFxuICAgICAgUGhhc2VyLklucHV0LktleWJvYXJkLkp1c3REb3duKHRoaXMua2V5cy5lbnRlcikgfHxcbiAgICAgIGdwLmF0dGFja0p1c3RQcmVzc2VkO1xuXG4gICAgY29uc3Qgc3BlZWRNdWx0ID0gdGltZSA8IHRoaXMuc3BlZWRCb29zdFVudGlsID8gMS4yNCA6IDEuMDtcbiAgICBjb25zdCBtYXhTcGQgPSBNT1ZFX1NQRUVEICogc3BlZWRNdWx0O1xuXG4gICAgaWYgKGxlZnQgJiYgIXJpZ2h0KSB7XG4gICAgICBib2R5LnNldFZlbG9jaXR5WCgtbWF4U3BkKTtcbiAgICAgIHRoaXMuZmFjaW5nID0gLTE7XG4gICAgICB0aGlzLnBsYXllci5zZXRGbGlwWCh0cnVlKTtcbiAgICB9IGVsc2UgaWYgKHJpZ2h0ICYmICFsZWZ0KSB7XG4gICAgICBib2R5LnNldFZlbG9jaXR5WChtYXhTcGQpO1xuICAgICAgdGhpcy5mYWNpbmcgPSAxO1xuICAgICAgdGhpcy5wbGF5ZXIuc2V0RmxpcFgoZmFsc2UpO1xuICAgIH0gZWxzZSB7XG4gICAgICBib2R5LnNldFZlbG9jaXR5WChib2R5LnZlbG9jaXR5LnggKiAwLjcyKTtcbiAgICAgIGlmIChNYXRoLmFicyhib2R5LnZlbG9jaXR5LngpIDwgMTIpIGJvZHkuc2V0VmVsb2NpdHlYKDApO1xuICAgIH1cblxuICAgIC8vIENveW90ZSB0aW1lICYganVtcCBidWZmZXJpbmdcbiAgICBjb25zdCBvbkdyb3VuZCA9IGJvZHkuYmxvY2tlZC5kb3duIHx8IGJvZHkudG91Y2hpbmcuZG93bjtcbiAgICBpZiAoIW9uR3JvdW5kKSB7XG4gICAgICB0aGlzLnBlYWtGYWxsVnkgPSBNYXRoLm1heCh0aGlzLnBlYWtGYWxsVnksIGJvZHkudmVsb2NpdHkueSk7XG4gICAgfVxuXG4gICAgLy8gVGFjdGlsZSBsYW5kaW5nIGZlZWRiYWNrIChzcXVhc2gtYW5kLXN0cmV0Y2ggKyBwaXhlbCBmb290IGR1c3QgKyBzb2Z0IGxhbmRpbmcgU0ZYKVxuICAgIGlmICghdGhpcy53YXNPbkdyb3VuZCAmJiBvbkdyb3VuZCkge1xuICAgICAgaWYgKHRoaXMucGVha0ZhbGxWeSA+IDkwKSB7XG4gICAgICAgIGNvbnN0IGhlYXZ5ID0gdGhpcy5wZWFrRmFsbFZ5ID4gMzgwO1xuICAgICAgICBjb25zdCB2b2wgPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLnBlYWtGYWxsVnkgLyA3NjAsIDAuMjgsIDAuNTQpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3NmeF9sYW5kJywgdm9sKTtcbiAgICAgICAgdGhpcy5zcGF3bkxhbmRpbmdEdXN0KHRoaXMucGxheWVyLngsIHRoaXMucGxheWVyLnksIGhlYXZ5ID8gOCA6IDUpO1xuICAgICAgICB0aGlzLnBsYXlIZXJvU3F1YXNoKGhlYXZ5ID8gMS4yMiA6IDEuMTUsIGhlYXZ5ID8gMC44IDogMC44Nik7XG4gICAgICB9XG4gICAgICB0aGlzLnBlYWtGYWxsVnkgPSAwO1xuICAgIH1cblxuICAgIGlmIChvbkdyb3VuZCkge1xuICAgICAgdGhpcy5jb3lvdGVUaW1lciA9IENPWU9URV9NUztcbiAgICAgIHRoaXMuY2FuRG91YmxlSnVtcCA9IHRydWU7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuY295b3RlVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLmNveW90ZVRpbWVyIC0gZHQpO1xuICAgIH1cblxuICAgIGlmIChqdW1wSnVzdFByZXNzZWQpIHtcbiAgICAgIHRoaXMuanVtcEJ1ZmZlclRpbWVyID0gSlVNUF9CVUZGRVJfTVM7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuanVtcEJ1ZmZlclRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5qdW1wQnVmZmVyVGltZXIgLSBkdCk7XG4gICAgfVxuXG4gICAgLy8gRXhlY3V0ZSBqdW1wIG9yIGRvdWJsZSBqdW1wIChwcmVzZXJ2aW5nIGV4YWN0IHYzIEpVTVBfVlkgYW5kIERPVUJMRV9KVU1QX1ZZKVxuICAgIGxldCBqdW1wZWRUaGlzRnJhbWUgPSBmYWxzZTtcbiAgICBpZiAodGhpcy5qdW1wQnVmZmVyVGltZXIgPiAwKSB7XG4gICAgICBpZiAodGhpcy5jb3lvdGVUaW1lciA+IDApIHtcbiAgICAgICAgYm9keS5zZXRWZWxvY2l0eVkoSlVNUF9WWSk7XG4gICAgICAgIHRoaXMuY295b3RlVGltZXIgPSAwO1xuICAgICAgICB0aGlzLmp1bXBCdWZmZXJUaW1lciA9IDA7XG4gICAgICAgIGp1bXBlZFRoaXNGcmFtZSA9IHRydWU7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc2Z4X2p1bXAnLCAwLjQ4KTtcbiAgICAgICAgdGhpcy5zcGF3bkJ1cnN0KHRoaXMucGxheWVyLngsIHRoaXMucGxheWVyLnksIDB4ZTBmMmZlLCA1KTtcbiAgICAgICAgdGhpcy5wbGF5SGVyb1NxdWFzaCgwLjg4LCAxLjE0KTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5jYW5Eb3VibGVKdW1wKSB7XG4gICAgICAgIGJvZHkuc2V0VmVsb2NpdHlZKERPVUJMRV9KVU1QX1ZZKTtcbiAgICAgICAgdGhpcy5jYW5Eb3VibGVKdW1wID0gZmFsc2U7XG4gICAgICAgIHRoaXMuanVtcEJ1ZmZlclRpbWVyID0gMDtcbiAgICAgICAganVtcGVkVGhpc0ZyYW1lID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzZnhfZG91YmxlX2p1bXAnLCAwLjUpO1xuICAgICAgICB0aGlzLnNwYXduQnVyc3QodGhpcy5wbGF5ZXIueCwgdGhpcy5wbGF5ZXIueSAtIDYsIDB4MzhiZGY4LCA5KTtcbiAgICAgICAgdGhpcy5wbGF5SGVyb1NxdWFzaCgwLjg4LCAxLjE0KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLndhc09uR3JvdW5kID0gb25Hcm91bmQgJiYgIWp1bXBlZFRoaXNGcmFtZTtcblxuICAgIC8vIFN3b3JkIEF0dGFja1xuICAgIHRoaXMuYXR0YWNrQ29vbGRvd24gPSBNYXRoLm1heCgwLCB0aGlzLmF0dGFja0Nvb2xkb3duIC0gZHQpO1xuICAgIGlmIChhdHRhY2tKdXN0UHJlc3NlZCAmJiAhdGhpcy5pc0F0dGFja2luZyAmJiB0aGlzLmF0dGFja0Nvb2xkb3duIDw9IDApIHtcbiAgICAgIHRoaXMuc3RhcnRTd29yZEF0dGFjaygpO1xuICAgIH1cblxuICAgIGlmICh0aGlzLmlzQXR0YWNraW5nKSB7XG4gICAgICB0aGlzLmF0dGFja1RpbWVyIC09IGR0O1xuICAgICAgdGhpcy51cGRhdGVTd29yZEhpdGJveCh0aW1lKTtcbiAgICAgIGlmICh0aGlzLmF0dGFja1RpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy5pc0F0dGFja2luZyA9IGZhbHNlO1xuICAgICAgICBpZiAodGhpcy5zbGFzaEZ4KSB7XG4gICAgICAgICAgdGhpcy5zbGFzaEZ4LmRlc3Ryb3koKTtcbiAgICAgICAgICB0aGlzLnNsYXNoRnggPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gSW52dWxuZXJhYmlsaXR5IGJsaW5rIGZlZWRiYWNrXG4gICAgaWYgKHRpbWUgPCB0aGlzLmludnVsblVudGlsKSB7XG4gICAgICB0aGlzLnBsYXllci5zZXRBbHBoYShNYXRoLmZsb29yKHRpbWUgLyA3MCkgJSAyID09PSAwID8gMC40NSA6IDEpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnBsYXllci5zZXRBbHBoYSgxKTtcbiAgICB9XG5cbiAgICAvLyBBbmltYXRpb24gc3RhdGUgbWFjaGluZSAoZ3VhcmRlZCBzbyBhdHRhY2sgZmluaXNoZXMgY2xlYW5seSlcbiAgICBpZiAodGhpcy5pc0F0dGFja2luZykge1xuICAgICAgaWYgKHRoaXMucGxheWVyLmFuaW1zLmN1cnJlbnRBbmltPy5rZXkgIT09ICdoZXJvX2F0dGFja19hbmltJykge1xuICAgICAgICB0aGlzLnBsYXllci5wbGF5KCdoZXJvX2F0dGFja19hbmltJywgdHJ1ZSk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICghb25Hcm91bmQpIHtcbiAgICAgIGlmICh0aGlzLnBsYXllci5hbmltcy5jdXJyZW50QW5pbT8ua2V5ICE9PSAnaGVyb19qdW1wX2FuaW0nKSB7XG4gICAgICAgIHRoaXMucGxheWVyLnBsYXkoJ2hlcm9fanVtcF9hbmltJywgdHJ1ZSk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChNYXRoLmFicyhib2R5LnZlbG9jaXR5LngpID4gMjApIHtcbiAgICAgIGlmICh0aGlzLnBsYXllci5hbmltcy5jdXJyZW50QW5pbT8ua2V5ICE9PSAnaGVyb19ydW5fYW5pbScpIHtcbiAgICAgICAgdGhpcy5wbGF5ZXIucGxheSgnaGVyb19ydW5fYW5pbScsIHRydWUpO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICBpZiAodGhpcy5wbGF5ZXIuYW5pbXMuaXNQbGF5aW5nKSB7XG4gICAgICAgIHRoaXMucGxheWVyLmFuaW1zLnN0b3AoKTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnBsYXllci50ZXh0dXJlLmtleSAhPT0gJ2hlcm8nKSB7XG4gICAgICAgIHRoaXMucGxheWVyLnNldFRleHR1cmUoJ2hlcm8nKTtcbiAgICAgICAgdGhpcy5zeW5jSGVyb0JvZHkoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN0YXJ0U3dvcmRBdHRhY2soKTogdm9pZCB7XG4gICAgdGhpcy5pc0F0dGFja2luZyA9IHRydWU7XG4gICAgdGhpcy5hdHRhY2tUaW1lciA9IEFUVEFDS19EVVJBVElPTl9NUztcbiAgICB0aGlzLmF0dGFja0Nvb2xkb3duID0gQVRUQUNLX0NPT0xET1dOX01TO1xuICAgIHRoaXMuYXR0YWNrSGl0SWRzLmNsZWFyKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzZnhfc2xhc2gnLCAwLjQ4KTtcbiAgICB0aGlzLnBsYXllci5wbGF5KCdoZXJvX2F0dGFja19hbmltJywgdHJ1ZSk7XG5cbiAgICBpZiAodGhpcy5zbGFzaEZ4KSB7XG4gICAgICB0aGlzLnNsYXNoRnguZGVzdHJveSgpO1xuICAgIH1cbiAgICB0aGlzLnNsYXNoRnggPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKHRoaXMucGxheWVyLnggKyB0aGlzLmZhY2luZyAqIDI2LCB0aGlzLnBsYXllci55IC0gMjQsICdmeF9zbGFzaCcpXG4gICAgICAuc2V0RmxpcFgodGhpcy5mYWNpbmcgPCAwKVxuICAgICAgLnNldERlcHRoKDEyKVxuICAgICAgLnNldFNjYWxlKDAuOSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVN3b3JkSGl0Ym94KHRpbWU6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGN4ID0gdGhpcy5wbGF5ZXIueCArIHRoaXMuZmFjaW5nICogMzA7XG4gICAgY29uc3QgY3kgPSB0aGlzLnBsYXllci55IC0gMjQ7XG4gICAgaWYgKHRoaXMuc2xhc2hGeCkge1xuICAgICAgdGhpcy5zbGFzaEZ4LnNldFBvc2l0aW9uKGN4LCBjeSkuc2V0RmxpcFgodGhpcy5mYWNpbmcgPCAwKTtcbiAgICB9XG4gICAgY29uc3Qgc2xhc2hSZWN0ID0gbmV3IFBoYXNlci5HZW9tLlJlY3RhbmdsZShjeCAtIDI4LCBjeSAtIDIyLCA1NiwgNDQpO1xuXG4gICAgLy8gQ2hlY2sgZW5lbWllc1xuICAgIGZvciAoY29uc3QgZSBvZiB0aGlzLmVuZW1pZXMpIHtcbiAgICAgIGlmIChlLmRlYWQgfHwgIWUuc3ByaXRlLmFjdGl2ZSB8fCB0aGlzLmF0dGFja0hpdElkcy5oYXMoZSkpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgZWIgPSBlLnNwcml0ZS5ib2R5IGFzIFBoYXNlci5QaHlzaWNzLkFyY2FkZS5Cb2R5O1xuICAgICAgY29uc3QgZVJlY3QgPSBuZXcgUGhhc2VyLkdlb20uUmVjdGFuZ2xlKGViLngsIGViLnksIGViLndpZHRoLCBlYi5oZWlnaHQpO1xuICAgICAgaWYgKFBoYXNlci5HZW9tLkludGVyc2VjdHMuUmVjdGFuZ2xlVG9SZWN0YW5nbGUoc2xhc2hSZWN0LCBlUmVjdCkpIHtcbiAgICAgICAgdGhpcy5hdHRhY2tIaXRJZHMuYWRkKGUpO1xuICAgICAgICB0aGlzLmRhbWFnZUVuZW15KGUsIHRpbWUpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENoZWNrIGFycm93IGNyYXRlcyBmb3IgYm9udXMgY29pbiBwb3BcbiAgICBmb3IgKGNvbnN0IGNoaWxkIG9mIHRoaXMuY3JhdGVzLmdldENoaWxkcmVuKCkpIHtcbiAgICAgIGNvbnN0IGNyID0gY2hpbGQgYXMgUGhhc2VyLlBoeXNpY3MuQXJjYWRlLkltYWdlO1xuICAgICAgaWYgKCFjci5hY3RpdmUgfHwgIWNyLmdldERhdGEoJ2hhc0JvbnVzQ29pbicpKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGNiID0gY3IuYm9keSBhcyBQaGFzZXIuUGh5c2ljcy5BcmNhZGUuU3RhdGljQm9keTtcbiAgICAgIGNvbnN0IGNSZWN0ID0gbmV3IFBoYXNlci5HZW9tLlJlY3RhbmdsZShjYi54LCBjYi55LCBjYi53aWR0aCwgY2IuaGVpZ2h0KTtcbiAgICAgIGlmIChQaGFzZXIuR2VvbS5JbnRlcnNlY3RzLlJlY3RhbmdsZVRvUmVjdGFuZ2xlKHNsYXNoUmVjdCwgY1JlY3QpKSB7XG4gICAgICAgIGNyLnNldERhdGEoJ2hhc0JvbnVzQ29pbicsIGZhbHNlKTtcbiAgICAgICAgdGhpcy5jb2lucyArPSAyO1xuICAgICAgICB0aGlzLnNjb3JlICs9IDIwMDtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzZnhfY29pbicsIDAuNSk7XG4gICAgICAgIHRoaXMuc3Bhd25CdXJzdChjci54LCBjci55IC0gMjgsIDB4ZmFjYzE1LCAxMCk7XG4gICAgICAgIHRoaXMuc2hvd0Zsb2F0aW5nVG9hc3QoY3IueCwgY3IueSAtIDQ0LCAnKzInLCAnI0ZBQ0MxNScsICdjb2luJyk7XG4gICAgICAgIHRoaXMudHdlZW5zLmFkZCh7IHRhcmdldHM6IGNyLCBzY2FsZVk6IDAuMTQsIGR1cmF0aW9uOiA3NSwgeW95bzogdHJ1ZSB9KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRhbWFnZUVuZW15KGU6IEVuZW15RW50aXR5LCB0aW1lOiBudW1iZXIpOiB2b2lkIHtcbiAgICBlLmhwIC09IDE7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzZnhfaGl0JywgMC41NSk7XG4gICAgdGhpcy5zcGF3bkJ1cnN0KGUuc3ByaXRlLngsIGUuc3ByaXRlLnkgLSAxNiwgMHgzOGJkZjgsIDgpO1xuXG4gICAgaWYgKGUuaHAgPD0gMCkge1xuICAgICAgZS5kZWFkID0gdHJ1ZTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gZS5kZWYudHlwZSA9PT0gJ2dvbGVtX3JvY2snID8gMzUwIDogMTUwO1xuICAgICAgdGhpcy5zcGF3bkJ1cnN0KGUuc3ByaXRlLngsIGUuc3ByaXRlLnkgLSAxNiwgMHhmYWNjMTUsIDE0KTtcbiAgICAgIGUuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICB9IGVsc2Uge1xuICAgICAgZS5odXJ0VW50aWwgPSB0aW1lICsgMTYwO1xuICAgICAgZS5zcHJpdGUuc2V0VGludCgweGZmZmZmZikuc2V0VGludE1vZGUoUGhhc2VyLlRpbnRNb2Rlcy5GSUxMKTtcbiAgICAgIGUuc3ByaXRlLnggKz0gdGhpcy5mYWNpbmcgKiAxODtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNoZWNrRW5lbXlDb250YWN0cyh0aW1lOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGltZSA8IHRoaXMuaW52dWxuVW50aWwpIHJldHVybjtcbiAgICBjb25zdCBwYiA9IHRoaXMucGxheWVyLmJvZHkgYXMgUGhhc2VyLlBoeXNpY3MuQXJjYWRlLkJvZHk7XG4gICAgY29uc3QgcFJlY3QgPSBuZXcgUGhhc2VyLkdlb20uUmVjdGFuZ2xlKHBiLngsIHBiLnksIHBiLndpZHRoLCBwYi5oZWlnaHQpO1xuXG4gICAgZm9yIChjb25zdCBlIG9mIHRoaXMuZW5lbWllcykge1xuICAgICAgaWYgKGUuZGVhZCB8fCAhZS5zcHJpdGUuYWN0aXZlKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGViID0gZS5zcHJpdGUuYm9keSBhcyBQaGFzZXIuUGh5c2ljcy5BcmNhZGUuQm9keTtcbiAgICAgIGNvbnN0IGVSZWN0ID0gbmV3IFBoYXNlci5HZW9tLlJlY3RhbmdsZShlYi54LCBlYi55LCBlYi53aWR0aCwgZWIuaGVpZ2h0KTtcbiAgICAgIGlmIChQaGFzZXIuR2VvbS5JbnRlcnNlY3RzLlJlY3RhbmdsZVRvUmVjdGFuZ2xlKHBSZWN0LCBlUmVjdCkpIHtcbiAgICAgICAgdGhpcy5kYW1hZ2VQbGF5ZXIoZS5zcHJpdGUueCwgdGltZSk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZGFtYWdlUGxheWVyKHNvdXJjZVg6IG51bWJlciwgdGltZTogbnVtYmVyKTogdm9pZCB7XG4gICAgLy8gRW5lbXkgY29udGFjdCBkYW1hZ2UgaXMgY29uc2lzdGVudGx5IDEgaGVhcnRcbiAgICB0aGlzLmxpdmVzIC09IDE7XG4gICAgdGhpcy5pbnZ1bG5VbnRpbCA9IHRpbWUgKyBJTlZVTE5fTVM7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzZnhfaHVydCcsIDAuNTgpO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDE1MCwgMC4wMDgpO1xuICAgIHRoaXMuc3Bhd25CdXJzdCh0aGlzLnBsYXllci54LCB0aGlzLnBsYXllci55IC0gMjAsIDB4ZjQzZjVlLCAxMCk7XG5cbiAgICBjb25zdCBwYiA9IHRoaXMucGxheWVyLmJvZHkgYXMgUGhhc2VyLlBoeXNpY3MuQXJjYWRlLkJvZHk7XG4gICAgY29uc3Qga25vY2tEaXIgPSB0aGlzLnBsYXllci54IDwgc291cmNlWCA/IC0xIDogMTtcbiAgICBwYi5zZXRWZWxvY2l0eShrbm9ja0RpciAqIDIxMCwgLTMyMCk7XG5cbiAgICBpZiAodGhpcy5saXZlcyA8PSAwKSB7XG4gICAgICB0aGlzLmRlYXRocyArPSAxO1xuICAgICAgdGhpcy5yZXNwYXduQXRDaGVja3BvaW50KHRydWUpO1xuICAgIH1cbiAgICB0aGlzLmVtaXRTdGF0ZVVwZGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjaGVja1JpdmVySGF6YXJkKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnBsYXllci55ID49IFdPUkxEX0ggLSAyMikge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzZnhfaHVydCcsIDAuNTIpO1xuICAgICAgdGhpcy5kZWF0aHMgKz0gMTtcbiAgICAgIHRoaXMubGl2ZXMgLT0gMTtcbiAgICAgIGNvbnN0IHJlc3RvcmVGdWxsID0gdGhpcy5saXZlcyA8PSAwO1xuICAgICAgdGhpcy5yZXNwYXduQXRDaGVja3BvaW50KHJlc3RvcmVGdWxsKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlc3Bhd25BdENoZWNrcG9pbnQocmVzdG9yZUZ1bGxIZWFydHMgPSB0cnVlKTogdm9pZCB7XG4gICAgaWYgKHJlc3RvcmVGdWxsSGVhcnRzKSB7XG4gICAgICB0aGlzLmxpdmVzID0gTUFYX0xJVkVTO1xuICAgIH1cbiAgICB0aGlzLnBsYXllci5zZXRQb3NpdGlvbih0aGlzLnJlc3Bhd25Qb3MueCwgdGhpcy5yZXNwYXduUG9zLnkgLSAxNik7XG4gICAgY29uc3QgcGIgPSB0aGlzLnBsYXllci5ib2R5IGFzIFBoYXNlci5QaHlzaWNzLkFyY2FkZS5Cb2R5O1xuICAgIHBiLnNldFZlbG9jaXR5KDAsIDApO1xuICAgIHRoaXMuaW52dWxuVW50aWwgPSB0aGlzLnRpbWUubm93ICsgOTAwO1xuICAgIHRoaXMuY2FuRG91YmxlSnVtcCA9IHRydWU7XG4gICAgdGhpcy53YXNPbkdyb3VuZCA9IGZhbHNlO1xuICAgIHRoaXMucGVha0ZhbGxWeSA9IDA7XG4gICAgdGhpcy5zcGF3bkJ1cnN0KHRoaXMucGxheWVyLngsIHRoaXMucGxheWVyLnkgLSAyMCwgMHgyMmQzZWUsIDE0KTtcbiAgICB0aGlzLnNob3dGbG9hdGluZ1RvYXN0KHRoaXMucGxheWVyLngsIHRoaXMucGxheWVyLnkgLSA1NCwgJ1x1OTFDRFx1NzUxRicsICcjMzhCREY4JywgJ2JhZGdlX2NoZWNrcG9pbnRfYWN0aXZlJyk7XG4gICAgdGhpcy5lbWl0U3RhdGVVcGRhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgY2hlY2tDaGVja3BvaW50cygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGNwIG9mIHRoaXMuY2hlY2twb2ludHMpIHtcbiAgICAgIGlmIChjcC5hY3RpdmF0ZWQpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgZGlzdCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4odGhpcy5wbGF5ZXIueCwgdGhpcy5wbGF5ZXIueSwgY3AueCwgY3AueSk7XG4gICAgICBpZiAoZGlzdCA8IDU2KSB7XG4gICAgICAgIGNwLmFjdGl2YXRlZCA9IHRydWU7XG4gICAgICAgIGNwLnNwcml0ZS5zZXRBbHBoYSgxKTtcbiAgICAgICAgY3AuYmFkZ2Uuc2V0VGV4dHVyZSgnYmFkZ2VfY2hlY2twb2ludF9hY3RpdmUnKS5zZXRTY2FsZSgwLjkpO1xuICAgICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICAgIHRhcmdldHM6IGNwLmJhZGdlLFxuICAgICAgICAgIHNjYWxlOiAxLjIsXG4gICAgICAgICAgZHVyYXRpb246IDE4MCxcbiAgICAgICAgICB5b3lvOiB0cnVlLFxuICAgICAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgICAgICB9KTtcbiAgICAgICAgdGhpcy5jdXJyZW50Q2hlY2twb2ludElkID0gY3AuaWQ7XG4gICAgICAgIHRoaXMuY3VycmVudFRpZXJOYW1lID0gY3AudGllck5hbWU7XG4gICAgICAgIHRoaXMucmVzcGF3blBvcyA9IHsgeDogY3AueCwgeTogY3AueSB9O1xuICAgICAgICB0aGlzLmxpdmVzID0gTUFYX0xJVkVTO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3NmeF9jaGVja3BvaW50JywgMC41OCk7XG4gICAgICAgIHRoaXMuc3Bhd25CdXJzdChjcC54LCBjcC55IC0gMzYsIDB4NGFkZTgwLCAxNCk7XG4gICAgICAgIHRoaXMuc2hvd0Zsb2F0aW5nVG9hc3QoY3AueCwgY3AueSAtIDc0LCAnXHU1QjU4XHU2ODYzJywgJyM0QURFODAnLCAnYmFkZ2VfY2hlY2twb2ludF9hY3RpdmUnKTtcbiAgICAgICAgdGhpcy5lbWl0U3RhdGVVcGRhdGUoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJWaWN0b3J5KCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ3ZpY3RvcnknO1xuICAgIHNldFRvdWNoR2FtZXBhZEFjdGl2ZShmYWxzZSk7XG4gICAgY29uc3QgcGIgPSB0aGlzLnBsYXllci5ib2R5IGFzIFBoYXNlci5QaHlzaWNzLkFyY2FkZS5Cb2R5O1xuICAgIHBiLnNldFZlbG9jaXR5KDAsIDApO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc2Z4X3ZpY3RvcnknLCAwLjY1KTtcbiAgICB0aGlzLnNwYXduQnVyc3QoU1VNTUlUX1BPUy54LCBTVU1NSVRfUE9TLnkgLSA1NCwgMHhmZGUwNDcsIDI2KTtcblxuICAgIGNvbnN0IG5ld0Jlc3RUaW1lID1cbiAgICAgIHRoaXMucmVjb3JkLmJlc3RUaW1lTXMgPT09IG51bGxcbiAgICAgICAgPyBNYXRoLnJvdW5kKHRoaXMuZWxhcHNlZE1zKVxuICAgICAgICA6IE1hdGgubWluKHRoaXMucmVjb3JkLmJlc3RUaW1lTXMsIE1hdGgucm91bmQodGhpcy5lbGFwc2VkTXMpKTtcbiAgICB0aGlzLnJlY29yZCA9IHtcbiAgICAgIGJlc3RUaW1lTXM6IG5ld0Jlc3RUaW1lLFxuICAgICAgYmVzdENvaW5zOiBNYXRoLm1heCh0aGlzLnJlY29yZC5iZXN0Q29pbnMsIHRoaXMuY29pbnMpLFxuICAgICAgc3VtbWl0c1JlYWNoZWQ6IHRoaXMucmVjb3JkLnN1bW1pdHNSZWFjaGVkICsgMSxcbiAgICB9O1xuICAgIHNhdmVMaWZldGltZVJlY29yZCh0aGlzLnJlY29yZCk7XG4gICAgdGhpcy5lbWl0U3RhdGVVcGRhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgcGxheUhlcm9TcXVhc2gobXVsdFg6IG51bWJlciwgbXVsdFk6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5wbGF5ZXIpIHJldHVybjtcbiAgICBpZiAodGhpcy5zcXVhc2hUd2Vlbikge1xuICAgICAgdGhpcy5zcXVhc2hUd2Vlbi5zdG9wKCk7XG4gICAgICB0aGlzLnNxdWFzaFR3ZWVuID0gbnVsbDtcbiAgICB9XG4gICAgdGhpcy5wbGF5ZXIuc2V0U2NhbGUoSEVST19TQ0FMRSAqIG11bHRYLCBIRVJPX1NDQUxFICogbXVsdFkpO1xuICAgIHRoaXMuc3F1YXNoVHdlZW4gPSB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdGhpcy5wbGF5ZXIsXG4gICAgICBzY2FsZVg6IEhFUk9fU0NBTEUsXG4gICAgICBzY2FsZVk6IEhFUk9fU0NBTEUsXG4gICAgICBkdXJhdGlvbjogMTA1LFxuICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuc3F1YXNoVHdlZW4gPSBudWxsO1xuICAgICAgfSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25MYW5kaW5nRHVzdCh4OiBudW1iZXIsIHk6IG51bWJlciwgY291bnQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3Qgc2lkZSA9IGkgJSAyID09PSAwID8gLTEgOiAxO1xuICAgICAgY29uc3QgdGludCA9IGkgJSAzID09PSAwID8gMHhmZWYzYzcgOiAweGUyZThmMDtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoeCArIHNpZGUgKiAoNCArIE1hdGgucmFuZG9tKCkgKiA2KSwgeSAtIDIsICdmeF9waXhlbCcpXG4gICAgICAgIC5zZXRUaW50KHRpbnQpXG4gICAgICAgIC5zZXRTY2FsZSgwLjc1ICsgTWF0aC5yYW5kb20oKSAqIDAuMzUpXG4gICAgICAgIC5zZXREZXB0aCgxNCk7XG4gICAgICBjb25zdCBkeCA9IHNpZGUgKiAoMTIgKyBNYXRoLnJhbmRvbSgpICogMTgpO1xuICAgICAgY29uc3QgZHkgPSAtKDQgKyBNYXRoLnJhbmRvbSgpICogMTApO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogcCxcbiAgICAgICAgeDogcC54ICsgZHgsXG4gICAgICAgIHk6IHAueSArIGR5LFxuICAgICAgICBhbHBoYTogMCxcbiAgICAgICAgc2NhbGU6IDAuMTUsXG4gICAgICAgIGR1cmF0aW9uOiAyMTAgKyBNYXRoLnJhbmRvbSgpICogMTEwLFxuICAgICAgICBlYXNlOiAnUXVhZC5lYXNlT3V0JyxcbiAgICAgICAgb25Db21wbGV0ZTogKCkgPT4gcC5kZXN0cm95KCksXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduQnVyc3QoeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvbG9yOiBudW1iZXIsIGNvdW50OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLmFkZC5pbWFnZSh4LCB5LCAnZnhfcGl4ZWwnKS5zZXRUaW50KGNvbG9yKS5zZXREZXB0aCgxNSk7XG4gICAgICBjb25zdCBhbmdsZSA9IChNYXRoLlBJICogMiAqIGkpIC8gY291bnQgKyBNYXRoLnJhbmRvbSgpICogMC41O1xuICAgICAgY29uc3QgZGlzdCA9IDE2ICsgTWF0aC5yYW5kb20oKSAqIDI4O1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogcCxcbiAgICAgICAgeDogeCArIE1hdGguY29zKGFuZ2xlKSAqIGRpc3QsXG4gICAgICAgIHk6IHkgKyBNYXRoLnNpbihhbmdsZSkgKiBkaXN0IC0gNixcbiAgICAgICAgYWxwaGE6IDAsXG4gICAgICAgIHNjYWxlOiAwLjIsXG4gICAgICAgIGR1cmF0aW9uOiAyNjAgKyBNYXRoLnJhbmRvbSgpICogMTQwLFxuICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiBwLmRlc3Ryb3koKSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2hvd0Zsb2F0aW5nVG9hc3QoXG4gICAgeDogbnVtYmVyLFxuICAgIHk6IG51bWJlcixcbiAgICBsYWJlbDogc3RyaW5nLFxuICAgIGNvbG9yOiBzdHJpbmcsXG4gICAgaWNvbktleT86IHN0cmluZyxcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgY29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKHgsIHkpLnNldERlcHRoKDIwKTtcbiAgICBjb25zdCB0eHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoaWNvbktleSA/IDEwIDogMCwgMCwgbGFiZWwsIHtcbiAgICAgICAgZm9udEZhbWlseTogXCInU2lsa3NjcmVlbicsICdOb3RvIFNhbnMgQ0pLIFNDJywgJ1BpbmdGYW5nIFNDJywgJ01pY3Jvc29mdCBZYUhlaScsIHNhbnMtc2VyaWZcIixcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBzdHJva2U6ICcjMTQxRTM2JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oaWNvbktleSA/IDAgOiAwLjUsIDAuNSk7XG5cbiAgICBpZiAoaWNvbktleSAmJiB0aGlzLnRleHR1cmVzLmV4aXN0cyhpY29uS2V5KSkge1xuICAgICAgY29uc3QgaWNvbiA9IHRoaXMuYWRkLmltYWdlKC0yLCAwLCBpY29uS2V5KS5zZXRPcmlnaW4oMSwgMC41KTtcbiAgICAgIGNvbnN0IGZ3ID0gaWNvbi53aWR0aCB8fCAzMjtcbiAgICAgIGljb24uc2V0U2NhbGUoZncgPj0gMTI4ID8gMTggLyBmdyA6IDAuNjUpO1xuICAgICAgY29udGFpbmVyLmFkZChbaWNvbiwgdHh0XSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnRhaW5lci5hZGQodHh0KTtcbiAgICB9XG5cbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogY29udGFpbmVyLFxuICAgICAgeTogeSAtIDMwLFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBkdXJhdGlvbjogOTUwLFxuICAgICAgZWFzZTogJ0N1YmljLmVhc2VPdXQnLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4gY29udGFpbmVyLmRlc3Ryb3koKSxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRTdGF0ZVNuYXBzaG90KCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICBjb25zdCBwYiA9IHRoaXMucGxheWVyPy5ib2R5IGFzIFBoYXNlci5QaHlzaWNzLkFyY2FkZS5Cb2R5IHwgdW5kZWZpbmVkO1xuICAgIGNvbnN0IHRvdGFsQ2xpbWIgPSBTVEFSVF9QT1MueSAtIFNVTU1JVF9QT1MueTtcbiAgICBjb25zdCBhbHQgPSBQaGFzZXIuTWF0aC5DbGFtcChcbiAgICAgIE1hdGgucm91bmQoKChTVEFSVF9QT1MueSAtICh0aGlzLnBsYXllcj8ueSA/PyBTVEFSVF9QT1MueSkpIC8gdG90YWxDbGltYikgKiAxMDApLFxuICAgICAgMCxcbiAgICAgIDEwMCxcbiAgICApO1xuICAgIGNvbnN0IGNoZWNrcG9pbnRNaWxlc3RvbmVzID0gdGhpcy5jaGVja3BvaW50cy5tYXAoKGNwKSA9PiAoe1xuICAgICAgaWQ6IGNwLmlkLFxuICAgICAgcGVyY2VudDogUGhhc2VyLk1hdGguQ2xhbXAoTWF0aC5yb3VuZCgoKFNUQVJUX1BPUy55IC0gY3AueSkgLyB0b3RhbENsaW1iKSAqIDEwMCksIDAsIDEwMCksXG4gICAgICBhY3RpdmF0ZWQ6IGNwLmFjdGl2YXRlZCxcbiAgICB9KSk7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGNvaW5zOiB0aGlzLmNvaW5zLFxuICAgICAgc2FwcGhpcmVzOiB0aGlzLnNhcHBoaXJlcyxcbiAgICAgIHN0YXJzOiB0aGlzLnN0YXJzLFxuICAgICAgbGl2ZXM6IHRoaXMubGl2ZXMsXG4gICAgICBtYXhMaXZlczogTUFYX0xJVkVTLFxuICAgICAgZGVhdGhzOiB0aGlzLmRlYXRocyxcbiAgICAgIGVsYXBzZWRNczogTWF0aC5yb3VuZCh0aGlzLmVsYXBzZWRNcyksXG4gICAgICBhbHRpdHVkZVBlcmNlbnQ6IGFsdCxcbiAgICAgIGNoZWNrcG9pbnRNaWxlc3RvbmVzLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHg6IE1hdGgucm91bmQodGhpcy5wbGF5ZXI/LnggPz8gU1RBUlRfUE9TLngpLFxuICAgICAgICB5OiBNYXRoLnJvdW5kKHRoaXMucGxheWVyPy55ID8/IFNUQVJUX1BPUy55KSxcbiAgICAgICAgdng6IE1hdGgucm91bmQocGI/LnZlbG9jaXR5LnggPz8gMCksXG4gICAgICAgIHZ5OiBNYXRoLnJvdW5kKHBiPy52ZWxvY2l0eS55ID8/IDApLFxuICAgICAgICBvbkdyb3VuZDogQm9vbGVhbihwYj8uYmxvY2tlZC5kb3duIHx8IHBiPy50b3VjaGluZy5kb3duKSxcbiAgICAgICAgZmFjaW5nOiB0aGlzLmZhY2luZyxcbiAgICAgICAgY2FuRG91YmxlSnVtcDogdGhpcy5jYW5Eb3VibGVKdW1wLFxuICAgICAgICBpc0F0dGFja2luZzogdGhpcy5pc0F0dGFja2luZyxcbiAgICAgICAgY2hlY2twb2ludElkOiB0aGlzLmN1cnJlbnRDaGVja3BvaW50SWQsXG4gICAgICAgIHRpZXJOYW1lOiB0aGlzLmN1cnJlbnRUaWVyTmFtZSxcbiAgICAgIH0sXG4gICAgICBiZXN0VGltZU1zOiB0aGlzLnJlY29yZC5iZXN0VGltZU1zLFxuICAgICAgYmVzdENvaW5zOiB0aGlzLnJlY29yZC5iZXN0Q29pbnMsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgZW1pdFN0YXRlVXBkYXRlKCk6IHZvaWQge1xuICAgIGNvbnN0IHNuYXAgPSB0aGlzLmdldFN0YXRlU25hcHNob3QoKTtcbiAgICBpZiAod2luZG93LmdhbWUpIHtcbiAgICAgIHdpbmRvdy5nYW1lLnN0YXRlID0gc25hcDtcbiAgICB9XG4gICAgdGhpcy5ldmVudHMuZW1pdCgnc3RhdGUtY2hhbmdlZCcsIHNuYXApO1xuICB9XG5cbiAgcHJpdmF0ZSByZWdpc3RlcldpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICBjb25zdCBzY2VuZSA9IHRoaXM7XG4gICAgd2luZG93LmdhbWUgPSB7XG4gICAgICBzdGF0ZTogdGhpcy5nZXRTdGF0ZVNuYXBzaG90KCksXG4gICAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgc2NlbmUucGh5c2ljcy53b3JsZC5zdGVwKDEgLyA2MCk7XG4gICAgICAgICAgc2NlbmUudXBkYXRlKHNjZW5lLnRpbWUubm93ICsgaSAqIDE2LjY3LCAxNi42Nyk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgICBwYXVzZSgpIHtcbiAgICAgICAgc2NlbmUucGF1c2VkID0gdHJ1ZTtcbiAgICAgICAgc2NlbmUucGh5c2ljcy53b3JsZC5wYXVzZSgpO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZSgpIHtcbiAgICAgICAgc2NlbmUucGF1c2VkID0gZmFsc2U7XG4gICAgICAgIHNjZW5lLnBoeXNpY3Mud29ybGQucmVzdW1lKCk7XG4gICAgICB9LFxuICAgICAgc3RhcnRHYW1lKCkge1xuICAgICAgICBzY2VuZS5zdGFydFJ1bigpO1xuICAgICAgfSxcbiAgICAgIHJlc3RhcnRHYW1lKCkge1xuICAgICAgICBzY2VuZS5yZXN0YXJ0UnVuKCk7XG4gICAgICB9LFxuICAgICAgdGVsZXBvcnRUb1N1bW1pdCgpIHtcbiAgICAgICAgaWYgKHNjZW5lLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSBzY2VuZS5zdGFydFJ1bigpO1xuICAgICAgICBzY2VuZS5wbGF5ZXIuc2V0UG9zaXRpb24oU1VNTUlUX1BPUy54LCBTVU1NSVRfUE9TLnkgLSAyNCk7XG4gICAgICB9LFxuICAgICAgdGVsZXBvcnRUb01pbmUoKSB7XG4gICAgICAgIGlmIChzY2VuZS5zY3JlZW4gIT09ICdwbGF5aW5nJykgc2NlbmUuc3RhcnRSdW4oKTtcbiAgICAgICAgc2NlbmUucGxheWVyLnNldFBvc2l0aW9uKE9MRF9TVU1NSVRfUE9TLngsIE9MRF9TVU1NSVRfUE9TLnkgLSAyNCk7XG4gICAgICB9LFxuICAgIH07XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5cbmV4cG9ydCB0eXBlIFNmeEtleSA9XG4gIHwgJ3NmeF9qdW1wJ1xuICB8ICdzZnhfZG91YmxlX2p1bXAnXG4gIHwgJ3NmeF9sYW5kJ1xuICB8ICdzZnhfc2xhc2gnXG4gIHwgJ3NmeF9oaXQnXG4gIHwgJ3NmeF9jb2luJ1xuICB8ICdzZnhfZ2VtJ1xuICB8ICdzZnhfaGVhbCdcbiAgfCAnc2Z4X2h1cnQnXG4gIHwgJ3NmeF9zcHJpbmcnXG4gIHwgJ3NmeF9jaGVja3BvaW50J1xuICB8ICdzZnhfdmljdG9yeSc7XG5cbmV4cG9ydCBjbGFzcyBBdWRpb01hbmFnZXIge1xuICBwcml2YXRlIHNjZW5lOiBQaGFzZXIuU2NlbmU7XG4gIHByaXZhdGUgYmdtOiBQaGFzZXIuU291bmQuQmFzZVNvdW5kIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgdW5sb2NrZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBtdXRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKHNjZW5lOiBQaGFzZXIuU2NlbmUpIHtcbiAgICB0aGlzLnNjZW5lID0gc2NlbmU7XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudW5sb2NrZWQpIHtcbiAgICAgIGlmICh0aGlzLmJnbSAmJiAhdGhpcy5iZ20uaXNQbGF5aW5nICYmICF0aGlzLm11dGVkKSB7XG4gICAgICAgIHRoaXMuYmdtLnBsYXkoKTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy51bmxvY2tlZCA9IHRydWU7XG5cbiAgICBjb25zdCBzb3VuZE1nciA9IHRoaXMuc2NlbmUuc291bmQ7XG4gICAgaWYgKHNvdW5kTWdyLmxvY2tlZCkge1xuICAgICAgc291bmRNZ3Iub25jZShQaGFzZXIuU291bmQuRXZlbnRzLlVOTE9DS0VELCAoKSA9PiB7XG4gICAgICAgIHRoaXMuc3RhcnRCZ21JbnRlcm5hbCgpO1xuICAgICAgfSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc3RhcnRCZ21JbnRlcm5hbCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3RhcnRCZ21JbnRlcm5hbCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tdXRlZCkgcmV0dXJuO1xuICAgIGlmICghdGhpcy5zY2VuZS5jYWNoZS5hdWRpby5leGlzdHMoJ2JnbV9hZHZlbnR1cmUnKSkgcmV0dXJuO1xuICAgIGlmICghdGhpcy5iZ20pIHtcbiAgICAgIHRoaXMuYmdtID0gdGhpcy5zY2VuZS5zb3VuZC5hZGQoJ2JnbV9hZHZlbnR1cmUnLCB7XG4gICAgICAgIGxvb3A6IHRydWUsXG4gICAgICAgIHZvbHVtZTogMC4zNCxcbiAgICAgIH0pO1xuICAgIH1cbiAgICBpZiAoIXRoaXMuYmdtLmlzUGxheWluZykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgdGhpcy5iZ20ucGxheSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIC8vIElnbm9yZSBhdXRvcGxheSByZWplY3Rpb24gYmVmb3JlIHVzZXIgZ2VzdHVyZVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5U2Z4KGtleTogU2Z4S2V5LCB2b2x1bWUgPSAwLjUyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMubXV0ZWQpIHJldHVybjtcbiAgICBpZiAoIXRoaXMuc2NlbmUuY2FjaGUuYXVkaW8uZXhpc3RzKGtleSkpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgdGhpcy5zY2VuZS5zb3VuZC5wbGF5KGtleSwgeyB2b2x1bWUgfSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgaWYgYXVkaW8gY29udGV4dCBub3QgeWV0IHVubG9ja2VkXG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5tdXRlZCA9ICF0aGlzLm11dGVkO1xuICAgIHRoaXMuc2NlbmUuc291bmQubXV0ZSA9IHRoaXMubXV0ZWQ7XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyBkZXN0cm95KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmJnbSkge1xuICAgICAgdGhpcy5iZ20uc3RvcCgpO1xuICAgICAgdGhpcy5iZ20uZGVzdHJveSgpO1xuICAgICAgdGhpcy5iZ20gPSBudWxsO1xuICAgIH1cbiAgfVxufVxuIiwgImV4cG9ydCBpbnRlcmZhY2UgUGxhdGZvcm1EZWYge1xuICB4OiBudW1iZXI7IC8vIGxlZnQgWCBpbiBwaXhlbHMgKG11bHRpcGxlcyBvZiAzMilcbiAgeTogbnVtYmVyOyAvLyB0b3AgWSBpbiBwaXhlbHMgKG11bHRpcGxlcyBvZiAzMilcbiAgdzogbnVtYmVyOyAvLyB3aWR0aCBpbiBwaXhlbHMgKG11bHRpcGxlcyBvZiAzMilcbiAgaDogbnVtYmVyOyAvLyBoZWlnaHQgaW4gcGl4ZWxzIChtdWx0aXBsZXMgb2YgMzIpXG4gIHN0eWxlOiAnZ3Jhc3MnIHwgJ3J1aW4nIHwgJ2JyaWRnZScgfCAnbWluZSc7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgRW5lbXlEZWYge1xuICB0eXBlOiAnc2xpbWVfcmVkJyB8ICdzbGltZV9vcmFuZ2UnIHwgJ2JhdF9wdXJwbGUnIHwgJ2dvbGVtX3JvY2snIHwgJ3dpc3Bfc2hhZG93JztcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIG1pblg6IG51bWJlcjtcbiAgbWF4WDogbnVtYmVyO1xuICBzcGVlZD86IG51bWJlcjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBDb2xsZWN0aWJsZURlZiB7XG4gIHR5cGU6ICdjb2luJyB8ICdzYXBwaGlyZScgfCAnaGVhcnQnIHwgJ3N0YXInIHwgJ211c2hyb29tJyB8ICdwb3Rpb24nO1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBTcHJpbmdEZWYge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgcG93ZXI/OiBudW1iZXI7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgQ3JhdGVEZWYge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgYm91bmNlUG93ZXI/OiBudW1iZXI7XG4gIGhhc0JvbnVzQ29pbj86IGJvb2xlYW47XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgUHVsbGV5TGlmdERlZiB7XG4gIHg6IG51bWJlcjtcbiAgdG9wWTogbnVtYmVyO1xuICBib3R0b21ZOiBudW1iZXI7XG4gIHNwZWVkOiBudW1iZXI7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgTWluZWNhcnREZWYge1xuICBtaW5YOiBudW1iZXI7XG4gIG1heFg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICBzcGVlZDogbnVtYmVyO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIENoZWNrcG9pbnREZWYge1xuICBpZDogbnVtYmVyO1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdGllck5hbWU6IHN0cmluZztcbn1cblxuZXhwb3J0IGludGVyZmFjZSBXYXRlcmZhbGxEZWYge1xuICB4OiBudW1iZXI7XG4gIHRvcFk6IG51bWJlcjtcbiAgYm90dG9tWTogbnVtYmVyO1xuICB3aWR0aDogbnVtYmVyO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIExhbnRlcm5EZWYge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbn1cblxuLy8gU2hpZnQgYWxsIG9yaWdpbmFsIHYzIFRpZXJzIDEtNSBkb3dud2FyZCBieSBZX1NISUZUICg5NjBweCA9IDMwICogMzJweClcbi8vIHNvIHRoZWlyIGV4YWN0IHJlbGF0aXZlIGp1bXAgaGVpZ2h0cywgcGxhdGZvcm0gc3BhY2luZ3MsIGFuZCA+PSAxMjhweCBjbGVhcmFuY2VzXG4vLyBhcmUgMTAwJSBwcmVzZXJ2ZWQgd2hpbGUgYWRkaW5nIFRpZXIgNiAoXHU5QUQ4XHU3QTdBXHU2Njc2XHU3N0ZGXHU2RDFFXHU0RTBFXHU3QTdBXHU0RTJEXHU5NEMxXHU5MDUzKSBhYm92ZSB0aGUgb3JpZ2luYWwgc3VtbWl0LlxuZXhwb3J0IGNvbnN0IFlfU0hJRlQgPSA5NjA7XG5cbmV4cG9ydCBjb25zdCBXT1JMRF9XID0gMTQ0MDtcbmV4cG9ydCBjb25zdCBXT1JMRF9IID0gMjY4OCArIFlfU0hJRlQ7IC8vIDM2NDhcbmV4cG9ydCBjb25zdCBTVEFSVF9QT1MgPSB7IHg6IDE3NiwgeTogMjQ2MCArIFlfU0hJRlQgfTsgLy8geSA9IDM0MjBcbmV4cG9ydCBjb25zdCBPTERfU1VNTUlUX1BPUyA9IHsgeDogNzIwLCB5OiAyNTYgKyBZX1NISUZUIH07IC8vIHkgPSAxMjE2IChHYXRld2F5IHRvIFNreSBNaW5lKVxuZXhwb3J0IGNvbnN0IFNVTU1JVF9QT1MgPSB7IHg6IDcyMCwgeTogMjU2IH07IC8vIFRydWUgRmluYWwgQ2xvdWQtU3VtbWl0IFNocmluZSFcblxuLy8gNi1UaWVyIHZlcnRpY2FsIG1vdW50YWluIGNsaW1iIGF1ZGl0ZWQgZm9yOlxuLy8gLSBFdmVyeSBjbGltYmluZyBzdGVwIDw9IDE2MHB4IHZlcnRpY2FsIChjb21mb3J0YWJseSB3aXRoaW4gMjI4cHgganVtcCtkb3VibGUtanVtcCByZWFjaClcbi8vIC0gRXZlcnkgb3ZlcmxhcHBpbmcgcGxhdGZvcm0gaGFzID49IDEyOHB4IG92ZXJoZWFkIGNsZWFyYW5jZSAoPiAyLjR4IGhlcm8gdmlzdWFsIGhlaWdodClcbi8vIC0gWmVybyBzcHJpbmdzLCBjcmF0ZXMsIG9yIGxhdW5jaCBsZWRnZXMgYmxvY2tlZCBieSBsb3cgY2VpbGluZ3NcbmV4cG9ydCBjb25zdCBQTEFURk9STVM6IFBsYXRmb3JtRGVmW10gPSBbXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAgLy8gVElFUiAxOiBcdTVDNzFcdTgxMUFcdTZFQUFcdThDMzdcdTRFMEVcdTk0QzFcdTUzMjBcdTg0MjVcdTU3MzAgKHYzIHkgPSAyNTYwLi4yMjQwIC0+IHNoaWZ0ZWQgKzk2MClcbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuICAvLyBQMDA6IFN0YXJ0aW5nIGxlZnQgbW9zc3kgY2xpZmZcbiAgeyB4OiAwLCB5OiAyNTI4ICsgWV9TSElGVCwgdzogMzg0LCBoOiAxNjAsIHN0eWxlOiAnZ3Jhc3MnIH0sXG4gIC8vIFAwMS1QMDI6IFN0ZXBwaW5nIHN0b25lIGlzbGFuZHMgYWNyb3NzIHRoZSBiYXNlIHJpdmVyXG4gIHsgeDogNDQ4LCB5OiAyNTYwICsgWV9TSElGVCwgdzogOTYsIGg6IDEyOCwgc3R5bGU6ICdncmFzcycgfSxcbiAgeyB4OiA2MDgsIHk6IDI1MjggKyBZX1NISUZULCB3OiAxMjgsIGg6IDE2MCwgc3R5bGU6ICdncmFzcycgfSxcbiAgLy8gUDAzOiBSaWdodCBsb3dlciBjbGlmZjogQmxhY2tzbWl0aCBGb3JnZSBDYW1wISAoZW5kcyBhdCAxMTg0IHNvIFAwNCBoYXMgemVybyBvdmVyaGFuZylcbiAgeyB4OiA4MDAsIHk6IDI0OTYgKyBZX1NISUZULCB3OiAzODQsIGg6IDE5Miwgc3R5bGU6ICdncmFzcycgfSxcbiAgLy8gUDA0OiBTdGVwIHVwIG9uIGZhciByaWdodCBiZXNpZGUgYmxhY2tzbWl0aCBjYW1wIChkeT0xMTIgZnJvbSBQMDMsIHplcm8gb3ZlcmhhbmcpXG4gIHsgeDogMTIxNiwgeTogMjM4NCArIFlfU0hJRlQsIHc6IDIyNCwgaDogMzIsIHN0eWxlOiAnZ3Jhc3MnIH0sXG4gIC8vIFAwNTogTWlkLXJpZ2h0IHRlcnJhY2UgYWJvdmUgYmxhY2tzbWl0aCByb29mIChkeT0xMTIgZnJvbSBQMDQsIDE5MnB4IGNsZWFyYW5jZSBvdmVyIFAwMylcbiAgeyB4OiA4MzIsIHk6IDIyNzIgKyBZX1NISUZULCB3OiAzMjAsIGg6IDMyLCBzdHlsZTogJ2dyYXNzJyB9LFxuICAvLyBQMDY6IExlZnQgY2xpZmYgYWJvdmUgc3RhcnRpbmcgdmFsbGV5ICgxMjhweCBjbGVhcmFuY2Ugb3ZlciBQMDAsIGNsZWFyIGxhdW5jaCBhdCB4PTI4OC4uMzg0KVxuICB7IHg6IDAsIHk6IDIzNjggKyBZX1NISUZULCB3OiAyNTYsIGg6IDMyLCBzdHlsZTogJ2dyYXNzJyB9LFxuICAvLyBQMDc6IE1pZC1sZWZ0IHN0ZXBwaW5nIHRlcnJhY2UgKGR5PTEyOCBmcm9tIFAwNiwgMTQ2cHggY2xlYXJhbmNlIHVuZGVyIFJvcGUgQnJpZGdlKVxuICB7IHg6IDM1MiwgeTogMjI0MCArIFlfU0hJRlQsIHc6IDIyNCwgaDogMzIsIHN0eWxlOiAnZ3Jhc3MnIH0sXG5cbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuICAvLyBUSUVSIDI6IFx1NTQwQVx1Njg2NVx1NEUwRVx1NEUyRFx1NTkyRVx1NTkyN1x1NzAxMVx1NUUwMyAodjMgeSA9IDIxNDQuLjE3MjggLT4gc2hpZnRlZCArOTYwKVxuICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gIC8vIFAwODogTGVmdCBBcHBsZSBUcmVlIGNsaWZmICgyNTZweCBjbGVhcmFuY2Ugb3ZlciBQMDYpXG4gIHsgeDogMCwgeTogMjA4MCArIFlfU0hJRlQsIHc6IDMyMCwgaDogMzIsIHN0eWxlOiAnZ3Jhc3MnIH0sXG4gIC8vIFAwOTogSWNvbmljIFN1c3BlbnNpb24gUm9wZSBCcmlkZ2Ugc3Bhbm5pbmcgdGhlIGNlbnRyYWwgY2hhc20hXG4gIHsgeDogMzIwLCB5OiAyMDgwICsgWV9TSElGVCwgdzogMjg4LCBoOiAzMiwgc3R5bGU6ICdicmlkZ2UnIH0sXG4gIC8vIFAxMDogQ2VudHJhbCBncmFzc3kgcGxhemEgYXQgdGhlIGZvb3Qgb2YgdGhlIENlbnRyYWwgV2F0ZXJmYWxsICgxNjBweCBjbGVhcmFuY2Ugb3ZlciBQMDUpXG4gIHsgeDogNjA4LCB5OiAyMDgwICsgWV9TSElGVCwgdzogNDgwLCBoOiAzMiwgc3R5bGU6ICdncmFzcycgfSxcbiAgLy8gUDExOiBSaWdodCBjbGlmZiBiZXNpZGUgdGhlIHB1bGxleSBsaWZ0IChkeT0xMjggZnJvbSBQMDUsIDIwOHB4IGNsZWFyYW5jZSBvdmVyIFAwNClcbiAgeyB4OiAxMTg0LCB5OiAyMTQ0ICsgWV9TSElGVCwgdzogMjU2LCBoOiAzMiwgc3R5bGU6ICdncmFzcycgfSxcbiAgLy8gUDEyOiBNaWQtbGVmdCBmbG9hdGluZyBncmFzc3kgaXNsYW5kICgxMjhweCBjbGVhcmFuY2Ugb3ZlciBQMDkpXG4gIHsgeDogMzUyLCB5OiAxOTIwICsgWV9TSElGVCwgdzogMjI0LCBoOiAzMiwgc3R5bGU6ICdncmFzcycgfSxcbiAgLy8gUDEzOiBNaWQtbGVmdCB1cHBlciBjbGlmZiAoZHk9MTI4IGZyb20gUDEyLCAyNTZweCBjbGVhcmFuY2Ugb3ZlciBQMDgpXG4gIHsgeDogMCwgeTogMTc5MiArIFlfU0hJRlQsIHc6IDI4OCwgaDogMzIsIHN0eWxlOiAnZ3Jhc3MnIH0sXG4gIC8vIFAxNDogVG9wIG9mIHRoZSBDZW50cmFsIFdhdGVyZmFsbCBjbGlmZiAoMzIwcHggY2xlYXJhbmNlIG92ZXIgUDEwKVxuICB7IHg6IDY3MiwgeTogMTcyOCArIFlfU0hJRlQsIHc6IDQxNiwgaDogMzIsIHN0eWxlOiAnZ3Jhc3MnIH0sXG4gIC8vIFAxNTogRmFyLXJpZ2h0IG1vc3N5IHN0b25lIHRvd2VyIHRlcnJhY2UgKDIyNHB4IGNsZWFyYW5jZSBvdmVyIFAxMSlcbiAgeyB4OiAxMTg0LCB5OiAxODg4ICsgWV9TSElGVCwgdzogMjU2LCBoOiAzMiwgc3R5bGU6ICdydWluJyB9LFxuXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAgLy8gVElFUiAzOiBcdTkwNTdcdThGRjlcdTc3RjNcdTk2MzZcdTRFMEVcdTY3M0FcdTUxNzNcdTdCQjEgKHYzIHkgPSAxNjMyLi4xMTg0IC0+IHNoaWZ0ZWQgKzk2MClcbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuICAvLyBQMTY6IEZsb2F0aW5nIHN0ZXBwaW5nIGlzbGFuZCBmcm9tIHdhdGVyZmFsbCB0b3AgdG93YXJkIGxlZnQgcnVpbnMgKDI1NnB4IGNsZWFyYW5jZSBvdmVyIFAxMilcbiAgeyB4OiAzODQsIHk6IDE2MzIgKyBZX1NISUZULCB3OiAyMjQsIGg6IDMyLCBzdHlsZTogJ3J1aW4nIH0sXG4gIC8vIFAxNzogTGVmdCBTdG9uZSBSdWluIERlY2sgKFJvY2sgR29sZW0gcGF0cm9sISAyNTZweCBjbGVhcmFuY2Ugb3ZlciBQMTMpXG4gIHsgeDogMCwgeTogMTUwNCArIFlfU0hJRlQsIHc6IDM1MiwgaDogMzIsIHN0eWxlOiAncnVpbicgfSxcbiAgLy8gUDE4OiBDZW50cmFsIGFuY2llbnQgcnVpbiBhcmNoIHBsYXRmb3JtICgxOTJweCBjbGVhcmFuY2Ugb3ZlciBQMTYpXG4gIHsgeDogNDQ4LCB5OiAxNDA4ICsgWV9TSElGVCwgdzogMzUyLCBoOiAzMiwgc3R5bGU6ICdydWluJyB9LFxuICAvLyBQMTk6IFJpZ2h0IHN0b25lIHJ1aW4gY2xpZmYgKDM1MnB4IGNsZWFyYW5jZSBvdmVyIFAxNClcbiAgeyB4OiA4OTYsIHk6IDEzNDQgKyBZX1NISUZULCB3OiA1NDQsIGg6IDMyLCBzdHlsZTogJ3J1aW4nIH0sXG4gIC8vIFAyMDogVXBwZXItcmlnaHQgcnVpbiBsZWRnZSAoMTI4cHggY2xlYXJhbmNlIG92ZXIgUDE5LCBjbGVhciBsYXVuY2ggYXQgeD05NjAuLjExNTIpXG4gIHsgeDogMTE1MiwgeTogMTE4NCArIFlfU0hJRlQsIHc6IDI4OCwgaDogMzIsIHN0eWxlOiAncnVpbicgfSxcbiAgLy8gUDIxOiBDZW50cmFsLWxlZnQgdXBwZXIgcnVpbiB0ZXJyYWNlIChDaGVja3BvaW50IDQsIDE5MnB4IGNsZWFyYW5jZSBvdmVyIFAxOClcbiAgeyB4OiA1NzYsIHk6IDExODQgKyBZX1NISUZULCB3OiA0MTYsIGg6IDMyLCBzdHlsZTogJ3J1aW4nIH0sXG4gIC8vIFAyMjogRmFyLWxlZnQgdHJlYXN1cmUgYWxjb3ZlICgyNTZweCBjbGVhcmFuY2Ugb3ZlciBQMTcpXG4gIHsgeDogNjQsIHk6IDEyMTYgKyBZX1NISUZULCB3OiAyNTYsIGg6IDMyLCBzdHlsZTogJ2dyYXNzJyB9LFxuXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAgLy8gVElFUiA0OiBcdTc3RkZcdThGNjZcdTk0QzFcdTkwNTNcdTRFMEVcdTY2OTdcdTVGNzFcdTVEMTYgKHYzIHkgPSAxMDI0Li42MDggLT4gc2hpZnRlZCArOTYwKVxuICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gIC8vIFAyMzogTGVmdCBtaW5lY2FydCBzdGF0aW9uICgxNjBweCBjbGVhcmFuY2Ugb3ZlciBQMjIpXG4gIHsgeDogMCwgeTogMTAyNCArIFlfU0hJRlQsIHc6IDMyMCwgaDogMzIsIHN0eWxlOiAncnVpbicgfSxcbiAgLy8gUDI0OiBSaWdodCBtaW5lY2FydCBzdGF0aW9uIChNaW5lY2FydCAxIGJyaWRnZXMgeD0zNTIuLjk5MiwgMTI4cHggY2xlYXJhbmNlIG92ZXIgUDIwKVxuICB7IHg6IDEwMjQsIHk6IDEwMjQgKyBZX1NISUZULCB3OiA0MTYsIGg6IDMyLCBzdHlsZTogJ3J1aW4nIH0sXG4gIC8vIFAyNTogVXBwZXItcmlnaHQgY2xpZmYgc3RlcCAoMTI4cHggY2xlYXJhbmNlIG92ZXIgUDI0LCBjbGVhciBsYXVuY2ggYXQgeD0xMDI0Li4xMTg0KVxuICB7IHg6IDExODQsIHk6IDg2NCArIFlfU0hJRlQsIHc6IDI1NiwgaDogMzIsIHN0eWxlOiAnZ3Jhc3MnIH0sXG4gIC8vIFAyNjogVXBwZXIgbWluZWNhcnQgc3RhdGlvbiByaWdodCAoZHk9NjQgZnJvbSBQMjUsIDE5MnB4IGNsZWFyYW5jZSBvdmVyIE1pbmVjYXJ0IDEpXG4gIHsgeDogODY0LCB5OiA4MDAgKyBZX1NISUZULCB3OiAyODgsIGg6IDMyLCBzdHlsZTogJ3J1aW4nIH0sXG4gIC8vIFAyNzogVXBwZXIgbWluZWNhcnQgc3RhdGlvbiBsZWZ0IChNaW5lY2FydCAyIGJyaWRnZXMgeD0zNTIuLjgzMiwgMTkycHggY2xlYXJhbmNlIG92ZXIgUDIzKVxuICB7IHg6IDAsIHk6IDgwMCArIFlfU0hJRlQsIHc6IDMyMCwgaDogMzIsIHN0eWxlOiAncnVpbicgfSxcbiAgLy8gUDI4OiBGbG9hdGluZyBza3kgYnJpZGdlIGlzbGFuZCAoMTI4cHggY2xlYXJhbmNlIG92ZXIgTWluZWNhcnQgMilcbiAgeyB4OiAzNTIsIHk6IDY0MCArIFlfU0hJRlQsIHc6IDI4OCwgaDogMzIsIHN0eWxlOiAnZ3Jhc3MnIH0sXG4gIC8vIFAyOTogQ2hlY2twb2ludCA2IHBsYXRlYXUgKDE2MHB4IGNsZWFyYW5jZSBvdmVyIFAyNilcbiAgeyB4OiA3MDQsIHk6IDYwOCArIFlfU0hJRlQsIHc6IDQ0OCwgaDogMzIsIHN0eWxlOiAnZ3Jhc3MnIH0sXG5cbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuICAvLyBUSUVSIDU6IFx1NEU5MVx1NURDNVx1OUE3Rlx1N0FEOSAoT3JpZ2luYWwgU3VtbWl0IEFzY2VudCwgdjMgeSA9IDQ4MC4uMjU2IC0+IHNoaWZ0ZWQgKzk2MClcbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuICAvLyBQMzA6IFJpZ2h0IHNreSBjbGlmZiAoZHk9MTI4IGZyb20gUDI5LCB6ZXJvIG92ZXJoYW5nKVxuICB7IHg6IDExODQsIHk6IDQ4MCArIFlfU0hJRlQsIHc6IDI1NiwgaDogMzIsIHN0eWxlOiAnZ3Jhc3MnIH0sXG4gIC8vIFAzMTogTGVmdCBza3kgY2xpZmYgKDI4OHB4IGNsZWFyYW5jZSBvdmVyIFAyNywgemVybyBvdmVyaGFuZyBvdmVyIFAyOClcbiAgeyB4OiA2NCwgeTogNDgwICsgWV9TSElGVCwgdzogMjU2LCBoOiAzMiwgc3R5bGU6ICdncmFzcycgfSxcbiAgLy8gUDMyOiBHdWFyZGVkIHBlbnVsdGltYXRlIHNreSB0ZXJyYWNlICgxNjBweCBjbGVhcmFuY2Ugb3ZlciBQMjkpXG4gIHsgeDogNDQ4LCB5OiA0MTYgKyBZX1NISUZULCB3OiA1NDQsIGg6IDMyLCBzdHlsZTogJ3J1aW4nIH0sXG4gIC8vIFAzMzogT3JpZ2luYWwgTW91bnRhaW4gU3VtbWl0IFBsYXRlYXUgLT4gTm93IEdhdGV3YXkgQ2hlY2twb2ludCB0byB0aGUgU2t5IE1pbmUhXG4gIHsgeDogNTQ0LCB5OiAyNTYgKyBZX1NISUZULCB3OiAzNTIsIGg6IDMyLCBzdHlsZTogJ2dyYXNzJyB9LFxuXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAgLy8gVElFUiA2IChORVchKTogXHU0RTkxXHU5NzA0XHU2Njc2XHU3N0ZGXHU2RDFFXHU0RTBFXHU3QTdBXHU0RTJEXHU5NEMxXHU5MDUzICh5ID0gMTA4OCB1cCB0byAyNTYpXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAgLy8gUDM0OiBTa3kgTWluZSBFYXN0IEVudHJhbmNlIERlY2sgKGR5PTEyOCBmcm9tIFAzMywgemVybyBvdmVyaGFuZywgMzIwcHggb3ZlciBQMzApXG4gIHsgeDogOTYwLCB5OiAxMDg4LCB3OiAzODQsIGg6IDMyLCBzdHlsZTogJ21pbmUnIH0sXG4gIC8vIFAzNTogU2t5IE1pbmUgV2VzdCBSYWlsIFRlcm1pbmFsIChNaW5lY2FydCAzIGJyaWRnZXMgeD0zODQuLjkyOCBhdCB5PTEwMjQpXG4gIHsgeDogNjQsIHk6IDEwMjQsIHc6IDI4OCwgaDogMzIsIHN0eWxlOiAnbWluZScgfSxcbiAgLy8gUDM2OiBXZXN0IENyeXN0YWwgTGVkZ2UgKDEyOHB4IGNsZWFyYW5jZSBvdmVyIFAzNTsgb3BlbiBsYXVuY2ggYXQgeD0yMjQuLjM1MilcbiAgeyB4OiAwLCB5OiA4NjQsIHc6IDIyNCwgaDogMzIsIHN0eWxlOiAnbWluZScgfSxcbiAgLy8gUDM3OiBDZW50cmFsIENyeXN0YWwgQ2F2ZXJuIEh1YiAoZHk9MTI4IGZyb20gUDM2LCBDaGVja3BvaW50IDgsIDI1NnB4IG92ZXIgTWluZWNhcnQgMylcbiAgeyB4OiAzMjAsIHk6IDczNiwgdzogNDQ4LCBoOiAzMiwgc3R5bGU6ICdtaW5lJyB9LFxuICAvLyBQMzg6IEVhc3QgQ2F2ZXJuIFNoYWZ0IERlY2sgKGhvcml6b250YWwgZ2FwPTEyOCBmcm9tIFAzNywgMzIwcHggY2xlYXJhbmNlIG92ZXIgUDM0KVxuICB7IHg6IDg5NiwgeTogNzM2LCB3OiA1NDQsIGg6IDMyLCBzdHlsZTogJ21pbmUnIH0sXG4gIC8vIFAzOTogVXBwZXIgRWFzdCBFeHByZXNzIFJhaWwgVGVybWluYWwgKDEyOHB4IG92ZXIgUDM4OyBvcGVuIHNwcmluZyBsYXVuY2ggYXQgeD04OTYuLjEwMjQpXG4gIHsgeDogMTAyNCwgeTogNTc2LCB3OiA0MTYsIGg6IDMyLCBzdHlsZTogJ21pbmUnIH0sXG4gIC8vIFA0MDogVXBwZXIgV2VzdCBPdXRwb3N0IChNaW5lY2FydCA0IGJyaWRnZXMgeD00MTYuLjk5MiBhdCB5PTU3NjsgQ2hlY2twb2ludCA5KVxuICB7IHg6IDY0LCB5OiA1NzYsIHc6IDMyMCwgaDogMzIsIHN0eWxlOiAnbWluZScgfSxcbiAgLy8gUDQxOiBGaW5hbCBTa3kgTWluZSBTdXNwZW5zaW9uIEJyaWRnZSAoMTQ2cHggY2xlYXJhbmNlIG92ZXIgUDQwLCBjbGVhciBsYXVuY2ggYXQgeD02NC4uMjg4KVxuICB7IHg6IDI4OCwgeTogNDE2LCB3OiAyODgsIGg6IDMyLCBzdHlsZTogJ2JyaWRnZScgfSxcbiAgLy8gUDQyOiBPcHRpb25hbCBFYXN0IFNreSBDcnlzdGFsIFRlcnJhY2UgKDEyOHB4IGNsZWFyYW5jZSBvdmVyIFAzOSwgYm9udXMgdHJlYXN1cmUpXG4gIHsgeDogODY0LCB5OiA0MTYsIHc6IDI4OCwgaDogMzIsIHN0eWxlOiAncnVpbicgfSxcbiAgLy8gUDQzOiBUcnVlIEZpbmFsIENsb3VkLVN1bW1pdCBTaHJpbmUgUGxhdGVhdSEgKDEyOHB4IGNsZWFyYW5jZSBvdmVyIFA0MSwgd2lkZSBsYXVuY2ggZGVjaylcbiAgeyB4OiA1NDQsIHk6IDI1NiwgdzogMzUyLCBoOiAzMiwgc3R5bGU6ICdncmFzcycgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBXQVRFUkZBTExTOiBXYXRlcmZhbGxEZWZbXSA9IFtcbiAgLy8gQ2VudHJhbCBjYXNjYWRpbmcgd2F0ZXJmYWxsIHJpZ2h0IGJlc2lkZSB0aGUgY2VudHJhbCBwbGF6YSAmIHB1bGxleSBsaWZ0XG4gIHsgeDogODMyLCB0b3BZOiAxNzI4ICsgWV9TSElGVCwgYm90dG9tWTogMjA4MCArIFlfU0hJRlQsIHdpZHRoOiA2NCB9LFxuICAvLyBMb3dlciB3YXRlcmZhbGwgc3BpbGwgZnJvbSBjZW50cmFsIGNsaWZmIGludG8gdGhlIGJhc2Ugcml2ZXJcbiAgeyB4OiA3MDQsIHRvcFk6IDIxMTIgKyBZX1NISUZULCBib3R0b21ZOiAyNjI0ICsgWV9TSElGVCwgd2lkdGg6IDQ4IH0sXG5dO1xuXG5leHBvcnQgY29uc3QgTUlORV9MQU5URVJOUzogTGFudGVybkRlZltdID0gW1xuICB7IHg6IDEwMDgsIHk6IDEwODggfSxcbiAgeyB4OiAxMzAwLCB5OiAxMDg4IH0sXG4gIHsgeDogMTEyLCB5OiAxMDI0IH0sXG4gIHsgeDogMzY4LCB5OiA3MzYgfSxcbiAgeyB4OiA3MjgsIHk6IDczNiB9LFxuICB7IHg6IDEzODQsIHk6IDczNiB9LFxuICB7IHg6IDEzOTIsIHk6IDU3NiB9LFxuICB7IHg6IDEwNCwgeTogNTc2IH0sXG5dO1xuXG5leHBvcnQgY29uc3QgQ0hFQ0tQT0lOVFM6IENoZWNrcG9pbnREZWZbXSA9IFtcbiAgeyBpZDogMSwgeDogODgwLCB5OiAyNDk2ICsgWV9TSElGVCwgdGllck5hbWU6ICdcdTk0QzFcdTUzMjBcdTg0MjVcdTU3MzAnIH0sXG4gIHsgaWQ6IDIsIHg6IDczNiwgeTogMjA4MCArIFlfU0hJRlQsIHRpZXJOYW1lOiAnXHU3MDExXHU1RTAzXHU2ODA4XHU5MDUzJyB9LFxuICB7IGlkOiAzLCB4OiA3NjAsIHk6IDE3MjggKyBZX1NISUZULCB0aWVyTmFtZTogJ1x1NzAxMVx1NUUwM1x1NUQxNlx1OTg3NicgfSxcbiAgeyBpZDogNCwgeDogNjcyLCB5OiAxMTg0ICsgWV9TSElGVCwgdGllck5hbWU6ICdcdTUzRTRcdThGRjlcdTc3RjNcdTUzRjAnIH0sXG4gIHsgaWQ6IDUsIHg6IDEwODgsIHk6IDEwMjQgKyBZX1NISUZULCB0aWVyTmFtZTogJ1x1OTRDMVx1OTA1M1x1NEUxQ1x1N0FEOScgfSxcbiAgeyBpZDogNiwgeDogODk2LCB5OiA2MDggKyBZX1NISUZULCB0aWVyTmFtZTogJ1x1NEU5MVx1N0FFRlx1NzdGRlx1OTA1MycgfSxcbiAgeyBpZDogNywgeDogNzIwLCB5OiAyNTYgKyBZX1NISUZULCB0aWVyTmFtZTogJ1x1NEU5MVx1NURDNVx1OUE3Rlx1N0FEOScgfSxcbiAgeyBpZDogOCwgeDogNDAwLCB5OiA3MzYsIHRpZXJOYW1lOiAnXHU2Njc2XHU3N0ZGXHU0RTJEXHU4RjZDXHU3QUQ5JyB9LFxuICB7IGlkOiA5LCB4OiAxNjAsIHk6IDU3NiwgdGllck5hbWU6ICdcdTU5MjlcdTdBNzlcdTUyNERcdTU0RTgnIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgUFVMTEVZX0xJRlRTOiBQdWxsZXlMaWZ0RGVmW10gPSBbXG4gIC8vIEljb25pYyBjZW50cmFsIHdhdGVyZmFsbCB3b29kZW4gcHVsbGV5IGxpZnQgKGluIGNsZWFyIHNoYWZ0IGJldHdlZW4gUDEwICYgUDExKVxuICB7IHg6IDExMzYsIHRvcFk6IDE3NDQgKyBZX1NISUZULCBib3R0b21ZOiAyMDgwICsgWV9TSElGVCwgc3BlZWQ6IDk1IH0sXG4gIC8vIFVwcGVyIHN1bW1pdCBhcHByb2FjaCBwdWxsZXkgbGlmdCBvbiB0aGUgbGVmdCBjbGlmZiAoY2xlYXIgc2hhZnQgYmV0d2VlbiBQMzEgJiBQMzIpXG4gIHsgeDogMzg0LCB0b3BZOiAyNzIgKyBZX1NISUZULCBib3R0b21ZOiA0ODAgKyBZX1NISUZULCBzcGVlZDogMTA1IH0sXG5dO1xuXG5leHBvcnQgY29uc3QgTUlORUNBUlRTOiBNaW5lY2FydERlZltdID0gW1xuICAvLyBMb3dlciBtaW5lY2FydCByYWlsIHRyYWNrIChUaWVyIDQpXG4gIHsgbWluWDogMzUyLCBtYXhYOiA5OTIsIHk6IDEwMjQgKyBZX1NISUZULCBzcGVlZDogMTM1IH0sXG4gIC8vIFVwcGVyIG1pbmVjYXJ0IHJhaWwgdHJhY2sgKFRpZXIgNClcbiAgeyBtaW5YOiAzNTIsIG1heFg6IDgzMiwgeTogODAwICsgWV9TSElGVCwgc3BlZWQ6IDE1NSB9LFxuICAvLyBTa3kgTWluZSBMb3dlciBFeHByZXNzIFJhaWwgKFRpZXIgNilcbiAgeyBtaW5YOiAzODQsIG1heFg6IDkyOCwgeTogMTAyNCwgc3BlZWQ6IDE2NSB9LFxuICAvLyBTa3kgTWluZSBVcHBlciBFeHByZXNzIFJhaWwgKFRpZXIgNilcbiAgeyBtaW5YOiA0MTYsIG1heFg6IDk5MiwgeTogNTc2LCBzcGVlZDogMTc1IH0sXG5dO1xuXG5leHBvcnQgY29uc3QgU1BSSU5HUzogU3ByaW5nRGVmW10gPSBbXG4gIHsgeDogMTE1MiwgeTogMjQ5NiArIFlfU0hJRlQsIHBvd2VyOiAtNzIwIH0sIC8vIENsZWFyIHNreSBvbiBQMDMgcmlnaHQgZWRnZVxuICB7IHg6IDEyNDgsIHk6IDE4ODggKyBZX1NISUZULCBwb3dlcjogLTcyMCB9LCAvLyBDbGVhciBza3kgb24gUDE1XG4gIHsgeDogMjU2LCB5OiAxNzkyICsgWV9TSElGVCwgcG93ZXI6IC02NDAgfSwgIC8vIEdlbnRsZSBib29zdCBvbiBQMTMgdG93YXJkIFAxNlxuICB7IHg6IDEwODgsIHk6IDEzNDQgKyBZX1NISUZULCBwb3dlcjogLTcyMCB9LCAvLyBDbGVhciBza3kgb24gUDE5IGxhdW5jaGluZyB0byBQMjBcbiAgeyB4OiAxMTIwLCB5OiAxMDI0ICsgWV9TSElGVCwgcG93ZXI6IC03MDAgfSwgLy8gQ2xlYXIgc2t5IG9uIFAyNCBsYXVuY2hpbmcgdG8gUDI1XG4gIHsgeDogMTI4MCwgeTogNDgwICsgWV9TSElGVCwgcG93ZXI6IC03MjAgfSwgIC8vIENsZWFyIHNreSBvbiBQMzAgbGF1bmNoaW5nIHRvIFAzMlxuICB7IHg6IDk0NCwgeTogNzM2LCBwb3dlcjogLTcyMCB9LCAgICAgICAgICAgICAvLyBDbGVhciBza3kgc2hhZnQgb24gUDM4IGxhdW5jaGluZyB0byBQMzlcbl07XG5cbmV4cG9ydCBjb25zdCBDUkFURVM6IENyYXRlRGVmW10gPSBbXG4gIHsgeDogMTExMiwgeTogMjI3MiArIFlfU0hJRlQsIGJvdW5jZVBvd2VyOiAtNjQwLCBoYXNCb251c0NvaW46IHRydWUgfSwgLy8gQ2xlYXIgc2t5IG9uIFAwNSByaWdodCBlZGdlXG4gIHsgeDogNDk2LCB5OiAxNjMyICsgWV9TSElGVCwgYm91bmNlUG93ZXI6IC02NDAsIGhhc0JvbnVzQ29pbjogdHJ1ZSB9LCAgLy8gUDE2XG4gIHsgeDogNjI0LCB5OiAxNDA4ICsgWV9TSElGVCwgYm91bmNlUG93ZXI6IC02NDAsIGhhc0JvbnVzQ29pbjogdHJ1ZSB9LCAgLy8gUDE4XG4gIHsgeDogOTI4LCB5OiAxMTg0ICsgWV9TSElGVCwgYm91bmNlUG93ZXI6IC02NjAsIGhhc0JvbnVzQ29pbjogdHJ1ZSB9LCAgLy8gQ2xlYXIgc2t5IG9uIFAyMSByaWdodCBlZGdlXG4gIHsgeDogNDY0LCB5OiA2NDAgKyBZX1NISUZULCBib3VuY2VQb3dlcjogLTY2MCwgaGFzQm9udXNDb2luOiB0cnVlIH0sICAgLy8gQ2xlYXIgc2t5IG9uIFAyOFxuICB7IHg6IDI4OCwgeTogMTAyNCwgYm91bmNlUG93ZXI6IC02NjAsIGhhc0JvbnVzQ29pbjogdHJ1ZSB9LCAgICAgICAgICAgIC8vIENsZWFyIHNreSBvbiBQMzUgbGF1bmNoaW5nIHRvIFAzNlxuICB7IHg6IDI0MCwgeTogNTc2LCBib3VuY2VQb3dlcjogLTY2MCwgaGFzQm9udXNDb2luOiB0cnVlIH0sICAgICAgICAgICAgIC8vIENsZWFyIHNreSBvbiBQNDAgbGF1bmNoaW5nIHRvIFA0MVxuXTtcblxuZXhwb3J0IGNvbnN0IEVORU1JRVM6IEVuZW15RGVmW10gPSBbXG4gIC8vIFRpZXIgMVxuICB7IHR5cGU6ICdzbGltZV9yZWQnLCB4OiA5NjAsIHk6IDI0OTYgKyBZX1NISUZULCBtaW5YOiA4MzIsIG1heFg6IDExMDQsIHNwZWVkOiA2NSB9LFxuICB7IHR5cGU6ICdzbGltZV9vcmFuZ2UnLCB4OiA5NjAsIHk6IDIyNzIgKyBZX1NISUZULCBtaW5YOiA4NjQsIG1heFg6IDEwNzIsIHNwZWVkOiA3NSB9LFxuICAvLyBUaWVyIDJcbiAgeyB0eXBlOiAnc2xpbWVfcmVkJywgeDogMTQwLCB5OiAyMDgwICsgWV9TSElGVCwgbWluWDogNDgsIG1heFg6IDI4MCwgc3BlZWQ6IDYwIH0sXG4gIHsgdHlwZTogJ3NsaW1lX29yYW5nZScsIHg6IDkyMCwgeTogMTcyOCArIFlfU0hJRlQsIG1pblg6IDgxNiwgbWF4WDogMTA0OCwgc3BlZWQ6IDc1IH0sXG4gIHsgdHlwZTogJ2JhdF9wdXJwbGUnLCB4OiA0NjAsIHk6IDE5OTAgKyBZX1NISUZULCBtaW5YOiAyODAsIG1heFg6IDY0MCwgc3BlZWQ6IDk1IH0sXG4gIC8vIFRpZXIgM1xuICB7IHR5cGU6ICdnb2xlbV9yb2NrJywgeDogMTgwLCB5OiAxNTA0ICsgWV9TSElGVCwgbWluWDogNDgsIG1heFg6IDMxMCwgc3BlZWQ6IDU1IH0sXG4gIHsgdHlwZTogJ2JhdF9wdXJwbGUnLCB4OiA2ODAsIHk6IDEyOTYgKyBZX1NISUZULCBtaW5YOiA0ODAsIG1heFg6IDg4MCwgc3BlZWQ6IDEwNSB9LFxuICB7IHR5cGU6ICdzbGltZV9vcmFuZ2UnLCB4OiAxMTYwLCB5OiAxMzQ0ICsgWV9TSElGVCwgbWluWDogOTI4LCBtYXhYOiAxMzgwLCBzcGVlZDogODAgfSxcbiAgeyB0eXBlOiAnc2xpbWVfcmVkJywgeDogNzgwLCB5OiAxMTg0ICsgWV9TSElGVCwgbWluWDogNzEwLCBtYXhYOiA4OTAsIHNwZWVkOiA3MCB9LFxuICAvLyBUaWVyIDRcbiAgeyB0eXBlOiAnd2lzcF9zaGFkb3cnLCB4OiA2NDAsIHk6IDkyOCArIFlfU0hJRlQsIG1pblg6IDM2MCwgbWF4WDogOTIwLCBzcGVlZDogMTEwIH0sXG4gIHsgdHlwZTogJ3NsaW1lX29yYW5nZScsIHg6IDEyNjAsIHk6IDEwMjQgKyBZX1NISUZULCBtaW5YOiAxMTY4LCBtYXhYOiAxNDAwLCBzcGVlZDogODAgfSxcbiAgeyB0eXBlOiAnYmF0X3B1cnBsZScsIHg6IDYwMCwgeTogNzE2ICsgWV9TSElGVCwgbWluWDogMzIwLCBtYXhYOiA4NDAsIHNwZWVkOiAxMTAgfSxcbiAgeyB0eXBlOiAnd2lzcF9zaGFkb3cnLCB4OiA5NjAsIHk6IDUyOCArIFlfU0hJRlQsIG1pblg6IDc0MCwgbWF4WDogMTE0MCwgc3BlZWQ6IDExNSB9LFxuICAvLyBUaWVyIDVcbiAgeyB0eXBlOiAnZ29sZW1fcm9jaycsIHg6IDcyMCwgeTogNDE2ICsgWV9TSElGVCwgbWluWDogNTQ0LCBtYXhYOiA4OTYsIHNwZWVkOiA2MiB9LFxuICAvLyBUaWVyIDYgKFBvc3QtU3VtbWl0IFNreSBNaW5lICYgUmFpbHMgLSBzbW9vdGggZXNjYWxhdGlvbilcbiAgeyB0eXBlOiAnc2xpbWVfb3JhbmdlJywgeDogMTE1MiwgeTogMTA4OCwgbWluWDogMTAyNCwgbWF4WDogMTI5Niwgc3BlZWQ6IDg1IH0sXG4gIHsgdHlwZTogJ2JhdF9wdXJwbGUnLCB4OiA2NDAsIHk6IDkyOCwgbWluWDogNDAwLCBtYXhYOiA4ODAsIHNwZWVkOiAxMTIgfSxcbiAgeyB0eXBlOiAnZ29sZW1fcm9jaycsIHg6IDYyMCwgeTogNzM2LCBtaW5YOiA0OTYsIG1heFg6IDczNiwgc3BlZWQ6IDY1IH0sXG4gIHsgdHlwZTogJ3NsaW1lX3JlZCcsIHg6IDExNjAsIHk6IDczNiwgbWluWDogMTAyNCwgbWF4WDogMTM2MCwgc3BlZWQ6IDgyIH0sXG4gIHsgdHlwZTogJ3dpc3Bfc2hhZG93JywgeDogNzAwLCB5OiA0ODQsIG1pblg6IDQ2MCwgbWF4WDogOTQwLCBzcGVlZDogMTE4IH0sXG4gIHsgdHlwZTogJ2JhdF9wdXJwbGUnLCB4OiA2ODAsIHk6IDM0NCwgbWluWDogNDMyLCBtYXhYOiA5MjgsIHNwZWVkOiAxMTAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBDT0xMRUNUSUJMRVM6IENvbGxlY3RpYmxlRGVmW10gPSBbXG4gIC8vIFRpZXIgMSBjb2lucyAmIG11c2hyb29tXG4gIHsgdHlwZTogJ2NvaW4nLCB4OiAyNTYsIHk6IDI0ODAgKyBZX1NISUZUIH0sXG4gIHsgdHlwZTogJ2NvaW4nLCB4OiAzMjAsIHk6IDI0ODAgKyBZX1NISUZUIH0sXG4gIHsgdHlwZTogJ2NvaW4nLCB4OiA0OTYsIHk6IDI1MTIgKyBZX1NISUZUIH0sXG4gIHsgdHlwZTogJ2NvaW4nLCB4OiA2NzIsIHk6IDI0ODAgKyBZX1NISUZUIH0sXG4gIHsgdHlwZTogJ211c2hyb29tJywgeDogMTMyOCwgeTogMjMzNiArIFlfU0hJRlQgfSxcbiAgeyB0eXBlOiAnY29pbicsIHg6IDkxMiwgeTogMjIyNCArIFlfU0hJRlQgfSxcbiAgeyB0eXBlOiAnY29pbicsIHg6IDk3NiwgeTogMjIyNCArIFlfU0hJRlQgfSxcbiAgeyB0eXBlOiAnc2FwcGhpcmUnLCB4OiA0NjQsIHk6IDIxOTIgKyBZX1NISUZUIH0sXG5cbiAgLy8gVGllciAyIGJyaWRnZSAmIHdhdGVyZmFsbFxuICB7IHR5cGU6ICdjb2luJywgeDogMzg0LCB5OiAyMDMyICsgWV9TSElGVCB9LFxuICB7IHR5cGU6ICdjb2luJywgeDogNDQ4LCB5OiAyMDI0ICsgWV9TSElGVCB9LFxuICB7IHR5cGU6ICdjb2luJywgeDogNTEyLCB5OiAyMDMyICsgWV9TSElGVCB9LFxuICB7IHR5cGU6ICdjb2luJywgeDogODk2LCB5OiAyMDMyICsgWV9TSElGVCB9LFxuICB7IHR5cGU6ICdoZWFydCcsIHg6IDQ2NCwgeTogMTg3MiArIFlfU0hJRlQgfSxcbiAgeyB0eXBlOiAnY29pbicsIHg6IDExMzYsIHk6IDE5NDAgKyBZX1NISUZUIH0sXG4gIHsgdHlwZTogJ2NvaW4nLCB4OiAxMTM2LCB5OiAxODU2ICsgWV9TSElGVCB9LFxuICB7IHR5cGU6ICdzYXBwaGlyZScsIHg6IDEzMjgsIHk6IDE4NDAgKyBZX1NISUZUIH0sXG4gIHsgdHlwZTogJ2NvaW4nLCB4OiA4MzIsIHk6IDE2ODAgKyBZX1NISUZUIH0sXG4gIHsgdHlwZTogJ2NvaW4nLCB4OiA4OTYsIHk6IDE2ODAgKyBZX1NISUZUIH0sXG5cbiAgLy8gVGllciAzIHJ1aW5zXG4gIHsgdHlwZTogJ2NvaW4nLCB4OiA1MTIsIHk6IDEzNjAgKyBZX1NISUZUIH0sXG4gIHsgdHlwZTogJ2NvaW4nLCB4OiA1NzYsIHk6IDEzNjAgKyBZX1NISUZUIH0sXG4gIHsgdHlwZTogJ3N0YXInLCB4OiAxNjAsIHk6IDE0NTYgKyBZX1NISUZUIH0sXG4gIHsgdHlwZTogJ3BvdGlvbicsIHg6IDEyOTYsIHk6IDExMzYgKyBZX1NISUZUIH0sXG4gIHsgdHlwZTogJ3NhcHBoaXJlJywgeDogMTkyLCB5OiAxMTY4ICsgWV9TSElGVCB9LFxuICB7IHR5cGU6ICdjb2luJywgeDogNzY4LCB5OiAxMTM2ICsgWV9TSElGVCB9LFxuICB7IHR5cGU6ICdjb2luJywgeDogODMyLCB5OiAxMTM2ICsgWV9TSElGVCB9LFxuXG4gIC8vIFRpZXIgNCBtaW5lY2FydHMgJiBza3kgY2xpZmZzXG4gIHsgdHlwZTogJ2NvaW4nLCB4OiA1MjgsIHk6IDk2MCArIFlfU0hJRlQgfSxcbiAgeyB0eXBlOiAnY29pbicsIHg6IDY0MCwgeTogOTYwICsgWV9TSElGVCB9LFxuICB7IHR5cGU6ICdjb2luJywgeDogNzUyLCB5OiA5NjAgKyBZX1NISUZUIH0sXG4gIHsgdHlwZTogJ2hlYXJ0JywgeDogMTMxMiwgeTogODE2ICsgWV9TSElGVCB9LFxuICB7IHR5cGU6ICdjb2luJywgeDogNTEyLCB5OiA3MzYgKyBZX1NISUZUIH0sXG4gIHsgdHlwZTogJ2NvaW4nLCB4OiA2MDgsIHk6IDczNiArIFlfU0hJRlQgfSxcbiAgeyB0eXBlOiAnc2FwcGhpcmUnLCB4OiAxNDQsIHk6IDc1MiArIFlfU0hJRlQgfSxcbiAgeyB0eXBlOiAnc3RhcicsIHg6IDUyOCwgeTogNTkyICsgWV9TSElGVCB9LFxuXG4gIC8vIFRpZXIgNSBvcmlnaW5hbCBzdW1taXQgZ2F0ZXdheVxuICB7IHR5cGU6ICdjb2luJywgeDogMTkyLCB5OiA0MzIgKyBZX1NISUZUIH0sXG4gIHsgdHlwZTogJ2NvaW4nLCB4OiAxMjQ4LCB5OiA0MzIgKyBZX1NISUZUIH0sXG4gIHsgdHlwZTogJ3NhcHBoaXJlJywgeDogNTYwLCB5OiAzNjggKyBZX1NISUZUIH0sXG4gIHsgdHlwZTogJ3NhcHBoaXJlJywgeDogODgwLCB5OiAzNjggKyBZX1NISUZUIH0sXG4gIHsgdHlwZTogJ2NvaW4nLCB4OiA2MjQsIHk6IDIwOCArIFlfU0hJRlQgfSxcbiAgeyB0eXBlOiAnY29pbicsIHg6IDgxNiwgeTogMjA4ICsgWV9TSElGVCB9LFxuXG4gIC8vIFRpZXIgNiAoTkVXISkgUG9zdC1TdW1taXQgU2t5IE1pbmUgJiBSYWlsc1xuICB7IHR5cGU6ICdjb2luJywgeDogMTA4OCwgeTogMTA0MCB9LFxuICB7IHR5cGU6ICdjb2luJywgeDogMTE4NCwgeTogMTA0MCB9LFxuICB7IHR5cGU6ICdjb2luJywgeDogNTEyLCB5OiA5NjAgfSxcbiAgeyB0eXBlOiAnY29pbicsIHg6IDY0MCwgeTogOTYwIH0sXG4gIHsgdHlwZTogJ2NvaW4nLCB4OiA3NjgsIHk6IDk2MCB9LFxuICB7IHR5cGU6ICdoZWFydCcsIHg6IDExMiwgeTogODE2IH0sXG4gIHsgdHlwZTogJ2NvaW4nLCB4OiA1NDQsIHk6IDY4OCB9LFxuICB7IHR5cGU6ICdjb2luJywgeDogNjQwLCB5OiA2ODggfSxcbiAgeyB0eXBlOiAnc2FwcGhpcmUnLCB4OiAxMjQ4LCB5OiA2ODggfSxcbiAgeyB0eXBlOiAnY29pbicsIHg6IDExODQsIHk6IDUyOCB9LFxuICB7IHR5cGU6ICdjb2luJywgeDogMTI2NCwgeTogNTI4IH0sXG4gIHsgdHlwZTogJ2NvaW4nLCB4OiA1NjAsIHk6IDUxMiB9LFxuICB7IHR5cGU6ICdzYXBwaGlyZScsIHg6IDcwNCwgeTogNTEyIH0sXG4gIHsgdHlwZTogJ2NvaW4nLCB4OiA4NDgsIHk6IDUxMiB9LFxuICB7IHR5cGU6ICdwb3Rpb24nLCB4OiAxMDQsIHk6IDUyOCB9LFxuICB7IHR5cGU6ICdjb2luJywgeDogMzg0LCB5OiAzNjggfSxcbiAgeyB0eXBlOiAnY29pbicsIHg6IDQ2NCwgeTogMzY4IH0sXG4gIHsgdHlwZTogJ3NhcHBoaXJlJywgeDogMTAwOCwgeTogMzY4IH0sXG4gIHsgdHlwZTogJ3N0YXInLCB4OiA2MjQsIHk6IDIwOCB9LFxuICB7IHR5cGU6ICdzdGFyJywgeDogODE2LCB5OiAyMDggfSxcbl07XG4iLCAiaW1wb3J0IHR5cGUgeyBMaWZldGltZVJlY29yZCB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBSRUNPUkRfS0VZID0gJ3BpeGVsX3N1bW1pdF9yZWNvcmRzX3YxJztcbmNvbnN0IG1lbW9yeUZhbGxiYWNrID0gbmV3IE1hcDxzdHJpbmcsIHVua25vd24+KCk7XG5cbmNvbnN0IERFRkFVTFRfUkVDT1JEOiBMaWZldGltZVJlY29yZCA9IHtcbiAgYmVzdFRpbWVNczogbnVsbCxcbiAgYmVzdENvaW5zOiAwLFxuICBzdW1taXRzUmVhY2hlZDogMCxcbn07XG5cbmZ1bmN0aW9uIHNhZmVMb2NhbEdldChrZXk6IHN0cmluZyk6IHVua25vd24ge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IHdpbmRvdy5sb2NhbFN0b3JhZ2UuZ2V0SXRlbShrZXkpO1xuICAgIHJldHVybiByYXcgPyBKU09OLnBhcnNlKHJhdykgOiBudWxsO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gbWVtb3J5RmFsbGJhY2suZ2V0KGtleSkgPz8gbnVsbDtcbiAgfVxufVxuXG5mdW5jdGlvbiBzYWZlTG9jYWxTZXQoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIG1lbW9yeUZhbGxiYWNrLnNldChrZXksIHZhbHVlKTtcbiAgdHJ5IHtcbiAgICB3aW5kb3cubG9jYWxTdG9yYWdlLnNldEl0ZW0oa2V5LCBKU09OLnN0cmluZ2lmeSh2YWx1ZSkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgU2VjdXJpdHlFcnJvciBpbiBzYW5kYm94ZWQgaWZyYW1lc1xuICB9XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkTGlmZXRpbWVSZWNvcmQoKTogUHJvbWlzZTxMaWZldGltZVJlY29yZD4ge1xuICB0cnkge1xuICAgIGNvbnN0IHN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgICBsZXQgcmF3OiB1bmtub3duID0gbnVsbDtcbiAgICBpZiAoc3RvcmFnZSkge1xuICAgICAgcmF3ID0gYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgc3RvcmFnZS5nZXQoUkVDT1JEX0tFWSwgbnVsbCksXG4gICAgICAgIG5ldyBQcm9taXNlPG51bGw+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KCgpID0+IHJlc29sdmUobnVsbCksIDYwMCkpLFxuICAgICAgXSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHJhdyA9IHNhZmVMb2NhbEdldChSRUNPUkRfS0VZKTtcbiAgICB9XG4gICAgaWYgKCFyYXcgfHwgdHlwZW9mIHJhdyAhPT0gJ29iamVjdCcpIHtcbiAgICAgIHJldHVybiB7IC4uLkRFRkFVTFRfUkVDT1JEIH07XG4gICAgfVxuICAgIGNvbnN0IG9iaiA9IHJhdyBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPjtcbiAgICByZXR1cm4ge1xuICAgICAgYmVzdFRpbWVNczpcbiAgICAgICAgdHlwZW9mIG9iai5iZXN0VGltZU1zID09PSAnbnVtYmVyJyAmJiBOdW1iZXIuaXNGaW5pdGUob2JqLmJlc3RUaW1lTXMpICYmIG9iai5iZXN0VGltZU1zID4gMFxuICAgICAgICAgID8gb2JqLmJlc3RUaW1lTXNcbiAgICAgICAgICA6IG51bGwsXG4gICAgICBiZXN0Q29pbnM6XG4gICAgICAgIHR5cGVvZiBvYmouYmVzdENvaW5zID09PSAnbnVtYmVyJyAmJiBOdW1iZXIuaXNGaW5pdGUob2JqLmJlc3RDb2lucykgJiYgb2JqLmJlc3RDb2lucyA+PSAwXG4gICAgICAgICAgPyBvYmouYmVzdENvaW5zXG4gICAgICAgICAgOiAwLFxuICAgICAgc3VtbWl0c1JlYWNoZWQ6XG4gICAgICAgIHR5cGVvZiBvYmouc3VtbWl0c1JlYWNoZWQgPT09ICdudW1iZXInICYmIE51bWJlci5pc0Zpbml0ZShvYmouc3VtbWl0c1JlYWNoZWQpICYmIG9iai5zdW1taXRzUmVhY2hlZCA+PSAwXG4gICAgICAgICAgPyBvYmouc3VtbWl0c1JlYWNoZWRcbiAgICAgICAgICA6IDAsXG4gICAgfTtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIHsgLi4uREVGQVVMVF9SRUNPUkQgfTtcbiAgfVxufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZUxpZmV0aW1lUmVjb3JkKHJlY29yZDogTGlmZXRpbWVSZWNvcmQpOiBQcm9taXNlPHZvaWQ+IHtcbiAgdHJ5IHtcbiAgICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gICAgaWYgKHN0b3JhZ2UpIHtcbiAgICAgIGF3YWl0IHN0b3JhZ2Uuc2V0KFJFQ09SRF9LRVksIHJlY29yZCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHNhZmVMb2NhbFNldChSRUNPUkRfS0VZLCByZWNvcmQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gQmVzdCBlZmZvcnQgcGVyc2lzdGVuY2VcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hHYW1lcGFkQWN0aXZlKGFjdGl2ZTogYm9vbGVhbik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmIChhY3RpdmUpIHtcbiAgICAgIHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyh7XG4gICAgICAgIGRwYWQ6ICdhcnJvd3MnLFxuICAgICAgICBhOiB7IGxhYmVsOiAnXHU4REYzXHU4REMzJywga2V5OiAnU3BhY2UnIH0sXG4gICAgICAgIGI6IHsgbGFiZWw6ICdcdTYzMjVcdTUyNTEnLCBrZXk6ICdKJyB9LFxuICAgICAgfSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhudWxsKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBvdXRzaWRlIHRvdWNoIGdhbWVwYWQgcnVudGltZVxuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHR5cGUgeyBHYW1lU3RhdGVTbmFwc2hvdCB9IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB0eXBlIHsgR2FtZVNjZW5lIH0gZnJvbSAnLi9HYW1lU2NlbmUnO1xuXG5jb25zdCBGT05UX0ZBTUlMWSA9IFwiJ1NpbGtzY3JlZW4nLCAnTm90byBTYW5zIENKSyBTQycsICdQaW5nRmFuZyBTQycsICdNaWNyb3NvZnQgWWFIZWknLCBzYW5zLXNlcmlmXCI7XG5cbmludGVyZmFjZSBDb2RleEVudHJ5IHtcbiAga2V5OiBzdHJpbmc7XG4gIG5hbWU6IHN0cmluZztcbiAgZGVzYzogc3RyaW5nO1xuICBhY2NlbnQ6IHN0cmluZztcbn1cblxuY29uc3QgQ09ERVhfRU5UUklFUzogQ29kZXhFbnRyeVtdID0gW1xuICB7IGtleTogJ2NvaW4nLCBuYW1lOiAnXHU5MUQxXHU1RTAxJywgZGVzYzogJ1x1NjUzNlx1OTZDNlx1NTJBMFx1NTIwNlx1RkYwQ1x1OEJBMVx1NTE2NVx1OTAxQVx1NTE3M1x1NjIxMFx1N0VFOScsIGFjY2VudDogJyNGRUYwOEEnIH0sXG4gIHsga2V5OiAnc2FwcGhpcmUnLCBuYW1lOiAnXHU4NEREXHU1QjlEXHU3N0YzJywgZGVzYzogJ1x1N0EwMFx1NjcwOVx1NUI5RFx1NzI2OVx1RkYwQ1x1OUFEOFx1OTg5RFx1NTIwNlx1NjU3MFx1NTk1Nlx1NTJCMScsIGFjY2VudDogJyM3REQzRkMnIH0sXG4gIHsga2V5OiAnaGVhcnQnLCBuYW1lOiAnXHU3RUEyXHU1RkMzJywgZGVzYzogJ1x1NjA2Mlx1NTkwRDFcdTk4OTdcdTc1MUZcdTU0N0RcdUZGMENcdTZFRTFcdTg4NDBcdTUyQTBcdTUyMDYnLCBhY2NlbnQ6ICcjRkRBNEFGJyB9LFxuICB7IGtleTogJ3N0YXInLCBuYW1lOiAnXHU2NjFGXHU2NjFGJywgZGVzYzogJ1x1OTY5MFx1ODVDRlx1NjYxRlx1OEZCMFx1RkYwQ1x1OEQ4NVx1OUFEOFx1NTIwNlx1NjU3MFx1NTk1Nlx1NTJCMScsIGFjY2VudDogJyNGREUwNDcnIH0sXG4gIHsga2V5OiAnbXVzaHJvb20nLCBuYW1lOiAnXHU4NjExXHU4M0M3JywgZGVzYzogJ1x1ODlFNlx1NTNEMVx1NzdFRFx1NjVGNlx1NzVCRVx1OThDRVx1NTJBMFx1OTAxRicsIGFjY2VudDogJyNGREJBNzQnIH0sXG4gIHsga2V5OiAncG90aW9uJywgbmFtZTogJ1x1ODM2Rlx1NkMzNCcsIGRlc2M6ICdcdTU2REVcdTZFRTFcdTc1MUZcdTU0N0RcdTVFNzZcdTgzQjdcdTVGOTdcdTc1QkVcdTk4Q0VcdTUyQTBcdTkwMUYnLCBhY2NlbnQ6ICcjNjdFOEY5JyB9LFxuXTtcblxuZnVuY3Rpb24gZm9ybWF0VGltZShtczogbnVtYmVyKTogc3RyaW5nIHtcbiAgY29uc3QgdG90YWxTZWMgPSBNYXRoLmZsb29yKG1zIC8gMTAwMCk7XG4gIGNvbnN0IG1pbnMgPSBNYXRoLmZsb29yKHRvdGFsU2VjIC8gNjApO1xuICBjb25zdCBzZWNzID0gdG90YWxTZWMgJSA2MDtcbiAgY29uc3QgdGVudGhzID0gTWF0aC5mbG9vcigobXMgJSAxMDAwKSAvIDEwMCk7XG4gIHJldHVybiBgJHtTdHJpbmcobWlucykucGFkU3RhcnQoMiwgJzAnKX06JHtTdHJpbmcoc2VjcykucGFkU3RhcnQoMiwgJzAnKX0uJHt0ZW50aHN9YDtcbn1cblxuZXhwb3J0IGNsYXNzIEh1ZFNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBsZWZ0Q29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBoZWFydEljb25zOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2VbXSA9IFtdO1xuICBwcml2YXRlIHRpbWVyVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGRlYXRoVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIHByaXZhdGUgcHJvZ3Jlc3NDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHByb2dyZXNzUGN0VGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHByb2dyZXNzQmFyR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuXG4gIHByaXZhdGUgcmlnaHRDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGNvaW5UZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgZ2VtVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIG11dGVCdG4hOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIG11dGVJY29uITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGNvZGV4QnRuITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcblxuICBwcml2YXRlIHRpdGxlT3ZlcmxheSE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgdmljdG9yeU92ZXJsYXkhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHZpY3RvcnlUaW1lVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHZpY3RvcnlEZWF0aFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB2aWN0b3J5Q29pblRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB2aWN0b3J5R2VtVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHZpY3RvcnlTdGFyVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHZpY3RvcnlCZXN0Um93ITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSB2aWN0b3J5QmVzdFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICBwcml2YXRlIGNvZGV4QmFja2Ryb3AhOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIGNvZGV4T3ZlcmxheSE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgY29kZXhPcGVuID0gZmFsc2U7XG4gIHByaXZhdGUgY3VycmVudFNjcmVlbjogR2FtZVN0YXRlU25hcHNob3RbJ3NjcmVlbiddID0gJ3RpdGxlJztcblxuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI6ICgoKSA9PiB2b2lkKSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHN0YXRlSGFuZGxlcjogKChzOiBHYW1lU3RhdGVTbmFwc2hvdCkgPT4gdm9pZCkgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBlc2NLZXk6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXkgfCBudWxsID0gbnVsbDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcignSHVkU2NlbmUnKTtcbiAgfVxuXG4gIHB1YmxpYyBpbml0KCk6IHZvaWQge1xuICAgIHRoaXMuaGVhcnRJY29ucyA9IFtdO1xuICAgIHRoaXMuY29kZXhPcGVuID0gZmFsc2U7XG4gICAgdGhpcy5jdXJyZW50U2NyZWVuID0gJ3RpdGxlJztcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5idWlsZFRvcExlZnRQYW5lbCgpO1xuICAgIHRoaXMuYnVpbGRUb3BDZW50ZXJQcm9ncmVzc0JhcigpO1xuICAgIHRoaXMuYnVpbGRUb3BSaWdodEJhZGdlcygpO1xuICAgIHRoaXMuYnVpbGRUaXRsZU92ZXJsYXkoKTtcbiAgICB0aGlzLmJ1aWxkVmljdG9yeU92ZXJsYXkoKTtcbiAgICB0aGlzLmJ1aWxkQ29kZXhPdmVybGF5KCk7XG4gICAgdGhpcy5sYXlvdXRIdWQoKTtcblxuICAgIGNvbnN0IGdhbWVTY2VuZSA9IHRoaXMuc2NlbmUuZ2V0KCdHYW1lU2NlbmUnKSBhcyBHYW1lU2NlbmU7XG4gICAgdGhpcy5zdGF0ZUhhbmRsZXIgPSAoc25hcDogR2FtZVN0YXRlU25hcHNob3QpID0+IHRoaXMuc3luY0Zyb21TdGF0ZShzbmFwKTtcbiAgICBnYW1lU2NlbmUuZXZlbnRzLm9uKCdzdGF0ZS1jaGFuZ2VkJywgdGhpcy5zdGF0ZUhhbmRsZXIpO1xuXG4gICAgLy8gRVNDIGNsb3NlcyBjb2RleCBtb2RhbCBpZiBvcGVuXG4gICAgaWYgKHRoaXMuaW5wdXQua2V5Ym9hcmQpIHtcbiAgICAgIHRoaXMuZXNjS2V5ID0gdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkVTQyk7XG4gICAgICB0aGlzLmVzY0tleS5vbignZG93bicsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuY29kZXhPcGVuKSB7XG4gICAgICAgICAgdGhpcy5zZXRDb2RleE9wZW4oZmFsc2UpO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBTeW5jIGltbWVkaWF0ZWx5IHdpdGggY3VycmVudCBzdGF0ZVxuICAgIHRoaXMuc3luY0Zyb21TdGF0ZShnYW1lU2NlbmUuZ2V0U3RhdGVTbmFwc2hvdCgpKTtcblxuICAgIHRoaXMucmVzaXplSGFuZGxlciA9ICgpID0+IHRoaXMubGF5b3V0SHVkKCk7XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnJlc2l6ZUhhbmRsZXIpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgICAgIHRoaXMucmVzaXplSGFuZGxlciA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5zdGF0ZUhhbmRsZXIgJiYgZ2FtZVNjZW5lPy5ldmVudHMpIHtcbiAgICAgICAgZ2FtZVNjZW5lLmV2ZW50cy5vZmYoJ3N0YXRlLWNoYW5nZWQnLCB0aGlzLnN0YXRlSGFuZGxlcik7XG4gICAgICAgIHRoaXMuc3RhdGVIYW5kbGVyID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLmVzY0tleSkge1xuICAgICAgICB0aGlzLmVzY0tleS5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMuZXNjS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRUb3BMZWZ0UGFuZWwoKTogdm9pZCB7XG4gICAgdGhpcy5sZWZ0Q29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDEwMCk7XG5cbiAgICAvLyBIZWFydHMgcGlsbFxuICAgIGNvbnN0IGhlYXJ0QmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGhlYXJ0QmcuZmlsbFN0eWxlKDB4MTQxZTM2LCAwLjg2KTtcbiAgICBoZWFydEJnLmZpbGxSb3VuZGVkUmVjdCgwLCAwLCAxMjIsIDMyLCA2KTtcbiAgICBoZWFydEJnLmxpbmVTdHlsZSgyLCAweGY0M2Y1ZSwgMC45KTtcbiAgICBoZWFydEJnLnN0cm9rZVJvdW5kZWRSZWN0KDAsIDAsIDEyMiwgMzIsIDYpO1xuICAgIHRoaXMubGVmdENvbnRhaW5lci5hZGQoaGVhcnRCZyk7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM7IGkrKykge1xuICAgICAgY29uc3QgaCA9IHRoaXMuYWRkLmltYWdlKDI1ICsgaSAqIDM2LCAxNiwgJ2hlYXJ0Jykuc2V0U2NhbGUoMC4xMSk7XG4gICAgICB0aGlzLmhlYXJ0SWNvbnMucHVzaChoKTtcbiAgICAgIHRoaXMubGVmdENvbnRhaW5lci5hZGQoaCk7XG4gICAgfVxuXG4gICAgLy8gSWNvbmlmaWVkIFRpbWVyICsgRGVhdGggQ291bnRlciBwaWxsIChpY29uICsgbnVtYmVyLCB6ZXJvIHRleHQgcHJlZml4ZXMpXG4gICAgY29uc3Qgc3RhdHNCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgc3RhdHNCZy5maWxsU3R5bGUoMHgxNDFlMzYsIDAuODgpO1xuICAgIHN0YXRzQmcuZmlsbFJvdW5kZWRSZWN0KDAsIDM4LCAxNzYsIDI4LCA2KTtcbiAgICBzdGF0c0JnLmxpbmVTdHlsZSgyLCAweDM4YmRmOCwgMC44OCk7XG4gICAgc3RhdHNCZy5zdHJva2VSb3VuZGVkUmVjdCgwLCAzOCwgMTc2LCAyOCwgNik7XG5cbiAgICBjb25zdCBjbG9ja0ljb24gPSB0aGlzLmFkZC5pbWFnZSgxNywgNTIsICd1aV9pY29uX2Nsb2NrJykuc2V0U2NhbGUoMC42Mik7XG4gICAgdGhpcy50aW1lclRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMzEsIDUyLCAnMDA6MDAuMCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9GQU1JTFksXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNGRUYwOEEnLFxuICAgICAgICBwYWRkaW5nOiB7IHRvcDogMiwgYm90dG9tOiAyIH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpO1xuXG4gICAgY29uc3QgZGl2aWRlciA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgxMTQsIDUyLCAnfCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9GQU1JTFksXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGNvbG9yOiAnIzQ3NTU2OScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3Qgc2t1bGxJY29uID0gdGhpcy5hZGQuaW1hZ2UoMTMxLCA1MiwgJ3VpX2ljb25fc2t1bGwnKS5zZXRTY2FsZSgwLjYyKTtcbiAgICB0aGlzLmRlYXRoVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgxNDUsIDUyLCAnMCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9GQU1JTFksXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNDQkQ1RTEnLFxuICAgICAgICBwYWRkaW5nOiB7IHRvcDogMiwgYm90dG9tOiAyIH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpO1xuXG4gICAgdGhpcy5sZWZ0Q29udGFpbmVyLmFkZChbXG4gICAgICBzdGF0c0JnLFxuICAgICAgY2xvY2tJY29uLFxuICAgICAgdGhpcy50aW1lclRleHQsXG4gICAgICBkaXZpZGVyLFxuICAgICAgc2t1bGxJY29uLFxuICAgICAgdGhpcy5kZWF0aFRleHQsXG4gICAgXSk7XG4gICAgdGhpcy5sZWZ0Q29udGFpbmVyLnNldFNjcm9sbEZhY3RvcigwLCAwLCB0cnVlKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRUb3BDZW50ZXJQcm9ncmVzc0JhcigpOiB2b2lkIHtcbiAgICB0aGlzLnByb2dyZXNzQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDEwMCk7XG5cbiAgICAvLyBDb21wYWN0IGljb25pZmllZCBzdW1taXQgYmFyOiBbUGVhayBJY29uXSBbPT09PXw9PT09XSBbMCVdXG4gICAgY29uc3QgcGxhdGVXID0gMjU2O1xuICAgIGNvbnN0IHBsYXRlSCA9IDM4O1xuICAgIGNvbnN0IHBsYXRlID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBwbGF0ZS5maWxsU3R5bGUoMHgxNDFlMzYsIDAuOTIpO1xuICAgIHBsYXRlLmZpbGxSb3VuZGVkUmVjdCgtcGxhdGVXIC8gMiwgMCwgcGxhdGVXLCBwbGF0ZUgsIDgpO1xuICAgIHBsYXRlLmxpbmVTdHlsZSgzLCAweGZiYmYyNCwgMSk7XG4gICAgcGxhdGUuc3Ryb2tlUm91bmRlZFJlY3QoLXBsYXRlVyAvIDIsIDAsIHBsYXRlVywgcGxhdGVILCA4KTtcbiAgICBwbGF0ZS5saW5lU3R5bGUoMSwgMHgzOGJkZjgsIDAuNSk7XG4gICAgcGxhdGUuc3Ryb2tlUm91bmRlZFJlY3QoLXBsYXRlVyAvIDIgKyAzLCAzLCBwbGF0ZVcgLSA2LCBwbGF0ZUggLSA2LCA1KTtcblxuICAgIGNvbnN0IHBlYWtJY29uID0gdGhpcy5hZGQuaW1hZ2UoLXBsYXRlVyAvIDIgKyAyMSwgcGxhdGVIIC8gMiwgJ3VpX2ljb25fcGVhaycpLnNldFNjYWxlKDAuNzUpO1xuXG4gICAgdGhpcy5wcm9ncmVzc0JhckdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG5cbiAgICB0aGlzLnByb2dyZXNzUGN0VGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChwbGF0ZVcgLyAyIC0gMTIsIHBsYXRlSCAvIDIsICcwJScsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9GQU1JTFksXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNGREUwNDcnLFxuICAgICAgICBwYWRkaW5nOiB7IHRvcDogMiwgYm90dG9tOiAyIH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigxLCAwLjUpO1xuXG4gICAgdGhpcy5wcm9ncmVzc0NvbnRhaW5lci5hZGQoW3BsYXRlLCBwZWFrSWNvbiwgdGhpcy5wcm9ncmVzc0JhckdmeCwgdGhpcy5wcm9ncmVzc1BjdFRleHRdKTtcbiAgICB0aGlzLnByb2dyZXNzQ29udGFpbmVyLnNldFNjcm9sbEZhY3RvcigwLCAwLCB0cnVlKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVkcmF3UHJvZ3Jlc3NCYXIoXG4gICAgcGVyY2VudDogbnVtYmVyLFxuICAgIG1pbGVzdG9uZXM6IHsgaWQ6IG51bWJlcjsgcGVyY2VudDogbnVtYmVyOyBhY3RpdmF0ZWQ6IGJvb2xlYW4gfVtdLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5wcm9ncmVzc0JhckdmeDtcbiAgICBnLmNsZWFyKCk7XG5cbiAgICBjb25zdCBiYXJYID0gLTg4O1xuICAgIGNvbnN0IGJhclkgPSAxMjtcbiAgICBjb25zdCBiYXJXID0gMTQ4O1xuICAgIGNvbnN0IGJhckggPSAxNDtcblxuICAgIC8vIFJlY2Vzc2VkIHRyYWNrXG4gICAgZy5maWxsU3R5bGUoMHgwZjE3MmEsIDEpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KGJhclgsIGJhclksIGJhclcsIGJhckgsIDMpO1xuICAgIGcubGluZVN0eWxlKDIsIDB4NDc1NTY5LCAxKTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KGJhclgsIGJhclksIGJhclcsIGJhckgsIDMpO1xuXG4gICAgLy8gUHJvZ3Jlc3MgZmlsbFxuICAgIGNvbnN0IHJhdGlvID0gUGhhc2VyLk1hdGguQ2xhbXAocGVyY2VudCAvIDEwMCwgMCwgMSk7XG4gICAgY29uc3QgZmlsbFcgPSBNYXRoLm1heChyYXRpbyA+IDAgPyA2IDogMCwgTWF0aC5yb3VuZCgoYmFyVyAtIDQpICogcmF0aW8pKTtcbiAgICBpZiAoZmlsbFcgPiAwKSB7XG4gICAgICBjb25zdCBpblNreU1pbmUgPSBwZXJjZW50ID49IDcwO1xuICAgICAgY29uc3QgYmFzZUNvbG9yID0gaW5Ta3lNaW5lID8gMHhmNTllMGIgOiAweDIyYzU1ZTtcbiAgICAgIGNvbnN0IGhpQ29sb3IgPSBpblNreU1pbmUgPyAweGZlZjA4YSA6IDB4YTNlNjM1O1xuICAgICAgZy5maWxsU3R5bGUoYmFzZUNvbG9yLCAxKTtcbiAgICAgIGcuZmlsbFJlY3QoYmFyWCArIDIsIGJhclkgKyAyLCBmaWxsVywgYmFySCAtIDQpO1xuICAgICAgZy5maWxsU3R5bGUoaGlDb2xvciwgMSk7XG4gICAgICBnLmZpbGxSZWN0KGJhclggKyAyLCBiYXJZICsgMiwgZmlsbFcsIDQpO1xuICAgIH1cblxuICAgIC8vIENoZWNrcG9pbnQgbWlsZXN0b25lIHRpY2tzXG4gICAgZm9yIChjb25zdCBjcCBvZiBtaWxlc3RvbmVzKSB7XG4gICAgICBjb25zdCB0eCA9IGJhclggKyAyICsgTWF0aC5yb3VuZCgoYmFyVyAtIDQpICogUGhhc2VyLk1hdGguQ2xhbXAoY3AucGVyY2VudCAvIDEwMCwgMCwgMSkpO1xuICAgICAgZy5maWxsU3R5bGUoY3AuYWN0aXZhdGVkID8gMHg0YWRlODAgOiAweDY0NzQ4YiwgMSk7XG4gICAgICBnLmZpbGxSZWN0KHR4IC0gMSwgYmFyWSArIDEsIDIsIGJhckggLSAyKTtcbiAgICB9XG5cbiAgICAvLyBCcmlnaHQgY2xpbWJlciB0aXAgbWFya2VyXG4gICAgY29uc3QgdGlwWCA9IGJhclggKyAyICsgTWF0aC5yb3VuZCgoYmFyVyAtIDQpICogcmF0aW8pO1xuICAgIGcuZmlsbFN0eWxlKDB4MTQxZTM2LCAxKTtcbiAgICBnLmZpbGxSZWN0KHRpcFggLSAzLCBiYXJZIC0gMiwgNiwgYmFySCArIDQpO1xuICAgIGcuZmlsbFN0eWxlKDB4ZmVmMDhhLCAxKTtcbiAgICBnLmZpbGxSZWN0KHRpcFggLSAyLCBiYXJZIC0gMSwgNCwgYmFySCArIDIpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFRvcFJpZ2h0QmFkZ2VzKCk6IHZvaWQge1xuICAgIHRoaXMucmlnaHRDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMTAwKTtcblxuICAgIC8vIEN1cnJlbmN5IHBpbGw6IFtDb2luIEljb25dIDAgfCBbU2FwcGhpcmUgSWNvbl0gMFxuICAgIGNvbnN0IHBpbGxXID0gMTUyO1xuICAgIGNvbnN0IHBpbGwgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHBpbGwuZmlsbFN0eWxlKDB4MTQxZTM2LCAwLjg4KTtcbiAgICBwaWxsLmZpbGxSb3VuZGVkUmVjdCgtcGlsbFcsIDAsIHBpbGxXLCAzMiwgNik7XG4gICAgcGlsbC5saW5lU3R5bGUoMiwgMHgzOGJkZjgsIDAuOSk7XG4gICAgcGlsbC5zdHJva2VSb3VuZGVkUmVjdCgtcGlsbFcsIDAsIHBpbGxXLCAzMiwgNik7XG5cbiAgICBjb25zdCBjb2luSWNvbiA9IHRoaXMuYWRkLmltYWdlKC1waWxsVyArIDE4LCAxNiwgJ2NvaW4nKS5zZXRTY2FsZSgwLjA4OCk7XG4gICAgdGhpcy5jb2luVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgtcGlsbFcgKyAzNCwgMTYsICcwJywge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX0ZBTUlMWSxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI0ZFRjA4QScsXG4gICAgICAgIHBhZGRpbmc6IHsgdG9wOiAyLCBib3R0b206IDIgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG5cbiAgICBjb25zdCBnZW1JY29uID0gdGhpcy5hZGQuaW1hZ2UoLXBpbGxXICsgOTAsIDE2LCAnc2FwcGhpcmUnKS5zZXRTY2FsZSgwLjA4OCk7XG4gICAgdGhpcy5nZW1UZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KC1waWxsVyArIDEwNiwgMTYsICcwJywge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX0ZBTUlMWSxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzdERDNGQycsXG4gICAgICAgIHBhZGRpbmc6IHsgdG9wOiAyLCBib3R0b206IDIgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG5cbiAgICAvLyBDb2RleCAoQm9vaykgYnV0dG9uXG4gICAgdGhpcy5jb2RleEJ0biA9IHRoaXMuYWRkLmNvbnRhaW5lcigtcGlsbFcgLSAyNCwgMTYpO1xuICAgIGNvbnN0IGNvZGV4QmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNvbnN0IGRyYXdDb2RleEJnID0gKGhvdmVyOiBib29sZWFuKTogdm9pZCA9PiB7XG4gICAgICBjb2RleEJnLmNsZWFyKCk7XG4gICAgICBjb2RleEJnLmZpbGxTdHlsZShob3ZlciA/IDB4MWUyOTNiIDogMHgxNDFlMzYsIDAuOTIpO1xuICAgICAgY29kZXhCZy5maWxsUm91bmRlZFJlY3QoLTE2LCAtMTYsIDMyLCAzMiwgNik7XG4gICAgICBjb2RleEJnLmxpbmVTdHlsZSgyLCBob3ZlciA/IDB4ZmRlMDQ3IDogMHhmNTllMGIsIDAuOTUpO1xuICAgICAgY29kZXhCZy5zdHJva2VSb3VuZGVkUmVjdCgtMTYsIC0xNiwgMzIsIDMyLCA2KTtcbiAgICB9O1xuICAgIGRyYXdDb2RleEJnKGZhbHNlKTtcbiAgICBjb25zdCBjb2RleEljb24gPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAndWlfaWNvbl9jb2RleCcpLnNldFNjYWxlKDAuNzIpO1xuICAgIHRoaXMuY29kZXhCdG4uYWRkKFtjb2RleEJnLCBjb2RleEljb25dKTtcbiAgICB0aGlzLmNvZGV4QnRuLnNldFNpemUoMzIsIDMyKS5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgdGhpcy5jb2RleEJ0bi5vbigncG9pbnRlcm92ZXInLCAoKSA9PiBkcmF3Q29kZXhCZyh0cnVlKSk7XG4gICAgdGhpcy5jb2RleEJ0bi5vbigncG9pbnRlcm91dCcsICgpID0+IGRyYXdDb2RleEJnKGZhbHNlKSk7XG4gICAgdGhpcy5jb2RleEJ0bi5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLnNldENvZGV4T3BlbighdGhpcy5jb2RleE9wZW4pO1xuICAgIH0pO1xuXG4gICAgLy8gTXV0ZSAoU3BlYWtlciBpY29uKSBidXR0b25cbiAgICB0aGlzLm11dGVCdG4gPSB0aGlzLmFkZC5jb250YWluZXIoLXBpbGxXIC0gNjIsIDE2KTtcbiAgICBjb25zdCBtdXRlQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNvbnN0IGRyYXdNdXRlQmcgPSAoaG92ZXI6IGJvb2xlYW4pOiB2b2lkID0+IHtcbiAgICAgIG11dGVCZy5jbGVhcigpO1xuICAgICAgbXV0ZUJnLmZpbGxTdHlsZShob3ZlciA/IDB4MWUyOTNiIDogMHgxNDFlMzYsIDAuOTIpO1xuICAgICAgbXV0ZUJnLmZpbGxSb3VuZGVkUmVjdCgtMTYsIC0xNiwgMzIsIDMyLCA2KTtcbiAgICAgIG11dGVCZy5saW5lU3R5bGUoMiwgaG92ZXIgPyAweGEzZTYzNSA6IDB4NjQ3NDhiLCAwLjk1KTtcbiAgICAgIG11dGVCZy5zdHJva2VSb3VuZGVkUmVjdCgtMTYsIC0xNiwgMzIsIDMyLCA2KTtcbiAgICB9O1xuICAgIGRyYXdNdXRlQmcoZmFsc2UpO1xuICAgIHRoaXMubXV0ZUljb24gPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAndWlfaWNvbl9zb3VuZF9vbicpLnNldFNjYWxlKDAuNzIpO1xuICAgIHRoaXMubXV0ZUJ0bi5hZGQoW211dGVCZywgdGhpcy5tdXRlSWNvbl0pO1xuICAgIHRoaXMubXV0ZUJ0bi5zZXRTaXplKDMyLCAzMikuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHRoaXMubXV0ZUJ0bi5vbigncG9pbnRlcm92ZXInLCAoKSA9PiBkcmF3TXV0ZUJnKHRydWUpKTtcbiAgICB0aGlzLm11dGVCdG4ub24oJ3BvaW50ZXJvdXQnLCAoKSA9PiBkcmF3TXV0ZUJnKGZhbHNlKSk7XG4gICAgdGhpcy5tdXRlQnRuLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGNvbnN0IGdzID0gdGhpcy5zY2VuZS5nZXQoJ0dhbWVTY2VuZScpIGFzIEdhbWVTY2VuZTtcbiAgICAgIGNvbnN0IG11dGVkID0gZ3MuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5tdXRlSWNvbi5zZXRUZXh0dXJlKG11dGVkID8gJ3VpX2ljb25fc291bmRfb2ZmJyA6ICd1aV9pY29uX3NvdW5kX29uJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnJpZ2h0Q29udGFpbmVyLmFkZChbXG4gICAgICBwaWxsLFxuICAgICAgY29pbkljb24sXG4gICAgICB0aGlzLmNvaW5UZXh0LFxuICAgICAgZ2VtSWNvbixcbiAgICAgIHRoaXMuZ2VtVGV4dCxcbiAgICAgIHRoaXMuY29kZXhCdG4sXG4gICAgICB0aGlzLm11dGVCdG4sXG4gICAgXSk7XG4gICAgdGhpcy5yaWdodENvbnRhaW5lci5zZXRTY3JvbGxGYWN0b3IoMCwgMCwgdHJ1ZSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkVGl0bGVPdmVybGF5KCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVPdmVybGF5ID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDIwMCk7XG5cbiAgICBjb25zdCBwYW5lbFcgPSA0NDQ7XG4gICAgY29uc3QgcGFuZWxIID0gMjM2O1xuICAgIGNvbnN0IGJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBiZy5maWxsU3R5bGUoMHgxNDFlMzYsIDAuOSk7XG4gICAgYmcuZmlsbFJvdW5kZWRSZWN0KC1wYW5lbFcgLyAyLCAtcGFuZWxIIC8gMiwgcGFuZWxXLCBwYW5lbEgsIDEyKTtcbiAgICBiZy5saW5lU3R5bGUoNCwgMHgyMmQzZWUsIDEpO1xuICAgIGJnLnN0cm9rZVJvdW5kZWRSZWN0KC1wYW5lbFcgLyAyLCAtcGFuZWxIIC8gMiwgcGFuZWxXLCBwYW5lbEgsIDEyKTtcbiAgICBiZy5saW5lU3R5bGUoMiwgMHhhM2U2MzUsIDAuODUpO1xuICAgIGJnLnN0cm9rZVJvdW5kZWRSZWN0KC1wYW5lbFcgLyAyICsgNiwgLXBhbmVsSCAvIDIgKyA2LCBwYW5lbFcgLSAxMiwgcGFuZWxIIC0gMTIsIDgpO1xuXG4gICAgY29uc3QgdGl0bGUgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTY4LCAnXHU1MENGXHU3RDIwXHU1QzcxXHU5ODc2XHU1OTI3XHU1MTkyXHU5NjY5Jywge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX0ZBTUlMWSxcbiAgICAgICAgZm9udFNpemU6ICczNHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI0ZFRjA4QScsXG4gICAgICAgIHN0cm9rZTogJyMwRjE3MkEnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDYsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgLy8gSWNvbmlmaWVkIFN0YXJ0IENUQSBidXR0b246IFtQbGF5IEljb25dIFx1NUYwMFx1NTlDQlxuICAgIGNvbnN0IGJ0blcgPSAxNzI7XG4gICAgY29uc3QgYnRuSCA9IDQ2O1xuICAgIGNvbnN0IGJ0biA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAyKTtcbiAgICBjb25zdCBidG5CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY29uc3QgZHJhd0J0biA9IChob3ZlcjogYm9vbGVhbik6IHZvaWQgPT4ge1xuICAgICAgYnRuQmcuY2xlYXIoKTtcbiAgICAgIGJ0bkJnLmZpbGxTdHlsZShob3ZlciA/IDB4NGFkZTgwIDogMHgyMmM1NWUsIDEpO1xuICAgICAgYnRuQmcuZmlsbFJvdW5kZWRSZWN0KC1idG5XIC8gMiwgLWJ0bkggLyAyLCBidG5XLCBidG5ILCA4KTtcbiAgICAgIGJ0bkJnLmxpbmVTdHlsZSgzLCAweDE0MWUzNiwgMSk7XG4gICAgICBidG5CZy5zdHJva2VSb3VuZGVkUmVjdCgtYnRuVyAvIDIsIC1idG5IIC8gMiwgYnRuVywgYnRuSCwgOCk7XG4gICAgfTtcbiAgICBkcmF3QnRuKGZhbHNlKTtcblxuICAgIGNvbnN0IHBsYXlJY29uID0gdGhpcy5hZGQuaW1hZ2UoLTMwLCAwLCAndWlfaWNvbl9wbGF5Jykuc2V0U2NhbGUoMC43NSk7XG4gICAgY29uc3QgYnRuVHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDE0LCAwLCAnXHU1RjAwXHU1OUNCJywge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX0ZBTUlMWSxcbiAgICAgICAgZm9udFNpemU6ICcyMXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzE0MUUzNicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgYnRuLmFkZChbYnRuQmcsIHBsYXlJY29uLCBidG5UeHRdKTtcbiAgICBidG4uc2V0U2l6ZShidG5XLCBidG5IKS5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgYnRuLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IGRyYXdCdG4odHJ1ZSkpO1xuICAgIGJ0bi5vbigncG9pbnRlcm91dCcsICgpID0+IGRyYXdCdG4oZmFsc2UpKTtcbiAgICBidG4ub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuY29kZXhPcGVuKSB0aGlzLnNldENvZGV4T3BlbihmYWxzZSk7XG4gICAgICBjb25zdCBncyA9IHRoaXMuc2NlbmUuZ2V0KCdHYW1lU2NlbmUnKSBhcyBHYW1lU2NlbmU7XG4gICAgICBncy5zdGFydFJ1bigpO1xuICAgIH0pO1xuXG4gICAgLy8gSWNvbmlmaWVkIENvbnRyb2xzIFJvdzogNCBjb21wYWN0IGNoaXBzIChrZXljYXAgKyBpY29uICsgMi1jaGFyIGxhYmVsKVxuICAgIGNvbnN0IGNvbnRyb2xzID0gW1xuICAgICAgeyBrZXk6ICdBL0QnLCBpY29uOiAndWlfaWNvbl9tb3ZlJywgbGFiZWw6ICdcdTc5RkJcdTUyQTgnIH0sXG4gICAgICB7IGtleTogJ1x1N0E3QVx1NjgzQycsIGljb246ICd1aV9pY29uX2p1bXAnLCBsYWJlbDogJ1x1OERGM1x1OERDMycgfSxcbiAgICAgIHsga2V5OiAnSicsIGljb246ICd1aV9pY29uX3N3b3JkJywgbGFiZWw6ICdcdTY1M0JcdTUxRkInIH0sXG4gICAgICB7IGtleTogJ1InLCBpY29uOiAndWlfaWNvbl9yZXBsYXknLCBsYWJlbDogJ1x1OTFDRFx1NUYwMCcgfSxcbiAgICBdO1xuICAgIGNvbnN0IGNoaXBXID0gOTQ7XG4gICAgY29uc3QgY2hpcEggPSA1NDtcbiAgICBjb25zdCBjaGlwR2FwID0gMTA7XG4gICAgY29uc3QgdG90YWxXID0gY29udHJvbHMubGVuZ3RoICogY2hpcFcgKyAoY29udHJvbHMubGVuZ3RoIC0gMSkgKiBjaGlwR2FwO1xuICAgIGNvbnN0IHN0YXJ0WCA9IC10b3RhbFcgLyAyICsgY2hpcFcgLyAyO1xuICAgIGNvbnN0IGNoaXBZID0gNzI7XG5cbiAgICBjb25zdCBjaGlwTm9kZXM6IFBoYXNlci5HYW1lT2JqZWN0cy5HYW1lT2JqZWN0W10gPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvbnRyb2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBjID0gY29udHJvbHNbaV07XG4gICAgICBjb25zdCBjeCA9IHN0YXJ0WCArIGkgKiAoY2hpcFcgKyBjaGlwR2FwKTtcbiAgICAgIGNvbnN0IGNoaXAgPSB0aGlzLmFkZC5jb250YWluZXIoY3gsIGNoaXBZKTtcblxuICAgICAgY29uc3QgY0JnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGNCZy5maWxsU3R5bGUoMHgwZjE3MmEsIDAuOTIpO1xuICAgICAgY0JnLmZpbGxSb3VuZGVkUmVjdCgtY2hpcFcgLyAyLCAtY2hpcEggLyAyLCBjaGlwVywgY2hpcEgsIDYpO1xuICAgICAgY0JnLmxpbmVTdHlsZSgyLCAweDMzNDE1NSwgMSk7XG4gICAgICBjQmcuc3Ryb2tlUm91bmRlZFJlY3QoLWNoaXBXIC8gMiwgLWNoaXBIIC8gMiwgY2hpcFcsIGNoaXBILCA2KTtcblxuICAgICAgLy8gS2V5Y2FwIGJhZGdlIGF0IHRvcCBvZiBjaGlwXG4gICAgICBjQmcuZmlsbFN0eWxlKDB4MWUyOTNiLCAxKTtcbiAgICAgIGNCZy5maWxsUm91bmRlZFJlY3QoLTI0LCAtMjEsIDQ4LCAxOCwgNCk7XG4gICAgICBjQmcubGluZVN0eWxlKDEsIDB4NjQ3NDhiLCAxKTtcbiAgICAgIGNCZy5zdHJva2VSb3VuZGVkUmVjdCgtMjQsIC0yMSwgNDgsIDE4LCA0KTtcblxuICAgICAgY29uc3Qga2V5VHh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgLTEyLCBjLmtleSwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRkFNSUxZLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTBweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjRkVGMDhBJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICBjb25zdCBpY29uID0gdGhpcy5hZGQuaW1hZ2UoLTE4LCAxMiwgYy5pY29uKS5zZXRTY2FsZSgwLjU4KTtcbiAgICAgIGNvbnN0IGxibCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDEyLCAxMiwgYy5sYWJlbCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRkFNSUxZLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjRTJFOEYwJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICBjaGlwLmFkZChbY0JnLCBrZXlUeHQsIGljb24sIGxibF0pO1xuICAgICAgY2hpcE5vZGVzLnB1c2goY2hpcCk7XG4gICAgfVxuXG4gICAgdGhpcy50aXRsZU92ZXJsYXkuYWRkKFtiZywgdGl0bGUsIGJ0biwgLi4uY2hpcE5vZGVzXSk7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuc2V0U2Nyb2xsRmFjdG9yKDAsIDAsIHRydWUpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFZpY3RvcnlPdmVybGF5KCk6IHZvaWQge1xuICAgIHRoaXMudmljdG9yeU92ZXJsYXkgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMjEwKS5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIGNvbnN0IHBhbmVsVyA9IDQyMDtcbiAgICBjb25zdCBwYW5lbEggPSAyODA7XG4gICAgY29uc3QgYmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGJnLmZpbGxTdHlsZSgweDE0MWUzNiwgMC45NCk7XG4gICAgYmcuZmlsbFJvdW5kZWRSZWN0KC1wYW5lbFcgLyAyLCAtcGFuZWxIIC8gMiwgcGFuZWxXLCBwYW5lbEgsIDEyKTtcbiAgICBiZy5saW5lU3R5bGUoNCwgMHhmYWNjMTUsIDEpO1xuICAgIGJnLnN0cm9rZVJvdW5kZWRSZWN0KC1wYW5lbFcgLyAyLCAtcGFuZWxIIC8gMiwgcGFuZWxXLCBwYW5lbEgsIDEyKTtcbiAgICBiZy5saW5lU3R5bGUoMiwgMHgzOGJkZjgsIDAuNTUpO1xuICAgIGJnLnN0cm9rZVJvdW5kZWRSZWN0KC1wYW5lbFcgLyAyICsgNiwgLXBhbmVsSCAvIDIgKyA2LCBwYW5lbFcgLSAxMiwgcGFuZWxIIC0gMTIsIDgpO1xuXG4gICAgLy8gSGVhZGVyOiBUcm9waHkgaWNvbiArIHNob3J0IGxhYmVsIFwiXHU3NjdCXHU5ODc2XHU2MjEwXHU1MjlGXCJcbiAgICBjb25zdCB0cm9waHlJY29uID0gdGhpcy5hZGQuaW1hZ2UoLTg2LCAtOTQsICd1aV9pY29uX3Ryb3BoeScpLnNldFNjYWxlKDEuMTUpO1xuICAgIGNvbnN0IGhlYWRpbmcgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMTgsIC05NCwgJ1x1NzY3Qlx1OTg3Nlx1NjIxMFx1NTI5RicsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9GQU1JTFksXG4gICAgICAgIGZvbnRTaXplOiAnMzBweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNGREUwNDcnLFxuICAgICAgICBzdHJva2U6ICcjMEYxNzJBJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA2LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIC8vIFJvdyAxIHN0YXQgcGlsbHM6IFtDbG9ja10gMDA6MDAuMCAgJiAgW1NrdWxsXSAwXG4gICAgY29uc3Qgcm93MUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgcm93MUdmeC5maWxsU3R5bGUoMHgwZjE3MmEsIDAuOTIpO1xuICAgIHJvdzFHZnguZmlsbFJvdW5kZWRSZWN0KC0xNzAsIC01NiwgMTg2LCAzOCwgNik7XG4gICAgcm93MUdmeC5saW5lU3R5bGUoMiwgMHgzOGJkZjgsIDAuOCk7XG4gICAgcm93MUdmeC5zdHJva2VSb3VuZGVkUmVjdCgtMTcwLCAtNTYsIDE4NiwgMzgsIDYpO1xuXG4gICAgcm93MUdmeC5maWxsU3R5bGUoMHgwZjE3MmEsIDAuOTIpO1xuICAgIHJvdzFHZnguZmlsbFJvdW5kZWRSZWN0KDMwLCAtNTYsIDE0MCwgMzgsIDYpO1xuICAgIHJvdzFHZngubGluZVN0eWxlKDIsIDB4ZjQzZjVlLCAwLjgpO1xuICAgIHJvdzFHZnguc3Ryb2tlUm91bmRlZFJlY3QoMzAsIC01NiwgMTQwLCAzOCwgNik7XG5cbiAgICBjb25zdCB2Q2xvY2tJY29uID0gdGhpcy5hZGQuaW1hZ2UoLTE0NiwgLTM3LCAndWlfaWNvbl9jbG9jaycpLnNldFNjYWxlKDAuNzUpO1xuICAgIHRoaXMudmljdG9yeVRpbWVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KC0xMjQsIC0zNywgJzAwOjAwLjAnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRkFNSUxZLFxuICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjRkVGMDhBJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG5cbiAgICBjb25zdCB2U2t1bGxJY29uID0gdGhpcy5hZGQuaW1hZ2UoNTYsIC0zNywgJ3VpX2ljb25fc2t1bGwnKS5zZXRTY2FsZSgwLjc1KTtcbiAgICB0aGlzLnZpY3RvcnlEZWF0aFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoODAsIC0zNywgJzAnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRkFNSUxZLFxuICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjRkRBNEFGJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG5cbiAgICAvLyBSb3cgMiBjb2xsZWN0aWJsZSBwaWxsczogW0NvaW5dIDAgIFtTYXBwaGlyZV0gMCAgW1N0YXJdIDBcbiAgICBjb25zdCByb3cyR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjb25zdCBwaWxsWHMgPSBbLTE3MCwgLTUyLCA2Nl07XG4gICAgY29uc3QgcGlsbFcgPSAxMDQ7XG4gICAgZm9yIChjb25zdCBweCBvZiBwaWxsWHMpIHtcbiAgICAgIHJvdzJHZnguZmlsbFN0eWxlKDB4MGYxNzJhLCAwLjkyKTtcbiAgICAgIHJvdzJHZnguZmlsbFJvdW5kZWRSZWN0KHB4LCAtNiwgcGlsbFcsIDM4LCA2KTtcbiAgICAgIHJvdzJHZngubGluZVN0eWxlKDIsIDB4NDc1NTY5LCAwLjkpO1xuICAgICAgcm93MkdmeC5zdHJva2VSb3VuZGVkUmVjdChweCwgLTYsIHBpbGxXLCAzOCwgNik7XG4gICAgfVxuXG4gICAgY29uc3QgdkNvaW5JY29uID0gdGhpcy5hZGQuaW1hZ2UoLTE0NCwgMTMsICdjb2luJykuc2V0U2NhbGUoMC4xKTtcbiAgICB0aGlzLnZpY3RvcnlDb2luVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgtMTIyLCAxMywgJzAnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRkFNSUxZLFxuICAgICAgICBmb250U2l6ZTogJzE2cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjRkVGMDhBJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG5cbiAgICBjb25zdCB2R2VtSWNvbiA9IHRoaXMuYWRkLmltYWdlKC0yNiwgMTMsICdzYXBwaGlyZScpLnNldFNjYWxlKDAuMSk7XG4gICAgdGhpcy52aWN0b3J5R2VtVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgtNCwgMTMsICcwJywge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX0ZBTUlMWSxcbiAgICAgICAgZm9udFNpemU6ICcxNnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzdERDNGQycsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpO1xuXG4gICAgY29uc3QgdlN0YXJJY29uID0gdGhpcy5hZGQuaW1hZ2UoOTIsIDEzLCAnc3RhcicpLnNldFNjYWxlKDAuMSk7XG4gICAgdGhpcy52aWN0b3J5U3RhclRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMTE0LCAxMywgJzAnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRkFNSUxZLFxuICAgICAgICBmb250U2l6ZTogJzE2cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjRkRFMDQ3JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG5cbiAgICAvLyBCZXN0IHRpbWUgYmFkZ2Ugcm93OiBbVHJvcGh5XSAwMDowMC4wXG4gICAgdGhpcy52aWN0b3J5QmVzdFJvdyA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCA1MCk7XG4gICAgY29uc3QgYmVzdEljb24gPSB0aGlzLmFkZC5pbWFnZSgtNTIsIDAsICd1aV9pY29uX3Ryb3BoeScpLnNldFNjYWxlKDAuNjIpO1xuICAgIHRoaXMudmljdG9yeUJlc3RUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KC0zNCwgMCwgJzAwOjAwLjAnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRkFNSUxZLFxuICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjN0REM0ZDJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG4gICAgdGhpcy52aWN0b3J5QmVzdFJvdy5hZGQoW2Jlc3RJY29uLCB0aGlzLnZpY3RvcnlCZXN0VGV4dF0pO1xuXG4gICAgLy8gUmVwbGF5IENUQSBidXR0b246IFtSZXBsYXkgSWNvbl0gXHU5MUNEXHU3M0E5XG4gICAgY29uc3QgYnRuVyA9IDE2NjtcbiAgICBjb25zdCBidG5IID0gNDQ7XG4gICAgY29uc3QgYnRuID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDk2KTtcbiAgICBjb25zdCBidG5CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY29uc3QgZHJhd0J0biA9IChob3ZlcjogYm9vbGVhbik6IHZvaWQgPT4ge1xuICAgICAgYnRuQmcuY2xlYXIoKTtcbiAgICAgIGJ0bkJnLmZpbGxTdHlsZShob3ZlciA/IDB4MzhiZGY4IDogMHgyMmQzZWUsIDEpO1xuICAgICAgYnRuQmcuZmlsbFJvdW5kZWRSZWN0KC1idG5XIC8gMiwgLWJ0bkggLyAyLCBidG5XLCBidG5ILCA4KTtcbiAgICAgIGJ0bkJnLmxpbmVTdHlsZSgzLCAweDE0MWUzNiwgMSk7XG4gICAgICBidG5CZy5zdHJva2VSb3VuZGVkUmVjdCgtYnRuVyAvIDIsIC1idG5IIC8gMiwgYnRuVywgYnRuSCwgOCk7XG4gICAgfTtcbiAgICBkcmF3QnRuKGZhbHNlKTtcblxuICAgIGNvbnN0IHJlcGxheUljb24gPSB0aGlzLmFkZC5pbWFnZSgtMjgsIDAsICd1aV9pY29uX3JlcGxheScpLnNldFNjYWxlKDAuNzUpO1xuICAgIGNvbnN0IGJ0blR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgxNCwgMCwgJ1x1OTFDRFx1NzNBOScsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9GQU1JTFksXG4gICAgICAgIGZvbnRTaXplOiAnMTlweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyMxNDFFMzYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGJ0bi5hZGQoW2J0bkJnLCByZXBsYXlJY29uLCBidG5UeHRdKTtcbiAgICBidG4uc2V0U2l6ZShidG5XLCBidG5IKS5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgYnRuLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IGRyYXdCdG4odHJ1ZSkpO1xuICAgIGJ0bi5vbigncG9pbnRlcm91dCcsICgpID0+IGRyYXdCdG4oZmFsc2UpKTtcbiAgICBidG4ub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgY29uc3QgZ3MgPSB0aGlzLnNjZW5lLmdldCgnR2FtZVNjZW5lJykgYXMgR2FtZVNjZW5lO1xuICAgICAgZ3MucmVzdGFydFJ1bigpO1xuICAgIH0pO1xuXG4gICAgdGhpcy52aWN0b3J5T3ZlcmxheS5hZGQoW1xuICAgICAgYmcsXG4gICAgICB0cm9waHlJY29uLFxuICAgICAgaGVhZGluZyxcbiAgICAgIHJvdzFHZngsXG4gICAgICB2Q2xvY2tJY29uLFxuICAgICAgdGhpcy52aWN0b3J5VGltZVRleHQsXG4gICAgICB2U2t1bGxJY29uLFxuICAgICAgdGhpcy52aWN0b3J5RGVhdGhUZXh0LFxuICAgICAgcm93MkdmeCxcbiAgICAgIHZDb2luSWNvbixcbiAgICAgIHRoaXMudmljdG9yeUNvaW5UZXh0LFxuICAgICAgdkdlbUljb24sXG4gICAgICB0aGlzLnZpY3RvcnlHZW1UZXh0LFxuICAgICAgdlN0YXJJY29uLFxuICAgICAgdGhpcy52aWN0b3J5U3RhclRleHQsXG4gICAgICB0aGlzLnZpY3RvcnlCZXN0Um93LFxuICAgICAgYnRuLFxuICAgIF0pO1xuICAgIHRoaXMudmljdG9yeU92ZXJsYXkuc2V0U2Nyb2xsRmFjdG9yKDAsIDAsIHRydWUpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZENvZGV4T3ZlcmxheSgpOiB2b2lkIHtcbiAgICAvLyBDbGlja2FibGUgZGltbWVkIGJhY2tkcm9wIGJlaGluZCB0aGUgY29kZXggcGFuZWxcbiAgICB0aGlzLmNvZGV4QmFja2Ryb3AgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCAxMjgwLCA3MjAsIDB4MDkwZDFhLCAwLjY1KVxuICAgICAgLnNldE9yaWdpbigwLCAwKVxuICAgICAgLnNldERlcHRoKDIxOClcbiAgICAgIC5zZXRTY3JvbGxGYWN0b3IoMClcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKVxuICAgICAgLnNldEludGVyYWN0aXZlKCk7XG4gICAgdGhpcy5jb2RleEJhY2tkcm9wLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc2V0Q29kZXhPcGVuKGZhbHNlKTtcbiAgICB9KTtcblxuICAgIHRoaXMuY29kZXhPdmVybGF5ID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDIyMCkuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICBjb25zdCBwYW5lbFcgPSA0MzY7XG4gICAgY29uc3QgcGFuZWxIID0gMzc2O1xuICAgIGNvbnN0IGJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBiZy5maWxsU3R5bGUoMHgxNDFlMzYsIDAuOTYpO1xuICAgIGJnLmZpbGxSb3VuZGVkUmVjdCgtcGFuZWxXIC8gMiwgLXBhbmVsSCAvIDIsIHBhbmVsVywgcGFuZWxILCAxMik7XG4gICAgYmcubGluZVN0eWxlKDQsIDB4ZjU5ZTBiLCAxKTtcbiAgICBiZy5zdHJva2VSb3VuZGVkUmVjdCgtcGFuZWxXIC8gMiwgLXBhbmVsSCAvIDIsIHBhbmVsVywgcGFuZWxILCAxMik7XG4gICAgYmcubGluZVN0eWxlKDIsIDB4MzhiZGY4LCAwLjUpO1xuICAgIGJnLnN0cm9rZVJvdW5kZWRSZWN0KC1wYW5lbFcgLyAyICsgNiwgLXBhbmVsSCAvIDIgKyA2LCBwYW5lbFcgLSAxMiwgcGFuZWxIIC0gMTIsIDgpO1xuXG4gICAgLy8gSGVhZGVyOiBbQ29kZXggSWNvbl0gXHU1NkZFXHU5Mjc0ICAuLi4gIFtDbG9zZSBYXVxuICAgIGNvbnN0IGhlYWRlckljb24gPSB0aGlzLmFkZC5pbWFnZSgtcGFuZWxXIC8gMiArIDMyLCAtcGFuZWxIIC8gMiArIDMwLCAndWlfaWNvbl9jb2RleCcpLnNldFNjYWxlKDAuOCk7XG4gICAgY29uc3QgaGVhZGVyVGl0bGUgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoLXBhbmVsVyAvIDIgKyA1MiwgLXBhbmVsSCAvIDIgKyAzMCwgJ1x1NTZGRVx1OTI3NCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9GQU1JTFksXG4gICAgICAgIGZvbnRTaXplOiAnMjBweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNGRUYwOEEnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgIGNvbnN0IGNsb3NlQnRuID0gdGhpcy5hZGQuY29udGFpbmVyKHBhbmVsVyAvIDIgLSAyOCwgLXBhbmVsSCAvIDIgKyAzMCk7XG4gICAgY29uc3QgY2xvc2VCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY29uc3QgZHJhd0Nsb3NlQmcgPSAoaG92ZXI6IGJvb2xlYW4pOiB2b2lkID0+IHtcbiAgICAgIGNsb3NlQmcuY2xlYXIoKTtcbiAgICAgIGNsb3NlQmcuZmlsbFN0eWxlKGhvdmVyID8gMHgzMzQxNTUgOiAweDBmMTcyYSwgMSk7XG4gICAgICBjbG9zZUJnLmZpbGxSb3VuZGVkUmVjdCgtMTUsIC0xNSwgMzAsIDMwLCA2KTtcbiAgICAgIGNsb3NlQmcubGluZVN0eWxlKDIsIGhvdmVyID8gMHhmYjcxODUgOiAweDY0NzQ4YiwgMSk7XG4gICAgICBjbG9zZUJnLnN0cm9rZVJvdW5kZWRSZWN0KC0xNSwgLTE1LCAzMCwgMzAsIDYpO1xuICAgIH07XG4gICAgZHJhd0Nsb3NlQmcoZmFsc2UpO1xuICAgIGNvbnN0IGNsb3NlSWNvbiA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICd1aV9pY29uX2Nsb3NlJykuc2V0U2NhbGUoMC42NSk7XG4gICAgY2xvc2VCdG4uYWRkKFtjbG9zZUJnLCBjbG9zZUljb25dKTtcbiAgICBjbG9zZUJ0bi5zZXRTaXplKDMwLCAzMCkuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIGNsb3NlQnRuLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IGRyYXdDbG9zZUJnKHRydWUpKTtcbiAgICBjbG9zZUJ0bi5vbigncG9pbnRlcm91dCcsICgpID0+IGRyYXdDbG9zZUJnKGZhbHNlKSk7XG4gICAgY2xvc2VCdG4ub24oJ3BvaW50ZXJkb3duJywgKCkgPT4gdGhpcy5zZXRDb2RleE9wZW4oZmFsc2UpKTtcblxuICAgIGNvbnN0IHJvd3M6IFBoYXNlci5HYW1lT2JqZWN0cy5HYW1lT2JqZWN0W10gPSBbYmcsIGhlYWRlckljb24sIGhlYWRlclRpdGxlLCBjbG9zZUJ0bl07XG5cbiAgICAvLyA2IENvbGxlY3RpYmxlIFJvd3M6IEljb24gKyBTaG9ydCBOYW1lICsgMS1saW5lIGRlc2NyaXB0aW9uXG4gICAgY29uc3Qgcm93VyA9IHBhbmVsVyAtIDM2O1xuICAgIGNvbnN0IHJvd0ggPSA0NDtcbiAgICBjb25zdCByb3dHYXAgPSA2O1xuICAgIGNvbnN0IGZpcnN0WSA9IC1wYW5lbEggLyAyICsgODA7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IENPREVYX0VOVFJJRVMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IGVudHJ5ID0gQ09ERVhfRU5UUklFU1tpXTtcbiAgICAgIGNvbnN0IHJ5ID0gZmlyc3RZICsgaSAqIChyb3dIICsgcm93R2FwKTtcblxuICAgICAgY29uc3Qgcm93R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIHJvd0dmeC5maWxsU3R5bGUoMHgwZjE3MmEsIDAuOTIpO1xuICAgICAgcm93R2Z4LmZpbGxSb3VuZGVkUmVjdCgtcm93VyAvIDIsIHJ5IC0gcm93SCAvIDIsIHJvd1csIHJvd0gsIDYpO1xuICAgICAgcm93R2Z4LmxpbmVTdHlsZSgyLCAweDMzNDE1NSwgMSk7XG4gICAgICByb3dHZnguc3Ryb2tlUm91bmRlZFJlY3QoLXJvd1cgLyAyLCByeSAtIHJvd0ggLyAyLCByb3dXLCByb3dILCA2KTtcblxuICAgICAgLy8gU3VidGxlIGljb24gc2xvdCBwbGF0ZVxuICAgICAgcm93R2Z4LmZpbGxTdHlsZSgweDFlMjkzYiwgMSk7XG4gICAgICByb3dHZnguZmlsbFJvdW5kZWRSZWN0KC1yb3dXIC8gMiArIDYsIHJ5IC0gMTcsIDM0LCAzNCwgNSk7XG5cbiAgICAgIGNvbnN0IGljb24gPSB0aGlzLmFkZC5pbWFnZSgtcm93VyAvIDIgKyAyMywgcnksIGVudHJ5LmtleSkuc2V0U2NhbGUoMC4xMSk7XG5cbiAgICAgIGNvbnN0IG5hbWVUeHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgtcm93VyAvIDIgKyA1MiwgcnksIGVudHJ5Lm5hbWUsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiBGT05UX0ZBTUlMWSxcbiAgICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiBlbnRyeS5hY2NlbnQsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgICAgY29uc3QgZGVzY1R4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KC1yb3dXIC8gMiArIDExNiwgcnksIGVudHJ5LmRlc2MsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiBGT05UX0ZBTUlMWSxcbiAgICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICAgIGNvbG9yOiAnI0UyRThGMCcsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgICAgcm93cy5wdXNoKHJvd0dmeCwgaWNvbiwgbmFtZVR4dCwgZGVzY1R4dCk7XG4gICAgfVxuXG4gICAgdGhpcy5jb2RleE92ZXJsYXkuYWRkKHJvd3MpO1xuICAgIHRoaXMuY29kZXhPdmVybGF5LnNldFNjcm9sbEZhY3RvcigwLCAwLCB0cnVlKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRDb2RleE9wZW4ob3BlbjogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuY29kZXhPcGVuID0gb3BlbjtcbiAgICB0aGlzLmNvZGV4QmFja2Ryb3Auc2V0VmlzaWJsZShvcGVuKTtcbiAgICB0aGlzLmNvZGV4T3ZlcmxheS5zZXRWaXNpYmxlKG9wZW4pO1xuXG4gICAgY29uc3QgZ3MgPSB0aGlzLnNjZW5lLmdldCgnR2FtZVNjZW5lJykgYXMgR2FtZVNjZW5lIHwgdW5kZWZpbmVkO1xuICAgIGlmIChncyAmJiB0aGlzLmN1cnJlbnRTY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgZ3Muc2V0UGF1c2VkKG9wZW4pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0SHVkKCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcblxuICAgIGNvbnN0IGNvbXBhY3QgPSB3IDwgNzgwO1xuICAgIGNvbnN0IHNpZGVTY2FsZSA9IGNvbXBhY3QgPyBNYXRoLm1heCgwLjc2LCB3IC8gNjgwKSA6IDE7XG4gICAgY29uc3QgYmFyU2NhbGUgPSBjb21wYWN0ID8gTWF0aC5taW4oMC45MiwgKHcgLSAzMikgLyAyNTYpIDogMTtcblxuICAgIHRoaXMubGVmdENvbnRhaW5lci5zZXRQb3NpdGlvbigxNCwgMTIpLnNldFNjYWxlKHNpZGVTY2FsZSk7XG4gICAgdGhpcy5yaWdodENvbnRhaW5lci5zZXRQb3NpdGlvbih3IC0gMTQsIDEyKS5zZXRTY2FsZShzaWRlU2NhbGUpO1xuXG4gICAgaWYgKGNvbXBhY3QpIHtcbiAgICAgIHRoaXMucHJvZ3Jlc3NDb250YWluZXIuc2V0UG9zaXRpb24odyAvIDIsIDEyICsgTWF0aC5yb3VuZCg3MCAqIHNpZGVTY2FsZSkpLnNldFNjYWxlKGJhclNjYWxlKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5wcm9ncmVzc0NvbnRhaW5lci5zZXRQb3NpdGlvbih3IC8gMiwgMTIpLnNldFNjYWxlKDEpO1xuICAgIH1cblxuICAgIHRoaXMudGl0bGVPdmVybGF5LnNldFBvc2l0aW9uKHcgLyAyLCBoIC8gMik7XG4gICAgdGhpcy52aWN0b3J5T3ZlcmxheS5zZXRQb3NpdGlvbih3IC8gMiwgaCAvIDIpO1xuICAgIHRoaXMuY29kZXhPdmVybGF5LnNldFBvc2l0aW9uKHcgLyAyLCBoIC8gMik7XG4gICAgdGhpcy5jb2RleEJhY2tkcm9wLnNldFNpemUodywgaCk7XG5cbiAgICBjb25zdCB1aVNjYWxlID0gdyA8IDUyMCA/IE1hdGgubWF4KDAuNzQsIHcgLyA1MjApIDogMTtcbiAgICBjb25zdCBjb2RleFNjYWxlID0gTWF0aC5taW4oMSwgKHcgLSAyOCkgLyA0MzYsIChoIC0gMjgpIC8gMzc2KTtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5zZXRTY2FsZSh1aVNjYWxlKTtcbiAgICB0aGlzLnZpY3RvcnlPdmVybGF5LnNldFNjYWxlKHVpU2NhbGUpO1xuICAgIHRoaXMuY29kZXhPdmVybGF5LnNldFNjYWxlKE1hdGgubWF4KDAuNjgsIGNvZGV4U2NhbGUpKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY0Zyb21TdGF0ZShzOiBHYW1lU3RhdGVTbmFwc2hvdCk6IHZvaWQge1xuICAgIHRoaXMuY3VycmVudFNjcmVlbiA9IHMuc2NyZWVuO1xuXG4gICAgLy8gVXBkYXRlIDMgcGl4ZWwgaGVhcnRzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLmhlYXJ0SWNvbnMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IGZpbGxlZCA9IGkgPCBzLmxpdmVzO1xuICAgICAgdGhpcy5oZWFydEljb25zW2ldLnNldFRleHR1cmUoZmlsbGVkID8gJ2hlYXJ0JyA6ICdodWRfaGVhcnRfZW1wdHknKTtcbiAgICAgIHRoaXMuaGVhcnRJY29uc1tpXS5zZXRTY2FsZShmaWxsZWQgPyAwLjExIDogMC45KTtcbiAgICB9XG5cbiAgICAvLyBJY29uaWZpZWQgdGltZXIgJiBkZWF0aCBjb3VudHMgKG51bWJlcnMgb25seSlcbiAgICB0aGlzLnRpbWVyVGV4dC5zZXRUZXh0KGZvcm1hdFRpbWUocy5lbGFwc2VkTXMpKTtcbiAgICB0aGlzLmRlYXRoVGV4dC5zZXRUZXh0KFN0cmluZyhzLmRlYXRocykpLnNldENvbG9yKHMuZGVhdGhzID4gMCA/ICcjRkI3MTg1JyA6ICcjQ0JENUUxJyk7XG5cbiAgICAvLyBJY29uaWZpZWQgc3VtbWl0IHByb2dyZXNzIGJhclxuICAgIHRoaXMucHJvZ3Jlc3NQY3RUZXh0LnNldFRleHQoYCR7cy5hbHRpdHVkZVBlcmNlbnR9JWApO1xuICAgIHRoaXMucmVkcmF3UHJvZ3Jlc3NCYXIocy5hbHRpdHVkZVBlcmNlbnQsIHMuY2hlY2twb2ludE1pbGVzdG9uZXMpO1xuXG4gICAgLy8gVG9wLXJpZ2h0IGNvaW4gJiBzYXBwaGlyZSBjb3VudHNcbiAgICB0aGlzLmNvaW5UZXh0LnNldFRleHQoU3RyaW5nKHMuY29pbnMpKTtcbiAgICB0aGlzLmdlbVRleHQuc2V0VGV4dChTdHJpbmcocy5zYXBwaGlyZXMpKTtcblxuICAgIHRoaXMudGl0bGVPdmVybGF5LnNldFZpc2libGUocy5zY3JlZW4gPT09ICd0aXRsZScpO1xuICAgIHRoaXMudmljdG9yeU92ZXJsYXkuc2V0VmlzaWJsZShzLnNjcmVlbiA9PT0gJ3ZpY3RvcnknKTtcblxuICAgIGlmIChzLnNjcmVlbiA9PT0gJ3ZpY3RvcnknKSB7XG4gICAgICBpZiAodGhpcy5jb2RleE9wZW4pIHRoaXMuc2V0Q29kZXhPcGVuKGZhbHNlKTtcbiAgICAgIHRoaXMudmljdG9yeVRpbWVUZXh0LnNldFRleHQoZm9ybWF0VGltZShzLmVsYXBzZWRNcykpO1xuICAgICAgdGhpcy52aWN0b3J5RGVhdGhUZXh0LnNldFRleHQoU3RyaW5nKHMuZGVhdGhzKSk7XG4gICAgICB0aGlzLnZpY3RvcnlDb2luVGV4dC5zZXRUZXh0KFN0cmluZyhzLmNvaW5zKSk7XG4gICAgICB0aGlzLnZpY3RvcnlHZW1UZXh0LnNldFRleHQoU3RyaW5nKHMuc2FwcGhpcmVzKSk7XG4gICAgICB0aGlzLnZpY3RvcnlTdGFyVGV4dC5zZXRUZXh0KFN0cmluZyhzLnN0YXJzKSk7XG4gICAgICBpZiAocy5iZXN0VGltZU1zICE9PSBudWxsKSB7XG4gICAgICAgIHRoaXMudmljdG9yeUJlc3RSb3cuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgICAgdGhpcy52aWN0b3J5QmVzdFRleHQuc2V0VGV4dChmb3JtYXRUaW1lKHMuYmVzdFRpbWVNcykpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy52aWN0b3J5QmVzdFJvdy5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDQW5CLHNCQUFtQjs7O0FDWVosV0FBUyxvQkFBb0IsT0FBMkI7QUFDN0QseUJBQXFCLE9BQU8sa0JBQWtCO0FBQzlDLHdCQUFvQixPQUFPLGlCQUFpQjtBQUM1QyxzQkFBa0IsT0FBTyxlQUFlO0FBQ3hDLHVCQUFtQixPQUFPLGdCQUFnQjtBQUMxQyxzQkFBa0IsT0FBTyxlQUFlO0FBQ3hDLHVCQUFtQixPQUFPLGdCQUFnQjtBQUMxQyw2QkFBeUIsT0FBTyxtQkFBbUI7QUFDbkQsd0JBQW9CLE9BQU8sZ0JBQWdCO0FBQzNDLDJCQUF1QixPQUFPLG9CQUFvQjtBQUNsRCwwQkFBc0IsT0FBTyxhQUFhO0FBQzFDLG1CQUFlLE9BQU8sV0FBVztBQUNqQywrQkFBMkIsT0FBTyxlQUFlO0FBQ2pELDRCQUF3QixPQUFPLGlCQUFpQjtBQUNoRCwwQkFBc0IsT0FBTyxVQUFVO0FBQ3ZDLCtCQUEyQixPQUFPLFVBQVU7QUFHNUMsb0JBQWdCLE9BQU8sZUFBZTtBQUN0QyxvQkFBZ0IsT0FBTyxlQUFlO0FBQ3RDLG1CQUFlLE9BQU8sY0FBYztBQUNwQyxzQkFBa0IsT0FBTyxrQkFBa0I7QUFDM0MsdUJBQW1CLE9BQU8sbUJBQW1CO0FBQzdDLG9CQUFnQixPQUFPLGVBQWU7QUFDdEMsb0JBQWdCLE9BQU8sZUFBZTtBQUN0QyxtQkFBZSxPQUFPLGNBQWM7QUFDcEMscUJBQWlCLE9BQU8sZ0JBQWdCO0FBQ3hDLG1CQUFlLE9BQU8sY0FBYztBQUNwQyxtQkFBZSxPQUFPLGNBQWM7QUFDcEMsb0JBQWdCLE9BQU8sZUFBZTtBQUN0QyxxQkFBaUIsT0FBTyxnQkFBZ0I7QUFHeEMsMEJBQXNCLE9BQU8seUJBQXlCLEtBQUs7QUFDM0QsMEJBQXNCLE9BQU8sMkJBQTJCLElBQUk7QUFDNUQsd0JBQW9CLE9BQU8saUJBQWlCO0FBQzVDLDRCQUF3QixPQUFPLHFCQUFxQjtBQUNwRCx1QkFBbUIsT0FBTyxnQkFBZ0I7QUFBQSxFQUM1QztBQUVBLFdBQVMsV0FDUCxPQUNBLEtBQ0EsR0FDQSxHQUNBLE1BQ007QUFDTixRQUFJLE1BQU0sU0FBUyxPQUFPLEdBQUcsRUFBRztBQUNoQyxVQUFNLE1BQU0sTUFBTSxTQUFTLGFBQWEsS0FBSyxHQUFHLENBQUM7QUFDakQsUUFBSSxDQUFDLElBQUs7QUFDVixVQUFNLE1BQU0sSUFBSSxXQUFXO0FBQzNCLFFBQUksd0JBQXdCO0FBQzVCLFNBQUssR0FBRztBQUNSLFFBQUksUUFBUTtBQUFBLEVBQ2Q7QUFFQSxXQUFTLEdBQUcsS0FBK0IsR0FBVyxHQUFXLEdBQVcsR0FBVyxPQUFxQjtBQUMxRyxRQUFJLFlBQVk7QUFDaEIsUUFBSSxTQUFTLElBQUksR0FBRyxJQUFJLEdBQUcsSUFBSSxHQUFHLElBQUksQ0FBQztBQUFBLEVBQ3pDO0FBRUEsV0FBUyxxQkFBcUIsT0FBcUIsS0FBbUI7QUFFcEUsZUFBVyxPQUFPLEtBQUssSUFBSSxJQUFJLENBQUMsUUFBUTtBQUV0QyxTQUFHLEtBQUssR0FBRyxHQUFHLElBQUksSUFBSSxTQUFTO0FBRS9CLFNBQUcsS0FBSyxHQUFHLEdBQUcsR0FBRyxHQUFHLFNBQVM7QUFDN0IsU0FBRyxLQUFLLEdBQUcsR0FBRyxHQUFHLEdBQUcsU0FBUztBQUM3QixTQUFHLEtBQUssR0FBRyxJQUFJLEdBQUcsR0FBRyxTQUFTO0FBRTlCLFNBQUcsS0FBSyxHQUFHLElBQUksR0FBRyxHQUFHLFNBQVM7QUFDOUIsU0FBRyxLQUFLLEdBQUcsSUFBSSxHQUFHLEdBQUcsU0FBUztBQUM5QixTQUFHLEtBQUssSUFBSSxJQUFJLEdBQUcsR0FBRyxTQUFTO0FBRS9CLFNBQUcsS0FBSyxHQUFHLElBQUksSUFBSSxHQUFHLFNBQVM7QUFHL0IsU0FBRyxLQUFLLEdBQUcsR0FBRyxJQUFJLEdBQUcsU0FBUztBQUU5QixTQUFHLEtBQUssR0FBRyxHQUFHLElBQUksR0FBRyxTQUFTO0FBRTlCLFNBQUcsS0FBSyxHQUFHLEdBQUcsSUFBSSxHQUFHLFNBQVM7QUFFOUIsWUFBTSxXQUFXO0FBQUEsUUFDZixDQUFDLEdBQUcsR0FBRyxHQUFHLENBQUM7QUFBQSxRQUNYLENBQUMsR0FBRyxHQUFHLEdBQUcsQ0FBQztBQUFBLFFBQ1gsQ0FBQyxHQUFHLEdBQUcsR0FBRyxDQUFDO0FBQUEsUUFDWCxDQUFDLElBQUksR0FBRyxHQUFHLENBQUM7QUFBQSxRQUNaLENBQUMsSUFBSSxHQUFHLEdBQUcsQ0FBQztBQUFBLE1BQ2Q7QUFDQSxpQkFBVyxDQUFDLEdBQUcsR0FBRyxHQUFHLENBQUMsS0FBSyxVQUFVO0FBQ25DLFdBQUcsS0FBSyxHQUFHLEdBQUcsR0FBRyxHQUFHLFNBQVM7QUFDN0IsV0FBRyxLQUFLLEdBQUcsSUFBSSxHQUFHLEdBQUcsR0FBRyxTQUFTO0FBQUEsTUFDbkM7QUFFQSxTQUFHLEtBQUssR0FBRyxHQUFHLEdBQUcsR0FBRyxTQUFTO0FBQzdCLFNBQUcsS0FBSyxHQUFHLEdBQUcsR0FBRyxHQUFHLFNBQVM7QUFDN0IsU0FBRyxLQUFLLElBQUksR0FBRyxHQUFHLEdBQUcsU0FBUztBQUU5QixTQUFHLEtBQUssR0FBRyxHQUFHLEdBQUcsR0FBRyxTQUFTO0FBQzdCLFNBQUcsS0FBSyxHQUFHLEdBQUcsR0FBRyxHQUFHLFNBQVM7QUFBQSxJQUMvQixDQUFDO0FBQUEsRUFDSDtBQUVBLFdBQVMsb0JBQW9CLE9BQXFCLEtBQW1CO0FBQ25FLGVBQVcsT0FBTyxLQUFLLElBQUksSUFBSSxDQUFDLFFBQVE7QUFFdEMsU0FBRyxLQUFLLEdBQUcsR0FBRyxJQUFJLElBQUksU0FBUztBQUUvQixTQUFHLEtBQUssR0FBRyxHQUFHLEdBQUcsR0FBRyxTQUFTO0FBQzdCLFNBQUcsS0FBSyxHQUFHLEdBQUcsR0FBRyxHQUFHLFNBQVM7QUFDN0IsU0FBRyxLQUFLLElBQUksR0FBRyxHQUFHLEdBQUcsU0FBUztBQUM5QixTQUFHLEtBQUssR0FBRyxHQUFHLEdBQUcsR0FBRyxTQUFTO0FBQzdCLFNBQUcsS0FBSyxHQUFHLEdBQUcsR0FBRyxHQUFHLFNBQVM7QUFDN0IsU0FBRyxLQUFLLEdBQUcsSUFBSSxHQUFHLEdBQUcsU0FBUztBQUU5QixTQUFHLEtBQUssR0FBRyxHQUFHLEdBQUcsR0FBRyxTQUFTO0FBQzdCLFNBQUcsS0FBSyxHQUFHLEdBQUcsR0FBRyxHQUFHLFNBQVM7QUFDN0IsU0FBRyxLQUFLLElBQUksR0FBRyxHQUFHLEdBQUcsU0FBUztBQUM5QixTQUFHLEtBQUssR0FBRyxJQUFJLEdBQUcsR0FBRyxTQUFTO0FBQUEsSUFDaEMsQ0FBQztBQUFBLEVBQ0g7QUFFQSxXQUFTLGtCQUFrQixPQUFxQixLQUFtQjtBQUNqRSxlQUFXLE9BQU8sS0FBSyxJQUFJLElBQUksQ0FBQyxRQUFRO0FBRXRDLFNBQUcsS0FBSyxHQUFHLEdBQUcsSUFBSSxJQUFJLFNBQVM7QUFDL0IsU0FBRyxLQUFLLEdBQUcsR0FBRyxHQUFHLEdBQUcsU0FBUztBQUM3QixTQUFHLEtBQUssR0FBRyxHQUFHLEdBQUcsR0FBRyxTQUFTO0FBQzdCLFNBQUcsS0FBSyxHQUFHLElBQUksR0FBRyxHQUFHLFNBQVM7QUFDOUIsU0FBRyxLQUFLLEdBQUcsSUFBSSxHQUFHLEdBQUcsU0FBUztBQUU5QixTQUFHLEtBQUssR0FBRyxHQUFHLElBQUksR0FBRyxTQUFTO0FBQzlCLFNBQUcsS0FBSyxHQUFHLEdBQUcsR0FBRyxHQUFHLFNBQVM7QUFDN0IsU0FBRyxLQUFLLEdBQUcsSUFBSSxHQUFHLEdBQUcsU0FBUztBQUM5QixTQUFHLEtBQUssSUFBSSxJQUFJLEdBQUcsR0FBRyxTQUFTO0FBQy9CLFNBQUcsS0FBSyxHQUFHLElBQUksSUFBSSxHQUFHLFNBQVM7QUFFL0IsU0FBRyxLQUFLLEdBQUcsR0FBRyxJQUFJLEdBQUcsU0FBUztBQUM5QixTQUFHLEtBQUssR0FBRyxHQUFHLElBQUksR0FBRyxTQUFTO0FBQzlCLFNBQUcsS0FBSyxHQUFHLEdBQUcsSUFBSSxHQUFHLFNBQVM7QUFDOUIsU0FBRyxLQUFLLEdBQUcsR0FBRyxHQUFHLEdBQUcsU0FBUztBQUM3QixTQUFHLEtBQUssSUFBSSxHQUFHLEdBQUcsR0FBRyxTQUFTO0FBQzlCLFNBQUcsS0FBSyxHQUFHLEdBQUcsSUFBSSxHQUFHLFNBQVM7QUFDOUIsU0FBRyxLQUFLLEdBQUcsR0FBRyxHQUFHLEdBQUcsU0FBUztBQUM3QixTQUFHLEtBQUssSUFBSSxHQUFHLEdBQUcsR0FBRyxTQUFTO0FBQUEsSUFDaEMsQ0FBQztBQUFBLEVBQ0g7QUFFQSxXQUFTLG1CQUFtQixPQUFxQixLQUFtQjtBQUNsRSxlQUFXLE9BQU8sS0FBSyxJQUFJLElBQUksQ0FBQyxRQUFRO0FBQ3RDLFNBQUcsS0FBSyxHQUFHLEdBQUcsSUFBSSxJQUFJLFNBQVM7QUFDL0IsU0FBRyxLQUFLLEdBQUcsR0FBRyxHQUFHLEdBQUcsU0FBUztBQUM3QixTQUFHLEtBQUssR0FBRyxHQUFHLEdBQUcsR0FBRyxTQUFTO0FBQzdCLFNBQUcsS0FBSyxHQUFHLEdBQUcsR0FBRyxHQUFHLFNBQVM7QUFDN0IsU0FBRyxLQUFLLEdBQUcsR0FBRyxHQUFHLEdBQUcsU0FBUztBQUM3QixTQUFHLEtBQUssSUFBSSxHQUFHLEdBQUcsR0FBRyxTQUFTO0FBQzlCLFNBQUcsS0FBSyxHQUFHLEdBQUcsSUFBSSxHQUFHLFNBQVM7QUFDOUIsU0FBRyxLQUFLLEdBQUcsSUFBSSxJQUFJLEdBQUcsU0FBUztBQUMvQixTQUFHLEtBQUssR0FBRyxHQUFHLEdBQUcsR0FBRyxTQUFTO0FBQzdCLFNBQUcsS0FBSyxHQUFHLEdBQUcsR0FBRyxHQUFHLFNBQVM7QUFDN0IsU0FBRyxLQUFLLElBQUksR0FBRyxHQUFHLEdBQUcsU0FBUztBQUFBLElBQ2hDLENBQUM7QUFBQSxFQUNIO0FBRUEsV0FBUyxvQkFBb0IsT0FBcUIsS0FBbUI7QUFDbkUsZUFBVyxPQUFPLEtBQUssSUFBSSxJQUFJLENBQUMsUUFBUTtBQUV0QyxTQUFHLEtBQUssR0FBRyxHQUFHLElBQUksSUFBSSxTQUFTO0FBRS9CLFNBQUcsS0FBSyxHQUFHLEdBQUcsR0FBRyxJQUFJLFNBQVM7QUFDOUIsU0FBRyxLQUFLLElBQUksR0FBRyxHQUFHLElBQUksU0FBUztBQUUvQixTQUFHLEtBQUssR0FBRyxHQUFHLEdBQUcsSUFBSSxTQUFTO0FBQzlCLFNBQUcsS0FBSyxJQUFJLEdBQUcsR0FBRyxJQUFJLFNBQVM7QUFDL0IsU0FBRyxLQUFLLElBQUksR0FBRyxHQUFHLElBQUksU0FBUztBQUUvQixTQUFHLEtBQUssR0FBRyxHQUFHLEdBQUcsR0FBRyxTQUFTO0FBQzdCLFNBQUcsS0FBSyxHQUFHLElBQUksR0FBRyxJQUFJLFNBQVM7QUFDL0IsU0FBRyxLQUFLLElBQUksR0FBRyxHQUFHLElBQUksU0FBUztBQUMvQixTQUFHLEtBQUssSUFBSSxJQUFJLEdBQUcsR0FBRyxTQUFTO0FBQy9CLFNBQUcsS0FBSyxJQUFJLEdBQUcsR0FBRyxJQUFJLFNBQVM7QUFDL0IsU0FBRyxLQUFLLElBQUksSUFBSSxHQUFHLElBQUksU0FBUztBQUFBLElBQ2xDLENBQUM7QUFBQSxFQUNIO0FBRUEsV0FBUyx1QkFBdUIsT0FBcUIsS0FBbUI7QUFDdEUsZUFBVyxPQUFPLEtBQUssSUFBSSxJQUFJLENBQUMsUUFBUTtBQUN0QyxTQUFHLEtBQUssR0FBRyxHQUFHLElBQUksSUFBSSxTQUFTO0FBQy9CLFNBQUcsS0FBSyxHQUFHLEdBQUcsSUFBSSxHQUFHLFNBQVM7QUFDOUIsU0FBRyxLQUFLLEdBQUcsR0FBRyxJQUFJLEdBQUcsU0FBUztBQUM5QixTQUFHLEtBQUssR0FBRyxHQUFHLEdBQUcsR0FBRyxTQUFTO0FBQzdCLFNBQUcsS0FBSyxJQUFJLEdBQUcsR0FBRyxHQUFHLFNBQVM7QUFDOUIsU0FBRyxLQUFLLEdBQUcsR0FBRyxHQUFHLEdBQUcsU0FBUztBQUM3QixTQUFHLEtBQUssSUFBSSxHQUFHLEdBQUcsR0FBRyxTQUFTO0FBQUEsSUFDaEMsQ0FBQztBQUFBLEVBQ0g7QUFFQSxXQUFTLHNCQUFzQixPQUFxQixLQUFtQjtBQUNyRSxlQUFXLE9BQU8sS0FBSyxJQUFJLElBQUksQ0FBQyxRQUFRO0FBRXRDLFNBQUcsS0FBSyxHQUFHLEdBQUcsSUFBSSxHQUFHLFNBQVM7QUFDOUIsU0FBRyxLQUFLLEdBQUcsR0FBRyxJQUFJLEdBQUcsU0FBUztBQUU5QixTQUFHLEtBQUssR0FBRyxHQUFHLEdBQUcsR0FBRyxTQUFTO0FBQzdCLFNBQUcsS0FBSyxJQUFJLEdBQUcsR0FBRyxHQUFHLFNBQVM7QUFFOUIsU0FBRyxLQUFLLEdBQUcsR0FBRyxJQUFJLEdBQUcsU0FBUztBQUM5QixTQUFHLEtBQUssR0FBRyxHQUFHLEdBQUcsR0FBRyxTQUFTO0FBQzdCLFNBQUcsS0FBSyxHQUFHLEdBQUcsR0FBRyxHQUFHLFNBQVM7QUFDN0IsU0FBRyxLQUFLLEdBQUcsR0FBRyxHQUFHLEdBQUcsU0FBUztBQUM3QixTQUFHLEtBQUssR0FBRyxHQUFHLEdBQUcsR0FBRyxTQUFTO0FBQzdCLFNBQUcsS0FBSyxHQUFHLEdBQUcsR0FBRyxHQUFHLFNBQVM7QUFDN0IsU0FBRyxLQUFLLElBQUksR0FBRyxHQUFHLEdBQUcsU0FBUztBQUM5QixTQUFHLEtBQUssR0FBRyxJQUFJLElBQUksR0FBRyxTQUFTO0FBQUEsSUFDakMsQ0FBQztBQUFBLEVBQ0g7QUFFQSxXQUFTLGVBQWUsT0FBcUIsS0FBbUI7QUFDOUQsZUFBVyxPQUFPLEtBQUssSUFBSSxJQUFJLENBQUMsUUFBUTtBQUV0QyxTQUFHLEtBQUssR0FBRyxHQUFHLEdBQUcsR0FBRyxTQUFTO0FBQzdCLFNBQUcsS0FBSyxJQUFJLEdBQUcsR0FBRyxHQUFHLFNBQVM7QUFFOUIsU0FBRyxLQUFLLEdBQUcsR0FBRyxJQUFJLEdBQUcsU0FBUztBQUM5QixTQUFHLEtBQUssR0FBRyxHQUFHLElBQUksR0FBRyxTQUFTO0FBQzlCLFNBQUcsS0FBSyxHQUFHLEdBQUcsSUFBSSxHQUFHLFNBQVM7QUFDOUIsU0FBRyxLQUFLLEdBQUcsR0FBRyxJQUFJLEdBQUcsU0FBUztBQUFBLElBQ2hDLENBQUM7QUFBQSxFQUNIO0FBRUEsV0FBUywyQkFBMkIsT0FBcUIsS0FBbUI7QUFFMUUsZUFBVyxPQUFPLEtBQUssSUFBSSxJQUFJLENBQUMsUUFBUTtBQUV0QyxTQUFHLEtBQUssR0FBRyxHQUFHLElBQUksSUFBSSxTQUFTO0FBQy9CLFNBQUcsS0FBSyxHQUFHLEdBQUcsSUFBSSxJQUFJLFNBQVM7QUFFL0IsU0FBRyxLQUFLLEdBQUcsR0FBRyxJQUFJLEdBQUcsU0FBUztBQUM5QixTQUFHLEtBQUssR0FBRyxHQUFHLEdBQUcsSUFBSSxTQUFTO0FBQzlCLFNBQUcsS0FBSyxJQUFJLEdBQUcsR0FBRyxJQUFJLFNBQVM7QUFFL0IsU0FBRyxLQUFLLEdBQUcsR0FBRyxJQUFJLEdBQUcsU0FBUztBQUM5QixTQUFHLEtBQUssR0FBRyxHQUFHLElBQUksR0FBRyxTQUFTO0FBRTlCLFNBQUcsS0FBSyxJQUFJLElBQUksSUFBSSxJQUFJLFNBQVM7QUFDakMsU0FBRyxLQUFLLElBQUksSUFBSSxJQUFJLEdBQUcsU0FBUztBQUNoQyxTQUFHLEtBQUssSUFBSSxJQUFJLElBQUksR0FBRyxTQUFTO0FBQ2hDLFNBQUcsS0FBSyxJQUFJLElBQUksSUFBSSxHQUFHLFNBQVM7QUFFaEMsU0FBRyxLQUFLLElBQUksSUFBSSxHQUFHLElBQUksU0FBUztBQUNoQyxTQUFHLEtBQUssSUFBSSxJQUFJLEdBQUcsSUFBSSxTQUFTO0FBRWhDLFNBQUcsS0FBSyxJQUFJLElBQUksR0FBRyxJQUFJLFNBQVM7QUFDaEMsU0FBRyxLQUFLLElBQUksSUFBSSxHQUFHLElBQUksU0FBUztBQUFBLElBQ2xDLENBQUM7QUFBQSxFQUNIO0FBRUEsV0FBUyx3QkFBd0IsT0FBcUIsS0FBbUI7QUFDdkUsZUFBVyxPQUFPLEtBQUssSUFBSSxJQUFJLENBQUMsUUFBUTtBQUN0QyxZQUFNLFFBQVE7QUFBQSxRQUNaO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLE1BQ0Y7QUFDQSxlQUFTLElBQUksR0FBRyxJQUFJLE1BQU0sUUFBUSxLQUFLO0FBQ3JDLGlCQUFTLElBQUksR0FBRyxJQUFJLE1BQU0sQ0FBQyxFQUFFLFFBQVEsS0FBSztBQUN4QyxnQkFBTSxLQUFLLE1BQU0sQ0FBQyxFQUFFLENBQUM7QUFDckIsY0FBSSxPQUFPLElBQUssSUFBRyxLQUFLLElBQUksR0FBRyxJQUFJLEdBQUcsR0FBRyxHQUFHLFNBQVM7QUFBQSxtQkFDNUMsT0FBTyxJQUFLLElBQUcsS0FBSyxJQUFJLEdBQUcsSUFBSSxHQUFHLEdBQUcsR0FBRyxTQUFTO0FBQUEsUUFDNUQ7QUFBQSxNQUNGO0FBQUEsSUFDRixDQUFDO0FBQUEsRUFDSDtBQUVBLFdBQVMsc0JBQXNCLE9BQXFCLEtBQW1CO0FBQ3JFLGVBQVcsT0FBTyxLQUFLLElBQUksSUFBSSxDQUFDLFFBQVE7QUFFdEMsU0FBRyxLQUFLLEdBQUcsR0FBRyxJQUFJLEdBQUcsU0FBUztBQUM5QixTQUFHLEtBQUssSUFBSSxHQUFHLElBQUksR0FBRyxTQUFTO0FBQy9CLFNBQUcsS0FBSyxJQUFJLEdBQUcsR0FBRyxHQUFHLFNBQVM7QUFDOUIsU0FBRyxLQUFLLElBQUksSUFBSSxHQUFHLEdBQUcsU0FBUztBQUMvQixTQUFHLEtBQUssSUFBSSxJQUFJLEdBQUcsR0FBRyxTQUFTO0FBQy9CLFNBQUcsS0FBSyxHQUFHLElBQUksSUFBSSxHQUFHLFNBQVM7QUFBQSxJQUNqQyxDQUFDO0FBQUEsRUFDSDtBQUVBLFdBQVMsMkJBQTJCLE9BQXFCLEtBQW1CO0FBQzFFLGVBQVcsT0FBTyxLQUFLLEdBQUcsR0FBRyxDQUFDLFFBQVE7QUFDcEMsVUFBSSxZQUFZO0FBQ2hCLFVBQUksU0FBUyxHQUFHLEdBQUcsR0FBRyxDQUFDO0FBQUEsSUFDekIsQ0FBQztBQUFBLEVBQ0g7QUFFQSxXQUFTLGtCQUFrQixPQUFxQixLQUFtQjtBQUVqRSxlQUFXLE9BQU8sS0FBSyxJQUFJLElBQUksQ0FBQyxRQUFRO0FBRXRDLFNBQUcsS0FBSyxHQUFHLEdBQUcsSUFBSSxJQUFJLFNBQVM7QUFDL0IsU0FBRyxLQUFLLEdBQUcsR0FBRyxHQUFHLEdBQUcsU0FBUztBQUM3QixTQUFHLEtBQUssR0FBRyxHQUFHLEdBQUcsR0FBRyxTQUFTO0FBQzdCLFNBQUcsS0FBSyxHQUFHLElBQUksR0FBRyxHQUFHLFNBQVM7QUFDOUIsU0FBRyxLQUFLLElBQUksSUFBSSxHQUFHLEdBQUcsU0FBUztBQUMvQixTQUFHLEtBQUssR0FBRyxJQUFJLElBQUksR0FBRyxTQUFTO0FBRy9CLFNBQUcsS0FBSyxHQUFHLEdBQUcsR0FBRyxHQUFHLFNBQVM7QUFDN0IsU0FBRyxLQUFLLEdBQUcsR0FBRyxHQUFHLEdBQUcsU0FBUztBQUM3QixTQUFHLEtBQUssSUFBSSxJQUFJLEdBQUcsR0FBRyxTQUFTO0FBQy9CLFNBQUcsS0FBSyxJQUFJLElBQUksR0FBRyxHQUFHLFNBQVM7QUFHL0IsU0FBRyxLQUFLLEdBQUcsR0FBRyxJQUFJLEdBQUcsU0FBUztBQUM5QixTQUFHLEtBQUssR0FBRyxHQUFHLElBQUksR0FBRyxTQUFTO0FBQzlCLFNBQUcsS0FBSyxHQUFHLEdBQUcsSUFBSSxHQUFHLFNBQVM7QUFDOUIsU0FBRyxLQUFLLEdBQUcsR0FBRyxJQUFJLEdBQUcsU0FBUztBQUU5QixTQUFHLEtBQUssR0FBRyxHQUFHLEdBQUcsR0FBRyxTQUFTO0FBQzdCLFNBQUcsS0FBSyxHQUFHLEdBQUcsR0FBRyxHQUFHLFNBQVM7QUFDN0IsU0FBRyxLQUFLLElBQUksR0FBRyxHQUFHLEdBQUcsU0FBUztBQUFBLElBQ2hDLENBQUM7QUFBQSxFQUNIO0FBRUEsV0FBUyxtQkFBbUIsT0FBcUIsS0FBbUI7QUFDbEUsZUFBVyxPQUFPLEtBQUssSUFBSSxJQUFJLENBQUMsUUFBUTtBQUN0QyxTQUFHLEtBQUssR0FBRyxHQUFHLElBQUksSUFBSSxTQUFTO0FBQy9CLFNBQUcsS0FBSyxHQUFHLEdBQUcsR0FBRyxHQUFHLFNBQVM7QUFDN0IsU0FBRyxLQUFLLEdBQUcsR0FBRyxHQUFHLEdBQUcsU0FBUztBQUM3QixTQUFHLEtBQUssR0FBRyxHQUFHLEdBQUcsR0FBRyxTQUFTO0FBQzdCLFNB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QUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxRQUNFO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsTUFDRjtBQUFBLE1BQ0E7QUFBQSxRQUNFLEdBQUc7QUFBQSxRQUNILEdBQUc7QUFBQSxRQUNILEdBQUc7QUFBQSxNQUNMO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFQSxXQUFTLGVBQWUsT0FBcUIsS0FBbUI7QUFDOUQ7QUFBQSxNQUNFO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxRQUNFO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsTUFDRixFQUFFLElBQUksQ0FBQyxNQUFNLEVBQUUsT0FBTyxJQUFJLEdBQUcsQ0FBQztBQUFBLE1BQzlCO0FBQUEsUUFDRSxHQUFHO0FBQUEsUUFDSCxHQUFHO0FBQUEsUUFDSCxHQUFHO0FBQUEsUUFDSCxHQUFHO0FBQUEsUUFDSCxHQUFHO0FBQUEsUUFDSCxHQUFHO0FBQUEsTUFDTDtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBRUEsV0FBUyxrQkFBa0IsT0FBcUIsS0FBbUI7QUFDakU7QUFBQSxNQUNFO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxRQUNFO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFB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QUEsSUFFNUQsRUFBRSxHQUFHLEtBQUssR0FBRyxPQUFPLFNBQVMsR0FBRyxLQUFLLEdBQUcsSUFBSSxPQUFPLFFBQVE7QUFBQTtBQUFBLElBRTNELEVBQUUsR0FBRyxHQUFHLEdBQUcsT0FBTyxTQUFTLEdBQUcsS0FBSyxHQUFHLElBQUksT0FBTyxRQUFRO0FBQUE7QUFBQSxJQUV6RCxFQUFFLEdBQUcsS0FBSyxHQUFHLE9BQU8sU0FBUyxHQUFHLEtBQUssR0FBRyxJQUFJLE9BQU8sUUFBUTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsSUFNM0QsRUFBRSxHQUFHLEdBQUcsR0FBRyxPQUFPLFNBQVMsR0FBRyxLQUFLLEdBQUcsSUFBSSxPQUFPLFFBQVE7QUFBQTtBQUFBLElBRXpELEVBQUUsR0FBRyxLQUFLLEdBQUcsT0FBTyxTQUFTLEdBQUcsS0FBSyxHQUFHLElBQUksT0FBTyxTQUFTO0FBQUE7QUFBQSxJQUU1RCxFQUFFLEdBQUcsS0FBSyxHQUFHLE9BQU8sU0FBUyxHQUFHLEtBQUssR0FBRyxJQUFJLE9BQU8sUUFBUTtBQUFBO0FBQUEsSUFFM0QsRUFBRSxHQUFHLE1BQU0sR0FBRyxPQUFPLFNBQVMsR0FBRyxLQUFLLEdBQUcsSUFBSSxPQUFPLFFBQVE7QUFBQTtBQUFBLElBRTVELEVBQUUsR0FBRyxLQUFLLEdBQUcsT0FBTyxTQUFTLEdBQUcsS0FBSyxHQUFHLElBQUksT0FBTyxRQUFRO0FBQUE7QUFBQSxJQUUzRCxFQUFFLEdBQUcsR0FBRyxHQUFHLE9BQU8sU0FBUyxHQUFHLEtBQUssR0FBRyxJQUFJLE9BQU8sUUFBUTtBQUFBO0FBQUEsSUFFekQsRUFBRSxHQUFHLEtBQUssR0FBRyxPQUFPLFNBQVMsR0FBRyxLQUFLLEdBQUcsSUFBSSxPQUFPLFFBQVE7QUFBQTtBQUFBLElBRTNELEVBQUUsR0FBRyxNQUFNLEdBQUcsT0FBTyxTQUFTLEdBQUcsS0FBSyxHQUFHLElBQUksT0FBTyxPQUFPO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxJQU0zRCxFQUFFLEdBQUcsS0FBSyxHQUFHLE9BQU8sU0FBUyxHQUFHLEtBQUssR0FBRyxJQUFJLE9BQU8sT0FBTztBQUFBO0FBQUEsSUFFMUQsRUFBRSxHQUFHLEdBQUcsR0FBRyxPQUFPLFNBQVMsR0FBRyxLQUFLLEdBQUcsSUFBSSxPQUFPLE9BQU87QUFBQTtBQUFBLElBRXhELEVBQUUsR0FBRyxLQUFLLEdBQUcsT0FBTyxTQUFTLEdBQUcsS0FBSyxHQUFHLElBQUksT0FBTyxPQUFPO0FBQUE7QUFBQSxJQUUxRCxFQUFFLEdBQUcsS0FBSyxHQUFHLE9BQU8sU0FBUyxHQUFHLEtBQUssR0FBRyxJQUFJLE9BQU8sT0FBTztBQUFBO0FBQUEsSUFFMUQsRUFBRSxHQUFHLE1BQU0sR0FBRyxPQUFPLFNBQVMsR0FBRyxLQUFLLEdBQUcsSUFBSSxPQUFPLE9BQU87QUFBQTtBQUFBLElBRTNELEVBQUUsR0FBRyxLQUFLLEdBQUcsT0FBTyxTQUFTLEdBQUcsS0FBSyxHQUFHLElBQUksT0FBTyxPQUFPO0FBQUE7QUFBQSxJQUUxRCxFQUFFLEdBQUcsSUFBSSxHQUFHLE9BQU8sU0FBUyxHQUFHLEtBQUssR0FBRyxJQUFJLE9BQU8sUUFBUTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsSUFNMUQsRUFBRSxHQUFHLEdBQUcsR0FBRyxPQUFPLFNBQVMsR0FBRyxLQUFLLEdBQUcsSUFBSSxPQUFPLE9BQU87QUFBQTtBQUFBLElBRXhELEVBQUUsR0FBRyxNQUFNLEdBQUcsT0FBTyxTQUFTLEdBQUcsS0FBSyxHQUFHLElBQUksT0FBTyxPQUFPO0FBQUE7QUFBQSxJQUUzRCxFQUFFLEdBQUcsTUFBTSxHQUFHLE1BQU0sU0FBUyxHQUFHLEtBQUssR0FBRyxJQUFJLE9BQU8sUUFBUTtBQUFBO0FBQUEsSUFFM0QsRUFBRSxHQUFHLEtBQUssR0FBRyxNQUFNLFNBQVMsR0FBRyxLQUFLLEdBQUcsSUFBSSxPQUFPLE9BQU87QUFBQTtBQUFBLElBRXpELEVBQUUsR0FBRyxHQUFHLEdBQUcsTUFBTSxTQUFTLEdBQUcsS0FBSyxHQUFHLElBQUksT0FBTyxPQUFPO0FBQUE7QUFBQSxJQUV2RCxFQUFFLEdBQUcsS0FBSyxHQUFHLE1BQU0sU0FBUyxHQUFHLEtBQUssR0FBRyxJQUFJLE9BQU8sUUFBUTtBQUFBO0FBQUEsSUFFMUQsRUFBRSxHQUFHLEtBQUssR0FBRyxNQUFNLFNBQVMsR0FBRyxLQUFLLEdBQUcsSUFBSSxPQUFPLFFBQVE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLElBTTFELEVBQUUsR0FBRyxNQUFNLEdBQUcsTUFBTSxTQUFTLEdBQUcsS0FBSyxHQUFHLElBQUksT0FBTyxRQUFRO0FBQUE7QUFBQSxJQUUzRCxFQUFFLEdBQUcsSUFBSSxHQUFHLE1BQU0sU0FBUyxHQUFHLEtBQUssR0FBRyxJQUFJLE9BQU8sUUFBUTtBQUFBO0FBQUEsSUFFekQsRUFBRSxHQUFHLEtBQUssR0FBRyxNQUFNLFNBQVMsR0FBRyxLQUFLLEdBQUcsSUFBSSxPQUFPLE9BQU87QUFBQTtBQUFBLElBRXpELEVBQUUsR0FBRyxLQUFLLEdBQUcsTUFBTSxTQUFTLEdBQUcsS0FBSyxHQUFHLElBQUksT0FBTyxRQUFRO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxJQU0xRCxFQUFFLEdBQUcsS0FBSyxHQUFHLE1BQU0sR0FBRyxLQUFLLEdBQUcsSUFBSSxPQUFPLE9BQU87QUFBQTtBQUFBLElBRWhELEVBQUUsR0FBRyxJQUFJLEdBQUcsTUFBTSxHQUFHLEtBQUssR0FBRyxJQUFJLE9BQU8sT0FBTztBQUFBO0FBQUEsSUFFL0MsRUFBRSxHQUFHLEdBQUcsR0FBRyxLQUFLLEdBQUcsS0FBSyxHQUFHLElBQUksT0FBTyxPQUFPO0FBQUE7QUFBQSxJQUU3QyxFQUFFLEdBQUcsS0FBSyxHQUFHLEtBQUssR0FBRyxLQUFLLEdBQUcsSUFBSSxPQUFPLE9BQU87QUFBQTtBQUFBLElBRS9DLEVBQUUsR0FBRyxLQUFLLEdBQUcsS0FBSyxHQUFHLEtBQUssR0FBRyxJQUFJLE9BQU8sT0FBTztBQUFBO0FBQUEsSUFFL0MsRUFBRSxHQUFHLE1BQU0sR0FBRyxLQUFLLEdBQUcsS0FBSyxHQUFHLElBQUksT0FBTyxPQUFPO0FBQUE7QUFBQSxJQUVoRCxFQUFFLEdBQUcsSUFBSSxHQUFHLEtBQUssR0FBRyxLQUFLLEdBQUcsSUFBSSxPQUFPLE9BQU87QUFBQTtBQUFBLElBRTlDLEVBQUUsR0FBRyxLQUFLLEdBQUcsS0FBSyxHQUFHLEtBQUssR0FBRyxJQUFJLE9BQU8sU0FBUztBQUFBO0FBQUEsSUFFakQsRUFBRSxHQUFHLEtBQUssR0FBRyxLQUFLLEdBQUcsS0FBSyxHQUFHLElBQUksT0FBTyxPQUFPO0FBQUE7QUFBQSxJQUUvQyxFQUFFLEdBQUcsS0FBSyxHQUFHLEtBQUssR0FBRyxLQUFLLEdBQUcsSUFBSSxPQUFPLFFBQVE7QUFBQSxFQUNsRDtBQUVPLE1BQU0sYUFBNkI7QUFBQTtBQUFBLElBRXhDLEVBQUUsR0FBRyxLQUFLLE1BQU0sT0FBTyxTQUFTLFNBQVMsT0FBTyxTQUFTLE9BQU8sR0FBRztBQUFBO0FBQUEsSUFFbkUsRUFBRSxHQUFHLEtBQUssTUFBTSxPQUFPLFNBQVMsU0FBUyxPQUFPLFNBQVMsT0FBTyxHQUFHO0FBQUEsRUFDckU7QUFFTyxNQUFNLGdCQUE4QjtBQUFBLElBQ3pDLEVBQUUsR0FBRyxNQUFNLEdBQUcsS0FBSztBQUFBLElBQ25CLEVBQUUsR0FBRyxNQUFNLEdBQUcsS0FBSztBQUFBLElBQ25CLEVBQUUsR0FBRyxLQUFLLEdBQUcsS0FBSztBQUFBLElBQ2xCLEVBQUUsR0FBRyxLQUFLLEdBQUcsSUFBSTtBQUFBLElBQ2pCLEVBQUUsR0FBRyxLQUFLLEdBQUcsSUFBSTtBQUFBLElBQ2pCLEVBQUUsR0FBRyxNQUFNLEdBQUcsSUFBSTtBQUFBLElBQ2xCLEVBQUUsR0FBRyxNQUFNLEdBQUcsSUFBSTtBQUFBLElBQ2xCLEVBQUUsR0FBRyxLQUFLLEdBQUcsSUFBSTtBQUFBLEVBQ25CO0FBRU8sTUFBTSxjQUErQjtBQUFBLElBQzFDLEVBQUUsSUFBSSxHQUFHLEdBQUcsS0FBSyxHQUFHLE9BQU8sU0FBUyxVQUFVLDJCQUFPO0FBQUEsSUFDckQsRUFBRSxJQUFJLEdBQUcsR0FBRyxLQUFLLEdBQUcsT0FBTyxTQUFTLFVBQVUsMkJBQU87QUFBQSxJQUNyRCxFQUFFLElBQUksR0FBRyxHQUFHLEtBQUssR0FBRyxPQUFPLFNBQVMsVUFBVSwyQkFBTztBQUFBLElBQ3JELEVBQUUsSUFBSSxHQUFHLEdBQUcsS0FBSyxHQUFHLE9BQU8sU0FBUyxVQUFVLDJCQUFPO0FBQUEsSUFDckQsRUFBRSxJQUFJLEdBQUcsR0FBRyxNQUFNLEdBQUcsT0FBTyxTQUFTLFVBQVUsMkJBQU87QUFBQSxJQUN0RCxFQUFFLElBQUksR0FBRyxHQUFHLEtBQUssR0FBRyxNQUFNLFNBQVMsVUFBVSwyQkFBTztBQUFBLElBQ3BELEVBQUUsSUFBSSxHQUFHLEdBQUcsS0FBSyxHQUFHLE1BQU0sU0FBUyxVQUFVLDJCQUFPO0FBQUEsSUFDcEQsRUFBRSxJQUFJLEdBQUcsR0FBRyxLQUFLLEdBQUcsS0FBSyxVQUFVLGlDQUFRO0FBQUEsSUFDM0MsRUFBRSxJQUFJLEdBQUcsR0FBRyxLQUFLLEdBQUcsS0FBSyxVQUFVLDJCQUFPO0FBQUEsRUFDNUM7QUFFTyxNQUFNLGVBQWdDO0FBQUE7QUFBQSxJQUUzQyxFQUFFLEdBQUcsTUFBTSxNQUFNLE9BQU8sU0FBUyxTQUFTLE9BQU8sU0FBUyxPQUFPLEdBQUc7QUFBQTtBQUFBLElBRXBFLEVBQUUsR0FBRyxLQUFLLE1BQU0sTUFBTSxTQUFTLFNBQVMsTUFBTSxTQUFTLE9BQU8sSUFBSTtBQUFBLEVBQ3BFO0FBRU8sTUFBTSxZQUEyQjtBQUFBO0FBQUEsSUFFdEMsRUFBRSxNQUFNLEtBQUssTUFBTSxLQUFLLEdBQUcsT0FBTyxTQUFTLE9BQU8sSUFBSTtBQUFBO0FBQUEsSUFFdEQsRUFBRSxNQUFNLEtBQUssTUFBTSxLQUFLLEdBQUcsTUFBTSxTQUFTLE9BQU8sSUFBSTtBQUFBO0FBQUEsSUFFckQsRUFBRSxNQUFNLEtBQUssTUFBTSxLQUFLLEdBQUcsTUFBTSxPQUFPLElBQUk7QUFBQTtBQUFBLElBRTVDLEVBQUUsTUFBTSxLQUFLLE1BQU0sS0FBSyxHQUFHLEtBQUssT0FBTyxJQUFJO0FBQUEsRUFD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USxHQUFHLEtBQUssR0FBRyxPQUFPLFFBQVE7QUFBQSxJQUMxQyxFQUFFLE1BQU0sUUFBUSxHQUFHLEtBQUssR0FBRyxPQUFPLFFBQVE7QUFBQSxJQUMxQyxFQUFFLE1BQU0sWUFBWSxHQUFHLE1BQU0sR0FBRyxPQUFPLFFBQVE7QUFBQSxJQUMvQyxFQUFFLE1BQU0sUUFBUSxHQUFHLEtBQUssR0FBRyxPQUFPLFFBQVE7QUFBQSxJQUMxQyxFQUFFLE1BQU0sUUFBUSxHQUFHLEtBQUssR0FBRyxPQUFPLFFBQVE7QUFBQSxJQUMxQyxFQUFFLE1BQU0sWUFBWSxHQUFHLEtBQUssR0FBRyxPQUFPLFFBQVE7QUFBQTtBQUFBLElBRzlDLEVBQUUsTUFBTSxRQUFRLEdBQUcsS0FBSyxHQUFHLE9BQU8sUUFBUTtBQUFBLElBQzFDLEVBQUUsTUFBTSxRQUFRLEdBQUcsS0FBSyxHQUFHLE9BQU8sUUFBUTtBQUFBLElBQzFDLEVBQUUsTUFBTSxRQUFRLEdBQUcsS0FBSyxHQUFHLE9BQU8sUUFBUTtBQUFBLElBQzFDLEVBQUUsTUFBTSxRQUFRLEdBQUcsS0FBSyxHQUFHLE9BQU8sUUFBUTtBQUFBLElBQzFDLEVBQUUsTUFBTSxTQUFTLEdBQUcsS0FBSyxHQUFHLE9BQU8sUUFBUTtBQUFBLElBQzNDLEVBQUUsTUFBTSxRQUFRLEdBQUcsTUFBTSxHQUFHLE9BQU8sUUFBUTtBQUFBLElBQzNDLEVBQUUsTUFBTSxRQUFRLEdBQUcsTUFBTSxHQUFHLE9BQU8sUUFBUTtBQUFBLElBQzNDLEVBQUUsTUFBTSxZQUFZLEdBQUcsTUFBTSxHQUFHLE9BQU8sUUFBUTtBQUFBLElBQy9DLEVBQUUsTUFBTSxRQUFRLEdBQUcsS0FBSyxHQUFHLE9BQU8sUUFBUTtBQUFBLElBQzFDLEVBQUUsTUFBTSxRQUFRLEdBQUcsS0FBSyxHQUFHLE9BQU8sUUFBUTtBQUFBO0FBQUEsSUFHMUMsRUFBRSxNQUFNLFFBQVEsR0FBRyxLQUFLLEdBQUcsT0FBTyxRQUFRO0FBQUEsSUFDMUMsRUFBRSxNQUFNLFFBQVEsR0FBRyxLQUFLLEdBQUcsT0FBTyxRQUFRO0FBQUEsSUFDMUMsRUFBRSxNQUFNLFFBQVEsR0FBRyxLQUFLLEdBQUcsT0FBTyxRQUFRO0FBQUEsSUFDMUMsRUFBRSxNQUFNLFVBQVUsR0FBRyxNQUFNLEdBQUcsT0FBTyxRQUFRO0FBQUEsSUFDN0MsRUFBRSxNQUFNLFlBQVksR0FBRyxLQUFLLEdBQUcsT0FBTyxRQUFRO0FBQUEsSUFDOUMsRUFBRSxNQUFNLFFBQVEsR0FBRyxLQUFLLEdBQUcsT0FBTyxRQUFRO0FBQUEsSUFDMUMsRUFBRSxNQUFNLFFBQVEsR0FBRyxLQUFLLEdBQUcsT0FBTyxRQUFRO0FBQUE7QUFBQSxJQUcxQyxFQUFFLE1BQU0sUUFBUSxHQUFHLEtBQUssR0FBRyxNQUFNLFFBQVE7QUFBQSxJQUN6QyxFQUFFLE1BQU0sUUFBUSxHQUFHLEtBQUssR0FBRyxNQUFNLFFBQVE7QUFBQSxJQUN6QyxFQUFFLE1BQU0sUUFBUSxHQUFHLEtBQUssR0FBRyxNQUFNLFFBQVE7QUFBQSxJQUN6QyxFQUFFLE1BQU0sU0FBUyxHQUFHLE1BQU0sR0FBRyxNQUFNLFFBQVE7QUFBQSxJQUMzQyxFQUFFLE1BQU0sUUFBUSxHQUFHLEtBQUssR0FBRyxNQUFNLFFBQVE7QUFBQSxJQUN6QyxFQUFFLE1BQU0sUUFBUSxHQUFHLEtBQUssR0FBRyxNQUFNLFFBQVE7QUFBQSxJQUN6QyxFQUFFLE1BQU0sWUFBWSxHQUFHLEtBQUssR0FBRyxNQUFNLFFBQVE7QUFBQSxJQUM3QyxFQUFFLE1BQU0sUUFBUSxHQUFHLEtBQUssR0FBRyxNQUFNLFFBQVE7QUFBQTtBQUFBLElBR3pDLEVBQUUsTUFBTSxRQUFRLEdBQUcsS0FBSyxHQUFHLE1BQU0sUUFBUTtBQUFBLElBQ3pDLEVBQUUsTUFBTSxRQUFRLEdBQUcsTUFBTSxHQUFHLE1BQU0sUUFBUTtBQUFBLElBQzFDLEVBQUUsTUFBTSxZQUFZLEdBQUcsS0FBSyxHQUFHLE1BQU0sUUFBUTtBQUFBLElBQzdDLEVBQUUsTUFBTSxZQUFZLEdBQUcsS0FBSyxHQUFHLE1BQU0sUUFBUTtBQUFBLElBQzdDLEVBQUUsTUFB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QUFlLFdBQVcsRUFBRSxXQUFXLFNBQVM7QUFFckQsVUFBSSxFQUFFLFdBQVcsV0FBVztBQUMxQixZQUFJLEtBQUssVUFBVyxNQUFLLGFBQWEsS0FBSztBQUMzQyxhQUFLLGdCQUFnQixRQUFRLFdBQVcsRUFBRSxTQUFTLENBQUM7QUFDcEQsYUFBSyxpQkFBaUIsUUFBUSxPQUFPLEVBQUUsTUFBTSxDQUFDO0FBQzlDLGFBQUssZ0JBQWdCLFFBQVEsT0FBTyxFQUFFLEtBQUssQ0FBQztBQUM1QyxhQUFLLGVBQWUsUUFBUSxPQUFPLEVBQUUsU0FBUyxDQUFDO0FBQy9DLGFBQUssZ0JBQWdCLFFBQVEsT0FBTyxFQUFFLEtBQUssQ0FBQztBQUM1QyxZQUFJLEVBQUUsZUFBZSxNQUFNO0FBQ3pCLGVBQUssZUFBZSxXQUFXLElBQUk7QUFDbkMsZUFBSyxnQkFBZ0IsUUFBUSxXQUFXLEVBQUUsVUFBVSxDQUFDO0FBQUEsUUFDdkQsT0FBTztBQUNMLGVBQUssZUFBZSxXQUFXLEtBQUs7QUFBQSxRQUN0QztBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsRUFDRjs7O0FQMXlCQSxNQUFNLFNBQXVDO0FBQUEsSUFDM0MsTUFBTSxlQUFBQyxRQUFPO0FBQUEsSUFDYixRQUFRO0FBQUEsSUFDUixPQUFPLE9BQU87QUFBQSxJQUNkLFFBQVEsT0FBTztBQUFBLElBQ2YsaUJBQWlCO0FBQUEsSUFDakIsVUFBVTtBQUFBLElBQ1YsYUFBYTtBQUFBLElBQ2IsT0FBTztBQUFBLE1BQ0wsTUFBTSxlQUFBQSxRQUFPLE1BQU07QUFBQSxNQUNuQixZQUFZLGVBQUFBLFFBQU8sTUFBTTtBQUFBLElBQzNCO0FBQUEsSUFDQSxTQUFTO0FBQUEsTUFDUCxTQUFTO0FBQUEsTUFDVCxRQUFRO0FBQUEsUUFDTixTQUFTLEVBQUUsR0FBRyxHQUFHLEdBQUcsS0FBSztBQUFBLFFBQ3pCLE9BQU87QUFBQSxNQUNUO0FBQUEsSUFDRjtBQUFBLElBQ0EsT0FBTyxDQUFDLFdBQVcsV0FBVyxRQUFRO0FBQUEsRUFDeEM7QUFFQSxNQUFNLE9BQU8sSUFBSSxlQUFBQSxRQUFPLEtBQUssTUFBTTtBQUduQyxPQUFLLE9BQU8sS0FBSyxTQUFTLE1BQU07QUFDOUIsVUFBTSxTQUFTLEtBQUs7QUFDcEIsUUFBSSxRQUFRO0FBQ1YsYUFBTyxpQkFBaUIsb0JBQW9CLENBQUMsTUFBTTtBQUNqRCxVQUFFLGVBQWU7QUFBQSxNQUNuQixDQUFDO0FBQUEsSUFDSDtBQUFBLEVBQ0YsQ0FBQzsiLAogICJuYW1lcyI6IFsiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiaW1wb3J0X3BoYXNlciIsICJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJQaGFzZXIiLCAiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAicHgiLCAiUGhhc2VyIl0KfQo=
