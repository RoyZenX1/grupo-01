import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { HttpError } from './errors.mjs';

const seedPath = new URL('../../db.json', import.meta.url);

export function loadSeedData() {
  const contents = readFileSync(seedPath, 'utf8');
  const parsed = JSON.parse(contents);

  return Object.fromEntries(Object.entries(parsed).filter(([, value]) => Array.isArray(value)));
}

export function createStore(initialData = loadSeedData()) {
  const collections = structuredClone(initialData);

  function getCollection(name) {
    const collection = collections[name];
    if (!Array.isArray(collection)) {
      throw new HttpError(404, `No existe la colección "${name}".`);
    }
    return collection;
  }

  function findRecord(name, id) {
    const record = getCollection(name).find((item) => String(item.id) === String(id));
    if (!record) {
      throw new HttpError(404, `No se encontró el recurso "${id}".`);
    }
    return record;
  }

  return {
    list(name) {
      return structuredClone(getCollection(name));
    },
    detail(name, id) {
      return structuredClone(findRecord(name, id));
    },
    create(name, data) {
      if (!data || typeof data !== 'object' || Array.isArray(data)) {
        throw new HttpError(422, 'El cuerpo debe ser un objeto JSON.');
      }

      const collection = getCollection(name);
      let id;

      if (data.id == null && name === 'clientes') {
        const ids = collection
          .map((item) => Number(item.id))
          .filter((value) => Number.isSafeInteger(value) && value > 0);

        id = String(Math.max(0, ...ids) + 1);
      } else {
        id = data.id == null ? randomUUID() : String(data.id);
      }
      if (!id.trim()) {
        throw new HttpError(422, 'El identificador no puede estar vacío.');
      }
      if (collection.some((item) => String(item.id) === id)) {
        throw new HttpError(409, `El recurso "${id}" ya existe.`);
      }

      const record = { ...structuredClone(data), id };
      collection.push(record);
      return structuredClone(record);
    },
    update(name, id, changes) {
      if (!changes || typeof changes !== 'object' || Array.isArray(changes)) {
        throw new HttpError(422, 'Los cambios deben ser un objeto JSON.');
      }

      const record = findRecord(name, id);
      Object.assign(record, structuredClone(changes), { id: record.id });
      return structuredClone(record);
    },
    remove(name, id) {
      const collection = getCollection(name);
      const index = collection.findIndex((item) => String(item.id) === String(id));
      if (index === -1) {
        throw new HttpError(404, `No se encontró el recurso "${id}".`);
      }
      return structuredClone(collection.splice(index, 1)[0]);
    },
  };
}
