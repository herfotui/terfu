const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

const pool = new Pool({
  host: 'localhost', port: 5432,
  user: 'postgres', password: '1234', database: 'academy'
});

/* === LOGIN — ДО /api/:table, иначе Express примет login за имя таблицы === */
app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    const r = await pool.query('SELECT * FROM users WHERE email = $1 AND password = $2', [email, password]);
    if (!r.rows.length) return res.status(401).json({ error: 'Неверный email или пароль' });
    res.json({ user: { email: r.rows[0].email } });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

const allowed = ['tutors','groups','students','modules','module_students','attendance'];

function buildWhere(q, offset = 0) {
  const conds = [], vals = [];
  let i = offset + 1;
  for (const k of Object.keys(q)) {
    const m = /^eq\.(.*)$/.exec(String(q[k]));
    if (m) { conds.push(`${k} = $${i++}`); vals.push(m[1]); }
  }
  return { where: conds.length ? 'WHERE ' + conds.join(' AND ') : '', vals };
}

/* Значения-объекты/массивы (jsonb-поля вроде modules_plan) сериализуем в строку JSON */
function serializeRow(row) {
  const out = {};
  for (const k of Object.keys(row)) {
    const v = row[k];
    if (v !== null && typeof v === 'object') out[k] = JSON.stringify(v);
    else out[k] = v;
  }
  return out;
}

app.get('/api/:table', async (req, res) => {
  try {
    const t = req.params.table;
    if (!allowed.includes(t)) return res.status(400).json({ error: 'bad table' });
    const order = req.query.order ? `ORDER BY ${req.query.order}` : '';
    const r = await pool.query(`SELECT * FROM ${t} ${order}`);
    res.json(r.rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/:table', async (req, res) => {
  try {
    const t = req.params.table;
    if (!allowed.includes(t)) return res.status(400).json({ error: 'bad table' });
    const body = req.body;
    const rows = Array.isArray(body) ? body : [body];
    const out = [];
    for (const row of rows) {
      const r2 = serializeRow(row);
      const keys = Object.keys(r2);
      const cols = keys.join(',');
      const ph = keys.map((_,i)=>`$${i+1}`).join(',');
      const conflict = req.query.onConflict;
      let sql;
      if (conflict) {
        const setCols = keys.filter(k=>!conflict.split(',').includes(k)).map(k=>`${k}=EXCLUDED.${k}`).join(',');
        sql = `INSERT INTO ${t} (${cols}) VALUES (${ph}) ON CONFLICT (${conflict}) DO UPDATE SET ${setCols} RETURNING *`;
      } else {
        sql = `INSERT INTO ${t} (${cols}) VALUES (${ph}) RETURNING *`;
      }
      const r = await pool.query(sql, keys.map(k => r2[k]));
      out.push(r.rows[0]);
    }
    res.json(out);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.patch('/api/:table', async (req, res) => {
  try {
    const t = req.params.table;
    if (!allowed.includes(t)) return res.status(400).json({ error: 'bad table' });
    const r2 = serializeRow(req.body);
    const keys = Object.keys(r2);
    const { where, vals } = buildWhere(req.query, keys.length);
    if (!where) return res.status(400).json({ error: 'no where' });
    const setCols = keys.map((k,i)=>`${k} = $${i+1}`).join(', ');
    const sql = `UPDATE ${t} SET ${setCols} ${where} RETURNING *`;
    const r = await pool.query(sql, [...keys.map(k=>r2[k]), ...vals]);
    res.json(r.rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.delete('/api/:table', async (req, res) => {
  try {
    const t = req.params.table;
    if (!allowed.includes(t)) return res.status(400).json({ error: 'bad table' });
    const { where, vals } = buildWhere(req.query);
    await pool.query(`DELETE FROM ${t} ${where}`, vals);
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.listen(3001, '0.0.0.0', () => console.log('Backend on http://0.0.0.0:3001'));
