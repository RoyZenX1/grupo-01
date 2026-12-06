import { createResourceRouter, enumField, numberField, stringField, validatePayload } from './resource.mjs';
import { HttpError } from '../errors.mjs';

const estados = ['Pendiente', 'Programada', 'En ruta', 'Completada', 'Cancelada'];
const historialField = (value) => {
  if (!Array.isArray(value)) {
    throw new HttpError(422, 'El campo "historial" debe ser una lista.');
  }
  return value.map((entrada) => {
    if (!entrada || typeof entrada !== 'object' || Array.isArray(entrada)) {
      throw new HttpError(422, 'Cada entrada del historial debe ser un objeto.');
    }
    return {
      estado: enumField('historial.estado', estados)(entrada.estado),
      fecha: stringField('historial.fecha', { max: 50 })(entrada.fecha),
    };
  });
};
const fields = {
  codigo: stringField('codigo', { max: 30 }),
  cotizacionId: stringField('cotizacionId', { max: 100 }),
  vehiculoId: stringField('vehiculoId', { max: 100 }),
  origen: stringField('origen', { min: 1, max: 80 }),
  destino: stringField('destino', { min: 1, max: 80 }),
  distancia: numberField('distancia', { min: 0 }),
  peso: numberField('peso', { min: 0 }),
  tarifa: numberField('tarifa', { min: 0 }),
  estado: enumField('estado', estados),
  historial: historialField,
};
const required = [
  'codigo',
  'cotizacionId',
  'vehiculoId',
  'origen',
  'destino',
  'distancia',
  'peso',
  'tarifa',
  'estado',
];

export function createOrdenesRoutes(store) {
  return createResourceRouter({
    store,
    collection: 'ordenes',
    validateCreate: (body) => validatePayload(body, { required, fields }),
    validatePatch: (body) => validatePayload(body, { fields }),
  });
}
