const path = require('node:path');
const fs = require('node:fs');
const envFile = path.join(__dirname, '.env');
if (fs.existsSync(envFile)) process.loadEnvFile(envFile);
const { Pool } = require('pg');
const { createApp, finish, start } = require('../shared/http');
const pool = new Pool({ connectionTimeoutMillis: 3000 });
pool.on('error', error => console.error('Erro numa ligação inativa:', error.message));
const app = createApp();
const select = `SELECT b.id, b.title, a.name AS author, c.name AS category
  FROM books b JOIN authors a ON a.id = b.author_id
  JOIN categories c ON c.id = b.category_id`;
app.get('/health', async (req, res) => {
  try { await pool.query('SELECT 1'); res.json({ status: 'ok', database: 'connected' }); }
  catch { res.status(503).json({ error: 'Base de dados indisponível.' }); }
});
app.get('/api/books', async (req, res) => {
  const title = req.query.title ?? '';
  if (typeof title !== 'string') return res.status(400).json({ error: 'Título inválido.' });
  try {
    const result = await pool.query(select + ' WHERE b.title ILIKE $1 ORDER BY b.id', [`%${title}%`]);
    res.json(result.rows);
  } catch { res.status(503).json({ error: 'Base de dados indisponível.' }); }
});
app.get('/api/books/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id < 1 || id > 2147483647) return res.status(400).json({ error: 'ID inválido.' });
  try {
    const result = await pool.query(select + ' WHERE b.id = $1', [id]);
    if (!result.rows.length) return res.status(404).json({ error: 'Livro inexistente.' });
    res.json(result.rows[0]);
  } catch { res.status(503).json({ error: 'Base de dados indisponível.' }); }
});
finish(app);
if (require.main === module) {
  const server = start(app, 3010);
  const shutdown = () => server.close(() => pool.end());
  process.on('SIGINT', shutdown); process.on('SIGTERM', shutdown);
}
module.exports = { app, pool };
