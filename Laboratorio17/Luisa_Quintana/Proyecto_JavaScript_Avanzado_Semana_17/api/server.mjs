import { createApp } from './src/app.mjs';

const port = Number(process.env.PORT ?? 3001);
const host = process.env.HOST ?? '127.0.0.1';

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT debe ser un entero entre 1 y 65535');
}

const origins = (process.env.CORS_ORIGINS ?? '')
  .split(',')
  .map(origin => origin.trim())
  .filter(Boolean);

const labModes = process.env.LAB_MODES === 'true';

const app = createApp({
  origins,
  labModes,
  log: true,
});

const server = app.listen(port, host, () => {
  console.log(`API disponible en http://${host}:${port}`);
  console.log(`Modos de laboratorio: ${labModes ? 'activados' : 'desactivados'}`);
});

server.on('error', error => {
  console.error('Error al iniciar el servidor:', error.message);
  process.exitCode = 1;
});
