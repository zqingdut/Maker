import Phaser from 'phaser';
import { SoundManager } from '../audio';
import {
  COMBO_WINDOW_MS,
  MAX_HEARTS,
  OUTLINE_COLOR,
  PROP_COSTS,
  SCAN_DURATION_MS,
  SKINS,
  THEMES,
  getThemeForLevel,
} from '../constants';
import {
  dirDelta,
  findClearableSnakes,
  generateLevel,
  getFirstBlocker,
  isSnakeUnlockable,
} from '../levelGenerator';
import { persistSaveData, registerAutoSave, triggerHaptic } from '../platform';
import { SnakeVisual } from '../snakeRenderer';
import {
  GameHandle,
  GameScreen,
  LevelConfig,
  PowerUpType,
  SaveData,
  SkinId,
  SnakeEntity,
  ThemeId,
} from '../types';
import { OverlayUI } from '../ui/OverlayUI';

interface FloatingParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: number;
  kind: 'sparkle' | 'confetti' | 'line';
  angle: number;
  vAngle: number;
}

export class GameScene extends Phaser.Scene {
  private saveData!: SaveData;
  private soundMgr!: SoundManager;
  private ui!: OverlayUI;
  private unsubAutoSave: (() => void) | null = null;

  private screen: GameScreen = 'title';
  private currentLevel!: LevelConfig;
  private visuals: Map<number, SnakeVisual> = new Map();
  private busySnakeIds: Set<number> = new Set();

  private hearts = MAX_HEARTS;
  private combo = 0;
  private maxComboInLevel = 0;
  private lastClearAtMs = -99999;
  private simTimeSec = 0;
  private scanRemainingMs = 0;
  private activeTool: PowerUpType | null = null;
  private lastMistakePoint: { x: number; y: number } | null = null;
  private mistakeFlashTimer = 0;
  private edgeGlowAlpha = 0;
  private edgeGlowColor = 0xffd15c;

  // Board geometry & camera pan/zoom
  private cellSize = 48;
  private boardOriginX = 0;
  private boardOriginY = 0;
  private userZoom = 1;
  private panX = 0;
  private panY = 0;
  private isPointerDown = false;
  private pointerDownX = 0;
  private pointerDownY = 0;
  private panStartX = 0;
  private panStartY = 0;
  private pointerDragged = false;

  // Scene display layers
  private bgImage!: Phaser.GameObjects.Image;
  private boardGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private edgeGlowGfx!: Phaser.GameObjects.Graphics;
  private snakeLayer!: Phaser.GameObjects.Container;
  private particles: FloatingParticle[] = [];

  constructor() {
    super('GameScene');
  }

  public init(data: { saveData?: SaveData; soundMgr?: SoundManager }): void {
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

  public preload(): void {
    Object.values(THEMES).forEach((t) => {
      if (!this.textures.exists(t.bgKey)) {
        this.load.image(t.bgKey, t.bgPath);
      }
    });
    const props = ['prop_clock', 'prop_gift', 'prop_key', 'prop_lock'];
    props.forEach((p) => {
      if (!this.textures.exists(p)) {
        this.load.image(p, `assets/sprites/${p}.png`);
      }
    });
  }

  public create(): void {
    this.soundMgr.setSettings(this.saveData.bgmEnabled, this.saveData.sfxEnabled);

    this.bgImage = this.add.image(0, 0, 'bg_dessert').setOrigin(0.5);
    this.boardGfx = this.add.graphics();
    this.snakeLayer = this.add.container(0, 0);
    this.fxGfx = this.add.graphics();
    this.edgeGlowGfx = this.add.graphics().setDepth(100);

    this.ui = new OverlayUI({
      onStartGame: () => this.startPlay(),
      onGoHome: () => this.goToTitle(),
      onRestartLevel: () => this.loadLevel(this.currentLevel.levelNumber, 'playing'),
      onNextLevel: () => this.loadLevel(this.currentLevel.levelNumber + 1, 'playing'),
      onRevive: () => this.handleRevive(),
      onSelectLevel: (lv) => this.loadLevel(lv, 'playing'),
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
      },
    });

    this.bindInput();
    this.scale.on('resize', this.recomputeBoardLayout, this);
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.recomputeBoardLayout, this);
      if (this.unsubAutoSave) {
        this.unsubAutoSave();
        this.unsubAutoSave = null;
      }
    });

    this.unsubAutoSave = registerAutoSave(() => this.saveData);

    // Load initial level onto the live background board
    this.loadLevel(this.saveData.currentLevel, 'title');
    this.registerGameHandle();
  }

  private bindInput(): void {
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.soundMgr.unlock();
      if (this.screen !== 'playing') return;
      this.isPointerDown = true;
      this.pointerDownX = pointer.x;
      this.pointerDownY = pointer.y;
      this.panStartX = this.panX;
      this.panStartY = this.panY;
      this.pointerDragged = false;
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.isPointerDown || this.screen !== 'playing') return;
      const dx = pointer.x - this.pointerDownX;
      const dy = pointer.y - this.pointerDownY;
      if (Math.hypot(dx, dy) > 10) {
        this.pointerDragged = true;
      }
      if (this.pointerDragged && (this.userZoom > 1.02 || this.currentLevel.width >= 10)) {
        const limitX = Math.max(80, this.currentLevel.width * this.cellSize * 0.35);
        const limitY = Math.max(80, this.currentLevel.height * this.cellSize * 0.35);
        this.panX = Phaser.Math.Clamp(this.panStartX + dx, -limitX, limitX);
        this.panY = Phaser.Math.Clamp(this.panStartY + dy, -limitY, limitY);
        this.recomputeBoardLayout();
      }
    });

    this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      if (!this.isPointerDown) return;
      this.isPointerDown = false;
      if (this.screen !== 'playing' || this.pointerDragged) return;
      this.handleBoardTap(pointer.x, pointer.y);
    });

    this.input.on(
      'wheel',
      (_pointer: Phaser.Input.Pointer, _go: unknown, _dx: number, dy: number) => {
        if (this.screen !== 'playing') return;
        const step = dy > 0 ? -0.12 : 0.12;
        this.userZoom = Phaser.Math.Clamp(+(this.userZoom + step).toFixed(2), 0.75, 2.2);
        this.recomputeBoardLayout();
      }
    );

    if (this.input.keyboard) {
      this.input.keyboard.on('keydown-SPACE', () => {
        if (this.screen === 'title') {
          this.startPlay();
        }
      });
      this.input.keyboard.on('keydown-ENTER', () => {
        if (this.screen === 'title') {
          this.startPlay();
        }
      });
    }
  }

  private startPlay(): void {
    this.soundMgr.unlock();
    this.screen = 'playing';
    this.ui.closeModal();
    this.syncUI();
  }

  private goToTitle(): void {
    this.screen = 'title';
    this.activeTool = null;
    this.ui.closeModal();
    this.syncUI();
  }

  public loadLevel(levelNum: number, targetScreen: GameScreen): void {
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

    // Destroy old snake visuals cleanly
    for (const v of this.visuals.values()) {
      v.destroy();
    }
    this.visuals.clear();

    this.currentLevel.snakes.forEach((snake, idx) => {
      const vis = new SnakeVisual(this, snake, idx);
      this.snakeLayer.add(vis.container);
      this.visuals.set(snake.id, vis);
    });

    // Level 1 gentle hint highlight on first clearable snake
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

  private applyThemeBackdrop(): void {
    const theme = THEMES[this.currentLevel.theme];
    if (this.bgImage && this.textures.exists(theme.bgKey)) {
      this.bgImage.setTexture(theme.bgKey);
    }
    this.recomputeBoardLayout();
  }

  private recomputeBoardLayout(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    if (!this.currentLevel || w <= 0 || h <= 0) return;

    // Cover-scale background image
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

  private drawBoard(): void {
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

    // Outer drop shadow
    g.fillStyle(0x2a1829, 0.24);
    g.fillRoundedRect(x0, y0 + 8, frameW, frameH, radius);

    // Thick 4px acrylic board frame
    g.lineStyle(4, OUTLINE_COLOR, 1);
    g.fillStyle(theme.boardFrameFill, 0.96);
    g.fillRoundedRect(x0, y0, frameW, frameH, radius);
    g.strokeRoundedRect(x0, y0, frameW, frameH, radius);

    // Inner board well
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

    // Recessed rounded grid cells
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

  private handleBoardTap(px: number, py: number): void {
    const gx = (px - this.boardOriginX) / this.cellSize;
    const gy = (py - this.boardOriginY) / this.cellSize;
    if (gx < -0.3 || gx >= this.currentLevel.width + 0.3 || gy < -0.3 || gy >= this.currentLevel.height + 0.3) {
      return;
    }

    const cellX = Math.floor(gx);
    const cellY = Math.floor(gy);

    // Direct cell match first
    let target: SnakeEntity | undefined = this.currentLevel.snakes.find(
      (s) => !s.removed && s.cells.some((c) => c.x === cellX && c.y === cellY)
    );

    // Generous touch tolerance within 0.45 cell of any segment center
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

  public tapSnake(snakeId: number): boolean {
    if (this.screen !== 'playing') return false;
    const snake = this.currentLevel.snakes.find((s) => s.id === snakeId);
    if (!snake || snake.removed || this.busySnakeIds.has(snakeId)) return false;

    const vis = this.visuals.get(snakeId);
    if (!vis) return false;

    // 1. Rainbow Vacuum tool mode
    if (this.activeTool === 'vacuum') {
      if (this.saveData.props.vacuum <= 0) return false;
      this.saveData.props.vacuum--;
      this.activeTool = null;
      this.saveProgress();
      this.vacuumRemoveSnake(snake, vis);
      return true;
    }

    // 2. Check frozen lock
    if (snake.iceCount > 0) {
      this.soundMgr.playIceCrack();
      this.nudgeVisual(vis);
      this.ui.showToast(`❄️ 冰冻中：还需先送走 ${snake.iceCount} 条其他小蛇！`);
      return false;
    }

    // 3. Check chain lock
    if (!isSnakeUnlockable(snake, this.currentLevel.snakes)) {
      this.soundMgr.playBonk();
      this.nudgeVisual(vis);
      this.ui.showToast('🔒 铁链锁住啦：请先送走携带金钥匙的小蛇！');
      return false;
    }

    // 4. Mystery Box unwrap on first tap (never deducts heart)
    if (snake.isMystery) {
      snake.isMystery = false;
      this.soundMgr.playUnwrap();
      const head = snake.cells[0];
      this.spawnSparkleBurst(
        this.boardOriginX + (head.x + 0.5) * this.cellSize,
        this.boardOriginY + (head.y + 0.5) * this.cellSize,
        0xffd15c,
        14
      );
      const { blocker } = getFirstBlocker(snake, this.currentLevel.snakes, this.currentLevel.width, this.currentLevel.height);
      if (blocker !== null) {
        this.nudgeVisual(vis);
        this.ui.showToast('🎁 拆开礼盒啦！前方还有障碍，先清理前面吧~');
        this.syncUI();
        return true;
      }
      // If clear, fall through and dash right out!
    }

    // 5. Tick active alarm clocks on OTHER snakes
    this.tickAlarms(snake.id);

    // 6. Check escape path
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

  private nudgeVisual(vis: SnakeVisual): void {
    this.tweens.add({
      targets: vis.state,
      squashX: 1.18,
      squashY: 0.84,
      duration: 85,
      yoyo: true,
      ease: 'Quad.easeOut',
    });
  }

  private tickAlarms(exceptId: number): void {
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
          0xff4769,
          16
        );
      }
    }
    if (triggeredPenalty) {
      this.soundMgr.playAlarmRing();
      this.cameras.main.shake(180, 0.008);
      triggerHaptic(this.saveData.vibrateEnabled, 45);
      this.deductHeart('⏰ 闹钟倒计时归零！扣除 1 颗红心并重置倒计时');
    }
  }

  private executeEscape(snake: SnakeEntity, vis: SnakeVisual, stepsToEdge: number): void {
    this.busySnakeIds.add(snake.id);
    vis.state.hinted = false;
    vis.state.expression = 'happy';

    // Update combo
    const now = this.simTimeSec * 1000;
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
      this.edgeGlowColor = this.combo >= 4 ? 0xff7a9e : 0xffd15c;
      this.saveData.coins += 5; // immediate combo coin bonus
    }

    const totalSlide = stepsToEdge + snake.cells.length + 1.5;
    const trailColor = THEMES[this.currentLevel.theme].trailColor;
    const { x: dx, y: dy } = dirDelta(snake.dir);

    // Step 1: 10% Anticipation squash back (~55ms)
    this.tweens.add({
      targets: vis.state,
      slideProgress: -0.14,
      squashX: 1.14,
      squashY: 0.86,
      duration: 55,
      ease: 'Quad.easeOut',
      onComplete: () => {
        // Step 2: Dash straight off board with speed lines & glitter sparkles
        this.tweens.add({
          targets: vis.state,
          slideProgress: totalSlide,
          squashX: 0.88,
          squashY: 1.16,
          opacity: 0,
          duration: Math.min(460, 210 + totalSlide * 22),
          ease: 'Cubic.easeIn',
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
                color: Math.random() < 0.5 ? trailColor : 0xfff3a8,
                kind: Math.random() < 0.45 ? 'line' : 'sparkle',
                angle: Math.atan2(dy, dx),
                vAngle: (Math.random() - 0.5) * 6,
              });
            }
          },
          onComplete: () => {
            this.finishSnakeRemoval(snake);
          },
        });
      },
    });
  }

  private vacuumRemoveSnake(snake: SnakeEntity, vis: SnakeVisual): void {
    this.busySnakeIds.add(snake.id);
    this.soundMgr.playPowerUp();
    vis.state.expression = 'happy';
    const head = snake.cells[0];
    this.spawnSparkleBurst(
      this.boardOriginX + (head.x + 0.5) * this.cellSize,
      this.boardOriginY + (head.y + 0.5) * this.cellSize,
      0xa388ff,
      20
    );
    this.tweens.add({
      targets: vis.state,
      swirlAngle: Math.PI * 4,
      swirlScale: 0.05,
      opacity: 0,
      duration: 380,
      ease: 'Back.easeIn',
      onComplete: () => {
        this.finishSnakeRemoval(snake);
      },
    });
  }

  private finishSnakeRemoval(snake: SnakeEntity): void {
    snake.removed = true;
    this.busySnakeIds.delete(snake.id);

    // Melt ice on frozen snakes with frost crack / shatter FX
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
          this.spawnSparkleBurst(mx, my, 0xd8f6ff, 16);
        } else {
          this.spawnSparkleBurst(mx, my, 0x7fe2ff, 6);
        }
      }
    }
    if (thawedAny) {
      this.soundMgr.playIceCrack();
    }

    // Unlock chained snakes when the last Key snake exits!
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
            0xffd15c,
            18
          );
          const otherVis = this.visuals.get(other.id);
          if (otherVis) this.nudgeVisual(otherVis);
        }
      }
      if (unlockedAny) {
        this.soundMgr.playUnlock();
        this.ui.showToast('🔑 金钥匙已生效！铁链小蛇解锁啦！');
      }
    }

    if (thawedAny && !unlockedAny) {
      this.ui.showToast('❄️ 冰块碎裂！冰冻小蛇解冻啦！');
    }

    this.syncUI();
    this.checkWinCondition();
  }

  private executeCollisionBounce(snake: SnakeEntity, vis: SnakeVisual, stepsBeforeHit: number): void {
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
          ease: 'Quad.easeIn',
          onComplete: () => {
            // Impact squash & dizzy bounce!
            vis.state.expression = 'dizzy';
            this.soundMgr.playBonk();
            this.cameras.main.shake(120, 0.005);
            triggerHaptic(this.saveData.vibrateEnabled, 28);

            this.spawnSparkleBurst(
              this.boardOriginX + (hitCellX + 0.5) * this.cellSize,
              this.boardOriginY + (hitCellY + 0.5) * this.cellSize,
              0xff7a9e,
              10
            );

            this.tweens.add({
              targets: vis.state,
              squashX: 1.32,
              squashY: 0.7,
              duration: 90,
              yoyo: true,
              ease: 'Quad.easeOut',
              onComplete: () => {
                this.tweens.add({
                  targets: vis.state,
                  slideProgress: 0,
                  squashX: 1,
                  squashY: 1,
                  duration: 210,
                  ease: 'Back.easeOut',
                  onComplete: () => {
                    this.busySnakeIds.delete(snake.id);
                    this.deductHeart('💥 撞到障碍啦！红心 -1');
                    this.time.delayedCall(900, () => {
                      if (!snake.removed && vis.state.expression === 'dizzy') {
                        vis.state.expression = 'idle';
                      }
                    });
                  },
                });
              },
            });
          },
        });
      },
    });
  }

  private deductHeart(toastMsg: string): void {
    this.hearts = Math.max(0, this.hearts - 1);
    this.combo = 0;
    this.syncUI();

    if (this.hearts <= 0) {
      this.screen = 'gameover';
      this.soundMgr.playFail();
      this.ui.openDefeatModal(this.currentLevel.levelNumber);
      this.syncUI();
    } else {
      this.ui.showToast(toastMsg);
    }
  }

  private handleRevive(): void {
    this.hearts = MAX_HEARTS;
    this.screen = 'playing';
    this.soundMgr.playPowerUp();
    // Bonus: remove 1 blocking snake (prefer first clearable or first non-removed snake)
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
    this.ui.showToast('💖 满血复活！红心已补满并清除了1条障碍小蛇！');
    this.syncUI();
  }

  private checkWinCondition(): void {
    const remaining = this.currentLevel.snakes.filter((s) => !s.removed).length;
    if (remaining > 0 || this.screen !== 'playing') return;

    this.screen = 'win';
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
      if (this.screen === 'win') {
        this.ui.openWinModal({
          levelNumber: this.currentLevel.levelNumber,
          isBoss: this.currentLevel.isBoss,
          coinsEarned: baseCoins,
          comboBonus,
          maxCombo: this.maxComboInLevel,
        });
      }
    });
  }

  public usePowerUp(type: PowerUpType): boolean {
    if (this.screen !== 'playing') return false;

    if (type === 'heal' && this.hearts >= MAX_HEARTS) {
      this.ui.showToast('❤️ 当前红心已满，无需回溯哦！');
      return false;
    }

    if (this.saveData.props[type] <= 0) {
      this.ui.openPropAcquireModal(type);
      return false;
    }

    if (type === 'hint') {
      const clearables = findClearableSnakes(
        this.currentLevel.snakes,
        this.currentLevel.width,
        this.currentLevel.height
      );
      if (clearables.length === 0) {
        this.ui.showToast('🌀 暂无可直接滑出的小蛇，试试吸尘器吧！');
        return false;
      }
      // Prefer a snake not already hinted
      const pick = clearables.find((s) => !this.visuals.get(s.id)?.state.hinted) ?? clearables[0];
      const vis = this.visuals.get(pick.id);
      if (vis) {
        vis.state.hinted = true;
        vis.state.expression = 'starry';
        const head = pick.cells[0];
        this.spawnSparkleBurst(
          this.boardOriginX + (head.x + 0.5) * this.cellSize,
          this.boardOriginY + (head.y + 0.5) * this.cellSize,
          0xffd15c,
          14
        );
      }
      this.saveData.props.hint--;
      this.soundMgr.playPowerUp();
      this.ui.showToast('💡 指路明灯已为你标出可安全逃脱的小蛇！');
      this.saveProgress();
      this.syncUI();
      return true;
    }

    if (type === 'vacuum') {
      this.activeTool = this.activeTool === 'vacuum' ? null : 'vacuum';
      this.syncUI();
      return true;
    }

    if (type === 'heal') {
      this.saveData.props.heal--;
      this.hearts = Math.min(MAX_HEARTS, this.hearts + 1);
      if (this.lastMistakePoint) {
        this.mistakeFlashTimer = 2.2;
      }
      this.soundMgr.playPowerUp();
      this.ui.showToast('⏰ 时光回溯成功！恢复 1 颗红心');
      this.saveProgress();
      this.syncUI();
      return true;
    }

    if (type === 'scan') {
      this.saveData.props.scan--;
      this.scanRemainingMs = SCAN_DURATION_MS;
      this.soundMgr.playPowerUp();
      this.ui.showToast('🕶️ 透视眼镜已开启：绿色发光的小蛇可直接滑出！');
      this.saveProgress();
      this.syncUI();
      return true;
    }

    return false;
  }

  private acquireProp(prop: PowerUpType, method: 'coins' | 'ad'): void {
    if (method === 'coins') {
      const cost = PROP_COSTS[prop];
      if (this.saveData.coins < cost) {
        this.ui.showToast('🪙 金币不足，试试免费视频领取吧！');
        return;
      }
      this.saveData.coins -= cost;
    }
    this.saveData.props[prop]++;
    this.soundMgr.playPowerUp();
    this.ui.showToast(method === 'ad' ? '🎬 领取成功！道具 +1' : '🪙 兑换成功！道具 +1');
    this.saveProgress();
    this.syncUI();
  }

  private claimCheckIn(): void {
    const today = new Date().toISOString().slice(0, 10);
    if (this.saveData.lastCheckInDate === today) return;
    this.saveData.lastCheckInDate = today;
    this.saveData.checkInDay++;
    this.saveData.coins += 60;
    this.saveData.props.hint++;
    this.soundMgr.playWin();
    this.ui.showToast('🎁 签到成功！获得 🪙60 + 💡指路明灯×1');
    this.saveProgress();
    this.syncUI();
  }

  public setTheme(theme: ThemeId | 'auto'): void {
    this.saveData.selectedTheme = theme;
    this.currentLevel.theme = getThemeForLevel(this.currentLevel.levelNumber, theme);
    this.applyThemeBackdrop();
    this.saveProgress();
    this.syncUI();
  }

  public setSkin(skin: SkinId): void {
    this.saveData.selectedSkin = skin;
    this.saveProgress();
    this.ui.showToast(`🐍 已切换皮肤：${SKINS[skin].name}`);
    this.syncUI();
  }

  private saveProgress(): void {
    persistSaveData(this.saveData).catch(() => {});
  }

  private spawnSparkleBurst(x: number, y: number, color: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + Math.random() * 0.4;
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
        kind: 'sparkle',
        angle: a,
        vAngle: (Math.random() - 0.5) * 8,
      });
    }
  }

  private spawnConfettiExplosion(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    const colors = [0xff7a9e, 0xffd15c, 0x7ce08a, 0xa388ff, 0xffa463];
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
        kind: 'confetti',
        angle: Math.random() * Math.PI * 2,
        vAngle: (Math.random() - 0.5) * 10,
      });
    }
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);
    this.stepSimulation(dt);
  }

  private stepSimulation(dt: number): void {
    this.simTimeSec += dt;

    // Combo decay check
    if (this.combo > 0 && this.simTimeSec * 1000 - this.lastClearAtMs > COMBO_WINDOW_MS) {
      this.combo = 0;
      this.syncUI();
    }

    // Scan timer
    if (this.scanRemainingMs > 0) {
      this.scanRemainingMs = Math.max(0, this.scanRemainingMs - dt * 1000);
    }

    // Screen edge glow fade
    if (this.edgeGlowAlpha > 0) {
      this.edgeGlowAlpha = Math.max(0, this.edgeGlowAlpha - dt * 1.4);
    }
    this.drawEdgeGlow();

    // Clearable set for scan mode
    const clearableSet =
      this.scanRemainingMs > 0
        ? new Set(
            findClearableSnakes(
              this.currentLevel.snakes,
              this.currentLevel.width,
              this.currentLevel.height
            ).map((s) => s.id)
          )
        : null;

    // Update & render every snake visual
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

    // Mistake highlight + particles
    this.updateAndDrawFX(dt);
  }

  private drawEdgeGlow(): void {
    const g = this.edgeGlowGfx;
    g.clear();
    if (this.edgeGlowAlpha <= 0.01) return;
    const w = this.scale.width;
    const h = this.scale.height;
    const thickness = 18;
    g.lineStyle(thickness, this.edgeGlowColor, this.edgeGlowAlpha * 0.65);
    g.strokeRect(thickness / 2, thickness / 2, w - thickness, h - thickness);
  }

  private updateAndDrawFX(dt: number): void {
    const g = this.fxGfx;
    g.clear();

    if (this.mistakeFlashTimer > 0 && this.lastMistakePoint) {
      this.mistakeFlashTimer = Math.max(0, this.mistakeFlashTimer - dt);
      const cx = this.boardOriginX + (this.lastMistakePoint.x + 0.5) * this.cellSize;
      const cy = this.boardOriginY + (this.lastMistakePoint.y + 0.5) * this.cellSize;
      const pulse = 0.5 + 0.5 * Math.sin(this.simTimeSec * 12);
      g.lineStyle(4, 0xff4769, 0.85 * pulse);
      g.strokeCircle(cx, cy, this.cellSize * 0.48);
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      if (p.kind === 'confetti') {
        p.vy += 380 * dt;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.angle += p.vAngle * dt;

      const alpha = Math.min(1, p.life / (p.maxLife * 0.4));
      if (p.kind === 'line') {
        g.lineStyle(Math.max(2, p.size * 0.45), p.color, alpha * 0.9);
        g.beginPath();
        g.moveTo(p.x, p.y);
        g.lineTo(p.x - Math.cos(p.angle) * p.size * 3.2, p.y - Math.sin(p.angle) * p.size * 3.2);
        g.strokePath();
      } else if (p.kind === 'confetti') {
        g.fillStyle(p.color, alpha);
        g.fillRect(p.x - p.size / 2, p.y - p.size * 0.35, p.size, p.size * 0.7);
      } else {
        g.fillStyle(p.color, alpha);
        g.fillCircle(p.x, p.y, p.size * (0.5 + 0.5 * alpha));
      }
    }
  }

  private syncUI(): void {
    const remaining = this.currentLevel.snakes.filter((s) => !s.removed).length;
    const total = this.currentLevel.snakes.length;
    const hintText = this.currentLevel.mechanicHints.join('  ·  ');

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
      showZoomControls: this.currentLevel.width >= 8 || this.userZoom !== 1,
    });
  }

  private registerGameHandle(): void {
    const handle: GameHandle = {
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
          scanRemainingSec: +(this.scanRemainingMs / 1000).toFixed(2),
          boardWidth: this.currentLevel.width,
          boardHeight: this.currentLevel.height,
        },
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds / (1 / 60)));
        for (let i = 0; i < steps; i++) {
          this.stepSimulation(1 / 60);
        }
      },
      pause: () => this.scene.pause(),
      resume: () => this.scene.resume(),
      jumpToLevel: (lv: number) => this.loadLevel(lv, 'playing'),
      getSolvableSnakeIds: () =>
        findClearableSnakes(
          this.currentLevel.snakes,
          this.currentLevel.width,
          this.currentLevel.height
        ).map((s) => s.id),
      getSnakesSnapshot: () =>
        this.currentLevel.snakes.map((s) => ({
          id: s.id,
          iceCount: s.iceCount,
          isKey: s.isKey,
          isLocked: s.isLocked,
          isMystery: s.isMystery,
          alarmSteps: s.alarmSteps,
          removed: s.removed,
        })),
      tapSnake: (id: number) => this.tapSnake(id),
      usePowerUp: (type: PowerUpType) => this.usePowerUp(type),
      setTheme: (theme: ThemeId | 'auto') => this.setTheme(theme),
      setSkin: (skin: SkinId) => this.setSkin(skin),
    };

    // Keep state getter dynamic so window.game.state always reflects live values
    Object.defineProperty(handle, 'state', {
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
          scanRemainingSec: +(this.scanRemainingMs / 1000).toFixed(2),
          boardWidth: this.currentLevel.width,
          boardHeight: this.currentLevel.height,
        },
      }),
    });

    window.game = handle;
  }
}
