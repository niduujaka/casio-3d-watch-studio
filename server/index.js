import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { CASIO_CATALOG } from '../src/data/casio40.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT_DIR, 'data');
const DB_PATH = path.join(DATA_DIR, 'watches.db');
const UPLOAD_MODELS_DIR = path.join(ROOT_DIR, 'public', 'uploads', 'models');
const UPLOAD_IMAGES_DIR = path.join(ROOT_DIR, 'public', 'uploads', 'images');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOAD_MODELS_DIR, { recursive: true });
fs.mkdirSync(UPLOAD_IMAGES_DIR, { recursive: true });

// --- SQLITE DATABASE SETUP (Node 24 built-in node:sqlite) ---
const db = new DatabaseSync(DB_PATH);
db.exec(`
  CREATE TABLE IF NOT EXISTS watches (
    id TEXT PRIMARY KEY,
    rank INTEGER NOT NULL,
    data TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
  );
  CREATE INDEX IF NOT EXISTS idx_watches_rank ON watches(rank);
`);

function seedIfEmpty(force = false) {
  const row = db.prepare('SELECT COUNT(*) AS cnt FROM watches').get();
  if (!force && row.cnt > 0) return;
  if (force) {
    db.exec('DELETE FROM watches');
  }
  const insert = db.prepare(
    'INSERT OR REPLACE INTO watches (id, rank, data, updated_at) VALUES (?, ?, ?, datetime(\'now\'))'
  );
  for (const w of CASIO_CATALOG) {
    insert.run(w.id, w.rank, JSON.stringify(w));
  }
  console.log(`[SQLite] Seeded ${CASIO_CATALOG.length} official Casio watches into ${DB_PATH}`);
}

seedIfEmpty(false);

function listWatches() {
  const rows = db.prepare('SELECT data FROM watches ORDER BY rank ASC, created_at ASC').all();
  return rows.map((r) => JSON.parse(r.data));
}

function getWatch(id) {
  const row = db.prepare('SELECT data FROM watches WHERE id = ?').get(id);
  return row ? JSON.parse(row.data) : null;
}

function slugify(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || `watch-${Date.now()}`;
}

function sanitizeWatchPayload(body, existing = null) {
  const sku = String(body.sku || existing?.sku || 'CASIO-CUSTOM').trim().toUpperCase();
  const id = existing ? existing.id : slugify(body.id || sku);
  const nextRank =
    body.rank !== undefined && body.rank !== ''
      ? Number(body.rank)
      : existing
      ? existing.rank
      : (db.prepare('SELECT COALESCE(MAX(rank), 0) AS m FROM watches').get().m || 0) + 1;

  const base = existing ? { ...existing } : {
    tags: ['CASIO', 'Custom'],
    archetype: 'octagon_digital',
    dims: '38.6 × 36.3 × 9.6 mm',
    wr: 'Water Resistant',
    battery: '7 Years · CR2016',
    module: 'QUARTZ DIGITAL · CUSTOM',
    caseColor: '#d0d0d0',
    caseMetal: 0.9,
    caseRough: 0.16,
    dialColor: '#12151a',
    accentColor: '#38bdf8',
    handColor: '#f2f2f2',
    strap: 'steel',
    strapColor: '#c4c4c4',
    strapStyle: 'vintage_folded',
    lcdMode: 'positive',
    ledColor: '#4ade80',
    image: '',
    url: 'https://shopcasio.fjbl.co.id/',
  };

  // If cloning a base model on create, inherit its archetype/specs cleanly
  if (!existing && body.baseModelId) {
    const tpl = getWatch(body.baseModelId) || CASIO_CATALOG.find((w) => w.id === body.baseModelId);
    if (tpl) {
      Object.assign(base, {
        archetype: tpl.archetype,
        category: tpl.category,
        dims: tpl.dims,
        wr: tpl.wr,
        battery: tpl.battery,
        module: tpl.module,
        caseColor: tpl.caseColor,
        caseMetal: tpl.caseMetal,
        caseRough: tpl.caseRough,
        dialColor: tpl.dialColor,
        accentColor: tpl.accentColor,
        handColor: tpl.handColor,
        strap: tpl.strap,
        strapColor: tpl.strapColor,
        strapStyle: tpl.strapStyle,
        lcdMode: tpl.lcdMode,
        lcdLayout: tpl.lcdLayout,
        ledColor: tpl.ledColor,
        bezelStyle: tpl.bezelStyle,
        numerals: tpl.numerals,
        date: tpl.date,
        dayDate3: tpl.dayDate3,
        dayArc: tpl.dayArc,
        twoHandsOnly: tpl.twoHandsOnly,
        automaticSweep: tpl.automaticSweep,
        bezelTopText: tpl.bezelTopText,
        bezelBotText: tpl.bezelBotText,
        image: tpl.image,
      });
    }
  }

  const merged = {
    ...base,
    id,
    rank: Number.isFinite(nextRank) ? nextRank : 1,
    sku,
    series: String(body.series ?? base.series ?? sku.split('-')[0] ?? 'CASIO').trim(),
    name: String(body.name ?? base.name ?? sku).trim(),
    category: String(body.category ?? base.category ?? 'Digital').trim(),
    price: Math.max(0, Number(body.price ?? base.price ?? 0) || 0),
    comparePrice: body.comparePrice ? Number(body.comparePrice) : null,
    available: body.available !== undefined ? Boolean(body.available) : Boolean(base.available ?? true),
    subtitle: String(body.subtitle ?? base.subtitle ?? '').trim(),
    dims: String(body.dims ?? base.dims ?? '').trim(),
    wr: String(body.wr ?? base.wr ?? 'Water Resistant').trim(),
    battery: String(body.battery ?? base.battery ?? '').trim(),
    module: String(body.module ?? base.module ?? '').trim(),
    caseColor: String(body.caseColor ?? base.caseColor ?? '#d0d0d0').trim(),
    dialColor: String(body.dialColor ?? base.dialColor ?? '#12151a').trim(),
    strapColor: String(body.strapColor ?? base.strapColor ?? '#c4c4c4').trim(),
    accentColor: String(body.accentColor ?? base.accentColor ?? '#38bdf8').trim(),
    handColor: String(body.handColor ?? base.handColor ?? '#f2f2f2').trim(),
    lcdMode: String(body.lcdMode ?? base.lcdMode ?? 'positive').trim(),
    image: String(body.image ?? base.image ?? '').trim(),
    url: String(body.url ?? base.url ?? 'https://shopcasio.fjbl.co.id/').trim(),
    baseModelId: body.baseModelId !== undefined ? (body.baseModelId || null) : (base.baseModelId || null),
    glbUrl: body.glbUrl !== undefined ? (body.glbUrl || null) : (base.glbUrl || null),
    customColors: body.customColors !== undefined ? Boolean(body.customColors) : Boolean(base.customColors),
  };
  return merged;
}

function sendJson(res, status, data) {
  const payload = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(payload);
}

function readJsonBody(req, maxBytes = 40 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error('Payload terlalu besar (maks 40MB)'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch (err) {
        reject(new Error('Format JSON tidak valid'));
      }
    });
    req.on('error', reject);
  });
}

const MIME = {
  '.glb': 'model/gltf-binary',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
};

const PORT = Number(process.env.API_PORT || 3001);

const server = http.createServer(async (req, res) => {
  const urlObj = new URL(req.url, `http://${req.headers.host || '127.0.0.1'}`);
  const pathname = urlObj.pathname;

  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    });
    res.end();
    return;
  }

  // Serve uploaded files directly too
  if (req.method === 'GET' && pathname.startsWith('/uploads/')) {
    const rel = pathname.replace(/^\/uploads\//, '').replace(/\.\./g, '');
    const full = path.join(ROOT_DIR, 'public', 'uploads', rel);
    if (fs.existsSync(full) && fs.statSync(full).isFile()) {
      const ext = path.extname(full).toLowerCase();
      res.writeHead(200, {
        'Content-Type': MIME[ext] || 'application/octet-stream',
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': 'no-cache',
      });
      fs.createReadStream(full).pipe(res);
      return;
    }
    sendJson(res, 404, { error: 'File tidak ditemukan' });
    return;
  }

  try {
    // Health check
    if (req.method === 'GET' && pathname === '/api/health') {
      const count = db.prepare('SELECT COUNT(*) AS cnt FROM watches').get().cnt;
      sendJson(res, 200, { ok: true, count, db: 'SQLite (node:sqlite)' });
      return;
    }

    // List all watches (READ)
    if (req.method === 'GET' && pathname === '/api/watches') {
      sendJson(res, 200, { watches: listWatches() });
      return;
    }

    // Reset to official 40 Casio catalog
    if (req.method === 'POST' && pathname === '/api/watches/reset') {
      seedIfEmpty(true);
      sendJson(res, 200, { ok: true, watches: listWatches() });
      return;
    }

    // Upload custom .glb or image (base64 JSON payload -> clean, zero multipart bugs!)
    if (req.method === 'POST' && pathname === '/api/upload') {
      const body = await readJsonBody(req);
      const { kind, filename, dataBase64 } = body;
      if (!dataBase64 || !filename) {
        sendJson(res, 400, { error: 'filename dan dataBase64 wajib diisi' });
        return;
      }
      const ext = path.extname(filename).toLowerCase();
      const base64Clean = String(dataBase64).includes(',')
        ? String(dataBase64).split(',')[1]
        : String(dataBase64);
      const buf = Buffer.from(base64Clean, 'base64');

      if (kind === 'model') {
        if (ext !== '.glb') {
          sendJson(res, 400, { error: 'Model 3D harus berformat .glb' });
          return;
        }
        if (buf.length < 12 || buf.toString('utf8', 0, 4) !== 'glTF') {
          sendJson(res, 400, { error: 'File .glb tidak valid (header glTF tidak ditemukan)' });
          return;
        }
        const safeName = `${slugify(path.basename(filename, ext))}-${Date.now()}.glb`;
        fs.writeFileSync(path.join(UPLOAD_MODELS_DIR, safeName), buf);
        sendJson(res, 201, { url: `/uploads/models/${safeName}`, sizeKB: +(buf.length / 1024).toFixed(1) });
        return;
      }

      if (kind === 'image') {
        if (!['.png', '.jpg', '.jpeg', '.webp'].includes(ext)) {
          sendJson(res, 400, { error: 'Gambar harus berformat .png, .jpg, atau .webp' });
          return;
        }
        const safeName = `${slugify(path.basename(filename, ext))}-${Date.now()}${ext}`;
        fs.writeFileSync(path.join(UPLOAD_IMAGES_DIR, safeName), buf);
        sendJson(res, 201, { url: `/uploads/images/${safeName}`, sizeKB: +(buf.length / 1024).toFixed(1) });
        return;
      }

      sendJson(res, 400, { error: 'kind harus "model" atau "image"' });
      return;
    }

    // CREATE watch
    if (req.method === 'POST' && pathname === '/api/watches') {
      const body = await readJsonBody(req);
      if (!body.name && !body.sku) {
        sendJson(res, 400, { error: 'Nama jam atau SKU wajib diisi' });
        return;
      }
      const item = sanitizeWatchPayload(body, null);
      if (getWatch(item.id)) {
        item.id = `${item.id}-${Date.now().toString().slice(-4)}`;
      }
      db.prepare('INSERT INTO watches (id, rank, data) VALUES (?, ?, ?)').run(
        item.id,
        item.rank,
        JSON.stringify(item)
      );
      sendJson(res, 201, { ok: true, watch: item, watches: listWatches() });
      return;
    }

    // Single watch routes: GET / PUT / DELETE /api/watches/:id
    const m = pathname.match(/^\/api\/watches\/([^/]+)$/);
    if (m) {
      const id = decodeURIComponent(m[1]);
      const existing = getWatch(id);

      if (req.method === 'GET') {
        if (!existing) return sendJson(res, 404, { error: 'Jam tidak ditemukan' });
        return sendJson(res, 200, { watch: existing });
      }

      if (req.method === 'PUT') {
        if (!existing) return sendJson(res, 404, { error: 'Jam tidak ditemukan' });
        const body = await readJsonBody(req);
        const updated = sanitizeWatchPayload(body, existing);
        db.prepare('UPDATE watches SET rank = ?, data = ?, updated_at = datetime(\'now\') WHERE id = ?').run(
          updated.rank,
          JSON.stringify(updated),
          id
        );
        return sendJson(res, 200, { ok: true, watch: updated, watches: listWatches() });
      }

      if (req.method === 'DELETE') {
        if (!existing) return sendJson(res, 404, { error: 'Jam tidak ditemukan' });
        db.prepare('DELETE FROM watches WHERE id = ?').run(id);
        return sendJson(res, 200, { ok: true, deletedId: id, watches: listWatches() });
      }
    }

    sendJson(res, 404, { error: `Endpoint tidak ditemukan: ${req.method} ${pathname}` });
  } catch (err) {
    console.error('[API ERROR]', err);
    sendJson(res, 500, { error: err.message || 'Internal Server Error' });
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`[API] Horology Atlas CRUD Server running at http://127.0.0.1:${PORT}`);
});
