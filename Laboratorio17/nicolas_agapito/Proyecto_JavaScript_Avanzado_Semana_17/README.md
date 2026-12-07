# Semana 17 — Express 5 | Portal de Talleres UTP
Requiere Node.js 22.12+ (o LTS compatible) y npm. Detén la API anterior para liberar 3001.

## API
Desde la raíz del ZIP: `cd api`; `npm install`; copia `.env.example` a `.env` (`cp .env.example .env` en bash, `Copy-Item .env.example .env` en PowerShell); `npm run dev`.
Consulta http://127.0.0.1:3001/health y http://127.0.0.1:3001/api/talleres.
Pruebas en api/: `npm run test:domain` (sin dependencias) y `npm test` (requiere Express y CORS).
Desde raíz, luego de npm install en api/: `node --test tests/http.test.mjs` para compatibilidad de los clientes.

## Clientes de semana 16 (opcionales)
En otra terminal, desde raíz: `cd vue`; `npm install`; `npm run dev` (5173).
En otra terminal: `cd next`; `npm install`; `npm run dev` (3000). Opcional: copiar next/.env.example a next/.env.local.
Los clientes conservan su contrato y puerto. Si cambias PORT, actualiza el proxy de Vue y API_BASE_URL de Next.
React de semana 15 también conserva su proxy a 3001.

La API es local y en memoria, sin autenticación ni persistencia. No publicar en Internet. LAB_MODES=false desactiva simulaciones. No repetir POST automáticamente tras un timeout. No hay idempotencia ni transacciones entre procesos. Conservar los lockfiles generados con npm install; usar npm ci para posteriores instalaciones.

Validación de entrega: 6 pruebas de dominio aprobadas y sintaxis del backend verificada con Node 22.16.0. npm no pudo resolver registry.npmjs.org (EAI_AGAIN); las 7 pruebas HTTP y las pruebas de compatibilidad con el servidor Express quedan pendientes de ejecución local.
