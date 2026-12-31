import { BossKind, GridCoord, IslandId, LensType } from './types';

export interface EnemySpawnEntry {
  kind: 'shadow_beast' | 'tide_crab';
  delay: number;
  hp: number;
  speed: number; // grid cells per second
  reward: number;
}

export interface WaveConfig {
  wave: number;
  title: string;
  subtitle: string;
  isWarmup?: boolean;
  isBoss?: boolean;
  bossKind?: BossKind;
  bossName?: string;
  bossHp?: number;
  hasTideEvent?: boolean;
  tideIntervalSec?: number;
  shrinkSafeZone?: boolean;
  crystals: GridCoord[];
  spawns: EnemySpawnEntry[];
}

export interface IslandThemePalette {
  frameMat: number;
  frameAccent: number;
  recessFill: number;
  pathBase: number;
  pathFace: number;
  pathBorder: number;
  tileShadow: number;
  tileFace: number;
  tileBorder: number;
  tileHighlight: number;
  lhFace: number;
  lhRim: number;
  chevronColor: number;
  tideFog: number;
  tideRing: number;
}

export interface StarterLensSpec {
  type: LensType;
  col: number;
  row: number;
  dir: number;
}

export interface IslandConfig {
  id: IslandId;
  index: number;
  name: string;
  englishName: string;
  subtitle: string;
  desc: string;
  difficultyStars: number;
  bgKey: 'bg_shoals' | 'bg_reefs' | 'bg_altar' | 'bg_abyss';
  bgThumb: string;
  bossIcon: string;
  bossDisplayName: string;
  lighthousePos: GridCoord;
  initialLighthouseDir: number;
  enemyPath: ReadonlyArray<GridCoord>;
  starterLenses: ReadonlyArray<StarterLensSpec>;
  starterTray: ReadonlyArray<LensType>;
  tideCandidates: ReadonlyArray<GridCoord>;
  palette: IslandThemePalette;
  waves: ReadonlyArray<WaveConfig>;
}

export const LENS_META: Record<
  LensType,
  { name: string; frame: number; color: number; hex: string; shortDesc: string; iconImg: string }
> = {
  reflector: {
    name: '反射镜',
    frame: 0,
    color: 0xffd269,
    hex: '#ffd269',
    shortDesc: '改变光束方向',
    iconImg: 'assets/icons/lens_reflector.png',
  },
  splitter: {
    name: '分光镜',
    frame: 1,
    color: 0xffe89e,
    hex: '#ffe89e',
    shortDesc: '一分为三扇形',
    iconImg: 'assets/icons/lens_splitter.png',
  },
  amplifier: {
    name: '增幅镜',
    frame: 2,
    color: 0xffa73b,
    hex: '#ffa73b',
    shortDesc: '光束威力大幅提升',
    iconImg: 'assets/icons/lens_amplifier.png',
  },
  frost: {
    name: '寒冰镜',
    frame: 3,
    color: 0x6ee7ff,
    hex: '#6ee7ff',
    shortDesc: '减速并冰冻影兽',
    iconImg: 'assets/icons/lens_frost.png',
  },
  burst: {
    name: '爆裂镜',
    frame: 4,
    color: 0xff6e54,
    hex: '#ff6e54',
    shortDesc: '命中引发范围爆炸',
    iconImg: 'assets/icons/lens_burst.png',
  },
};

export const ISLANDS: ReadonlyArray<IslandConfig> = [
  {
    id: 'shoals',
    index: 0,
    name: '沉眠浅滩',
    englishName: 'SLUMBERING SHOALS',
    subtitle: '第一岛 · 海岸暖阳',
    desc: '适合熟悉折射光路的安全浅滩，学习旋转镜片、共鸣晶碑与击退初现的浅滩影兽。',
    difficultyStars: 1,
    bgKey: 'bg_shoals',
    bgThumb: 'assets/backgrounds/island_sea_bg.png',
    bossIcon: 'assets/sprites/tide_crab.png',
    bossDisplayName: '浅滩巨螯王',
    lighthousePos: { col: 0, row: 3 },
    initialLighthouseDir: 0,
    enemyPath: [
      { col: 6, row: 1 },
      { col: 5, row: 1 },
      { col: 4, row: 1 },
      { col: 4, row: 2 },
      { col: 4, row: 3 },
      { col: 4, row: 4 },
      { col: 4, row: 5 },
      { col: 3, row: 5 },
      { col: 2, row: 5 },
      { col: 2, row: 4 },
      { col: 2, row: 3 },
      { col: 1, row: 3 },
      { col: 0, row: 3 },
    ],
    starterLenses: [{ type: 'reflector', col: 3, row: 3, dir: 6 }],
    starterTray: [],
    tideCandidates: [
      { col: 5, row: 2 },
      { col: 5, row: 3 },
      { col: 5, row: 4 },
      { col: 4, row: 2 },
      { col: 4, row: 4 },
      { col: 3, row: 2 },
      { col: 3, row: 4 },
      { col: 2, row: 4 },
      { col: 1, row: 2 },
      { col: 1, row: 4 },
    ],
    palette: {
      frameMat: 0x0d1a30,
      frameAccent: 0xf0bc5c,
      recessFill: 0x071020,
      pathBase: 0x2e283b,
      pathFace: 0x4b4358,
      pathBorder: 0x9182ab,
      tileShadow: 0x122036,
      tileFace: 0x243955,
      tileBorder: 0x627ea8,
      tileHighlight: 0xdfecfc,
      lhFace: 0x2d4368,
      lhRim: 0xffd56e,
      chevronColor: 0xf2cc7c,
      tideFog: 0x160d36,
      tideRing: 0x7b4dff,
    },
    waves: [
      {
        wave: 1,
        title: '第一波 · 海岸热身',
        subtitle: '点击【反射镜】旋转 45°，将光束引导至右下方【唤醒晶碑】',
        isWarmup: true,
        crystals: [{ col: 5, row: 5 }],
        spawns: [],
      },
      {
        wave: 2,
        title: '第二波 · 浅滩影袭',
        subtitle: '噬光兽沿礁石步道逼近，拖拽或旋转镜片拦截光路！',
        crystals: [{ col: 3, row: 1 }],
        spawns: [
          { kind: 'shadow_beast', delay: 0.6, hp: 56, speed: 0.55, reward: 40 },
          { kind: 'shadow_beast', delay: 2.3, hp: 58, speed: 0.57, reward: 40 },
          { kind: 'shadow_beast', delay: 4.1, hp: 64, speed: 0.58, reward: 45 },
          { kind: 'tide_crab', delay: 6.2, hp: 118, speed: 0.38, reward: 70 },
          { kind: 'shadow_beast', delay: 8.2, hp: 66, speed: 0.6, reward: 45 },
        ],
      },
      {
        wave: 3,
        title: '第三波 · 潮汐涌动',
        subtitle: '黑暗潮汐移动影雾，敌群密集涌来，善用【折射脉冲】驱散影雾！',
        hasTideEvent: true,
        tideIntervalSec: 11,
        crystals: [
          { col: 5, row: 3 },
          { col: 1, row: 5 },
        ],
        spawns: [
          { kind: 'shadow_beast', delay: 0.4, hp: 70, speed: 0.6, reward: 40 },
          { kind: 'shadow_beast', delay: 1.5, hp: 72, speed: 0.62, reward: 40 },
          { kind: 'tide_crab', delay: 2.6, hp: 132, speed: 0.4, reward: 70 },
          { kind: 'shadow_beast', delay: 3.7, hp: 74, speed: 0.63, reward: 45 },
          { kind: 'shadow_beast', delay: 4.7, hp: 76, speed: 0.64, reward: 45 },
          { kind: 'shadow_beast', delay: 5.7, hp: 78, speed: 0.65, reward: 45 },
          { kind: 'tide_crab', delay: 6.9, hp: 142, speed: 0.42, reward: 75 },
          { kind: 'shadow_beast', delay: 7.9, hp: 80, speed: 0.66, reward: 45 },
          { kind: 'shadow_beast', delay: 8.9, hp: 82, speed: 0.66, reward: 45 },
          { kind: 'tide_crab', delay: 10.1, hp: 148, speed: 0.42, reward: 80 },
          { kind: 'shadow_beast', delay: 11.2, hp: 84, speed: 0.67, reward: 50 },
        ],
      },
      {
        wave: 4,
        title: '第四波 · 浅滩巨螯王',
        subtitle: '重甲精英【浅滩巨螯王】率领影兽潮现身！集火弱点核心击破护甲！',
        isBoss: true,
        bossKind: 'tide_crab_king',
        bossName: '浅滩巨螯王',
        bossHp: 780,
        hasTideEvent: true,
        tideIntervalSec: 11.5,
        crystals: [
          { col: 3, row: 1 },
          { col: 5, row: 5 },
        ],
        spawns: [
          { kind: 'shadow_beast', delay: 1.2, hp: 76, speed: 0.62, reward: 45 },
          { kind: 'shadow_beast', delay: 2.3, hp: 78, speed: 0.64, reward: 45 },
          { kind: 'tide_crab', delay: 3.6, hp: 140, speed: 0.4, reward: 70 },
          { kind: 'shadow_beast', delay: 5.0, hp: 80, speed: 0.64, reward: 45 },
          { kind: 'shadow_beast', delay: 6.2, hp: 82, speed: 0.65, reward: 45 },
          { kind: 'tide_crab', delay: 7.6, hp: 148, speed: 0.42, reward: 75 },
          { kind: 'shadow_beast', delay: 9.0, hp: 84, speed: 0.66, reward: 50 },
          { kind: 'shadow_beast', delay: 10.2, hp: 86, speed: 0.66, reward: 50 },
        ],
      },
    ],
  },

  {
    id: 'reefs',
    index: 1,
    name: '幽影礁群',
    englishName: 'SHADOW REEFS',
    subtitle: '第二岛 · 迷雾礁湾',
    desc: '暗蓝珊瑚礁群环绕双折海道，潮汐缩圈从边缘逼近，镇守礁湾的是【幽影礁魔】。',
    difficultyStars: 2,
    bgKey: 'bg_reefs',
    bgThumb: 'assets/backgrounds/island_reef_bg.png',
    bossIcon: 'assets/sprites/reef_fiend.png',
    bossDisplayName: '幽影礁魔',
    lighthousePos: { col: 0, row: 3 },
    initialLighthouseDir: 0,
    enemyPath: [
      { col: 6, row: 0 },
      { col: 5, row: 0 },
      { col: 4, row: 0 },
      { col: 4, row: 1 },
      { col: 4, row: 2 },
      { col: 5, row: 2 },
      { col: 5, row: 3 },
      { col: 5, row: 4 },
      { col: 3, row: 4 },
      { col: 3, row: 5 },
      { col: 2, row: 5 },
      { col: 2, row: 4 },
      { col: 2, row: 3 },
      { col: 1, row: 3 },
      { col: 0, row: 3 },
    ],
    starterLenses: [
      { type: 'reflector', col: 3, row: 3, dir: 6 },
      { type: 'reflector', col: 3, row: 1, dir: 0 },
    ],
    starterTray: ['splitter'],
    tideCandidates: [
      { col: 6, row: 2 },
      { col: 6, row: 3 },
      { col: 5, row: 1 },
      { col: 4, row: 3 },
      { col: 4, row: 5 },
      { col: 3, row: 2 },
      { col: 2, row: 1 },
      { col: 1, row: 2 },
      { col: 1, row: 4 },
      { col: 1, row: 5 },
    ],
    palette: {
      frameMat: 0x0a1829,
      frameAccent: 0x5fe3ea,
      recessFill: 0x06101d,
      pathBase: 0x1b2b3c,
      pathFace: 0x2e455c,
      pathBorder: 0x62b7c9,
      tileShadow: 0x0d1d2d,
      tileFace: 0x1a3549,
      tileBorder: 0x4b93a8,
      tileHighlight: 0xbef6ff,
      lhFace: 0x20425c,
      lhRim: 0x76eaff,
      chevronColor: 0x86f0ff,
      tideFog: 0x130b38,
      tideRing: 0x5f7dff,
    },
    waves: [
      {
        wave: 1,
        title: '第一波 · 礁湾初探',
        subtitle: '将分光镜拖至中央礁石，同时封锁上下折返水道！',
        crystals: [{ col: 6, row: 4 }],
        spawns: [
          { kind: 'shadow_beast', delay: 1.0, hp: 75, speed: 0.6, reward: 45 },
          { kind: 'shadow_beast', delay: 2.8, hp: 78, speed: 0.62, reward: 45 },
          { kind: 'tide_crab', delay: 5.0, hp: 145, speed: 0.4, reward: 75 },
          { kind: 'shadow_beast', delay: 7.2, hp: 82, speed: 0.64, reward: 50 },
        ],
      },
      {
        wave: 2,
        title: '第二波 · 暗潮围涌',
        subtitle: '暗影潮雾周期转移，触发双晶碑引发大范围辉光震荡！',
        hasTideEvent: true,
        tideIntervalSec: 9.5,
        crystals: [
          { col: 2, row: 1 },
          { col: 5, row: 5 },
        ],
        spawns: [
          { kind: 'tide_crab', delay: 0.6, hp: 155, speed: 0.42, reward: 80 },
          { kind: 'shadow_beast', delay: 2.0, hp: 88, speed: 0.66, reward: 50 },
          { kind: 'shadow_beast', delay: 3.4, hp: 88, speed: 0.68, reward: 50 },
          { kind: 'tide_crab', delay: 5.4, hp: 165, speed: 0.43, reward: 85 },
          { kind: 'shadow_beast', delay: 7.2, hp: 94, speed: 0.68, reward: 55 },
        ],
      },
      {
        wave: 3,
        title: '第三波 · 礁渊缩圈',
        subtitle: '边缘暗影向岛心收缩，影兽集群加速涌出！用【折射脉冲】净化全域！',
        hasTideEvent: true,
        tideIntervalSec: 9.0,
        shrinkSafeZone: true,
        crystals: [
          { col: 3, row: 2 },
          { col: 4, row: 5 },
        ],
        spawns: [
          { kind: 'shadow_beast', delay: 0.4, hp: 92, speed: 0.68, reward: 50 },
          { kind: 'shadow_beast', delay: 1.4, hp: 94, speed: 0.7, reward: 50 },
          { kind: 'tide_crab', delay: 2.5, hp: 180, speed: 0.44, reward: 85 },
          { kind: 'shadow_beast', delay: 3.5, hp: 96, speed: 0.7, reward: 55 },
          { kind: 'shadow_beast', delay: 4.4, hp: 98, speed: 0.71, reward: 55 },
          { kind: 'shadow_beast', delay: 5.3, hp: 100, speed: 0.72, reward: 55 },
          { kind: 'tide_crab', delay: 6.4, hp: 190, speed: 0.45, reward: 90 },
          { kind: 'shadow_beast', delay: 7.4, hp: 102, speed: 0.72, reward: 55 },
          { kind: 'shadow_beast', delay: 8.3, hp: 105, speed: 0.73, reward: 60 },
          { kind: 'tide_crab', delay: 9.4, hp: 198, speed: 0.45, reward: 95 },
          { kind: 'shadow_beast', delay: 10.4, hp: 108, speed: 0.74, reward: 60 },
        ],
      },
      {
        wave: 4,
        title: '第四波 · 怒涛钳影',
        subtitle: '重甲潮蟹与暗兽大潮密集袭来，准备迎战礁群霸主！',
        hasTideEvent: true,
        tideIntervalSec: 8.5,
        shrinkSafeZone: true,
        crystals: [
          { col: 1, row: 1 },
          { col: 6, row: 5 },
        ],
        spawns: [
          { kind: 'tide_crab', delay: 0.4, hp: 195, speed: 0.44, reward: 90 },
          { kind: 'shadow_beast', delay: 1.2, hp: 108, speed: 0.72, reward: 55 },
          { kind: 'shadow_beast', delay: 2.0, hp: 110, speed: 0.73, reward: 55 },
          { kind: 'tide_crab', delay: 2.9, hp: 205, speed: 0.45, reward: 90 },
          { kind: 'shadow_beast', delay: 3.8, hp: 112, speed: 0.74, reward: 60 },
          { kind: 'shadow_beast', delay: 4.6, hp: 114, speed: 0.74, reward: 60 },
          { kind: 'shadow_beast', delay: 5.4, hp: 116, speed: 0.75, reward: 60 },
          { kind: 'tide_crab', delay: 6.3, hp: 215, speed: 0.46, reward: 95 },
          { kind: 'shadow_beast', delay: 7.2, hp: 118, speed: 0.75, reward: 60 },
          { kind: 'shadow_beast', delay: 8.0, hp: 120, speed: 0.76, reward: 65 },
          { kind: 'tide_crab', delay: 9.0, hp: 222, speed: 0.46, reward: 100 },
          { kind: 'shadow_beast', delay: 9.8, hp: 122, speed: 0.76, reward: 65 },
          { kind: 'shadow_beast', delay: 10.6, hp: 124, speed: 0.77, reward: 65 },
          { kind: 'tide_crab', delay: 11.6, hp: 228, speed: 0.47, reward: 105 },
        ],
      },
      {
        wave: 5,
        title: '岛屿决战 · 幽影礁魔',
        subtitle: '【幽影礁魔】率领礁湾暗潮破浪而来！轰击荧光弱点触发顿帧破防！',
        isBoss: true,
        bossKind: 'reef_fiend',
        bossName: '幽影礁魔',
        bossHp: 1220,
        hasTideEvent: true,
        tideIntervalSec: 9.5,
        shrinkSafeZone: true,
        crystals: [
          { col: 3, row: 2 },
          { col: 4, row: 5 },
        ],
        spawns: [
          { kind: 'shadow_beast', delay: 1.2, hp: 104, speed: 0.68, reward: 50 },
          { kind: 'shadow_beast', delay: 2.3, hp: 106, speed: 0.7, reward: 50 },
          { kind: 'tide_crab', delay: 3.6, hp: 180, speed: 0.44, reward: 80 },
          { kind: 'shadow_beast', delay: 4.9, hp: 108, speed: 0.71, reward: 55 },
          { kind: 'shadow_beast', delay: 6.0, hp: 110, speed: 0.72, reward: 55 },
          { kind: 'tide_crab', delay: 7.4, hp: 190, speed: 0.45, reward: 85 },
          { kind: 'shadow_beast', delay: 8.8, hp: 112, speed: 0.72, reward: 55 },
          { kind: 'shadow_beast', delay: 9.9, hp: 115, speed: 0.73, reward: 60 },
          { kind: 'tide_crab', delay: 11.3, hp: 198, speed: 0.45, reward: 90 },
          { kind: 'shadow_beast', delay: 12.6, hp: 118, speed: 0.74, reward: 60 },
        ],
      },
    ],
  },

  {
    id: 'altar',
    index: 2,
    name: '星辉祭坛',
    englishName: 'STARLIGHT ALTAR',
    subtitle: '第三岛 · 环星圣殿',
    desc: '灯塔屹立于祭坛中央，敌群沿星轨环道迂回逼近，需以多向分光网构筑全向防线。',
    difficultyStars: 3,
    bgKey: 'bg_altar',
    bgThumb: 'assets/backgrounds/island_altar_bg.png',
    bossIcon: 'assets/sprites/eclipse_wraith.png',
    bossDisplayName: '蚀光星灵',
    lighthousePos: { col: 3, row: 3 },
    initialLighthouseDir: 0,
    enemyPath: [
      { col: 6, row: 3 },
      { col: 6, row: 2 },
      { col: 6, row: 1 },
      { col: 5, row: 1 },
      { col: 4, row: 1 },
      { col: 3, row: 1 },
      { col: 2, row: 1 },
      { col: 1, row: 1 },
      { col: 1, row: 2 },
      { col: 1, row: 3 },
      { col: 1, row: 4 },
      { col: 1, row: 5 },
      { col: 2, row: 5 },
      { col: 3, row: 5 },
      { col: 4, row: 5 },
      { col: 4, row: 4 },
      { col: 4, row: 3 },
      { col: 3, row: 3 },
    ],
    starterLenses: [
      { type: 'splitter', col: 5, row: 3, dir: 6 },
      { type: 'reflector', col: 2, row: 3, dir: 2 },
    ],
    starterTray: ['reflector', 'amplifier'],
    tideCandidates: [
      { col: 5, row: 2 },
      { col: 5, row: 4 },
      { col: 3, row: 2 },
      { col: 2, row: 2 },
      { col: 2, row: 4 },
      { col: 3, row: 4 },
      { col: 0, row: 2 },
      { col: 0, row: 4 },
      { col: 5, row: 0 },
      { col: 2, row: 6 },
    ],
    palette: {
      frameMat: 0x171b36,
      frameAccent: 0xf9d889,
      recessFill: 0x0d1024,
      pathBase: 0x2c2b48,
      pathFace: 0x4b4a70,
      pathBorder: 0xb7a7e0,
      tileShadow: 0x161a33,
      tileFace: 0x2e3559,
      tileBorder: 0x8999d4,
      tileHighlight: 0xfff5db,
      lhFace: 0x3b4070,
      lhRim: 0xffe48e,
      chevronColor: 0xffe291,
      tideFog: 0x1c0d3d,
      tideRing: 0xa266ff,
    },
    waves: [
      {
        wave: 1,
        title: '第一波 · 星盘初启',
        subtitle: '中央灯塔可向四周放射光束！善用内环点位构筑全向光阵',
        crystals: [
          { col: 2, row: 2 },
          { col: 5, row: 5 },
        ],
        spawns: [
          { kind: 'shadow_beast', delay: 1.0, hp: 92, speed: 0.66, reward: 50 },
          { kind: 'shadow_beast', delay: 2.8, hp: 96, speed: 0.68, reward: 50 },
          { kind: 'tide_crab', delay: 4.8, hp: 185, speed: 0.44, reward: 85 },
          { kind: 'shadow_beast', delay: 6.8, hp: 102, speed: 0.7, reward: 55 },
        ],
      },
      {
        wave: 2,
        title: '第二波 · 陨星暗流',
        subtitle: '祭坛星轨开始引动潮汐，点击灯塔自身亦可旋转初始光束！',
        hasTideEvent: true,
        tideIntervalSec: 9.0,
        crystals: [
          { col: 3, row: 2 },
          { col: 3, row: 4 },
        ],
        spawns: [
          { kind: 'tide_crab', delay: 0.6, hp: 195, speed: 0.45, reward: 90 },
          { kind: 'shadow_beast', delay: 1.8, hp: 108, speed: 0.72, reward: 55 },
          { kind: 'shadow_beast', delay: 3.1, hp: 112, speed: 0.74, reward: 60 },
          { kind: 'tide_crab', delay: 4.9, hp: 205, speed: 0.46, reward: 95 },
          { kind: 'shadow_beast', delay: 6.8, hp: 118, speed: 0.74, reward: 60 },
          { kind: 'shadow_beast', delay: 8.2, hp: 120, speed: 0.76, reward: 60 },
        ],
      },
      {
        wave: 3,
        title: '第三波 · 星蚀缩影',
        subtitle: '外圈星域被蚀影吞没，敌潮加倍逼近！激活【光束过载】快速清场！',
        hasTideEvent: true,
        tideIntervalSec: 8.5,
        shrinkSafeZone: true,
        crystals: [
          { col: 2, row: 4 },
          { col: 5, row: 2 },
        ],
        spawns: [
          { kind: 'shadow_beast', delay: 0.4, hp: 118, speed: 0.74, reward: 55 },
          { kind: 'shadow_beast', delay: 1.2, hp: 120, speed: 0.75, reward: 55 },
          { kind: 'tide_crab', delay: 2.1, hp: 215, speed: 0.46, reward: 90 },
          { kind: 'shadow_beast', delay: 3.0, hp: 124, speed: 0.76, reward: 60 },
          { kind: 'shadow_beast', delay: 3.8, hp: 126, speed: 0.76, reward: 60 },
          { kind: 'shadow_beast', delay: 4.6, hp: 128, speed: 0.77, reward: 60 },
          { kind: 'tide_crab', delay: 5.6, hp: 225, speed: 0.47, reward: 95 },
          { kind: 'shadow_beast', delay: 6.5, hp: 130, speed: 0.77, reward: 60 },
          { kind: 'shadow_beast', delay: 7.3, hp: 132, speed: 0.78, reward: 65 },
          { kind: 'tide_crab', delay: 8.3, hp: 235, speed: 0.48, reward: 100 },
          { kind: 'shadow_beast', delay: 9.2, hp: 134, speed: 0.78, reward: 65 },
          { kind: 'shadow_beast', delay: 10.0, hp: 136, speed: 0.79, reward: 65 },
        ],
      },
      {
        wave: 4,
        title: '第四波 · 双星共振',
        subtitle: '高密度影兽军团猛攻祭坛内环，【圣光护盾】可守护灯塔！',
        hasTideEvent: true,
        tideIntervalSec: 8.0,
        shrinkSafeZone: true,
        crystals: [
          { col: 3, row: 2 },
          { col: 2, row: 4 },
          { col: 5, row: 4 },
        ],
        spawns: [
          { kind: 'tide_crab', delay: 0.4, hp: 235, speed: 0.47, reward: 100 },
          { kind: 'shadow_beast', delay: 1.1, hp: 132, speed: 0.78, reward: 60 },
          { kind: 'shadow_beast', delay: 1.8, hp: 134, speed: 0.79, reward: 60 },
          { kind: 'shadow_beast', delay: 2.5, hp: 136, speed: 0.8, reward: 65 },
          { kind: 'tide_crab', delay: 3.3, hp: 245, speed: 0.48, reward: 105 },
          { kind: 'shadow_beast', delay: 4.1, hp: 138, speed: 0.8, reward: 65 },
          { kind: 'shadow_beast', delay: 4.8, hp: 140, speed: 0.8, reward: 65 },
          { kind: 'tide_crab', delay: 5.6, hp: 252, speed: 0.48, reward: 105 },
          { kind: 'shadow_beast', delay: 6.4, hp: 142, speed: 0.81, reward: 65 },
          { kind: 'shadow_beast', delay: 7.1, hp: 144, speed: 0.81, reward: 70 },
          { kind: 'shadow_beast', delay: 7.8, hp: 146, speed: 0.82, reward: 70 },
          { kind: 'tide_crab', delay: 8.7, hp: 260, speed: 0.49, reward: 110 },
          { kind: 'shadow_beast', delay: 9.5, hp: 148, speed: 0.82, reward: 70 },
          { kind: 'shadow_beast', delay: 10.2, hp: 150, speed: 0.82, reward: 70 },
          { kind: 'tide_crab', delay: 11.1, hp: 268, speed: 0.49, reward: 115 },
          { kind: 'shadow_beast', delay: 11.9, hp: 152, speed: 0.83, reward: 75 },
        ],
      },
      {
        wave: 5,
        title: '星坛决战 · 蚀光星灵',
        subtitle: '【蚀光星灵】率星蚀大军凌空巡弋！多道折射光束同时击破星核弱点！',
        isBoss: true,
        bossKind: 'eclipse_wraith',
        bossName: '蚀光星灵',
        bossHp: 1520,
        hasTideEvent: true,
        tideIntervalSec: 8.5,
        shrinkSafeZone: true,
        crystals: [
          { col: 2, row: 2 },
          { col: 5, row: 4 },
        ],
        spawns: [
          { kind: 'shadow_beast', delay: 1.0, hp: 126, speed: 0.75, reward: 60 },
          { kind: 'shadow_beast', delay: 1.9, hp: 128, speed: 0.76, reward: 60 },
          { kind: 'tide_crab', delay: 3.0, hp: 220, speed: 0.46, reward: 90 },
          { kind: 'shadow_beast', delay: 4.1, hp: 130, speed: 0.77, reward: 60 },
          { kind: 'shadow_beast', delay: 5.0, hp: 132, speed: 0.78, reward: 65 },
          { kind: 'tide_crab', delay: 6.2, hp: 228, speed: 0.47, reward: 95 },
          { kind: 'shadow_beast', delay: 7.3, hp: 134, speed: 0.78, reward: 65 },
          { kind: 'shadow_beast', delay: 8.2, hp: 136, speed: 0.79, reward: 65 },
          { kind: 'tide_crab', delay: 9.4, hp: 236, speed: 0.48, reward: 100 },
          { kind: 'shadow_beast', delay: 10.5, hp: 138, speed: 0.79, reward: 65 },
          { kind: 'shadow_beast', delay: 11.5, hp: 140, speed: 0.8, reward: 70 },
          { kind: 'tide_crab', delay: 12.8, hp: 242, speed: 0.48, reward: 100 },
        ],
      },
    ],
  },

  {
    id: 'abyss',
    index: 3,
    name: '深渊灯海',
    englishName: 'ABYSSAL LANTERN SEA',
    subtitle: '第四岛 · 终焉深渊',
    desc: '玄黑火山岩盘与幽光浮灯交织的终极海域，迎接最猛烈的暗潮缩圈与【深渊潮灵】本尊！',
    difficultyStars: 4,
    bgKey: 'bg_abyss',
    bgThumb: 'assets/backgrounds/island_abyss_bg.png',
    bossIcon: 'assets/sprites/abyssal_leviathan.png',
    bossDisplayName: '深渊潮灵·利维坦',
    lighthousePos: { col: 0, row: 3 },
    initialLighthouseDir: 0,
    enemyPath: [
      { col: 6, row: 5 },
      { col: 6, row: 4 },
      { col: 6, row: 3 },
      { col: 6, row: 2 },
      { col: 6, row: 1 },
      { col: 5, row: 1 },
      { col: 4, row: 1 },
      { col: 4, row: 2 },
      { col: 4, row: 3 },
      { col: 4, row: 4 },
      { col: 4, row: 5 },
      { col: 3, row: 5 },
      { col: 2, row: 5 },
      { col: 2, row: 4 },
      { col: 2, row: 3 },
      { col: 2, row: 2 },
      { col: 2, row: 1 },
      { col: 1, row: 1 },
      { col: 1, row: 2 },
      { col: 1, row: 3 },
      { col: 0, row: 3 },
    ],
    starterLenses: [
      { type: 'reflector', col: 3, row: 3, dir: 6 },
      { type: 'splitter', col: 5, row: 3, dir: 0 },
    ],
    starterTray: ['amplifier', 'frost'],
    tideCandidates: [
      { col: 5, row: 2 },
      { col: 5, row: 4 },
      { col: 3, row: 2 },
      { col: 3, row: 4 },
      { col: 1, row: 4 },
      { col: 1, row: 5 },
      { col: 3, row: 1 },
      { col: 5, row: 5 },
      { col: 0, row: 1 },
      { col: 0, row: 5 },
    ],
    palette: {
      frameMat: 0x0e0f20,
      frameAccent: 0xffa66b,
      recessFill: 0x070814,
      pathBase: 0x241d33,
      pathFace: 0x3b3152,
      pathBorder: 0x9970c9,
      tileShadow: 0x100f1f,
      tileFace: 0x20223d,
      tileBorder: 0x6f689e,
      tileHighlight: 0xf7e3ff,
      lhFace: 0x2f2854,
      lhRim: 0xffb86b,
      chevronColor: 0xffc67d,
      tideFog: 0x18072e,
      tideRing: 0xd14dff,
    },
    waves: [
      {
        wave: 1,
        title: '第一波 · 深渊序幕',
        subtitle: '利用蛇形深海通道布置寒冰与增幅光束，蓄积阿澈光能！',
        crystals: [
          { col: 3, row: 1 },
          { col: 5, row: 5 },
        ],
        spawns: [
          { kind: 'shadow_beast', delay: 0.8, hp: 112, speed: 0.7, reward: 55 },
          { kind: 'shadow_beast', delay: 2.3, hp: 116, speed: 0.72, reward: 55 },
          { kind: 'tide_crab', delay: 4.1, hp: 220, speed: 0.45, reward: 95 },
          { kind: 'shadow_beast', delay: 6.0, hp: 120, speed: 0.74, reward: 60 },
        ],
      },
      {
        wave: 2,
        title: '第二波 · 暗灯巡游',
        subtitle: '深渊影雾吞噬光路！结合光晶共鸣与折射脉冲突破封锁',
        hasTideEvent: true,
        tideIntervalSec: 8.5,
        crystals: [
          { col: 3, row: 4 },
          { col: 5, row: 2 },
        ],
        spawns: [
          { kind: 'tide_crab', delay: 0.5, hp: 235, speed: 0.46, reward: 100 },
          { kind: 'shadow_beast', delay: 1.7, hp: 128, speed: 0.76, reward: 60 },
          { kind: 'shadow_beast', delay: 2.9, hp: 132, speed: 0.78, reward: 65 },
          { kind: 'tide_crab', delay: 4.5, hp: 245, speed: 0.47, reward: 105 },
          { kind: 'shadow_beast', delay: 6.2, hp: 136, speed: 0.78, reward: 65 },
          { kind: 'shadow_beast', delay: 7.6, hp: 140, speed: 0.8, reward: 70 },
        ],
      },
      {
        wave: 3,
        title: '第三波 · 黑潮缩圈',
        subtitle: '深渊黑潮从四面收缩安全区！守住中心折射节点',
        hasTideEvent: true,
        tideIntervalSec: 8.0,
        shrinkSafeZone: true,
        crystals: [
          { col: 1, row: 5 },
          { col: 5, row: 4 },
        ],
        spawns: [
          { kind: 'shadow_beast', delay: 0.5, hp: 142, speed: 0.78, reward: 70 },
          { kind: 'tide_crab', delay: 1.8, hp: 260, speed: 0.48, reward: 110 },
          { kind: 'shadow_beast', delay: 3.1, hp: 146, speed: 0.8, reward: 70 },
          { kind: 'tide_crab', delay: 4.8, hp: 270, speed: 0.48, reward: 115 },
          { kind: 'shadow_beast', delay: 6.3, hp: 150, speed: 0.82, reward: 75 },
          { kind: 'shadow_beast', delay: 7.7, hp: 154, speed: 0.82, reward: 75 },
        ],
      },
      {
        wave: 4,
        title: '第四波 · 狂澜突袭',
        subtitle: '双倍重甲潮蟹与暗兽狂潮压境，确保寒冰镜与爆裂镜连锁生效！',
        hasTideEvent: true,
        tideIntervalSec: 7.5,
        shrinkSafeZone: true,
        crystals: [
          { col: 3, row: 2 },
          { col: 3, row: 4 },
        ],
        spawns: [
          { kind: 'tide_crab', delay: 0.4, hp: 270, speed: 0.48, reward: 110 },
          { kind: 'shadow_beast', delay: 1.1, hp: 152, speed: 0.82, reward: 70 },
          { kind: 'shadow_beast', delay: 1.8, hp: 154, speed: 0.82, reward: 70 },
          { kind: 'tide_crab', delay: 2.6, hp: 278, speed: 0.49, reward: 115 },
          { kind: 'shadow_beast', delay: 3.3, hp: 158, speed: 0.83, reward: 75 },
          { kind: 'shadow_beast', delay: 4.0, hp: 160, speed: 0.84, reward: 75 },
          { kind: 'shadow_beast', delay: 4.7, hp: 162, speed: 0.84, reward: 75 },
          { kind: 'tide_crab', delay: 5.5, hp: 285, speed: 0.49, reward: 120 },
          { kind: 'shadow_beast', delay: 6.3, hp: 164, speed: 0.84, reward: 80 },
          { kind: 'shadow_beast', delay: 7.0, hp: 166, speed: 0.85, reward: 80 },
          { kind: 'tide_crab', delay: 7.9, hp: 292, speed: 0.5, reward: 120 },
          { kind: 'shadow_beast', delay: 8.6, hp: 168, speed: 0.85, reward: 80 },
          { kind: 'shadow_beast', delay: 9.3, hp: 170, speed: 0.85, reward: 85 },
          { kind: 'tide_crab', delay: 10.2, hp: 298, speed: 0.5, reward: 125 },
          { kind: 'shadow_beast', delay: 11.0, hp: 174, speed: 0.86, reward: 85 },
        ],
      },
      {
        wave: 5,
        title: '第五波 · 黎明前夜',
        subtitle: '深渊总攻前夜！铺天盖地的暗兽狂潮来袭，全开秘法迎战！',
        hasTideEvent: true,
        tideIntervalSec: 7.5,
        shrinkSafeZone: true,
        crystals: [
          { col: 3, row: 1 },
          { col: 1, row: 5 },
          { col: 5, row: 4 },
        ],
        spawns: [
          { kind: 'shadow_beast', delay: 0.35, hp: 170, speed: 0.84, reward: 80 },
          { kind: 'shadow_beast', delay: 0.95, hp: 172, speed: 0.85, reward: 80 },
          { kind: 'tide_crab', delay: 1.65, hp: 295, speed: 0.5, reward: 120 },
          { kind: 'shadow_beast', delay: 2.3, hp: 174, speed: 0.85, reward: 80 },
          { kind: 'shadow_beast', delay: 2.9, hp: 176, speed: 0.86, reward: 85 },
          { kind: 'shadow_beast', delay: 3.5, hp: 178, speed: 0.86, reward: 85 },
          { kind: 'tide_crab', delay: 4.2, hp: 305, speed: 0.5, reward: 125 },
          { kind: 'shadow_beast', delay: 4.85, hp: 180, speed: 0.86, reward: 85 },
          { kind: 'shadow_beast', delay: 5.45, hp: 182, speed: 0.87, reward: 85 },
          { kind: 'tide_crab', delay: 6.2, hp: 312, speed: 0.51, reward: 130 },
          { kind: 'shadow_beast', delay: 6.85, hp: 184, speed: 0.87, reward: 90 },
          { kind: 'shadow_beast', delay: 7.45, hp: 186, speed: 0.87, reward: 90 },
          { kind: 'shadow_beast', delay: 8.05, hp: 188, speed: 0.88, reward: 90 },
          { kind: 'tide_crab', delay: 8.8, hp: 320, speed: 0.51, reward: 130 },
          { kind: 'shadow_beast', delay: 9.45, hp: 190, speed: 0.88, reward: 90 },
          { kind: 'shadow_beast', delay: 10.05, hp: 192, speed: 0.88, reward: 95 },
          { kind: 'tide_crab', delay: 10.8, hp: 326, speed: 0.52, reward: 135 },
          { kind: 'shadow_beast', delay: 11.45, hp: 194, speed: 0.89, reward: 95 },
          { kind: 'shadow_beast', delay: 12.1, hp: 196, speed: 0.89, reward: 95 },
        ],
      },
      {
        wave: 6,
        title: '最终决战 · 深渊潮灵',
        subtitle: '【深渊潮灵·利维坦】统御暗海大军苏醒！击破三大弱点核心，重燃灯海黎明！',
        isBoss: true,
        bossKind: 'abyssal_leviathan',
        bossName: '深渊潮灵·利维坦',
        bossHp: 1950,
        hasTideEvent: true,
        tideIntervalSec: 8.0,
        shrinkSafeZone: true,
        crystals: [
          { col: 3, row: 2 },
          { col: 5, row: 4 },
        ],
        spawns: [
          { kind: 'shadow_beast', delay: 0.9, hp: 162, speed: 0.82, reward: 75 },
          { kind: 'shadow_beast', delay: 1.7, hp: 165, speed: 0.83, reward: 75 },
          { kind: 'tide_crab', delay: 2.7, hp: 275, speed: 0.49, reward: 110 },
          { kind: 'shadow_beast', delay: 3.6, hp: 168, speed: 0.83, reward: 80 },
          { kind: 'shadow_beast', delay: 4.4, hp: 170, speed: 0.84, reward: 80 },
          { kind: 'tide_crab', delay: 5.5, hp: 282, speed: 0.5, reward: 115 },
          { kind: 'shadow_beast', delay: 6.4, hp: 172, speed: 0.84, reward: 80 },
          { kind: 'shadow_beast', delay: 7.2, hp: 174, speed: 0.85, reward: 85 },
          { kind: 'shadow_beast', delay: 8.0, hp: 176, speed: 0.85, reward: 85 },
          { kind: 'tide_crab', delay: 9.1, hp: 290, speed: 0.5, reward: 120 },
          { kind: 'shadow_beast', delay: 10.0, hp: 178, speed: 0.85, reward: 85 },
          { kind: 'shadow_beast', delay: 10.8, hp: 180, speed: 0.86, reward: 85 },
          { kind: 'tide_crab', delay: 11.9, hp: 298, speed: 0.51, reward: 125 },
          { kind: 'shadow_beast', delay: 12.8, hp: 182, speed: 0.86, reward: 90 },
          { kind: 'shadow_beast', delay: 13.7, hp: 184, speed: 0.86, reward: 90 },
          { kind: 'tide_crab', delay: 14.8, hp: 305, speed: 0.51, reward: 125 },
        ],
      },
    ],
  },
];

export function getIslandById(id: IslandId): IslandConfig {
  return ISLANDS.find((isl) => isl.id === id) ?? ISLANDS[0];
}
