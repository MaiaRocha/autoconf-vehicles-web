<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { parseApiError, type ValidationErrors } from '../../../api/apiError'
import { redirectToLogin } from '../../auth/stores/authStore'
import { getVehicle, updateVehicle } from '../api/vehicleApi'
import VehicleForm from '../components/VehicleForm.vue'
import type { VehicleDetail, VehiclePayload } from '../types/vehicle'

const route = useRoute()
const router = useRouter()

const vehicleId = route.params.id as string

const vehicle = ref<VehicleDetail | null>(null)
const initialLoading = ref(true)
const loadErrorStatus = ref<number | null>(null)
const loadErrorMessage = ref('')

const submitLoading = ref(false)
const serverErrors = ref<ValidationErrors | null>(null)
const generalError = ref('')

const loadErrorText = computed(() => {
  if (loadErrorStatus.value === 403) return 'Você não tem permissão para editar este veículo.'
  if (loadErrorStatus.value === 404) return 'Veículo não encontrado.'
  return loadErrorMessage.value
})

async function loadVehicle() {
  initialLoading.value = true
  loadErrorStatus.value = null
  loadErrorMessage.value = ''

  try {
    const response = await getVehicle(vehicleId)
    vehicle.value = response.data.data
  } catch (caught) {
    const apiError = parseApiError(caught)

    if (apiError.status === 401) {
      redirectToLogin(router, route)
      return
    }

    loadErrorStatus.value = apiError.status
    loadErrorMessage.value = apiError.message
  } finally {
    initialLoading.value = false
  }
}

loadVehicle()

async function handleSubmit(payload: VehiclePayload) {
  submitLoading.value = true
  serverErrors.value = null
  generalError.value = ''

  try {
    await updateVehicle(vehicleId, payload)
    router.push({ path: '/vehicles', query: { updated: '1' } })
  } catch (caught) {
    const apiError = parseApiError(caught)

    if (apiError.status === 401) {
      redirectToLogin(router, route)
      return
    }

    if (apiError.status === 403 || apiError.status === 404) {
      loadErrorStatus.value = apiError.status
      loadErrorMessage.value = apiError.message
      vehicle.value = null
      return
    }

    if (apiError.errors) {
      serverErrors.value = apiError.errors
    } else {
      generalError.value = apiError.message
    }
  } finally {
    submitLoading.value = false
  }
}

function handleCancel() {
  router.push('/vehicles')
}
</script>

<template>
  <div class="vehicle-edit-view">
    <div class="vehicle-form-breadcrumb">
      <RouterLink to="/vehicles">Veículos</RouterLink>
      <span>›</span>
      <span>Editar veículo</span>
    </div>

    <v-card variant="outlined" class="vehicle-form-card">
      <template v-if="initialLoading">
        <v-skeleton-loader type="heading, text, text, text" />
      </template>

      <template v-else-if="loadErrorStatus !== null">
        <v-alert type="error" variant="tonal" density="compact" class="vehicle-form-alert">
          {{ loadErrorText }}
        </v-alert>
        <v-btn variant="outlined" to="/vehicles">Voltar para veículos</v-btn>
      </template>

      <template v-else-if="vehicle">
        <h2 class="vehicle-form-section-title">Dados do veículo</h2>

        <v-alert v-if="generalError" type="error" variant="tonal" density="compact" class="vehicle-form-alert">
          {{ generalError }}
        </v-alert>

        <VehicleForm
          :initial-values="vehicle"
          :loading="submitLoading"
          :server-errors="serverErrors"
          submit-label="Salvar alterações"
          @submit="handleSubmit"
          @cancel="handleCancel"
        />
      </template>
    </v-card>
  </div>
</template>

<style scoped>
.vehicle-edit-view {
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
  background-color: rgb(var(--v-theme-surface));
  border: 1px solid var(--av-border);
  border-radius: var(--av-radius-md);
  box-shadow: var(--av-shadow-sm);
}

.vehicle-form-section-title {
  font-size: 16px;
  font-weight: 600;
  color: rgb(var(--v-theme-on-surface));
  margin: 0;
  padding-bottom: var(--av-spacing-sm);
  border-bottom: 1px solid var(--av-border);
  margin-bottom: var(--av-spacing-lg);
}

.vehicle-form-alert {
  margin-bottom: var(--av-spacing-md);
}
</style>
