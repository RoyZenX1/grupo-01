import express from 'express';
import cors from 'cors';
import { randomUUID } from 'node:crypto';
import { createStore, HttpError } from './store.mjs';
import { createRoutes } from './routes.mjs';

export function createApp({
  origins = [],
  labModes = false,
  log = false,
} = {}) {
  const app = express();

  app.disable('x-powered-by');

  // Identificación y registro de solicitudes
  app.use((req, res, next) => {
    const requestId = randomUUID();

    res.set('X-Request-Id', requestId);
    res.set('Cache-Control', 'no-store');

    const start = performance.now();

    if (log) {
      res.on('finish', () => {
        console.log(JSON.stringify({
          requestId,
          method: req.method,
          path: req.path,
          status: res.statusCode,
          ms: Math.round(performance.now() - start),
        }));
      });
    }

    next();
  });

  // Configuración CORS
  app.use(cors({
    origin: (origin, done) => {
      done(null, !origin || origins.includes(origin));
    },
    methods: ['GET', 'HEAD', 'POST'],
    allowedHeaders: ['Content-Type'],
    exposedHeaders: ['Location', 'X-Request-Id'],
  }));

  // Procesamiento de JSON
  app.use(express.json({
    limit: '4kb',
    strict: false,
  }));

  // Comprobación de salud
  app.get('/health', (req, res) => {
    res.json({ status: 'ok' });
  });

  // Rutas de la API
  app.use('/api', createRoutes(createStore(), labModes));

  // Ruta inexistente
  app.use((req, res) => {
    res.status(404).json({
      message: 'Ruta desconocida',
    });
  });

  // Manejo centralizado de errores
  app.use((err, req, res, next) => {
    if (res.headersSent) {
      return next(err);
    }

    if (err instanceof HttpError) {
      return res.status(err.status).json({
        message: err.message,
      });
    }

    const status = err.status;

    if (Number.isInteger(status) && status >= 400 && status < 500) {
      let message = 'Solicitud inválida';

      if (status === 413) {
        message = 'Cuerpo demasiado grande';
      } else if (status === 415) {
        message = 'Tipo de contenido no admitido';
      }

      return res.status(status).json({ message });
    }

    console.error('Error interno', res.get('X-Request-Id'));

    return res.status(500).json({
      message: 'Error interno',
    });
  });

  return app;
}
