import { LensType, UpgradeOption } from './types';

export interface RunUpgradesState {
  beamBaseDps: number;
  maxEnergy: number;
  splitterRetention: number;
  splitterExtraBranches: boolean;
  amplifierBoost: number;
  frostDuration: number;
  burstRadiusCells: number;
  burstDamage: number;
  burstCooldownMult: number;
  pierceShadowTiles: boolean;
  crystalShockwaveBonus: number;
  crystalRadiusCells: number;
  crystalChargeRateMult: number;
  crystalCooldownMult: number;
  nodeScorchDps: number;
  nodeFrostAura: boolean;
  weakPointChargeMult: number;
  // Skill & Messenger synergy upgrades
  maxLightEnergy: number;
  lightEnergyGainMult: number;
  skillCooldownMult: number;
  passivePerLensBonus: number;
  overdriveBonusDuration: number;
  addLensToTray: (type: LensType) => void;
  healLighthouse: (amount: number) => void;
  grantLightEnergy: (amount: number) => void;
  takenIds: Set<string>;
  takenTitles: string[];
}

export function buildUpgradePool(state: RunUpgradesState): UpgradeOption[] {
  const pool: UpgradeOption[] = [
    {
      id: 'add_splitter',
      title: '三重分光镜',
      desc: '获得 1 枚【分光镜】，将一束光一分为三，覆盖多条暗潮航道。',
      tag: '新增镜片',
      tagClass: 'tag-lens',
      rarity: 'rare',
      rarityLabel: '稀有',
      statBadge: '镜片 +1 · 三向分光',
      iconImg: 'assets/icons/lens_splitter.png',
      apply: () => state.addLensToTray('splitter'),
    },
    {
      id: 'add_amplifier',
      title: '炽金增幅镜',
      desc: '获得 1 枚【增幅镜】，穿过此镜的光束伤害直接跃升至 185%！',
      tag: '新增镜片',
      tagClass: 'tag-lens',
      rarity: 'rare',
      rarityLabel: '稀有',
      statBadge: '镜片 +1 · 伤害 185%',
      iconImg: 'assets/icons/lens_amplifier.png',
      apply: () => state.addLensToTray('amplifier'),
    },
    {
      id: 'add_frost',
      title: '潮汐寒冰镜',
      desc: '获得 1 枚【寒冰镜】，折射寒冰光束，减速影兽 55% 并持续冻结！',
      tag: '冰霜流派',
      tagClass: 'tag-frost',
      rarity: 'rare',
      rarityLabel: '稀有',
      statBadge: '镜片 +1 · 冻结控场',
      iconImg: 'assets/icons/lens_frost.png',
      apply: () => state.addLensToTray('frost'),
    },
    {
      id: 'add_burst',
      title: '辉光爆裂镜',
      desc: '获得 1 枚【爆裂镜】，光束命中敌人时引发范围光爆，造成群伤！',
      tag: '爆裂流派',
      tagClass: 'tag-burst',
      rarity: 'rare',
      rarityLabel: '稀有',
      statBadge: '镜片 +1 · 范围光爆',
      iconImg: 'assets/icons/lens_burst.png',
      apply: () => state.addLensToTray('burst'),
    },
    {
      id: 'add_reflector',
      title: '双生反射镜',
      desc: '获得 1 枚【反射镜】且光路折射上限 +1，构筑更长连锁光网。',
      tag: '光路延伸',
      tagClass: 'tag-lens',
      rarity: 'common',
      rarityLabel: '常规',
      statBadge: '镜片 +1 · 折射 +1',
      iconImg: 'assets/icons/upg_twin_mirror.png',
      apply: () => {
        state.addLensToTray('reflector');
        state.maxEnergy += 1;
      },
    },
    {
      id: 'beacon_overcharge',
      title: '灯芯炽燃',
      desc: '灯塔基础光束伤害 +28%，同时修复 2 点灯塔耐久。',
      tag: '灯塔强化',
      tagClass: 'tag-beacon',
      rarity: 'common',
      rarityLabel: '常规',
      statBadge: '光束 +28% · 耐久 +2',
      iconImg: 'assets/icons/upg_flame.png',
      apply: () => {
        state.beamBaseDps *= 1.28;
        state.healLighthouse(2);
      },
    },
    {
      id: 'prism_fivefold',
      title: '五芒分光棱镜',
      desc: '【分光镜】额外增加 2 道侧翼分支（一分为五），并获得 1 枚分光镜！',
      tag: '分光进阶',
      tagClass: 'tag-lens',
      rarity: 'epic',
      rarityLabel: '秘宝',
      statBadge: '五向分光 · 折射 +1',
      iconImg: 'assets/icons/upg_fivefold.png',
      apply: () => {
        state.splitterExtraBranches = true;
        state.maxEnergy += 1;
        state.addLensToTray('splitter');
      },
    },
    {
      id: 'node_scorch_aura',
      title: '炽焰折射节点',
      desc: '所有被光束激活的镜片节点释放灼烧光环，持续炙烤周围 1.2 格内影兽！',
      tag: '灼烧流派',
      tagClass: 'tag-burst',
      rarity: 'rare',
      rarityLabel: '稀有',
      statBadge: '节点光环 · +28 DPS',
      iconImg: 'assets/icons/upg_scorch.png',
      apply: () => {
        state.nodeScorchDps += 28;
      },
    },
    {
      id: 'node_frost_field',
      title: '霜纹折射光环',
      desc: '激活的镜片折射节点自带寒霜力场，使周围 1.3 格内影兽减速并加速冻结！',
      tag: '冰霜流派',
      tagClass: 'tag-frost',
      rarity: 'rare',
      rarityLabel: '稀有',
      statBadge: '节点寒场 · 冰冻 +0.7s',
      iconImg: 'assets/icons/upg_frost.png',
      apply: () => {
        state.nodeFrostAura = true;
        state.frostDuration += 0.7;
      },
    },
    {
      id: 'crystal_harmony',
      title: '晶碑共鸣扩域',
      desc: '环境光晶充能加快 45%、冷却缩短 35%，共鸣爆裂范围扩大至 3.1 格！',
      tag: '共鸣流派',
      tagClass: 'tag-beacon',
      rarity: 'epic',
      rarityLabel: '秘宝',
      statBadge: '充能 +45% · 范围 3.1格',
      iconImg: 'assets/icons/upg_crystal.png',
      apply: () => {
        state.crystalChargeRateMult *= 1.45;
        state.crystalCooldownMult *= 0.65;
        state.crystalRadiusCells = Math.max(state.crystalRadiusCells, 3.1);
        state.crystalShockwaveBonus += 0.35;
      },
    },
    {
      id: 'beacon_rapid_cycle',
      title: '灯塔极速冷却',
      desc: '光束伤害 +22%，光爆与光晶冷却加快 30%，首领弱点充能速度 +35%！',
      tag: '灯塔强化',
      tagClass: 'tag-beacon',
      rarity: 'common',
      rarityLabel: '常规',
      statBadge: '伤害 +22% · 冷却 -30%',
      iconImg: 'assets/icons/upg_hourglass.png',
      apply: () => {
        state.beamBaseDps *= 1.22;
        state.burstCooldownMult *= 0.7;
        state.crystalCooldownMult *= 0.72;
        state.weakPointChargeMult *= 1.35;
      },
    },
    {
      id: 'prism_resonance',
      title: '无损棱镜',
      desc: '光路折射次数上限 +2，【分光镜】所有子光束伤害保留率提升至 100%。',
      tag: '连锁增益',
      tagClass: 'tag-lens',
      rarity: 'epic',
      rarityLabel: '秘宝',
      statBadge: '折射 +2 · 100% 保留',
      iconImg: 'assets/icons/upg_orb.png',
      apply: () => {
        state.maxEnergy += 2;
        state.splitterRetention = 1.0;
      },
    },
    {
      id: 'sunfire_pierce',
      title: '破雾圣光',
      desc: '光束穿透【黑暗潮汐影雾】不再衰减，且【环境光晶】爆裂伤害 +60%。',
      tag: '潮汐克制',
      tagClass: 'tag-beacon',
      rarity: 'epic',
      rarityLabel: '秘宝',
      statBadge: '穿透影雾 · 晶爆 +60%',
      iconImg: 'assets/icons/upg_sun_spear.png',
      apply: () => {
        state.pierceShadowTiles = true;
        state.crystalShockwaveBonus += 0.6;
      },
    },
    {
      id: 'overload_amp',
      title: '超载聚能',
      desc: '【增幅镜】倍率额外 +45%，【爆裂镜】爆炸范围扩大至 1.9 格。',
      tag: '爆裂增幅',
      tagClass: 'tag-burst',
      rarity: 'rare',
      rarityLabel: '稀有',
      statBadge: '增幅 +45% · 爆域 1.9格',
      iconImg: 'assets/icons/upg_overload.png',
      apply: () => {
        state.amplifierBoost += 0.45;
        state.burstRadiusCells = 1.9;
        state.burstDamage += 16;
      },
    },
    {
      id: 'messenger_aegis',
      title: '信使提灯庇护',
      desc: '阿澈主动技能冷却缩短 22%，光能回复效率 +35%，并立即恢复 35 光能！',
      tag: '人物技能',
      tagClass: 'tag-skill',
      rarity: 'rare',
      rarityLabel: '稀有',
      statBadge: '技能冷却 -22% · +35⚡',
      iconImg: 'assets/icons/upg_lantern_shield.png',
      apply: () => {
        state.skillCooldownMult *= 0.78;
        state.lightEnergyGainMult *= 1.35;
        state.grantLightEnergy(35);
      },
    },
    {
      id: 'star_compass_synergy',
      title: '星轨共鸣仪',
      desc: '被动【灯火共鸣】每枚镜片增伤提升至 +10%，光能上限 +25 且【光束过载】延长 2 秒！',
      tag: '人物技能',
      tagClass: 'tag-skill',
      rarity: 'epic',
      rarityLabel: '秘宝',
      statBadge: '每镜 +10% · 过载 +2s',
      iconImg: 'assets/icons/upg_compass.png',
      apply: () => {
        state.passivePerLensBonus = Math.max(state.passivePerLensBonus, 0.1);
        state.maxLightEnergy += 25;
        state.overdriveBonusDuration += 2.0;
        state.grantLightEnergy(25);
      },
    },
  ];

  const oneTimeIds = new Set([
    'prism_resonance',
    'sunfire_pierce',
    'overload_amp',
    'prism_fivefold',
    'node_frost_field',
    'crystal_harmony',
    'star_compass_synergy',
  ]);

  const available = pool.filter((opt) => !oneTimeIds.has(opt.id) || !state.takenIds.has(opt.id));
  const shuffled = [...available].sort(() => Math.random() - 0.5);

  // Wave 1 (after warmup or Wave 1): guarantee at least 2 specialty lenses + 1 different archetype
  const wave1MustHaves = ['add_splitter', 'add_frost', 'add_burst', 'add_amplifier'];
  if (state.takenIds.size === 0) {
    const lensChoices = shuffled.filter((o) => wave1MustHaves.includes(o.id)).slice(0, 2);
    const usedClasses = new Set(lensChoices.map((c) => c.tagClass));
    const third =
      shuffled.find((o) => !lensChoices.includes(o) && !usedClasses.has(o.tagClass)) ??
      shuffled.find((o) => !lensChoices.includes(o));
    return [...lensChoices, ...(third ? [third] : [])].slice(0, 3);
  }

  // Subsequent waves: pick 3 cards prioritizing distinct archetypes (tagClass) for rich variety
  const picks: UpgradeOption[] = [];
  const usedTags = new Set<string>();
  for (const opt of shuffled) {
    if (picks.length >= 3) break;
    if (!usedTags.has(opt.tagClass)) {
      picks.push(opt);
      usedTags.add(opt.tagClass);
    }
  }
  for (const opt of shuffled) {
    if (picks.length >= 3) break;
    if (!picks.includes(opt)) {
      picks.push(opt);
    }
  }
  return picks;
}
