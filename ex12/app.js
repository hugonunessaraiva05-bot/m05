const path = require('node:path');
const { createAuthApp } = require('../shared/auth');
const { start } = require('../shared/http');
const app = createAuthApp(path.join(__dirname, 'users.json'), true);
if (require.main === module) start(app, 3012);
module.exports = app;
