const { createApp, finish, start } = require('../shared/http');
const { validBook } = require('../shared/books');
const app = createApp();
app.use((req, res, next) => { console.log(`${req.method} ${req.path}`); next(); });
function authenticate(req, res, next) {
  if (req.get('Authorization') !== 'Bearer aula-hugo') return res.status(401).json({ error: 'Autenticação necessária.' });
  req.user = { username: 'hugo' }; next();
}
function validate(req, res, next) {
  if (!validBook(req.body)) return res.status(400).json({ error: 'Envia title, author e category.' });
  next();
}
app.get('/public', (req, res) => res.json({ message: 'Acesso público.' }));
app.get('/api/profile', authenticate, (req, res) => res.json(req.user));
app.post('/api/books', authenticate, validate, (req, res) => res.status(201).json({ message: 'Dados validados.', book: req.body }));
finish(app);
if (require.main === module) start(app, 3008);
module.exports = app;
