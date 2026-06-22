// ──────────────────────────────────────────────────────────────
// superDario — Express server
// Раздаёт статику (игру) + API для фото-персонажа (/api/character).
// Порт берётся из process.env.PORT (нужно для Railway), дефолт 3000.
// ──────────────────────────────────────────────────────────────
import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

const { Pool } = pg;

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const app = express();
const PORT = process.env.PORT || 3000;

// ── PostgreSQL ────────────────────────────────────────────────
// На Railway автоматически подставляется DATABASE_URL.
// Без него — fallback-режим: база не используется, только localStorage.
let pool = null;

async function initDb() {
  if (!process.env.DATABASE_URL) {
    console.log('⚠️  DATABASE_URL не задан — работаем без БД (fallback-режим).');
    return;
  }
  pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.DATABASE_URL.includes('railway.internal')
      ? false
      : { rejectUnauthorized: false },
  });
  await pool.query(`
    CREATE TABLE IF NOT EXISTS characters (
      uid        TEXT PRIMARY KEY,
      photo      TEXT NOT NULL,
      updated_at TIMESTAMPTZ DEFAULT NOW()
    )
  `);
  console.log('✅  PostgreSQL подключён, таблица characters готова.');
}

// ── Middleware ────────────────────────────────────────────────
// JSON body с увеличенным лимитом (фото = base64 PNG ~300 кб).
app.use(express.json({ limit: '8mb' }));

// Phaser из node_modules — не зависим от CDN.
app.use(
  '/vendor/phaser.min.js',
  express.static(path.join(ROOT, 'node_modules/phaser/dist/phaser.min.js'))
);

// Статика игры.
app.use(express.static(path.join(ROOT, 'public')));

// ── API ───────────────────────────────────────────────────────

// Health-check.
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, db: pool ? 'connected' : 'fallback' });
});

// Загрузить фото персонажа по uid.
// GET /api/character?uid=<uid>
app.get('/api/character', async (req, res) => {
  const { uid } = req.query;
  if (!uid) return res.status(400).json({ error: 'uid required' });
  if (!pool) return res.status(404).json({ photo: null });

  try {
    const { rows } = await pool.query(
      'SELECT photo FROM characters WHERE uid = $1',
      [uid]
    );
    if (!rows.length) return res.status(404).json({ photo: null });
    res.json({ photo: rows[0].photo });
  } catch (e) {
    console.error('GET /api/character error:', e.message);
    res.status(500).json({ error: 'db error' });
  }
});

// Сохранить / обновить фото персонажа.
// POST /api/character  { uid: string, photo: string (dataURL) }
app.post('/api/character', async (req, res) => {
  const { uid, photo } = req.body || {};
  if (!uid || !photo) return res.status(400).json({ error: 'uid and photo required' });
  if (!pool) return res.json({ ok: true, saved: false, reason: 'no-db' });

  try {
    await pool.query(
      `INSERT INTO characters (uid, photo, updated_at)
       VALUES ($1, $2, NOW())
       ON CONFLICT (uid) DO UPDATE SET photo = $2, updated_at = NOW()`,
      [uid, photo]
    );
    res.json({ ok: true, saved: true });
  } catch (e) {
    console.error('POST /api/character error:', e.message);
    res.status(500).json({ error: 'db error' });
  }
});

// ── Старт ─────────────────────────────────────────────────────
await initDb();
app.listen(PORT, () => {
  console.log(`\n🎮  superDario running:  http://localhost:${PORT}\n`);
});
