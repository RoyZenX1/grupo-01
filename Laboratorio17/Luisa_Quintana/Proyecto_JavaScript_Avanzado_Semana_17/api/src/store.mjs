import { randomUUID } from 'node:crypto';

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
  }
}

const seed = [
  { id: 'react', title: 'Interfaces con React', seats: 2 },
  { id: 'accesibilidad', title: 'Accesibilidad web', seats: 3 },
  { id: 'pruebas', title: 'Pruebas de interfaces', seats: 4 },
];

export function validateReservation(data) {
  if (
    !data ||
    typeof data !== 'object' ||
    Array.isArray(data) ||
    Object.keys(data).length !== 2 ||
    typeof data.workshopId !== 'string' ||
    !data.workshopId.trim() ||
    !Number.isInteger(data.seats) ||
    data.seats < 1 ||
    data.seats > 4
  ) {
    throw new HttpError(422, 'Reserva inválida');
  }

  return {
    workshopId: data.workshopId.trim(),
    seats: data.seats,
  };
}

export function createStore() {
  const catalog = structuredClone(seed);
  const reservations = [];

  function find(id) {
    const item = catalog.find(workshop => workshop.id === id);

    if (!item) {
      throw new HttpError(404, 'Taller inexistente');
    }

    return item;
  }

  return {
    list() {
      return structuredClone(catalog);
    },

    detail(id) {
      return structuredClone(find(id));
    },

    reserve(raw) {
      const { workshopId, seats } = validateReservation(raw);
      const workshop = find(workshopId);

      if (seats > workshop.seats) {
        throw new HttpError(409, 'Cupo insuficiente');
      }

      // Verificar y descontar sin operaciones asíncronas intermedias.
      workshop.seats -= seats;

      const receipt = {
        id: randomUUID(),
        workshopId,
        seats,
        remaining: workshop.seats,
      };

      reservations.push(receipt);

      return structuredClone(receipt);
    },

    receipt(id) {
      const item = reservations.find(reservation => reservation.id === id);

      if (!item) {
        throw new HttpError(404, 'Reserva inexistente');
      }

      return structuredClone(item);
    },
  };
}
