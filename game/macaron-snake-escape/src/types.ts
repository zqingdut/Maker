export type Direction = 'up' | 'down' | 'left' | 'right';

export type MacaronColor = 'pink' | 'yellow' | 'green' | 'purple' | 'orange';

export type ThemeId = 'dessert' | 'moss' | 'cyber' | 'star';

export type SkinId = 'pudding' | 'luckycat' | 'neon' | 'hotdog' | 'dragon';

export type SnakeExpression = 'idle' | 'happy' | 'dizzy' | 'starry';

export type PowerUpType = 'hint' | 'vacuum' | 'heal' | 'scan';

export type GameScreen = 'title' | 'playing' | 'win' | 'gameover';

export interface GridPoint {
  x: number;
  y: number;
}

export interface SnakeEntity {
  id: number;
  cells: GridPoint[]; // cells[0] = head, cells[last] = tail
  dir: Direction;
  color: MacaronColor;
  iceCount: number; // 0 = normal, >0 = frozen layers
  isKey: boolean; // gold key carrier
  isLocked: boolean; // chained until all key snakes leave
  isMystery: boolean; // wrapped gift box hiding direction
  alarmSteps: number | null; // remaining taps before penalty
  alarmMax: number;
  removed: boolean;
}

export interface LevelConfig {
  levelNumber: number;
  width: number;
  height: number;
  isBoss: boolean;
  theme: ThemeId;
  snakes: SnakeEntity[];
  solutionOrder: number[];
  mechanicHints: string[];
}

export interface PropInventory {
  hint: number;
  vacuum: number;
  heal: number;
  scan: number;
}

export interface SaveData {
  schemaVersion: number;
  currentLevel: number;
  highestLevel: number;
  coins: number;
  selectedTheme: ThemeId | 'auto';
  selectedSkin: SkinId;
  props: PropInventory;
  bgmEnabled: boolean;
  sfxEnabled: boolean;
  vibrateEnabled: boolean;
  bestCombo: number;
  totalCleared: number;
  checkInDay: number;
  lastCheckInDate: string;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  lives: number;
  level: number;
  remainingSnakes: number;
  totalSnakes: number;
  combo: number;
  coins: number;
  theme: ThemeId;
  skin: SkinId;
  player: {
    activeTool: PowerUpType | null;
    scanRemainingSec: number;
    boardWidth: number;
    boardHeight: number;
  };
}

export interface SnakeSnapshot {
  id: number;
  iceCount: number;
  isKey: boolean;
  isLocked: boolean;
  isMystery: boolean;
  alarmSteps: number | null;
  removed: boolean;
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  jumpToLevel(level: number): void;
  getSolvableSnakeIds(): number[];
  getSnakesSnapshot(): SnakeSnapshot[];
  tapSnake(snakeId: number): boolean;
  usePowerUp(type: PowerUpType): boolean;
  setTheme(theme: ThemeId | 'auto'): void;
  setSkin(skin: SkinId): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T = unknown>(key: string, defaultValue?: T): Promise<T | null>;
        set<T>(key: string, value: T): Promise<T>;
        delete(key: string): Promise<void>;
        clear(): Promise<void>;
        keys(): Promise<string[]>;
        onAutoSave(
          callback: (reason: string) => Record<string, unknown> | void | Promise<Record<string, unknown> | void>,
          options?: { intervalMs?: number; key?: string }
        ): () => void;
      };
      gamepad?: {
        setControls(controls: unknown): void;
      };
    };
  }
}
