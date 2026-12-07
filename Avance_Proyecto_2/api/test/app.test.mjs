import assert from 'node:assert/strict';
import { once } from 'node:events';
import test from 'node:test';
import { Router } from 'express';
import { createApp } from '../src/app.mjs';
import { createStore } from '../src/store.mjs';

async function withServer(run, options = {}) {
  const app = createApp({
    origins: ['http://localhost:5173'],
    store: createStore({}),
    ...options,
  });
  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');

  try {
    const address = server.address();
    const baseUrl = `http://127.0.0.1:${address.port}`;
    await run(baseUrl);
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
}

test('health responde JSON y asigna identificador de solicitud', async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/health`);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { status: 'ok' });
    assert.match(response.headers.get('x-request-id'), /^[0-9a-f-]{36}$/i);
    assert.equal(response.headers.get('cache-control'), 'no-store');
  });
});

test('la ruta base de API informa los módulos registrados', async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api`);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), {
      name: 'Avance Proyecto 2 API',
      modules: [],
    });
  });
});

test('un router de módulo recibe el store compartido y se monta bajo /api', async () => {
  const moduleRouters = {
    clientes: (store) => {
      const router = Router();
      router.get('/', (_req, res) => res.json(store.list('clientes')));
      return router;
    },
  };

  await withServer(
    async (baseUrl) => {
      const response = await fetch(`${baseUrl}/api/clientes`);
      assert.equal(response.status, 200);
      assert.deepEqual(await response.json(), [{ id: '1', nombre: 'Ana' }]);
    },
    {
      moduleRouters,
      store: createStore({ clientes: [{ id: '1', nombre: 'Ana' }] }),
    },
  );
});

test('una ruta desconocida devuelve 404 con un mensaje JSON', async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/no-existe`);
    assert.equal(response.status, 404);
    assert.deepEqual(await response.json(), { message: 'Ruta desconocida' });
  });
});

test('JSON malformado devuelve 400', async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{',
    });
    assert.equal(response.status, 400);
    assert.deepEqual(await response.json(), { message: 'JSON inválido.' });
  });
});

test('CORS permite el origen configurado y omite uno no permitido', async () => {
  await withServer(async (baseUrl) => {
    const allowed = await fetch(`${baseUrl}/health`, {
      headers: { Origin: 'http://localhost:5173' },
    });
    const rejected = await fetch(`${baseUrl}/health`, {
      headers: { Origin: 'https://example.org' },
    });

    assert.equal(allowed.headers.get('access-control-allow-origin'), 'http://localhost:5173');
    assert.equal(rejected.headers.get('access-control-allow-origin'), null);
  });
});
