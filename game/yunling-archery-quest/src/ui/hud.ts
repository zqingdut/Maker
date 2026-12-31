import {
  BUILD_LABELS,
  CHAPTER_NODES,
  ELEMENTS,
  GEM_COLORS,
  TROOP_ARCHETYPES,
  TROOP_TYPES,
  getTroopUpgradeCost,
} from '../data/content';
import { AudioSystem } from '../systems/audio';
import { CombatSystem } from '../systems/combat';
import { GemColor, StageNode, TroopType, UpgradeDef } from '../types';

const ELEM_SKILLS: GemColor[] = ['fire', 'pierce', 'frost', 'lightning'];

export class HudController {
  private hudStage = document.getElementById('hud-stage')!;
  private hudGold = document.getElementById('hud-gold')!;
  private hudScore = document.getElementById('hud-score')!;
  private hudHpText = document.getElementById('hud-hp-text')!;
  private hudHpFill = document.getElementById('hud-hp-fill')!;
  private hudBuffLine = document.getElementById('hud-buff-line')!;
  private hudCombo = document.getElementById('hud-combo')!;
  private btnUltimate = document.getElementById('btn-ultimate')!;
  private ultLabel = document.getElementById('ult-label')!;
  private ultFill = document.getElementById('ult-fill')!;
  private battleBanner = document.getElementById('battle-banner')!;
  private skillBar = document.getElementById('skill-bar')!;
  private garrisonBar = document.getElementById('garrison-bar')!;

  private titleScreen = document.getElementById('title-screen')!;
  private titleBest = document.getElementById('title-best')!;
  private upgradeModal = document.getElementById('upgrade-modal')!;
  private upgradeList = document.getElementById('upgrade-list')!;
  private routeModal = document.getElementById('route-modal')!;
  private routeList = document.getElementById('route-list')!;
  private pauseModal = document.getElementById('pause-modal')!;
  private pauseTitle = document.getElementById('pause-title')!;
  private pauseBody = document.getElementById('pause-body')!;
  private endModal = document.getElementById('end-modal')!;
  private endBadge = document.getElementById('end-badge')!;
  private endTitle = document.getElementById('end-title')!;
  private endDesc = document.getElementById('end-desc')!;
  private endStats = document.getElementById('end-stats')!;

  private wingHeroStats = document.getElementById('wing-hero-stats')!;
  private wingElemGuide = document.getElementById('wing-elem-guide')!;
  private wingGoldBadge = document.getElementById('wing-gold-badge')!;
  private wingTroops = document.getElementById('wing-troops')!;
  private wingRouteMap = document.getElementById('wing-route-map')!;
  private wingNodeProgress = document.getElementById('wing-node-progress')!;
  private wingModCount = document.getElementById('wing-mod-count')!;
  private wingModList = document.getElementById('wing-mod-list')!;
  private btnMute = document.getElementById('btn-mute')!;

  private skillSlots = new Map<GemColor, { btn: HTMLButtonElement; pct: HTMLElement; fill: HTMLElement }>();
  private troopButtons = new Map<
    TroopType,
    { btn: HTMLButtonElement; lvEl: HTMLElement; hpEl: HTMLElement; costEl: HTMLElement }
  >();

  private onUpgradeTroop: (type: TroopType) => void;

  constructor(onUpgradeTroop: (type: TroopType) => void, onCastSkill: (color: GemColor) => void) {
    this.onUpgradeTroop = onUpgradeTroop;
    this.buildSkillBar(onCastSkill);
    this.buildGarrisonBar(onUpgradeTroop);
    this.renderElementGuide();
  }

  private buildSkillBar(onCastSkill: (color: GemColor) => void): void {
    this.skillBar.innerHTML = '';
    for (const c of ELEM_SKILLS) {
      const el = ELEMENTS[c];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'skill-slot';
      btn.innerHTML = `
        <div class="skill-top">
          <span style="color:${el.glowHex};">${el.skillShort}</span>
          <span class="skill-pct">0%</span>
        </div>
        <div class="skill-meter">
          <div class="skill-fill" style="width:0%; background:${el.glowHex};"></div>
        </div>
      `;
      btn.addEventListener('click', () => onCastSkill(c));
      this.skillBar.appendChild(btn);
      this.skillSlots.set(c, {
        btn,
        pct: btn.querySelector('.skill-pct') as HTMLElement,
        fill: btn.querySelector('.skill-fill') as HTMLElement,
      });
    }
  }

  private buildGarrisonBar(onUpgradeTroop: (type: TroopType) => void): void {
    this.garrisonBar.innerHTML = '';
    for (const type of TROOP_TYPES) {
      const arch = TROOP_ARCHETYPES[type];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'troop-btn';
      btn.innerHTML = `
        <div class="troop-info">
          <span class="troop-lv">${arch.icon} ${arch.name.replace('山门', '').replace('铁盾', '盾卫')} Lv.1</span>
          <span class="troop-hp" style="font-size:9px; color:#9cecb8;">HP 100%</span>
        </div>
        <span class="troop-cost-pill">💰${arch.baseCost}</span>
      `;
      btn.addEventListener('click', () => onUpgradeTroop(type));
      this.garrisonBar.appendChild(btn);
      this.troopButtons.set(type, {
        btn,
        lvEl: btn.querySelector('.troop-lv') as HTMLElement,
        hpEl: btn.querySelector('.troop-hp') as HTMLElement,
        costEl: btn.querySelector('.troop-cost-pill') as HTMLElement,
      });
    }
  }

  private renderElementGuide(): void {
    this.wingElemGuide.innerHTML = GEM_COLORS.map((c) => {
      const el = ELEMENTS[c];
      return `
        <div class="elem-row">
          <img class="elem-icon-sm" src="${el.iconPath}" alt="${el.name}" />
          <div>
            <div style="font-weight:700; color:${el.glowHex};">${el.name} → ${el.skillName}</div>
            <div style="color:#d6c2a2; font-size:11px;">${el.summary}</div>
          </div>
        </div>
      `;
    }).join('');
  }

  public setTitleVisible(visible: boolean, bestScore: number, victories: number): void {
    this.titleScreen.classList.toggle('open', visible);
    this.titleBest.textContent =
      bestScore > 0 || victories > 0
        ? `最高战功：${bestScore} · 守门凯旋：${victories} 次`
        : '四连【贯穿箭】· T/L【爆裂符】· 五连【灵核】· 满能自动触发绝技';
  }

  public setMuteIcon(muted: boolean): void {
    this.btnMute.textContent = muted ? '♪关' : '♪开';
  }

  public getSkillTargetPos(color: GemColor): { x: number; y: number } | null {
    const el = color === 'spirit' ? this.btnUltimate : this.skillSlots.get(color)?.btn;
    if (!el) return null;
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return null;
    return { x: r.left + r.width * 0.5, y: r.top + r.height * 0.5 };
  }

  public flashSkillSlot(color: GemColor): void {
    const el = color === 'spirit' ? this.btnUltimate : this.skillSlots.get(color)?.btn;
    if (!el) return;
    el.classList.remove('energy-hit');
    void el.offsetWidth;
    el.classList.add('energy-hit');
  }

  public setBanner(text: string | null): void {
    if (!text) {
      this.battleBanner.style.display = 'none';
      return;
    }
    this.battleBanner.textContent = text;
    this.battleBanner.style.display = 'block';
  }

  public sync(combat: CombatSystem): void {
    const node = combat.getCurrentNode();
    this.hudStage.textContent = `${node.name} | 波次 ${combat.waveIndex + 1}/${node.waves.length}`;
    this.hudGold.textContent = `💰 ${combat.gold}`;
    this.hudScore.textContent = `战功 ${combat.score}`;
    this.hudHpText.textContent = `${Math.ceil(combat.heroHp)} / ${combat.heroMaxHp}`;
    this.hudHpFill.style.width = `${Math.max(0, (combat.heroHp / combat.heroMaxHp) * 100)}%`;

    const ultPct = Math.min(100, Math.floor(combat.ultEnergy));
    this.ultFill.style.width = `${ultPct}%`;
    const ready = combat.canCastUltimate();
    this.btnUltimate.classList.toggle('ready', ready);
    if (combat.ultActiveTimer > 0) {
      this.ultLabel.textContent = `守山之志 (${combat.ultActiveTimer.toFixed(1)}s)`;
    } else if (ready) {
      this.ultLabel.textContent = '释放奥义 · 守山之志!';
    } else {
      this.ultLabel.textContent = `奥义·守山之志 (${ultPct}%)`;
    }

    // Sync 4 Elemental Hero Skills
    for (const c of ELEM_SKILLS) {
      const slot = this.skillSlots.get(c);
      const sk = combat.skills[c];
      if (!slot || !sk) continue;
      const pct = Math.min(100, Math.floor(sk.energy));
      slot.pct.textContent = sk.flashTimer > 0 ? '释放!' : `${pct}%`;
      slot.fill.style.width = `${pct}%`;
      slot.btn.classList.toggle('ready', sk.ready);
      slot.btn.classList.toggle('casting', sk.flashTimer > 0);
    }

    // Sync 3 Gate Garrison Troops & Gold Upgrade Costs
    for (const type of TROOP_TYPES) {
      const ui = this.troopButtons.get(type);
      const tr = combat.troops[type];
      const arch = TROOP_ARCHETYPES[type];
      if (!ui || !tr) continue;
      const shortName = arch.name.replace('山门', '').replace('铁盾守卫', '盾卫');
      ui.lvEl.textContent = `${arch.icon} ${shortName} Lv.${tr.level}${tr.squadSize > 1 ? `×${tr.squadSize}` : ''}`;

      if (tr.hp <= 0) {
        ui.hpEl.textContent = `休整 ${Math.ceil(tr.respawnTimer)}s`;
        ui.hpEl.style.color = '#ff9880';
      } else {
        const hpPct = Math.round((tr.hp / tr.maxHp) * 100);
        ui.hpEl.textContent = `HP ${hpPct}%`;
        ui.hpEl.style.color = hpPct > 45 ? '#9cecb8' : '#ffd27a';
      }

      if (tr.level >= tr.maxLevel) {
        ui.costEl.textContent = '满级';
        ui.btn.classList.remove('affordable');
        ui.btn.classList.add('locked');
      } else {
        const cost = getTroopUpgradeCost(type, tr.level);
        const canBuy = combat.gold >= cost;
        ui.costEl.textContent = `💰${cost}`;
        ui.btn.classList.toggle('affordable', canBuy);
        ui.btn.classList.toggle('locked', !canBuy);
      }
    }

    this.hudCombo.textContent = combat.currentCombo > 1 ? `连击 x${combat.currentCombo}!` : `最高连击 x${combat.maxCombo}`;
    if (combat.ultActiveTimer > 0) {
      this.hudBuffLine.textContent = `奥义强化中：全伤害 +45% · 守军已重振！`;
    } else {
      const affordableCount = TROOP_TYPES.filter(
        (t) => combat.troops[t].level < combat.troops[t].maxLevel && combat.gold >= getTroopUpgradeCost(t, combat.troops[t].level)
      ).length;
      if (affordableCount > 0) {
        this.hudBuffLine.textContent = `💰 金币充足！点击下方兵种可立即升级驻守兵团！`;
      } else {
        this.hudBuffLine.textContent = '三消充能英雄技能 · 杀怪得金币升级守军';
      }
    }

    // Desktop wings
    const atkEff = Math.round(combat.baseAtk * combat.modifiers.atkMult);
    this.wingHeroStats.innerHTML = `
      <div>自动普攻箭伤：<b style="color:#ffd866;">${atkEff}</b> · 技能充能：<b style="color:#7ef5a6;">${Math.round(combat.modifiers.skillChargeMult * 100)}%</b></div>
      <div>金币收益倍率：${Math.round(combat.modifiers.goldMult * 100)}% · 雷霆弹射：${combat.modifiers.lightningBounces} 次</div>
      <div>火伤：${Math.round(combat.modifiers.fireDmgMult * 100)}% · 穿林：${Math.round(combat.modifiers.pierceDmgMult * 100)}% · 寒霜：${Math.round(combat.modifiers.frostDmgMult * 100)}%</div>
    `;

    this.wingGoldBadge.textContent = `💰 ${combat.gold}`;
    this.wingTroops.innerHTML = '';
    for (const t of TROOP_TYPES) {
      const tr = combat.troops[t];
      const arch = TROOP_ARCHETYPES[t];
      const cost = getTroopUpgradeCost(t, tr.level);
      const atkTotal = Math.round(tr.atk * tr.squadSize * combat.modifiers.troopAtkMult);
      const canBuy = tr.level < tr.maxLevel && combat.gold >= cost;

      const row = document.createElement('button');
      row.type = 'button';
      row.style.cssText =
        'width:100%; display:flex; justify-content:space-between; align-items:center; padding:5px 4px; background:transparent; border:none; border-bottom:1px solid rgba(255,255,255,0.08); color:inherit; font-family:inherit; text-align:left; cursor:pointer;';
      row.innerHTML = `
        <div>
          <b style="color:#ffe28a;">${arch.icon} ${tr.name} Lv.${tr.level}</b> <span style="color:#9cecb8;">(×${tr.squadSize}人)</span>
          <div style="font-size:11px; color:#d6c2a2;">生命 ${Math.ceil(tr.hp)}/${tr.maxHp} · 攻击 ${atkTotal}</div>
        </div>
        <span style="font-size:11px; padding:2px 7px; border-radius:999px; border:1px solid ${canBuy ? '#ffe066' : 'rgba(255,255,255,0.18)'}; background:${canBuy ? '#7a4d09' : 'rgba(0,0,0,0.3)'}; color:${canBuy ? '#fff3c4' : '#9c8b76'};">${tr.level >= tr.maxLevel ? '满级' : `升级 💰${cost}`}</span>
      `;
      row.addEventListener('click', () => this.onUpgradeTroop(t));
      this.wingTroops.appendChild(row);
    }

    this.wingNodeProgress.textContent = `已破 ${combat.nodesCleared}/4 关`;
    const orderedIds = [0, 1, 2, 3, 4];
    this.wingRouteMap.innerHTML = orderedIds
      .map((id) => {
        const n = CHAPTER_NODES[id];
        const isCurr = id === combat.nodeId;
        const prefix = isCurr ? '▶ ' : '• ';
        const color = isCurr ? '#ffd866' : '#bda888';
        return `<div style="color:${color}; font-weight:${isCurr ? '700' : '400'};">${prefix}${n.name} (${n.kind === 'boss' ? '首领' : n.kind === 'elite' ? '精英' : n.kind === 'camp' ? '休整' : '普通'})</div>`;
      })
      .join('');

    this.wingModCount.textContent = `${combat.activeUpgrades.length}`;
    if (combat.activeUpgrades.length === 0) {
      this.wingModList.innerHTML = '<div style="color:#bda888;">通关战斗节点后可三选一获取强化。</div>';
    } else {
      this.wingModList.innerHTML = combat.activeUpgrades
        .map((u) => {
          const b = BUILD_LABELS[u.build];
          return `
            <div class="active-mod-chip">
              <div style="font-weight:700; color:${b.color};">${u.name} <span style="font-size:10px; opacity:0.8;">[${u.rarity}]</span></div>
              <div style="font-size:11px; color:#e6d5b8;">${u.desc}</div>
            </div>
          `;
        })
        .join('');
    }
  }

  public showUpgradeChoices(
    choices: UpgradeDef[],
    combat: CombatSystem,
    audio: AudioSystem,
    onPick: (u: UpgradeDef) => void
  ): void {
    const buildSummary = combat.getActiveBuildsSummary();
    this.upgradeList.innerHTML = '';

    for (const u of choices) {
      const b = BUILD_LABELS[u.build];
      const synergyCount = buildSummary[u.build] || 0;
      const rarityColor = u.rarity === '史诗' ? '#e78cff' : u.rarity === '稀有' ? '#6ad1ff' : '#c8b490';
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'upgrade-card';
      card.innerHTML = `
        <div class="upgrade-head">
          <span class="upgrade-name">${u.name}</span>
          <span class="rarity-badge" style="color:${rarityColor};">${u.rarity} · ${b.title}</span>
        </div>
        <div class="upgrade-desc">${u.desc}</div>
        <div class="upgrade-meta">
          <span>触发：${u.trigger}</span>
          ${synergyCount > 0 ? `<span class="synergy-hint">流派共鸣 ×${synergyCount}</span>` : ''}
        </div>
      `;
      card.addEventListener('click', () => {
        audio.playClick();
        this.upgradeModal.classList.remove('open');
        onPick(u);
      });
      this.upgradeList.appendChild(card);
    }

    this.upgradeModal.classList.add('open');
  }

  public showRouteChoices(nextNodes: StageNode[], audio: AudioSystem, onPick: (n: StageNode) => void): void {
    this.routeList.innerHTML = '';
    for (const n of nextNodes) {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'upgrade-card';
      const tagColor = n.kind === 'elite' ? '#ff915c' : '#6ee7a8';
      card.innerHTML = `
        <div class="upgrade-head">
          <span class="upgrade-name">${n.name}</span>
          <span class="rarity-badge" style="color:${tagColor};">${n.sceneTag}</span>
        </div>
        <div class="upgrade-desc">${n.description}</div>
      `;
      card.addEventListener('click', () => {
        audio.playClick();
        this.routeModal.classList.remove('open');
        onPick(n);
      });
      this.routeList.appendChild(card);
    }
    this.routeModal.classList.add('open');
  }

  public showPauseOrGuide(mode: 'pause' | 'guide', combat: CombatSystem): void {
    this.pauseTitle.textContent = mode === 'guide' ? '技能与守军图鉴' : '战局暂停';
    const elemHtml = GEM_COLORS.map((c) => {
      const el = ELEMENTS[c];
      return `<div style="margin-bottom:4px;"><b style="color:${el.glowHex};">${el.name} → ${el.skillName}：</b>${el.summary}</div>`;
    }).join('');
    const troopHtml = TROOP_TYPES.map((t) => {
      const arch = TROOP_ARCHETYPES[t];
      const tr = combat.troops[t];
      return `<div style="margin-bottom:3px;"><b style="color:#ffd866;">${arch.icon} ${tr.name} Lv.${tr.level}：</b>${arch.desc}</div>`;
    }).join('');
    const modsHtml =
      combat.activeUpgrades.length > 0
        ? combat.activeUpgrades.map((u) => `<div>• <b>${u.name}</b>：${u.desc}</div>`).join('')
        : '<div style="color:#bca78a;">暂未获得强化</div>';

    this.pauseBody.innerHTML = `
      <div style="margin-bottom:6px; color:#f2c86b; font-weight:700;">三消充能英雄技能</div>
      ${elemHtml}
      <div style="margin:6px 0 8px 0; color:#f2c86b; font-weight:700;">山门驻守兵种（当前金币：💰${combat.gold}）</div>
      ${troopHtml}
      <div style="margin:6px 0 4px 0; color:#f2c86b; font-weight:700;">已获强化 (${combat.activeUpgrades.length})</div>
      ${modsHtml}
    `;
    this.pauseModal.classList.add('open');
  }

  public hidePause(): void {
    this.pauseModal.classList.remove('open');
  }

  public showGameOver(victory: boolean, combat: CombatSystem, bestScore: number): void {
    this.endBadge.textContent = victory ? '山门重归安宁' : '云岭防线告破';
    this.endBadge.style.background = victory ? '#1e6262' : '#9b2219';
    this.endTitle.textContent = victory ? '斩将凯旋！' : '惜败山门';
    this.endDesc.textContent = victory
      ? '石弦携山门守军击溃赤岩将军与妖兽大军，守住了云岭灵脉！'
      : '敌军攻势凶猛，合理利用金币升级兵种与三消技能连携再来挑战！';
    this.endStats.innerHTML = `
      <div>本局战功：<b style="color:#ffd866;">${combat.score}</b>（历史最高：${bestScore}） · 累计金币：💰${combat.totalGoldEarned}</div>
      <div>推进节点：${combat.nodesCleared} 关 · 最高连击：x${combat.maxCombo}</div>
      <div>兵种等级：矛兵Lv.${combat.troops.spearman.level} · 弩手Lv.${combat.troops.crossbow.level} · 盾卫Lv.${combat.troops.shield.level}</div>
      <div>流派强化：${combat.activeUpgrades.map((u) => u.name).join('、') || '无'}</div>
    `;
    this.endModal.classList.add('open');
  }

  public hideEndModal(): void {
    this.endModal.classList.remove('open');
  }

  public hideModals(): void {
    this.upgradeModal.classList.remove('open');
    this.routeModal.classList.remove('open');
    this.pauseModal.classList.remove('open');
    this.endModal.classList.remove('open');
  }
}
