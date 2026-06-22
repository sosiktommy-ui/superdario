// ──────────────────────────────────────────────────────────────
// superDario — Express server
// Раздаёт статику (игру) и в дальнейшем — API для фото/прогресса.
// Порт берётся из process.env.PORT (нужно для Railway), дефолт 3000.
// ──────────────────────────────────────────────────────────────
import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const app = express();
const PORT = process.env.PORT || 3000;

// JSON body (фото будем слать как base64, поэтому лимит побольше).
app.use(express.json({ limit: '8mb' }));

// Phaser отдаём прямо из node_modules как /vendor/phaser.min.js,
// чтобы не зависеть от внешнего CDN и работать офлайн.
app.use(
  '/vendor/phaser.min.js',
  express.static(path.join(ROOT, 'node_modules/phaser/dist/phaser.min.js'))
);

// Статика игры.
app.use(express.static(path.join(ROOT, 'public')));

// Health-check (пригодится для Railway).
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, db: Boolean(process.env.DATABASE_URL) ? 'configured' : 'fallback' });
});

// TODO (шаг 6): /api/character и /api/progress + БД с фолбэком.

app.listen(PORT, () => {
  console.log(`\n🎮  superDario running:  http://localhost:${PORT}\n`);
});
