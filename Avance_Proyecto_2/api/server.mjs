import { createApp } from './src/app.mjs';
import { createModuleRouters } from './src/routes/index.mjs';
import { createStore } from './src/store.mjs';

const port = Number(process.env.PORT ?? 3001);
const host = process.env.HOST ?? '127.0.0.1';

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT debe ser un entero entre 1 y 65535.');
}

if (!host.trim()) {
  throw new Error('HOST no puede estar vacío.');
}

const origins = (process.env.CORS_ORIGINS ?? '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

const app = createApp({
  origins,
  log: process.env.LOG_REQUESTS === 'true',
  store: createStore(),
  moduleRouters: createModuleRouters(),
});

app.listen(port, host, () => {
  console.log(`API Express: http://${host}:${port}`);
});
