export type GameScreen = 'title' | 'island_select' | 'playing' | 'upgrade' | 'victory' | 'gameover';

export type IslandId = 'shoals' | 'reefs' | 'altar' | 'abyss';

export type BossKind = 'tide_crab_king' | 'reef_fiend' | 'eclipse_wraith' | 'abyssal_leviathan';

export type LensType = 'reflector' | 'splitter' | 'amplifier' | 'frost' | 'burst';

export type SkillId = 'overdrive' | 'pulse' | 'shield';

export type UpgradeRarity = 'common' | 'rare' | 'epic';

export interface GridCoord {
  col: number;
  row: number;
}

export interface LensItem {
  id: string;
  type: LensType;
  col: number;
  row: number;
  /** 0..7 in 45° clockwise increments: 0=E, 1=SE, 2=S, 3=SW, 4=W, 5=NW, 6=N, 7=NE */
  dir: number;
  locked?: boolean;
}

export interface BeamSegment {
  fromCol: number;
  fromRow: number;
  toCol: number;
  toRow: number;
  dir: number;
  damageMultiplier: number;
  hasFrost: boolean;
  hasBurst: boolean;
  energyLeft: number;
  isSplitChild: boolean;
}

export interface UpgradeOption {
  id: string;
  title: string;
  desc: string;
  tag: string;
  tagClass: 'tag-lens' | 'tag-frost' | 'tag-burst' | 'tag-beacon' | 'tag-skill';
  rarity: UpgradeRarity;
  rarityLabel: string;
  statBadge: string;
  iconImg: string;
  apply: () => void;
}

export interface SaveRecord {
  schemaVersion: number;
  bestScore: number;
  bestWave: number;
  victories: number;
  clearedIslands: IslandId[];
  islandBestScores: Partial<Record<IslandId, number>>;
}

export interface SkillRuntimeState {
  id: SkillId;
  cooldownRemaining: number;
  activeRemaining: number;
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    islandId: IslandId;
    islandName: string;
    islandIndex: number;
    maxIslands: number;
    wave: number;
    maxWaves: number;
    score: number;
    lives: number;
    maxLives: number;
    shieldCharges: number;
    kills: number;
    beamEnergyCap: number;
    tideActive: boolean;
    safeZoneInset: number;
    lightEnergy: number;
    maxLightEnergy: number;
    overdriveActive: boolean;
    player: {
      x: number;
      y: number;
      lighthouseDir: number;
      lensesPlaced: number;
      inventoryCount: number;
    };
    skills: Record<SkillId, { cooldown: number; active: number; ready: boolean }>;
    enemiesAlive: number;
    bossHp: number;
    bossMaxHp: number;
    hitstopRemaining: number;
    assetsReady?: boolean;
    bgmKey?: string;
    ambientKey?: string;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  rotateLighthouse?(): void;
  jumpToWave?(waveNum: number): void;
  selectIsland?(islandId: IslandId): void;
  useSkill?(skillId: SkillId): boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T = unknown>(key: string, defaultValue?: T): Promise<T | null>;
        set<T>(key: string, value: T): Promise<T>;
        delete(key: string): Promise<void>;
        onAutoSave?(
          cb: (reason: string) => Record<string, unknown> | void,
          opts?: { intervalMs?: number; key?: string }
        ): () => void;
      };
      gamepad?: {
        setControls(controls: unknown): void;
      };
    };
  }
}
