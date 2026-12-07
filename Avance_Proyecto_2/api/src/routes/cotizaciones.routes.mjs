import { createResourceRouter, enumField, numberField, stringField, validatePayload } from './resource.mjs';

const estados = ['Pendiente', 'Aprobada', 'Rechazada', 'Vencida'];
const fechaField = stringField('fecha', {
  pattern: /^\d{4}-\d{2}-\d{2}$/,
});
const fields = {
  codigo: stringField('codigo', { max: 30 }),
  clienteId: stringField('clienteId', { max: 100 }),
  servicio: stringField('servicio', { max: 200 }),
  origen: stringField('origen', { min: 3, max: 80 }),
  destino: stringField('destino', { min: 3, max: 80 }),
  distancia: numberField('distancia', { min: 0.01, max: 200 }),
  peso: numberField('peso', { min: 0.01, max: 10 }),
  precioUnitario: numberField('precioUnitario', { min: 0 }),
  cantidad: numberField('cantidad', { min: 1, max: 100, integer: true }),
  descuentoPorcentaje: numberField('descuentoPorcentaje', { min: 0, max: 50 }),
  subtotal: numberField('subtotal', { min: 0 }),
  baseImponible: numberField('baseImponible', { min: 0 }),
  igv: numberField('igv', { min: 0 }),
  total: numberField('total', { min: 0 }),
  fechaEmision: fechaField,
  fechaVencimiento: fechaField,
  estado: enumField('estado', estados),
};
const required = Object.keys(fields);

export function createCotizacionesRoutes(store) {
  return createResourceRouter({
    store,
    collection: 'cotizaciones',
    validateCreate: (body) => validatePayload(body, { required, fields }),
    validatePatch: (body) => validatePayload(body, { fields }),
    filterList: (records, query) => {
      if (typeof query.estado !== 'string') return records;
      return records.filter((record) => record.estado === query.estado);
    },
  });
}
