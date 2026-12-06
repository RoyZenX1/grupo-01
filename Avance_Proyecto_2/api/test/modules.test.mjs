import assert from 'node:assert/strict';
import { once } from 'node:events';
import test from 'node:test';
import { createApp } from '../src/app.mjs';
import { createModuleRouters } from '../src/routes/index.mjs';
import { createStore } from '../src/store.mjs';

async function withApi(run) {
  const app = createApp({
    store: createStore({
      clientes: [],
      cotizaciones: [],
      vehiculos: [],
      ordenes: [],
    }),
    moduleRouters: createModuleRouters(),
  });
  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');

  try {
    const address = server.address();
    await run(`http://127.0.0.1:${address.port}`);
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
}

async function send(baseUrl, path, method = 'GET', body) {
  return fetch(`${baseUrl}${path}`, {
    method,
    headers: body === undefined ? {} : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

test('clientes permite CRUD y rechaza datos inválidos', async () => {
  await withApi(async (baseUrl) => {
    const apiInfo = await (await send(baseUrl, '/api')).json();
    assert.deepEqual(apiInfo.modules, [
      'clientes',
      'cotizaciones',
      'vehiculos',
      'ordenes',
      'auth',
    ]);

    const invalid = await send(baseUrl, '/api/clientes', 'POST', { nombre: '' });
    assert.equal(invalid.status, 422);

    const createdResponse = await send(baseUrl, '/api/clientes', 'POST', {
      nombre: 'Ana Torres',
      identificacion: '12345678',
      email: 'ana@example.com',
      telefono: '987654321',
    });
    assert.equal(createdResponse.status, 201);
    const created = await createdResponse.json();
    assert.ok(created.id);

    const updatedResponse = await send(
      baseUrl,
      `/api/clientes/${created.id}`,
      'PATCH',
      { nombre: 'Ana Pérez' },
    );
    assert.equal((await updatedResponse.json()).nombre, 'Ana Pérez');
    assert.equal((await send(baseUrl, `/api/clientes/${created.id}`, 'DELETE')).status, 204);
    assert.equal((await send(baseUrl, `/api/clientes/${created.id}`)).status, 404);
  });
});

test('cotizaciones y órdenes aceptan los contratos usados por React', async () => {
  await withApi(async (baseUrl) => {
    const cotizacionResponse = await send(baseUrl, '/api/cotizaciones', 'POST', {
      codigo: 'C001',
      clienteId: '1',
      servicio: 'Transporte Lima - Callao',
      origen: 'Lima',
      destino: 'Callao',
      distancia: 25,
      peso: 2,
      precioUnitario: 100,
      cantidad: 1,
      descuentoPorcentaje: 0,
      subtotal: 100,
      baseImponible: 100,
      igv: 18,
      total: 118,
      fechaEmision: '2026-12-04',
      fechaVencimiento: '2027-01-03',
      estado: 'Pendiente',
    });
    assert.equal(cotizacionResponse.status, 201);
    const cotizacion = await cotizacionResponse.json();
    assert.equal(
      (await send(baseUrl, `/api/cotizaciones/${cotizacion.id}`, 'PATCH', {
        estado: 'Aprobada',
      })).status,
      200,
    );

    const ordenResponse = await send(baseUrl, '/api/ordenes', 'POST', {
      codigo: 'ORD001',
      cotizacionId: cotizacion.id,
      vehiculoId: 'V001',
      origen: 'Lima',
      destino: 'Callao',
      distancia: 25,
      peso: 2,
      tarifa: 100,
      estado: 'Pendiente',
      historial: [{ estado: 'Pendiente', fecha: '2026-12-04T10:00:00.000Z' }],
    });
    assert.equal(ordenResponse.status, 201);
    const orden = await ordenResponse.json();
    assert.equal(orden.historial.length, 1);
    assert.equal((await send(baseUrl, `/api/ordenes/${orden.id}`)).status, 200);
  });
});

test('vehículos filtra por código y estado', async () => {
  await withApi(async (baseUrl) => {
    const created = await send(baseUrl, '/api/vehiculos', 'POST', {
      codigo: 'VEH-001',
      placa: 'ABC-123',
      modelo: 'Hino',
      tipo: 'Camión',
      capacidad: 10,
      estado: 'Disponible',
    });
    assert.equal(created.status, 201);
    const vehicle = await created.json();
    const changed = await send(
      baseUrl,
      `/api/vehiculos/${vehicle.id}`,
      'PATCH',
      { estado: 'Mantenimiento' },
    );
    assert.equal(changed.status, 200);
    assert.equal((await changed.json()).estado, 'Mantenimiento');

    const response = await send(
      baseUrl,
      '/api/vehiculos?codigo=VEH-001&estado=Mantenimiento',
    );
    assert.equal(response.status, 200);
    assert.equal((await response.json()).length, 1);
    assert.equal(
      (await send(baseUrl, '/api/vehiculos?estado=Ocupado')).status,
      200,
    );
    assert.deepEqual(
      await (await send(baseUrl, '/api/vehiculos?estado=Ocupado')).json(),
      [],
    );
  });
});

test('login de demostración devuelve el usuario sin contraseña', async () => {
  await withApi(async (baseUrl) => {
    const response = await send(baseUrl, '/api/auth/login', 'POST', {
      email: 'admin@nexocargo.pe',
      password: 'demo1234',
    });
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), {
      id: 'U001',
      nombre: 'Ana Torres',
      email: 'admin@nexocargo.pe',
      rol: 'Administrador',
    });

    const operatorResponse = await send(baseUrl, '/api/auth/login', 'POST', {
      email: 'operador@nexocargo.pe',
      password: 'demo1234',
    });
    assert.equal(operatorResponse.status, 200);
    assert.deepEqual(await operatorResponse.json(), {
      id: 'U002',
      nombre: 'Luis Vega',
      email: 'operador@nexocargo.pe',
      rol: 'Operador',
    });

    const rejected = await send(baseUrl, '/api/auth/login', 'POST', {
      email: 'admin@nexocargo.pe',
      password: 'incorrecta',
    });
    assert.equal(rejected.status, 401);
  });
});
