// ──────────────────────────────────────────────────────────────
// BootScene — программно генерируем всю графику (без внешних ассетов):
// темовые тайлы земли/платформ для каждого уровня, облака, холмы,
// дефолтный аватар. Подгружаем сохранённое фото и идём в меню.
// ──────────────────────────────────────────────────────────────
import { LEVELS, TILE } from '../levels.js';
import { PhotoStore } from '../photo/PhotoStore.js';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  async create() {
    this.makeDefaultAvatar();
    this.makeCloud();
    this.makeCoin();
    this.makeEnemy();
    this.makeSpike();
    this.makeFlag();
    this.makeHeart();
    LEVELS.forEach((lvl, i) => this.makeThemeTiles(i, lvl.theme));

    // Загружаем фото: сначала localStorage, при промахе — с сервера.
    let saved = PhotoStore.load();
    if (!saved) saved = await PhotoStore.loadRemote();
    if (saved) {
      try { await PhotoStore.applyToTextures(this.textures, saved); }
      catch { /* битые данные — игнор, останется дефолт */ }
    }

    this.scene.start('MenuScene');
  }

  // Дефолтный аватар: круглый «жетон» со смайлом + белое кольцо.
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

  // Пушистое облако (тинтуется под тему уровня).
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

  // Монетка — золотой кружок с бликом.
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

  // Враг — сердитый «колобок» с глазами, зубами и ножками.
  makeEnemy() {
    const s = 48;
    const g = this.add.graphics();
    g.fillStyle(0x3a3a4a, 1); // ножки
    g.fillRect(s * 0.26, s * 0.82, 9, 8);
    g.fillRect(s * 0.58, s * 0.82, 9, 8);
    g.fillStyle(0xd64550, 1); // тело
    g.fillCircle(s / 2, s * 0.5, s * 0.38);
    g.fillStyle(0xffffff, 1); // глаза
    g.fillCircle(s * 0.38, s * 0.45, 7);
    g.fillCircle(s * 0.62, s * 0.45, 7);
    g.fillStyle(0x1a1a22, 1);
    g.fillCircle(s * 0.4, s * 0.46, 3.5);
    g.fillCircle(s * 0.6, s * 0.46, 3.5);
    g.fillStyle(0xffffff, 1); // зубы
    g.fillTriangle(s * 0.42, s * 0.62, s * 0.5, 0.62 * s, s * 0.46, s * 0.7);
    g.fillTriangle(s * 0.5, s * 0.62, s * 0.58, 0.62 * s, s * 0.54, s * 0.7);
    g.generateTexture('enemy', s, s);
    g.destroy();
  }

  // Шипы — ряд острых треугольников.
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

  // Цель уровня — флажок на шесте.
  makeFlag() {
    const w = 48, h = 96;
    const g = this.add.graphics();
    g.fillStyle(0xdddddd, 1);          // шест
    g.fillRect(w * 0.18, 4, 5, h - 4);
    g.fillStyle(0xffffff, 1);
    g.fillCircle(w * 0.2 + 2, 6, 5);   // навершие
    g.fillStyle(0xff3b6b, 1);          // флаг
    g.fillTriangle(w * 0.18 + 5, 10, w * 0.18 + 5, 48, w * 0.9, 29);
    g.generateTexture('flag', w, h);
    g.destroy();
  }

  // Сердце для HUD (жизни).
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

  // Темовые тайлы: земля (с травой сверху) и платформа (со светлой кромкой).
  makeThemeTiles(i, theme) {
    // Земля 48×48
    const gg = this.add.graphics();
    gg.fillStyle(theme.ground, 1);
    gg.fillRect(0, 0, TILE, TILE);
    gg.fillStyle(theme.grass, 1);
    gg.fillRect(0, 0, TILE, 12);
    gg.fillStyle(0x000000, 0.12);
    gg.fillRect(0, 12, TILE, 3);
    gg.generateTexture(`ground-${i}`, TILE, TILE);
    gg.destroy();

    // Платформа 48×24 со скруглением и подсветкой
    const w = TILE, h = 24;
    const gp = this.add.graphics();
    gp.fillStyle(theme.platform, 1);
    gp.fillRoundedRect(0, 0, w, h, 6);
    gp.fillStyle(theme.platformTop, 1);
    gp.fillRoundedRect(2, 2, w - 4, 7, 4);
    gp.generateTexture(`platform-${i}`, w, h);
    gp.destroy();

    // Холм для параллакса (полукруг), тинтуется темой.
    const hw = 320, hh = 180;
    const gh = this.add.graphics();
    gh.fillStyle(theme.hill, 1);
    gh.fillEllipse(hw / 2, hh, hw, hh * 2);
    gh.generateTexture(`hill-${i}`, hw, hh);
    gh.destroy();
  }
}
