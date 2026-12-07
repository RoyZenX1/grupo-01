import { randomUUID } from 'node:crypto';
import cors from 'cors';
import express from 'express';
import { HttpError } from './errors.mjs';
import { createApiRouter } from './routes/index.mjs';
import { createStore } from './store.mjs';

export function createApp({
  origins = [],
  log = false,
  store = createStore(),
  moduleRouters = {},
} = {}) {
  const app = express();
  app.disable('x-powered-by');

  app.use((req, res, next) => {
    const requestId = randomUUID();
    const startedAt = performance.now();
    res.set('X-Request-Id', requestId);
    res.set('Cache-Control', 'no-store');

    if (log) {
      res.on('finish', () => {
        console.log(
          JSON.stringify({
            requestId,
            method: req.method,
            path: req.path,
            status: res.statusCode,
            ms: Math.round(performance.now() - startedAt),
          }),
        );
      });
    }

    next();
  });

  app.use(
    cors({
      origin: (origin, done) => done(null, Boolean(origin && origins.includes(origin))),
      methods: ['GET', 'HEAD', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type'],
      exposedHeaders: ['Location', 'X-Request-Id'],
    }),
  );
  app.use(express.json({ limit: '4kb' }));

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.use('/api', createApiRouter({ moduleRouters, store }));

  app.use((_req, res) => {
    res.status(404).json({ message: 'Ruta desconocida' });
  });

  app.use((err, req, res, next) => {
    if (res.headersSent) {
      return next(err);
    }

    if (err instanceof HttpError) {
      return res.status(err.status).json({ message: err.message });
    }

    const status = err.status;
    if (status === 400 || status === 413) {
      const message =
        status === 413 ? 'El cuerpo de la solicitud es demasiado grande.' : 'JSON inválido.';
      return res.status(status).json({ message });
    }

    console.error('Error interno', res.get('X-Request-Id'), err);
    return res.status(500).json({ message: 'Error interno del servidor.' });
  });

  return app;
}
