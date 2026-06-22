// ──────────────────────────────────────────────────────────────
// Хранилище фото-персонажа.
// Сейчас: localStorage (фолбэк-режим, работает без сервера).
// Шаг 6: добавим синхронизацию с бэкендом (POST/GET /api/character),
// но localStorage останется фолбэком.
// ──────────────────────────────────────────────────────────────
const KEY = 'superdario:photo';
export const PHOTO_TEXTURE = 'player-photo';

export const PhotoStore = {
  load() {
    try { return localStorage.getItem(KEY) || null; } catch { return null; }
  },

  save(dataURL) {
    try { localStorage.setItem(KEY, dataURL); } catch { /* ignore quota */ }
    // TODO (шаг 6): POST /api/character с фолбэком на localStorage.
  },

  clear() {
    try { localStorage.removeItem(KEY); } catch { /* ignore */ }
  },

  hasPhoto() {
    return Boolean(this.load());
  },

  // Загружает/обновляет текстуру 'player-photo' в менеджере текстур Phaser.
  // Возвращает Promise, который резолвится, когда текстура готова.
  applyToTextures(textures, dataURL) {
    return new Promise((resolve) => {
      if (textures.exists(PHOTO_TEXTURE)) textures.remove(PHOTO_TEXTURE);
      const onAdd = (key) => {
        if (key === PHOTO_TEXTURE) {
          textures.off(Phaser.Textures.Events.ADD, onAdd);
          resolve();
        }
      };
      textures.on(Phaser.Textures.Events.ADD, onAdd);
      textures.addBase64(PHOTO_TEXTURE, dataURL);
    });
  },
};
