import Phaser from 'phaser';
import { AudioManager } from '../audio';
import { getIslandById, ISLANDS, IslandConfig, LENS_META, WaveConfig } from '../islands';
import { DIR_VECTORS, GRID_SIZE, pointToSegmentDistSq, tileKey, traceLightBeams } from '../optics';
import { hideTouchGamepad, loadRecords, saveRecords } from '../platform';
import { AYDAN_PASSIVE, AYDAN_SKILLS, ActiveSkillConfig } from '../skills';
import {
  BeamSegment,
  BossKind,
  GameScreen,
  GridCoord,
  IslandId,
  LensItem,
  LensType,
  SaveRecord,
  SkillId,
  SkillRuntimeState,
  UpgradeOption,
} from '../types';
import { buildUpgradePool, RunUpgradesState } from '../upgrades';
import { drawStarburst, getBeamPalette, getLensGlowColor, LightParticleSystem } from '../vfx';

interface EnemyEntity {
  id: number;
  kind: 'shadow_beast' | 'tide_crab';
  sprite: Phaser.GameObjects.Sprite;
  hpBarBg: Phaser.GameObjects.Rectangle;
  hpBarFill: Phaser.GameObjects.Rectangle;
  pathIndex: number; // float progress along island.enemyPath
  hp: number;
  maxHp: number;
  baseSpeed: number;
  reward: number;
  frostTimer: number;
  frostAccum: number;
  frozenTimer: number;
  burstCooldown: number;
  hitFlashTimer: number;
  dmgPopupTimer: number;
  dmgPopupAccum: number;
}

interface BossWeakPoint {
  id: number;
  offsetCol: number;
  offsetRow: number;
  charge: number;
  cooldown: number; // >0 means shattered & regenerating
  ring: Phaser.GameObjects.Arc;
  core: Phaser.GameObjects.Arc;
}

interface BossEntity {
  kind: BossKind;
  name: string;
  sprite: Phaser.GameObjects.Sprite;
  col: number;
  row: number;
  dirY: number;
  hp: number;
  maxHp: number;
  weakPoints: BossWeakPoint[];
  hitFlashTimer: number;
  dmgPopupTimer: number;
  dmgPopupAccum: number;
}

interface CrystalNode {
  col: number;
  row: number;
  sprite: Phaser.GameObjects.Sprite;
  ring: Phaser.GameObjects.Arc;
  charge: number;
  cooldown: number;
  isWarmupTarget: boolean;
}

interface FloatingPopup {
  text: Phaser.GameObjects.Text;
  vy: number;
  life: number;
  maxLife: number;
}

interface BurstRingVfx {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: number;
  life: number;
  maxLife: number;
}

interface SkillSlotUi {
  cfg: ActiveSkillConfig;
  container: Phaser.GameObjects.Container;
  bg: Phaser.GameObjects.Rectangle;
  icon: Phaser.GameObjects.Image;
  cdMask: Phaser.GameObjects.Rectangle;
  cdText: Phaser.GameObjects.Text;
  costText: Phaser.GameObjects.Text;
  nameText: Phaser.GameObjects.Text;
  keyBadge: Phaser.GameObjects.Text;
}

export class TidelightScene extends Phaser.Scene {
  private audio!: AudioManager;
  private saveRecord: SaveRecord = {
    schemaVersion: 2,
    bestScore: 0,
    bestWave: 0,
    victories: 0,
    clearedIslands: [],
    islandBestScores: {},
  };

  // Layout geometry
  private viewW = 1280;
  private viewH = 720;
  private boardX = 0;
  private boardY = 0;
  private boardSize = 490;
  private cellSize = 70;
  private topReserve = 64;
  private bottomReserve = 92;

  // Game State
  private screen: GameScreen = 'title';
  private paused = false;
  private islandIndex = 0;
  private island: IslandConfig = ISLANDS[0];
  private pathSet = new Set<string>();
  private waveIndex = 0;
  private score = 0;
  private lives = 5;
  private maxLives = 5;
  private shieldCharges = 0;
  private kills = 0;
  private hitstopRemaining = 0;
  private elapsedTime = 0;

  // Aydan Light Energy & Skills
  private lightEnergy = 50;
  private maxLightEnergy = 100;
  private skillStates: Record<SkillId, SkillRuntimeState> = {
    overdrive: { id: 'overdrive', cooldownRemaining: 0, activeRemaining: 0 },
    pulse: { id: 'pulse', cooldownRemaining: 0, activeRemaining: 0 },
    shield: { id: 'shield', cooldownRemaining: 0, activeRemaining: 0 },
  };
  private tidePurifiedTimer = 0;
  private safeZoneInset = 0;

  // Optics & Upgrades
  private lighthouseDir = 0;
  private lenses: LensItem[] = [];
  private trayLenses: LensType[] = [];
  private selectedTrayIndex: number | null = null;
  private selectedLensId: string | null = null;
  private nextLensSeq = 1;
  private upgrades!: RunUpgradesState;
  private currentBeams: BeamSegment[] = [];

  // Wave & Tide State
  private waveTimer = 0;
  private spawnIndex = 0;
  private enemies: EnemyEntity[] = [];
  private nextEnemyId = 1;
  private boss: BossEntity | null = null;
  private crystals: CrystalNode[] = [];
  private shadowTiles = new Set<string>();
  private safeZoneTiles = new Set<string>();
  private tideCountdown = 0;
  private tideWaveCount = 0;
  private waveClearDelay = -1;

  // Visual Layers
  private bgImage!: Phaser.GameObjects.Image;
  private boardGraphics!: Phaser.GameObjects.Graphics;
  private tideGraphics!: Phaser.GameObjects.Graphics;
  private ambientGlowPool: Phaser.GameObjects.Image[] = [];
  private entityBaseGraphics!: Phaser.GameObjects.Graphics;
  private beamGraphics!: Phaser.GameObjects.Graphics;
  private particleGraphics!: Phaser.GameObjects.Graphics;
  private vfxGraphics!: Phaser.GameObjects.Graphics;
  private lighthouseSprite!: Phaser.GameObjects.Sprite;
  private lighthouseArrow!: Phaser.GameObjects.Triangle;
  private aydanSprite!: Phaser.GameObjects.Sprite;
  private lensSprites = new Map<string, Phaser.GameObjects.Sprite>();
  private warmupHintRing?: Phaser.GameObjects.Arc;
  private warmupHintText?: Phaser.GameObjects.Text;
  private titleStartZone?: Phaser.GameObjects.Zone;

  // In-canvas HUD & Bottom Dock
  private hudContainer!: Phaser.GameObjects.Container;
  private hudTopBg!: Phaser.GameObjects.Graphics;
  private hudBottomBg!: Phaser.GameObjects.Graphics;
  private hudWaveText!: Phaser.GameObjects.Text;
  private hudLivesText!: Phaser.GameObjects.Text;
  private hudScoreText!: Phaser.GameObjects.Text;
  private hudEnergyText!: Phaser.GameObjects.Text;
  private hudObjectiveText!: Phaser.GameObjects.Text;
  private hudTideText!: Phaser.GameObjects.Text;
  private hudMapBtn!: Phaser.GameObjects.Text;
  private hudMuteBtn!: Phaser.GameObjects.Text;
  private hudBossBarBg!: Phaser.GameObjects.Rectangle;
  private hudBossBarFill!: Phaser.GameObjects.Rectangle;
  private hudBossLabel!: Phaser.GameObjects.Text;

  // Skill Dock UI inside HUD
  private skillDockGroup!: Phaser.GameObjects.Container;
  private passiveBadgeIcon!: Phaser.GameObjects.Image;
  private passiveBonusText!: Phaser.GameObjects.Text;
  private energyBarBg!: Phaser.GameObjects.Rectangle;
  private energyBarFill!: Phaser.GameObjects.Rectangle;
  private energyBarLabel!: Phaser.GameObjects.Text;
  private skillSlots: SkillSlotUi[] = [];
  private skillDivider!: Phaser.GameObjects.Rectangle;

  // Tray slots inside HUD
  private traySlotContainers: Phaser.GameObjects.Container[] = [];
  private trayHintText!: Phaser.GameObjects.Text;

  // VFX pools & active optic node tracking
  private popups: FloatingPopup[] = [];
  private burstRings: BurstRingVfx[] = [];
  private lightParticles = new LightParticleSystem();
  private litLensIds = new Set<string>();
  private activeCrystalCoords = new Set<string>();

  // Drag state
  private dragState: {
    active: boolean;
    moved: boolean;
    source: 'grid' | 'tray';
    lensId?: string;
    trayIdx?: number;
    lensType: LensType;
    origCol: number;
    origRow: number;
    startX: number;
    startY: number;
    ghost?: Phaser.GameObjects.Sprite;
  } | null = null;

  // DOM Overlays
  private titlePanel!: HTMLElement;
  private islandPanel!: HTMLElement;
  private islandGrid!: HTMLElement;
  private upgradePanel!: HTMLElement;
  private upgradeGrid!: HTMLElement;
  private endPanel!: HTMLElement;
  private resizeHandler?: () => void;

  private assetsReady = false;
  private loadingPanel!: HTMLElement;

  constructor() {
    super({ key: 'TidelightScene' });
  }

  private setLoadingUi(pct: number, statusText: string): void {
    const clamped = Math.max(0, Math.min(100, Math.round(pct)));
    const fill = document.getElementById('loading-bar-fill');
    const pctEl = document.getElementById('loading-pct');
    const statusEl = document.getElementById('loading-status');
    const track = fill?.parentElement;
    if (fill) fill.style.width = `${Math.max(4, clamped)}%`;
    if (pctEl) pctEl.textContent = `${clamped}%`;
    if (statusEl) statusEl.textContent = statusText;
    if (track) track.setAttribute('aria-valuenow', String(clamped));
  }

  public preload(): void {
    this.assetsReady = false;
    this.setLoadingUi(6, '正在加载四座群岛画卷与精灵...');

    this.load.on('progress', (val: number) => {
      const pct = 6 + val * 84;
      let msg = '正在加载四座群岛画卷与精灵...';
      if (val > 0.45 && val <= 0.78) {
        msg = '正在加载首领动画与折光镜片...';
      } else if (val > 0.78) {
        msg = '正在加载海域专属配乐与环境音效...';
      }
      this.setLoadingUi(pct, msg);
    });

    this.load.on('loaderror', (file: Phaser.Loader.File) => {
      console.warn('[Tidelight] Asset load failed:', file?.key, file?.src);
    });

    this.load.image('bg_shoals', 'assets/backgrounds/island_sea_bg.png');
    this.load.image('bg_reefs', 'assets/backgrounds/island_reef_bg.png');
    this.load.image('bg_altar', 'assets/backgrounds/island_altar_bg.png');
    this.load.image('bg_abyss', 'assets/backgrounds/island_abyss_bg.png');

    this.load.image('lighthouse', 'assets/sprites/lighthouse.png');
    this.load.image('aydan', 'assets/sprites/aydan.png');
    this.load.image('light_crystal', 'assets/sprites/light_crystal.png');
    this.load.image('shadow_beast', 'assets/sprites/shadow_beast.png');
    this.load.image('tide_crab', 'assets/sprites/tide_crab.png');
    this.load.image('reef_fiend', 'assets/sprites/reef_fiend.png');
    this.load.image('eclipse_wraith', 'assets/sprites/eclipse_wraith.png');
    this.load.image('abyssal_leviathan', 'assets/sprites/abyssal_leviathan.png');

    this.load.image('icon_skill_overdrive', 'assets/icons/skill_overdrive.png');
    this.load.image('icon_skill_pulse', 'assets/icons/skill_pulse.png');
    this.load.image('icon_skill_shield', 'assets/icons/skill_shield.png');
    this.load.image('icon_skill_passive', 'assets/icons/skill_passive.png');

    this.load.spritesheet('lenses_sheet', 'assets/sprites/lenses_sheet_8x1.png', {
      frameWidth: 256,
      frameHeight: 256,
    });
    this.load.spritesheet('shadow_beast_move', 'assets/sprites/shadow_beast_move_8x4.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.spritesheet('tide_crab_move', 'assets/sprites/tide_crab_move_8x4.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.spritesheet('reef_fiend_move', 'assets/sprites/reef_fiend_move_8x4.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.spritesheet('eclipse_wraith_move', 'assets/sprites/eclipse_wraith_move_8x4.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.spritesheet('boss_move', 'assets/sprites/abyssal_leviathan_move_8x4.png', {
      frameWidth: 512,
      frameHeight: 512,
    });

    // Island-specific BGM & Ambient soundscapes
    this.load.audio('bgm_shoals', 'assets/audio/bgm_shoals.mp3');
    this.load.audio('bgm_reefs', 'assets/audio/bgm_reefs.mp3');
    this.load.audio('bgm_altar', 'assets/audio/bgm_altar.mp3');
    this.load.audio('bgm_abyss', 'assets/audio/bgm_abyss.mp3');
    this.load.audio('amb_shoals', 'assets/audio/amb_shoals.mp3');
    this.load.audio('amb_reefs', 'assets/audio/amb_reefs.mp3');
    this.load.audio('amb_altar', 'assets/audio/amb_altar.mp3');
    this.load.audio('amb_abyss', 'assets/audio/amb_abyss.mp3');

    // Combat, Lens & Skill SFX
    this.load.audio('click_rotate', 'assets/audio/click_rotate.wav');
    this.load.audio('lens_place', 'assets/audio/lens_place.wav');
    this.load.audio('lens_reflector', 'assets/audio/lens_reflector.wav');
    this.load.audio('lens_splitter', 'assets/audio/lens_splitter.wav');
    this.load.audio('lens_amplifier', 'assets/audio/lens_amplifier.wav');
    this.load.audio('lens_frost', 'assets/audio/lens_frost.wav');
    this.load.audio('lens_burst', 'assets/audio/lens_burst.wav');
    this.load.audio('hit_enemy', 'assets/audio/hit_enemy.wav');
    this.load.audio('defeat_enemy', 'assets/audio/defeat_enemy.wav');
    this.load.audio('frost_freeze', 'assets/audio/frost_freeze.wav');
    this.load.audio('burst_explode', 'assets/audio/burst_explode.wav');
    this.load.audio('boss_spawn', 'assets/audio/boss_spawn.wav');
    this.load.audio('boss_weakpoint', 'assets/audio/boss_weakpoint.wav');
    this.load.audio('boss_defeat', 'assets/audio/boss_defeat.wav');
    this.load.audio('crystal_burst', 'assets/audio/crystal_burst.wav');
    this.load.audio('tide_surge', 'assets/audio/tide_surge.wav');
    this.load.audio('upgrade_pick', 'assets/audio/upgrade_pick.wav');
    this.load.audio('lighthouse_hit', 'assets/audio/lighthouse_hit.wav');
    this.load.audio('skill_overdrive', 'assets/audio/skill_overdrive.wav');
    this.load.audio('skill_pulse', 'assets/audio/skill_pulse.wav');
    this.load.audio('skill_shield', 'assets/audio/skill_shield.wav');
    this.load.audio('skill_denied', 'assets/audio/skill_denied.wav');
    this.load.audio('wave_start', 'assets/audio/wave_start.wav');
    this.load.audio('island_clear', 'assets/audio/island_clear.wav');
  }

  public init(): void {
    this.screen = 'title';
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

  private rebuildPathSet(): void {
    this.pathSet = new Set<string>(this.island.enemyPath.map((p) => tileKey(p.col, p.row)));
  }

  public create(): void {
    hideTouchGamepad();
    this.audio = new AudioManager(this);
    this.createAnimations();
    this.createSoftGlowTexture();

    this.bgImage = this.add.image(0, 0, this.island.bgKey).setDepth(0);
    this.boardGraphics = this.add.graphics().setDepth(2);
    this.tideGraphics = this.add.graphics().setDepth(4);

    // Feathered radial ambient glow sprite pool (depth 5.5, ADD blend)
    this.ambientGlowPool = [];
    for (let i = 0; i < 24; i++) {
      const img = this.add
        .image(0, 0, 'glow_soft')
        .setDepth(5.5)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setVisible(false);
      this.ambientGlowPool.push(img);
    }

    this.entityBaseGraphics = this.add.graphics().setDepth(6.5);
    this.beamGraphics = this.add.graphics().setDepth(12).setBlendMode(Phaser.BlendModes.ADD);
    this.particleGraphics = this.add.graphics().setDepth(13).setBlendMode(Phaser.BlendModes.ADD);
    this.vfxGraphics = this.add.graphics().setDepth(18);

    this.lighthouseSprite = this.add.sprite(0, 0, 'lighthouse').setDepth(10);
    this.lighthouseArrow = this.add.triangle(0, 0, 0, -10, 18, 0, 0, 10, 0xffe484, 0.95).setDepth(13.5);
    this.aydanSprite = this.add.sprite(0, 0, 'aydan').setDepth(11);

    this.createHud();
    this.bindDomOverlays();
    this.setupInitialTitleScene(false);

    this.computeLayout();
    this.resizeHandler = () => {
      this.scale.resize(window.innerWidth, window.innerHeight);
      this.computeLayout();
    };
    window.addEventListener('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        window.removeEventListener('resize', this.resizeHandler);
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

  private async finishPreloadAndRevealTitle(): Promise<void> {
    this.setLoadingUi(92, '正在预热海图与秘法图标...');
    const domUrls: string[] = [
      'assets/sprites/aydan.png',
      ...ISLANDS.map((isl) => isl.bgThumb),
      ...ISLANDS.map((isl) => isl.bossIcon),
      ...Object.values(LENS_META).map((m) => m.iconImg),
      'assets/icons/upg_compass.png',
      'assets/icons/upg_crystal.png',
      'assets/icons/upg_fivefold.png',
      'assets/icons/upg_flame.png',
      'assets/icons/upg_frost.png',
      'assets/icons/upg_hourglass.png',
      'assets/icons/upg_lantern_shield.png',
      'assets/icons/upg_orb.png',
      'assets/icons/upg_overload.png',
      'assets/icons/upg_scorch.png',
      'assets/icons/upg_sun_spear.png',
      'assets/icons/upg_twin_mirror.png',
    ];
    const uniqueUrls = Array.from(new Set(domUrls));
    let done = 0;
    const total = uniqueUrls.length;
    const loadOne = (url: string): Promise<void> =>
      new Promise<void>((resolve) => {
        const img = new Image();
        img.onload = () => {
          done++;
          this.setLoadingUi(92 + (done / total) * 8, '正在预热海图与秘法图标...');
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
      new Promise<void>((resolve) => setTimeout(resolve, 2500)),
    ]);

    this.assetsReady = true;
    this.setLoadingUi(100, '灯塔星光已就绪！');
    if (this.loadingPanel) {
      this.loadingPanel.classList.add('hidden');
    }
    if (this.screen === 'title' && this.titlePanel) {
      this.titlePanel.classList.remove('hidden');
      this.syncTitleStartZone();
    }
  }

  private createAnimations(): void {
    if (!this.anims.exists('shadow_beast_swim')) {
      this.anims.create({
        key: 'shadow_beast_swim',
        frames: this.anims.generateFrameNumbers('shadow_beast_move', { start: 0, end: 22 }),
        frameRate: 10,
        repeat: -1,
      });
    }
    if (!this.anims.exists('tide_crab_walk')) {
      this.anims.create({
        key: 'tide_crab_walk',
        frames: this.anims.generateFrameNumbers('tide_crab_move', { start: 0, end: 23 }),
        frameRate: 10,
        repeat: -1,
      });
    }
    if (!this.anims.exists('reef_fiend_swim')) {
      this.anims.create({
        key: 'reef_fiend_swim',
        frames: this.anims.generateFrameNumbers('reef_fiend_move', { start: 0, end: 26 }),
        frameRate: 10,
        repeat: -1,
      });
    }
    if (!this.anims.exists('eclipse_wraith_swim')) {
      this.anims.create({
        key: 'eclipse_wraith_swim',
        frames: this.anims.generateFrameNumbers('eclipse_wraith_move', { start: 0, end: 27 }),
        frameRate: 10,
        repeat: -1,
      });
    }
    if (!this.anims.exists('boss_swim')) {
      this.anims.create({
        key: 'boss_swim',
        frames: this.anims.generateFrameNumbers('boss_move', { start: 0, end: 23 }),
        frameRate: 10,
        repeat: -1,
      });
    }
  }

  private createSoftGlowTexture(): void {
    if (this.textures.exists('glow_soft')) return;
    const canvasTex = this.textures.createCanvas('glow_soft', 128, 128);
    if (!canvasTex) return;
    const ctx = canvasTex.getContext();
    const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.28, 'rgba(255, 255, 255, 0.58)');
    grad.addColorStop(0.62, 'rgba(255, 255, 255, 0.16)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
    canvasTex.refresh();
  }

  private createHud(): void {
    const fontFamily = "'SpectralTitle', 'WenQuanYi Zen Hei', 'PingFang SC', 'Microsoft YaHei', sans-serif";
    const bodyFont = "'SpectralBody', 'WenQuanYi Zen Hei', 'PingFang SC', 'Microsoft YaHei', sans-serif";

    this.hudContainer = this.add.container(0, 0).setDepth(30);
    this.hudTopBg = this.add.graphics();
    this.hudBottomBg = this.add.graphics();

    this.hudWaveText = this.add.text(0, 0, '沉眠浅滩 · 1/4', {
      fontFamily,
      fontSize: '17px',
      fontStyle: 'bold',
      color: '#ffd97a',
      stroke: '#081020',
      strokeThickness: 4,
    });
    this.hudLivesText = this.add.text(0, 0, '❤ 5/5', {
      fontFamily,
      fontSize: '16px',
      fontStyle: 'bold',
      color: '#ff968a',
      stroke: '#081020',
      strokeThickness: 4,
    });
    this.hudScoreText = this.add.text(0, 0, '积分 0', {
      fontFamily,
      fontSize: '15px',
      color: '#f5ebd1',
      stroke: '#081020',
      strokeThickness: 4,
    });
    this.hudEnergyText = this.add.text(0, 0, '⚡折射 6', {
      fontFamily,
      fontSize: '14px',
      color: '#8ce6ff',
      stroke: '#081020',
      strokeThickness: 3,
    });
    this.hudObjectiveText = this.add
      .text(0, 0, '', {
        fontFamily: bodyFont,
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#fff1c9',
        stroke: '#081020',
        strokeThickness: 4,
        align: 'center',
      })
      .setOrigin(0.5, 0.5);

    this.hudTideText = this.add
      .text(0, 0, '', {
        fontFamily: bodyFont,
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#9fd8ff',
        stroke: '#071124',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 0.5);

    this.hudMapBtn = this.add
      .text(0, 0, '🗺️ 海图', {
        fontFamily: bodyFont,
        fontSize: '13px',
        color: '#ffe8a8',
        backgroundColor: '#17294b',
        padding: { x: 9, y: 5 },
      })
      .setOrigin(1, 0.5);
    this.hudMapBtn.on('pointerdown', () => {
      if (this.screen !== 'playing') return;
      this.audio.unlockAndStartBgm();
      this.audio.play('click_rotate', 0.55);
      this.openIslandSelect(true);
    });

    this.hudMuteBtn = this.add
      .text(0, 0, '🔊 音效', {
        fontFamily: bodyFont,
        fontSize: '13px',
        color: '#f7eed6',
        backgroundColor: '#152544',
        padding: { x: 9, y: 5 },
      })
      .setOrigin(1, 0.5);
    this.hudMuteBtn.on('pointerdown', () => {
      this.audio.unlockAndStartBgm();
      const muted = this.audio.toggleMute();
      this.hudMuteBtn.setText(muted ? '🔇 静音' : '🔊 音效');
    });

    this.hudBossBarBg = this.add.rectangle(0, 0, 280, 14, 0x0b1224, 0.92).setStrokeStyle(1.5, 0xd966ff, 0.8).setVisible(false);
    this.hudBossBarFill = this.add.rectangle(0, 0, 276, 10, 0xe855c9, 1).setOrigin(0, 0.5).setVisible(false);
    this.hudBossLabel = this.add
      .text(0, 0, '深渊潮灵', {
        fontFamily,
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#ffd0ff',
        stroke: '#081020',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 1)
      .setVisible(false);

    // Bottom Dock: Aydan Passive + Light Energy + 3 Active Skill Slots
    this.skillDockGroup = this.add.container(0, 0);

    this.passiveBadgeIcon = this.add.image(0, 0, 'icon_skill_passive').setDisplaySize(34, 34);
    this.passiveBonusText = this.add
      .text(0, 0, '共鸣 +6%', {
        fontFamily: bodyFont,
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#ffe38e',
        stroke: '#070d1b',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 0.5);

    this.energyBarBg = this.add.rectangle(0, 0, 108, 12, 0x0a1326, 0.95).setStrokeStyle(1.4, 0xf0bc5c, 0.7);
    this.energyBarFill = this.add.rectangle(0, 0, 54, 8, 0xffd257, 1).setOrigin(0, 0.5);
    this.energyBarLabel = this.add
      .text(0, 0, '⚡ 50/100', {
        fontFamily,
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#fff5d4',
        stroke: '#070d1b',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 0.5);

    this.skillDockGroup.add([
      this.passiveBadgeIcon,
      this.passiveBonusText,
      this.energyBarBg,
      this.energyBarFill,
      this.energyBarLabel,
    ]);

    this.skillSlots = [];
    for (const cfg of AYDAN_SKILLS) {
      const container = this.add.container(0, 0);
      const bg = this.add.rectangle(0, 0, 54, 64, 0x162646, 0.96).setStrokeStyle(1.8, cfg.color, 0.85);
      const iconKey = `icon_skill_${cfg.id}`;
      const icon = this.add.image(0, -6, iconKey).setDisplaySize(38, 38);
      const cdMask = this.add.rectangle(0, -6, 38, 38, 0x050a16, 0.72).setVisible(false);
      const cdText = this.add
        .text(0, -6, '', {
          fontFamily,
          fontSize: '14px',
          fontStyle: 'bold',
          color: '#ffffff',
          stroke: '#050a16',
          strokeThickness: 4,
        })
        .setOrigin(0.5, 0.5)
        .setVisible(false);

      const keyBadge = this.add
        .text(-23, -29, cfg.hotkey, {
          fontFamily,
          fontSize: '10px',
          fontStyle: 'bold',
          color: '#1b1104',
          backgroundColor: '#ffd97a',
          padding: { x: 4, y: 1 },
        })
        .setOrigin(0, 0);

      const costText = this.add
        .text(23, -29, `${cfg.cost}⚡`, {
          fontFamily,
          fontSize: '10px',
          fontStyle: 'bold',
          color: '#ffe99c',
          stroke: '#070d1b',
          strokeThickness: 3,
        })
        .setOrigin(1, 0);

      const nameText = this.add
        .text(0, 22, cfg.shortName, {
          fontFamily: bodyFont,
          fontSize: '11.5px',
          fontStyle: 'bold',
          color: '#f5ebd1',
          stroke: '#070d1b',
          strokeThickness: 3,
        })
        .setOrigin(0.5, 0.5);

      bg.setInteractive({ useHandCursor: true });
      bg.on('pointerdown', () => {
        if (this.screen !== 'playing') return;
        this.audio.unlockAndStartBgm();
        this.activateSkill(cfg.id);
      });

      container.add([bg, icon, cdMask, cdText, keyBadge, costText, nameText]);
      this.skillDockGroup.add(container);
      this.skillSlots.push({ cfg, container, bg, icon, cdMask, cdText, costText, nameText, keyBadge });
    }

    this.skillDivider = this.add.rectangle(0, 0, 2, 54, 0xf0bc5c, 0.35);

    this.trayHintText = this.add
      .text(0, 0, '镜片库：拖拽（或点选空地）部署', {
        fontFamily: bodyFont,
        fontSize: '12px',
        color: '#c8d7ee',
        stroke: '#070e1c',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 0.5);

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
      this.trayHintText,
    ]);
    this.hudContainer.setScrollFactor(0, 0, true);
  }

  private bindDomOverlays(): void {
    this.loadingPanel = document.getElementById('loading-panel')!;
    this.titlePanel = document.getElementById('title-panel')!;
    this.islandPanel = document.getElementById('island-panel')!;
    this.islandGrid = document.getElementById('island-grid')!;
    this.upgradePanel = document.getElementById('upgrade-panel')!;
    this.upgradeGrid = document.getElementById('upgrade-grid')!;
    this.endPanel = document.getElementById('end-panel')!;

    const startBtn = document.getElementById('start-btn')!;
    startBtn.onclick = () => {
      this.audio.unlockAndStartBgm();
      this.audio.play('upgrade_pick', 0.65);
      this.startNewRun(0, false);
    };

    const selectIslandBtn = document.getElementById('select-island-btn')!;
    selectIslandBtn.onclick = () => {
      this.audio.unlockAndStartBgm();
      this.audio.play('click_rotate', 0.6);
      this.openIslandSelect(false);
    };

    const islandBackBtn = document.getElementById('island-back-btn')!;
    islandBackBtn.onclick = () => {
      this.audio.play('click_rotate', 0.55);
      this.islandPanel.classList.add('hidden');
      if (this.screen === 'island_select') {
        if (this.lenses.length > 0 && this.waveTimer > 0 && this.lives > 0) {
          this.screen = 'playing';
          this.hudContainer.setVisible(true);
        } else {
          this.screen = 'title';
          this.titlePanel.classList.remove('hidden');
          this.syncTitleStartZone();
        }
      }
    };

    const nextIslandBtn = document.getElementById('next-island-btn')!;
    nextIslandBtn.onclick = () => {
      this.audio.unlockAndStartBgm();
      this.audio.play('upgrade_pick', 0.7);
      const nextIdx = Math.min(ISLANDS.length - 1, this.islandIndex + 1);
      this.startNewRun(nextIdx, true);
    };

    const restartBtn = document.getElementById('restart-btn')!;
    restartBtn.onclick = () => {
      this.audio.unlockAndStartBgm();
      this.audio.play('upgrade_pick', 0.65);
      this.startNewRun(this.islandIndex, false);
    };

    const endMapBtn = document.getElementById('end-map-btn')!;
    endMapBtn.onclick = () => {
      this.audio.play('click_rotate', 0.6);
      this.endPanel.classList.add('hidden');
      this.openIslandSelect(false);
    };
  }

  private openIslandSelect(fromPlaying: boolean): void {
    this.screen = 'island_select';
    this.titlePanel.classList.add('hidden');
    this.upgradePanel.classList.add('hidden');
    this.endPanel.classList.add('hidden');
    if (this.titleStartZone) {
      this.titleStartZone.destroy();
      this.titleStartZone = undefined;
    }
    this.islandPanel.classList.remove('hidden');

    const backBtn = document.getElementById('island-back-btn')!;
    backBtn.textContent = fromPlaying ? '返回守卫' : '返回封面';

    this.islandGrid.innerHTML = '';
    for (const isl of ISLANDS) {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'island-card';
      const stars = '★'.repeat(isl.difficultyStars) + '☆'.repeat(4 - isl.difficultyStars);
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
          <div class="island-sub">${isl.subtitle} · ${isl.waves.length}波 · 首领【${isl.bossDisplayName}】</div>
          <p class="island-desc">${isl.desc}</p>
          <div class="island-meta-row">
            <span class="island-pill">${isl.lighthousePos.col === 3 ? '中央星坛灯塔' : '西岸守望灯塔'}</span>
            ${isCleared ? '<span class="island-pill cleared">✓ 已重燃</span>' : '<span class="island-pill">未点亮</span>'}
            ${best > 0 ? `<span class="island-pill">最高 ${best} 分</span>` : ''}
          </div>
        </div>
      `;
      card.onclick = () => {
        this.audio.unlockAndStartBgm();
        this.audio.play('upgrade_pick', 0.7);
        this.islandPanel.classList.add('hidden');
        this.startNewRun(isl.index, false);
      };
      this.islandGrid.appendChild(card);
    }
  }

  private refreshBestRecordBadge(): void {
    const el = document.getElementById('best-record');
    if (!el) return;
    const clearedCount = this.saveRecord.clearedIslands.length;
    if (this.saveRecord.bestScore > 0 || clearedCount > 0) {
      el.textContent = `最高积分 ${this.saveRecord.bestScore} · 已重燃岛屿 ${clearedCount}/${ISLANDS.length}`;
    } else {
      el.textContent = '';
    }
  }

  private setupInitialTitleScene(revealNow = true): void {
    this.islandIndex = 0;
    this.island = ISLANDS[0];
    this.rebuildPathSet();
    this.resetRunState(false);
    this.screen = 'title';
    this.lighthouseSprite.removeInteractive();
    this.hudMuteBtn.removeInteractive();
    this.hudMapBtn.removeInteractive();
    if (revealNow) {
      this.loadingPanel?.classList.add('hidden');
      this.titlePanel.classList.remove('hidden');
    } else {
      this.titlePanel.classList.add('hidden');
    }
    this.islandPanel.classList.add('hidden');
    this.upgradePanel.classList.add('hidden');
    this.endPanel.classList.add('hidden');
    this.hudContainer.setVisible(false);

    this.audio.setIsland(this.island.id, false);
    this.syncTitleStartZone();
    this.setupWave(0, true);
  }

  private syncTitleStartZone(): void {
    if (this.screen !== 'title') {
      if (this.titleStartZone) {
        this.titleStartZone.destroy();
        this.titleStartZone = undefined;
      }
      return;
    }
    const btn = document.getElementById('start-btn');
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const cx = rect.left + rect.width * 0.5;
    const cy = rect.top + rect.height * 0.5;
    if (!this.titleStartZone) {
      this.titleStartZone = this.add
        .zone(cx, cy, rect.width, rect.height)
        .setInteractive({ useHandCursor: true })
        .setDepth(1);
      this.titleStartZone.on('pointerdown', () => {
        if (this.screen === 'title') {
          this.audio.unlockAndStartBgm();
          this.audio.play('upgrade_pick', 0.65);
          this.startNewRun(0, false);
        }
      });
    } else {
      this.titleStartZone.setPosition(cx, cy).setSize(rect.width, rect.height);
    }
  }

  private resetRunState(carryCampaignScore: boolean): void {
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
      overdrive: { id: 'overdrive', cooldownRemaining: 0, activeRemaining: 0 },
      pulse: { id: 'pulse', cooldownRemaining: 0, activeRemaining: 0 },
      shield: { id: 'shield', cooldownRemaining: 0, activeRemaining: 0 },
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
      burstCooldownMult: 1.0,
      pierceShadowTiles: false,
      crystalShockwaveBonus: 1.0,
      crystalRadiusCells: 2.25,
      crystalChargeRateMult: 1.0,
      crystalCooldownMult: 1.0,
      nodeScorchDps: 0,
      nodeFrostAura: false,
      weakPointChargeMult: 1.0,
      maxLightEnergy: 100,
      lightEnergyGainMult: 1.0,
      skillCooldownMult: 1.0,
      passivePerLensBonus: 0.06,
      overdriveBonusDuration: 0,
      takenIds: new Set<string>(),
      takenTitles: [],
      addLensToTray: (type: LensType) => {
        this.trayLenses.push(type);
        this.rebuildTraySlots();
      },
      healLighthouse: (amount: number) => {
        this.lives = Math.min(this.maxLives, this.lives + amount);
      },
      grantLightEnergy: (amount: number) => {
        this.maxLightEnergy = this.upgrades.maxLightEnergy;
        this.lightEnergy = Math.min(this.maxLightEnergy, this.lightEnergy + amount);
      },
    };
    this.lightParticles.clear();

    this.lenses = this.island.starterLenses.map((spec) => ({
      id: `lens_${this.nextLensSeq++}`,
      type: spec.type,
      col: spec.col,
      row: spec.row,
      dir: spec.dir,
    }));

    if (this.bgImage) {
      this.bgImage.setTexture(this.island.bgKey);
    }

    this.syncLensSprites();
    this.rebuildTraySlots();
  }

  public startNewRun(islandIdx = 0, carryCampaignScore = false): void {
    this.islandIndex = Math.max(0, Math.min(ISLANDS.length - 1, islandIdx));
    this.island = ISLANDS[this.islandIndex];
    this.rebuildPathSet();

    this.loadingPanel?.classList.add('hidden');
    this.titlePanel.classList.add('hidden');
    this.islandPanel.classList.add('hidden');
    this.upgradePanel.classList.add('hidden');
    this.endPanel.classList.add('hidden');
    this.hudContainer.setVisible(true);
    if (this.titleStartZone) {
      this.titleStartZone.destroy();
      this.titleStartZone = undefined;
    }
    this.lighthouseSprite.setInteractive({ useHandCursor: true });
    this.hudMuteBtn.setInteractive({ useHandCursor: true });
    this.hudMapBtn.setInteractive({ useHandCursor: true });

    this.resetRunState(carryCampaignScore);
    this.screen = 'playing';
    this.audio.setIsland(this.island.id, false);
    this.setupWave(0, false);
    this.computeLayout();
  }

  private clearDynamicEntities(): void {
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
      this.warmupHintRing = undefined;
    }
    if (this.warmupHintText) {
      this.warmupHintText.destroy();
      this.warmupHintText = undefined;
    }
  }

  private setupWave(idx: number, previewOnly: boolean): void {
    this.waveIndex = idx;
    const cfg: WaveConfig = this.island.waves[idx];
    this.waveTimer = 0;
    this.spawnIndex = 0;
    this.waveClearDelay = -1;
    this.shadowTiles.clear();
    this.safeZoneTiles.clear();
    this.safeZoneInset = 0;
    this.tideCountdown = cfg.hasTideEvent ? (cfg.tideIntervalSec ?? 10) : 0;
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
      this.warmupHintRing = undefined;
    }
    if (this.warmupHintText) {
      this.warmupHintText.destroy();
      this.warmupHintText = undefined;
    }

    for (const pos of cfg.crystals) {
      const sprite = this.add.sprite(0, 0, 'light_crystal').setDepth(8);
      const ring = this.add.circle(0, 0, 26, 0xffd269, 0.14).setStrokeStyle(2, 0xffe488, 0.75).setDepth(7);
      this.crystals.push({
        col: pos.col,
        row: pos.row,
        sprite,
        ring,
        charge: 0,
        cooldown: 0,
        isWarmupTarget: Boolean(cfg.isWarmup),
      });
    }

    if (cfg.isWarmup && !previewOnly) {
      this.warmupHintRing = this.add.circle(0, 0, 32, 0xffe07d, 0.1).setStrokeStyle(3, 0xffe27a, 0.95).setDepth(15);
      this.warmupHintText = this.add
        .text(0, 0, '点击旋转 3 次 → 瞄准右下方晶碑', {
          fontFamily: "'SpectralBody', 'WenQuanYi Zen Hei', 'PingFang SC', sans-serif",
          fontSize: '13px',
          fontStyle: 'bold',
          color: '#fff4cf',
          backgroundColor: '#132445',
          padding: { x: 8, y: 4 },
        })
        .setOrigin(0.5, 1)
        .setDepth(22);
    }

    if (cfg.isBoss && !previewOnly) {
      this.spawnBoss(cfg);
      this.audio.setBossIntensity(true);
      this.audio.duckBriefly(600, 0.55);
      this.audio.play('boss_spawn', 0.8);
    } else if (!previewOnly) {
      this.audio.setBossIntensity(false);
      if (!cfg.isWarmup) {
        this.audio.play('wave_start', 0.45);
      }
    }

    // Ensure Island 1 Wave 2 always gives a spare reflector if player only has 1 lens
    if (this.islandIndex === 0 && idx === 1 && !previewOnly && this.lenses.length === 1 && this.trayLenses.length === 0) {
      this.trayLenses.push('reflector');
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

  private spawnBoss(cfg: WaveConfig): void {
    const kind: BossKind = cfg.bossKind ?? 'abyssal_leviathan';
    const bossName = cfg.bossName ?? '深渊潮灵';
    const bossHp = cfg.bossHp ?? 1200;

    let spriteKey = 'abyssal_leviathan';
    let animKey = 'boss_swim';
    if (kind === 'tide_crab_king') {
      spriteKey = 'tide_crab';
      animKey = 'tide_crab_walk';
    } else if (kind === 'reef_fiend') {
      spriteKey = 'reef_fiend';
      animKey = 'reef_fiend_swim';
    } else if (kind === 'eclipse_wraith') {
      spriteKey = 'eclipse_wraith';
      animKey = 'eclipse_wraith_swim';
    }

    const sprite = this.add.sprite(0, 0, spriteKey).setDepth(11);
    sprite.play(animKey);

    const wpDefs: Array<{ offsetCol: number; offsetRow: number; rRing: number; rCore: number }> =
      kind === 'tide_crab_king'
        ? [
            { offsetCol: -0.35, offsetRow: -0.38, rRing: 15, rCore: 6.5 },
            { offsetCol: -0.35, offsetRow: 0.38, rRing: 15, rCore: 6.5 },
          ]
        : [
            { offsetCol: -0.45, offsetRow: 0, rRing: 16, rCore: 7 },
            { offsetCol: 0.1, offsetRow: -0.72, rRing: 14, rCore: 6 },
            { offsetCol: 0.1, offsetRow: 0.72, rRing: 14, rCore: 6 },
          ];

    const weakPoints: BossWeakPoint[] = wpDefs.map((w, idx) => ({
      id: idx,
      offsetCol: w.offsetCol,
      offsetRow: w.offsetRow,
      charge: 0,
      cooldown: 0,
      ring: this.add.circle(0, 0, w.rRing, 0xffcc44, 0.2).setStrokeStyle(2.5, 0xffe47a, 0.95).setDepth(14),
      core: this.add.circle(0, 0, w.rCore, 0xff66e0, 1).setDepth(15),
    }));

    this.boss = {
      kind,
      name: bossName,
      sprite,
      col: 5.5,
      row: 3.0,
      dirY: 1,
      hp: bossHp,
      maxHp: bossHp,
      weakPoints,
      hitFlashTimer: 0,
      dmgPopupTimer: 0,
      dmgPopupAccum: 0,
    };
  }

  private spawnEnemy(kind: 'shadow_beast' | 'tide_crab', hp: number, speed: number, reward: number): void {
    const tex = kind === 'shadow_beast' ? 'shadow_beast' : 'tide_crab';
    const anim = kind === 'shadow_beast' ? 'shadow_beast_swim' : 'tide_crab_walk';
    const sprite = this.add.sprite(0, 0, tex).setDepth(10);
    sprite.play(anim);

    const hpBarBg = this.add.rectangle(0, 0, 36, 5, 0x0a0f1c, 0.9).setDepth(16);
    const hpBarFill = this.add.rectangle(0, 0, 34, 3, 0xff6f7c, 1).setOrigin(0, 0.5).setDepth(17);

    const entity: EnemyEntity = {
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
      dmgPopupAccum: 0,
    };
    this.enemies.push(entity);
    this.updateEnemyVisualTransform(entity);
  }

  private syncLensSprites(): void {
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
        sp = this.add.sprite(0, 0, 'lenses_sheet', frame).setDepth(9);
        this.lensSprites.set(lens.id, sp);
      } else {
        sp.setFrame(frame);
      }
      const pos = this.gridToWorld(lens.col, lens.row);
      sp.setPosition(pos.x, pos.y);
      const scale = (this.cellSize * 0.84) / 256;
      sp.setScale(scale);
      sp.setRotation(DIR_VECTORS[lens.dir].angleRad + Math.PI * 0.5);
    }
  }

  private rebuildTraySlots(): void {
    for (const c of this.traySlotContainers) {
      c.destroy();
    }
    this.traySlotContainers = [];

    const fontBody = "'SpectralBody', 'WenQuanYi Zen Hei', 'PingFang SC', sans-serif";
    this.trayLenses.forEach((lensType, idx) => {
      const meta = LENS_META[lensType];
      const container = this.add.container(0, 0).setDepth(32);

      const selected = this.selectedTrayIndex === idx;
      const bg = this.add
        .rectangle(0, 0, 54, 62, 0x152544, 0.96)
        .setStrokeStyle(2, selected ? 0xffe278 : meta.color, selected ? 1 : 0.72);
      const icon = this.add.sprite(0, -6, 'lenses_sheet', meta.frame).setScale(38 / 256);
      const label = this.add
        .text(0, 21, meta.name, {
          fontFamily: fontBody,
          fontSize: '11px',
          fontStyle: 'bold',
          color: '#f5ebd1',
          stroke: '#070d1b',
          strokeThickness: 3,
        })
        .setOrigin(0.5, 0.5);

      bg.setInteractive({ useHandCursor: true });
      bg.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        if (this.screen !== 'playing') return;
        this.audio.unlockAndStartBgm();
        this.selectedTrayIndex = this.selectedTrayIndex === idx ? null : idx;
        this.dragState = {
          active: true,
          moved: false,
          source: 'tray',
          trayIdx: idx,
          lensType,
          origCol: -1,
          origRow: -1,
          startX: pointer.x,
          startY: pointer.y,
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

  private gainLightEnergy(rawAmount: number): void {
    const mult = this.upgrades?.lightEnergyGainMult ?? 1;
    this.maxLightEnergy = this.upgrades?.maxLightEnergy ?? 100;
    this.lightEnergy = Math.min(this.maxLightEnergy, this.lightEnergy + rawAmount * mult);
  }

  public activateSkill(skillId: SkillId): boolean {
    if (this.screen !== 'playing') return false;
    const cfg = AYDAN_SKILLS.find((s) => s.id === skillId);
    const st = this.skillStates[skillId];
    if (!cfg || !st) return false;

    if (st.cooldownRemaining > 0.05) {
      this.audio.play('skill_denied', 0.45, 120);
      this.spawnFloatingPopup(this.aydanSprite.x, this.aydanSprite.y - 26, `${cfg.name}冷却中`, '#9eb7d8');
      return false;
    }
    if (this.lightEnergy < cfg.cost) {
      this.audio.play('skill_denied', 0.45, 120);
      this.spawnFloatingPopup(this.aydanSprite.x, this.aydanSprite.y - 26, '光能不足!', '#ff968a');
      return false;
    }

    this.lightEnergy -= cfg.cost;
    st.cooldownRemaining = cfg.cooldownSec * (this.upgrades?.skillCooldownMult ?? 1);

    // Aydan cast bounce & golden particles
    this.tweens.add({
      targets: this.aydanSprite,
      scaleX: this.aydanSprite.scaleX * 1.18,
      scaleY: this.aydanSprite.scaleY * 1.18,
      duration: 110,
      yoyo: true,
    });
    this.lightParticles.spawnRefractionBurst(
      this.aydanSprite.x - this.cellSize * 0.14,
      this.aydanSprite.y + this.cellSize * 0.1,
      cfg.color,
      12
    );

    if (skillId === 'overdrive') {
      st.activeRemaining = cfg.durationSec + (this.upgrades?.overdriveBonusDuration ?? 0);
      this.audio.duckBriefly(520, 0.5);
      this.audio.play('skill_overdrive', 0.82);
      this.burstRings.push({
        x: this.aydanSprite.x,
        y: this.aydanSprite.y,
        radius: 10,
        maxRadius: this.cellSize * 1.8,
        color: 0xffd564,
        life: 0.45,
        maxLife: 0.45,
      });
      this.spawnFloatingPopup(this.boardX + this.boardSize * 0.5, this.boardY + 26, '✦ 阿澈施放：光束过载！', '#ffe680');
    } else if (skillId === 'pulse') {
      this.audio.duckBriefly(520, 0.48);
      this.audio.play('skill_pulse', 0.84);
      this.shadowTiles.clear();
      this.safeZoneTiles.clear();
      this.safeZoneInset = 0;
      this.tidePurifiedTimer = 8.0;

      const emitters: Array<{ x: number; y: number }> = [
        this.gridToWorld(this.island.lighthousePos.col, this.island.lighthousePos.row),
      ];
      for (const l of this.lenses) {
        if (this.litLensIds.has(l.id)) {
          emitters.push(this.gridToWorld(l.col, l.row));
        }
      }

      const pulseRad = this.cellSize * 1.85;
      const pulseRadSq = pulseRad * pulseRad;
      const hitEnemyIds = new Set<number>();

      for (const em of emitters) {
        this.burstRings.push({
          x: em.x,
          y: em.y,
          radius: 8,
          maxRadius: pulseRad,
          color: 0x6ee7ff,
          life: 0.44,
          maxLife: 0.44,
        });
        this.lightParticles.spawnRefractionBurst(em.x, em.y, 0x7beeff, 12);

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
            e.sprite.setTint(0x9bf4ff).setTintMode(Phaser.TintModes.FILL);
          }
        }
      }

      // Also clean up any enemies defeated by pulse
      for (let i = this.enemies.length - 1; i >= 0; i--) {
        if (this.enemies[i].hp <= 0) {
          const e = this.enemies[i];
          this.score += e.reward;
          this.kills += 1;
          this.gainLightEnergy(6);
          this.lightParticles.spawnRefractionBurst(e.sprite.x, e.sprite.y, 0xffe082, 8);
          this.destroyEnemy(i, true);
        }
      }
      if (this.boss) {
        this.boss.hp -= 130;
        this.boss.hitFlashTimer = 0.1;
        this.boss.sprite.setTint(0x9bf4ff).setTintMode(Phaser.TintModes.FILL);
      }

      this.recomputeBeams();
      this.spawnFloatingPopup(this.boardX + this.boardSize * 0.5, this.boardY + 26, '✦ 折射脉冲：暗影已净化！', '#8ef4ff');
    } else if (skillId === 'shield') {
      st.activeRemaining = cfg.durationSec;
      this.audio.duckBriefly(480, 0.52);
      this.audio.play('skill_shield', 0.82);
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
        color: 0xa6f7b8,
        life: 0.52,
        maxLife: 0.52,
      });
      this.lightParticles.spawnRefractionBurst(lh.x, lh.y, 0xa6f7b8, 16);
      this.spawnFloatingPopup(lh.x, lh.y - 28, '✦ 圣光护盾已展开！', '#a6f7b8');
    }

    this.updateSkillDockUi();
    return true;
  }

  private updateSkillDockUi(): void {
    const activeLensCount = this.litLensIds.size;
    const bonusPct = Math.round(activeLensCount * (this.upgrades?.passivePerLensBonus ?? 0.06) * 100);
    this.passiveBonusText.setText(`共鸣 +${bonusPct}%`);

    const ratio = Math.max(0, Math.min(1, this.lightEnergy / Math.max(1, this.maxLightEnergy)));
    const barInnerW = Math.max(2, Math.round((this.energyBarBg.width - 4) * ratio));
    this.energyBarFill.setSize(barInnerW, 8);
    this.energyBarLabel.setText(`⚡ ${Math.floor(this.lightEnergy)}/${this.maxLightEnergy}`);

    for (const slot of this.skillSlots) {
      const st = this.skillStates[slot.cfg.id];
      const onCd = st.cooldownRemaining > 0.05;
      const isActive = st.activeRemaining > 0.05;
      const canAfford = this.lightEnergy >= slot.cfg.cost;

      slot.cdMask.setVisible(onCd);
      slot.cdText.setVisible(onCd || isActive);
      if (onCd) {
        slot.cdText.setText(`${Math.ceil(st.cooldownRemaining)}s`).setColor('#ffffff');
      } else if (isActive) {
        slot.cdText.setText(`${st.activeRemaining.toFixed(1)}s`).setColor('#ffe67a');
      }

      if (isActive) {
        slot.bg.setStrokeStyle(2.5, 0xfff099, 1).setFillStyle(0x273e68, 0.98);
      } else if (!onCd && canAfford) {
        slot.bg.setStrokeStyle(2, slot.cfg.color, 0.92).setFillStyle(0x182b4f, 0.96);
      } else {
        slot.bg.setStrokeStyle(1.4, 0x4b5f82, 0.65).setFillStyle(0x101c34, 0.92);
      }

      slot.icon.setAlpha(!onCd && canAfford ? 1 : 0.55);
      slot.costText.setColor(canAfford ? '#ffe99c' : '#ff8e80');
    }
  }

  private layoutBottomDock(): void {
    const compact = this.viewW < 880 || this.viewH < 520;
    const dockW = Math.min(this.viewW - 16, 760);
    const dockH = compact ? 82 : 88;
    const dockX = (this.viewW - dockW) * 0.5;
    const dockY = this.viewH - dockH - 6;
    const centerY = dockY + dockH * 0.5;

    this.hudBottomBg.clear();
    this.hudBottomBg.fillStyle(0x091326, 0.88);
    this.hudBottomBg.fillRoundedRect(dockX, dockY, dockW, dockH, 12);
    this.hudBottomBg.lineStyle(1.5, 0xf0bc5c, 0.45);
    this.hudBottomBg.strokeRoundedRect(dockX, dockY, dockW, dockH, 12);

    // Left zone inside dock: Passive + Energy Bar + 3 Skill Slots (zero overlap!)
    const skillSlotScale = compact ? 0.78 : 0.84;
    const skillSpacing = compact ? 52 : 60;

    const pX = dockX + (compact ? 32 : 40);
    this.passiveBadgeIcon.setPosition(pX, centerY - 12).setDisplaySize(compact ? 28 : 32, compact ? 28 : 32);
    this.passiveBonusText.setPosition(pX, centerY + 16).setFontSize(compact ? '10px' : '11px');

    const skillsCenterX = dockX + (compact ? 168 : 206);
    const barW = compact ? 150 : 178;
    this.energyBarBg.setPosition(skillsCenterX, dockY + 12).setSize(barW, 13);
    this.energyBarFill.setPosition(skillsCenterX - barW * 0.5 + 2, dockY + 12);
    this.energyBarLabel.setPosition(skillsCenterX, dockY + 12).setFontSize('10px');

    this.skillSlots.forEach((slot, idx) => {
      const sx = skillsCenterX + (idx - 1) * skillSpacing;
      const sy = dockY + 53;
      slot.container.setPosition(sx, sy).setScale(skillSlotScale);
    });

    const dividerX = dockX + (compact ? 260 : 318);
    this.skillDivider.setPosition(dividerX, centerY).setSize(2, dockH - 18);

    // Right zone inside dock: Lens Tray Slots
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
      this.trayHintText
        .setPosition(trayCenterX, centerY)
        .setFontSize(compact ? '11px' : '12px')
        .setWordWrapWidth(Math.max(120, trayAreaRight - trayAreaLeft - 12))
        .setText(
          this.islandIndex === 0 && this.waveIndex === 0
            ? '点击棋盘【反射镜】旋转光束，击中晶碑即可过关'
            : '镜片库暂空 · 过波三选一可得新镜片，或拖拽场上镜片'
        );
    } else {
      this.trayHintText
        .setPosition(trayCenterX, dockY + 12)
        .setFontSize('10.5px')
        .setWordWrapWidth(0)
        .setText('镜片库：拖拽或点选空地部署');
    }

    const ratio = Math.max(0, Math.min(1, this.lightEnergy / Math.max(1, this.maxLightEnergy)));
    this.energyBarFill.setSize(Math.max(2, Math.round((barW - 4) * ratio)), 9);
  }

  private bindInput(): void {
    this.lighthouseSprite.on('pointerdown', () => {
      if (this.screen !== 'playing') return;
      this.audio.unlockAndStartBgm();
      this.lighthouseDir = (this.lighthouseDir + 1) % 8;
      this.audio.play('click_rotate', 0.55);
      const lhPos = this.gridToWorld(this.island.lighthousePos.col, this.island.lighthousePos.row);
      this.lightParticles.spawnRefractionBurst(lhPos.x, lhPos.y, 0xffe082, 10);
      this.recomputeBeams();
      this.positionBoardEntities();
    });

    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.screen !== 'playing') return;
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
          source: 'grid',
          lensId: existing.id,
          lensType: existing.type,
          origCol: existing.col,
          origRow: existing.row,
          startX: pointer.x,
          startY: pointer.y,
        };
        return;
      }

      if (this.selectedTrayIndex !== null && this.isCellPlaceable(cell.col, cell.row)) {
        const type = this.trayLenses.splice(this.selectedTrayIndex, 1)[0];
        this.selectedTrayIndex = null;
        const newLens: LensItem = {
          id: `lens_${this.nextLensSeq++}`,
          type,
          col: cell.col,
          row: cell.row,
          dir: 0,
        };
        this.lenses.push(newLens);
        this.selectedLensId = newLens.id;
        this.audio.playLensSfx(type, 'place');
        const wp = this.gridToWorld(cell.col, cell.row);
        this.lightParticles.spawnRefractionBurst(wp.x, wp.y, getLensGlowColor(type), 12);
        this.syncLensSprites();
        this.rebuildTraySlots();
        this.recomputeBeams();
        this.drawBoard();
      }
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.dragState || !this.dragState.active) return;
      const dist = Math.hypot(pointer.x - this.dragState.startX, pointer.y - this.dragState.startY);
      if (!this.dragState.moved && dist > 12) {
        this.dragState.moved = true;
        const frame = LENS_META[this.dragState.lensType].frame;
        this.dragState.ghost = this.add
          .sprite(pointer.x, pointer.y, 'lenses_sheet', frame)
          .setScale((this.cellSize * 0.86) / 256)
          .setAlpha(0.85)
          .setDepth(28);
        this.drawBoard();
      }
      if (this.dragState.moved && this.dragState.ghost) {
        this.dragState.ghost.setPosition(pointer.x, pointer.y);
      }
    });

    this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      if (!this.dragState || !this.dragState.active) return;
      const ds = this.dragState;
      this.dragState = null;

      if (ds.ghost) {
        ds.ghost.destroy();
      }

      if (!ds.moved) {
        if (ds.source === 'grid' && ds.lensId) {
          const lens = this.lenses.find((l) => l.id === ds.lensId);
          if (lens) {
            lens.dir = (lens.dir + 1) % 8;
            this.audio.playLensSfx(lens.type, 'rotate');
            this.syncLensSprites();
            const sp = this.lensSprites.get(lens.id);
            if (sp) {
              this.tweens.add({
                targets: sp,
                scaleX: sp.scaleX * 1.15,
                scaleY: sp.scaleY * 1.15,
                duration: 75,
                yoyo: true,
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
      if (ds.source === 'tray' && ds.trayIdx !== undefined) {
        if (target && this.isCellPlaceable(target.col, target.row)) {
          const type = this.trayLenses.splice(ds.trayIdx, 1)[0];
          this.selectedTrayIndex = null;
          const newLens: LensItem = {
            id: `lens_${this.nextLensSeq++}`,
            type,
            col: target.col,
            row: target.row,
            dir: 0,
          };
          this.lenses.push(newLens);
          this.selectedLensId = newLens.id;
          this.audio.playLensSfx(type, 'place');
          const wp = this.gridToWorld(target.col, target.row);
          this.lightParticles.spawnRefractionBurst(wp.x, wp.y, getLensGlowColor(type), 12);
          this.syncLensSprites();
          this.rebuildTraySlots();
          this.recomputeBeams();
        }
      } else if (ds.source === 'grid' && ds.lensId) {
        const lens = this.lenses.find((l) => l.id === ds.lensId);
        if (lens && target) {
          const occupant = this.lenses.find((l) => l.col === target.col && l.row === target.row && l.id !== lens.id);
          if (occupant) {
            occupant.col = lens.col;
            occupant.row = lens.row;
            lens.col = target.col;
            lens.row = target.row;
            this.audio.playLensSfx(lens.type, 'place');
            const wp = this.gridToWorld(target.col, target.row);
            this.lightParticles.spawnRefractionBurst(wp.x, wp.y, getLensGlowColor(lens.type), 10);
            this.syncLensSprites();
            this.recomputeBeams();
          } else if (this.isCellPlaceable(target.col, target.row)) {
            lens.col = target.col;
            lens.row = target.row;
            this.audio.playLensSfx(lens.type, 'place');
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

  private bindKeyboard(): void {
    this.input.keyboard?.on('keydown-R', () => {
      if (this.screen !== 'playing') return;
      this.rotateSelectedOrFirstLens();
    });
    this.input.keyboard?.on('keydown-SPACE', () => {
      if (this.screen !== 'playing') return;
      this.rotateSelectedOrFirstLens();
    });
    this.input.keyboard?.on('keydown-ONE', () => {
      if (this.screen !== 'playing') return;
      this.audio.unlockAndStartBgm();
      this.activateSkill('overdrive');
    });
    this.input.keyboard?.on('keydown-TWO', () => {
      if (this.screen !== 'playing') return;
      this.audio.unlockAndStartBgm();
      this.activateSkill('pulse');
    });
    this.input.keyboard?.on('keydown-THREE', () => {
      if (this.screen !== 'playing') return;
      this.audio.unlockAndStartBgm();
      this.activateSkill('shield');
    });
    this.input.keyboard?.on('keydown-M', () => {
      this.audio.unlockAndStartBgm();
      const muted = this.audio.toggleMute();
      this.hudMuteBtn.setText(muted ? '🔇 静音' : '🔊 音效');
    });
  }

  private rotateSelectedOrFirstLens(): void {
    const lens = this.lenses.find((l) => l.id === this.selectedLensId) ?? this.lenses[0];
    if (lens) {
      lens.dir = (lens.dir + 1) % 8;
      this.audio.playLensSfx(lens.type, 'rotate');
      this.syncLensSprites();
      const wp = this.gridToWorld(lens.col, lens.row);
      this.lightParticles.spawnRefractionBurst(wp.x, wp.y, getLensGlowColor(lens.type), 10);
      this.recomputeBeams();
    }
  }

  private isCellPlaceable(col: number, row: number): boolean {
    if (col < 0 || col >= GRID_SIZE || row < 0 || row >= GRID_SIZE) return false;
    if (col === this.island.lighthousePos.col && row === this.island.lighthousePos.row) return false;
    if (this.pathSet.has(tileKey(col, row))) return false;
    if (this.crystals.some((c) => c.col === col && c.row === row)) return false;
    if (this.lenses.some((l) => l.col === col && l.row === row)) return false;
    return true;
  }

  private gridToWorld(col: number, row: number): { x: number; y: number } {
    return {
      x: this.boardX + (col + 0.5) * this.cellSize,
      y: this.boardY + (row + 0.5) * this.cellSize,
    };
  }

  private worldToGrid(x: number, y: number): GridCoord | null {
    const col = Math.floor((x - this.boardX) / this.cellSize);
    const row = Math.floor((y - this.boardY) / this.cellSize);
    if (col < 0 || col >= GRID_SIZE || row < 0 || row >= GRID_SIZE) return null;
    return { col, row };
  }

  private computeLayout(): void {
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

    // Top HUD
    this.hudTopBg.clear();
    this.hudTopBg.fillStyle(0x091326, 0.88);
    this.hudTopBg.fillRoundedRect(10, 6, this.viewW - 20, this.topReserve - 10, 12);
    this.hudTopBg.lineStyle(1.5, this.island.palette.frameAccent, 0.48);
    this.hudTopBg.strokeRoundedRect(10, 6, this.viewW - 20, this.topReserve - 10, 12);

    const row1Y = compact ? 10 : 12;
    this.hudWaveText.setFontSize(compact ? '13px' : '16px').setPosition(20, row1Y);
    this.hudLivesText.setFontSize(compact ? '13px' : '15px').setPosition(compact ? 142 : 178, row1Y + 1);
    this.hudScoreText.setFontSize(compact ? '12.5px' : '14.5px').setPosition(compact ? 236 : 284, row1Y + 2);
    this.hudEnergyText.setFontSize(compact ? '12.5px' : '14px').setPosition(compact ? 316 : 378, row1Y + 2);

    this.hudMuteBtn.setFontSize(compact ? '12px' : '13px').setPosition(this.viewW - 18, compact ? 21 : 28);
    this.hudMapBtn.setFontSize(compact ? '12px' : '13px').setPosition(this.viewW - (compact ? 92 : 104), compact ? 21 : 28);

    if (this.viewW >= 960) {
      this.hudObjectiveText.setFontSize('13.5px').setPosition(this.viewW * 0.57, 38);
      this.hudTideText.setFontSize('13px').setPosition(this.viewW * 0.57, 17);
    } else {
      this.hudObjectiveText.setFontSize('11.5px').setPosition(this.viewW * 0.46, 44);
      this.hudTideText.setFontSize('11.5px').setPosition(this.viewW - 220, 21);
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

  private drawBoard(): void {
    const g = this.boardGraphics;
    const pal = this.island.palette;
    g.clear();

    // 1. Multi-layered 2D paper-cut diorama outer shadowbox frame
    g.fillStyle(0x030712, 0.28);
    g.fillRoundedRect(this.boardX - 10, this.boardY - 6, this.boardSize + 28, this.boardSize + 28, 20);
    g.fillStyle(0x040916, 0.42);
    g.fillRoundedRect(this.boardX - 8, this.boardY - 6, this.boardSize + 22, this.boardSize + 22, 18);
    g.fillStyle(0x060d1c, 0.62);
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
          g.fillStyle(0x030712, 0.38);
          g.fillRoundedRect(x + 3, y + 4.5, w, w, 11);
          g.fillStyle(0x7c5318, 0.78);
          g.fillRoundedRect(x + 1, y + 2, w, w, 10);
          g.fillStyle(pal.lhFace, 0.96);
          g.fillRoundedRect(x, y, w, w, 10);
          g.lineStyle(1.4, 0xfff3cc, 0.42);
          g.strokeRoundedRect(x + 3, y + 3, w - 6, w - 6, 8);
          g.lineStyle(2.2, pal.lhRim, 0.92);
          g.strokeRoundedRect(x, y, w, w, 10);
        } else if (isPath) {
          g.fillStyle(pal.pathBase, 0.88);
          g.fillRoundedRect(x, y, w, w, 8);
          g.fillStyle(0x140f22, 0.44);
          g.fillRoundedRect(x + 1, y + 1, w - 2, w - 2, 7);
          g.fillStyle(pal.pathFace, 0.88);
          g.fillRoundedRect(x + 2.2, y + 2.4, w - 3.2, w - 3.4, 7);
          g.lineStyle(1.2, 0xd8c39a, 0.32);
          g.beginPath();
          g.moveTo(x + 7, y + w - 1);
          g.lineTo(x + w - 5, y + w - 1);
          g.lineTo(x + w - 1, y + w - 5);
          g.lineTo(x + w - 1, y + 7);
          g.strokePath();
          g.lineStyle(1.2, pal.pathBorder, 0.52);
          g.strokeRoundedRect(x + 0.5, y + 0.5, w - 1, w - 1, 8);
        } else {
          g.fillStyle(0x030712, 0.28);
          g.fillRoundedRect(x + 3.2, y + 4.8, w, w, 10);
          g.fillStyle(0x050b18, 0.34);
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
          g.lineStyle(1.2, 0x0a1324, 0.45);
          g.beginPath();
          g.moveTo(x + 8, y + w - 1);
          g.lineTo(x + w - 6, y + w - 1);
          g.lineTo(x + w - 1, y + w - 6);
          g.lineTo(x + w - 1, y + 8);
          g.strokePath();
          g.lineStyle(1.1, pal.tileBorder, 0.44);
          g.strokeRoundedRect(x, y, w, w, 9);

          if ((dragging || this.selectedTrayIndex !== null) && this.isCellPlaceable(c, r)) {
            g.fillStyle(0xffe484, 0.09);
            g.fillRoundedRect(x + 2, y + 2, w - 4, w - 4, 8);
            g.lineStyle(2, 0xffe484, 0.92);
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

      g.lineStyle(2.6, 0x120d1f, 0.55);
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

  private positionBoardEntities(): void {
    const lhGrid = this.island.lighthousePos;
    const lhPos = this.gridToWorld(lhGrid.col, lhGrid.row);
    const lhScale = (this.cellSize * 0.94) / 256;
    this.lighthouseSprite.setPosition(lhPos.x, lhPos.y).setScale(lhScale);

    const lhVec = DIR_VECTORS[this.lighthouseDir];
    this.lighthouseArrow
      .setPosition(lhPos.x + Math.cos(lhVec.angleRad) * this.cellSize * 0.36, lhPos.y + Math.sin(lhVec.angleRad) * this.cellSize * 0.36)
      .setRotation(lhVec.angleRad);

    // Position Aydan explorer beside lighthouse (above unless lighthouse is row 0)
    const aydanOffsetY = lhGrid.row === 0 ? this.cellSize * 0.92 : -this.cellSize * 1.02;
    this.aydanSprite
      .setPosition(lhPos.x - this.cellSize * 0.04, lhPos.y + aydanOffsetY)
      .setScale((this.cellSize * 0.84) / 256);

    for (const c of this.crystals) {
      const pos = this.gridToWorld(c.col, c.row);
      c.sprite.setPosition(pos.x, pos.y).setScale((this.cellSize * 0.8) / 256);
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

  private recomputeBeams(): void {
    const combinedShadow = new Set<string>(this.shadowTiles);
    for (const k of this.safeZoneTiles) combinedShadow.add(k);

    this.currentBeams = traceLightBeams({
      lighthousePos: this.island.lighthousePos,
      lighthouseDir: this.lighthouseDir,
      lenses: this.lenses,
      shadowTiles: combinedShadow,
      maxEnergy: this.upgrades.maxEnergy,
      baseDamageMultiplier: 1.0,
      splitterRetention: this.upgrades.splitterRetention,
      splitterExtraBranches: this.upgrades.splitterExtraBranches,
      amplifierBoost: this.upgrades.amplifierBoost,
      pierceShadowTiles: this.upgrades.pierceShadowTiles || this.skillStates.overdrive.activeRemaining > 0,
    });

    this.litLensIds.clear();
    const lensByTile = new Map<string, LensItem>();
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

  public update(_time: number, deltaMs: number): void {
    const dt = Math.min(0.05, deltaMs / 1000);
    this.stepSimulation(dt);
  }

  public stepSimulation(dt: number): void {
    this.elapsedTime += dt;

    if (this.screen === 'title' || this.screen === 'island_select') {
      this.renderBeamsAndVfx(dt);
      return;
    }
    if (this.screen !== 'playing' || this.paused) {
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

    // Update Aydan skill cooldowns, active durations & passive light energy regen
    let overdriveJustEnded = false;
    for (const sid of ['overdrive', 'pulse', 'shield'] as SkillId[]) {
      const st = this.skillStates[sid];
      if (st.cooldownRemaining > 0) {
        st.cooldownRemaining = Math.max(0, st.cooldownRemaining - dt);
      }
      if (st.activeRemaining > 0) {
        const wasActive = st.activeRemaining > 0;
        st.activeRemaining = Math.max(0, st.activeRemaining - dt);
        if (wasActive && st.activeRemaining <= 0 && sid === 'overdrive') {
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

    // Dynamic Tide & Shrinking Safe Zone Events
    if (cfg.hasTideEvent && this.tidePurifiedTimer <= 0) {
      this.tideCountdown -= dt;
      if (this.tideCountdown <= 0) {
        this.triggerTideSurge(cfg);
        this.tideCountdown = cfg.tideIntervalSec ?? 10;
      }
    }

    // Shield Aura: freeze & burn enemies near lighthouse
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

    // Move enemies along island path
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

      let speedMult = 1.0;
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

    // Move Boss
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
          b.sprite.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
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

  private triggerTideSurge(cfg: WaveConfig): void {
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

    // Shrinking Safe Zone mechanic: outer edge tiles darken on later surges
    if (cfg.shrinkSafeZone && this.tideWaveCount >= 2) {
      this.safeZoneInset = 1;
      const lh = this.island.lighthousePos;
      const borderCandidates: GridCoord[] = [
        { col: 6, row: 1 },
        { col: 6, row: 5 },
        { col: 5, row: 0 },
        { col: 5, row: 6 },
        { col: 1, row: 0 },
        { col: 1, row: 6 },
        { col: 0, row: 1 },
        { col: 0, row: 5 },
      ];
      for (const bc of borderCandidates) {
        if (bc.col === lh.col && bc.row === lh.row) continue;
        if (this.crystals.some((c) => c.col === bc.col && c.row === bc.row)) continue;
        this.safeZoneTiles.add(tileKey(bc.col, bc.row));
      }
    }

    this.audio.play('tide_surge', 0.55);
    this.recomputeBeams();
    this.spawnFloatingPopup(
      this.boardX + this.boardSize * 0.5,
      this.boardY + 24,
      cfg.shrinkSafeZone && this.tideWaveCount >= 2 ? '暗潮缩圈 · 外缘影化！' : '潮汐涌动 · 影雾转移！',
      '#8fd6ff'
    );
  }

  private processBeamInteractions(dt: number): void {
    const hitRadius = this.cellSize * 0.44;
    const hitRadiusSq = hitRadius * hitRadius;
    const scorchRadSq = (this.cellSize * 1.2) ** 2;
    const frostAuraRadSq = (this.cellSize * 1.3) ** 2;

    // Passive + Overdrive multiplier
    const passiveBonus = 1 + this.litLensIds.size * this.upgrades.passivePerLensBonus;
    const overdriveBonus = this.skillStates.overdrive.activeRemaining > 0 ? 2.2 : 1.0;
    const globalDamageMult = passiveBonus * overdriveBonus;

    const activeLensWorldPos: Array<{ x: number; y: number }> = [];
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
                overdriveBonus > 1 ? '#fff2a6' : hitBurst || scorchDmg > 0 ? '#ff9f78' : '#ffe484'
              );
              e.dmgPopupAccum = 0;
            }
            e.hitFlashTimer = 0.07;
            e.sprite.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
            this.audio.play('hit_enemy', 0.24, 110, Math.round((Math.random() - 0.5) * 140));
          }
        }

        if (hitFrost) {
          e.frostTimer = this.upgrades.frostDuration;
          e.frostAccum += dt;
          if (e.frostAccum >= 0.9) {
            e.frostAccum = 0;
            e.frozenTimer = 0.75;
            this.audio.play('frost_freeze', 0.48, 90, Math.round((Math.random() - 0.5) * 90));
            this.spawnFloatingPopup(e.sprite.x, e.sprite.y - 30, '冰冻!', '#7ef0ff');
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
          this.audio.play('defeat_enemy', 0.55);
          this.burstRings.push({
            x: e.sprite.x,
            y: e.sprite.y,
            radius: 6,
            maxRadius: this.cellSize * 0.65,
            color: 0xffd269,
            life: 0.3,
            maxLife: 0.3,
          });
          this.lightParticles.spawnRefractionBurst(e.sprite.x, e.sprite.y, 0xffe082, 8);
          this.destroyEnemy(i, true);
        }
      }
    }

    // 2. Crystals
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
        if (c.charge >= 1.0) {
          c.charge = 1.0;
          if (!c.isWarmupTarget) {
            c.charge = 0;
            c.cooldown = 6.5 * this.upgrades.crystalCooldownMult;
            this.gainLightEnergy(12);
            this.audio.play('crystal_burst', 0.7);
            this.triggerCrystalShockwave(cp.x, cp.y);
          }
        }
      } else if (!c.isWarmupTarget) {
        c.charge = Math.max(0, c.charge - 0.35 * dt);
      }
    }

    // 3. Boss & Weak Points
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

          if (wp.charge >= 1.0) {
            wp.charge = 0;
            wp.cooldown = 4.5;
            const breakDmg = Math.round(175 * Math.max(1, wpMult * 0.85) * (overdriveBonus > 1 ? 1.3 : 1));
            b.hp -= breakDmg;
            this.score += 140;
            this.gainLightEnergy(15);

            this.hitstopRemaining = 0.1;
            b.hitFlashTimer = 0.12;
            b.sprite.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
            this.cameras.main.shake(120, 0.008);
            this.audio.duckBriefly(420, 0.48);
            this.audio.play('boss_weakpoint', 0.88);
            this.lightParticles.spawnRefractionBurst(wp.core.x, wp.core.y, 0xffe680, 16);
            this.burstRings.push({
              x: wp.core.x,
              y: wp.core.y,
              radius: 10,
              maxRadius: this.cellSize * 1.5,
              color: 0xffe680,
              life: 0.42,
              maxLife: 0.42,
            });
            this.spawnFloatingPopup(wp.core.x, wp.core.y - 24, `弱点破防 -${breakDmg}!`, '#fff099');
          }
        }
      }

      if (b.dmgPopupAccum >= 8) {
        b.dmgPopupTimer -= dt;
        if (b.dmgPopupTimer <= 0) {
          b.dmgPopupTimer = 0.32;
          this.spawnFloatingPopup(b.sprite.x, b.sprite.y - 34, `-${Math.round(b.dmgPopupAccum)}`, '#ffd2ff');
          b.dmgPopupAccum = 0;
        }
      }

      if (b.hp <= 0) {
        b.hp = 0;
        this.score += 500 + this.islandIndex * 150;
        this.kills += 1;
        this.audio.duckBriefly(750, 0.45);
        this.audio.play('boss_defeat', 0.9);
        this.audio.setBossIntensity(false);
        this.lightParticles.spawnRefractionBurst(b.sprite.x, b.sprite.y, 0xffd269, 24);
        this.burstRings.push({
          x: b.sprite.x,
          y: b.sprite.y,
          radius: 16,
          maxRadius: this.cellSize * 2.6,
          color: 0xffd269,
          life: 0.6,
          maxLife: 0.6,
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

  private triggerBurstExplosion(wx: number, wy: number, damage: number): void {
    const rad = this.upgrades.burstRadiusCells * this.cellSize;
    const radSq = rad * rad;
    this.burstRings.push({
      x: wx,
      y: wy,
      radius: 8,
      maxRadius: rad,
      color: 0xff6e54,
      life: 0.28,
      maxLife: 0.28,
    });
    this.lightParticles.spawnRefractionBurst(wx, wy, 0xff7b54, 12);
    this.audio.play('burst_explode', 0.5, 130, Math.round((Math.random() - 0.5) * 100));
    for (const e of this.enemies) {
      const dx = e.sprite.x - wx;
      const dy = e.sprite.y - wy;
      if (dx * dx + dy * dy <= radSq) {
        e.hp -= damage;
        e.hitFlashTimer = 0.07;
        e.sprite.setTint(0xffaa88).setTintMode(Phaser.TintModes.FILL);
      }
    }
  }

  private triggerCrystalShockwave(wx: number, wy: number): void {
    const rad = this.upgrades.crystalRadiusCells * this.cellSize;
    const radSq = rad * rad;
    const dmg = 95 * this.upgrades.crystalShockwaveBonus;
    this.burstRings.push({
      x: wx,
      y: wy,
      radius: 10,
      maxRadius: rad,
      color: 0xffdf75,
      life: 0.45,
      maxLife: 0.45,
    });
    this.lightParticles.spawnRefractionBurst(wx, wy, 0xffe484, 18);
    this.spawnFloatingPopup(wx, wy - 20, '光晶共鸣爆发!', '#ffe588');
    for (const e of this.enemies) {
      const dx = e.sprite.x - wx;
      const dy = e.sprite.y - wy;
      if (dx * dx + dy * dy <= radSq) {
        e.hp -= dmg;
        e.hitFlashTimer = 0.09;
        e.sprite.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
      }
    }
    if (this.boss) {
      const dx = this.boss.sprite.x - wx;
      const dy = this.boss.sprite.y - wy;
      if (dx * dx + dy * dy <= radSq * 1.3) {
        this.boss.hp -= dmg * 1.1;
        this.spawnFloatingPopup(this.boss.sprite.x, this.boss.sprite.y - 24, `共鸣 -${Math.round(dmg)}`, '#ffe588');
      }
    }
  }

  private checkWaveCompletion(cfg: WaveConfig, dt: number): void {
    let cleared = false;
    if (cfg.isWarmup) {
      const target = this.crystals.find((c) => c.isWarmupTarget);
      if (target && target.charge >= 1.0) cleared = true;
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
          this.burstRings.push({ x: p.x, y: p.y, radius: 10, maxRadius: this.cellSize * 1.6, color: 0xffe484, life: 0.45, maxLife: 0.45 });
          this.lightParticles.spawnRefractionBurst(p.x, p.y, 0xffe484, 18);
          this.spawnFloatingPopup(p.x, p.y - 24, '灯碑唤醒! +100', '#ffe88a');
          this.audio.play('crystal_burst', 0.75);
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

  private showUpgradeModal(): void {
    this.screen = 'upgrade';
    this.upgradePanel.classList.remove('hidden');
    this.upgradeGrid.innerHTML = '';

    const waves = this.island.waves;
    const clearedWave = waves[this.waveIndex];
    const nextWave = waves[this.waveIndex + 1];
    const headerEl = document.getElementById('upgrade-header');
    const subEl = document.getElementById('upgrade-sub');
    const buildBarEl = document.getElementById('upgrade-build-bar');

    if (headerEl) {
      headerEl.textContent = `${this.island.name} · 第 ${clearedWave.wave} 波完成`;
    }
    if (subEl) {
      if (nextWave?.isBoss) {
        subEl.textContent = `下一波将迎战岛屿首领【${nextWave.bossName ?? this.island.bossDisplayName}】！挑选强化秘法迎战`;
      } else if (clearedWave.isWarmup) {
        subEl.textContent = '海岸热身完成！挑选第一枚核心镜片或秘法，准备迎击影兽';
      } else {
        subEl.textContent = `暗潮暂退！挑选一项强化迎战【${nextWave?.title ?? '下一波'}】`;
      }
    }
    if (buildBarEl) {
      buildBarEl.innerHTML = '';
      for (let i = 0; i < this.upgrades.takenTitles.length; i++) {
        const t = this.upgrades.takenTitles[i];
        const chip = document.createElement('span');
        chip.className = 'build-chip';
        chip.textContent = `✦ ${t}`;
        buildBarEl.appendChild(chip);
      }
    }

    const options: UpgradeOption[] = buildUpgradePool(this.upgrades);
    for (const opt of options) {
      const card = document.createElement('button');
      card.type = 'button';
      const cardTheme = `card-${opt.tagClass.replace('tag-', '')}`;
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
        <span class="upgrade-cta">点击启用 ✦</span>
      `;
      card.onclick = () => {
        this.audio.play('upgrade_pick', 0.7);
        this.upgrades.takenIds.add(opt.id);
        this.upgrades.takenTitles.push(opt.title);
        opt.apply();
        this.upgradePanel.classList.add('hidden');
        this.screen = 'playing';
        const lhPos = this.gridToWorld(this.island.lighthousePos.col, this.island.lighthousePos.row);
        this.lightParticles.spawnRefractionBurst(lhPos.x, lhPos.y, 0xffe484, 16);
        this.spawnFloatingPopup(this.boardX + this.boardSize * 0.5, this.boardY + 26, `已激活强化：${opt.title}`, '#ffe588');
        this.setupWave(this.waveIndex + 1, false);
        this.computeLayout();
      };
      this.upgradeGrid.appendChild(card);
    }
  }

  private damageLighthouse(amount: number): void {
    const lh = this.gridToWorld(this.island.lighthousePos.col, this.island.lighthousePos.row);
    if (this.shieldCharges > 0) {
      this.shieldCharges -= 1;
      this.audio.play('skill_shield', 0.65);
      this.burstRings.push({ x: lh.x, y: lh.y, radius: 12, maxRadius: this.cellSize * 1.4, color: 0xa6f7b8, life: 0.4, maxLife: 0.4 });
      this.spawnFloatingPopup(lh.x, lh.y - 26, '圣光护盾抵挡！', '#a6f7b8');
      return;
    }

    this.lives = Math.max(0, this.lives - amount);
    this.audio.play('lighthouse_hit', 0.7);
    this.cameras.main.shake(150, 0.01);
    this.spawnFloatingPopup(lh.x, lh.y - 26, `灯塔受袭 -${amount}`, '#ff7878');
    if (this.lives <= 0) {
      this.triggerEndScreen(false);
    }
  }

  private triggerEndScreen(victory: boolean): void {
    this.screen = victory ? 'victory' : 'gameover';
    this.endPanel.classList.remove('hidden');

    const badge = document.getElementById('end-badge')!;
    const title = document.getElementById('end-title')!;
    const desc = document.getElementById('end-desc')!;
    const statWave = document.getElementById('stat-wave')!;
    const statKills = document.getElementById('stat-kills')!;
    const statScore = document.getElementById('stat-score')!;
    const nextBtn = document.getElementById('next-island-btn')!;
    const restartBtn = document.getElementById('restart-btn')!;

    const hasNextIsland = this.islandIndex < ISLANDS.length - 1;

    if (victory) {
      badge.textContent = `${this.island.name} · 灯塔重燃`;
      title.textContent = hasNextIsland ? '岛屿苏醒' : '群岛黎明';
      desc.textContent = hasNextIsland
        ? `你成功击退【${this.island.bossDisplayName}】，点亮了${this.island.name}的永恒灯塔！下一座失落岛屿正待你前往。`
        : '你已征服全部四座群岛并击败深渊潮灵·利维坦，整片海域重迎曙光！';
      this.audio.play('island_clear', 0.85);
      nextBtn.classList.toggle('hidden', !hasNextIsland);
      restartBtn.textContent = '重温本岛';
    } else {
      badge.textContent = `${this.island.name} · 暗潮吞没`;
      title.textContent = '灯火暂熄';
      desc.textContent = '噬光兽突破了光路防线。善用阿澈技能与镜片折射组合，再次点燃灯塔吧！';
      nextBtn.classList.add('hidden');
      restartBtn.textContent = '再次守卫';
    }

    statWave.textContent = `${this.waveIndex + 1} / ${this.island.waves.length}`;
    statKills.textContent = `${this.kills}`;
    statScore.textContent = `${this.score}`;

    const clearedSet = new Set<IslandId>(this.saveRecord.clearedIslands);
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
        [this.island.id]: Math.max(prevIslandBest, this.score),
      },
    };
    this.refreshBestRecordBadge();
    void saveRecords(this.saveRecord);
  }

  private destroyEnemy(idx: number, _killed: boolean): void {
    const e = this.enemies[idx];
    e.sprite.destroy();
    e.hpBarBg.destroy();
    e.hpBarFill.destroy();
    this.enemies.splice(idx, 1);
  }

  private restoreEnemyTint(e: EnemyEntity): void {
    if (e.frozenTimer > 0 || e.frostTimer > 0) {
      e.sprite.setTint(0x7be9ff).setTintMode(Phaser.TintModes.MULTIPLY);
    } else {
      e.sprite.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
    }
  }

  private updateEnemyVisualTransform(e: EnemyEntity): void {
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
    const scale = (this.cellSize * 1.28) / 512;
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

  private updateBossVisualTransform(): void {
    if (!this.boss) return;
    const b = this.boss;
    const wp = this.gridToWorld(b.col, b.row);
    b.sprite.setPosition(wp.x, wp.y);

    let scaleFactor = 2.25;
    let baseRot = 0;
    if (b.kind === 'tide_crab_king') {
      scaleFactor = 1.9;
      baseRot = -Math.PI * 0.5; // tide_crab faces UP in source frames -> rotate -90 deg to face West
    } else if (b.kind === 'reef_fiend') {
      scaleFactor = 2.05;
    } else if (b.kind === 'eclipse_wraith') {
      scaleFactor = 2.95;
    }

    b.sprite.setScale((this.cellSize * scaleFactor) / 512);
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
        pt.core.setFillStyle(pt.charge > 0.5 ? 0xffffff : 0xff66e0, 1);
      }
    }
  }

  private spawnFloatingPopup(x: number, y: number, label: string, color: string): void {
    const text = this.add
      .text(x, y, label, {
        fontFamily: "'SpectralTitle', 'WenQuanYi Zen Hei', 'PingFang SC', sans-serif",
        fontSize: '14px',
        fontStyle: 'bold',
        color,
        stroke: '#070d1b',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(26);
    this.popups.push({ text, vy: -34, life: 0.72, maxLife: 0.72 });
  }

  private renderBeamsAndVfx(dt: number): void {
    const t = this.elapsedTime;
    const pal = this.island.palette;
    const overdrive = this.skillStates.overdrive.activeRemaining > 0;
    const shieldActive = this.skillStates.shield.activeRemaining > 0;

    // 1. Paper-cut Shadow Tide & Shrinking Safe Zone tiles
    const tg = this.tideGraphics;
    tg.clear();
    const renderShadowSet = new Set<string>([...this.shadowTiles, ...this.safeZoneTiles]);
    for (const key of renderShadowSet) {
      const [cs, rs] = key.split(',').map(Number);
      const x = this.boardX + cs * this.cellSize + 4;
      const y = this.boardY + rs * this.cellSize + 4;
      const w = this.cellSize - 8;
      const isShrink = this.safeZoneTiles.has(key);
      const alpha = (isShrink ? 0.54 : 0.44) + Math.sin(t * 3.5 + cs + rs) * 0.1;
      tg.fillStyle(0x050212, 0.45);
      tg.fillRoundedRect(x + 2, y + 3, w, w, 10);
      tg.fillStyle(isShrink ? 0x1e0730 : pal.tideFog, alpha);
      tg.fillRoundedRect(x, y, w, w, 10);
      tg.lineStyle(1.4, isShrink ? 0xd966ff : 0x9b75ff, 0.4);
      tg.strokeCircle(x + w * 0.5, y + w * 0.5, w * (0.28 + Math.sin(t * 2.6 + cs) * 0.04));
      tg.lineStyle(2, isShrink ? 0xc03dff : pal.tideRing, 0.72);
      tg.strokeRoundedRect(x, y, w, w, 10);
    }

    // 2. Warm Ambient Illumination Halos
    let glowIdx = 0;
    const placeGlow = (x: number, y: number, radiusPx: number, tint: number, alpha: number): void => {
      if (glowIdx >= this.ambientGlowPool.length) return;
      const img = this.ambientGlowPool[glowIdx++];
      img
        .setPosition(x, y)
        .setDisplaySize(radiusPx * 2, radiusPx * 2)
        .setTint(tint)
        .setAlpha(alpha)
        .setVisible(true);
    };

    const lhPos = this.gridToWorld(this.island.lighthousePos.col, this.island.lighthousePos.row);
    const lhBreath = 1 + Math.sin(t * 2.4) * 0.06;
    placeGlow(lhPos.x, lhPos.y, this.cellSize * (overdrive ? 1.85 : 1.45) * lhBreath, overdrive ? 0xffe47a : 0xffbf57, overdrive ? 0.46 : 0.34);

    if (overdrive) {
      placeGlow(this.aydanSprite.x, this.aydanSprite.y, this.cellSize * 1.15, 0xffe67a, 0.42);
    }

    const beamRenderList: Array<{
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      seg: BeamSegment;
      palette: ReturnType<typeof getBeamPalette>;
      power: number;
    }> = [];

    for (const seg of this.currentBeams) {
      const p1 = this.gridToWorld(seg.fromCol, seg.fromRow);
      const p2 = this.gridToWorld(seg.toCol, seg.toRow);
      const palette = getBeamPalette(seg, overdrive);
      const power = seg.damageMultiplier * (overdrive ? 1.6 : 1.0);
      beamRenderList.push({ x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y, seg, palette, power });

      const segLen = Math.hypot(p2.x - p1.x, p2.y - p1.y);
      const steps = Math.max(1, Math.min(3, Math.round(segLen / (this.cellSize * 1.65))));
      for (let s = 1; s <= steps; s++) {
        const frac = s / (steps + 0.5);
        placeGlow(p1.x + (p2.x - p1.x) * frac, p1.y + (p2.y - p1.y) * frac, this.cellSize * 0.92, palette.aura, 0.2);
      }
    }

    // 3. Entity Pedestals & Drop Shadows
    const eg = this.entityBaseGraphics;
    eg.clear();

    eg.fillStyle(0x040814, 0.42);
    eg.fillEllipse(this.aydanSprite.x + 2, this.aydanSprite.y + this.cellSize * 0.32, this.cellSize * 0.48, this.cellSize * 0.18);

    const lhR = this.cellSize * 0.43;
    eg.fillStyle(0x030712, 0.36);
    eg.fillCircle(lhPos.x + 3.5, lhPos.y + 5, lhR * 1.04);
    eg.fillStyle(0x060d1c, 0.45);
    eg.fillCircle(lhPos.x + 1.8, lhPos.y + 2.8, lhR);
    eg.fillStyle(0x1b2d4a, 0.94);
    eg.fillCircle(lhPos.x, lhPos.y, lhR);
    eg.lineStyle(1.8, 0xffd773, 0.72);
    eg.strokeCircle(lhPos.x, lhPos.y, lhR);
    eg.lineStyle(1.3, 0xfff5d6, 0.48);
    eg.beginPath();
    eg.arc(lhPos.x, lhPos.y, lhR - 1.5, Math.PI * 0.9, Math.PI * 1.65, false);
    eg.strokePath();

    if (shieldActive) {
      const domeR = this.cellSize * 2.4 * (0.98 + Math.sin(t * 4) * 0.02);
      eg.fillStyle(0xa6f7b8, 0.08);
      eg.fillCircle(lhPos.x, lhPos.y, domeR);
      eg.lineStyle(2.2, 0xa6f7b8, 0.58 + Math.sin(t * 6) * 0.15);
      eg.strokeCircle(lhPos.x, lhPos.y, domeR);
    }

    const activeRefractionNodes: Array<{
      x: number;
      y: number;
      color: number;
      intensity: number;
      isSplitter: boolean;
      type: LensType;
    }> = [];

    const lensR = this.cellSize * 0.38;
    for (const lens of this.lenses) {
      const lp = this.gridToWorld(lens.col, lens.row);
      const isLit = this.litLensIds.has(lens.id);
      const lensColor = getLensGlowColor(lens.type);

      eg.fillStyle(0x030712, 0.34);
      eg.fillCircle(lp.x + 3.5, lp.y + 5, lensR * 1.05);
      eg.fillStyle(0x050b18, 0.42);
      eg.fillCircle(lp.x + 1.8, lp.y + 2.8, lensR * 1.01);
      eg.fillStyle(isLit ? 0x22385c : 0x182842, 0.95);
      eg.fillCircle(lp.x, lp.y, lensR);
      eg.lineStyle(2, 0x070e1c, 0.58);
      eg.beginPath();
      eg.arc(lp.x, lp.y, lensR, 0.05, Math.PI * 0.85, false);
      eg.strokePath();
      eg.lineStyle(1.5, 0xfff5db, isLit ? 0.62 : 0.38);
      eg.beginPath();
      eg.arc(lp.x, lp.y, lensR - 1, Math.PI * 0.95, Math.PI * 1.72, false);
      eg.strokePath();
      eg.lineStyle(isLit ? 1.8 : 1.2, lensColor, isLit ? 0.78 : 0.38);
      eg.strokeCircle(lp.x, lp.y, lensR * 0.88);

      if (isLit) {
        const intensity = lens.type === 'amplifier' ? 1.35 : lens.type === 'splitter' ? 1.2 : 1.0;
        activeRefractionNodes.push({
          x: lp.x,
          y: lp.y,
          color: lensColor,
          intensity,
          isSplitter: lens.type === 'splitter',
          type: lens.type,
        });
        const nodePulse = 1 + Math.sin(t * 5.2 + lens.col + lens.row) * 0.08;
        placeGlow(lp.x, lp.y, this.cellSize * 1.18 * nodePulse, lensColor, 0.36);

        if (this.upgrades.nodeScorchDps > 0) {
          eg.lineStyle(1.8, 0xff7b4d, 0.38 + Math.sin(t * 6) * 0.1);
          eg.strokeCircle(lp.x, lp.y, this.cellSize * 1.18);
        }
        if (this.upgrades.nodeFrostAura) {
          eg.lineStyle(1.8, 0x70ecff, 0.38 + Math.cos(t * 5) * 0.1);
          eg.strokeCircle(lp.x, lp.y, this.cellSize * 1.28);
        }
      }
    }

    const activeResonatingCrystals: Array<{ x: number; y: number; charge: number }> = [];
    const crysR = this.cellSize * 0.39;
    for (const c of this.crystals) {
      c.sprite.rotation += dt * 0.45;
      const glowAlpha = c.cooldown > 0 ? 0.07 : 0.2 + c.charge * 0.52;
      c.ring.setFillStyle(0xffd269, glowAlpha);

      const cp = this.gridToWorld(c.col, c.row);
      const isHit = this.activeCrystalCoords.has(tileKey(c.col, c.row));

      eg.fillStyle(0x030712, 0.35);
      eg.fillCircle(cp.x + 3.2, cp.y + 4.8, crysR * 1.04);
      eg.fillStyle(0x1a2a46, 0.92);
      eg.fillCircle(cp.x, cp.y, crysR);
      eg.lineStyle(1.4, 0xfff0c4, isHit ? 0.65 : 0.34);
      eg.beginPath();
      eg.arc(cp.x, cp.y, crysR - 1, Math.PI * 0.95, Math.PI * 1.72, false);
      eg.strokePath();
      eg.lineStyle(1.4, 0xffd56e, 0.45 + c.charge * 0.45);
      eg.strokeCircle(cp.x, cp.y, crysR);

      if (c.cooldown <= 0 && (isHit || c.charge > 0.08)) {
        const crysPulse = 1 + Math.sin(t * 6.5) * 0.08;
        placeGlow(cp.x, cp.y, this.cellSize * (1.05 + c.charge * 0.45) * crysPulse, 0xffcf64, 0.26 + c.charge * 0.26);
        if (isHit) {
          activeResonatingCrystals.push({ x: cp.x, y: cp.y, charge: c.charge });
        }
      }
    }

    for (let i = glowIdx; i < this.ambientGlowPool.length; i++) {
      this.ambientGlowPool[i].setVisible(false);
    }

    // 4. Beams
    const bg = this.beamGraphics;
    bg.clear();

    for (let idx = 0; idx < beamRenderList.length; idx++) {
      const { x1, y1, x2, y2, seg, palette, power } = beamRenderList[idx];
      const dx = x2 - x1;
      const dy = y2 - y1;
      const len = Math.hypot(dx, dy);
      if (len < 2) continue;

      const splitScale = seg.isSplitChild ? 0.84 : 1.0;
      const thicknessBoost = Math.min(2.0, 0.9 + power * 0.35) * splitScale * (overdrive ? 1.28 : 1.0);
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
    bg.fillStyle(0xffd269, 0.22);
    bg.fillCircle(lhPos.x, lhPos.y, 16 * emitterPulse);
    drawStarburst(bg, lhPos.x, lhPos.y, 16 * emitterPulse, 3.6, 8, t * 0.45, 0xfff5d4, 0.72);
    bg.fillStyle(0xffffff, 0.9);
    bg.fillCircle(lhPos.x, lhPos.y, 4.2);

    for (let i = 0; i < activeRefractionNodes.length; i++) {
      const node = activeRefractionNodes[i];
      const nPulse = 1 + Math.sin(t * 6.4 + i * 1.3) * 0.12;
      const starR = (node.isSplitter ? 15.5 : node.type === 'amplifier' ? 17 : 13.5) * nPulse;
      bg.fillStyle(node.color, 0.22);
      bg.fillCircle(node.x, node.y, starR * 0.85);
      drawStarburst(bg, node.x, node.y, starR, starR * 0.22, node.isSplitter ? 6 : 4, t * 0.9 + i, 0xffffff, 0.82);
      drawStarburst(bg, node.x, node.y, starR * 0.72, starR * 0.18, 4, -t * 0.65 + Math.PI * 0.25 + i, node.color, 0.65);
      bg.fillStyle(0xffffff, 0.94);
      bg.fillCircle(node.x, node.y, 3.5);
    }

    for (let i = 0; i < activeResonatingCrystals.length; i++) {
      const rc = activeResonatingCrystals[i];
      const rPulse = 1 + Math.sin(t * 8 + i) * 0.14;
      const starR = (11 + rc.charge * 9) * rPulse;
      drawStarburst(bg, rc.x, rc.y, starR, starR * 0.24, 4, t * 1.1 + i, 0xfff7d1, 0.78);
      drawStarburst(bg, rc.x, rc.y, starR * 0.65, starR * 0.18, 4, -t * 0.8 + Math.PI * 0.25, 0xffd269, 0.6);
    }

    // 5. Particles
    this.lightParticles.emitBeamMotes(dt, beamRenderList);
    this.lightParticles.emitRefractionAmbient(dt, activeRefractionNodes);
    this.lightParticles.emitCrystalResonance(dt, activeResonatingCrystals);
    this.lightParticles.updateAndRender(dt, t, this.particleGraphics);

    // 6. Burst Rings & Popups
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

  private updateHudTexts(): void {
    const cfg = this.island.waves[this.waveIndex];
    this.hudWaveText.setText(`${this.island.name} · ${cfg.wave}/${this.island.waves.length}`);
    this.hudLivesText.setText(
      this.shieldCharges > 0 ? `❤ ${this.lives}/${this.maxLives} 🛡${this.shieldCharges}` : `❤ ${this.lives}/${this.maxLives}`
    );
    this.hudScoreText.setText(`积分 ${this.score}`);
    this.hudEnergyText.setText(`⚡折射 ${this.upgrades.maxEnergy}`);

    if (cfg.isWarmup) {
      const pct = Math.round((this.crystals[0]?.charge ?? 0) * 100);
      this.hudObjectiveText.setText(`${cfg.subtitle} (${pct}%)`);
    } else {
      this.hudObjectiveText.setText(cfg.subtitle);
    }

    if (this.tidePurifiedTimer > 0) {
      this.hudTideText.setText(`✨ 暗影净化: ${Math.ceil(this.tidePurifiedTimer)}s`).setColor('#a8f8ba').setVisible(true);
    } else if (cfg.hasTideEvent) {
      const label = cfg.shrinkSafeZone ? '🌊 缩圈潮汐' : '🌊 潮汐变化';
      this.hudTideText.setText(`${label}: ${Math.ceil(this.tideCountdown)}s`).setColor('#9fd8ff').setVisible(true);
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

  private registerWindowGameHandle(): void {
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
            inventoryCount: self.trayLenses.length,
          },
          skills: {
            overdrive: {
              cooldown: Number(self.skillStates.overdrive.cooldownRemaining.toFixed(2)),
              active: Number(self.skillStates.overdrive.activeRemaining.toFixed(2)),
              ready: self.skillStates.overdrive.cooldownRemaining <= 0.05 && self.lightEnergy >= 30,
            },
            pulse: {
              cooldown: Number(self.skillStates.pulse.cooldownRemaining.toFixed(2)),
              active: 0,
              ready: self.skillStates.pulse.cooldownRemaining <= 0.05 && self.lightEnergy >= 40,
            },
            shield: {
              cooldown: Number(self.skillStates.shield.cooldownRemaining.toFixed(2)),
              active: Number(self.skillStates.shield.activeRemaining.toFixed(2)),
              ready: self.skillStates.shield.cooldownRemaining <= 0.05 && self.lightEnergy >= 45,
            },
          },
          enemiesAlive: self.enemies.length,
          bossHp: self.boss?.hp ?? 0,
          bossMaxHp: self.boss?.maxHp ?? 0,
          hitstopRemaining: self.hitstopRemaining,
          assetsReady: self.assetsReady,
          bgmKey: self.audio?.getCurrentBgmKey(),
          ambientKey: self.audio?.getCurrentAmbKey(),
        };
      },
      sim(seconds: number) {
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
      jumpToWave(waveNum: number) {
        const idx = Math.max(0, Math.min(self.island.waves.length - 1, waveNum - 1));
        self.upgradePanel.classList.add('hidden');
        self.endPanel.classList.add('hidden');
        self.islandPanel.classList.add('hidden');
        self.screen = 'playing';
        self.setupWave(idx, false);
        self.computeLayout();
      },
      selectIsland(islandId: IslandId) {
        const isl = getIslandById(islandId);
        self.startNewRun(isl.index, false);
      },
      useSkill(skillId: SkillId) {
        return self.activateSkill(skillId);
      },
    };
  }
}
