import { Router } from 'express';
import { HttpError } from '../errors.mjs';

export function validatePayload(body, { required = [], fields }) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new HttpError(422, 'El cuerpo debe ser un objeto JSON.');
  }
  if (Object.keys(body).length === 0) {
    throw new HttpError(422, 'El cuerpo no puede estar vacío.');
  }

  for (const key of Object.keys(body)) {
    if (!Object.hasOwn(fields, key)) {
      throw new HttpError(422, `El campo "${key}" no está permitido.`);
    }
  }

  for (const key of required) {
    if (!Object.hasOwn(body, key) || body[key] == null) {
      throw new HttpError(422, `El campo "${key}" es obligatorio.`);
    }
  }

  const result = {};
  for (const [key, value] of Object.entries(body)) {
    result[key] = fields[key](value);
  }
  return result;
}

export function stringField(label, { min = 1, max = 250, pattern } = {}) {
  return (value) => {
    if (typeof value !== 'string') {
      throw new HttpError(422, `El campo "${label}" debe ser texto.`);
    }
    const normalized = value.trim();
    if (normalized.length < min || normalized.length > max) {
      throw new HttpError(
        422,
        `El campo "${label}" debe tener entre ${min} y ${max} caracteres.`,
      );
    }
    if (pattern && !pattern.test(normalized)) {
      throw new HttpError(422, `El campo "${label}" tiene un formato inválido.`);
    }
    return normalized;
  };
}

export function numberField(label, { min = -Infinity, max = Infinity, integer = false } = {}) {
  return (value) => {
    if (
      typeof value !== 'number' ||
      !Number.isFinite(value) ||
      value < min ||
      value > max ||
      (integer && !Number.isInteger(value))
    ) {
      throw new HttpError(422, `El campo "${label}" tiene un valor inválido.`);
    }
    return value;
  };
}

export function enumField(label, values) {
  return (value) => {
    if (!values.includes(value)) {
      throw new HttpError(422, `El campo "${label}" tiene un valor inválido.`);
    }
    return value;
  };
}

export function createResourceRouter({
  store,
  collection,
  validateCreate,
  validatePatch,
  filterList,
}) {
  const router = Router();

  router.get('/', (req, res) => {
    const records = store.list(collection);
    res.json(filterList ? filterList(records, req.query) : records);
  });

  router.get('/:id', (req, res) => {
    res.json(store.detail(collection, req.params.id));
  });

  router.post('/', (req, res) => {
    const record = store.create(collection, validateCreate(req.body));
    res
      .status(201)
      .location(`${req.baseUrl}/${encodeURIComponent(record.id)}`)
      .json(record);
  });

  router.patch('/:id', (req, res) => {
    store.detail(collection, req.params.id);
    const changes = validatePatch(req.body);
    res.json(store.update(collection, req.params.id, changes));
  });

  router.delete('/:id', (req, res) => {
    store.remove(collection, req.params.id);
    res.status(204).end();
  });

  return router;
}
