import { COLOR_ORDER, getThemeForLevel } from './constants';
import { Direction, GridPoint, LevelConfig, MacaronColor, SnakeEntity, ThemeId } from './types';

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function dirDelta(dir: Direction): GridPoint {
  switch (dir) {
    case 'up':
      return { x: 0, y: -1 };
    case 'down':
      return { x: 0, y: 1 };
    case 'left':
      return { x: -1, y: 0 };
    case 'right':
      return { x: 1, y: 0 };
  }
}

export function getExitRay(head: GridPoint, dir: Direction, width: number, height: number): GridPoint[] {
  const { x: dx, y: dy } = dirDelta(dir);
  const ray: GridPoint[] = [];
  let cx = head.x + dx;
  let cy = head.y + dy;
  while (cx >= 0 && cx < width && cy >= 0 && cy < height) {
    ray.push({ x: cx, y: cy });
    cx += dx;
    cy += dy;
  }
  return ray;
}

export function getFirstBlocker(
  snake: SnakeEntity,
  snakes: SnakeEntity[],
  width: number,
  height: number
): { blocker: SnakeEntity | null; stopCell: GridPoint; steps: number } {
  const occupied = new Map<string, SnakeEntity>();
  for (const s of snakes) {
    if (s.removed || s.id === snake.id) continue;
    for (const c of s.cells) {
      occupied.set(`${c.x},${c.y}`, s);
    }
  }
  const ownSet = new Set<string>(snake.cells.slice(1).map((c) => `${c.x},${c.y}`));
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
        steps,
      };
    }
    if (ownSet.has(key)) {
      return {
        blocker: snake,
        stopCell: { x: cx - dx, y: cy - dy },
        steps,
      };
    }
    steps++;
    cx += dx;
    cy += dy;
  }

  return { blocker: null, stopCell: { x: cx, y: cy }, steps };
}

export function isSnakeUnlockable(snake: SnakeEntity, snakes: SnakeEntity[]): boolean {
  if (snake.removed) return false;
  if (snake.iceCount > 0) return false;
  if (snake.isLocked) {
    const anyKeyRemaining = snakes.some((s) => !s.removed && s.isKey);
    if (anyKeyRemaining) return false;
  }
  return true;
}

export function isSnakeClearable(
  snake: SnakeEntity,
  snakes: SnakeEntity[],
  width: number,
  height: number
): boolean {
  if (!isSnakeUnlockable(snake, snakes)) return false;
  const { blocker } = getFirstBlocker(snake, snakes, width, height);
  return blocker === null;
}

export function findClearableSnakes(snakes: SnakeEntity[], width: number, height: number): SnakeEntity[] {
  return snakes.filter((s) => isSnakeClearable(s, snakes, width, height));
}

export function getBoardSpec(levelNumber: number): {
  width: number;
  height: number;
  targetFill: number;
  minLen: number;
  maxLen: number;
  isBoss: boolean;
  tierLabel: string;
} {
  if (levelNumber <= 3) {
    return {
      width: 6,
      height: 8,
      targetFill: 0.44,
      minLen: 2,
      maxLen: 4,
      isBoss: false,
      tierLabel: '新手教学',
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

  const mod = ((levelNumber - 1) % 5) + 1; // 1..5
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
      tierLabel: '轻松解压',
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
      tierLabel: '标准思考',
    };
  }
  return {
    width,
    height,
    targetFill: Math.min(0.9, 0.84 + chapterBonus),
    minLen: 3,
    maxLen: 6 + lenBump,
    isBoss: true,
    tierLabel: 'Boss 挑战',
  };
}

function makeSnake(
  id: number,
  cells: GridPoint[],
  dir: Direction,
  color: MacaronColor,
  opts?: Partial<Pick<SnakeEntity, 'iceCount' | 'isKey' | 'isLocked' | 'isMystery' | 'alarmSteps' | 'alarmMax'>>
): SnakeEntity {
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
    removed: false,
  };
}

function buildHandcraftedLevel(levelNumber: number, theme: ThemeId): LevelConfig | null {
  if (levelNumber === 1) {
    const snakes: SnakeEntity[] = [
      makeSnake(1, [{ x: 3, y: 1 }, { x: 2, y: 1 }, { x: 1, y: 1 }], 'right', 'pink'),
      makeSnake(2, [{ x: 2, y: 2 }, { x: 2, y: 3 }, { x: 2, y: 4 }, { x: 3, y: 4 }], 'up', 'yellow'),
      makeSnake(3, [{ x: 4, y: 4 }, { x: 4, y: 5 }, { x: 3, y: 5 }, { x: 2, y: 5 }], 'up', 'green'),
      makeSnake(4, [{ x: 1, y: 6 }, { x: 2, y: 6 }, { x: 3, y: 6 }, { x: 4, y: 6 }], 'left', 'purple'),
    ];
    return {
      levelNumber: 1,
      width: 6,
      height: 8,
      isBoss: false,
      theme,
      snakes,
      solutionOrder: [1, 4, 2, 3],
      mechanicHints: ['点击小蛇，它会沿着蛇头方向滑出棋盘！'],
    };
  }

  if (levelNumber === 2) {
    const cleanSnakes: SnakeEntity[] = [
      makeSnake(1, [{ x: 1, y: 1 }, { x: 2, y: 1 }, { x: 2, y: 2 }], 'left', 'pink'),
      makeSnake(2, [{ x: 4, y: 1 }, { x: 4, y: 2 }, { x: 3, y: 2 }, { x: 3, y: 3 }], 'up', 'yellow'),
      makeSnake(3, [{ x: 1, y: 3 }, { x: 1, y: 4 }, { x: 2, y: 4 }], 'up', 'green'),
      makeSnake(4, [{ x: 4, y: 4 }, { x: 3, y: 4 }, { x: 3, y: 5 }, { x: 3, y: 6 }], 'right', 'purple'),
      makeSnake(5, [{ x: 1, y: 6 }, { x: 1, y: 5 }, { x: 2, y: 5 }, { x: 2, y: 6 }], 'down', 'orange'),
      makeSnake(6, [{ x: 5, y: 5 }, { x: 5, y: 6 }, { x: 4, y: 6 }], 'up', 'pink'),
    ];
    return {
      levelNumber: 2,
      width: 6,
      height: 8,
      isBoss: false,
      theme,
      snakes: cleanSnakes,
      solutionOrder: [1, 2, 3, 4, 5, 6],
      mechanicHints: ['弯折的小蛇也会沿着蛇头朝向直行滑出哦！'],
    };
  }

  if (levelNumber === 3) {
    const l3Snakes: SnakeEntity[] = [
      makeSnake(1, [{ x: 2, y: 0 }, { x: 3, y: 0 }, { x: 3, y: 1 }], 'left', 'yellow'),
      makeSnake(2, [{ x: 2, y: 2 }, { x: 2, y: 3 }, { x: 1, y: 3 }, { x: 1, y: 4 }], 'up', 'pink'),
      makeSnake(3, [{ x: 4, y: 2 }, { x: 4, y: 3 }, { x: 3, y: 3 }, { x: 3, y: 4 }], 'up', 'green'),
      makeSnake(4, [{ x: 0, y: 2 }, { x: 0, y: 3 }, { x: 0, y: 4 }, { x: 0, y: 5 }], 'up', 'purple'),
      makeSnake(5, [{ x: 4, y: 5 }, { x: 3, y: 5 }, { x: 2, y: 5 }, { x: 1, y: 5 }], 'right', 'orange'),
      makeSnake(6, [{ x: 2, y: 6 }, { x: 3, y: 6 }, { x: 4, y: 6 }, { x: 5, y: 6 }], 'left', 'pink'),
      makeSnake(7, [{ x: 5, y: 2 }, { x: 5, y: 3 }, { x: 5, y: 4 }, { x: 5, y: 5 }], 'up', 'yellow'),
    ];
    return {
      levelNumber: 3,
      width: 6,
      height: 8,
      isBoss: false,
      theme,
      snakes: l3Snakes,
      solutionOrder: [1, 4, 2, 3, 7, 5, 6],
      mechanicHints: ['观察阻挡关系，先送走挡在前面的小蛇！'],
    };
  }

  // Level 5: 6x8 First Boss — tight spiral cascade (only 2 initial exits, 7-step spiral chain)
  if (levelNumber === 5) {
    const l5Snakes: SnakeEntity[] = [
      makeSnake(1, [{ x: 1, y: 0 }, { x: 2, y: 0 }, { x: 3, y: 0 }, { x: 4, y: 0 }], 'left', 'pink'),
      makeSnake(2, [{ x: 1, y: 1 }, { x: 1, y: 2 }, { x: 0, y: 2 }, { x: 0, y: 1 }], 'up', 'purple'),
      makeSnake(3, [{ x: 0, y: 7 }, { x: 0, y: 6 }, { x: 0, y: 5 }], 'down', 'yellow'),
      makeSnake(4, [{ x: 0, y: 4 }, { x: 0, y: 3 }, { x: 1, y: 3 }, { x: 1, y: 4 }], 'down', 'pink'),
      makeSnake(5, [{ x: 1, y: 5 }, { x: 1, y: 6 }, { x: 1, y: 7 }, { x: 2, y: 7 }, { x: 3, y: 7 }], 'up', 'orange'),
      makeSnake(6, [{ x: 3, y: 6 }, { x: 4, y: 6 }, { x: 5, y: 6 }, { x: 5, y: 7 }], 'left', 'green'),
      makeSnake(7, [{ x: 5, y: 4 }, { x: 5, y: 3 }, { x: 5, y: 2 }, { x: 5, y: 1 }, { x: 5, y: 0 }], 'down', 'yellow'),
      makeSnake(8, [{ x: 4, y: 1 }, { x: 3, y: 1 }, { x: 2, y: 1 }, { x: 2, y: 2 }], 'right', 'pink'),
      makeSnake(
        9,
        [
          { x: 2, y: 3 },
          { x: 2, y: 4 },
          { x: 3, y: 4 },
          { x: 3, y: 5 },
          { x: 4, y: 5 },
          { x: 4, y: 4 },
          { x: 4, y: 3 },
        ],
        'up',
        'purple'
      ),
    ];
    return {
      levelNumber: 5,
      width: 6,
      height: 8,
      isBoss: true,
      theme,
      snakes: l5Snakes,
      solutionOrder: [1, 2, 3, 4, 5, 6, 7, 8, 9],
      mechanicHints: ['🔥 回旋 Boss 关：沿着螺旋缺口抽丝剥茧，一步步解开包围圈！'],
    };
  }

  // Level 8: 8x12 Frozen Snake Intro — ice gatekeeper blocks the inner cluster
  if (levelNumber === 8) {
    const l8Snakes: SnakeEntity[] = [
      makeSnake(1, [{ x: 1, y: 0 }, { x: 2, y: 0 }, { x: 3, y: 0 }, { x: 3, y: 1 }], 'left', 'pink'),
      makeSnake(2, [{ x: 6, y: 1 }, { x: 6, y: 2 }, { x: 6, y: 3 }, { x: 7, y: 3 }], 'up', 'yellow'),
      makeSnake(
        3,
        [{ x: 2, y: 2 }, { x: 3, y: 2 }, { x: 4, y: 2 }, { x: 5, y: 2 }],
        'left',
        'purple',
        { iceCount: 2 }
      ),
      makeSnake(4, [{ x: 2, y: 4 }, { x: 2, y: 5 }, { x: 1, y: 5 }, { x: 1, y: 6 }], 'up', 'green'),
      makeSnake(5, [{ x: 4, y: 4 }, { x: 4, y: 5 }, { x: 5, y: 5 }, { x: 5, y: 6 }], 'up', 'orange'),
      makeSnake(6, [{ x: 5, y: 3 }, { x: 5, y: 4 }, { x: 6, y: 4 }, { x: 7, y: 4 }], 'up', 'pink'),
      makeSnake(7, [{ x: 1, y: 7 }, { x: 2, y: 7 }, { x: 3, y: 7 }, { x: 3, y: 8 }], 'up', 'yellow'),
      makeSnake(8, [{ x: 5, y: 7 }, { x: 4, y: 7 }, { x: 4, y: 8 }, { x: 4, y: 9 }], 'up', 'purple'),
      makeSnake(14, [{ x: 0, y: 4 }, { x: 0, y: 5 }, { x: 0, y: 6 }, { x: 0, y: 7 }], 'right', 'green'),
      makeSnake(9, [{ x: 0, y: 8 }, { x: 0, y: 9 }, { x: 1, y: 9 }, { x: 2, y: 9 }], 'up', 'orange'),
      makeSnake(10, [{ x: 6, y: 8 }, { x: 6, y: 9 }, { x: 7, y: 9 }, { x: 7, y: 8 }], 'left', 'pink'),
      makeSnake(11, [{ x: 3, y: 10 }, { x: 4, y: 10 }, { x: 5, y: 10 }, { x: 5, y: 11 }], 'up', 'yellow'),
      makeSnake(12, [{ x: 2, y: 10 }, { x: 1, y: 10 }, { x: 1, y: 11 }, { x: 2, y: 11 }], 'right', 'green'),
      makeSnake(13, [{ x: 6, y: 6 }, { x: 7, y: 6 }, { x: 7, y: 7 }, { x: 6, y: 7 }], 'left', 'purple'),
    ];
    return {
      levelNumber: 8,
      width: 8,
      height: 12,
      isBoss: false,
      theme,
      snakes: l8Snakes,
      solutionOrder: [1, 2, 3, 4, 5, 6, 7, 8, 14, 9, 10, 11, 12, 13],
      mechanicHints: ['❄️ 冰冻小蛇登场：先送走 2 条外围小蛇，融化冰块后才能点击它！'],
    };
  }

  // Level 16: 8x12 Key & Lock Intro — free the guarded Key Snake to unlock the gatekeeper!
  if (levelNumber === 16) {
    const l16Snakes: SnakeEntity[] = [
      makeSnake(1, [{ x: 0, y: 0 }, { x: 0, y: 1 }, { x: 0, y: 2 }, { x: 0, y: 3 }], 'left', 'green'),
      makeSnake(2, [{ x: 1, y: 2 }, { x: 1, y: 1 }, { x: 1, y: 0 }, { x: 2, y: 0 }], 'left', 'pink'),
      makeSnake(
        3,
        [{ x: 2, y: 1 }, { x: 3, y: 1 }, { x: 4, y: 1 }, { x: 4, y: 0 }],
        'left',
        'yellow',
        { isKey: true }
      ),
      makeSnake(
        4,
        [{ x: 6, y: 3 }, { x: 5, y: 3 }, { x: 4, y: 3 }, { x: 3, y: 3 }],
        'right',
        'purple',
        { isLocked: true }
      ),
      makeSnake(5, [{ x: 3, y: 4 }, { x: 3, y: 5 }, { x: 2, y: 5 }, { x: 2, y: 4 }], 'up', 'orange'),
      makeSnake(6, [{ x: 5, y: 4 }, { x: 5, y: 5 }, { x: 4, y: 5 }, { x: 4, y: 6 }], 'up', 'pink'),
      makeSnake(7, [{ x: 6, y: 4 }, { x: 6, y: 5 }, { x: 7, y: 5 }, { x: 7, y: 6 }], 'up', 'green'),
      makeSnake(8, [{ x: 4, y: 7 }, { x: 4, y: 8 }, { x: 3, y: 8 }, { x: 3, y: 7 }], 'up', 'yellow'),
      makeSnake(9, [{ x: 2, y: 6 }, { x: 2, y: 7 }, { x: 1, y: 7 }, { x: 1, y: 6 }], 'up', 'purple'),
      makeSnake(10, [{ x: 5, y: 6 }, { x: 5, y: 7 }, { x: 6, y: 7 }, { x: 6, y: 6 }], 'up', 'orange'),
      makeSnake(11, [{ x: 1, y: 8 }, { x: 2, y: 8 }, { x: 2, y: 9 }, { x: 1, y: 9 }], 'up', 'pink'),
      makeSnake(12, [{ x: 5, y: 8 }, { x: 6, y: 8 }, { x: 6, y: 9 }, { x: 5, y: 9 }], 'up', 'green'),
      makeSnake(13, [{ x: 3, y: 9 }, { x: 4, y: 9 }, { x: 4, y: 10 }, { x: 3, y: 10 }], 'up', 'yellow'),
      makeSnake(14, [{ x: 7, y: 7 }, { x: 7, y: 8 }, { x: 7, y: 9 }, { x: 7, y: 10 }], 'left', 'purple'),
      makeSnake(15, [{ x: 0, y: 5 }, { x: 0, y: 6 }, { x: 0, y: 7 }, { x: 0, y: 8 }], 'right', 'orange'),
      makeSnake(16, [{ x: 5, y: 10 }, { x: 6, y: 10 }, { x: 6, y: 11 }, { x: 5, y: 11 }], 'left', 'pink'),
    ];
    return {
      levelNumber: 16,
      width: 8,
      height: 12,
      isBoss: false,
      theme,
      snakes: l16Snakes,
      solutionOrder: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15, 14, 16],
      mechanicHints: ['🔑 钥匙与锁链登场：先救出被挡住的金钥匙小蛇，才能解锁铁链大门！'],
    };
  }

  return null;
}

function shuffleInPlace<T>(arr: T[], rand: () => number): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

interface DagStats {
  initialClearables: number;
  maxDepth: number;
  outDegree: number[]; // index -> how many snakes this snake blocks
}

function analyzeSolutionDag(snakes: SnakeEntity[], width: number, height: number): DagStats {
  const n = snakes.length;
  const outDegree = new Array<number>(n).fill(0);
  const depth = new Array<number>(n).fill(1);
  const cellOwner = new Map<string, number>();

  for (let i = 0; i < n; i++) {
    for (const c of snakes[i].cells) {
      cellOwner.set(`${c.x},${c.y}`, i);
    }
  }

  // Forward order is 0 .. n-1.
  // Snake i blocks snake j (i < j) if any cell on j's exit ray belongs to i.
  const blockedByAny = new Array<boolean>(n).fill(false);
  for (let j = 0; j < n; j++) {
    const ray = getExitRay(snakes[j].cells[0], snakes[j].dir, width, height);
    const blockers = new Set<number>();
    for (const rp of ray) {
      const owner = cellOwner.get(`${rp.x},${rp.y}`);
      if (owner !== undefined && owner < j) {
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

function generateReverseDAGSnakes(
  levelNumber: number,
  width: number,
  height: number,
  targetFill: number,
  minLen: number,
  maxLen: number,
  seedOffset: number
): { snakes: SnakeEntity[]; solutionOrder: number[]; stats: DagStats } {
  const rand = mulberry32(levelNumber * 9973 + seedOffset * 131 + 42);
  const totalCells = width * height;
  const targetCells = Math.floor(totalCells * targetFill);

  const occupied = Array.from({ length: height }, () => Array<number>(width).fill(0));
  // Track which reverse-placed snakes' exit rays pass through each cell
  const rayWaiters: number[][][] = Array.from({ length: height }, () =>
    Array.from({ length: width }, () => [])
  );
  const reverseDepth = new Map<number, number>();

  const reversePlaced: SnakeEntity[] = [];
  let nextId = 1;
  let filledCells = 0;

  const dirs: Direction[] = ['up', 'down', 'left', 'right'];

  let failStreak = 0;
  const maxSnakes = Math.floor(totalCells / 2);

  while (filledCells < targetCells && reversePlaced.length < maxSnakes && failStreak < 28) {
    interface Candidate {
      hx: number;
      hy: number;
      dir: Direction;
      nx: number;
      ny: number;
      raySet: Set<string>;
      rayLen: number;
    }

    const candidates: Candidate[] = [];
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        if (occupied[y][x] !== 0) continue;
        for (const dir of dirs) {
          const { x: dx, y: dy } = dirDelta(dir);
          const nx = x - dx;
          const ny = y - dy;
          if (nx < 0 || nx >= width || ny < 0 || ny >= height) continue;
          if (occupied[ny][nx] !== 0) continue;

          const ray = getExitRay({ x, y }, dir, width, height);
          let clear = true;
          const raySet = new Set<string>();
          for (const rp of ray) {
            if (occupied[rp.y][rp.x] !== 0) {
              clear = false;
              break;
            }
            raySet.add(`${rp.x},${rp.y}`);
          }
          if (!clear) continue;

          candidates.push({ hx: x, hy: y, dir, nx, ny, raySet, rayLen: ray.length });
        }
      }
    }

    if (candidates.length === 0) {
      break;
    }

    shuffleInPlace(candidates, rand);

    const sampleSize = Math.min(candidates.length, 72);
    let bestPlacement: { cells: GridPoint[]; dir: Direction; score: number; depth: number } | null = null;

    const desiredLen =
      filledCells > targetCells * 0.85
        ? Math.max(2, minLen)
        : minLen + Math.floor(rand() * (maxLen - minLen + 1));

    for (let i = 0; i < sampleSize; i++) {
      const cand = candidates[i];
      const cells: GridPoint[] = [
        { x: cand.hx, y: cand.hy },
        { x: cand.nx, y: cand.ny },
      ];
      const usedLocal = new Set<string>([
        `${cand.hx},${cand.hy}`,
        `${cand.nx},${cand.ny}`,
      ]);

      let curX = cand.nx;
      let curY = cand.ny;
      while (cells.length < desiredLen) {
        const neighbors: { x: number; y: number; weight: number }[] = [];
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

      // Score candidate by DAG depth gain, number of blocked future snakes, bends, and length
      const blockedWaiters = new Set<number>();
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

      let score =
        chainDepth * 5.5 +
        blockedWaiters.size * 4.5 +
        bends * 1.3 +
        cells.length * 1.1;
      if (cand.rayLen > 0) score += 1.5;
      if (reversePlaced.length > 0 && blockedWaiters.size === 0) {
        score -= 4.0;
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

function applyAdvancedMechanics(
  levelNumber: number,
  snakes: SnakeEntity[],
  stats: DagStats,
  isBoss: boolean
): string[] {
  const hints: string[] = [];
  const count = snakes.length;
  if (count < 3) return hints;

  // 1. Frozen Snakes: unlock at Level 8 (and featured strongly at Level 10 Boss onward)
  if (levelNumber >= 8) {
    const useFrozen =
      levelNumber <= 12 ||
      isBoss ||
      levelNumber % 2 === 0 ||
      levelNumber >= 20;

    if (useFrozen) {
      const targetFrozen =
        levelNumber <= 9
          ? 1
          : levelNumber === 10
            ? Math.min(3, Math.max(2, Math.floor(count * 0.22)))
            : isBoss
              ? Math.min(4, Math.max(2, Math.floor(count * 0.24)))
              : Math.min(3, Math.max(1, Math.floor(count * 0.16)));

      // Prefer gatekeeper snakes (outDegree > 0) at index >= 2 so thawing them opens up the board
      const minIdx = Math.max(2, Math.floor(count * 0.22));
      const candidateIndices: number[] = [];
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
          // Stagger ice layers meaningfully, strictly <= idx so 100% guaranteed solvable
          const desired = Math.min(maxIceCap, 2 + applied * 2);
          s.iceCount = Math.max(1, Math.min(idx, desired));
          applied++;
        }
      }

      if (applied > 0 && (levelNumber <= 10 || isBoss)) {
        hints.push('❄️ 冰冻蛇：每送走1条其他小蛇，冰层计数-1，归零后解冻！');
      }
    }
  }

  // 2. Key & Lock Snakes: unlock at Level 16 (and featured at Lv 18, 20, 22, 25 Boss onward)
  if (levelNumber >= 16 && count >= 5) {
    const useKeyLock =
      levelNumber === 16 ||
      levelNumber === 18 ||
      levelNumber === 20 ||
      levelNumber === 25 ||
      isBoss ||
      levelNumber % 2 === 0;

    if (useKeyLock) {
      // Pick a Key snake tucked behind at least 1-2 blockers when possible (idx >= 1)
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
        // Prefer high-outDegree downstream snakes as Locked gatekeepers
        const lockCandidates: number[] = [];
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
          hints.push('🔑 钥匙与锁链：先救出金钥匙小蛇，铁链小蛇会自动解锁！');
        }
      }
    }
  }

  // 3. Mystery Box Snakes: unlock at Level 32 (and active on Lv 40 onward)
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
        hints.push('🎁 盲盒蛇：点击撕开礼盒显露朝向（不扣红心），前方畅通直接溜走！');
      }
    }
  }

  // 4. Timed Alarm Clock Snakes: unlock at Level 50 (and active on Lv 60 onward)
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
        hints.push('⏰ 闹钟蛇：在倒计时步数归零前送走它，否则扣除1颗红心并重置！');
      }
    }
  }

  return hints;
}

/**
 * Verifies a generated level is 100% solvable with 0 errors (and no cell overlaps).
 */
export function verifyLevelSolvable(level: LevelConfig): boolean {
  const seen = new Set<string>();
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
  const byId = new Map<number, SnakeEntity>(sim.map((s) => [s.id, s]));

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

export function generateLevel(levelNumber: number, selectedTheme: ThemeId | 'auto' = 'auto'): LevelConfig {
  const safeLevel = Math.max(1, Math.floor(levelNumber));
  const theme = getThemeForLevel(safeLevel, selectedTheme);

  const handcrafted = buildHandcraftedLevel(safeLevel, theme);
  if (handcrafted) {
    return handcrafted;
  }

  const spec = getBoardSpec(safeLevel);
  let bestConfig: LevelConfig | null = null;
  let bestQuality = -Infinity;

  const attemptBudget = spec.isBoss ? 8 : 5;
  for (let attempt = 0; attempt < attemptBudget + 6; attempt++) {
    const { snakes, solutionOrder, stats } = generateReverseDAGSnakes(
      safeLevel,
      spec.width,
      spec.height,
      spec.targetFill,
      spec.minLen,
      spec.maxLen,
      attempt
    );
    const mechanicHints = applyAdvancedMechanics(safeLevel, snakes, stats, spec.isBoss);
    const config: LevelConfig = {
      levelNumber: safeLevel,
      width: spec.width,
      height: spec.height,
      isBoss: spec.isBoss,
      theme,
      snakes,
      solutionOrder,
      mechanicHints,
    };

    if (snakes.length >= 3 && verifyLevelSolvable(config)) {
      const filled = snakes.reduce((acc, s) => acc + s.cells.length, 0);
      const quality =
        stats.maxDepth * 12 +
        (snakes.length - stats.initialClearables * 2) * 3 +
        filled * 0.6;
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

  // Fallback without mechanics if edge case occurred (guaranteed valid DAG)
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
    mechanicHints: [],
  };
}
