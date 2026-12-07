import { createResourceRouter, stringField, validatePayload } from './resource.mjs';

const emailField = stringField('email', {
  max: 150,
  pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
});
const fields = {
  nombre: stringField('nombre', { min: 3, max: 100 }),
  identificacion: stringField('identificacion', { pattern: /^(?:\d{8}|\d{11})$/ }),
  email: emailField,
  telefono: stringField('telefono', { pattern: /^9\d{8}$/ }),
};
const required = ['nombre', 'identificacion', 'email', 'telefono'];

export function createClientesRoutes(store) {
  return createResourceRouter({
    store,
    collection: 'clientes',
    validateCreate: (body) => validatePayload(body, { required, fields }),
    validatePatch: (body) => validatePayload(body, { fields }),
  });
}
