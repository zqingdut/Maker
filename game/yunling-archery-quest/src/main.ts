import * as THREE from 'three';
import {
  LifetimeSave,
  loadLifetimeSave,
  registerAutoSave,
  saveLifetimeSave,
} from './platform';
import { AudioSystem } from './systems/audio';
import { Battlefield3D, HERO_POS } from './systems/battlefield3d';
import { CombatSystem } from './systems/combat';
import { EnergyLinkFX } from './systems/energyLink';
import { Match3Board } from './systems/match3';
import { GemColor, ScreenState, StageNode, TroopType, UpgradeDef } from './types';
import { HudController } from './ui/hud';

async function bootstrap(): Promise<void> {
  const battleCanvas = document.getElementById('battle-canvas') as HTMLCanvasElement;
  const battleOverlay = document.getElementById('battle-overlay') as HTMLElement;
  const boardCanvas = document.getElementById('board-canvas') as HTMLCanvasElement;
  const fxCanvas = document.getElementById('fx-overlay-canvas') as HTMLCanvasElement;

  const audio = new AudioSystem(false);
  let lifetime: LifetimeSave = { schemaVersion: 1, bestScore: 0, victories: 0, muted: false };

  let screen: ScreenState = 'title';
  let pausedFrom: ScreenState = 'playing';

  let combat!: CombatSystem;
  let hud!: HudController;

  const bf = new Battlefield3D(battleCanvas, battleOverlay, (enemyId) => {
    if (screen === 'playing') {
      combat.setFocusTarget(enemyId);
    }
  });

  const energyLink = new EnergyLinkFX(fxCanvas);

  const board = new Match3Board(boardCanvas, audio, (res, origins) => {
    if (screen === 'playing') {
      energyLink.spawnMatchLinks(
        origins,
        boardCanvas,
        (c) => hud.getSkillTargetPos(c),
        () => bf.getHeroScreenPos(),
        (c) => hud.flashSkillSlot(c),
        (c) => bf.triggerHeroChargePulse(c)
      );
      combat.resolveMatch(res);
    }
  });

  hud = new HudController(
    (troopType: TroopType) => {
      audio.unlock();
      if (screen === 'playing') {
        combat.upgradeTroop(troopType);
        syncWindowGame();
      }
    },
    (color: GemColor) => {
      audio.unlock();
      if (screen === 'playing') {
        combat.castHeroSkill(color);
        syncWindowGame();
      }
    }
  );

  combat = new CombatSystem(bf, audio, {
    onHudUpdate: () => {
      hud.sync(combat);
      syncWindowGame();
    },
    onOfferUpgrades: (choices: UpgradeDef[]) => {
      screen = 'upgrade';
      board.setExternalLock(true);
      syncWindowGame();
      hud.showUpgradeChoices(choices, combat, audio, (picked) => {
        screen = 'playing';
        board.setExternalLock(false);
        combat.applyUpgradeAndAdvance(picked);
        syncWindowGame();
      });
    },
    onOfferRoute: (nextNodes: StageNode[]) => {
      screen = 'route';
      board.setExternalLock(true);
      syncWindowGame();
      hud.showRouteChoices(nextNodes, audio, (pickedNode) => {
        screen = 'playing';
        board.setExternalLock(false);
        combat.enterNode(pickedNode.id);
        syncWindowGame();
      });
    },
    onGameOver: (victory: boolean) => {
      screen = 'gameover';
      board.setExternalLock(true);
      if (combat.score > lifetime.bestScore) lifetime.bestScore = combat.score;
      if (victory) lifetime.victories++;
      void saveLifetimeSave(lifetime);
      syncWindowGame();
      hud.showGameOver(victory, combat, lifetime.bestScore);
    },
    onBanner: (text) => {
      hud.setBanner(text);
    },
  });

  const btnStart = document.getElementById('btn-start') as HTMLButtonElement | null;
  let lastStartAt = 0;

  const startNewRun = () => {
    const now = performance.now();
    if (screen === 'playing' && now - lastStartAt < 250) return;
    lastStartAt = now;

    if (btnStart) btnStart.textContent = '开始守门出征';
    window.__pfPendingStart = false;

    screen = 'playing';
    hud.hideModals();
    hud.setTitleVisible(false, lifetime.bestScore, lifetime.victories);
    board.initGrid();
    board.setExternalLock(false);
    combat.startNewRun();
    hud.sync(combat);
    syncWindowGame();

    audio.unlock();
    audio.playClick();
  };

  btnStart?.addEventListener('click', startNewRun);
  document.getElementById('btn-play-again')?.addEventListener('click', startNewRun);
  document.getElementById('btn-restart-pause')?.addEventListener('click', startNewRun);

  document.getElementById('btn-ultimate')!.addEventListener('click', () => {
    audio.unlock();
    if (screen === 'playing') {
      combat.castUltimate();
      syncWindowGame();
    }
  });

  document.getElementById('btn-mute')!.addEventListener('click', () => {
    audio.unlock();
    const next = !audio.isMuted();
    audio.setMuted(next);
    lifetime.muted = next;
    hud.setMuteIcon(next);
    void saveLifetimeSave(lifetime);
  });

  const togglePause = (mode: 'pause' | 'guide' = 'pause') => {
    audio.unlock();
    audio.playClick();
    if (screen === 'playing') {
      pausedFrom = screen;
      screen = 'paused';
      board.setExternalLock(true);
      hud.showPauseOrGuide(mode, combat);
      syncWindowGame();
    } else if (screen === 'paused') {
      screen = pausedFrom;
      board.setExternalLock(false);
      hud.hidePause();
      syncWindowGame();
    }
  };

  document.getElementById('btn-pause')!.addEventListener('click', () => togglePause('pause'));
  document.getElementById('btn-guide')!.addEventListener('click', () => togglePause('guide'));
  document.getElementById('btn-resume')!.addEventListener('click', () => {
    if (screen === 'paused') togglePause('pause');
  });

  window.addEventListener('keydown', (ev) => {
    if (ev.code === 'Enter' && screen === 'title') {
      ev.preventDefault();
      startNewRun();
    } else if (ev.code === 'Space' && screen === 'playing') {
      ev.preventDefault();
      audio.unlock();
      combat.castUltimate();
      syncWindowGame();
    } else if (ev.code === 'Escape' && (screen === 'playing' || screen === 'paused')) {
      togglePause('pause');
    } else if (ev.code === 'KeyM') {
      const next = !audio.isMuted();
      audio.setMuted(next);
      lifetime.muted = next;
      hud.setMuteIcon(next);
    }
  });

  const handleResize = () => {
    bf.resize();
    board.resize();
    energyLink.resize();
  };
  window.addEventListener('resize', handleResize);
  requestAnimationFrame(handleResize);

  void loadLifetimeSave().then((loaded) => {
    lifetime = loaded;
    audio.setMuted(lifetime.muted);
    hud.setMuteIcon(lifetime.muted);
    if (screen === 'title') {
      hud.setTitleVisible(true, lifetime.bestScore, lifetime.victories);
    }
  });
  registerAutoSave(() => lifetime);

  board.setExternalLock(true);
  hud.setTitleVisible(true, lifetime.bestScore, lifetime.victories);
  hud.sync(combat);

  function stepSimulation(dt: number): void {
    board.update(dt);
    energyLink.update(dt);
    if (screen === 'playing') {
      combat.update(dt);
    }
    bf.syncEnemies(combat.enemies, combat.getTroopList(), combat.focusEnemyId, combat.ultActiveTimer, dt);
  }

  function syncWindowGame(): void {
    const node = combat.getCurrentNode();
    window.game = {
      state: {
        screen,
        score: combat.score,
        gold: combat.gold,
        lives: combat.heroHp,
        maxHp: combat.heroMaxHp,
        ultEnergy: Math.round(combat.ultEnergy),
        nodeIndex: combat.nodeId,
        nodeName: node.name,
        waveIndex: combat.waveIndex,
        totalWaves: node.waves.length,
        combo: combat.currentCombo,
        maxCombo: combat.maxCombo,
        enemiesAlive: combat.enemies.filter((e) => e.hp > 0).length,
        victory: screen === 'gameover' && combat.heroHp > 0,
        troopLevels: {
          spearman: combat.troops.spearman.level,
          crossbow: combat.troops.crossbow.level,
          shield: combat.troops.shield.level,
        },
        skillEnergies: {
          fire: Math.round(combat.skills.fire.energy),
          pierce: Math.round(combat.skills.pierce.energy),
          frost: Math.round(combat.skills.frost.energy),
          lightning: Math.round(combat.skills.lightning.energy),
          spirit: Math.round(combat.skills.spirit.energy),
        },
        player: {
          x: HERO_POS.x,
          y: HERO_POS.y,
          z: HERO_POS.z,
          hp: combat.heroHp,
          ultReady: combat.canCastUltimate(),
        },
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.round(seconds / (1 / 60)));
        const stepDt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          stepSimulation(Math.min(0.05, stepDt));
        }
        syncWindowGame();
      },
      pause() {
        if (screen === 'playing') togglePause('pause');
      },
      resume() {
        if (screen === 'paused') togglePause('pause');
      },
      startNewRun,
      forceMatchTest() {
        return board.triggerHintMove();
      },
      upgradeTroopTest(type: TroopType) {
        return combat.upgradeTroop(type);
      },
      castSkillTest(color: GemColor) {
        return combat.castHeroSkill(color);
      },
    };
  }
  syncWindowGame();

  window.__pfAppReady = true;
  if (window.__pfPendingStart) {
    startNewRun();
  }

  const timer = new THREE.Timer();
  let renderErrorLogged = false;
  function animate(now: number): void {
    timer.update(now);
    const dt = Math.min(0.05, Math.max(0.001, timer.getDelta()));
    try {
      stepSimulation(dt);
      bf.render();
      board.render();
      energyLink.render();
    } catch (err) {
      if (!renderErrorLogged) {
        renderErrorLogged = true;
        console.error('Frame error:', err);
      }
    }
    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);
}

if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', () => {
    void bootstrap();
  });
} else {
  void bootstrap();
}
