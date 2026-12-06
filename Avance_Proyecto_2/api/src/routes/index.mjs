import { Router } from 'express';
import { createAuthRoutes } from './auth.routes.mjs';
import { createClientesRoutes } from './clientes.routes.mjs';
import { createCotizacionesRoutes } from './cotizaciones.routes.mjs';
import { createOrdenesRoutes } from './ordenes.routes.mjs';
import { createVehiculosRoutes } from './vehiculos.routes.mjs';

export function createModuleRouters() {
  return {
    clientes: createClientesRoutes,
    cotizaciones: createCotizacionesRoutes,
    vehiculos: createVehiculosRoutes,
    ordenes: createOrdenesRoutes,
    auth: () => createAuthRoutes(),
  };
}

export function createApiRouter({ moduleRouters = createModuleRouters(), store } = {}) {
  const router = Router();
  const modules = Object.entries(moduleRouters).map(([name, createRouter]) => [
    name,
    createRouter(store),
  ]);

  router.get('/', (_req, res) => {
    res.json({
      name: 'Avance Proyecto 2 API',
      modules: modules.map(([name]) => name),
    });
  });

  for (const [name, moduleRouter] of modules) {
    router.use(`/${name}`, moduleRouter);
  }

  return router;
}
