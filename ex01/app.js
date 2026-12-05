const name = process.argv.slice(2).join(' ').trim();
if (!name) {
  console.error('Utilização: node ex01/app.js "Hugo Nunes"');
  process.exitCode = 1;
} else {
  console.log(`Olá, ${name}! Bem-vindo ao Node.js.`);
}
