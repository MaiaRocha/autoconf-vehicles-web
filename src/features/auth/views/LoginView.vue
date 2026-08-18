<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import type { VForm } from 'vuetify/components'
import AuthLayout from '../../../components/layout/AuthLayout.vue'
import { useAuthStore } from '../stores/authStore'
import { parseApiError } from '../../../api/apiError'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const { loading } = storeToRefs(authStore)

const email = ref('')
const password = ref('')
const showPassword = ref(false)
const formRef = ref<InstanceType<typeof VForm> | null>(null)
const generalError = ref('')
const fieldErrors = ref<Record<string, string[]>>({})

const showRegisteredMessage = computed(() => route.query.registered === '1')

const emailRules = [
  (value: string) => !!value || 'E-mail é obrigatório.',
  (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) || 'Informe um e-mail válido.',
]

const passwordRules = [(value: string) => !!value || 'Senha é obrigatória.']

function resolveRedirectTarget(): string {
  const redirect = route.query.redirect
  if (typeof redirect === 'string' && redirect.startsWith('/') && !redirect.startsWith('//')) {
    return redirect
  }
  return '/vehicles'
}

async function handleSubmit() {
  generalError.value = ''
  fieldErrors.value = {}

  const result = await formRef.value?.validate()
  if (!result?.valid) return

  try {
    await authStore.login({ email: email.value, password: password.value })
    router.push(resolveRedirectTarget())
  } catch (error) {
    const apiError = parseApiError(error)
    fieldErrors.value = apiError.errors ?? {}
    if (!apiError.errors) {
      generalError.value = apiError.message
    }
  }
}
</script>

<template>
  <AuthLayout title="Acesse a sua conta">
    <v-card variant="outlined" class="auth-card">
      <h2 class="auth-card-title">Entrar</h2>
      <p class="auth-card-subtitle">Acesse sua conta para continuar.</p>

      <v-alert
        v-if="showRegisteredMessage"
        type="success"
        variant="tonal"
        density="compact"
        class="auth-card-alert"
      >
        Conta criada com sucesso. Faça login para continuar.
      </v-alert>

      <v-alert v-if="generalError" type="error" variant="tonal" density="compact" class="auth-card-alert">
        {{ generalError }}
      </v-alert>

      <v-form ref="formRef" @submit.prevent="handleSubmit">
        <div class="auth-card-fields">
          <v-text-field
            v-model="email"
            label="E-mail"
            type="email"
            variant="outlined"
            autocomplete="email"
            :rules="emailRules"
            :error-messages="fieldErrors.email"
            :disabled="loading"
          />
          <v-text-field
            v-model="password"
            label="Senha"
            :type="showPassword ? 'text' : 'password'"
            :append-inner-icon="showPassword ? 'mdi-eye-off' : 'mdi-eye'"
            variant="outlined"
            autocomplete="current-password"
            :rules="passwordRules"
            :error-messages="fieldErrors.password"
            :disabled="loading"
            @click:append-inner="showPassword = !showPassword"
          />
        </div>

        <v-btn
          type="submit"
          color="primary"
          size="x-large"
          block
          class="auth-card-submit"
          :loading="loading"
          :disabled="loading"
        >
          Entrar
        </v-btn>
      </v-form>

      <p class="auth-card-footer">
        Não tem uma conta?
        <RouterLink to="/register">Criar conta</RouterLink>
      </p>
    </v-card>
  </AuthLayout>
</template>

<style scoped>
.auth-card {
  width: 100%;
  max-width: 430px;
  padding: var(--av-spacing-lg);
}

.auth-card-title {
  font-size: 20px;
  font-weight: 600;
  margin: 0 0 var(--av-spacing-xs);
}

.auth-card-subtitle {
  margin: 0 0 var(--av-spacing-lg);
  color: rgb(var(--v-theme-on-surface-variant));
}

.auth-card-alert {
  margin-bottom: var(--av-spacing-md);
}

.auth-card-fields {
  display: flex;
  flex-direction: column;
  gap: var(--av-spacing-md);
  margin-bottom: var(--av-spacing-lg);
}

.auth-card-submit {
  font-weight: 600;
  letter-spacing: 0.02em;
  text-transform: uppercase;
}

.auth-card-footer {
  margin: var(--av-spacing-lg) 0 0;
  text-align: center;
  font-size: 14px;
  color: rgb(var(--v-theme-on-surface-variant));
}

@media (max-width: 959px) {
  .auth-card {
    padding: 10px 0 0;
    border: none;
    overflow: visible;
  }

  .auth-card-title,
  .auth-card-subtitle {
    display: none;
  }
}
</style>
