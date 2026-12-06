import { createResourceRouter, enumField, numberField, stringField, validatePayload } from './resource.mjs';

const tipos = ['Camión', 'Furgón', 'Camioneta', 'Tráiler'];
const estados = ['Disponible', 'Ocupado', 'Mantenimiento', 'Reservado'];
const fields = {
  codigo: stringField('codigo', { pattern: /^VEH-\d{3,}$/ }),
  placa: stringField('placa', { pattern: /^[A-Za-z]{3}-\d{3}$/ }),
  modelo: stringField('modelo', { max: 100 }),
  tipo: enumField('tipo', tipos),
  capacidad: numberField('capacidad', { min: 0.01, max: 100 }),
  estado: enumField('estado', estados),
};
const required = ['codigo', 'placa', 'tipo', 'capacidad', 'estado'];

export function createVehiculosRoutes(store) {
  return createResourceRouter({
    store,
    collection: 'vehiculos',
    validateCreate: (body) => validatePayload(body, { required, fields }),
    validatePatch: (body) => validatePayload(body, { fields }),
    filterList: (records, query) =>
      records.filter((record) => {
        const codigoCoincide =
          typeof query.codigo !== 'string' ||
          record.codigo?.toLowerCase() === query.codigo.toLowerCase();
        const estadoCoincide =
          typeof query.estado !== 'string' || record.estado === query.estado;
        return codigoCoincide && estadoCoincide;
      }),
  });
}
