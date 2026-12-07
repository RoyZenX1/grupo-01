import assert from "node:assert/strict";
import test from "node:test";
import { filtrarVehiculos } from "../src/lib/vehiculos-filter.mjs";

const vehiculos = [
  {
    id: "V001",
    codigo: "VEH-001",
    placa: "ABC-123",
    modelo: "Hino",
    tipo: "Camión",
    capacidad: 10,
    estado: "Disponible",
  },
  {
    id: "V002",
    codigo: "VEH-002",
    placa: "DEF-456",
    modelo: "Changan Van",
    tipo: "Furgón",
    capacidad: 7,
    estado: "Reservado",
  },
];

test("busca por código, placa o modelo sin distinguir mayúsculas", () => {
  assert.deepEqual(
    filtrarVehiculos(vehiculos, { busqueda: "veh-001" }).map(({ id }) => id),
    ["V001"],
  );
  assert.deepEqual(
    filtrarVehiculos(vehiculos, { busqueda: "changan" }).map(({ id }) => id),
    ["V002"],
  );
});

test("aplica filtros de estado y tipo de forma combinada", () => {
  assert.deepEqual(
    filtrarVehiculos(vehiculos, {
      estado: "Disponible",
      tipo: "Camión",
    }).map(({ id }) => id),
    ["V001"],
  );
  assert.deepEqual(
    filtrarVehiculos(vehiculos, {
      estado: "Disponible",
      tipo: "Furgón",
    }),
    [],
  );
});

test("con filtros vacíos devuelve toda la lista y una búsqueda sin coincidencias devuelve []", () => {
  assert.equal(filtrarVehiculos(vehiculos, { busqueda: "  " }).length, 2);
  assert.deepEqual(
    filtrarVehiculos(vehiculos, { busqueda: "sin-coincidencias" }),
    [],
  );
});
