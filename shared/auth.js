const fs = require('node:fs');
const { randomUUID, randomBytes, scryptSync, timingSafeEqual } = require('node:crypto');
const { createApp, finish } = require('./http');
// Ficheiro próprio por exercício; operações síncronas simplificam esta demonstração local.
function createAuthApp(file, withLogin) {
  const app = createApp();
  const readUsers = () => fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : [];
  const publicUser = user => ({ id: user.id, username: user.username, email: user.email });
  app.post('/api/auth/register', (req, res) => {
    const { username, email, password } = req.body || {};
    if (typeof username !== 'string' || !/^[a-zA-Z0-9_]{3,30}$/.test(username) ||
      typeof email !== 'string' || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      typeof password !== 'string' || password.length < 8 || password.length > 128) {
      return res.status(400).json({ error: 'Username: 3–30 letras, números ou _. Email válido. Password: 8–128 caracteres.' });
    }
    const users = readUsers();
    const normalizedEmail = email.toLowerCase();
    if (users.some(user => user.username.toLowerCase() === username.toLowerCase() || user.email === normalizedEmail)) {
      return res.status(409).json({ error: 'Username ou email já registado.' });
    }
    const salt = randomBytes(16).toString('hex');
    const user = { id: randomUUID(), username, email: normalizedEmail, salt,
      passwordHash: scryptSync(password, salt, 64).toString('hex') };
    users.push(user);
    // Gravar primeiro num temporário evita deixar JSON parcial numa escrita interrompida.
    fs.writeFileSync(file + '.tmp', JSON.stringify(users, null, 2), { mode: 0o600 });
    fs.renameSync(file + '.tmp', file);
    res.status(201).json({ message: 'Utilizador registado.', user: publicUser(user) });
  });
  if (withLogin) app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body || {};
    if (typeof email !== 'string' || typeof password !== 'string' || !email || !password || email.length > 254 || password.length > 128) {
      return res.status(400).json({ error: 'Envia email e password válidos.' });
    }
    const user = readUsers().find(user => user.email === email.toLowerCase());
    // Mesmo trabalho de derivação quando o email não existe.
    const candidate = scryptSync(password, user?.salt || '00000000000000000000000000000000', 64);
    const expected = user ? Buffer.from(user.passwordHash, 'hex') : Buffer.alloc(64);
    if (!timingSafeEqual(candidate, expected) || !user) return res.status(401).json({ error: 'Credenciais inválidas.' });
    res.json({ message: 'Login efetuado.', user: publicUser(user) });
  });
  return finish(app);
}
module.exports = { createAuthApp };
