// ──────────────────────────────────────────────────────────────
// Хранилище фото-персонажа.
// Стратегия: localStorage (быстро, офлайн) + синхронизация с API /api/character.
// При сохранении — сначала localStorage, затем POST на сервер в фоне.
// При загрузке — сначала localStorage, при промахе — GET с сервера.
// uid — случайный идентификатор устройства, живёт в localStorage.
// ──────────────────────────────────────────────────────────────
const KEY      = 'superdario:photo';
const UID_KEY  = 'superdario:uid';
export const PHOTO_TEXTURE = 'player-photo';

function getUid() {
  let uid = localStorage.getItem(UID_KEY);
  if (!uid) {
    uid = crypto.randomUUID();
    localStorage.setItem(UID_KEY, uid);
  }
  return uid;
}

export const PhotoStore = {
  load() {
    try { return localStorage.getItem(KEY) || null; } catch { return null; }
  },

  // Попытаться загрузить фото с сервера (если в localStorage пусто).
  async loadRemote() {
    try {
      const uid = getUid();
      const res = await fetch(`/api/character?uid=${encodeURIComponent(uid)}`);
      if (!res.ok) return null;
      const data = await res.json();
      if (data.photo) {
        // Кэшируем локально для следующих запусков.
        try { localStorage.setItem(KEY, data.photo); } catch { /* ignore quota */ }
        return data.photo;
      }
    } catch { /* сервер недоступен — не страшно */ }
    return null;
  },

  save(dataURL) {
    try { localStorage.setItem(KEY, dataURL); } catch { /* ignore quota */ }
    // Синхронизируем с сервером в фоне — не блокируем UI.
    this._syncToServer(dataURL);
  },

  async _syncToServer(dataURL) {
    try {
      const uid = getUid();
      await fetch('/api/character', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ uid, photo: dataURL }),
      });
    } catch { /* офлайн — localStorage уже сохранён */ }
  },

  clear() {
    try { localStorage.removeItem(KEY); } catch { /* ignore */ }
  },

  hasPhoto() {
    return Boolean(this.load());
  },

  // Загружает/обновляет текстуру 'player-photo' в менеджере текстур Phaser.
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
