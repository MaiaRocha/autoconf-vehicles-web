import { defineStore } from 'pinia'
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

          // 401 é uma resposta válida do backend: confirma guest de forma
          // definitiva. Qualquer outro erro (rede, 5xx, backend fora do ar)
          // é ambíguo — não sabemos se a sessão é válida ou não, então não
          // marcamos `initialized`, permitindo que a próxima navegação tente
          // de novo em vez de travar o usuário como "guest" para sempre.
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
  },
})
