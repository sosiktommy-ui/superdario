// ──────────────────────────────────────────────────────────────
// Управление: экранные тач-кнопки (влево / вправо / прыжок)
// + клавиатура (стрелки/A,D, Space/Up/W) для теста на десктопе.
//
// Прыжок отдаёт два сигнала:
//   • consumeJumpPress() — было новое нажатие (для буфера прыжка);
//   • jumpHeld — кнопка/клавиша зажата (для переменной высоты прыжка).
// ──────────────────────────────────────────────────────────────
export class Controls {
  constructor(scene) {
    this.scene = scene;
    this.left = false;
    this.right = false;
    this.jumpHeld = false;
    this._jumpQueued = false;

    this._setupKeyboard();
    this._setupTouch();
  }

  _setupKeyboard() {
    const kb = this.scene.input.keyboard;
    this.cursors = kb.createCursorKeys();
    this.keyA = kb.addKey(Phaser.Input.Keyboard.KeyCodes.A);
    this.keyD = kb.addKey(Phaser.Input.Keyboard.KeyCodes.D);
    this.keyW = kb.addKey(Phaser.Input.Keyboard.KeyCodes.W);

    const press = () => { this._jumpQueued = true; this.jumpHeld = true; };
    const release = () => { this.jumpHeld = false; };
    [this.cursors.up, this.cursors.space, this.keyW].forEach((k) => {
      k.on('down', press);
      k.on('up', release);
    });
  }

  _setupTouch() {
    const { width, height } = this.scene.scale;
    const r = 54;                 // крупнее для удобства на телефоне
    const margin = 28;
    const y = height - margin - r;

    this.btnLeft = this._makeButton(margin + r, y, r, '◀');
    this.btnRight = this._makeButton(margin + r * 2 + 26, y, r, '▶');
    this.btnJump = this._makeButton(width - margin - r, y, r + 8, '⤒');

    this._bindHold(this.btnLeft, (v) => { this.left = v; });
    this._bindHold(this.btnRight, (v) => { this.right = v; });

    // Прыжок: нажатие = press + held; отпускание = held=false.
    this.btnJump.zone.on('pointerdown', () => {
      this._jumpQueued = true; this.jumpHeld = true;
      this.btnJump.circle.setFillStyle(0xffffff, 0.4);
    });
    const jumpUp = () => { this.jumpHeld = false; this.btnJump.circle.setFillStyle(0xffffff, 0.2); };
    this.btnJump.zone.on('pointerup', jumpUp);
    this.btnJump.zone.on('pointerout', jumpUp);
    this.btnJump.zone.on('pointerupoutside', jumpUp);
  }

  _makeButton(x, y, r, label) {
    const circle = this.scene.add.circle(x, y, r, 0xffffff, 0.2)
      .setStrokeStyle(3, 0xffffff, 0.55)
      .setScrollFactor(0).setDepth(1000);
    const text = this.scene.add.text(x, y, label, {
      fontSize: `${Math.round(r * 0.9)}px`, color: '#ffffff',
    }).setOrigin(0.5).setScrollFactor(0).setDepth(1001).setAlpha(0.9);

    const zone = this.scene.add.zone(x, y, r * 2.5, r * 2.5)
      .setScrollFactor(0).setDepth(1002)
      .setInteractive({ useHandCursor: true });

    return { circle, text, zone };
  }

  _bindHold(btn, setter) {
    btn.zone.on('pointerdown', () => { setter(true); btn.circle.setFillStyle(0xffffff, 0.4); });
    const release = () => { setter(false); btn.circle.setFillStyle(0xffffff, 0.2); };
    btn.zone.on('pointerup', release);
    btn.zone.on('pointerout', release);
    btn.zone.on('pointerupoutside', release);
  }

  // Горизонтальное направление: -1, 0, +1.
  get moveX() {
    const left = this.left || this.cursors.left.isDown || this.keyA.isDown;
    const right = this.right || this.cursors.right.isDown || this.keyD.isDown;
    return (right ? 1 : 0) - (left ? 1 : 0);
  }

  // true один раз на каждое новое нажатие прыжка (для буферизации).
  consumeJumpPress() {
    if (this._jumpQueued) { this._jumpQueued = false; return true; }
    return false;
  }
}
