import Phaser from 'phaser';
import { SoundManager } from './audio';
import { loadSaveData } from './platform';
import { GameScene } from './scenes/GameScene';

async function bootstrap(): Promise<void> {
  // Wait briefly for OFL web fonts so canvas text uses loaded fonts
  try {
    await Promise.race([
      document.fonts.ready,
      new Promise((resolve) => setTimeout(resolve, 600)),
    ]);
  } catch {
    // Continue if FontFaceSet unavailable
  }

  const saveData = await loadSaveData();
  const soundMgr = new SoundManager();

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-root',
    backgroundColor: '#FFF3E8',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [GameScene],
  });

  game.scene.start('GameScene', { saveData, soundMgr });
}

bootstrap();
