import { createRouter, createWebHistory } from 'vue-router'
import AppShell from '../components/layout/AppShell.vue'
import { pinia } from '../stores'
import { useAuthStore } from '../features/auth/stores/authStore'

declare module 'vue-router' {
  interface RouteMeta {
    title?: string
    requiresAuth?: boolean
    guestOnly?: boolean
  }
}

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: () => import('../features/auth/views/LoginView.vue'),
      meta: { guestOnly: true },
    },
    {
      path: '/register',
      name: 'register',
      component: () => import('../features/auth/views/RegisterView.vue'),
      meta: { guestOnly: true },
    },
    {
      path: '/',
      component: AppShell,
      meta: { requiresAuth: true },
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

router.beforeEach(async (to) => {
  const authStore = useAuthStore(pinia)

  await authStore.initialize()

  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    return { path: '/login', query: { redirect: to.fullPath } }
  }

  if (to.meta.guestOnly && authStore.isAuthenticated) {
    return { path: '/vehicles' }
  }

  return true
})

export default router
