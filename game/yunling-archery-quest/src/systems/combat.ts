import * as THREE from 'three';
import {
  CHAPTER_NODES,
  ELEMENTS,
  ENEMY_ARCHETYPES,
  GEM_COLORS,
  TROOP_ARCHETYPES,
  TROOP_TYPES,
  UPGRADE_POOL,
  createDefaultModifiers,
  getTroopUpgradeCost,
} from '../data/content';
import {
  EnemyState,
  GemColor,
  HeroSkillState,
  MatchResolution,
  RunModifiers,
  StageNode,
  TroopSquadState,
  TroopType,
  UpgradeDef,
  WaveEntry,
} from '../types';
import { AudioSystem } from './audio';
import { Battlefield3D, HERO_POS, LANE_X, getTroopAnchorPos } from './battlefield3d';

export interface CombatCallbacks {
  onHudUpdate: () => void;
  onOfferUpgrades: (choices: UpgradeDef[]) => void;
  onOfferRoute: (nextNodes: StageNode[]) => void;
  onGameOver: (victory: boolean) => void;
  onBanner: (text: string | null) => void;
}

export class CombatSystem {
  private bf: Battlefield3D;
  private audio: AudioSystem;
  private cb: CombatCallbacks;

  public heroHp = 320;
  public heroMaxHp = 320;
  public baseAtk = 22;
  public gold = 25;
  public totalGoldEarned = 25;

  public ultEnergy = 0;
  public ultActiveTimer = 0;

  public score = 0;
  public maxCombo = 1;
  public currentCombo = 1;

  public nodeId = 0;
  public nodesCleared = 0;
  public totalNodes = 5;
  public waveIndex = 0;

  public modifiers: RunModifiers = createDefaultModifiers();
  public activeUpgrades: UpgradeDef[] = [];
  public enemies: EnemyState[] = [];
  public focusEnemyId: number | null = null;

  public skills: Record<GemColor, HeroSkillState>;
  public troops: Record<TroopType, TroopSquadState>;

  private heroAutoTimer = 0.8;
  private pendingSpawns: { entry: WaveEntry; timer: number }[] = [];
  private nextEnemyId = 1;
  private waveClearDelay = 0;
  private nodeTransitioning = false;
  private bannerTimer = 0;

  constructor(bf: Battlefield3D, audio: AudioSystem, cb: CombatCallbacks) {
    this.bf = bf;
    this.audio = audio;
    this.cb = cb;
    this.skills = this.createInitialSkills();
    this.troops = this.createInitialTroops();
  }

  private createInitialSkills(): Record<GemColor, HeroSkillState> {
    const out = {} as Record<GemColor, HeroSkillState>;
    for (const c of GEM_COLORS) {
      out[c] = {
        id: c,
        name: ELEMENTS[c].skillName,
        energy: 0,
        maxEnergy: 100,
        ready: false,
        casts: 0,
        flashTimer: 0,
      };
    }
    return out;
  }

  private createInitialTroops(): Record<TroopType, TroopSquadState> {
    const out = {} as Record<TroopType, TroopSquadState>;
    for (const t of TROOP_TYPES) {
      const arch = TROOP_ARCHETYPES[t];
      out[t] = {
        type: t,
        name: arch.name,
        roleLabel: arch.roleLabel,
        level: 1,
        maxLevel: arch.maxLevel,
        hp: arch.baseHp,
        maxHp: arch.baseHp,
        atk: arch.baseAtk,
        attackCooldown: 0.4 + Math.random() * 0.4,
        maxAttackCooldown: arch.baseCooldown,
        squadSize: 1,
        respawnTimer: 0,
        attackAnim: 0,
        hitFlash: 0,
      };
    }
    return out;
  }

  public getTroopList(): TroopSquadState[] {
    return TROOP_TYPES.map((t) => this.troops[t]);
  }

  private showBanner(text: string | null, duration = 2.0): void {
    this.cb.onBanner(text);
    this.bannerTimer = text ? duration : 0;
  }

  public startNewRun(): void {
    this.heroMaxHp = 320;
    this.heroHp = 320;
    this.baseAtk = 22;
    this.gold = 25;
    this.totalGoldEarned = 25;
    this.ultEnergy = 0;
    this.ultActiveTimer = 0;
    this.score = 0;
    this.maxCombo = 1;
    this.currentCombo = 1;
    this.nodeId = 0;
    this.nodesCleared = 0;
    this.modifiers = createDefaultModifiers();
    this.activeUpgrades = [];
    this.enemies = [];
    this.pendingSpawns = [];
    this.focusEnemyId = null;
    this.nodeTransitioning = false;
    this.heroAutoTimer = 0.8;
    this.skills = this.createInitialSkills();
    this.troops = this.createInitialTroops();
    this.enterNode(0);
  }

  public getCurrentNode(): StageNode {
    return CHAPTER_NODES[this.nodeId] ?? CHAPTER_NODES[0];
  }

  public enterNode(nodeId: number): void {
    this.nodeId = nodeId;
    this.waveIndex = 0;
    this.enemies = [];
    this.pendingSpawns = [];
    this.focusEnemyId = null;
    this.nodeTransitioning = false;
    const node = this.getCurrentNode();
    if (node.healOnEnter) {
      const healAmt = Math.round(this.heroMaxHp * node.healOnEnter);
      this.healHero(healAmt);
      this.healAllTroops(0.6);
    } else {
      // Rally/restore 35% troop HP between stages
      this.healAllTroops(0.35);
    }
    this.showBanner(
      node.kind === 'boss' ? '首领降临：赤岩将军！快充能技能破盾！' : `${node.name} · ${node.sceneTag}`,
      1.9
    );
    this.startWave(0);
    this.cb.onHudUpdate();
  }

  private startWave(index: number): void {
    const node = this.getCurrentNode();
    this.waveIndex = index;
    const wave = node.waves[index];
    if (!wave) return;
    this.pendingSpawns = wave.entries.map((entry) => ({ entry, timer: entry.delay }));
    this.cb.onHudUpdate();
  }

  private spawnEnemy(entry: WaveEntry): void {
    const arch = ENEMY_ARCHETYPES[entry.type];
    const scaleMult = 1 + this.nodesCleared * 0.16 + (entry.isElite ? 0.55 : 0);
    const maxHp = Math.round(arch.maxHp * scaleMult);
    const maxShield = Math.round(arch.shield * (entry.isElite ? 1.4 : 1));
    const zStart = -3.8 - (entry.lane % 2) * 0.75 - Math.random() * 0.2;
    const x = LANE_X[Math.max(0, Math.min(LANE_X.length - 1, entry.lane))];
    const goldReward = Math.round(arch.goldReward * (entry.isElite ? 2.0 : 1.0));
    const e: EnemyState = {
      id: this.nextEnemyId++,
      type: entry.type,
      name: entry.isElite ? `精英${arch.name}` : arch.name,
      lane: entry.lane,
      row: 0,
      x,
      z: zStart,
      targetZ: zStart,
      hp: maxHp,
      maxHp,
      shield: maxShield,
      maxShield,
      atk: Math.round(arch.atk * (1 + this.nodesCleared * 0.1) * (entry.isElite ? 1.25 : 1)),
      goldReward,
      moveCooldown: arch.moveCooldown * 0.72,
      maxMoveCooldown: arch.moveCooldown,
      attackTelegraph: arch.maxTelegraph,
      maxTelegraph: arch.maxTelegraph,
      burnStacks: 0,
      burnTimer: 0,
      frostStacks: 0,
      freezeTimer: 0,
      shockTimer: 0,
      armorBreakTimer: 0,
      hitFlash: 0,
      isElite: Boolean(entry.isElite),
      isBoss: entry.type === 'boss',
      bossPhase: 1,
      bossCharging: 0,
      bossMaxCharge: 8.5,
      breachAnim: 0,
    };
    this.enemies.push(e);
    if (this.focusEnemyId === null) {
      this.pickDefaultTarget();
    }
  }

  public setFocusTarget(enemyId: number): void {
    if (this.enemies.some((e) => e.id === enemyId && e.hp > 0)) {
      this.focusEnemyId = enemyId;
      this.audio.playClick();
      this.cb.onHudUpdate();
    }
  }

  private pickDefaultTarget(): EnemyState | null {
    const alive = this.enemies.filter((e) => e.hp > 0);
    if (alive.length === 0) {
      this.focusEnemyId = null;
      return null;
    }
    if (this.focusEnemyId !== null) {
      const focused = alive.find((e) => e.id === this.focusEnemyId);
      if (focused) return focused;
    }
    alive.sort((a, b) => {
      if (a.bossCharging > 0 && b.bossCharging <= 0) return -1;
      if (b.bossCharging > 0 && a.bossCharging <= 0) return 1;
      return b.z - a.z;
    });
    this.focusEnemyId = alive[0].id;
    return alive[0];
  }

  public healHero(amount: number): void {
    const prev = this.heroHp;
    this.heroHp = Math.min(this.heroMaxHp, this.heroHp + amount);
    const actual = Math.round(this.heroHp - prev);
    if (actual > 0) {
      this.bf.spawnFloatingText(HERO_POS, `+${actual} 生命`, '#5eff92', 1.12);
    }
    this.cb.onHudUpdate();
  }

  public healAllTroops(pct: number): void {
    for (const t of TROOP_TYPES) {
      const tr = this.troops[t];
      const wasDown = tr.hp <= 0;
      const heal = Math.round(tr.maxHp * pct);
      tr.hp = Math.min(tr.maxHp, tr.hp + heal);
      if (wasDown && tr.hp > 0) {
        tr.respawnTimer = 0;
        this.bf.spawnFloatingText(getTroopAnchorPos(t), `${tr.name}重振!`, '#8effb2', 1.0);
      }
    }
  }

  public canCastUltimate(): boolean {
    return this.ultEnergy >= 100 && this.heroHp > 0;
  }

  public castUltimate(): boolean {
    if (!this.canCastUltimate()) return false;
    this.ultEnergy = Math.round(100 * this.modifiers.ultRefundPct);
    this.skills.spirit.energy = this.ultEnergy;
    this.skills.spirit.ready = this.ultEnergy >= 100;
    this.skills.spirit.casts++;
    this.skills.spirit.flashTimer = 0.7;

    this.ultActiveTimer = 7.5 + this.modifiers.ultDurationBonus;
    this.audio.playUltimate();
    this.bf.triggerShake(0.2, 0.28);
    this.bf.triggerSkillVFX('spirit', HERO_POS);

    const healAmt = Math.round(this.heroMaxHp * 0.3 * this.modifiers.ultHealMult);
    this.healHero(healAmt);
    this.healAllTroops(0.5);
    this.bf.spawnFloatingText(HERO_POS, '奥义·守山之志!', '#f0a6ff', 1.35);

    const targets = this.enemies.filter((e) => e.hp > 0);
    for (const t of targets) {
      const dmg = Math.round(this.baseAtk * 1.95 * this.modifiers.atkMult);
      const pos = new THREE.Vector3(t.x, 0, t.z);
      this.bf.triggerHeroShoot(pos, 'spirit', true, () => {
        this.damageEnemy(t, dmg, 'spirit', false);
      });
    }
    this.cb.onHudUpdate();
    return true;
  }

  /**
   * Match-3 ONLY affects Hero Skills: charges the corresponding elemental Hero Skills
   * and immediately triggers any skill that reaches 100% energy (when targets exist).
   */
  public resolveMatch(res: MatchResolution): void {
    if (this.heroHp <= 0 || this.nodeTransitioning) return;

    this.currentCombo = res.combo;
    if (res.combo > this.maxCombo) this.maxCombo = res.combo;

    const comboMult = 1 + (res.combo - 1) * (0.28 + this.modifiers.comboMultBonus);
    const specialBonus =
      res.specialTriggers.length > 0
        ? 1 + (0.3 + this.modifiers.specialSpawnBonus) * res.specialTriggers.length
        : 1.0;

    this.score += Math.round(res.totalCleared * 15 * comboMult * specialBonus);

    // Charge Hero Skills per matched gem color (NO basic arrow attacks fired by match-3)
    for (const color of GEM_COLORS) {
      const count = res.colorCounts[color];
      if (count <= 0) continue;
      const skill = this.skills[color];
      if (color === 'spirit') {
        const gain = count * 13 * this.modifiers.spiritChargeMult * comboMult * specialBonus;
        this.ultEnergy = Math.min(100, this.ultEnergy + gain);
        skill.energy = this.ultEnergy;
        skill.ready = this.ultEnergy >= 100;
      } else {
        const gain = count * 12.5 * this.modifiers.skillChargeMult * comboMult * specialBonus;
        skill.energy = Math.min(180, skill.energy + gain);
        skill.ready = skill.energy >= 100;
      }
    }

    // Small global trickle toward Ultimate from any match
    const globalUltTrickle = res.totalCleared * 2.2 * this.modifiers.spiritChargeMult;
    this.ultEnergy = Math.min(100, this.ultEnergy + globalUltTrickle);
    this.skills.spirit.energy = this.ultEnergy;
    this.skills.spirit.ready = this.ultEnergy >= 100;

    // Trigger any elemental skill that hit >= 100% if enemies are alive
    const hasEnemies = this.enemies.some((e) => e.hp > 0);
    if (hasEnemies) {
      this.tryTriggerReadyElementalSkills();
    }

    this.cb.onHudUpdate();
  }

  private tryTriggerReadyElementalSkills(): void {
    const elemSkills: GemColor[] = ['fire', 'pierce', 'frost', 'lightning'];
    for (const c of elemSkills) {
      if (this.skills[c].energy >= 100 && this.enemies.some((e) => e.hp > 0)) {
        this.castHeroSkill(c);
      }
    }
  }

  public castHeroSkill(color: GemColor): boolean {
    if (color === 'spirit') return this.castUltimate();
    const skill = this.skills[color];
    if (skill.energy < 100 || this.heroHp <= 0) return false;
    const target = this.pickDefaultTarget();
    if (!target) return false;

    skill.energy = Math.max(0, skill.energy - 100);
    skill.ready = skill.energy >= 100;
    skill.casts++;
    skill.flashTimer = 0.65;

    const ultBonus = this.ultActiveTimer > 0 ? 1.45 : 1.0;
    const tPos = new THREE.Vector3(target.x, 0, target.z);

    if (color === 'fire') {
      // 烈焰技【炎陨箭雨】: High AoE fire explosion + 3 Burn stacks
      const dmg = Math.round(this.baseAtk * 3.1 * this.modifiers.atkMult * this.modifiers.fireDmgMult * ultBonus);
      this.audio.playBowShoot();
      this.bf.spawnFloatingText(HERO_POS, '技能·炎陨箭雨!', '#ff9640', 1.25);
      this.bf.triggerHeroShoot(tPos, 'fire', true, () => {
        this.audio.playElementHit('fire');
        this.bf.triggerSkillVFX('fire', tPos);
        this.bf.triggerShake(0.18, 0.22);
        const splashTargets = this.enemies.filter((e) => e.hp > 0 && Math.abs(e.lane - target.lane) <= 1 && Math.abs(e.z - target.z) <= 2.2);
        const hitList = splashTargets.length > 0 ? splashTargets : [target];
        for (const e of hitList) {
          const factor = e.id === target.id ? 1.0 : 0.72;
          this.damageEnemy(e, Math.round(dmg * factor), 'fire', false);
          if (e.hp > 0) {
            e.burnStacks += 3;
            e.burnTimer = 0.9;
            if (this.modifiers.burnExplosionOnMax && e.burnStacks >= 4) {
              e.burnStacks = 0;
              const boomDmg = Math.round(this.baseAtk * 2.8 * this.modifiers.fireDmgMult);
              this.bf.spawnFloatingText(new THREE.Vector3(e.x, 0, e.z), '火核爆裂!', '#ff7738', 1.25);
              for (const other of this.enemies) {
                if (other.hp > 0 && Math.abs(other.lane - e.lane) <= 1) {
                  this.damageEnemy(other, boomDmg, 'fire', true);
                }
              }
            }
          }
        }
      });
    } else if (color === 'pierce') {
      // 穿林技【千羽穿云】: Pierces target lane + adjacent lanes, breaks armor & shields
      if (this.modifiers.greenHealOnSkill > 0) {
        this.healHero(this.modifiers.greenHealOnSkill);
        this.healAllTroops(0.18);
      }
      const dmg = Math.round(this.baseAtk * 2.85 * this.modifiers.atkMult * this.modifiers.pierceDmgMult * ultBonus);
      const laneSet = new Set([target.lane, Math.max(0, target.lane - 1), Math.min(4, target.lane + 1)]);
      const farPos = new THREE.Vector3(LANE_X[target.lane], 0, -7.2);
      this.audio.playBowShoot();
      this.bf.spawnFloatingText(HERO_POS, '技能·千羽穿云!', '#7ef5a6', 1.25);
      this.bf.triggerHeroShoot(farPos, 'pierce', true, () => {
        this.audio.playElementHit('pierce');
        this.bf.triggerSkillVFX('pierce', tPos);
        for (const e of this.enemies) {
          if (e.hp > 0 && laneSet.has(e.lane)) {
            e.armorBreakTimer = this.modifiers.pierceArmorBreak ? 6.5 : 5.0;
            const factor = e.lane === target.lane ? 1.0 : 0.72;
            this.damageEnemy(e, Math.round(dmg * factor), 'pierce', false, true);
          }
        }
        if (this.modifiers.pierceSplitArrows > 0) {
          const others = this.enemies.filter((e) => e.hp > 0 && e.id !== target.id).slice(0, this.modifiers.pierceSplitArrows);
          for (const oe of others) {
            this.damageEnemy(oe, Math.round(dmg * 0.55), 'pierce', false, true);
          }
        }
      });
    } else if (color === 'frost') {
      // 寒霜技【玄冰封界】: Instant AoE Frost Nova + Freeze all nearby foes
      const dmg = Math.round(this.baseAtk * 2.4 * this.modifiers.atkMult * this.modifiers.frostDmgMult * ultBonus);
      this.audio.playBowShoot();
      this.bf.spawnFloatingText(HERO_POS, '技能·玄冰封界!', '#8ee6ff', 1.25);
      this.bf.triggerHeroShoot(tPos, 'frost', true, () => {
        this.audio.playElementHit('frost');
        this.bf.triggerSkillVFX('frost', tPos);
        const freezeDur = 3.0 + this.modifiers.freezeDurationBonus;
        const zoneEnemies = this.enemies.filter(
          (e) => e.hp > 0 && Math.hypot(e.x - target.x, e.z - target.z) <= 2.8
        );
        const hitList = zoneEnemies.length > 0 ? zoneEnemies : [target];
        for (const e of hitList) {
          this.damageEnemy(e, dmg, 'frost', false);
          if (e.hp > 0) {
            e.freezeTimer = Math.max(e.freezeTimer, freezeDur);
            if (e.bossCharging > 0) {
              e.bossCharging = 0;
              this.showBanner('玄冰封界冻结打断了赤岩将军蓄力!', 2.0);
            }
          }
        }
        this.bf.spawnFloatingText(tPos, '玄冰冻结!', '#7ee4ff', 1.2);
      });
    } else if (color === 'lightning') {
      // 雷霆技【九霄神雷】: Sky lightning chain across up to N enemies + Shock
      const dmg = Math.round(this.baseAtk * 2.7 * this.modifiers.atkMult * this.modifiers.lightningDmgMult * ultBonus);
      this.audio.playBowShoot();
      this.bf.spawnFloatingText(HERO_POS, '技能·九霄神雷!', '#fff082', 1.25);
      this.bf.triggerHeroShoot(tPos, 'lightning', false, () => {
        this.audio.playElementHit('lightning');
        this.bf.triggerSkillVFX('lightning', tPos);
        const alive = this.enemies.filter((e) => e.hp > 0);
        if (alive.length === 0) return;
        const chainTargets: EnemyState[] = [target];
        const remaining = alive.filter((e) => e.id !== target.id);
        for (let b = 0; b < this.modifiers.lightningBounces - 1; b++) {
          if (remaining.length > 0) {
            chainTargets.push(remaining[b % remaining.length]);
          } else {
            break;
          }
        }
        const arcPts = chainTargets.map((t) => new THREE.Vector3(t.x, 0, t.z));
        if (arcPts.length >= 2) this.bf.triggerLightningChain(arcPts);

        chainTargets.forEach((ct, idx) => {
          const bounceDmg = Math.round(dmg * Math.pow(0.84, idx));
          this.damageEnemy(ct, bounceDmg, 'lightning', false);
          if (ct.hp > 0) ct.shockTimer = 5.5;
        });
      });
    }

    this.cb.onHudUpdate();
    return true;
  }

  public upgradeTroop(type: TroopType): boolean {
    const troop = this.troops[type];
    if (!troop || troop.level >= troop.maxLevel || this.heroHp <= 0) return false;
    const cost = getTroopUpgradeCost(type, troop.level);
    if (this.gold < cost) {
      this.audio.playInvalid();
      return false;
    }

    this.gold -= cost;
    troop.level++;
    const arch = TROOP_ARCHETYPES[type];
    troop.maxHp = Math.round(arch.baseHp * (1 + (troop.level - 1) * 0.35) * this.modifiers.troopHpMult);
    troop.hp = troop.maxHp; // Full heal / instant revive!
    troop.respawnTimer = 0;
    troop.atk = Math.round(arch.baseAtk * (1 + (troop.level - 1) * 0.32));
    troop.maxAttackCooldown = Math.max(0.75, arch.baseCooldown * Math.pow(0.94, troop.level - 1));
    troop.squadSize = troop.level >= 5 ? 3 : troop.level >= 3 ? 2 : 1;

    this.audio.playTroopUpgrade();
    this.bf.triggerTroopUpgradeVFX(type);
    const label = troop.level === 3 || troop.level === 5 ? `${troop.name} Lv.${troop.level} 增援!` : `${troop.name} Lv.${troop.level}!`;
    this.bf.spawnFloatingText(getTroopAnchorPos(type), label, '#ffd95e', 1.2);
    this.cb.onHudUpdate();
    return true;
  }

  private damageEnemy(
    enemy: EnemyState,
    rawAmount: number,
    elem: GemColor | 'gold',
    isSilent: boolean,
    bonusShieldBreak = false
  ): void {
    if (enemy.hp <= 0) return;
    let dmg = rawAmount;
    if (enemy.armorBreakTimer > 0) dmg = Math.round(dmg * (this.modifiers.pierceArmorBreak ? 1.35 : 1.25));
    if (enemy.shockTimer > 0 && elem === 'lightning') dmg = Math.round(dmg * (1 + this.modifiers.shockVulnerability));
    if (enemy.freezeTimer > 0 && this.modifiers.frostShatterBonus > 0) {
      dmg = Math.round(dmg * (1 + this.modifiers.frostShatterBonus));
    }

    let remaining = dmg;
    if (enemy.shield > 0) {
      const shieldDmg = bonusShieldBreak ? Math.round(remaining * 1.85) : remaining;
      if (shieldDmg >= enemy.shield) {
        const leftover = Math.max(0, Math.round(remaining - enemy.shield / (bonusShieldBreak ? 1.85 : 1)));
        enemy.shield = 0;
        remaining = leftover;
        this.bf.spawnFloatingText(new THREE.Vector3(enemy.x, 0, enemy.z), '破盾!', '#82d8ff', 1.2);
        if (enemy.isBoss && enemy.bossCharging > 0) {
          enemy.bossCharging = 0;
          this.showBanner('成功击碎护盾，打断赤岩将军蓄力!', 2.0);
        }
      } else {
        enemy.shield -= shieldDmg;
        remaining = 0;
      }
    }

    if (remaining > 0) {
      enemy.hp = Math.max(0, enemy.hp - remaining);
      if (!isSilent) {
        const colorMap: Record<GemColor | 'gold', string> = {
          fire: '#ff7d4d',
          pierce: '#70f59b',
          frost: '#73dcff',
          lightning: '#ffe85c',
          spirit: '#e499ff',
          gold: '#ffe48f',
        };
        this.bf.spawnFloatingText(new THREE.Vector3(enemy.x, 0, enemy.z), `-${remaining}`, colorMap[elem], 1.0);
      }
    } else if (!isSilent) {
      this.bf.spawnFloatingText(new THREE.Vector3(enemy.x, 0, enemy.z), `护盾-${dmg}`, '#8bd8ff', 0.9);
    }

    if (enemy.hp <= 0) {
      const goldGain = Math.round(enemy.goldReward * this.modifiers.goldMult);
      this.gold += goldGain;
      this.totalGoldEarned += goldGain;
      this.score += enemy.isBoss ? 800 : enemy.isElite ? 260 : 120;
      this.audio.playCoin();
      this.bf.triggerHitBurst(new THREE.Vector3(enemy.x, 0, enemy.z), elem, enemy.isBoss ? 2.2 : 1.4);
      this.bf.spawnFloatingText(new THREE.Vector3(enemy.x, 0.4, enemy.z), `+${goldGain} 金币`, '#ffd84d', 1.08);
      if (this.focusEnemyId === enemy.id) {
        this.focusEnemyId = null;
        this.pickDefaultTarget();
      }
    }
    this.cb.onHudUpdate();
  }

  public update(dt: number): void {
    if (this.heroHp <= 0 || this.nodeTransitioning) return;

    if (this.bannerTimer > 0) {
      this.bannerTimer -= dt;
      if (this.bannerTimer <= 0) {
        this.bannerTimer = 0;
        this.cb.onBanner(null);
      }
    }

    if (this.ultActiveTimer > 0) {
      this.ultActiveTimer = Math.max(0, this.ultActiveTimer - dt);
    }

    for (const c of GEM_COLORS) {
      if (this.skills[c].flashTimer > 0) {
        this.skills[c].flashTimer = Math.max(0, this.skills[c].flashTimer - dt);
      }
    }

    // Spawn queued wave entries
    for (let i = this.pendingSpawns.length - 1; i >= 0; i--) {
      this.pendingSpawns[i].timer -= dt;
      if (this.pendingSpawns[i].timer <= 0) {
        this.spawnEnemy(this.pendingSpawns[i].entry);
        this.pendingSpawns.splice(i, 1);
      }
    }

    // Trigger any queued 100% hero skill once an enemy spawns
    if (this.enemies.some((e) => e.hp > 0)) {
      this.tryTriggerReadyElementalSkills();
    }

    // Hero Shixian steady basic bow attack (independent of Match-3)
    const aliveEnemies = this.enemies.filter((e) => e.hp > 0);
    if (aliveEnemies.length > 0) {
      this.heroAutoTimer -= dt * (this.ultActiveTimer > 0 ? 1.35 : 1.0);
      if (this.heroAutoTimer <= 0) {
        this.heroAutoTimer = 1.65;
        const target = this.pickDefaultTarget();
        if (target) {
          const basicDmg = Math.round(this.baseAtk * this.modifiers.atkMult * (this.ultActiveTimer > 0 ? 1.3 : 1.0));
          const pos = new THREE.Vector3(target.x, 0, target.z);
          this.audio.playBowShoot();
          this.bf.triggerHeroShoot(pos, 'gold', false, () => {
            this.damageEnemy(target, basicDmg, 'gold', false);
          });
        }
      }
    }

    // Update Garrison Troops (Original gate defenders)
    this.updateTroops(dt, aliveEnemies);

    // Update enemies
    for (const e of this.enemies) {
      if (e.hp <= 0) continue;
      if (e.breachAnim > 0) e.breachAnim = Math.max(0, e.breachAnim - dt * 2.5);
      if (e.shockTimer > 0) e.shockTimer = Math.max(0, e.shockTimer - dt);
      if (e.armorBreakTimer > 0) e.armorBreakTimer = Math.max(0, e.armorBreakTimer - dt);

      if (e.burnStacks > 0) {
        e.burnTimer -= dt;
        if (e.burnTimer <= 0) {
          e.burnTimer = 1.0;
          const burnDmg = e.burnStacks * (7 + this.modifiers.burnDmgBonus);
          this.damageEnemy(e, burnDmg, 'fire', false);
          if (e.hp <= 0) continue;
        }
      }

      if (e.freezeTimer > 0) {
        e.freezeTimer = Math.max(0, e.freezeTimer - dt);
        continue;
      }

      if (e.isBoss) {
        const hpRatio = e.hp / e.maxHp;
        if (e.bossPhase === 1 && hpRatio <= 0.68) {
          e.bossPhase = 2;
          e.shield = 175;
          e.maxShield = 175;
          e.bossCharging = e.bossMaxCharge;
          this.showBanner('赤岩将军举盾蓄力！快用【千羽穿云】破盾或【玄冰封界】打断！', 4.0);
        } else if (e.bossPhase === 2 && hpRatio <= 0.34) {
          e.bossPhase = 3;
          e.maxTelegraph = 2.2;
          this.showBanner('赤岩将军进入狂暴状态！守门兵种稳住防线！', 2.4);
        }

        if (e.bossCharging > 0) {
          e.bossCharging -= dt;
          if (e.bossCharging <= 0) {
            e.bossCharging = 0;
            this.resolveEnemyAttack(e, Math.round(e.atk * 1.55), '赤岩重劈!');
            e.breachAnim = 1.0;
            this.showBanner(null);
          }
        }
      }

      // March forward row by row toward the gate defense line (z = 0.48)
      const outpostZ = 0.48;
      if (e.z < outpostZ) {
        e.moveCooldown -= dt;
        if (e.moveCooldown <= 0) {
          e.moveCooldown = e.maxMoveCooldown;
          e.targetZ = Math.min(outpostZ, e.targetZ + 1.05);
        }
        e.z += (e.targetZ - e.z) * Math.min(1, dt * 4.5);
      }

      const inAttackRange = e.type === 'archer' || e.isBoss || e.z >= 0.32;
      if (inAttackRange) {
        e.attackTelegraph -= dt;
        if (e.attackTelegraph <= 0) {
          e.attackTelegraph = e.maxTelegraph;
          e.breachAnim = 1.0;
          const isBreach = e.z >= 0.32 && e.type !== 'archer';
          const dmg = isBreach ? Math.round(e.atk * 1.15) : e.atk;
          this.resolveEnemyAttack(e, dmg, isBreach ? '攻门!' : undefined);
        }
      }
    }

    // Check wave completion
    const aliveCount = this.enemies.filter((e) => e.hp > 0).length;
    if (aliveCount === 0 && this.pendingSpawns.length === 0) {
      this.waveClearDelay += dt;
      if (this.waveClearDelay >= 0.45) {
        this.waveClearDelay = 0;
        const waveBonus = Math.round(25 * this.modifiers.goldMult);
        this.gold += waveBonus;
        this.totalGoldEarned += waveBonus;
        this.bf.spawnFloatingText(HERO_POS, `波次清剿 +${waveBonus}金币`, '#ffd95e', 1.1);
        const node = this.getCurrentNode();
        if (this.waveIndex + 1 < node.waves.length) {
          this.startWave(this.waveIndex + 1);
        } else {
          this.onNodeCleared();
        }
      }
    } else {
      this.waveClearDelay = 0;
    }
  }

  private updateTroops(dt: number, aliveEnemies: EnemyState[]): void {
    for (const type of TROOP_TYPES) {
      const tr = this.troops[type];
      if (tr.attackAnim > 0) tr.attackAnim = Math.max(0, tr.attackAnim - dt * 4.2);
      if (tr.hitFlash > 0) tr.hitFlash = Math.max(0, tr.hitFlash - dt * 4.0);

      if (tr.hp <= 0) {
        tr.respawnTimer -= dt;
        if (tr.respawnTimer <= 0) {
          tr.hp = Math.round(tr.maxHp * 0.65);
          tr.respawnTimer = 0;
          this.bf.spawnFloatingText(getTroopAnchorPos(type), `${tr.name}归位!`, '#7df2b2', 1.05);
          this.cb.onHudUpdate();
        }
        continue;
      }

      if (aliveEnemies.length === 0) continue;

      tr.attackCooldown -= dt;
      if (tr.attackCooldown <= 0) {
        if (type === 'crossbow') {
          tr.attackCooldown = tr.maxAttackCooldown;
          tr.attackAnim = 1.0;
          const target = this.pickDefaultTarget() ?? aliveEnemies[0];
          const dmgPerBolt = Math.round(tr.atk * this.modifiers.troopAtkMult);
          const start = getTroopAnchorPos('crossbow');
          this.audio.playCrossbow();
          for (let b = 0; b < tr.squadSize; b++) {
            const shotTarget = aliveEnemies[b % aliveEnemies.length] ?? target;
            const offsetStart = new THREE.Vector3(start.x + (b - (tr.squadSize - 1) * 0.5) * 0.6, 0, start.z);
            this.bf.triggerTroopBolt(offsetStart, new THREE.Vector3(shotTarget.x, 0, shotTarget.z), () => {
              this.damageEnemy(shotTarget, dmgPerBolt, 'gold', false);
            });
          }
        } else if (type === 'spearman') {
          const meleeTargets = aliveEnemies.filter((e) => e.z >= -1.45).sort((a, b) => b.z - a.z);
          if (meleeTargets.length > 0) {
            tr.attackCooldown = tr.maxAttackCooldown;
            tr.attackAnim = 1.0;
            this.audio.playSpear();
            const dmg = Math.round(tr.atk * tr.squadSize * this.modifiers.troopAtkMult);
            this.damageEnemy(meleeTargets[0], dmg, 'gold', false);
          } else {
            tr.attackCooldown = 0.25;
          }
        } else if (type === 'shield') {
          const gateTargets = aliveEnemies.filter((e) => e.z >= -0.75).sort((a, b) => b.z - a.z);
          if (gateTargets.length > 0) {
            tr.attackCooldown = tr.maxAttackCooldown;
            tr.attackAnim = 1.0;
            this.audio.playSpear();
            const dmg = Math.round(tr.atk * tr.squadSize * this.modifiers.troopAtkMult);
            for (const gt of gateTargets.slice(0, 2)) {
              this.damageEnemy(gt, dmg, 'gold', false);
              if (gt.hp > 0 && !gt.isBoss) {
                gt.z = Math.max(-1.0, gt.z - 0.28);
                gt.targetZ = Math.min(gt.targetZ, gt.z);
              }
            }
          } else {
            tr.attackCooldown = 0.25;
          }
        }
      }
    }
  }

  private resolveEnemyAttack(enemy: EnemyState, amount: number, label?: string): void {
    const shield = this.troops.shield;
    const spearman = this.troops.spearman;

    // Frontline Garrison intercepts attacks at the gate!
    if (enemy.type === 'archer') {
      if (shield.hp > 0 && Math.random() < 0.7) {
        this.damageTroop(shield, Math.round(amount * 0.75), '格挡');
        return;
      }
      this.dealDamageToHero(amount, label);
      return;
    }

    if (shield.hp > 0) {
      this.damageTroop(shield, Math.round(amount * 0.8), label);
      return;
    }
    if (spearman.hp > 0) {
      this.damageTroop(spearman, amount, label);
      return;
    }

    // All melee garrison downed -> enemy strikes Hero directly!
    this.dealDamageToHero(amount, label ?? '突破!');
  }

  private damageTroop(troop: TroopSquadState, amount: number, label?: string): void {
    if (troop.hp <= 0) return;
    troop.hp = Math.max(0, troop.hp - amount);
    troop.hitFlash = 1.0;
    this.audio.playEnemyAttack();
    const pos = getTroopAnchorPos(troop.type);
    this.bf.spawnFloatingText(pos, `${label ? label + ' ' : ''}-${amount}`, '#ffaa66', 0.95);
    if (troop.hp <= 0) {
      troop.respawnTimer = 8.0;
      this.bf.spawnFloatingText(pos, `${troop.name}撤退休整!`, '#ff6854', 1.1);
    }
    this.cb.onHudUpdate();
  }

  private dealDamageToHero(amount: number, label?: string): void {
    if (this.heroHp <= 0) return;
    this.heroHp = Math.max(0, this.heroHp - amount);
    this.audio.playEnemyAttack();
    this.bf.triggerHeroHurt();
    this.bf.spawnFloatingText(HERO_POS, `${label ? label + ' ' : ''}-${amount}`, '#ff5442', 1.2);
    this.cb.onHudUpdate();

    if (this.heroHp <= 0) {
      this.audio.playDefeat();
      this.cb.onGameOver(false);
    }
  }

  private onNodeCleared(): void {
    this.nodeTransitioning = true;
    this.nodesCleared++;
    this.score += 300;
    const node = this.getCurrentNode();

    if (node.kind === 'elite') {
      this.baseAtk += 5;
      this.gold += 55;
      this.totalGoldEarned += 55;
    }

    if (node.kind === 'boss' || node.nextIds.length === 0) {
      this.audio.playVictory();
      this.cb.onGameOver(true);
      return;
    }

    this.audio.playVictory();
    const ownedIds = new Set(this.activeUpgrades.map((u) => u.id));
    let candidates = UPGRADE_POOL.filter((u) => !ownedIds.has(u.id));
    if (candidates.length < 3) candidates = [...UPGRADE_POOL];

    const shuffled = [...candidates].sort(() => Math.random() - 0.5);
    this.cb.onOfferUpgrades(shuffled.slice(0, 3));
  }

  public applyUpgradeAndAdvance(upg: UpgradeDef): void {
    upg.apply(this.modifiers);
    this.activeUpgrades.push(upg);
    // Sync troop HP/maxHp if troopHpMult changed
    for (const t of TROOP_TYPES) {
      const tr = this.troops[t];
      const arch = TROOP_ARCHETYPES[t];
      const newMax = Math.round(arch.baseHp * (1 + (tr.level - 1) * 0.35) * this.modifiers.troopHpMult);
      if (newMax > tr.maxHp) {
        tr.hp += newMax - tr.maxHp;
        tr.maxHp = newMax;
      }
    }
    const node = this.getCurrentNode();
    if (node.nextIds.length === 1) {
      this.enterNode(node.nextIds[0]);
    } else if (node.nextIds.length > 1) {
      const nextNodes = node.nextIds.map((id) => CHAPTER_NODES[id]).filter(Boolean);
      this.cb.onOfferRoute(nextNodes);
    } else {
      this.cb.onGameOver(true);
    }
  }

  public getActiveBuildsSummary(): Record<string, number> {
    const counts: Record<string, number> = {};
    for (const u of this.activeUpgrades) {
      counts[u.build] = (counts[u.build] || 0) + 1;
    }
    return counts;
  }
}
