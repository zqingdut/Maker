import { PROP_COSTS, SKINS, THEMES } from '../constants';
import { GameScreen, PowerUpType, SaveData, SkinId, ThemeId } from '../types';

export interface UICallbacks {
  onStartGame: () => void;
  onGoHome: () => void;
  onRestartLevel: () => void;
  onNextLevel: () => void;
  onRevive: () => void;
  onSelectLevel: (level: number) => void;
  onSelectTheme: (theme: ThemeId | 'auto') => void;
  onSelectSkin: (skin: SkinId) => void;
  onUsePowerUp: (type: PowerUpType) => void;
  onBuyOrWatchAdForProp: (type: PowerUpType, method: 'coins' | 'ad') => void;
  onCancelMode: () => void;
  onToggleSetting: (key: 'bgmEnabled' | 'sfxEnabled' | 'vibrateEnabled') => void;
  onClaimCheckIn: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onZoomReset: () => void;
  onPlayClick: () => void;
}

export class OverlayUI {
  private callbacks: UICallbacks;
  private toastTimer: number | null = null;

  private titleScreen = document.getElementById('title-screen')!;
  private uiLayer = document.getElementById('ui-layer')!;
  private modalBackdrop = document.getElementById('modal-backdrop')!;
  private modalCard = document.getElementById('modal-card')!;
  private toastBanner = document.getElementById('toast-banner')!;

  private hudLevelText = document.getElementById('hud-level-text')!;
  private hudBossTag = document.getElementById('hud-boss-tag')!;
  private hudRemainingText = document.getElementById('hud-remaining-text')!;
  private hudComboBadge = document.getElementById('hud-combo-badge')!;
  private hudModeBanner = document.getElementById('hud-mode-banner')!;
  private hudMechanicTip = document.getElementById('hud-mechanic-tip')!;
  private hudHearts = document.getElementById('hud-hearts')!;
  private hudCoins = document.getElementById('hud-coins')!;
  private zoomControls = document.getElementById('zoom-controls')!;

  private titleCoins = document.getElementById('title-coins')!;
  private titleThemeName = document.getElementById('title-theme-name')!;
  private badgeSkin = document.getElementById('badge-skin')!;
  private badgeBest = document.getElementById('badge-best')!;
  private startBtnLabel = document.getElementById('start-btn-label')!;

  private propButtons: Record<PowerUpType, HTMLButtonElement> = {
    hint: document.getElementById('prop-hint') as HTMLButtonElement,
    vacuum: document.getElementById('prop-vacuum') as HTMLButtonElement,
    heal: document.getElementById('prop-heal') as HTMLButtonElement,
    scan: document.getElementById('prop-scan') as HTMLButtonElement,
  };

  private propCounts: Record<PowerUpType, HTMLElement> = {
    hint: document.getElementById('count-hint')!,
    vacuum: document.getElementById('count-vacuum')!,
    heal: document.getElementById('count-heal')!,
    scan: document.getElementById('count-scan')!,
  };

  constructor(callbacks: UICallbacks) {
    this.callbacks = callbacks;
    this.bindEvents();
  }

  private bindEvents(): void {
    document.getElementById('btn-start-game')!.addEventListener('click', () => {
      this.callbacks.onPlayClick();
      this.callbacks.onStartGame();
    });
    document.getElementById('btn-home')!.addEventListener('click', () => {
      this.callbacks.onPlayClick();
      this.callbacks.onGoHome();
    });
    document.getElementById('btn-restart')!.addEventListener('click', () => {
      this.callbacks.onPlayClick();
      this.callbacks.onRestartLevel();
    });
    document.getElementById('btn-open-customize')!.addEventListener('click', () => {
      this.callbacks.onPlayClick();
      this.openCustomizeModal();
    });
    document.getElementById('btn-open-levels')!.addEventListener('click', () => {
      this.callbacks.onPlayClick();
      this.openLevelSelectModal();
    });
    document.getElementById('btn-levels-ingame')!.addEventListener('click', () => {
      this.callbacks.onPlayClick();
      this.openLevelSelectModal();
    });
    document.getElementById('btn-title-settings')!.addEventListener('click', () => {
      this.callbacks.onPlayClick();
      this.openSettingsModal();
    });
    document.getElementById('btn-settings-ingame')!.addEventListener('click', () => {
      this.callbacks.onPlayClick();
      this.openSettingsModal();
    });
    document.getElementById('btn-title-checkin')!.addEventListener('click', () => {
      this.callbacks.onPlayClick();
      this.openCheckInModal();
    });

    this.hudModeBanner.addEventListener('click', () => {
      this.callbacks.onPlayClick();
      this.callbacks.onCancelMode();
    });

    document.getElementById('btn-zoom-in')!.addEventListener('click', () => {
      this.callbacks.onPlayClick();
      this.callbacks.onZoomIn();
    });
    document.getElementById('btn-zoom-out')!.addEventListener('click', () => {
      this.callbacks.onPlayClick();
      this.callbacks.onZoomOut();
    });
    document.getElementById('btn-zoom-reset')!.addEventListener('click', () => {
      this.callbacks.onPlayClick();
      this.callbacks.onZoomReset();
    });

    (Object.keys(this.propButtons) as PowerUpType[]).forEach((prop) => {
      this.propButtons[prop].addEventListener('click', () => {
        this.callbacks.onPlayClick();
        this.callbacks.onUsePowerUp(prop);
      });
    });

    this.modalBackdrop.addEventListener('click', (e) => {
      if (e.target === this.modalBackdrop && !this.modalLocked) {
        this.closeModal();
      }
    });
  }

  private latestSave!: SaveData;
  private latestLevel = 1;
  private modalLocked = false;

  public syncState(params: {
    screen: GameScreen;
    save: SaveData;
    levelNumber: number;
    isBoss: boolean;
    activeTheme: ThemeId;
    remainingSnakes: number;
    totalSnakes: number;
    hearts: number;
    combo: number;
    activeTool: PowerUpType | null;
    mechanicHint: string;
    showZoomControls: boolean;
  }): void {
    this.latestSave = params.save;
    this.latestLevel = params.levelNumber;

    const isTitle = params.screen === 'title';
    this.titleScreen.classList.toggle('hidden', !isTitle);
    this.uiLayer.classList.toggle('hidden', isTitle);
    this.zoomControls.classList.toggle('hidden', isTitle || !params.showZoomControls);
    const startBtn = document.getElementById('btn-start-game');
    if (startBtn) {
      startBtn.setAttribute('data-gate', isTitle ? 'ready' : 'started');
    }

    // Title screen fields
    this.titleCoins.textContent = `${params.save.coins}`;
    this.titleThemeName.textContent =
      params.save.selectedTheme === 'auto'
        ? `${THEMES[params.activeTheme].name} (自动)`
        : THEMES[params.activeTheme].name;
    this.badgeSkin.textContent = `${SKINS[params.save.selectedSkin].badgeEmoji} 皮肤：${SKINS[params.save.selectedSkin].name}`;
    this.badgeBest.textContent = `🏆 最高：第 ${params.save.highestLevel} 关`;
    this.startBtnLabel.textContent = `第 ${params.save.currentLevel} 关 · 开始挑战`;

    // HUD fields
    this.hudLevelText.textContent = `第 ${params.levelNumber} 关`;
    this.hudBossTag.classList.toggle('hidden', !params.isBoss);
    this.hudRemainingText.textContent = `剩余小蛇: ${params.remainingSnakes}/${params.totalSnakes}`;
    this.hudCoins.textContent = `${params.save.coins}`;

    // Hearts
    const pips = this.hudHearts.querySelectorAll('.heart-pip');
    pips.forEach((pip, idx) => {
      pip.classList.toggle('lost', idx >= params.hearts);
    });

    // Combo
    if (params.combo >= 2) {
      this.hudComboBadge.classList.remove('hidden');
      this.hudComboBadge.textContent = `连击 ×${params.combo}!`;
    } else {
      this.hudComboBadge.classList.add('hidden');
    }

    // Active mode banner (vacuum)
    this.hudModeBanner.classList.toggle('hidden', params.activeTool !== 'vacuum');

    // Mechanic tip
    if (params.mechanicHint && params.activeTool !== 'vacuum') {
      this.hudMechanicTip.classList.remove('hidden');
      this.hudMechanicTip.textContent = params.mechanicHint;
    } else {
      this.hudMechanicTip.classList.add('hidden');
    }

    // Power-up counts & states
    (Object.keys(this.propButtons) as PowerUpType[]).forEach((prop) => {
      const count = params.save.props[prop];
      const badge = this.propCounts[prop];
      badge.textContent = count > 0 ? `${count}` : '+1';
      badge.classList.toggle('zero', count <= 0);
      this.propButtons[prop].classList.toggle('active-mode', params.activeTool === prop);
      if (prop === 'heal') {
        this.propButtons[prop].disabled = params.hearts >= 3;
      } else {
        this.propButtons[prop].disabled = false;
      }
    });
  }

  public showToast(message: string): void {
    this.toastBanner.textContent = message;
    this.toastBanner.classList.remove('hidden');
    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer);
    }
    this.toastTimer = window.setTimeout(() => {
      this.toastBanner.classList.add('hidden');
    }, 2200);
  }

  public closeModal(): void {
    this.modalLocked = false;
    this.modalBackdrop.classList.add('hidden');
    this.modalCard.innerHTML = '';
  }

  public openWinModal(params: {
    levelNumber: number;
    isBoss: boolean;
    coinsEarned: number;
    comboBonus: number;
    maxCombo: number;
  }): void {
    this.modalLocked = true;
    this.modalBackdrop.classList.remove('hidden');
    const title = params.isBoss ? `🏆 第 ${params.levelNumber} 关 Boss 制霸！` : `🎉 第 ${params.levelNumber} 关通关成功！`;
    this.modalCard.innerHTML = `
      <div class="modal-header">
        <h2 class="modal-title">${title}</h2>
      </div>
      <div class="modal-body-center">
        <div style="font-size: 46px; line-height: 1;">🎊🐍✨</div>
        <p style="margin:0; font-weight:700; color:#6B4D67;">
          ${params.isBoss ? '高难 Boss 关双倍金币奖励到手！' : '所有小蛇都顺利逃脱啦！'}
        </p>
        <div class="reward-row">
          <div class="reward-chip">🪙 通关金币 +${params.coinsEarned}</div>
          ${params.comboBonus > 0 ? `<div class="reward-chip">⚡ 连击奖励 +${params.comboBonus}</div>` : ''}
          ${params.maxCombo >= 2 ? `<div class="reward-chip">🔥 最高连击 ×${params.maxCombo}</div>` : ''}
        </div>
      </div>
      <div class="modal-actions">
        <button id="modal-btn-replay" class="acrylic-btn btn-yellow">🔄 重玩本关</button>
        <button id="modal-btn-next" class="acrylic-btn btn-pink">➡️ 下一关</button>
      </div>
    `;
    document.getElementById('modal-btn-replay')!.addEventListener('click', () => {
      this.callbacks.onPlayClick();
      this.closeModal();
      this.callbacks.onRestartLevel();
    });
    document.getElementById('modal-btn-next')!.addEventListener('click', () => {
      this.callbacks.onPlayClick();
      this.closeModal();
      this.callbacks.onNextLevel();
    });
  }

  public openDefeatModal(levelNumber: number): void {
    this.modalLocked = true;
    this.modalBackdrop.classList.remove('hidden');
    this.modalCard.innerHTML = `
      <div class="modal-header">
        <h2 class="modal-title">💫 体力红心耗尽啦</h2>
      </div>
      <div class="modal-body-center">
        <div style="font-size: 44px;">😵‍💫💔</div>
        <p style="margin:0; font-weight:700; color:#6B4D67;">
          第 ${levelNumber} 关差一点就成功啦！<br/>满血复活将补满 3 颗红心并随机吸走 1 条障碍小蛇！
        </p>
      </div>
      <div class="modal-actions">
        <button id="modal-btn-revive" class="acrylic-btn btn-pink">💖 满血复活</button>
        <button id="modal-btn-retry" class="acrylic-btn btn-yellow">🔄 重新开始</button>
        <button id="modal-btn-home" class="acrylic-btn">🏠 返回主页</button>
      </div>
    `;
    document.getElementById('modal-btn-revive')!.addEventListener('click', () => {
      this.callbacks.onPlayClick();
      this.closeModal();
      this.callbacks.onRevive();
    });
    document.getElementById('modal-btn-retry')!.addEventListener('click', () => {
      this.callbacks.onPlayClick();
      this.closeModal();
      this.callbacks.onRestartLevel();
    });
    document.getElementById('modal-btn-home')!.addEventListener('click', () => {
      this.callbacks.onPlayClick();
      this.closeModal();
      this.callbacks.onGoHome();
    });
  }

  public openPropAcquireModal(prop: PowerUpType): void {
    const names: Record<PowerUpType, string> = {
      hint: '指路明灯（提示1条可走小蛇）',
      vacuum: '彩虹吸尘器（直接移除1条小蛇）',
      heal: '时光回溯（恢复1颗红心）',
      scan: '透视眼镜（5秒全屏高亮可走小蛇）',
    };
    const cost = PROP_COSTS[prop];
    const canAfford = this.latestSave.coins >= cost;
    this.modalLocked = false;
    this.modalBackdrop.classList.remove('hidden');
    this.modalCard.innerHTML = `
      <div class="modal-header">
        <h2 class="modal-title">✨ 补充道具</h2>
        <button id="modal-close-x" class="acrylic-btn btn-icon">✕</button>
      </div>
      <div class="modal-body-center">
        <p style="margin:0; font-weight:700;">${names[prop]}</p>
        <p style="margin:0; font-size:13px; color:#70556C;">当前余额：🪙 ${this.latestSave.coins}</p>
      </div>
      <div class="modal-actions">
        <button id="modal-buy-coins" class="acrylic-btn btn-yellow" ${canAfford ? '' : 'disabled'}>
          🪙 ${cost} 金币兑换
        </button>
        <button id="modal-watch-ad" class="acrylic-btn btn-mint">
          🎬 看视频免费领 +1
        </button>
      </div>
    `;
    document.getElementById('modal-close-x')!.addEventListener('click', () => this.closeModal());
    document.getElementById('modal-buy-coins')!.addEventListener('click', () => {
      this.callbacks.onPlayClick();
      this.closeModal();
      this.callbacks.onBuyOrWatchAdForProp(prop, 'coins');
    });
    document.getElementById('modal-watch-ad')!.addEventListener('click', () => {
      this.callbacks.onPlayClick();
      this.closeModal();
      this.callbacks.onBuyOrWatchAdForProp(prop, 'ad');
    });
  }

  public openCustomizeModal(): void {
    this.modalLocked = false;
    this.modalBackdrop.classList.remove('hidden');

    const themeCards = [
      `<div class="choice-card ${this.latestSave.selectedTheme === 'auto' ? 'selected' : ''}" data-theme="auto">
        <div class="skin-swatch" style="background: linear-gradient(135deg, #FFE8D6, #D8F5DC, #D6C8FF);">✨</div>
        <div class="choice-name">随关卡自动切换</div>
        <div class="choice-desc">每20关自动换新场景</div>
      </div>`,
      ...Object.values(THEMES).map(
        (t) => `
        <div class="choice-card ${this.latestSave.selectedTheme === t.id ? 'selected' : ''}" data-theme="${t.id}">
          <img class="choice-thumb" src="${t.bgPath}" alt="${t.name}" />
          <div class="choice-name">${t.name}</div>
          <div class="choice-desc">${t.subtitle}</div>
        </div>`
      ),
    ].join('');

    const skinCards = Object.values(SKINS)
      .map(
        (s) => `
      <div class="choice-card ${this.latestSave.selectedSkin === s.id ? 'selected' : ''}" data-skin="${s.id}">
        <div class="skin-swatch" style="background:${s.swatchBg};">${s.badgeEmoji}</div>
        <div class="choice-name">${s.name}</div>
        <div class="choice-desc">${s.desc}</div>
      </div>`
      )
      .join('');

    this.modalCard.innerHTML = `
      <div class="modal-header">
        <h2 class="modal-title">🎨 主题场景与小蛇皮肤</h2>
        <button id="modal-close-x" class="acrylic-btn btn-icon">✕</button>
      </div>
      <div class="section-title">章节主题场景</div>
      <div class="choice-grid">${themeCards}</div>
      <div class="section-title">小蛇专属皮肤（即时生效）</div>
      <div class="choice-grid">${skinCards}</div>
    `;

    document.getElementById('modal-close-x')!.addEventListener('click', () => this.closeModal());
    this.modalCard.querySelectorAll('[data-theme]').forEach((el) => {
      el.addEventListener('click', () => {
        this.callbacks.onPlayClick();
        const theme = el.getAttribute('data-theme') as ThemeId | 'auto';
        this.callbacks.onSelectTheme(theme);
        this.openCustomizeModal();
      });
    });
    this.modalCard.querySelectorAll('[data-skin]').forEach((el) => {
      el.addEventListener('click', () => {
        this.callbacks.onPlayClick();
        const skin = el.getAttribute('data-skin') as SkinId;
        this.callbacks.onSelectSkin(skin);
        this.openCustomizeModal();
      });
    });
  }

  public openLevelSelectModal(): void {
    this.modalLocked = false;
    this.modalBackdrop.classList.remove('hidden');

    const milestones = [
      { lv: 1, label: '第1关 教学' },
      { lv: 5, label: '第5关 回旋Boss' },
      { lv: 8, label: '第8关 ❄️冰冻蛇' },
      { lv: 16, label: '第16关 🔑钥匙锁链' },
      { lv: 25, label: '第25关 ❄️🔑双机关Boss' },
      { lv: 32, label: '第32关 🎁盲盒蛇' },
      { lv: 50, label: '第50关 ⏰闹钟蛇' },
    ];

    const quickHtml = milestones
      .map(
        (m) => `<button class="acrylic-btn btn-yellow" style="font-size:12px; padding:7px 10px;" data-jump="${m.lv}">${m.label}</button>`
      )
      .join('');

    const chapters = [
      { title: '🍰 第一章 · 奶油甜品屋（1~20关）', start: 1, end: 20 },
      { title: '🌿 第二章 · 奇幻苔藓林（21~40关）', start: 21, end: 40 },
      { title: '🕹️ 第三章 · 赛博游乐场（41~60关）', start: 41, end: 60 },
      { title: '🌟 第四章 · 星际糖果站（61~80关）', start: 61, end: 80 },
    ];

    const chaptersHtml = chapters
      .map((ch) => {
        const cells = Array.from({ length: ch.end - ch.start + 1 }, (_, idx) => {
          const lv = ch.start + idx;
          const isBoss = lv >= 4 && lv % 5 === 0;
          const isCur = lv === this.latestLevel;
          let tag = '';
          if (lv === 8) tag = '❄️冰冻';
          else if (lv === 10) tag = '❄️BOSS';
          else if (lv === 16) tag = '🔑锁链';
          else if (lv === 20 || lv === 25) tag = '❄️🔑';
          else if (lv === 32 || lv === 40) tag = '🎁盲盒';
          else if (lv === 50 || lv === 60) tag = '⏰闹钟';
          else if (isBoss) tag = 'BOSS';
          return `<button class="level-cell ${isBoss ? 'boss' : ''} ${isCur ? 'current' : ''}" data-jump="${lv}">
            <span>${lv}</span>
            ${tag ? `<span class="level-tag">${tag}</span>` : ''}
          </button>`;
        }).join('');
        return `<div class="section-title">${ch.title}</div><div class="level-grid">${cells}</div>`;
      })
      .join('');

    this.modalCard.innerHTML = `
      <div class="modal-header">
        <h2 class="modal-title">🗺️ 关卡选择与特色机制</h2>
        <button id="modal-close-x" class="acrylic-btn btn-icon">✕</button>
      </div>
      <div class="section-title">特色机制直达体验</div>
      <div style="display:flex; gap:6px; flex-wrap:wrap;">${quickHtml}</div>
      ${chaptersHtml}
    `;

    document.getElementById('modal-close-x')!.addEventListener('click', () => this.closeModal());
    this.modalCard.querySelectorAll('[data-jump]').forEach((el) => {
      el.addEventListener('click', () => {
        this.callbacks.onPlayClick();
        const lv = Number(el.getAttribute('data-jump'));
        this.closeModal();
        this.callbacks.onSelectLevel(lv);
      });
    });
  }

  public openSettingsModal(): void {
    this.modalLocked = false;
    this.modalBackdrop.classList.remove('hidden');
    const s = this.latestSave;
    this.modalCard.innerHTML = `
      <div class="modal-header">
        <h2 class="modal-title">⚙️ 游戏设置</h2>
        <button id="modal-close-x" class="acrylic-btn btn-icon">✕</button>
      </div>
      <div class="setting-row">
        <span>🎵 背景音乐</span>
        <button id="toggle-bgm" class="acrylic-btn ${s.bgmEnabled ? 'btn-mint' : ''}">${s.bgmEnabled ? '已开启' : '已静音'}</button>
      </div>
      <div class="setting-row">
        <span>🔔 游戏音效</span>
        <button id="toggle-sfx" class="acrylic-btn ${s.sfxEnabled ? 'btn-mint' : ''}">${s.sfxEnabled ? '已开启' : '已静音'}</button>
      </div>
      <div class="setting-row">
        <span>📳 碰撞震动</span>
        <button id="toggle-vib" class="acrylic-btn ${s.vibrateEnabled ? 'btn-mint' : ''}">${s.vibrateEnabled ? '已开启' : '已关闭'}</button>
      </div>
      <div style="font-size:12px; color:#70556C; text-align:center;">
        累计送走小蛇：${s.totalCleared} 条 · 历史最佳连击：×${s.bestCombo}
      </div>
    `;
    document.getElementById('modal-close-x')!.addEventListener('click', () => this.closeModal());
    document.getElementById('toggle-bgm')!.addEventListener('click', () => {
      this.callbacks.onPlayClick();
      this.callbacks.onToggleSetting('bgmEnabled');
      this.openSettingsModal();
    });
    document.getElementById('toggle-sfx')!.addEventListener('click', () => {
      this.callbacks.onPlayClick();
      this.callbacks.onToggleSetting('sfxEnabled');
      this.openSettingsModal();
    });
    document.getElementById('toggle-vib')!.addEventListener('click', () => {
      this.callbacks.onPlayClick();
      this.callbacks.onToggleSetting('vibrateEnabled');
      this.openSettingsModal();
    });
  }

  public openCheckInModal(): void {
    this.modalLocked = false;
    this.modalBackdrop.classList.remove('hidden');
    const today = new Date().toISOString().slice(0, 10);
    const alreadyClaimed = this.latestSave.lastCheckInDate === today;
    const nextDay = (this.latestSave.checkInDay % 7) + 1;
    this.modalCard.innerHTML = `
      <div class="modal-header">
        <h2 class="modal-title">🎁 每日签到好礼</h2>
        <button id="modal-close-x" class="acrylic-btn btn-icon">✕</button>
      </div>
      <div class="modal-body-center">
        <p style="margin:0; font-weight:700;">已连续签到 ${this.latestSave.checkInDay} 天</p>
        <div class="reward-row">
          <div class="reward-chip">🪙 金币 +60</div>
          <div class="reward-chip">💡 指路明灯 +1</div>
        </div>
      </div>
      <div class="modal-actions">
        <button id="btn-claim-checkin" class="acrylic-btn btn-pink" ${alreadyClaimed ? 'disabled' : ''}>
          ${alreadyClaimed ? '✅ 今日已签到' : `领取第 ${nextDay} 天奖励`}
        </button>
      </div>
    `;
    document.getElementById('modal-close-x')!.addEventListener('click', () => this.closeModal());
    document.getElementById('btn-claim-checkin')!.addEventListener('click', () => {
      this.callbacks.onPlayClick();
      this.callbacks.onClaimCheckIn();
      this.openCheckInModal();
    });
  }
}
