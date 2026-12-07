import { createRouter, createWebHistory } from 'vue-router'


const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/cotizaciones' },
    {
      path: '/clientes',
      name: 'clientes',
      // @ts-ignore Vue SFC types may not be configured in this project.
      component: () => import('../modules/clientes/ClientesPage.vue'),
    },
    {
      path: '/cotizaciones',
      name: 'cotizaciones',
      // @ts-ignore Vue SFC types may not be configured in this project.
      component: () => import('../modules/cotizaciones/CotizacionesPage.vue'),
    },
  ],
})

export default router