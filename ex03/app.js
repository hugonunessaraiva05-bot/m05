const fs = require('node:fs');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const file = path.join(__dirname, 'books.json');
const [command, ...args] = process.argv.slice(2);
try {
  const books = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : [];
  const save = () => fs.writeFileSync(file, JSON.stringify(books, null, 2));
  if (command === 'list') console.log(JSON.stringify(books, null, 2));
  else if (command === 'add') {
    const [title, author] = args;
    if (!title?.trim() || !author?.trim()) throw new Error('Usa add "título" "autor".');
    const book = { id: randomUUID(), title: title.trim(), author: author.trim() };
    books.push(book); save(); console.log('Livro criado:', book);
  } else if (command === 'search') {
    const term = args.join(' ').trim().toLowerCase();
    if (!term) throw new Error('Indica o título a procurar.');
    const found = books.filter(book => book.title.toLowerCase().includes(term));
    console.log(found.length ? JSON.stringify(found, null, 2) : 'Nenhum livro encontrado.');
  } else if (command === 'update' || command === 'remove') {
    const [id, title, author] = args;
    if (!id) throw new Error('Indica o ID do livro.');
    const index = books.findIndex(book => book.id === id);
    if (index < 0) throw new Error('Livro inexistente.');
    if (command === 'remove') books.splice(index, 1);
    else {
      if (!title?.trim() || !author?.trim()) throw new Error('Usa update ID "título" "autor".');
      books[index] = { id, title: title.trim(), author: author.trim() };
    }
    save(); console.log('Operação concluída.');
  } else throw new Error('Comandos: add, list, search, update e remove.');
} catch (error) { console.error(error.message); process.exitCode = 1; }
