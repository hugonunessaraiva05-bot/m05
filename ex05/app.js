const { createApp, finish, start } = require('../shared/http');
const app = createApp();
app.get('/', (req, res) => res.json({ message: 'Biblioteca do bairro' }));
app.get('/api/info', (req, res) => res.json({ module: '05', author: 'Hugo Nunes' }));
app.get('/health', (req, res) => res.json({ status: 'ok' }));
finish(app);
if (require.main === module) start(app, 3005);
module.exports = app;
