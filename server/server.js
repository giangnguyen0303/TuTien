const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;
const DB_FILE = path.join(__dirname, 'data', 'scores.json');

app.use(cors());
app.use(express.json({ limit: '1mb' }));

function ensureDb() {
  if (!fs.existsSync(path.dirname(DB_FILE))) {
    fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify({ players: [], saves: {} }, null, 2));
  }
}

function readDb() {
  ensureDb();
  try {
    return JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
  } catch (e) {
    return { players: [], saves: {} };
  }
}

function writeDb(data) {
  ensureDb();
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

app.get('/api/health', (req, res) => {
  res.json({ ok: true, game: 'Tiên Nghịch: Tu Tiên Ký', time: new Date().toISOString() });
});

// Lấy bảng xếp hạng online toàn server
app.get('/api/leaderboard', (req, res) => {
  const db = readDb();
  const sorted = [...(db.players || [])].sort((a, b) => (b.power || 0) - (a.power || 0)).slice(0, 100);
  res.json({ ok: true, count: sorted.length, players: sorted });
});

// Gửi / cập nhật điểm lực chiến nhân vật lên Bảng Phong Thần
app.post('/api/leaderboard', (req, res) => {
  const body = req.body || {};
  if (!body.id || !body.name || typeof body.power !== 'number') {
    return res.status(400).json({ ok: false, error: 'Thiếu dữ liệu id, name hoặc power' });
  }
  const db = readDb();
  const entry = {
    id: String(body.id).slice(0, 64),
    name: String(body.name).slice(0, 40),
    raceId: String(body.raceId || 'pham_nhan'),
    raceName: String(body.raceName || 'Phàm Nhân Tộc'),
    realmName: String(body.realmName || 'Phàm Nhân'),
    realmIndex: Number(body.realmIndex || 0),
    power: Math.max(0, Math.floor(body.power)),
    breakdown: body.breakdown || {},
    artifactTop: String(body.artifactTop || 'Không'),
    daoTop: String(body.daoTop || 'Chưa ngộ'),
    mode: body.mode === 'demo' ? 'demo' : 'standard',
    updatedAt: new Date().toISOString()
  };

  const idx = db.players.findIndex((p) => p.id === entry.id);
  if (idx >= 0) db.players[idx] = entry;
  else db.players.push(entry);

  writeDb(db);
  res.json({ ok: true, entry });
});

// Cloud Save theo mã đồng bộ
app.post('/api/save/:code', (req, res) => {
  const code = String(req.params.code || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32);
  if (!code || !req.body || !req.body.saveData) {
    return res.status(400).json({ ok: false, error: 'Mã lưu hoặc dữ liệu không hợp lệ' });
  }
  const db = readDb();
  db.saves[code] = { saveData: req.body.saveData, updatedAt: new Date().toISOString() };
  writeDb(db);
  res.json({ ok: true, code, updatedAt: db.saves[code].updatedAt });
});

app.get('/api/save/:code', (req, res) => {
  const code = String(req.params.code || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32);
  const db = readDb();
  const record = db.saves[code];
  if (!record) return res.status(404).json({ ok: false, error: 'Không tìm thấy bản lưu cho mã này' });
  res.json({ ok: true, code, ...record });
});

app.listen(PORT, () => {
  console.log(`Tiên Nghịch Server đang chạy tại http://localhost:${PORT}`);
});
