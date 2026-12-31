import { MacaronColor, SaveData, SkinId, ThemeId } from './types';

export const MAX_HEARTS = 3;
export const COMBO_WINDOW_MS = 2500;
export const SCAN_DURATION_MS = 5000;
export const OUTLINE_COLOR = 0x3a2438;
export const OUTLINE_HEX = '#3A2438';

export interface MacaronPalette {
  name: string;
  main: number;
  mainHex: string;
  dark: number;
  highlight: number;
  cheek: number;
  belly: number;
}

export const MACARON_COLORS: Record<MacaronColor, MacaronPalette> = {
  pink: {
    name: '草莓粉',
    main: 0xff7a9e,
    mainHex: '#FF7A9E',
    dark: 0xe2547c,
    highlight: 0xffbfd1,
    cheek: 0xff4e7e,
    belly: 0xffd7e3,
  },
  yellow: {
    name: '芒果黄',
    main: 0xffd15c,
    mainHex: '#FFD15C',
    dark: 0xe6ab2c,
    highlight: 0xfff0b3,
    cheek: 0xff8d5c,
    belly: 0xfff4cf,
  },
  green: {
    name: '青提绿',
    main: 0x7ce08a,
    mainHex: '#7CE08A',
    dark: 0x4bb85d,
    highlight: 0xc8f7cf,
    cheek: 0xff8098,
    belly: 0xe2fce6,
  },
  purple: {
    name: '蓝莓紫',
    main: 0xa388ff,
    mainHex: '#A388FF',
    dark: 0x785ce0,
    highlight: 0xd8ccff,
    cheek: 0xff8cb3,
    belly: 0xebe5ff,
  },
  orange: {
    name: '蜜桃橙',
    main: 0xffa463,
    mainHex: '#FFA463',
    dark: 0xe67a35,
    highlight: 0xffd7ba,
    cheek: 0xff627d,
    belly: 0xffe8d6,
  },
};

export const COLOR_ORDER: MacaronColor[] = ['pink', 'yellow', 'green', 'purple', 'orange'];

export interface ThemeConfig {
  id: ThemeId;
  name: string;
  subtitle: string;
  unlockHint: string;
  bgKey: string;
  bgPath: string;
  boardFrameFill: number;
  boardBaseFill: number;
  cellFill: number;
  cellAltFill: number;
  grooveColor: number;
  borderRim: number;
  isDark: boolean;
  trailColor: number;
}

export const THEMES: Record<ThemeId, ThemeConfig> = {
  dessert: {
    id: 'dessert',
    name: '奶油甜品屋',
    subtitle: '华夫饼棋盘 · 治愈马卡龙',
    unlockHint: '1~20关章节',
    bgKey: 'bg_dessert',
    bgPath: 'assets/backgrounds/theme_dessert.png',
    boardFrameFill: 0xffe7d1,
    boardBaseFill: 0xfff8ee,
    cellFill: 0xfff1e0,
    cellAltFill: 0xffe9d4,
    grooveColor: 0xe8cdb5,
    borderRim: 0xffb3c6,
    isDark: false,
    trailColor: 0xffffff,
  },
  moss: {
    id: 'moss',
    name: '奇幻苔藓林',
    subtitle: '木质拼图 · 林间光斑',
    unlockHint: '21~40关章节',
    bgKey: 'bg_moss',
    bgPath: 'assets/backgrounds/theme_moss.png',
    boardFrameFill: 0xd4ebd0,
    boardBaseFill: 0xeef9eb,
    cellFill: 0xe0f2db,
    cellAltFill: 0xd3ebc9,
    grooveColor: 0xaed2a2,
    borderRim: 0x7bc97f,
    isDark: false,
    trailColor: 0xeaffd9,
  },
  cyber: {
    id: 'cyber',
    name: '赛博游乐场',
    subtitle: '磨砂霓虹 · 电子流光',
    unlockHint: '41~60关章节',
    bgKey: 'bg_cyber',
    bgPath: 'assets/backgrounds/theme_cyber.png',
    boardFrameFill: 0x2f2558,
    boardBaseFill: 0x221b42,
    cellFill: 0x2b2252,
    cellAltFill: 0x32285e,
    grooveColor: 0x51438d,
    borderRim: 0x5ef2ff,
    isDark: true,
    trailColor: 0x62f5ff,
  },
  star: {
    id: 'star',
    name: '星际糖果站',
    subtitle: '星空渐变 · 星尘拖尾',
    unlockHint: '61关+章节',
    bgKey: 'bg_star',
    bgPath: 'assets/backgrounds/theme_star.png',
    boardFrameFill: 0x352b63,
    boardBaseFill: 0x241e4a,
    cellFill: 0x2d2659,
    cellAltFill: 0x342c66,
    grooveColor: 0x574b94,
    borderRim: 0xffb6e1,
    isDark: true,
    trailColor: 0xffe680,
  },
};

export interface SkinConfig {
  id: SkinId;
  name: string;
  desc: string;
  badgeEmoji: string;
  swatchBg: string;
}

export const SKINS: Record<SkinId, SkinConfig> = {
  pudding: {
    id: 'pudding',
    name: '布丁小蛇',
    desc: '软萌果冻光泽，经典白色速度线',
    badgeEmoji: '🍮',
    swatchBg: 'linear-gradient(135deg, #FF9BB6 0%, #FFE184 100%)',
  },
  luckycat: {
    id: 'luckycat',
    name: '招财猫猫虫',
    desc: 'Q萌猫耳+金色小铃铛+翘尾',
    badgeEmoji: '🐱',
    swatchBg: 'linear-gradient(135deg, #FFF3D1 0%, #FFB067 100%)',
  },
  neon: {
    id: 'neon',
    name: '机械霓虹蛇',
    desc: '赛博金属电路纹+发光电子眼',
    badgeEmoji: '🤖',
    swatchBg: 'linear-gradient(135deg, #56F0FF 0%, #A388FF 100%)',
  },
  hotdog: {
    id: 'hotdog',
    name: '贪吃热狗肠',
    desc: '松软面包夹香肠+番茄芥末酱',
    badgeEmoji: '🌭',
    swatchBg: 'linear-gradient(135deg, #F5B971 0%, #FF6B6B 100%)',
  },
  dragon: {
    id: 'dragon',
    name: '东方小青龙',
    desc: '萌化龙角龙须+祥云金光鳞片',
    badgeEmoji: '🐉',
    swatchBg: 'linear-gradient(135deg, #7CE08A 0%, #FFD15C 100%)',
  },
};

export const PROP_COSTS = {
  hint: 40,
  vacuum: 70,
  heal: 60,
  scan: 50,
} as const;

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  currentLevel: 1,
  highestLevel: 1,
  coins: 120,
  selectedTheme: 'auto',
  selectedSkin: 'pudding',
  props: {
    hint: 2,
    vacuum: 1,
    heal: 1,
    scan: 1,
  },
  bgmEnabled: true,
  sfxEnabled: true,
  vibrateEnabled: true,
  bestCombo: 0,
  totalCleared: 0,
  checkInDay: 0,
  lastCheckInDate: '',
};

export function getThemeForLevel(level: number, selected: ThemeId | 'auto'): ThemeId {
  if (selected !== 'auto') return selected;
  if (level <= 20) return 'dessert';
  if (level <= 40) return 'moss';
  if (level <= 60) return 'cyber';
  return 'star';
}
