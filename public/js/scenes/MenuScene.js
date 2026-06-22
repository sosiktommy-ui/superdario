// ──────────────────────────────────────────────────────────────
// MenuScene — главное меню: заголовок, превью персонажа,
// кнопки «Играть» (→ выбор уровня) и «Мой персонаж» (загрузка фото).
// ──────────────────────────────────────────────────────────────
import { GAME } from '../config.js';
import { makeButton } from '../ui/Button.js';
import { PhotoStore, PHOTO_TEXTURE } from '../photo/PhotoStore.js';
import { initPhotoEditor } from '../photo/cropUI.js';

export class MenuScene extends Phaser.Scene {
  constructor() {
    super('MenuScene');
  }

  create() {
    const cx = GAME.WIDTH / 2;

    // Фон-градиент.
    const bg = this.add.graphics();
    bg.fillGradientStyle(0x16243f, 0x16243f, 0x2a3b5e, 0x3a4a78, 1);
    bg.fillRect(0, 0, GAME.WIDTH, GAME.HEIGHT);

    // Парящие облака для живости.
    for (let i = 0; i < 4; i++) {
      const c = this.add.image(
        Phaser.Math.Between(0, GAME.WIDTH), Phaser.Math.Between(80, 320), 'cloud'
      ).setAlpha(0.18).setScale(Phaser.Math.FloatBetween(0.7, 1.3));
      this.tweens.add({
        targets: c, x: c.x + 60, duration: Phaser.Math.Between(6000, 11000),
        yoyo: true, repeat: -1, ease: 'Sine.inOut',
      });
    }

    // Заголовок.
    this.add.text(cx, 130, 'IGRAMARIO', {
      fontSize: '54px', fontStyle: 'bold', color: '#ffffff',
    }).setOrigin(0.5).setShadow(0, 4, '#000000', 8, false, true);
    this.add.text(cx, 178, 'платформер с твоим лицом', {
      fontSize: '17px', color: '#aee9ff',
    }).setOrigin(0.5).setAlpha(0.85);

    // Превью персонажа (круг + «дыхание»).
    this.avatar = this.add.image(cx, 330, this._avatarKey())
      .setDisplaySize(150, 150);
    this.tweens.add({
      targets: this.avatar, scaleX: '*=1.05', scaleY: '*=1.05',
      duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.inOut',
    });
    this.avatarLabel = this.add.text(cx, 420, this._avatarLabel(), {
      fontSize: '14px', color: '#cfe0ff',
    }).setOrigin(0.5).setAlpha(0.8);

    // Кнопки.
    makeButton(this, cx, 530, 260, 64, '▶  ИГРАТЬ',
      () => this.scene.start('LevelSelectScene'));
    makeButton(this, cx, 612, 260, 60, '📷  Мой персонаж',
      () => this._openPhotoEditor(),
      { fill: 0x2a9d8f, fillTop: 0x52d1bd, fontSize: 19 });

    this.add.text(cx, GAME.HEIGHT - 40,
      'Фото сохраняется на этом устройстве', {
        fontSize: '12px', color: '#ffffff',
      }).setOrigin(0.5).setAlpha(0.45);

    // Готовим DOM-редактор фото один раз.
    if (!this._photoEditor) this._photoEditor = initPhotoEditor();
  }

  _avatarKey() {
    return this.textures.exists(PHOTO_TEXTURE) ? PHOTO_TEXTURE : 'player-default';
  }

  _avatarLabel() {
    return this.textures.exists(PHOTO_TEXTURE)
      ? 'Это твой герой ✓'
      : 'Пока дефолтный герой';
  }

  _openPhotoEditor() {
    this._photoEditor.open(async (dataURL) => {
      PhotoStore.save(dataURL);
      await PhotoStore.applyToTextures(this.textures, dataURL);
      // Обновляем превью.
      this.avatar.setTexture(PHOTO_TEXTURE).setDisplaySize(150, 150);
      this.avatarLabel.setText('Это твой герой ✓');
    });
  }
}
