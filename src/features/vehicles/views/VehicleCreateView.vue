<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { parseApiError, type ValidationErrors } from '../../../api/apiError'
import { redirectToLogin } from '../../auth/stores/authStore'
import { createVehicle } from '../api/vehicleApi'
import VehicleForm from '../components/VehicleForm.vue'
import type { VehiclePayload } from '../types/vehicle'

const route = useRoute()
const router = useRouter()

const loading = ref(false)
const serverErrors = ref<ValidationErrors | null>(null)
const generalError = ref('')

async function handleSubmit(payload: VehiclePayload) {
  loading.value = true
  serverErrors.value = null
  generalError.value = ''

  try {
    await createVehicle(payload)
    router.push({ path: '/vehicles', query: { created: '1' } })
  } catch (caught) {
    const apiError = parseApiError(caught)

    if (apiError.status === 401) {
      redirectToLogin(router, route)
      return
    }

    if (apiError.errors) {
      serverErrors.value = apiError.errors
    } else {
      generalError.value = apiError.message
    }
  } finally {
    loading.value = false
  }
}

function handleCancel() {
  router.push('/vehicles')
}
</script>

<template>
  <div class="vehicle-create-view">
    <div class="vehicle-form-breadcrumb">
      <RouterLink to="/vehicles">Veículos</RouterLink>
      <span>›</span>
      <span>Novo veículo</span>
    </div>

    <v-card variant="outlined" class="vehicle-form-card">
      <h2 class="vehicle-form-section-title">Dados do veículo</h2>

      <v-alert v-if="generalError" type="error" variant="tonal" density="compact" class="vehicle-form-alert">
        {{ generalError }}
      </v-alert>

      <VehicleForm
        :loading="loading"
        :server-errors="serverErrors"
        submit-label="Salvar veículo"
        @submit="handleSubmit"
        @cancel="handleCancel"
      />
    </v-card>
  </div>
</template>

<style scoped>
.vehicle-create-view {
  display: flex;
  flex-direction: column;
  gap: var(--av-spacing-md);
  width: 100%;
  max-width: 1240px;
  margin-inline: auto;
}

.vehicle-form-breadcrumb {
  display: flex;
  align-items: center;
  gap: var(--av-spacing-xs);
  font-size: 14px;
  color: rgb(var(--v-theme-on-surface-variant));
}

.vehicle-form-card {
  padding: var(--av-spacing-lg);
}

.vehicle-form-section-title {
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: rgb(var(--v-theme-on-surface-variant));
  margin: 0 0 var(--av-spacing-md);
}

.vehicle-form-alert {
  margin-bottom: var(--av-spacing-md);
}
</style>
