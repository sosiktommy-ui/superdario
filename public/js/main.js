// ──────────────────────────────────────────────────────────────
// Точка входа: создаём игру Phaser с адаптивным масштабом.
// Phaser подключён глобально (window.Phaser) скриптом из /vendor.
// ──────────────────────────────────────────────────────────────
import { GAME, PHYSICS } from './config.js';
import { BootScene } from './scenes/BootScene.js';
import { MenuScene } from './scenes/MenuScene.js';
import { LevelSelectScene } from './scenes/LevelSelectScene.js';
import { GameScene } from './scenes/GameScene.js';
import { LevelCompleteScene, GameOverScene, WinScene } from './scenes/EndScenes.js';

const config = {
  type: Phaser.AUTO,
  parent: 'game-root',
  backgroundColor: GAME.BG_COLOR,
  // FIT: сохраняем пропорции и вписываем канвас в экран целиком,
  // CENTER_BOTH: центрируем. Подходит для любого телефона/десктопа.
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: GAME.WIDTH,
    height: GAME.HEIGHT,
  },
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { y: PHYSICS.GRAVITY_Y },
      debug: false,
    },
  },
  // Чёткие пиксели для placeholder-примитивов.
  render: { pixelArt: false, antialias: true },
  scene: [
    BootScene, MenuScene, LevelSelectScene, GameScene,
    LevelCompleteScene, GameOverScene, WinScene,
  ],
};

// Экземпляр игры. Кладём в window.game — удобно для отладки в консоли.
window.game = new Phaser.Game(config);
