const express = require('express');
function createApp() {
  const app = express();
  app.use(express.json({ limit: '16kb' }));
  return app;
}
function finish(app) {
  app.use((req, res) => res.status(404).json({ error: 'Rota inexistente.' }));
  app.use((error, req, res, next) => {
    const status = error.status >= 400 && error.status < 500 ? error.status : 500;
    res.status(status).json({ error: status === 500 ? 'Erro interno.' : 'Pedido inválido.' });
  });
  return app;
}
function start(app, port) {
  const server = app.listen(port, () => console.log(`Servidor em http://localhost:${port}`));
  server.on('error', error => { console.error(error.message); process.exitCode = 1; });
  return server;
}
module.exports = { createApp, finish, start };
