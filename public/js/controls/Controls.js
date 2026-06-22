// Управление через опрос указателей в каждом кадре (polling).
// Это надёжнее событий: не теряет касания при быстрых движениях,
// корректно обрабатывает одновременные нажатия на несколько кнопок.
// Вызывай controls.update() в начале GameScene.update().
export class Controls {
  constructor(scene) {
    this.scene = scene;
    this.left  = false;
    this.right = false;
    this.jumpHeld    = false;
    this._jumpQueued = false;
    this._jumpWasDown = false;

    // Расширяем пул до 10 одновременных касаний.
    scene.input.addPointer(9);

    this._setupKeyboard();
    this._setupTouchButtons();
  }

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

  _setupTouchButtons() {
    const W = this.scene.scale.width;
    const H = this.scene.scale.height;

    // Кнопки: позиция и радиус.
    this._btns = {
      left:  { x: 68,     y: H - 95, r: 52 },
      right: { x: 192,    y: H - 95, r: 52 },
      jump:  { x: W - 72, y: H - 95, r: 62 },
    };

    // Визуал — простые кружки без интерактивности (обработка ниже).
    const labels = { left: '◀', right: '▶', jump: '⬆' };
    const colors = { left: 0xffffff, right: 0xffffff, jump: 0x4ade80 };
    for (const [key, btn] of Object.entries(this._btns)) {
      btn.gfx = this.scene.add.circle(btn.x, btn.y, btn.r, colors[key], 0.15)
        .setStrokeStyle(3.5, colors[key], 0.6)
        .setScrollFactor(0).setDepth(1000);
      btn.lbl = this.scene.add.text(btn.x, btn.y, labels[key], {
        fontSize: `${Math.round(btn.r * 0.82)}px`, color: '#ffffff',
      }).setOrigin(0.5).setScrollFactor(0).setDepth(1001).setAlpha(0.88);
    }
  }

  // Попадание указателя в кнопку (зона чуть больше видимого кружка).
  _hit(ptr, btn) {
    const dx = ptr.x - btn.x, dy = ptr.y - btn.y;
    const hr = btn.r + 20;
    return dx * dx + dy * dy <= hr * hr;
  }

  // Вызывается из GameScene.update() каждый кадр.
  update() {
    let tL = false, tR = false, tJ = false;

    // Опрашиваем все активные указатели.
    const ptrs = this.scene.input.manager.pointers;
    for (const ptr of ptrs) {
      if (!ptr.isDown) continue;
      if (this._hit(ptr, this._btns.left))  tL = true;
      if (this._hit(ptr, this._btns.right)) tR = true;
      if (this._hit(ptr, this._btns.jump))  tJ = true;
    }

    this.left  = tL;
    this.right = tR;

    // Детектируем новое нажатие прыжка (фронт сигнала).
    if (tJ && !this._jumpWasDown) this._jumpQueued = true;
    this.jumpHeld     = tJ;
    this._jumpWasDown = tJ;

    // Визуальная обратная связь.
    this._btns.left.gfx.setAlpha(tL ? 0.45 : 0.15);
    this._btns.right.gfx.setAlpha(tR ? 0.45 : 0.15);
    this._btns.jump.gfx.setAlpha(tJ ? 0.45 : 0.15);
  }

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
