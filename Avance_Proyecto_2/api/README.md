# API Express

Backend común para los módulos de React. El servidor escucha en el puerto
3001 y mantiene JSON Server (puerto 3000) disponible mientras se migra cada
módulo.

## Inicio desde CMD

Desde la raíz de `Avance_Proyecto_2`:

```cmd
cd api
npm install
copy /Y .env.example .env
npm run dev
```

Controles iniciales:

```powershell
curl.exe -i http://localhost:3001/health
curl.exe -i http://localhost:3001/api
```

También se puede iniciar desde la raíz con `npm run api:express`.

## Rutas disponibles

Express expone `/api/clientes`, `/api/cotizaciones`, `/api/vehiculos`,
`/api/ordenes` y `/api/auth/login`. Los cuatro recursos de negocio ofrecen
operaciones CRUD; vehículos admite filtros por `codigo` y `estado`, y
cotizaciones por `estado`. Reportes y dashboard consultan los recursos que ya
usan sus pantallas, por lo que no mantienen copias de esos datos.

Los routers reciben el mismo store compartido y se registran en
`src/routes/index.mjs`. No crees un store por módulo. Para errores esperados,
lanza `HttpError(status, message)`; el middleware común los convierte a
`{ "message": "..." }`.

El login es una demostración académica sin sesiones ni protección de
producción. Credenciales disponibles: `admin@nexocargo.pe` o
`operador@nexocargo.pe`, contraseña `demo1234`. No usar credenciales reales.

El store ofrece `list(name)`, `detail(name, id)`, `create(name, data)`,
`update(name, id, changes)` y `remove(name, id)`. Cada operación devuelve una
copia de los datos. Las reglas específicas de cada módulo y sus pruebas HTTP
pertenecen al integrante responsable.

## Datos durante esta etapa

El store carga las colecciones actuales de `../db.json` como datos iniciales,
pero trabaja en memoria y **no escribe en `db.json`**. Los cambios se reinician
al apagar Express. JSON Server continúa disponible en el puerto 3000 hasta que
se termine y valide la migración.

## Pruebas

Desde `api/`, ejecuta `npm test`; desde la raíz, `npm run api:express:test`.
