import assert from 'node:assert/strict';
import test from 'node:test';
import { HttpError } from '../src/errors.mjs';
import { createStore } from '../src/store.mjs';

test('el store lee y modifica colecciones sin alterar el objeto recibido', () => {
  const initialData = { clientes: [{ id: '1', nombre: 'Ana' }] };
  const store = createStore(initialData);

  const list = store.list('clientes');
  list[0].nombre = 'Cambio local';
  assert.equal(store.detail('clientes', '1').nombre, 'Ana');

  const created = store.create('clientes', { nombre: 'Luis' });
  assert.ok(created.id);
  assert.equal(store.list('clientes').length, 2);

  const updated = store.update('clientes', '1', { nombre: 'María' });
  assert.deepEqual(updated, { id: '1', nombre: 'María' });

  assert.deepEqual(store.remove('clientes', created.id), created);
  assert.equal(store.list('clientes').length, 1);
  assert.deepEqual(initialData, { clientes: [{ id: '1', nombre: 'Ana' }] });
});

test('el store informa 404 para colecciones o recursos inexistentes', () => {
  const store = createStore({ clientes: [] });

  assert.throws(() => store.list('ordenes'), HttpError);
  assert.throws(() => store.detail('clientes', 'no-existe'), {
    status: 404,
  });
});
