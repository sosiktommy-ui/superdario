// ──────────────────────────────────────────────────────────────
// Экраны между/после уровней: «уровень пройден», «игра окончена»,
// «победа». Все рисуют затемнённый градиент + текст + кнопки.
// ──────────────────────────────────────────────────────────────
import { GAME } from '../config.js';
import { LEVELS } from '../levels.js';
import { makeButton } from '../ui/Button.js';

function drawBackdrop(scene) {
  const g = scene.add.graphics();
  g.fillGradientStyle(0x0b1426, 0x0b1426, 0x1f2d4d, 0x2a3b5e, 1);
  g.fillRect(0, 0, GAME.WIDTH, GAME.HEIGHT);
}

function title(scene, text, color, y = 230) {
  scene.add.text(GAME.WIDTH / 2, y, text, {
    fontSize: '44px', fontStyle: 'bold', color, align: 'center',
  }).setOrigin(0.5).setShadow(0, 4, '#000', 8);
}

function scoreLine(scene, score, y = 320) {
  scene.add.text(GAME.WIDTH / 2, y, `Очки: ${score}`, {
    fontSize: '26px', color: '#ffe07a', fontStyle: 'bold',
  }).setOrigin(0.5);
}

export class LevelCompleteScene extends Phaser.Scene {
  constructor() { super('LevelCompleteScene'); }
  init(d) { this.levelIndex = d.levelIndex; this.score = d.score; }
  create() {
    const cx = GAME.WIDTH / 2;
    drawBackdrop(this);
    title(this, 'Уровень\nпройден!', '#9bffb0');
    scoreLine(this, this.score, 360);
    this.add.image(cx, 470, 'flag').setScale(1.4);

    makeButton(this, cx, 600, 260, 64, 'Дальше  ▶',
      () => this.scene.start('GameScene', { level: this.levelIndex + 1, score: this.score }),
      { fill: 0x2a9d8f, fillTop: 0x52d1bd });
    makeButton(this, cx, 680, 260, 56, 'В меню',
      () => this.scene.start('MenuScene'),
      { fill: 0x394867, fillTop: 0x55668c, fontSize: 18 });
  }
}

export class GameOverScene extends Phaser.Scene {
  constructor() { super('GameOverScene'); }
  init(d) { this.levelIndex = d.levelIndex; this.score = d.score; }
  create() {
    const cx = GAME.WIDTH / 2;
    drawBackdrop(this);
    title(this, 'Игра\nокончена', '#ff8a9b');
    scoreLine(this, this.score, 360);

    makeButton(this, cx, 560, 260, 64, '↻  Заново',
      () => this.scene.start('GameScene', { level: this.levelIndex, score: 0 }),
      { fill: 0xc44536, fillTop: 0xe06a4a });
    makeButton(this, cx, 640, 260, 56, 'Выбор уровня',
      () => this.scene.start('LevelSelectScene'),
      { fill: 0x394867, fillTop: 0x55668c, fontSize: 18 });
    makeButton(this, cx, 712, 260, 56, 'В меню',
      () => this.scene.start('MenuScene'),
      { fill: 0x394867, fillTop: 0x55668c, fontSize: 18 });
  }
}

export class WinScene extends Phaser.Scene {
  constructor() { super('WinScene'); }
  init(d) { this.score = d.score; }
  create() {
    const cx = GAME.WIDTH / 2;
    drawBackdrop(this);
    title(this, '🏆 ПОБЕДА!', '#ffe07a', 250);
    this.add.text(cx, 320, 'Все уровни пройдены', {
      fontSize: '18px', color: '#cfe0ff',
    }).setOrigin(0.5);
    scoreLine(this, this.score, 380);

    // Превью персонажа-победителя.
    const key = this.textures.exists('player-photo') ? 'player-photo' : 'player-default';
    this.add.image(cx, 480, key).setDisplaySize(120, 120);

    makeButton(this, cx, 600, 260, 64, 'Сыграть снова',
      () => this.scene.start('GameScene', { level: 0, score: 0 }),
      { fill: 0x2a9d8f, fillTop: 0x52d1bd, fontSize: 20 });
    makeButton(this, cx, 680, 260, 56, 'В меню',
      () => this.scene.start('MenuScene'),
      { fill: 0x394867, fillTop: 0x55668c, fontSize: 18 });
  }
}
