// Фото хранится под фиксированным ключом 'main' — одинаковым на всех устройствах.
// Так фото, загруженное с ПК, автоматически появляется на телефоне.
const KEY       = 'superdario:photo';
const FIXED_UID = 'main';
export const PHOTO_TEXTURE = 'player-photo';

export const PhotoStore = {
  load() {
    try { return localStorage.getItem(KEY) || null; } catch { return null; }
  },

  async loadRemote() {
    try {
      const res = await fetch(`/api/character?uid=${FIXED_UID}`);
      if (!res.ok) return null;
      const data = await res.json();
      if (data.photo) {
        try { localStorage.setItem(KEY, data.photo); } catch { }
        return data.photo;
      }
    } catch { /* сервер недоступен — ок */ }
    return null;
  },

  save(dataURL) {
    try { localStorage.setItem(KEY, dataURL); } catch { }
    this._syncToServer(dataURL);
  },

  async _syncToServer(dataURL) {
    try {
      await fetch('/api/character', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ uid: FIXED_UID, photo: dataURL }),
      });
    } catch { }
  },

  clear() {
    try { localStorage.removeItem(KEY); } catch { }
  },

  hasPhoto() { return Boolean(this.load()); },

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
