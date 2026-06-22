// ──────────────────────────────────────────────────────────────
// Управление: многотач (до 10 пальцев одновременно) + клавиатура.
// Логика: raw pointerdown/up/move на сцене + ручной hit-test по кругам.
// Это единственный надёжный способ нажимать несколько кнопок сразу.
// ──────────────────────────────────────────────────────────────
export class Controls {
  constructor(scene) {
    this.scene  = scene;
    this.left   = false;
    this.right  = false;
    this.jumpHeld = false;
    this._jumpQueued = false;

    // Поддержка до 10 одновременных касаний.
    scene.input.addPointer(9);

    this._setupKeyboard();
    this._setupTouch();

    scene.events.on('shutdown', this._destroy, this);
    scene.events.on('destroy',  this._destroy, this);
  }

  // ── Клавиатура (десктоп) ────────────────────────────────────
  _setupKeyboard() {
    const kb = this.scene.input.keyboard;
    this.cursors = kb.createCursorKeys();
    this.keyA = kb.addKey(Phaser.Input.Keyboard.KeyCodes.A);
    this.keyD = kb.addKey(Phaser.Input.Keyboard.KeyCodes.D);
    this.keyW = kb.addKey(Phaser.Input.Keyboard.KeyCodes.W);

    const press   = () => { this._jumpQueued = true; this.jumpHeld = true; };
    const release = () => { this.jumpHeld = false; };
    [this.cursors.up, this.cursors.space, this.keyW].forEach((k) => {
      k.on('down', press);
      k.on('up',   release);
    });
  }

  // ── Тач-кнопки ──────────────────────────────────────────────
  _setupTouch() {
    const W = this.scene.scale.width;
    const H = this.scene.scale.height;
    const BX = 62;   // X центр левой кнопки
    const GAP = 126; // расстояние между центрами L и R
    const JX = W - 70; // X центр прыжка
    const BY = H - 82; // Y всех кнопок
    const RL = 50;   // радиус L/R
    const RJ = 60;   // радиус прыжка

    // Описание кнопок: x, y, radius, hitRadius (чуть больше для удобства)
    this._btns = {
      left:  { x: BX,       y: BY, r: RL, hr: RL + 14 },
      right: { x: BX + GAP, y: BY, r: RL, hr: RL + 14 },
      jump:  { x: JX,       y: BY, r: RJ, hr: RJ + 14 },
    };

    // Визуальные объекты кнопок
    const labels = { left: '◀', right: '▶', jump: '⬆' };
    const fillActive  = { left: 0xffffff, right: 0xffffff, jump: 0x4ade80 };
    const fillPassive = { left: 0xffffff, right: 0xffffff, jump: 0x4ade80 };
    for (const [key, btn] of Object.entries(this._btns)) {
      btn.circle = this.scene.add.circle(btn.x, btn.y, btn.r, fillPassive[key], 0.18)
        .setStrokeStyle(3, fillActive[key], 0.55)
        .setScrollFactor(0).setDepth(1000);
      btn.text = this.scene.add.text(btn.x, btn.y, labels[key], {
        fontSize: `${Math.round(btn.r * 0.85)}px`, color: '#ffffff',
      }).setOrigin(0.5).setScrollFactor(0).setDepth(1001).setAlpha(0.9);
      // Множество ID указателей, нажатых на этой кнопке
      btn.ptrs = new Set();
    }

    // Единый обработчик всех касаний
    this.scene.input.on('pointerdown', this._onDown,  this);
    this.scene.input.on('pointermove', this._onMove,  this);
    this.scene.input.on('pointerup',   this._onUp,    this);
    this.scene.input.on('gameout',     this._releaseAll, this);
  }

  _hit(ptr, btn) {
    const dx = ptr.x - btn.x, dy = ptr.y - btn.y;
    return dx * dx + dy * dy <= btn.hr * btn.hr;
  }

  _press(key) {
    if (key === 'jump') { this._jumpQueued = true; this.jumpHeld = true; }
    else this[key] = true;
    this._btns[key].circle.setAlpha(0.45);
  }

  _release(key) {
    if (key === 'jump') this.jumpHeld = false;
    else this[key] = false;
    this._btns[key].circle.setAlpha(0.18);
  }

  _onDown(ptr) {
    for (const [key, btn] of Object.entries(this._btns)) {
      if (this._hit(ptr, btn) && !btn.ptrs.has(ptr.id)) {
        btn.ptrs.add(ptr.id);
        this._press(key);
      }
    }
  }

  _onMove(ptr) {
    if (!ptr.isDown) return;
    for (const [key, btn] of Object.entries(this._btns)) {
      const inside = this._hit(ptr, btn);
      const was    = btn.ptrs.has(ptr.id);
      if (inside && !was) {
        btn.ptrs.add(ptr.id);
        this._press(key);
      } else if (!inside && was) {
        btn.ptrs.delete(ptr.id);
        if (btn.ptrs.size === 0) this._release(key);
      }
    }
  }

  _onUp(ptr) {
    for (const [key, btn] of Object.entries(this._btns)) {
      if (btn.ptrs.has(ptr.id)) {
        btn.ptrs.delete(ptr.id);
        if (btn.ptrs.size === 0) this._release(key);
      }
    }
  }

  _releaseAll() {
    for (const [key, btn] of Object.entries(this._btns)) {
      btn.ptrs.clear();
      this._release(key);
    }
    this.jumpHeld = false;
  }

  _destroy() {
    this.scene.input.off('pointerdown', this._onDown,    this);
    this.scene.input.off('pointermove', this._onMove,    this);
    this.scene.input.off('pointerup',   this._onUp,      this);
    this.scene.input.off('gameout',     this._releaseAll, this);
  }

  // ── Публичный API ────────────────────────────────────────────
  get moveX() {
    const l = this.left  || this.cursors.left.isDown  || this.keyA.isDown;
    const r = this.right || this.cursors.right.isDown || this.keyD.isDown;
    return (r ? 1 : 0) - (l ? 1 : 0);
  }

  consumeJumpPress() {
    if (this._jumpQueued) { this._jumpQueued = false; return true; }
    return false;
  }
}
