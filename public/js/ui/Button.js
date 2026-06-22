// ──────────────────────────────────────────────────────────────
// Простая кнопка для меню: скруглённый прямоугольник + подпись,
// с лёгкой анимацией нажатия. Возвращает Phaser.Container.
// ──────────────────────────────────────────────────────────────
export function makeButton(scene, x, y, w, h, label, onClick, opts = {}) {
  const {
    fill = 0x4361ee, fillTop = 0x4cc9f0, text = '#ffffff', fontSize = 22,
  } = opts;

  const g = scene.add.graphics();
  g.fillStyle(fillTop, 1);
  g.fillRoundedRect(-w / 2, -h / 2, w, h, 14);
  g.fillStyle(fill, 1);
  g.fillRoundedRect(-w / 2, -h / 2 + 4, w, h - 4, 14);

  const txt = scene.add.text(0, 0, label, {
    fontSize: `${fontSize}px`, fontStyle: 'bold', color: text,
  }).setOrigin(0.5);

  const container = scene.add.container(x, y, [g, txt]).setSize(w, h);
  container.setInteractive(
    new Phaser.Geom.Rectangle(-w / 2, -h / 2, w, h),
    Phaser.Geom.Rectangle.Contains
  );

  container.on('pointerdown', () => container.setScale(0.95));
  const up = () => container.setScale(1);
  container.on('pointerup', () => { up(); onClick(); });
  container.on('pointerout', up);
  container.on('pointerupoutside', up);

  return container;
}
