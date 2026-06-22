// ──────────────────────────────────────────────────────────────
// Экран загрузки/кропа фото (DOM-оверлей поверх канваса).
// Файл с камеры/галереи → перетаскивание + зум в круглой рамке →
// на выходе круглый аватар 256×256 PNG (base64) с белым кольцом.
// DOM проще и надёжнее для file-input/жестов, чем рисование в Phaser.
// ──────────────────────────────────────────────────────────────
const OUT = 256; // размер итогового PNG

export function initPhotoEditor() {
  const modal = document.getElementById('photo-modal');
  const viewport = document.getElementById('crop-viewport');
  const img = document.getElementById('crop-img');
  const fileInput = document.getElementById('file-input');
  const zoom = document.getElementById('zoom');
  const btnSave = document.getElementById('photo-save');
  const btnCancel = document.getElementById('photo-cancel');
  const hint = document.getElementById('crop-hint');

  let natW = 0, natH = 0;     // натуральные размеры фото
  let baseScale = 1;          // масштаб «cover» (заполнить рамку)
  let scale = 1;              // текущий итоговый масштаб
  let posX = 0, posY = 0;     // позиция левого-верхнего угла фото в рамке
  let onSaveCb = null;
  let hasImage = false;

  const V = () => viewport.clientWidth; // размер рамки (квадрат), px

  // Ограничиваем позицию так, чтобы фото всегда полностью закрывало рамку.
  function clamp() {
    const v = V();
    const dispW = natW * scale, dispH = natH * scale;
    posX = Math.min(0, Math.max(v - dispW, posX));
    posY = Math.min(0, Math.max(v - dispH, posY));
  }

  function render() {
    img.style.width = `${natW * scale}px`;
    img.style.height = `${natH * scale}px`;
    img.style.left = `${posX}px`;
    img.style.top = `${posY}px`;
  }

  function setZoom(z) {
    const v = V();
    const old = scale;
    const next = baseScale * z;
    // Сохраняем точку в центре рамки при изменении зума.
    const cx = (v / 2 - posX) / old;
    const cy = (v / 2 - posY) / old;
    scale = next;
    posX = v / 2 - cx * scale;
    posY = v / 2 - cy * scale;
    clamp();
    render();
  }

  // ── загрузка файла ──
  fileInput.addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      img.onload = () => {
        natW = img.naturalWidth;
        natH = img.naturalHeight;
        const v = V();
        baseScale = Math.max(v / natW, v / natH); // cover
        zoom.value = '1';
        scale = baseScale;
        posX = (v - natW * scale) / 2;
        posY = (v - natH * scale) / 2;
        hasImage = true;
        img.style.visibility = 'visible';
        if (hint) hint.style.display = 'none';
        render();
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });

  zoom.addEventListener('input', () => setZoom(parseFloat(zoom.value)));

  // ── перетаскивание (мышь + тач) ──
  let dragging = false, startX = 0, startY = 0, baseX = 0, baseY = 0;
  viewport.addEventListener('pointerdown', (e) => {
    if (!hasImage) return;
    dragging = true;
    viewport.setPointerCapture(e.pointerId);
    startX = e.clientX; startY = e.clientY; baseX = posX; baseY = posY;
  });
  viewport.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    posX = baseX + (e.clientX - startX);
    posY = baseY + (e.clientY - startY);
    clamp();
    render();
  });
  const endDrag = () => { dragging = false; };
  viewport.addEventListener('pointerup', endDrag);
  viewport.addEventListener('pointercancel', endDrag);

  // ── сохранение: рисуем круглый аватар 256×256 ──
  function buildAvatar() {
    const v = V();
    const f = OUT / v; // коэффициент рамка → выход
    const canvas = document.createElement('canvas');
    canvas.width = OUT; canvas.height = OUT;
    const ctx = canvas.getContext('2d');

    ctx.save();
    ctx.beginPath();
    ctx.arc(OUT / 2, OUT / 2, OUT / 2, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(img, posX * f, posY * f, natW * scale * f, natH * scale * f);
    ctx.restore();

    // Белое кольцо-обводка для аккуратного вида в игре.
    ctx.lineWidth = OUT * 0.06;
    ctx.strokeStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(OUT / 2, OUT / 2, OUT / 2 - ctx.lineWidth / 2, 0, Math.PI * 2);
    ctx.stroke();

    return canvas.toDataURL('image/png');
  }

  function close() {
    modal.classList.add('hidden');
  }

  btnSave.addEventListener('click', () => {
    if (!hasImage) { close(); return; }
    const dataURL = buildAvatar();
    close();
    if (onSaveCb) onSaveCb(dataURL);
  });
  btnCancel.addEventListener('click', close);

  // Публичный API: открыть редактор, по сохранению вызвать колбэк с dataURL.
  return {
    open(onSave) {
      onSaveCb = onSave;
      hasImage = false;
      img.style.visibility = 'hidden';
      fileInput.value = '';
      if (hint) hint.style.display = '';
      modal.classList.remove('hidden');
    },
  };
}
