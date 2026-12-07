import { test } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createApp } from './src/app.mjs';

async function withServer(run) {
  const server = createApp({ origins: ['http://localhost:5173'], labModes: true })
    .listen(0, '127.0.0.1');
  await once(server, 'listening');
  const base = `http://127.0.0.1:${server.address().port}`;
  const get = (path, opts) => fetch(base + path, opts);
  const post = (body, type = 'application/json') => get('/api/reservas', {
    method: 'POST', headers: { 'Content-Type': type }, body,
  });
  const reserve = seats => post(JSON.stringify({ workshopId:'react', seats }));
  try { await run({ get, post, reserve }); }
  finally { await new Promise(resolve => server.close(resolve)); }
}

test('GET catálogo, detalle y health', () => withServer(async ({get}) => {
  const r = await get('/api/talleres');
  assert.equal(r.status, 200);
  assert.ok(r.headers.get('x-request-id'));
  assert.deepEqual((await r.json()).map(w => w.seats), [2,3,4]);
  assert.equal((await (await get('/api/talleres/react')).json()).seats, 2);
  assert.equal((await get('/health')).status, 200);
}));
test('POST 201 y Location recuperable', () => withServer(async ({get,reserve}) => {
  const r = await reserve(1);
  assert.equal(r.status, 201);
  const body = await r.json();
  assert.deepEqual(await (await get(r.headers.get('location'))).json(), body);
  assert.equal((await (await get('/api/talleres/react')).json()).seats, 1);
}));
test('Errores 400, 413, 415, 422', () => withServer(async ({post,reserve}) => {
  assert.equal((await post('{')).status, 400);
  assert.equal((await post(JSON.stringify('x'.repeat(4097)))).status, 413);
  assert.equal((await post('{}','text/plain')).status, 415);
  assert.equal((await reserve('1')).status, 422);
}));
test('404 y 405', () => withServer(async ({get}) => {
  assert.equal((await get('/api/talleres/x')).status, 404);
  assert.equal((await get('/nada')).status, 404);
  const r = await get('/api/reservas');
  assert.equal(r.status, 405);
  assert.equal(r.headers.get('allow'), 'POST');
}));
test('Concurrencia: un éxito y un conflicto', () => withServer(async ({get,reserve}) => {
  const r = await Promise.all([reserve(2), reserve(2)]);
  assert.deepEqual(r.map(x=>x.status).sort(), [201,409]);
  assert.equal((await (await get('/api/talleres/react')).json()).seats, 0);
}));
test('CORS: preflight autorizado y origen no autorizado', () => withServer(async ({get}) => {
  const r = await get('/api/reservas', {method:'OPTIONS', headers:{
    Origin:'http://localhost:5173', 'Access-Control-Request-Method':'POST',
    'Access-Control-Request-Headers':'content-type',
  }});
  assert.equal(r.status, 204);
  assert.equal(r.headers.get('access-control-allow-origin'), 'http://localhost:5173');
  const denied = await get('/api/talleres', {headers:{Origin:'https://example.org'}});
  assert.equal(denied.headers.get('access-control-allow-origin'), null);
}));
test('Escenarios de semana 16', () => withServer(async ({get}) => {
  assert.deepEqual(await (await get('/api/talleres?modo=vacio')).json(), []);
  assert.equal((await get('/api/talleres?modo=error')).status, 503);
  assert.equal(typeof (await (await get('/api/talleres?modo=invalido')).json())[0].seats, 'string');
}));

test('Filtro de talleres disponibles', () => withServer(async ({get,reserve}) => {
  const reserva = await reserve(2);
  assert.equal(reserva.status, 201);

  const disponibles = await get('/api/talleres?disponibles=true');
  assert.equal(disponibles.status, 200);
  assert.deepEqual(
    (await disponibles.json()).map(w => w.id),
    ['accesibilidad', 'pruebas']
  );

  const todos = await get('/api/talleres');
  assert.deepEqual(
    (await todos.json()).map(w => w.seats),
    [0, 3, 4]
  );
}));
