const { createApp, finish, start } = require('../shared/http');
const { sampleBooks } = require('../shared/books');
const app = createApp();
const books = sampleBooks();
app.get('/api/books', (req, res) => {
  const { title = '', category = '' } = req.query;
  if (typeof title !== 'string' || typeof category !== 'string') return res.status(400).json({ error: 'Filtros inválidos.' });
  res.json(books.filter(book => book.title.toLowerCase().includes(title.toLowerCase()) && book.category.toLowerCase().includes(category.toLowerCase())));
});
app.get('/api/books/:id', (req, res) => {
  const book = books.find(book => String(book.id) === req.params.id);
  if (!book) return res.status(404).json({ error: 'Livro inexistente.' });
  res.json(book);
});
finish(app);
if (require.main === module) start(app, 3006);
module.exports = app;
