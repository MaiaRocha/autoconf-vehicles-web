import { defineStore } from 'pinia'
import type { Router, RouteLocationNormalizedLoaded } from 'vue-router'
import { parseApiError } from '../../../api/apiError'
import * as authApi from '../api/authApi'
import type { LoginPayload, RegisterPayload, User } from '../types/auth'

let initializePromise: Promise<void> | null = null

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null as User | null,
    initialized: false,
    loading: false,
  }),

  getters: {
    isAuthenticated: (state) => state.user !== null,
  },

  actions: {
    initialize() {
      if (this.initialized) return Promise.resolve()
      if (initializePromise) return initializePromise

      initializePromise = authApi
        .me()
        .then((user) => {
          this.user = user
          this.initialized = true
        })
        .catch((error: unknown) => {
          this.user = null

          // Só 401 confirma guest de forma definitiva; outros erros (rede/5xx)
          // deixam `initialized` false para a próxima navegação tentar de novo.
          if (parseApiError(error).status === 401) {
            this.initialized = true
          }
        })
        .finally(() => {
          initializePromise = null
        })

      return initializePromise
    },

    async login(payload: LoginPayload) {
      this.loading = true

      try {
        await authApi.getCsrfCookie()
        this.user = await authApi.login(payload)
        this.initialized = true
      } finally {
        this.loading = false
      }
    },

    async register(payload: RegisterPayload) {
      this.loading = true

      try {
        await authApi.getCsrfCookie()
        await authApi.register(payload)
      } finally {
        this.loading = false
      }
    },

    async logout() {
      this.loading = true

      try {
        await authApi.logout()
      } catch {
        // Sessão já pode estar expirada no backend; segue como guest de qualquer forma.
      } finally {
        this.user = null
        this.loading = false
      }
    },

    // Sem chamada à API — usado quando um endpoint protegido responde 401,
    // diferente de `logout()` (logout remoto iniciado pelo usuário).
    setGuest() {
      this.user = null
    },
  },
})

// Fora da store para não acoplar authStore.ts ao router.
export function redirectToLogin(router: Router, route: RouteLocationNormalizedLoaded) {
  useAuthStore().setGuest()
  router.push({ path: '/login', query: { redirect: route.fullPath } })
}
