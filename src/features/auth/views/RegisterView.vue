<script setup lang="ts">
import { ref } from 'vue'
import AuthLayout from '../../../components/layout/AuthLayout.vue'

const showPassword = ref(false)
const showPasswordConfirmation = ref(false)
</script>

<template>
  <AuthLayout title="Crie sua conta">
    <v-card variant="outlined" class="auth-card">
      <h2 class="auth-card-title">Criar conta</h2>
      <p class="auth-card-subtitle">Preencha os dados para começar.</p>

      <div class="auth-card-fields">
        <v-text-field label="Nome" variant="outlined" />
        <v-text-field label="E-mail" type="email" variant="outlined" />
        <v-text-field
          label="Senha"
          :type="showPassword ? 'text' : 'password'"
          :append-inner-icon="showPassword ? 'mdi-eye-off' : 'mdi-eye'"
          variant="outlined"
          @click:append-inner="showPassword = !showPassword"
        />
        <v-text-field
          label="Confirmar senha"
          :type="showPasswordConfirmation ? 'text' : 'password'"
          :append-inner-icon="showPasswordConfirmation ? 'mdi-eye-off' : 'mdi-eye'"
          variant="outlined"
          @click:append-inner="showPasswordConfirmation = !showPasswordConfirmation"
        />
      </div>

      <v-btn disabled color="primary" size="x-large" block class="auth-card-submit">Criar conta</v-btn>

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
