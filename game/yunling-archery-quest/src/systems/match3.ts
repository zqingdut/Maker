import { ELEMENTS, GEM_COLORS } from '../data/content';
import { GemCell, GemColor, MatchResolution, SpecialType } from '../types';
import { AudioSystem } from './audio';

export const GRID_SIZE = 7;

type BoardPhase = 'idle' | 'swapping' | 'reverting' | 'clearing' | 'falling' | 'reshuffling';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
  maxLife: number;
}

interface BoardBanner {
  text: string;
  x: number;
  y: number;
  color: string;
  life: number;
  maxLife: number;
}

interface BeamEffect {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  width: number;
  life: number;
  maxLife: number;
}

export class Match3Board {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private audio: AudioSystem;
  private onResolve: (res: MatchResolution, origins: { x: number; y: number; color: GemColor }[]) => void;

  private grid: (GemCell | null)[][] = [];
  private nextId = 1;
  private phase: BoardPhase = 'idle';
  private phaseTimer = 0;

  private cellSize = 56;
  private pad = 6;
  private boardPx = 400;

  private selected: { r: number; c: number } | null = null;
  private dragStart: { r: number; c: number; x: number; y: number } | null = null;
  private swapPair: { r1: number; c1: number; r2: number; c2: number } | null = null;

  private combo = 0;
  private idleTimer = 0;
  private hintPair: [{ r: number; c: number }, { r: number; c: number }] | null = null;
  private inputLockedExternal = false;

  private gemImages = new Map<GemColor, HTMLImageElement>();
  private particles: Particle[] = [];
  private banners: BoardBanner[] = [];
  private beams: BeamEffect[] = [];

  private pendingClearSet = new Set<string>();
  private pendingSpawnQueue: { r: number; c: number; color: GemColor; special: SpecialType }[] = [];
  private totalTime = 0;

  constructor(
    canvas: HTMLCanvasElement,
    audio: AudioSystem,
    onResolve: (res: MatchResolution, origins: { x: number; y: number; color: GemColor }[]) => void
  ) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('2D context unavailable');
    this.ctx = context;
    this.audio = audio;
    this.onResolve = onResolve;

    this.preloadGemImages();
    this.initGrid();
    this.bindInput();
    this.resize();
  }

  private preloadGemImages(): void {
    for (const color of GEM_COLORS) {
      const img = new Image();
      img.src = ELEMENTS[color].iconPath;
      this.gemImages.set(color, img);
    }
  }

  public setExternalLock(locked: boolean): void {
    this.inputLockedExternal = locked;
    if (locked) {
      this.selected = null;
      this.dragStart = null;
    }
  }

  public isBusy(): boolean {
    return this.phase !== 'idle';
  }

  public resize(): void {
    const stageCol = document.getElementById('stage-column');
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
          if (this.phase === 'idle') {
            cell.x = p.x;
            cell.y = p.y;
          }
        }
      }
    }
  }

  private cellCenter(r: number, c: number): { x: number; y: number } {
    return {
      x: this.pad + c * this.cellSize + this.cellSize * 0.5,
      y: this.pad + r * this.cellSize + this.cellSize * 0.5,
    };
  }

  private randomColor(): GemColor {
    return GEM_COLORS[Math.floor(Math.random() * GEM_COLORS.length)];
  }

  private createCell(r: number, c: number, color: GemColor, special: SpecialType = 'none', spawnRowOffset = 0): GemCell {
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
      flash: 0,
    };
  }

  public initGrid(): void {
    this.grid = Array.from({ length: GRID_SIZE }, () => Array<GemCell | null>(GRID_SIZE).fill(null));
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
    this.phase = 'idle';
    this.combo = 0;
    this.idleTimer = 0;
    this.hintPair = null;
  }

  private bindInput(): void {
    const getCellFromPointer = (ev: PointerEvent): { r: number; c: number; lx: number; ly: number } | null => {
      const rect = this.canvas.getBoundingClientRect();
      const lx = ev.clientX - rect.left;
      const ly = ev.clientY - rect.top;
      const c = Math.floor((lx - this.pad) / this.cellSize);
      const r = Math.floor((ly - this.pad) / this.cellSize);
      if (r < 0 || r >= GRID_SIZE || c < 0 || c >= GRID_SIZE) return null;
      return { r, c, lx, ly };
    };

    this.canvas.addEventListener('pointerdown', (ev) => {
      this.audio.unlock();
      if (this.inputLockedExternal || this.phase !== 'idle') return;
      const hit = getCellFromPointer(ev);
      if (!hit) return;

      try {
        this.canvas.setPointerCapture(ev.pointerId);
      } catch {
        // ignore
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

    this.canvas.addEventListener('pointermove', (ev) => {
      if (this.inputLockedExternal || this.phase !== 'idle' || !this.dragStart) return;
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
    this.canvas.addEventListener('pointerup', endDrag);
    this.canvas.addEventListener('pointercancel', endDrag);
  }

  public triggerHintMove(): boolean {
    if (this.phase !== 'idle' || this.inputLockedExternal) return false;
    const mv = this.findValidMove();
    if (!mv) return false;
    this.attemptSwap(mv[0].r, mv[0].c, mv[1].r, mv[1].c);
    return true;
  }

  private attemptSwap(r1: number, c1: number, r2: number, c2: number): void {
    const a = this.grid[r1]?.[c1];
    const b = this.grid[r2]?.[c2];
    if (!a || !b) return;

    this.audio.playSwap();
    this.swapCellsInGrid(r1, c1, r2, c2);
    this.swapPair = { r1, c1, r2, c2 };
    this.phase = 'swapping';
    this.phaseTimer = 0.14;
    this.combo = 0;
    this.idleTimer = 0;
    this.hintPair = null;
  }

  private swapCellsInGrid(r1: number, c1: number, r2: number, c2: number): void {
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

  private checkAfterSwap(): void {
    if (!this.swapPair) return;
    const { r1, c1, r2, c2 } = this.swapPair;
    const a = this.grid[r1][c1];
    const b = this.grid[r2][c2];

    // Special case: Swapping a 灵核 (core) with ANY gem triggers color-wipe!
    if (a && b && (a.special === 'core' || b.special === 'core')) {
      this.combo = 1;
      const clearSet = new Set<string>();
      const specialTriggers: { color: GemColor; type: SpecialType; row: number; col: number }[] = [];

      if (a.special === 'core' && b.special === 'core') {
        for (let r = 0; r < GRID_SIZE; r++) {
          for (let c = 0; c < GRID_SIZE; c++) clearSet.add(`${r},${c}`);
        }
        specialTriggers.push({ color: 'spirit', type: 'core', row: r1, col: c1 });
      } else {
        const coreCell = a.special === 'core' ? a : b;
        const otherCell = a.special === 'core' ? b : a;
        clearSet.add(`${coreCell.row},${coreCell.col}`);
        specialTriggers.push({ color: otherCell.color, type: 'core', row: coreCell.row, col: coreCell.col });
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
                maxLife: 0.25,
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
      // Invalid swap -> bounce back
      this.audio.playInvalid();
      this.swapCellsInGrid(r1, c1, r2, c2);
      this.swapPair = null;
      this.phase = 'reverting';
      this.phaseTimer = 0.14;
      return;
    }

    this.swapPair = null;
    this.combo = 1;
    this.beginClear(matches.clearSet, matches.spawns, []);
  }

  private findMatches(swapHint?: { r1: number; c1: number; r2: number; c2: number } | null): {
    clearSet: Set<string>;
    spawns: { r: number; c: number; color: GemColor; special: SpecialType }[];
  } {
    interface Run {
      cells: { r: number; c: number }[];
      color: GemColor;
      dir: 'h' | 'v';
    }
    const runs: Run[] = [];

    // Horizontal runs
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
          const cells: { r: number; c: number }[] = [];
          for (let k = c; k < end; k++) cells.push({ r, c: k });
          runs.push({ cells, color: cell.color, dir: 'h' });
        }
        c = end;
      }
    }

    // Vertical runs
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
          const cells: { r: number; c: number }[] = [];
          for (let k = r; k < end; k++) cells.push({ r: k, c });
          runs.push({ cells, color: cell.color, dir: 'v' });
        }
        r = end;
      }
    }

    const clearSet = new Set<string>();
    const spawns: { r: number; c: number; color: GemColor; special: SpecialType }[] = [];
    if (runs.length === 0) return { clearSet, spawns };

    // Merge overlapping runs of same color into connected clusters
    const visited = new Array(runs.length).fill(false);
    for (let i = 0; i < runs.length; i++) {
      if (visited[i]) continue;
      visited[i] = true;
      const clusterRuns: Run[] = [runs[i]];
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

      // Determine special spawn if cluster qualifies
      const hasH = clusterRuns.some((x) => x.dir === 'h');
      const hasV = clusterRuns.some((x) => x.dir === 'v');
      const maxLen = Math.max(...clusterRuns.map((x) => x.cells.length));

      let special: SpecialType = 'none';
      if (maxLen >= 5) special = 'core';
      else if (hasH && hasV) special = 'bomb';
      else if (maxLen === 4) {
        const run4 = clusterRuns.find((x) => x.cells.length === 4)!;
        special = run4.dir === 'h' ? 'line_v' : 'line_h';
      }

      if (special !== 'none') {
        // Choose anchor cell: prefer swapped target inside cluster, else intersection, else center
        let anchor: { r: number; c: number } | null = null;
        if (swapHint) {
          for (const cand of [
            { r: swapHint.r1, c: swapHint.c1 },
            { r: swapHint.r2, c: swapHint.c2 },
          ]) {
            if (clusterKeys.has(`${cand.r},${cand.c}`)) {
              anchor = cand;
              break;
            }
          }
        }
        if (!anchor) {
          const allPts = Array.from(clusterKeys).map((k) => {
            const [rs, cs] = k.split(',').map(Number);
            return { r: rs, c: cs };
          });
          anchor = allPts[Math.floor(allPts.length / 2)];
        }
        spawns.push({ r: anchor.r, c: anchor.c, color: runs[i].color, special });
      }
    }

    return { clearSet, spawns };
  }

  private beginClear(
    initialSet: Set<string>,
    spawns: { r: number; c: number; color: GemColor; special: SpecialType }[],
    preTriggeredSpecials: { color: GemColor; type: SpecialType; row: number; col: number }[]
  ): void {
    // Expand special tiles caught in clearSet (chain reactions!)
    const expanded = new Set<string>(initialSet);
    const triggeredSpecials = [...preTriggeredSpecials];
    const processedSpecial = new Set<string>();

    let added = true;
    while (added) {
      added = false;
      for (const key of Array.from(expanded)) {
        if (processedSpecial.has(key)) continue;
        const [r, c] = key.split(',').map(Number);
        const cell = this.grid[r]?.[c];
        if (!cell || cell.special === 'none') continue;
        // Skip if this exact cell is going to be replaced by a brand-new special? No, existing special should trigger!
        processedSpecial.add(key);
        triggeredSpecials.push({ color: cell.color, type: cell.special, row: r, col: c });
        this.audio.playSpecial(cell.special);

        if (cell.special === 'line_h') {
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
        } else if (cell.special === 'line_v') {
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
        } else if (cell.special === 'bomb') {
          const center = this.cellCenter(r, c);
          this.banners.push({ text: '爆裂符!', x: center.x, y: center.y - 10, color: '#ffcf5c', life: 0.75, maxLife: 0.75 });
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
        } else if (cell.special === 'core') {
          const center = this.cellCenter(r, c);
          this.banners.push({ text: '灵核共鸣!', x: center.x, y: center.y - 10, color: '#f39eff', life: 0.85, maxLife: 0.85 });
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

    // Count colors & emit combat event immediately for responsive feedback
    const colorCounts: Record<GemColor, number> = {
      fire: 0,
      pierce: 0,
      frost: 0,
      lightning: 0,
      spirit: 0,
    };
    const origins: { x: number; y: number; color: GemColor }[] = [];
    let sumX = 0;
    let sumY = 0;
    let count = 0;

    for (const key of expanded) {
      const [r, c] = key.split(',').map(Number);
      const cell = this.grid[r]?.[c];
      if (!cell) continue;
      colorCounts[cell.color]++;
      cell.flash = 1;
      const p = this.cellCenter(r, c);
      sumX += p.x;
      sumY += p.y;
      count++;
      if (origins.length < 10) origins.push({ x: p.x, y: p.y, color: cell.color });

      // Burst particles
      for (let i = 0; i < 6; i++) {
        const ang = (Math.PI * 2 * i) / 6 + Math.random() * 0.5;
        const spd = 45 + Math.random() * 75;
        this.particles.push({
          x: p.x,
          y: p.y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          color: ELEMENTS[cell.color].glowHex,
          size: 3 + Math.random() * 3,
          life: 0.36,
          maxLife: 0.36,
        });
      }
    }

    this.audio.playMatch(this.combo);
    if (count > 0 && (this.combo >= 2 || spawns.length > 0)) {
      const cx = sumX / count;
      const cy = sumY / count;
      const label =
        spawns.length > 0
          ? spawns[0].special === 'core'
            ? '五连·灵核!'
            : spawns[0].special === 'bomb'
              ? '爆裂符!'
              : '四连·贯穿箭!'
          : `${this.combo}连击!`;
      this.banners.push({
        text: label,
        x: Math.max(55, Math.min(this.boardPx - 55, cx)),
        y: Math.max(24, cy - 8),
        color: this.combo >= 3 ? '#ff9d42' : '#ffe675',
        life: 0.85,
        maxLife: 0.85,
      });
    }

    this.onResolve(
      {
        colorCounts,
        specialTriggers: triggeredSpecials,
        combo: this.combo,
        totalCleared: count,
      },
      origins
    );

    this.phase = 'clearing';
    this.phaseTimer = 0.16;
  }

  private finishClearAndCollapse(): void {
    for (const key of this.pendingClearSet) {
      const [r, c] = key.split(',').map(Number);
      this.grid[r][c] = null;
    }
    for (const sp of this.pendingSpawnQueue) {
      this.grid[sp.r][sp.c] = this.createCell(sp.r, sp.c, sp.color, sp.special);
    }
    this.pendingClearSet.clear();
    this.pendingSpawnQueue = [];

    // Collapse columns downward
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
      // Spawn new cells above top
      let spawnOffset = 1;
      for (let r = writeR; r >= 0; r--) {
        this.grid[r][c] = this.createCell(r, c, this.randomColor(), 'none', writeR + 1 + (writeR - r) * 0.25);
        spawnOffset++;
      }
      void spawnOffset;
    }

    this.phase = 'falling';
    this.phaseTimer = 0.18;
  }

  private checkCascades(): void {
    const matches = this.findMatches(null);
    if (matches.clearSet.size > 0) {
      this.combo++;
      this.beginClear(matches.clearSet, matches.spawns, []);
      return;
    }

    // Check if any valid move exists
    if (!this.findValidMove()) {
      this.banners.push({
        text: '灵脉重排!',
        x: this.boardPx * 0.5,
        y: this.boardPx * 0.5,
        color: '#9ee8ff',
        life: 0.9,
        maxLife: 0.9,
      });
      this.shuffleWithoutMatches();
      this.phase = 'reshuffling';
      this.phaseTimer = 0.25;
      return;
    }

    this.phase = 'idle';
    this.idleTimer = 0;
  }

  private shuffleWithoutMatches(): void {
    const colors: GemColor[] = [];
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
          const prevSpecial = this.grid[r][c]?.special ?? 'none';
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

  public findValidMove(): [{ r: number; c: number }, { r: number; c: number }] | null {
    const testSwap = (r1: number, c1: number, r2: number, c2: number): boolean => {
      const a = this.grid[r1]?.[c1];
      const b = this.grid[r2]?.[c2];
      if (!a || !b) return false;
      if (a.special === 'core' || b.special === 'core') return true;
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
            { r, c: c + 1 },
          ];
        }
        if (r + 1 < GRID_SIZE && testSwap(r, c, r + 1, c)) {
          return [
            { r, c },
            { r: r + 1, c },
          ];
        }
      }
    }
    return null;
  }

  private hasLocalMatch(r: number, c: number): boolean {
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

  public update(dt: number): void {
    this.totalTime += dt;

    // Smoothly interpolate cell positions
    const lerpSpeed = Math.min(1, dt * 18);
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        const cell = this.grid[r][c];
        if (!cell) continue;
        cell.x += (cell.targetX - cell.x) * lerpSpeed;
        cell.y += (cell.targetY - cell.y) * lerpSpeed;
        if (this.phase === 'clearing' && this.pendingClearSet.has(`${r},${c}`)) {
          cell.scale = Math.max(0.15, cell.scale - dt * 5.2);
          cell.alpha = Math.max(0, cell.alpha - dt * 6);
        } else {
          cell.scale += (1 - cell.scale) * lerpSpeed;
        }
      }
    }

    // Update particles, beams, banners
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

    if (this.phase === 'idle') {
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
      if (this.phase === 'swapping') {
        this.checkAfterSwap();
      } else if (this.phase === 'reverting') {
        this.phase = 'idle';
      } else if (this.phase === 'clearing') {
        this.finishClearAndCollapse();
      } else if (this.phase === 'falling' || this.phase === 'reshuffling') {
        this.checkCascades();
      }
    }
  }

  public render(): void {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.boardPx, this.boardPx);

    // Draw translucent frosted glass checker sockets
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        const x = this.pad + c * this.cellSize;
        const y = this.pad + r * this.cellSize;
        const dark = (r + c) % 2 === 0;
        ctx.fillStyle = dark ? 'rgba(16, 11, 8, 0.34)' : 'rgba(32, 22, 16, 0.20)';
        ctx.beginPath();
        ctx.roundRect(x + 2, y + 2, this.cellSize - 4, this.cellSize - 4, 7);
        ctx.fill();
        ctx.strokeStyle = 'rgba(235, 192, 112, 0.26)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }

    // Hint glow
    if (this.hintPair && this.phase === 'idle') {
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

    // Draw gems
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

        // Special tile halo behind gem
        if (cell.special !== 'none') {
          const glow = 0.7 + 0.3 * Math.sin(this.totalTime * 7);
          ctx.save();
          ctx.strokeStyle = cell.special === 'core' ? '#ffe680' : meta.glowHex;
          ctx.lineWidth = 3;
          ctx.globalAlpha = glow * cell.alpha;
          ctx.beginPath();
          if (cell.special === 'bomb') {
            ctx.rect(-drawSize * 0.48, -drawSize * 0.48, drawSize * 0.96, drawSize * 0.96);
          } else {
            ctx.arc(0, 0, drawSize * 0.5, 0, Math.PI * 2);
          }
          ctx.stroke();
          ctx.restore();
        }

        if (img && img.complete && img.naturalWidth > 0) {
          ctx.save();
          ctx.shadowColor = 'rgba(0, 0, 0, 0.72)';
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

        // Special badge overlay
        if (cell.special === 'line_h' || cell.special === 'line_v') {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
          ctx.strokeStyle = '#24140c';
          ctx.lineWidth = 2.5;
          const len = drawSize * 0.46;
          ctx.beginPath();
          if (cell.special === 'line_h') {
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
        } else if (cell.special === 'bomb') {
          ctx.strokeStyle = '#ffdf70';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(0, 0, drawSize * 0.34, 0, Math.PI * 2);
          ctx.stroke();
        } else if (cell.special === 'core') {
          ctx.save();
          ctx.rotate(this.totalTime * 2.5);
          ctx.strokeStyle = '#fff5aa';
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

    // Selected cell highlight
    if (this.selected) {
      const x = this.pad + this.selected.c * this.cellSize + 3;
      const y = this.pad + this.selected.r * this.cellSize + 3;
      ctx.save();
      ctx.fillStyle = 'rgba(255, 232, 128, 0.18)';
      ctx.strokeStyle = '#fff29e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(x, y, this.cellSize - 6, this.cellSize - 6, 8);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Beams
    for (const b of this.beams) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, b.life / b.maxLife);
      ctx.strokeStyle = b.color;
      ctx.lineWidth = b.width;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(b.x1, b.y1);
      ctx.lineTo(b.x2, b.y2);
      ctx.stroke();
      ctx.restore();
    }

    // Particles
    for (const p of this.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Floating Banners
    for (const b of this.banners) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, (b.life / b.maxLife) * 1.5);
      ctx.font = 'bold 17px "LilitaOne", "WenQuanYi Zen Hei", sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#201008';
      ctx.strokeText(b.text, b.x, b.y);
      ctx.fillStyle = b.color;
      ctx.fillText(b.text, b.x, b.y);
      ctx.restore();
    }
  }
}
