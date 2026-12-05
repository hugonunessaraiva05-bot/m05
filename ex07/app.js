const { createApp, finish, start } = require('../shared/http');
const { sampleBooks, validBook } = require('../shared/books');
const app = createApp();
const books = sampleBooks();
let nextId = 3;
app.get('/api/books', (req, res) => res.json(books));
app.post('/api/books', (req, res) => {
  if (!validBook(req.body)) return res.status(400).json({ error: 'Envia title, author e category não vazios.' });
  const book = { id: nextId++, ...req.body };
  books.push(book);
  res.location(`/api/books/${book.id}`).status(201).json(book);
});
app.route('/api/books/:id')
  .all((req, res, next) => {
    const book = books.find(book => String(book.id) === req.params.id);
    if (!book) return res.status(404).json({ error: 'Livro inexistente.' });
    req.book = book; next();
  })
  .get((req, res) => res.json(req.book))
  .put((req, res) => {
    if (!validBook(req.body)) return res.status(400).json({ error: 'PUT exige title, author e category.' });
    const index = books.indexOf(req.book);
    books[index] = { id: req.book.id, ...req.body };
    res.json(books[index]);
  })
  .patch((req, res) => {
    if (!validBook(req.body, true)) return res.status(400).json({ error: 'PATCH exige pelo menos um campo válido.' });
    Object.assign(req.book, req.body); res.json(req.book);
  })
  .delete((req, res) => { books.splice(books.indexOf(req.book), 1); res.status(204).end(); });
finish(app);
if (require.main === module) start(app, 3007);
module.exports = app;
