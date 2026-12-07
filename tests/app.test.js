
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';

process.env.NODE_ENV = 'qa';
process.env.QA_DB_STORAGE = './database/bookapp-qa.sqlite';

const { default: app } = await import('../app.js');
const { sequelize } = await import('../config/database.js');
await import('../models/index.js');

let server;
let baseUrl;

before(async () => {
  await sequelize.sync({ force: true });

  server = createServer(app);

  await new Promise((resolve, reject) => {
    server.once('error', reject);

    server.listen(0, '127.0.0.1', () => {
      baseUrl = `http://127.0.0.1:${server.address().port}`;
      resolve();
    });
  });
});

after(async () => {
  if (server) {
    await new Promise((resolve, reject) => {
      server.close(error => {
        if (error) {reject(error);}
        else {resolve();}
      });
    });
  }

  await sequelize.close();
});

test('Una ruta inexistente debe responder HTTP 404', async () => {
  const response = await fetch(`${baseUrl}/ruta-inexistente`);

  assert.equal(response.status, 404);
  assert.match(response.headers.get('content-type'), /text\/html/);
});

test('La página principal debe responder HTTP 200', async () => {
  const response = await fetch(`${baseUrl}/`);

  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type'), /text\/html/);
});
