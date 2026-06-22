// ──────────────────────────────────────────────────────────────
// LevelSelectScene — карточки уровней с превью темы.
// Тап по карточке запускает GameScene с нужным индексом.
// ──────────────────────────────────────────────────────────────
import { GAME } from '../config.js';
import { LEVELS } from '../levels.js';
import { makeButton } from '../ui/Button.js';

export class LevelSelectScene extends Phaser.Scene {
  constructor() {
    super('LevelSelectScene');
  }

  create() {
    const cx = GAME.WIDTH / 2;

    const bg = this.add.graphics();
    bg.fillGradientStyle(0x16243f, 0x16243f, 0x2a3b5e, 0x3a4a78, 1);
    bg.fillRect(0, 0, GAME.WIDTH, GAME.HEIGHT);

    this.add.text(cx, 90, 'Выбери уровень', {
      fontSize: '32px', fontStyle: 'bold', color: '#ffffff',
    }).setOrigin(0.5);

    const cardW = 300, cardH = 130, gap = 24;
    const startY = 200;
    LEVELS.forEach((lvl, i) => {
      this._makeCard(cx, startY + i * (cardH + gap), cardW, cardH, lvl);
    });

    makeButton(this, cx, GAME.HEIGHT - 70, 200, 56, '‹ Назад',
      () => this.scene.start('MenuScene'),
      { fill: 0x394867, fillTop: 0x55668c, fontSize: 18 });
  }

  _makeCard(x, y, w, h, lvl) {
    const t = lvl.theme;

    // Фон карточки в цвете неба уровня.
    const g = this.add.graphics();
    g.fillStyle(t.skyTop, 1);
    g.fillRoundedRect(-w / 2, -h / 2, w, h, 16);
    // «Земля» снизу карточки — превью темы.
    g.fillStyle(t.ground, 1);
    g.fillRoundedRect(-w / 2, h / 2 - 34, w, 34, { tl: 0, tr: 0, bl: 16, br: 16 });
    g.fillStyle(t.grass, 1);
    g.fillRect(-w / 2, h / 2 - 34, w, 8);
    g.lineStyle(2, 0xffffff, 0.25);
    g.strokeRoundedRect(-w / 2, -h / 2, w, h, 16);

    const title = this.add.text(-w / 2 + 18, -h / 2 + 16, lvl.name, {
      fontSize: '22px', fontStyle: 'bold', color: '#0d1b2a',
    });
    const sub = this.add.text(-w / 2 + 18, -h / 2 + 48, lvl.subtitle, {
      fontSize: '15px', color: '#0d1b2a',
    }).setAlpha(0.7);
    const num = this.add.text(w / 2 - 18, -h / 2 + 14, `${lvl.id + 1}`, {
      fontSize: '40px', fontStyle: 'bold', color: '#ffffff',
    }).setOrigin(1, 0).setAlpha(0.55);

    const card = this.add.container(x, y, [g, title, sub, num]).setSize(w, h);
    card.setInteractive(
      new Phaser.Geom.Rectangle(-w / 2, -h / 2, w, h),
      Phaser.Geom.Rectangle.Contains
    );
    card.on('pointerdown', () => card.setScale(0.97));
    const up = () => card.setScale(1);
    card.on('pointerup', () => { up(); this.scene.start('GameScene', { level: lvl.id }); });
    card.on('pointerout', up);
    card.on('pointerupoutside', up);
  }
}
