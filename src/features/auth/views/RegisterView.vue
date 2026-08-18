<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import type { VForm } from 'vuetify/components'
import AuthLayout from '../../../components/layout/AuthLayout.vue'
import { useAuthStore } from '../stores/authStore'
import { parseApiError } from '../../../api/apiError'

const router = useRouter()
const authStore = useAuthStore()
const { loading } = storeToRefs(authStore)

const name = ref('')
const email = ref('')
const password = ref('')
const confirmPassword = ref('')
const showPassword = ref(false)
const showPasswordConfirmation = ref(false)
const formRef = ref<InstanceType<typeof VForm> | null>(null)
const generalError = ref('')
const fieldErrors = ref<Record<string, string[]>>({})

const nameRules = [(value: string) => !!value || 'Nome é obrigatório.']

const emailRules = [
  (value: string) => !!value || 'E-mail é obrigatório.',
  (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) || 'Informe um e-mail válido.',
]

const passwordRules = [
  (value: string) => !!value || 'Senha é obrigatória.',
  (value: string) => value.length >= 8 || 'A senha deve ter pelo menos 8 caracteres.',
]

const confirmPasswordRules = [
  (value: string) => !!value || 'Confirme a senha.',
  (value: string) => value === password.value || 'As senhas não coincidem.',
]

async function handleSubmit() {
  generalError.value = ''
  fieldErrors.value = {}

  const result = await formRef.value?.validate()
  if (!result?.valid) return

  try {
    await authStore.register({ name: name.value, email: email.value, password: password.value })
    router.push({ path: '/login', query: { registered: '1' } })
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
  <AuthLayout title="Crie sua conta">
    <v-card variant="outlined" class="auth-card">
      <h2 class="auth-card-title">Criar conta</h2>
      <p class="auth-card-subtitle">Preencha os dados para começar.</p>

      <v-alert v-if="generalError" type="error" variant="tonal" density="compact" class="auth-card-alert">
        {{ generalError }}
      </v-alert>

      <v-form ref="formRef" @submit.prevent="handleSubmit">
        <div class="auth-card-fields">
          <v-text-field
            v-model="name"
            label="Nome"
            variant="outlined"
            autocomplete="name"
            :rules="nameRules"
            :error-messages="fieldErrors.name"
            :disabled="loading"
          />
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
            autocomplete="new-password"
            :rules="passwordRules"
            :error-messages="fieldErrors.password"
            :disabled="loading"
            @click:append-inner="showPassword = !showPassword"
          />
          <v-text-field
            v-model="confirmPassword"
            label="Confirmar senha"
            :type="showPasswordConfirmation ? 'text' : 'password'"
            :append-inner-icon="showPasswordConfirmation ? 'mdi-eye-off' : 'mdi-eye'"
            variant="outlined"
            autocomplete="new-password"
            :rules="confirmPasswordRules"
            :disabled="loading"
            @click:append-inner="showPasswordConfirmation = !showPasswordConfirmation"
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
          Criar conta
        </v-btn>
      </v-form>

      <p class="auth-card-footer">
        Já tem uma conta?
        <RouterLink to="/login">Entrar</RouterLink>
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
