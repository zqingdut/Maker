export type GemColor = 'fire' | 'pierce' | 'frost' | 'lightning' | 'spirit';
export type SpecialType = 'none' | 'line_h' | 'line_v' | 'bomb' | 'core';
export type EnemyType = 'bandit' | 'archer' | 'wolf' | 'heavy' | 'boss';
export type TroopType = 'spearman' | 'crossbow' | 'shield';
export type BuildType = GemColor;
export type ScreenState = 'title' | 'playing' | 'upgrade' | 'route' | 'paused' | 'gameover';

export interface GemCell {
  id: number;
  color: GemColor;
  special: SpecialType;
  row: number;
  col: number;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  scale: number;
  alpha: number;
  flash: number;
}

export interface MatchResolution {
  colorCounts: Record<GemColor, number>;
  specialTriggers: { color: GemColor; type: SpecialType; row: number; col: number }[];
  combo: number;
  totalCleared: number;
}

export interface HeroSkillState {
  id: GemColor;
  name: string;
  energy: number;
  maxEnergy: number;
  ready: boolean;
  casts: number;
  flashTimer: number;
}

export interface TroopSquadState {
  type: TroopType;
  name: string;
  roleLabel: string;
  level: number;
  maxLevel: number;
  hp: number;
  maxHp: number;
  atk: number;
  attackCooldown: number;
  maxAttackCooldown: number;
  squadSize: number;
  respawnTimer: number;
  attackAnim: number;
  hitFlash: number;
}

export interface EnemyState {
  id: number;
  type: EnemyType;
  name: string;
  lane: number;
  row: number;
  x: number;
  z: number;
  targetZ: number;
  hp: number;
  maxHp: number;
  shield: number;
  maxShield: number;
  atk: number;
  goldReward: number;
  moveCooldown: number;
  maxMoveCooldown: number;
  attackTelegraph: number;
  maxTelegraph: number;
  burnStacks: number;
  burnTimer: number;
  frostStacks: number;
  freezeTimer: number;
  shockTimer: number;
  armorBreakTimer: number;
  hitFlash: number;
  isElite: boolean;
  isBoss: boolean;
  bossPhase: number;
  bossCharging: number;
  bossMaxCharge: number;
  breachAnim: number;
}

export interface WaveEntry {
  type: EnemyType;
  lane: number;
  delay: number;
  isElite?: boolean;
}

export interface WaveDef {
  entries: WaveEntry[];
}

export interface StageNode {
  id: number;
  name: string;
  sceneTag: string;
  kind: 'normal' | 'elite' | 'camp' | 'boss';
  description: string;
  healOnEnter?: number;
  waves: WaveDef[];
  nextIds: number[];
}

export interface RunModifiers {
  atkMult: number;
  skillChargeMult: number;
  fireDmgMult: number;
  burnDmgBonus: number;
  burnExplosionOnMax: boolean;
  pierceDmgMult: number;
  pierceSplitArrows: number;
  pierceArmorBreak: boolean;
  frostDmgMult: number;
  freezeDurationBonus: number;
  frostShatterBonus: number;
  lightningDmgMult: number;
  lightningBounces: number;
  shockVulnerability: number;
  spiritChargeMult: number;
  ultHealMult: number;
  ultRefundPct: number;
  ultDurationBonus: number;
  comboMultBonus: number;
  greenHealOnSkill: number;
  specialSpawnBonus: number;
  goldMult: number;
  troopAtkMult: number;
  troopHpMult: number;
}

export interface UpgradeDef {
  id: string;
  name: string;
  build: BuildType;
  rarity: '普通' | '稀有' | '史诗';
  trigger: string;
  desc: string;
  apply: (mods: RunModifiers) => void;
}

export interface FloatingDamage {
  id: number;
  worldX: number;
  worldY: number;
  worldZ: number;
  text: string;
  color: string;
  scale: number;
  life: number;
  maxLife: number;
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    score: number;
    gold: number;
    lives: number;
    maxHp: number;
    ultEnergy: number;
    nodeIndex: number;
    nodeName: string;
    waveIndex: number;
    totalWaves: number;
    combo: number;
    maxCombo: number;
    enemiesAlive: number;
    victory: boolean;
    troopLevels: Record<TroopType, number>;
    skillEnergies: Record<GemColor, number>;
    player: { x: number; y: number; z: number; hp: number; ultReady: boolean };
    [key: string]: unknown;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startNewRun?(): void;
  forceMatchTest?(): boolean;
  upgradeTroopTest?(type: TroopType): boolean;
  castSkillTest?(color: GemColor): boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
    __pfAppReady?: boolean;
    __pfPendingStart?: boolean;
    pillowfort?: {
      storage?: {
        get<T = unknown>(key: string, defaultValue?: T): Promise<T | null>;
        set<T>(key: string, value: T): Promise<T>;
        delete(key: string): Promise<void>;
        onAutoSave?(
          cb: (reason: string) => Record<string, unknown> | void,
          opts?: { intervalMs?: number }
        ): () => void;
      };
      gamepad?: {
        setControls(controls: unknown): void;
      };
    };
  }
}
