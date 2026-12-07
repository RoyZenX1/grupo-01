import { Router } from 'express';
import { setTimeout as sleep } from 'node:timers/promises';
import { HttpError } from './store.mjs';

function methodNotAllowed(allow) {
  return (req, res) => {
    res.set('Allow', allow);
    return res.status(405).json({ message: 'Método no permitido' });
  };
}

export function createRoutes(store, labModes = false) {
  const router = Router();

  router.get('/talleres', async (req, res) => {
    const mode = labModes ? req.query.modo : 'normal';

    if (mode === 'agotado') await sleep(4700);
    if (mode === 'lento') await sleep(1600);
    if (mode === 'error') throw new HttpError(503, 'Fallo simulado');
    if (mode === 'vacio') return res.json([]);
    if (mode === 'invalido') return res.json([{ id: 'react', seats: '2' }]);

    const items = store.list();
    const available = req.query.disponibles === 'true';

    return res.json(
      available ? items.filter(workshop => workshop.seats > 0) : items
    );
  });

  router.all('/talleres', methodNotAllowed('GET, HEAD'));

  router.get('/talleres/:id', (req, res) => {
    return res.json(store.detail(req.params.id));
  });

  router.all('/talleres/:id', methodNotAllowed('GET, HEAD'));

  router.post('/reservas', (req, res) => {
    const media = req.get('content-type')
      ?.split(';')[0].trim().toLowerCase();

    if (media !== 'application/json') {
      throw new HttpError(415, 'Usa application/json');
    }

    if (req.body === undefined) {
      throw new HttpError(400, 'Cuerpo vacío');
    }

    const receipt = store.reserve(req.body);

    return res
      .location(`/api/reservas/${receipt.id}`)
      .status(201)
      .json(receipt);
  });

  router.all('/reservas', methodNotAllowed('POST'));

  router.get('/reservas/:id', (req, res) => {
    return res.json(store.receipt(req.params.id));
  });

  router.all('/reservas/:id', methodNotAllowed('GET, HEAD'));

  return router;
}
