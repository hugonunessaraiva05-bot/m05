const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { randomUUID } = require('node:crypto');

test('EX09/EX10: PostgreSQL real, esquema isolado e API', {
  skip: process.env.M05_POSTGRES_TESTS !== '1' ? 'Ativar com M05_POSTGRES_TESTS=1; requer PostgreSQL configurado.' : false
}, async () => {
  const { app, pool } = require('../ex10/app');
  let client, server;
  try {
    client = await pool.connect();
    await client.query('BEGIN');
    const schema = 'm05_test_' + randomUUID().replaceAll('-', '');
    await client.query(`CREATE SCHEMA "${schema}"`);
    await client.query(`SET LOCAL search_path TO "${schema}"`);
    const sql = fs.readFileSync(path.join(__dirname, '../ex09/schema.sql'), 'utf8');
    // A transação externa reverte o esquema e os dados de teste.
    await client.query(sql.replace(/^BEGIN;\s*$/m, '').replace(/^COMMIT;\s*$/m, ''));
    assert.equal((await client.query('SELECT * FROM books')).rowCount, 2);
    await client.query('SAVEPOINT invalid_reference');
    await assert.rejects(client.query("INSERT INTO books(title, author_id, category_id) VALUES ('Teste', 999, 1)"), { code: '23503' });
    await client.query('ROLLBACK TO SAVEPOINT invalid_reference');
    // Todas as consultas HTTP usam a mesma ligação e o esquema temporário.
    pool.query = client.query.bind(client);
    server = app.listen(0, '127.0.0.1');
    await new Promise(resolve => server.once('listening', resolve));
    const base = `http://127.0.0.1:${server.address().port}`;
    const get = url => fetch(base + url);
    assert.equal((await get('/health')).status, 200);
    const books = await (await get('/api/books')).json();
    assert.equal(books.length, 2);
    assert.equal(books[0].author, 'Ana Lopes');
    assert.equal(books[0].category, 'Natureza');
    assert.equal((await (await get('/api/books?title=HORTA')).json()).length, 1);
    assert.deepEqual(await (await get('/api/books?title=%27%20OR%201%3D1--')).json(), []);
    assert.equal((await get('/api/books/1')).status, 200);
    assert.equal((await get('/api/books/999')).status, 404);
    assert.equal((await get('/api/books/abc')).status, 400);
    assert.equal((await get('/api/books?title=a&title=b')).status, 400);
  } finally {
    if (server) await new Promise(resolve => server.close(resolve));
    if (client) {
      try { await client.query('ROLLBACK'); } finally { client.release(); }
    }
    await pool.end();
  }
});
