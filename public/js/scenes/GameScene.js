import { GAME, PHYSICS, RULES } from '../config.js';
import { LEVELS, TILE, GROUND_TOP } from '../levels.js';
import { PHOTO_TEXTURE } from '../photo/PhotoStore.js';
import { Controls } from '../controls/Controls.js';
import { makeButton } from '../ui/Button.js';

export class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
  }

  init(data) {
    this.levelIndex = data?.level ?? 0;
    this.level = LEVELS[this.levelIndex];
    this.score = data?.score ?? 0;
    this.lives = RULES.START_LIVES;
    this.levelDone = false;
    this.invuln = false;
  }

  create() {
    const lvl = this.level;
    const worldW = lvl.worldWidth;

    this.physics.world.setBounds(0, -200, worldW, GAME.HEIGHT + 700);
    this.cameras.main.setBounds(0, 0, worldW, GAME.HEIGHT);

    this._createBackground(lvl.theme, worldW);
    this._createPlatforms(lvl);
    this._createSpikes(lvl);
    this._createCoins(lvl);
    this._createEnemies(lvl);
    this._createGoal(lvl);
    this._createPlayer(lvl);

    this.physics.add.collider(this.player, this.platforms);
    this.physics.add.collider(this.enemies, this.platforms);
    this.physics.add.overlap(this.player, this.coins,   this._collectCoin,   null, this);
    this.physics.add.overlap(this.player, this.enemies, this._hitEnemy,      null, this);
    this.physics.add.overlap(this.player, this.spikes,  () => this._hurt('spike'), null, this);
    this.physics.add.overlap(this.player, this.goal,    this._completeLevel, null, this);

    this.cameras.main.startFollow(this.player, true, 0.12, 0.12);
    this.cameras.main.setDeadzone(120, 200);

    this.controls = new Controls(this);
    this._createHud(lvl);

    this.coyoteTimer   = 0;
    this.jumpBufferTimer = 0;
    this.isJumping     = false;
  }

  // ── Фон ─────────────────────────────────────────────────────
  _createBackground(t, worldW) {
    const sky = this.add.graphics().setScrollFactor(0).setDepth(-30);
    sky.fillGradientStyle(t.skyTop, t.skyTop, t.skyBottom, t.skyBottom, 1);
    sky.fillRect(0, 0, GAME.WIDTH, GAME.HEIGHT);

    if (t.night) {
      const stars = this.add.graphics().setScrollFactor(0.1).setDepth(-25);
      stars.fillStyle(0xffffff, 0.8);
      for (let i = 0; i < 70; i++) {
        stars.fillCircle(
          Phaser.Math.Between(0, GAME.WIDTH), Phaser.Math.Between(0, GAME.HEIGHT * 0.6),
          Phaser.Math.FloatBetween(0.5, 1.6)
        );
      }
    }

    const hillKey = `hill-${this.levelIndex}`;
    for (let x = 0; x < worldW; x += 280) {
      this.add.image(x, GAME.HEIGHT - TILE + 20, hillKey)
        .setOrigin(0.5, 1).setScrollFactor(0.4).setDepth(-20)
        .setScale(Phaser.Math.FloatBetween(0.8, 1.2));
    }
    for (let i = 0; i < Math.ceil(worldW / 320); i++) {
      this.add.image(Phaser.Math.Between(0, worldW), Phaser.Math.Between(60, 300), 'cloud')
        .setTint(t.cloud).setAlpha(t.cloudAlpha).setScrollFactor(0.65).setDepth(-15)
        .setScale(Phaser.Math.FloatBetween(0.6, 1.1));
    }
  }

  // ── Платформы и земля ───────────────────────────────────────
  _createPlatforms(lvl) {
    this.platforms = this.physics.add.staticGroup();
    const groundKey = `ground-${this.levelIndex}`;
    const platKey   = `platform-${this.levelIndex}`;

    for (const [x0, x1] of lvl.groundSegments) {
      for (let x = x0; x < x1; x += TILE) {
        this.platforms.create(x + TILE / 2, GROUND_TOP + TILE / 2, groundKey);
      }
    }
    for (const [x, y, count] of lvl.platforms) {
      for (let i = 0; i < count; i++) {
        this.platforms.create(x + i * TILE + TILE / 2, y, platKey);
      }
    }
  }

  _createSpikes(lvl) {
    this.spikes = this.physics.add.staticGroup();
    for (const [x, count] of lvl.spikes ?? []) {
      for (let i = 0; i < count; i++) {
        const s = this.spikes.create(x + i * TILE + TILE / 2, GROUND_TOP - 13, 'spike');
        s.body.setSize(TILE, 16).setOffset(0, 10);
      }
    }
  }

  _createCoins(lvl) {
    this.coins = this.physics.add.group({ allowGravity: false, immovable: true });
    for (const [x, y] of lvl.coins ?? []) {
      const c = this.coins.create(x, y, 'coin');
      this.tweens.add({
        targets: c, y: y - 8, duration: 700, yoyo: true, repeat: -1,
        ease: 'Sine.inOut', delay: Phaser.Math.Between(0, 600),
      });
    }
  }

  _createEnemies(lvl) {
    this.enemies = this.physics.add.group();
    for (const e of lvl.enemies ?? []) {
      const startY = e.y ?? GROUND_TOP - 24;
      const enemy  = this.enemies.create(e.x, startY, 'enemy');
      enemy.setDisplaySize(40, 40).setCollideWorldBounds(false);
      enemy.body.setSize(enemy.width * 0.8, enemy.height * 0.8);
      enemy.minX = e.min; enemy.maxX = e.max;
      enemy.speed = e.speed; enemy.dir = 1;
      enemy.setVelocityX(e.speed);
    }
  }

  _createGoal(lvl) {
    this.goal = this.physics.add.staticGroup();
    const flag = this.goal.create(lvl.goal.x, GROUND_TOP, 'flag').setOrigin(0.5, 1);
    flag.body.setSize(30, 96);
    flag.refreshBody();
    this.tweens.add({ targets: flag, scaleX: 0.92, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  }

  // ── Персонаж (фото + тело) ──────────────────────────────────
  _createPlayer(lvl) {
    // player-body = составная текстура (фото + тело), 68×103 натив
    const key = this.textures.exists('player-body') ? 'player-body'
      : this.textures.exists(PHOTO_TEXTURE) ? PHOTO_TEXTURE
      : 'player-default';

    this.spawnX = lvl.spawn.x;
    this.spawnY = GROUND_TOP - 90;
    this.player = this.physics.add.sprite(this.spawnX, this.spawnY, key);

    if (key === 'player-body') {
      // Отображаем крупнее — тело хорошо видно
      this.player.setDisplaySize(82, 126);
      // Физическое тело — только торс+ноги, без выступающих рук
      this.player.body.setSize(40, 110).setOffset(
        (this.player.width - 40) / 2,
        (this.player.height - 110) / 2
      );
    } else {
      this.player.setDisplaySize(60, 60);
      this.player.body.setSize(42, 52).setOffset(
        (this.player.width - 42) / 2,
        (this.player.height - 52) / 2
      );
    }

    this.player.body.setMaxVelocityY(1700);
    this.baseScaleX = this.player.scaleX;
    this.baseScaleY = this.player.scaleY;
    this.wasOnGround = true;
    this._squashUntil = 0;
  }

  // ── HUD ─────────────────────────────────────────────────────
  _createHud(lvl) {
    const W = GAME.WIDTH;
    const sf = 0; // scroll factor

    // Чёрная полупрозрачная полоска сверху (чтобы всё читалось)
    const bar = this.add.graphics().setScrollFactor(sf).setDepth(998);
    bar.fillStyle(0x000000, 0.38);
    bar.fillRect(0, 0, W, 56);

    // Название уровня — по центру
    this.add.text(W / 2, 20, lvl.name, {
      fontSize: '16px', fontStyle: 'bold', color: '#ffffff',
    }).setOrigin(0.5, 0.5).setScrollFactor(sf).setDepth(1000)
      .setShadow(0, 2, '#000', 4);

    // Кнопка «Меню» — слева
    makeButton(this, 46, 20, 78, 32, '‹ Меню',
      () => this.scene.start('MenuScene'),
      { fill: 0x394867, fillTop: 0x55668c, fontSize: 13 })
      .setScrollFactor(sf).setDepth(1000);

    // Монета + счёт — справа
    this.add.image(W - 80, 28, 'coin')
      .setScale(0.75).setScrollFactor(sf).setDepth(1000);
    this.scoreText = this.add.text(W - 56, 28, '0', {
      fontSize: '20px', fontStyle: 'bold', color: '#ffe07a',
    }).setOrigin(0, 0.5).setScrollFactor(sf).setDepth(1000).setShadow(0, 2, '#000', 3);
    this._updateScore(0);

    // Жизни — правее монеты (строчкой), мелко
    this.hearts = [];
    for (let i = 0; i < RULES.START_LIVES; i++) {
      this.hearts.push(
        this.add.image(W - 80 - (RULES.START_LIVES - 1 - i) * 24, 46, 'heart')
          .setScale(0.65).setScrollFactor(sf).setDepth(1000)
      );
    }
  }

  _updateScore(add) {
    this.score += add;
    this.scoreText.setText(`${this.score}`);
  }

  _updateHearts() {
    this.hearts.forEach((h, i) => h.setAlpha(i < this.lives ? 1 : 0.2));
  }

  // ── Взаимодействия ──────────────────────────────────────────
  _collectCoin(player, coin) {
    coin.disableBody(true, true);
    this._updateScore(RULES.COIN_SCORE);
    this._popText(coin.x, coin.y, `+${RULES.COIN_SCORE}`, '#ffe07a');
  }

  _hitEnemy(player, enemy) {
    if (!enemy.active) return;
    const stomp = this.player.body.velocity.y > 0
      && this.player.body.bottom <= enemy.body.top + 18;
    if (stomp) {
      enemy.disableBody(true, true);
      this.player.setVelocityY(PHYSICS.STOMP_BOUNCE);
      this.isJumping = true;
      this._updateScore(RULES.ENEMY_SCORE);
      this._popText(enemy.x, enemy.y - 10, `+${RULES.ENEMY_SCORE}`, '#9bffb0');
    } else {
      this._hurt('enemy', enemy.x);
    }
  }

  _hurt(cause, fromX = 0) {
    if (this.invuln || this.levelDone) return;
    this.lives -= 1;
    this._updateHearts();
    this.cameras.main.shake(180, 0.012);

    if (this.lives <= 0) {
      this.scene.start('GameOverScene', { levelIndex: this.levelIndex, score: this.score });
      return;
    }

    if (cause === 'fall') {
      this.player.setVelocity(0, 0).setPosition(this.spawnX, this.spawnY);
    } else if (cause === 'enemy') {
      const dir = fromX < this.player.x ? 1 : -1;
      this.player.setVelocity(dir * 240, -340);
    }

    this.invuln = true;
    const flash = this.tweens.add({
      targets: this.player, alpha: 0.25, duration: 120, yoyo: true, repeat: -1,
    });
    this.time.delayedCall(RULES.INVULN_MS, () => {
      this.invuln = false; flash.stop(); this.player.setAlpha(1);
    });
  }

  _completeLevel() {
    if (this.levelDone) return;
    this.levelDone = true;
    this.player.setVelocity(0, 0);
    this.player.body.setAccelerationX(0);

    const isLast = this.levelIndex >= LEVELS.length - 1;
    this.time.delayedCall(400, () => {
      if (isLast) this.scene.start('WinScene', { score: this.score });
      else this.scene.start('LevelCompleteScene', { levelIndex: this.levelIndex, score: this.score });
    });
  }

  _popText(x, y, label, color) {
    const t = this.add.text(x, y, label, {
      fontSize: '18px', fontStyle: 'bold', color,
    }).setOrigin(0.5).setDepth(1200);
    this.tweens.add({
      targets: t, y: y - 36, alpha: 0, duration: 650, ease: 'Quad.out',
      onComplete: () => t.destroy(),
    });
  }

  // ── Главный цикл ────────────────────────────────────────────
  update(time, delta) {
    if (this.levelDone) return;
    const p = this.player;
    const onGround = p.body.blocked.down || p.body.touching.down;

    this.coyoteTimer = onGround ? PHYSICS.COYOTE_MS : this.coyoteTimer - delta;
    if (this.controls.consumeJumpPress()) this.jumpBufferTimer = PHYSICS.JUMP_BUFFER_MS;
    else this.jumpBufferTimer -= delta;

    const dir = this.controls.moveX;
    p.setDragX(onGround ? PHYSICS.DRAG_GROUND : PHYSICS.DRAG_AIR);
    if (dir !== 0) {
      p.setAccelerationX(dir * (onGround ? PHYSICS.ACCEL : PHYSICS.AIR_ACCEL));
      p.setFlipX(dir < 0);
    } else {
      p.setAccelerationX(0);
    }

    if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0) {
      p.setVelocityY(PHYSICS.JUMP_VELOCITY);
      this.jumpBufferTimer = 0; this.coyoteTimer = 0; this.isJumping = true;
      this._squash(0.82, 1.18);
    }
    if (this.isJumping && !this.controls.jumpHeld && p.body.velocity.y < 0) {
      p.body.velocity.y *= PHYSICS.JUMP_CUT;
      this.isJumping = false;
    }
    if (onGround) this.isJumping = false;

    if (onGround && !this.wasOnGround) this._squash(1.22, 0.8);
    this.wasOnGround = onGround;

    // «Дыхание» в покое
    if (dir === 0 && onGround && time > this._squashUntil) {
      const b = 1 + Math.sin(time / 280) * 0.025;
      p.setScale(this.baseScaleX * b, this.baseScaleY * (2 - b));
    }

    // Патруль врагов
    this.enemies.children.iterate((e) => {
      if (!e || !e.active) return;
      if (e.x <= e.minX && e.dir < 0)      { e.dir = 1;  e.setVelocityX(e.speed);  e.setFlipX(true); }
      else if (e.x >= e.maxX && e.dir > 0) { e.dir = -1; e.setVelocityX(-e.speed); e.setFlipX(false); }
    });

    if (p.y > GAME.HEIGHT + 90) this._hurt('fall');
  }

  _squash(sx, sy) {
    this._squashUntil = this.time.now + 220;
    this.tweens.killTweensOf(this.player);
    this.player.setScale(this.baseScaleX * sx, this.baseScaleY * sy);
    this.tweens.add({
      targets: this.player, scaleX: this.baseScaleX, scaleY: this.baseScaleY,
      duration: 200, ease: 'Back.out',
    });
  }
}
