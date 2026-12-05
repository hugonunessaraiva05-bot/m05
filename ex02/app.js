const fs = require('node:fs');
const path = require('node:path');
const file = path.join(__dirname, 'data.json');
const [command, ...words] = process.argv.slice(2);
try {
  if (!['read', 'write', 'update', 'delete'].includes(command)) {
    throw new Error('Utilização: node ex02/app.js read|write|update|delete [texto]');
  }
  if (command !== 'write' && !fs.existsSync(file)) throw new Error('O ficheiro ainda não existe. Usa write primeiro.');
  if (command === 'read') console.log(JSON.parse(fs.readFileSync(file, 'utf8')));
  if (command === 'delete') { fs.unlinkSync(file); console.log('Ficheiro eliminado.'); }
  if (command === 'write' || command === 'update') {
    const text = words.join(' ').trim();
    if (!text) throw new Error('Indica o texto a guardar.');
    const previous = command === 'update' ? JSON.parse(fs.readFileSync(file, 'utf8')).text + '\n' : '';
    fs.writeFileSync(file, JSON.stringify({ text: previous + text }, null, 2));
    console.log('Dados guardados.');
  }
} catch (error) { console.error(error.message); process.exitCode = 1; }
