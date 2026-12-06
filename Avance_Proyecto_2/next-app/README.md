# NexoCargo en Next.js

Cliente Next.js de práctica conectado al backend común de Express. No tiene una
base de datos propia: consulta el mismo API y store en memoria que React.
La interfaz reutiliza la paleta azul y naranja, el menú lateral, la barra
superior, las tarjetas y el estilo de tablas de `react-app`.

## Preparación

Desde `Avance_Proyecto_2`:

```cmd
cd next-app
npm install
copy /Y .env.example .env.local
npm run dev
```

La aplicación Next.js usa el puerto `3002`; Express debe estar activo en
`http://127.0.0.1:3001`. La pantalla de vehículos consulta
`GET /api/vehiculos` y filtra por código, placa, modelo, tipo y estado.
La pantalla `/login` valida las cuentas contra `POST /api/auth/login`. Puedes
ingresar como `admin@nexocargo.pe` o `operador@nexocargo.pe`, contraseña
`demo1234`; usa **Salir** para cerrar sesión y entrar con el otro rol. La
sección Reportes se muestra solo para Administrador en esta demo.

## Validación

```cmd
npm test
npm run lint
npm run build
```

`src/app/ordenes/page.tsx` y `src/app/reportes/page.tsx` son puntos de partida
para que el Integrante 4 agregue sus pantallas y consuma las rutas existentes.
Los cambios hechos a través de cualquier cliente se conservan solo mientras
Express siga ejecutándose.

El inicio de sesión y el control por rol son demostrativos y se guardan en el
navegador; la API Express todavía no emite tokens ni protege sus endpoints por
rol. No usar con información o credenciales reales.
