import { SkillId } from './types';

export interface ActiveSkillConfig {
  id: SkillId;
  hotkey: string;
  name: string;
  shortName: string;
  cost: number;
  cooldownSec: number;
  durationSec: number;
  color: number;
  hex: string;
  iconImg: string;
  desc: string;
}

export interface PassiveSkillConfig {
  id: 'beacon_resonance';
  name: string;
  iconImg: string;
  desc: string;
}

export const AYDAN_PASSIVE: PassiveSkillConfig = {
  id: 'beacon_resonance',
  name: '灯火共鸣',
  iconImg: 'assets/icons/skill_passive.png',
  desc: '每活跃 1 枚折射镜片全光路伤害 +6%；击退影兽回复 6 光能，共鸣/破防回复更多光能',
};

export const AYDAN_SKILLS: ReadonlyArray<ActiveSkillConfig> = [
  {
    id: 'overdrive',
    hotkey: '1',
    name: '光束过载',
    shortName: '过载',
    cost: 30,
    cooldownSec: 12,
    durationSec: 5.0,
    color: 0xffd564,
    hex: '#ffd564',
    iconImg: 'assets/icons/skill_overdrive.png',
    desc: '5秒内全光束化作炽金圣光，伤害提升至 220% 并灼烧路径影兽',
  },
  {
    id: 'pulse',
    hotkey: '2',
    name: '折射脉冲',
    shortName: '脉冲',
    cost: 40,
    cooldownSec: 14,
    durationSec: 0,
    color: 0x6ee7ff,
    hex: '#6ee7ff',
    iconImg: 'assets/icons/skill_pulse.png',
    desc: '从灯塔与所有点亮镜片释放冲击波，净化暗影潮雾 8 秒并重创附近敌人',
  },
  {
    id: 'shield',
    hotkey: '3',
    name: '圣光护盾',
    shortName: '护盾',
    cost: 45,
    cooldownSec: 16,
    durationSec: 8.0,
    color: 0xa6f7b8,
    hex: '#a6f7b8',
    iconImg: 'assets/icons/skill_shield.png',
    desc: '恢复 1 点灯塔耐久（满血得护盾），并展开 8 秒金辉结界冻结近身影兽',
  },
];
