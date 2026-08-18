import { createRouter, createWebHistory } from 'vue-router'
import AppShell from '../components/layout/AppShell.vue'

declare module 'vue-router' {
  interface RouteMeta {
    title?: string
  }
}

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: () => import('../features/auth/views/LoginView.vue'),
    },
    {
      path: '/register',
      name: 'register',
      component: () => import('../features/auth/views/RegisterView.vue'),
    },
    {
      path: '/',
      component: AppShell,
      children: [
        { path: '', redirect: '/vehicles' },
        {
          path: '/vehicles',
          name: 'vehicles',
          component: () => import('../features/vehicles/views/VehicleListView.vue'),
          meta: { title: 'Veículos' },
        },
        {
          path: '/vehicles/new',
          name: 'vehicle-create',
          component: () => import('../features/vehicles/views/VehicleCreateView.vue'),
          meta: { title: 'Novo veículo' },
        },
        {
          path: '/vehicles/:id',
          name: 'vehicle-detail',
          component: () => import('../features/vehicles/views/VehicleDetailView.vue'),
          meta: { title: 'Detalhes do veículo' },
        },
        {
          path: '/vehicles/:id/edit',
          name: 'vehicle-edit',
          component: () => import('../features/vehicles/views/VehicleEditView.vue'),
          meta: { title: 'Editar veículo' },
        },
      ],
    },
  ],
})

export default router
