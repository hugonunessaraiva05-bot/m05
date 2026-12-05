function sampleBooks() {
  return [
    { id: 1, title: 'A Horta da Avó', author: 'Ana Lopes', category: 'Natureza' },
    { id: 2, title: 'Viagem de Comboio', author: 'Rui Costa', category: 'Aventura' }
  ];
}
function validBook(body, partial = false) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return false;
  const keys = Object.keys(body);
  const fields = ['title', 'author', 'category'];
  return keys.length > 0 && keys.every(key => fields.includes(key)) &&
    (partial || fields.every(key => key in body)) &&
    keys.every(key => typeof body[key] === 'string' && body[key].trim().length > 0);
}
module.exports = { sampleBooks, validBook };
