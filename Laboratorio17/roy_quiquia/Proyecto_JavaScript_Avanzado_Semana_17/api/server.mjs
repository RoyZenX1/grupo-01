import { createApp } from './src/app.mjs';
const port = Number(process.env.PORT ?? 3001);
const host = process.env.HOST ?? '127.0.0.1';
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT debe ser un entero entre 1 y 65535');
}
const origins = (process.env.CORS_ORIGINS ?? '')
  .split(',').map(s => s.trim()).filter(Boolean);
const app = createApp({ origins, labModes: process.env.LAB_MODES === 'true', log: true });
app.listen(port, host, () => console.log(`API: http://${host}:${port}`));
