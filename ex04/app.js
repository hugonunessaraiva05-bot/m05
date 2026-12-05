const http = require('node:http');
function handler(req, res) {
  const send = (status, data) => { res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' }); res.end(JSON.stringify(data)); };
  const pathname = new URL(req.url, 'http://localhost').pathname;
  const routes = { '/': ['GET'], '/about': ['GET'], '/messages': ['POST'] };
  if (!routes[pathname]) return send(404, { error: 'Rota inexistente.' });
  if (!routes[pathname].includes(req.method)) {
    res.setHeader('Allow', routes[pathname].join(', '));
    return send(405, { error: 'Método não permitido.' });
  }
  if (req.method === 'GET') return send(200, { message: pathname === '/' ? 'Biblioteca do bairro' : 'Servidor HTTP do Hugo' });
  if (req.headers['content-type']?.split(';')[0] !== 'application/json') return send(415, { error: 'Usa application/json.' });
  let body = '', tooLarge = false;
  req.on('data', chunk => {
    if (tooLarge) return;
    body += chunk;
    if (Buffer.byteLength(body) > 16384) { tooLarge = true; send(413, { error: 'Pedido demasiado grande.' }); }
  });
  req.on('end', () => {
    if (tooLarge) return;
    try {
      const data = JSON.parse(body);
      if (typeof data?.text !== 'string' || !data.text.trim()) return send(400, { error: 'Indica text.' });
      send(201, { message: 'Mensagem recebida.', text: data.text.trim() });
    } catch { send(400, { error: 'JSON inválido.' }); }
  });
}
// Este exercício usa apenas o servidor nativo, sem Express.
if (require.main === module) http.createServer(handler).listen(3004, () => console.log('HTTP em http://localhost:3004'));
module.exports = handler;
