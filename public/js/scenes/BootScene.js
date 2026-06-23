import { LEVELS, TILE } from '../levels.js';
import { PhotoStore, PHOTO_TEXTURE } from '../photo/PhotoStore.js';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  async create() {
    this.makeDefaultAvatar();
    this.makeCloud();
    this.makeCoin();
    this.makeEnemy();
    this.makeEnemyGhost();
    this.makeEnemySpike();
    this.makeSpike();
    this.makeFlag();
    this.makeHeart();
    LEVELS.forEach((lvl, i) => this.makeThemeTiles(i, lvl.theme));

    // Сервер всегда в приоритете — так фото одинаковое на всех устройствах.
    let saved = await PhotoStore.loadRemote();
    if (!saved) {
      saved = PhotoStore.load();
      if (saved) PhotoStore._syncToServer(saved);
    }
    if (saved) {
      try { await PhotoStore.applyToTextures(this.textures, saved); }
      catch { /* битые данные — останется дефолт */ }
    }

    this.scene.start('MenuScene');
  }

  makeDefaultAvatar() {
    const s = 128;
    const g = this.add.graphics();
    g.fillStyle(0x4cc9f0, 1);
    g.fillCircle(s / 2, s / 2, s / 2 - 6);
    g.fillStyle(0x0d1b2a, 1);
    g.fillCircle(s * 0.37, s * 0.43, 9);
    g.fillCircle(s * 0.63, s * 0.43, 9);
    g.lineStyle(7, 0x0d1b2a, 1);
    g.beginPath();
    g.arc(s / 2, s * 0.56, 26, 0.15 * Math.PI, 0.85 * Math.PI);
    g.strokePath();
    g.lineStyle(8, 0xffffff, 1);
    g.strokeCircle(s / 2, s / 2, s / 2 - 6);
    g.generateTexture('player-default', s, s);
    g.destroy();
  }

  makeCloud() {
    const w = 160, h = 80;
    const g = this.add.graphics();
    g.fillStyle(0xffffff, 1);
    g.fillCircle(w * 0.30, h * 0.62, 26);
    g.fillCircle(w * 0.50, h * 0.48, 34);
    g.fillCircle(w * 0.70, h * 0.60, 28);
    g.fillRoundedRect(w * 0.20, h * 0.58, w * 0.62, 22, 12);
    g.generateTexture('cloud', w, h);
    g.destroy();
  }

  makeCoin() {
    const s = 32;
    const g = this.add.graphics();
    g.fillStyle(0xffc83d, 1);
    g.fillCircle(s / 2, s / 2, s / 2 - 2);
    g.lineStyle(3, 0xe09e10, 1);
    g.strokeCircle(s / 2, s / 2, s / 2 - 2);
    g.fillStyle(0xfff2b0, 1);
    g.fillCircle(s * 0.4, s * 0.38, 4);
    g.generateTexture('coin', s, s);
    g.destroy();
  }

  makeEnemy() {
    const s = 48;
    const g = this.add.graphics();
    g.fillStyle(0x3a3a4a, 1);
    g.fillRect(s * 0.26, s * 0.82, 9, 8);
    g.fillRect(s * 0.58, s * 0.82, 9, 8);
    g.fillStyle(0xd64550, 1);
    g.fillCircle(s / 2, s * 0.5, s * 0.38);
    g.fillStyle(0xffffff, 1);
    g.fillCircle(s * 0.38, s * 0.45, 7);
    g.fillCircle(s * 0.62, s * 0.45, 7);
    g.fillStyle(0x1a1a22, 1);
    g.fillCircle(s * 0.4, s * 0.46, 3.5);
    g.fillCircle(s * 0.6, s * 0.46, 3.5);
    g.fillStyle(0xffffff, 1);
    g.fillTriangle(s * 0.42, s * 0.62, s * 0.5, 0.62 * s, s * 0.46, s * 0.7);
    g.fillTriangle(s * 0.5, s * 0.62, s * 0.58, 0.62 * s, s * 0.54, s * 0.7);
    g.generateTexture('enemy', s, s);
    g.destroy();
  }

  makeEnemyGhost() {
    const w = 46, h = 54;
    const g = this.add.graphics();
    // Волнистый низ — три бугорка
    g.fillStyle(0x7744cc, 1);
    g.fillCircle(9,  h - 11, 10);
    g.fillCircle(23, h - 8,  11);
    g.fillCircle(37, h - 11, 10);
    // Основное тело
    g.fillStyle(0x9966ff, 1);
    g.fillEllipse(w / 2, h * 0.41, 42, h * 0.71);
    // Блик сверху
    g.fillStyle(0xccbbff, 0.55);
    g.fillEllipse(w / 2 - 4, h * 0.22, 18, 12);
    // Глаза — белые
    g.fillStyle(0xffffff, 1);
    g.fillEllipse(w * 0.31, h * 0.37, 15, 18);
    g.fillEllipse(w * 0.69, h * 0.37, 15, 18);
    // Зрачки
    g.fillStyle(0x1a0044, 1);
    g.fillCircle(w * 0.31, h * 0.395, 5);
    g.fillCircle(w * 0.69, h * 0.395, 5);
    // Блики на зрачках
    g.fillStyle(0xffffff, 1);
    g.fillCircle(w * 0.295, h * 0.375, 2);
    g.fillCircle(w * 0.675, h * 0.375, 2);
    // Рот — кривая
    g.lineStyle(3, 0x3a0066, 1);
    g.beginPath();
    g.arc(w / 2, h * 0.59, 8, 0.18 * Math.PI, 0.82 * Math.PI, false);
    g.strokePath();
    g.generateTexture('enemy-ghost', w, h);
    g.destroy();
  }

  makeEnemySpike() {
    const s = 50;
    const cx = s / 2, cy = s / 2;
    const inner = 16, outer = 25;
    const n = 8;
    const g = this.add.graphics();
    // Шипы
    g.fillStyle(0xcc2200, 1);
    for (let i = 0; i < n; i++) {
      const a  = (i / n) * Math.PI * 2 - Math.PI / 2;
      const a1 = a - Math.PI / n;
      const a2 = a + Math.PI / n;
      g.fillTriangle(
        cx + Math.cos(a1) * inner, cy + Math.sin(a1) * inner,
        cx + Math.cos(a2) * inner, cy + Math.sin(a2) * inner,
        cx + Math.cos(a)  * outer, cy + Math.sin(a)  * outer,
      );
    }
    // Тело
    g.fillStyle(0xff5522, 1);
    g.fillCircle(cx, cy, inner + 1);
    // Блик
    g.fillStyle(0xff8866, 1);
    g.fillEllipse(cx - 3, cy - 5, 9, 7);
    // Глаза
    g.fillStyle(0x1a0000, 1);
    g.fillCircle(cx - 5, cy - 2, 4);
    g.fillCircle(cx + 5, cy - 2, 4);
    // Злые брови
    g.lineStyle(3, 0x1a0000, 1);
    g.beginPath(); g.moveTo(cx - 11, cy - 9); g.lineTo(cx - 3, cy - 6); g.strokePath();
    g.beginPath(); g.moveTo(cx + 11, cy - 9); g.lineTo(cx + 3, cy - 6); g.strokePath();
    g.generateTexture('enemy-spike', s, s);
    g.destroy();
  }

  makeSpike() {
    const w = 48, h = 26;
    const g = this.add.graphics();
    g.fillStyle(0xb8c0d0, 1);
    g.lineStyle(2, 0x5a647a, 1);
    for (let i = 0; i < 3; i++) {
      const x = i * 16;
      g.fillTriangle(x, h, x + 8, 0, x + 16, h);
      g.strokeTriangle(x, h, x + 8, 0, x + 16, h);
    }
    g.generateTexture('spike', w, h);
    g.destroy();
  }

  makeFlag() {
    const w = 48, h = 96;
    const g = this.add.graphics();
    g.fillStyle(0xdddddd, 1);
    g.fillRect(w * 0.18, 4, 5, h - 4);
    g.fillStyle(0xffffff, 1);
    g.fillCircle(w * 0.2 + 2, 6, 5);
    g.fillStyle(0xff3b6b, 1);
    g.fillTriangle(w * 0.18 + 5, 10, w * 0.18 + 5, 48, w * 0.9, 29);
    g.generateTexture('flag', w, h);
    g.destroy();
  }

  makeHeart() {
    const s = 28;
    const g = this.add.graphics();
    g.fillStyle(0xff5d73, 1);
    g.fillCircle(s * 0.33, s * 0.34, s * 0.22);
    g.fillCircle(s * 0.67, s * 0.34, s * 0.22);
    g.fillTriangle(s * 0.12, s * 0.42, s * 0.88, s * 0.42, s * 0.5, s * 0.9);
    g.generateTexture('heart', s, s);
    g.destroy();
  }

  makeThemeTiles(i, theme) {
    const gg = this.add.graphics();
    gg.fillStyle(theme.ground, 1);
    gg.fillRect(0, 0, TILE, TILE);
    gg.fillStyle(theme.grass, 1);
    gg.fillRect(0, 0, TILE, 12);
    gg.fillStyle(0x000000, 0.12);
    gg.fillRect(0, 12, TILE, 3);
    gg.generateTexture(`ground-${i}`, TILE, TILE);
    gg.destroy();

    const w = TILE, h = 24;
    const gp = this.add.graphics();
    gp.fillStyle(theme.platform, 1);
    gp.fillRoundedRect(0, 0, w, h, 6);
    gp.fillStyle(theme.platformTop, 1);
    gp.fillRoundedRect(2, 2, w - 4, 7, 4);
    gp.generateTexture(`platform-${i}`, w, h);
    gp.destroy();

    const hw = 320, hh = 180;
    const gh = this.add.graphics();
    gh.fillStyle(theme.hill, 1);
    gh.fillEllipse(hw / 2, hh, hw, hh * 2);
    gh.generateTexture(`hill-${i}`, hw, hh);
    gh.destroy();
  }
}
