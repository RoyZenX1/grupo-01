import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createStore, validateReservation } from './src/store.mjs';
const reserve = (store, seats) => store.reserve({ workshopId: 'react', seats });
const status = n => e => e.status === n;

test('Semilla y aislamiento', () => {
  const a = createStore(), b = createStore();
  assert.deepEqual(a.list().map(w => w.seats), [2, 3, 4]);
  reserve(a, 1);
  assert.equal(b.detail('react').seats, 2);
});
test('Lectura defensiva', () => {
  const s = createStore(); s.list()[0].seats = 99;
  assert.equal(s.detail('react').seats, 2);
});
test('Reserva y comprobante recuperable', () => {
  const s = createStore(), r = reserve(s, 1);
  assert.equal(r.remaining, 1);
  assert.deepEqual(s.receipt(r.id), r);
});
test('Validación de tipos, límites y campos', () => {
  for (const data of [null, [], {}, {workshopId:'react',seats:'1'},
    {workshopId:'react',seats:0}, {workshopId:'react',seats:5},
    {workshopId:'react',seats:1,extra:true}]) {
    assert.throws(() => validateReservation(data), status(422));
  }
});
test('Recursos inexistentes', () => {
  const s = createStore();
  assert.throws(() => s.detail('x'), status(404));
  assert.throws(() => s.receipt('x'), status(404));
  assert.throws(() => s.reserve({workshopId:'x',seats:1}), status(404));
});
test('No hay sobreventa ni descuento ante conflicto', () => {
  const s = createStore(); reserve(s, 2);
  assert.throws(() => reserve(s, 1), status(409));
  assert.equal(s.detail('react').seats, 0);
});
