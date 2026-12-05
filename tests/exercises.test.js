const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');
const { spawnSync } = require('node:child_process');
const root = path.join(__dirname, '..');
async function serve(app, work) {
  const server = http.createServer(app);
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  const request = (url, method = 'GET', body, headers = {}) => fetch(base + url, {
    method, headers: { 'Content-Type': 'application/json', ...headers },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  try { await work(request, base); }
  finally { await new Promise(resolve => server.close(resolve)); }
}
test('EX01: nome com espaços e utilização', () => {
  const run = (...args) => spawnSync(process.execPath, ['ex01/app.js', ...args], { cwd: root, encoding: 'utf8' });
  assert.match(run('Hugo Nunes').stdout, /Olá, Hugo Nunes!/);
  assert.match(run('Hugo', 'Nunes').stdout, /Olá, Hugo Nunes!/);
  assert.equal(run().status, 1);
});
// Copiar os CLI para uma pasta temporária preserva todos os dados reais.
test('EX02 e EX03: operações de ficheiros e livros', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'm05-cli-'));
  try {
    const run = (ex, ...args) => {
      fs.copyFileSync(path.join(root, ex, 'app.js'), path.join(dir, 'app.js'));
      return spawnSync(process.execPath, [path.join(dir, 'app.js'), ...args], { encoding: 'utf8' });
    };
    assert.equal(run('ex02', 'read').status, 1);
    assert.equal(run('ex02', 'write').status, 1);
    assert.equal(run('ex02', 'write', 'Olá').status, 0);
    assert.deepEqual(JSON.parse(fs.readFileSync(path.join(dir, 'data.json'), 'utf8')), { text: 'Olá' });
    assert.equal(run('ex02', 'update', 'Hugo').status, 0);
    assert.match(run('ex02', 'read').stdout, /Hugo/);
    assert.deepEqual(JSON.parse(fs.readFileSync(path.join(dir, 'data.json'), 'utf8')), { text: 'Olá\nHugo' });
    assert.equal(run('ex02', 'delete').status, 0);
    assert.equal(fs.existsSync(path.join(dir, 'data.json')), false);
    assert.equal(run('ex03', 'add', 'Café da Praça', 'Hugo').status, 0);
    const books = JSON.parse(run('ex03', 'list').stdout);
    assert.match(books[0].id, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    assert.match(run('ex03', 'search', 'CAFÉ').stdout, /Praça/);
    assert.equal(run('ex03', 'update', books[0].id, 'Novo título', 'Ana').status, 0);
    assert.deepEqual(JSON.parse(run('ex03', 'list').stdout), [{ id: books[0].id, title: 'Novo título', author: 'Ana' }]);
    assert.equal(run('ex03', 'remove', books[0].id).status, 0);
    assert.equal(run('ex03', 'remove', books[0].id).status, 1);
    assert.deepEqual(JSON.parse(run('ex03', 'list').stdout), []);
  } finally { fs.rmSync(dir, { recursive: true }); }
});
test('EX04: HTTP, métodos e JSON inválido', async () => {
  await serve(require('../ex04/app'), async (request, base) => {
    assert.equal((await request('/')).status, 200);
    assert.equal((await request('/about')).status, 200);
    assert.equal((await request('/missing')).status, 404);
    const wrongMethod = await request('/', 'POST', {});
    assert.equal(wrongMethod.status, 405); assert.equal(wrongMethod.headers.get('allow'), 'GET');
    assert.equal((await request('/messages', 'POST', { text: 'Olá!' })).status, 201);
    assert.equal((await request('/messages', 'POST', {})).status, 400);
    assert.equal((await fetch(base + '/messages', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{' })).status, 400);
    assert.equal((await fetch(base + '/messages', { method: 'POST', body: 'texto' })).status, 415);
    assert.equal((await request('/messages', 'POST', { text: 'á'.repeat(9000) })).status, 413);
  });
});
test('EX05 e EX06: rotas e filtros', async () => {
  await serve(require('../ex05/app'), async request => {
    const rootResponse = await request('/');
    assert.equal(rootResponse.status, 200);
    assert.match(rootResponse.headers.get('content-type'), /application\/json/);
    assert.equal(typeof (await rootResponse.json()).message, 'string');
    assert.equal((await request('/health')).status, 200);
    assert.equal((await request('/api/info')).status, 200);
    assert.equal((await request('/missing')).status, 404);
  });
  await serve(require('../ex06/app'), async request => {
    const listed = await request('/api/books');
    assert.equal(listed.status, 200);
    assert.equal((await listed.json()).length, 2);
    assert.equal((await (await request('/api/books?title=horta&category=natureza')).json()).length, 1);
    assert.equal((await request('/api/books/1')).status, 200);
    assert.equal((await request('/api/books/999')).status, 404);
    assert.equal((await request('/api/books?title=horta&title=comboio')).status, 400);
  });
});
test('EX07: CRUD e diferença PUT/PATCH', async () => {
  await serve(require('../ex07/app'), async request => {
    assert.equal((await request('/api/books')).status, 200);
    assert.equal((await request('/api/books', 'POST', {})).status, 400);
    const body = { title: 'O Meu Bairro', author: 'Hugo', category: 'Contos' };
    const created = await request('/api/books', 'POST', body);
    assert.equal(created.status, 201);
    const url = created.headers.get('location');
    assert.equal((await request(url)).status, 200);
    assert.equal((await request(url, 'PUT', { title: 'Incompleto' })).status, 400);
    const patched = await (await request(url, 'PATCH', { title: 'Novo' })).json();
    assert.equal(patched.author, 'Hugo');
    assert.equal((await request(url, 'PATCH', { id: 999 })).status, 400);
    assert.equal((await request(url, 'PUT', { ...body, author: 'Ana' })).status, 200);
    assert.equal((await request(url, 'DELETE')).status, 204);
    assert.equal((await request(url)).status, 404);
  });
});
test('EX08: autenticação, validação e logging', async t => {
  const logs = [];
  t.mock.method(console, 'log', (...args) => logs.push(args.join(' ')));
  await serve(require('../ex08/app'), async request => {
    assert.equal((await request('/public')).status, 200);
    assert.equal((await request('/api/profile')).status, 401);
    assert.equal((await request('/api/profile', 'GET', undefined, { Authorization: 'Bearer incorreto' })).status, 401);
    const headers = { Authorization: 'Bearer aula-hugo' };
    assert.equal((await request('/api/profile', 'GET', undefined, headers)).status, 200);
    assert.equal((await request('/api/books', 'POST', {}, headers)).status, 400);
    assert.equal((await request('/api/books', 'POST', { title: 'Praça', author: 'Hugo', category: 'Contos' }, headers)).status, 201);
  });
  assert.ok(logs.includes('GET /public'));
  assert.ok(logs.includes('GET /api/profile'));
  assert.ok(logs.includes('POST /api/books'));
});
test('EX11 e EX12: registo, duplicados, hash, login e persistência', async () => {
  const { createAuthApp } = require('../shared/auth');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'm05-auth-'));
  const user = { username: 'hugo', email: 'hugo@example.com', password: 'Aula2026!' };
  try {
    for (const login of [false, true]) {
      const file = path.join(dir, `users-${login}.json`);
      await serve(createAuthApp(file, login), async request => {
        assert.equal((await request('/api/auth/register', 'POST', {})).status, 400);
        for (const invalid of [{ username: 'a' }, { email: 'invalido' }, { password: 'curta' }]) {
          assert.equal((await request('/api/auth/register', 'POST', { ...user, ...invalid })).status, 400);
        }
        const result = await request('/api/auth/register', 'POST', user);
        assert.equal(result.status, 201);
        const data = await result.json();
        assert.deepEqual(Object.keys(data.user).sort(), ['email', 'id', 'username']);
        assert.equal((await request('/api/auth/register', 'POST', { ...user, username: 'HUGO' })).status, 409);
        assert.equal((await request('/api/auth/register', 'POST', { ...user, username: 'outro', email: 'HUGO@EXAMPLE.COM' })).status, 409);
        const stored = JSON.parse(fs.readFileSync(file, 'utf8'))[0];
        assert.ok(stored.passwordHash); assert.ok(stored.salt); assert.equal(stored.password, undefined);
        assert.ok(!fs.readFileSync(file, 'utf8').includes(user.password));
      });
      // Nova instância da aplicação lê os utilizadores do disco.
      await serve(createAuthApp(file, login), async request => {
        assert.equal((await request('/api/auth/register', 'POST', user)).status, 409);
        if (!login) return;
        assert.equal((await request('/api/auth/login', 'POST', {})).status, 400);
        assert.equal((await request('/api/auth/login', 'POST', user)).status, 200);
        const wrong = await request('/api/auth/login', 'POST', { ...user, password: 'errada' });
        const missing = await request('/api/auth/login', 'POST', { ...user, email: 'outro@example.com' });
        assert.equal(wrong.status, 401); assert.equal(missing.status, 401);
        assert.deepEqual(await wrong.json(), await missing.json());
      });
    }
  } finally { fs.rmSync(dir, { recursive: true }); }
});
test('EX10: validação de ID e resposta quando PostgreSQL está indisponível', async () => {
  // Porta local sem serviço: não usa a configuração ou credenciais do aluno.
  const previous = { PGHOST: process.env.PGHOST, PGPORT: process.env.PGPORT };
  process.env.PGHOST = '127.0.0.1'; process.env.PGPORT = '1';
  const { app, pool } = require('../ex10/app');
  try {
    await serve(app, async request => {
      assert.equal((await request('/api/books/abc')).status, 400);
      assert.equal((await request('/health')).status, 503);
      assert.equal((await request('/api/books')).status, 503);
      assert.equal((await request('/api/books/1')).status, 503);
    });
  } finally {
    await pool.end();
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete process.env[key]; else process.env[key] = value;
    }
  }
});
