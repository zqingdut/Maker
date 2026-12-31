import { BuildType, EnemyType, GemColor, RunModifiers, StageNode, TroopType, UpgradeDef } from '../types';

export interface ElementMeta {
  color: GemColor;
  name: string;
  shortName: string;
  skillName: string;
  skillShort: string;
  hex: string;
  glowHex: string;
  iconPath: string;
  summary: string;
}

export const ELEMENTS: Record<GemColor, ElementMeta> = {
  fire: {
    color: 'fire',
    name: '烈焰',
    shortName: '火',
    skillName: '炎陨箭雨',
    skillShort: '火·炎陨',
    hex: '#ff5238',
    glowHex: '#ff9640',
    iconPath: 'assets/gems/gem_fire.png',
    summary: '充能英雄技能【炎陨箭雨】：范围火雨轰炸并叠加灼烧',
  },
  pierce: {
    color: 'pierce',
    name: '穿林',
    shortName: '林',
    skillName: '千羽穿云',
    skillShort: '林·穿云',
    hex: '#2ecc71',
    glowHex: '#7ef5a6',
    iconPath: 'assets/gems/gem_pierce.png',
    summary: '充能英雄技能【千羽穿云】：三列贯穿破盾并附加破甲',
  },
  frost: {
    color: 'frost',
    name: '寒霜',
    shortName: '霜',
    skillName: '玄冰封界',
    skillShort: '霜·冰封',
    hex: '#2ea8ff',
    glowHex: '#8ee6ff',
    iconPath: 'assets/gems/gem_frost.png',
    summary: '充能英雄技能【玄冰封界】：冰环范围爆发并直接冻结敌军',
  },
  lightning: {
    color: 'lightning',
    name: '雷霆',
    shortName: '雷',
    skillName: '九霄神雷',
    skillShort: '雷·神雷',
    hex: '#f5b922',
    glowHex: '#fff082',
    iconPath: 'assets/gems/gem_lightning.png',
    summary: '充能英雄技能【九霄神雷】：落雷多段弹射并附加感电增伤',
  },
  spirit: {
    color: 'spirit',
    name: '灵能',
    shortName: '灵',
    skillName: '守山之志',
    skillShort: '灵·奥义',
    hex: '#b04cff',
    glowHex: '#ee9eff',
    iconPath: 'assets/gems/gem_spirit.png',
    summary: '充能英雄奥义【守山之志】：全军回血强化并万箭齐发',
  },
};

export const GEM_COLORS: GemColor[] = ['fire', 'pierce', 'frost', 'lightning', 'spirit'];

export const BUILD_LABELS: Record<BuildType, { title: string; color: string }> = {
  fire: { title: '炎陨爆发流', color: '#ff7b59' },
  pierce: { title: '穿云破盾流', color: '#69e38c' },
  frost: { title: '玄冰控制流', color: '#6ad1ff' },
  lightning: { title: '神雷连锁流', color: '#ffd859' },
  spirit: { title: '守门军团流', color: '#d88cff' },
};

export interface TroopArchetype {
  type: TroopType;
  name: string;
  roleLabel: string;
  icon: string;
  baseHp: number;
  baseAtk: number;
  baseCooldown: number;
  baseCost: number;
  costStep: number;
  maxLevel: number;
  modelPath: string;
  scale: number;
  desc: string;
}

export const TROOP_TYPES: TroopType[] = ['spearman', 'crossbow', 'shield'];

export const TROOP_ARCHETYPES: Record<TroopType, TroopArchetype> = {
  spearman: {
    type: 'spearman',
    name: '山门矛兵',
    roleLabel: '近战迎击',
    icon: '🔱',
    baseHp: 185,
    baseAtk: 19,
    baseCooldown: 1.35,
    baseCost: 35,
    costStep: 25,
    maxLevel: 8,
    modelPath: 'assets/models/guard_spearman.glb',
    scale: 0.96,
    desc: '驻守门前迎击突进敌军，3级/5级增援额外矛兵。',
  },
  crossbow: {
    type: 'crossbow',
    name: '山门弩手',
    roleLabel: '远程连射',
    icon: '🏹',
    baseHp: 125,
    baseAtk: 15,
    baseCooldown: 1.45,
    baseCost: 40,
    costStep: 28,
    maxLevel: 8,
    modelPath: 'assets/models/guard_crossbow.glb',
    scale: 0.95,
    desc: '在门哨后方持续射出连弩箭矢，3级/5级增派额外弩手。',
  },
  shield: {
    type: 'shield',
    name: '铁盾守卫',
    roleLabel: '重盾护门',
    icon: '🛡️',
    baseHp: 310,
    baseAtk: 14,
    baseCooldown: 1.75,
    baseCost: 45,
    costStep: 30,
    maxLevel: 8,
    modelPath: 'assets/models/guard_shield.glb',
    scale: 1.02,
    desc: '矗立山门正中吸收伤害并震击敌人，保护石弦与后排。',
  },
};

export function getTroopUpgradeCost(type: TroopType, currentLevel: number): number {
  const arch = TROOP_ARCHETYPES[type];
  return arch.baseCost + (currentLevel - 1) * arch.costStep;
}

export interface EnemyArchetype {
  type: EnemyType;
  name: string;
  maxHp: number;
  shield: number;
  atk: number;
  goldReward: number;
  moveCooldown: number;
  maxTelegraph: number;
  modelPath: string;
  scale: number;
}

export const ENEMY_ARCHETYPES: Record<EnemyType, EnemyArchetype> = {
  bandit: {
    type: 'bandit',
    name: '山贼刀手',
    maxHp: 105,
    shield: 0,
    atk: 24,
    goldReward: 16,
    moveCooldown: 4.5,
    maxTelegraph: 2.2,
    modelPath: 'assets/models/enemy_bandit.glb',
    scale: 1.0,
  },
  archer: {
    type: 'archer',
    name: '敌方弓手',
    maxHp: 84,
    shield: 0,
    atk: 19,
    goldReward: 18,
    moveCooldown: 5.8,
    maxTelegraph: 3.3,
    modelPath: 'assets/models/enemy_archer.glb',
    scale: 1.0,
  },
  wolf: {
    type: 'wolf',
    name: '妖狼',
    maxHp: 75,
    shield: 0,
    atk: 21,
    goldReward: 14,
    moveCooldown: 3.3,
    maxTelegraph: 1.9,
    modelPath: 'assets/models/enemy_wolf.glb',
    scale: 1.02,
  },
  heavy: {
    type: 'heavy',
    name: '重甲卫士',
    maxHp: 215,
    shield: 60,
    atk: 32,
    goldReward: 30,
    moveCooldown: 5.9,
    maxTelegraph: 2.6,
    modelPath: 'assets/models/enemy_heavy.glb',
    scale: 1.16,
  },
  boss: {
    type: 'boss',
    name: '赤岩将军',
    maxHp: 760,
    shield: 140,
    atk: 44,
    goldReward: 120,
    moveCooldown: 6.4,
    maxTelegraph: 3.0,
    modelPath: 'assets/models/boss_chiyan.glb',
    scale: 1.32,
  },
};

export function createDefaultModifiers(): RunModifiers {
  return {
    atkMult: 1.0,
    skillChargeMult: 1.0,
    fireDmgMult: 1.0,
    burnDmgBonus: 0,
    burnExplosionOnMax: false,
    pierceDmgMult: 1.0,
    pierceSplitArrows: 0,
    pierceArmorBreak: false,
    frostDmgMult: 1.0,
    freezeDurationBonus: 0,
    frostShatterBonus: 0,
    lightningDmgMult: 1.0,
    lightningBounces: 4,
    shockVulnerability: 0.28,
    spiritChargeMult: 1.0,
    ultHealMult: 1.0,
    ultRefundPct: 0,
    ultDurationBonus: 0,
    comboMultBonus: 0,
    greenHealOnSkill: 0,
    specialSpawnBonus: 0,
    goldMult: 1.0,
    troopAtkMult: 1.0,
    troopHpMult: 1.0,
  };
}

export const UPGRADE_POOL: UpgradeDef[] = [
  // 炎陨爆发流 (Fire Skill)
  {
    id: 'fire_ember_arrow',
    name: '赤羽火雨',
    build: 'fire',
    rarity: '普通',
    trigger: '释放烈焰技【炎陨箭雨】时',
    desc: '炎陨箭雨伤害提升 35%，每次灼烧跳伤额外 +5 点。',
    apply: (m) => {
      m.fireDmgMult += 0.35;
      m.burnDmgBonus += 5;
    },
  },
  {
    id: 'fire_wildfire',
    name: '燎原烈火',
    build: 'fire',
    rarity: '稀有',
    trigger: '消除红色烈焰宝石时',
    desc: '全英雄技能充能速度提高 20%，每层灼烧伤害额外提高 8 点。',
    apply: (m) => {
      m.skillChargeMult += 0.2;
      m.burnDmgBonus += 8;
    },
  },
  {
    id: 'fire_detonate',
    name: '火核爆裂',
    build: 'fire',
    rarity: '史诗',
    trigger: '目标灼烧达到 4 层时',
    desc: '引爆全部灼烧层数造成高额火焰范围爆炸，烈焰技伤害 +25%。',
    apply: (m) => {
      m.burnExplosionOnMax = true;
      m.fireDmgMult += 0.25;
    },
  },
  {
    id: 'fire_combo_blaze',
    name: '连消炽魂',
    build: 'fire',
    rarity: '稀有',
    trigger: '触发 2 连消及以上时',
    desc: '连击充能加成提高 18%，烈焰技伤害提高 25%。',
    apply: (m) => {
      m.comboMultBonus += 0.18;
      m.fireDmgMult += 0.25;
    },
  },

  // 穿云破盾流 (Pierce Skill)
  {
    id: 'pierce_wind_arrow',
    name: '疾风穿云',
    build: 'pierce',
    rarity: '普通',
    trigger: '释放穿林技【千羽穿云】时',
    desc: '穿林技伤害提高 35%，破盾效率大幅提升。',
    apply: (m) => {
      m.pierceDmgMult += 0.35;
    },
  },
  {
    id: 'pierce_split',
    name: '裂羽追击',
    build: 'pierce',
    rarity: '史诗',
    trigger: '释放【千羽穿云】后',
    desc: '额外射出 2 支追踪穿云羽箭打击其余敌人，穿林伤害 +20%。',
    apply: (m) => {
      m.pierceSplitArrows += 2;
      m.pierceDmgMult += 0.2;
    },
  },
  {
    id: 'pierce_sunder',
    name: '破甲重镞',
    build: 'pierce',
    rarity: '稀有',
    trigger: '【千羽穿云】命中时',
    desc: '破甲持续期间目标全伤害提升至 35%，英雄与技能基础攻击 +15%。',
    apply: (m) => {
      m.pierceArmorBreak = true;
      m.atkMult += 0.15;
    },
  },
  {
    id: 'pierce_vitality',
    name: '林息回春',
    build: 'pierce',
    rarity: '普通',
    trigger: '每次释放【千羽穿云】时',
    desc: '石弦回复 24 点生命并治疗山门兵种，全攻击力提高 12%。',
    apply: (m) => {
      m.greenHealOnSkill += 24;
      m.atkMult += 0.12;
    },
  },

  // 玄冰控制流 (Frost Skill)
  {
    id: 'frost_chill',
    name: '凝冰聚能',
    build: 'frost',
    rarity: '普通',
    trigger: '消除宝石充能技能时',
    desc: '英雄技能充能速度提高 25%，寒霜技伤害提升 25%。',
    apply: (m) => {
      m.skillChargeMult += 0.25;
      m.frostDmgMult += 0.25;
    },
  },
  {
    id: 'frost_glacier',
    name: '极寒永冻',
    build: 'frost',
    rarity: '稀有',
    trigger: '释放寒霜技【玄冰封界】时',
    desc: '冻结持续时间延长 1.6 秒，寒霜技范围伤害提高 25%。',
    apply: (m) => {
      m.freezeDurationBonus += 1.6;
      m.frostDmgMult += 0.25;
    },
  },
  {
    id: 'frost_shatter',
    name: '碎冰破敌',
    build: 'frost',
    rarity: '史诗',
    trigger: '攻击处于冻结状态的敌人',
    desc: '对冻结目标造成额外 55% 碎冰暴击伤害（兵种普攻同样生效）！',
    apply: (m) => {
      m.frostShatterBonus += 0.55;
    },
  },
  {
    id: 'frost_ward',
    name: '玄冰符印',
    build: 'frost',
    rarity: '普通',
    trigger: '触发特殊棋子时',
    desc: '特殊棋子带来的技能充能提高 35%，寒霜伤害提高 20%。',
    apply: (m) => {
      m.specialSpawnBonus += 0.35;
      m.frostDmgMult += 0.2;
    },
  },

  // 神雷连锁流 (Lightning Skill)
  {
    id: 'lightning_arc',
    name: '九霄神雷',
    build: 'lightning',
    rarity: '普通',
    trigger: '释放雷霆技【九霄神雷】时',
    desc: '天雷额外弹射 +2 个目标，雷霆技伤害提高 25%。',
    apply: (m) => {
      m.lightningBounces += 2;
      m.lightningDmgMult += 0.25;
    },
  },
  {
    id: 'lightning_shock',
    name: '高压感电',
    build: 'lightning',
    rarity: '稀有',
    trigger: '天雷命中敌人后',
    desc: '感电增伤额外提升 30%，令后续落雷威力倍增。',
    apply: (m) => {
      m.shockVulnerability += 0.3;
      m.lightningDmgMult += 0.2;
    },
  },
  {
    id: 'lightning_tempest',
    name: '雷暴连携',
    build: 'lightning',
    rarity: '史诗',
    trigger: '发生连锁消除时',
    desc: '连击充能倍率大幅提升 22%，雷霆弹射次数 +2。',
    apply: (m) => {
      m.comboMultBonus += 0.22;
      m.lightningBounces += 2;
    },
  },
  {
    id: 'lightning_swift',
    name: '奔雷急弦',
    build: 'lightning',
    rarity: '普通',
    trigger: '英雄普攻与技能命中时',
    desc: '石弦基础攻击力提升 20%，雷霆技伤害提高 15%。',
    apply: (m) => {
      m.atkMult += 0.2;
      m.lightningDmgMult += 0.15;
    },
  },

  // 守门军团 & 灵能奥义流 (Spirit + Garrison)
  {
    id: 'spirit_focus',
    name: '山门军饷',
    build: 'spirit',
    rarity: '普通',
    trigger: '击杀敌军与全军作战时',
    desc: '击杀获得金币 +45%，全部驻守兵种攻击力提升 25%！',
    apply: (m) => {
      m.goldMult += 0.45;
      m.troopAtkMult += 0.25;
    },
  },
  {
    id: 'spirit_iron_wall',
    name: '铜墙铁壁',
    build: 'spirit',
    rarity: '稀有',
    trigger: '山门兵种驻守迎敌时',
    desc: '全部驻守兵种生命上限 +45%，攻击力 +20%！',
    apply: (m) => {
      m.troopHpMult += 0.45;
      m.troopAtkMult += 0.2;
    },
  },
  {
    id: 'spirit_mend',
    name: '守山生息',
    build: 'spirit',
    rarity: '稀有',
    trigger: '施放奥义【守山之志】时',
    desc: '奥义治疗量提升 60%，强化状态持续延长 3 秒，奥义充能 +30%。',
    apply: (m) => {
      m.ultHealMult += 0.6;
      m.ultDurationBonus += 3.0;
      m.spiritChargeMult += 0.3;
    },
  },
  {
    id: 'spirit_echo',
    name: '灵核回响',
    build: 'spirit',
    rarity: '史诗',
    trigger: '施放奥义后',
    desc: '返还 35% 奥义能量，且全英雄技能充能速度额外提高 25%！',
    apply: (m) => {
      m.ultRefundPct += 0.35;
      m.skillChargeMult += 0.25;
    },
  },
];

// Chapter 1: 山门危机 (5-step branching campaign)
export const CHAPTER_NODES: Record<number, StageNode> = {
  0: {
    id: 0,
    name: '山门前哨',
    sceneTag: '第一节点 · 普通遭遇',
    kind: 'normal',
    description: '山贼先锋逼近云岭山门！山门守军自动御敌，消除宝石为石弦技能充能！',
    waves: [
      {
        entries: [
          { type: 'bandit', lane: 1, delay: 0.2 },
          { type: 'bandit', lane: 3, delay: 0.5 },
          { type: 'wolf', lane: 2, delay: 1.1 },
        ],
      },
      {
        entries: [
          { type: 'bandit', lane: 0, delay: 0.2 },
          { type: 'archer', lane: 4, delay: 0.7 },
          { type: 'wolf', lane: 2, delay: 1.2 },
          { type: 'bandit', lane: 3, delay: 1.6 },
        ],
      },
    ],
    nextIds: [1],
  },
  1: {
    id: 1,
    name: '山道伏击',
    sceneTag: '第二节点 · 妖兽群袭',
    kind: 'normal',
    description: '妖狼与山贼弓手沿山道包抄而来，记得用杀怪金币升级山门兵种！',
    waves: [
      {
        entries: [
          { type: 'wolf', lane: 1, delay: 0.2 },
          { type: 'wolf', lane: 3, delay: 0.5 },
          { type: 'archer', lane: 0, delay: 0.9 },
          { type: 'bandit', lane: 2, delay: 1.3 },
        ],
      },
      {
        entries: [
          { type: 'heavy', lane: 2, delay: 0.2 },
          { type: 'archer', lane: 1, delay: 0.6 },
          { type: 'archer', lane: 3, delay: 0.9 },
          { type: 'wolf', lane: 4, delay: 1.5 },
        ],
      },
    ],
    nextIds: [2, 3],
  },
  2: {
    id: 2,
    name: '竹林岔路',
    sceneTag: '第三节点 · 休整路线',
    kind: 'camp',
    description: '穿过翠竹林泉可回复 35% 生命并重整守军，敌势较缓。',
    healOnEnter: 0.35,
    waves: [
      {
        entries: [
          { type: 'bandit', lane: 1, delay: 0.2 },
          { type: 'wolf', lane: 2, delay: 0.5 },
          { type: 'archer', lane: 3, delay: 0.9 },
        ],
      },
      {
        entries: [
          { type: 'wolf', lane: 0, delay: 0.2 },
          { type: 'wolf', lane: 4, delay: 0.5 },
          { type: 'heavy', lane: 2, delay: 0.9 },
        ],
      },
    ],
    nextIds: [4],
  },
  3: {
    id: 3,
    name: '旧烽火台',
    sceneTag: '第三节点 · 精英强敌',
    kind: 'elite',
    description: '重甲精英率队镇守烽火台！高风险挑战，胜利后基础攻击与军饷收益可观。',
    waves: [
      {
        entries: [
          { type: 'heavy', lane: 2, delay: 0.2, isElite: true },
          { type: 'archer', lane: 0, delay: 0.6 },
          { type: 'archer', lane: 4, delay: 0.9 },
        ],
      },
      {
        entries: [
          { type: 'heavy', lane: 1, delay: 0.2 },
          { type: 'heavy', lane: 3, delay: 0.5, isElite: true },
          { type: 'wolf', lane: 2, delay: 1.0 },
          { type: 'bandit', lane: 0, delay: 1.4 },
        ],
      },
    ],
    nextIds: [4],
  },
  4: {
    id: 4,
    name: '赤岩营地',
    sceneTag: '最终决战 · 章节首领',
    kind: 'boss',
    description: '赤岩将军亲自坐镇寨门！蓄力期间用【千羽穿云】破盾或【玄冰封界】冻结打断！',
    healOnEnter: 0.25,
    waves: [
      {
        entries: [
          { type: 'bandit', lane: 1, delay: 0.2 },
          { type: 'archer', lane: 3, delay: 0.5 },
          { type: 'wolf', lane: 0, delay: 0.9 },
          { type: 'heavy', lane: 2, delay: 1.3 },
        ],
      },
      {
        entries: [
          { type: 'boss', lane: 2, delay: 0.2 },
          { type: 'archer', lane: 0, delay: 1.0 },
          { type: 'bandit', lane: 4, delay: 1.4 },
        ],
      },
    ],
    nextIds: [],
  },
};
