import Phaser from 'phaser';
import { TidelightScene } from './scenes/TidelightScene';

async function boot(): Promise<void> {
  try {
    await Promise.race([
      document.fonts.ready,
      new Promise<void>((resolve) => setTimeout(resolve, 1200)),
    ]);
  } catch {
    // Proceed cleanly if font API unavailable
  }

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-root',
    width: window.innerWidth || 1280,
    height: window.innerHeight || 720,
    backgroundColor: '#070d1c',
    render: {
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      antialias: true,
    },
    scale: {
      mode: Phaser.Scale.NONE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    scene: [TidelightScene],
  };

  new Phaser.Game(config);
}

void boot();
