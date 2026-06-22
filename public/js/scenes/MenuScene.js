import { GAME } from '../config.js';
import { makeButton } from '../ui/Button.js';
import { PHOTO_TEXTURE } from '../photo/PhotoStore.js';

export class MenuScene extends Phaser.Scene {
  constructor() {
    super('MenuScene');
  }

  create() {
    const cx = GAME.WIDTH / 2;

    const bg = this.add.graphics();
    bg.fillGradientStyle(0x16243f, 0x16243f, 0x2a3b5e, 0x3a4a78, 1);
    bg.fillRect(0, 0, GAME.WIDTH, GAME.HEIGHT);

    for (let i = 0; i < 4; i++) {
      const c = this.add.image(
        Phaser.Math.Between(0, GAME.WIDTH), Phaser.Math.Between(60, 300), 'cloud'
      ).setAlpha(0.18).setScale(Phaser.Math.FloatBetween(0.7, 1.3));
      this.tweens.add({
        targets: c, x: c.x + 60, duration: Phaser.Math.Between(6000, 11000),
        yoyo: true, repeat: -1, ease: 'Sine.inOut',
      });
    }

    this.add.text(cx, 115, 'superDario', {
      fontSize: '58px', fontStyle: 'bold', color: '#ffffff',
    }).setOrigin(0.5).setShadow(0, 4, '#000000', 10, false, true);
    this.add.text(cx, 170, 'платформер с твоим лицом', {
      fontSize: '17px', color: '#aee9ff',
    }).setOrigin(0.5).setAlpha(0.85);

    // Character preview — full body if available
    const avatarKey = this.textures.exists('player-body') ? 'player-body'
      : this.textures.exists(PHOTO_TEXTURE) ? PHOTO_TEXTURE
      : 'player-default';
    const isBody = avatarKey === 'player-body';
    const avatarH = 210;
    const avatarW = isBody ? Math.round(210 * 68 / 100) : 210;

    this.avatar = this.add.image(cx, 365, avatarKey).setDisplaySize(avatarW, avatarH);
    this.tweens.add({
      targets: this.avatar,
      scaleX: this.avatar.scaleX * 1.04,
      scaleY: this.avatar.scaleY * 1.04,
      duration: 1500, yoyo: true, repeat: -1, ease: 'Sine.inOut',
    });

    makeButton(this, cx, 560, 290, 74, '▶  ИГРАТЬ',
      () => this.scene.start('LevelSelectScene'),
      { fontSize: 26 });
  }
}
