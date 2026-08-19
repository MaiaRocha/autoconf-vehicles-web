<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useDisplay } from 'vuetify'
import { parseApiError } from '../../../api/apiError'
import { redirectToLogin } from '../../auth/stores/authStore'
import { deleteVehicle, getVehicle } from '../api/vehicleApi'
import VehicleImageGallery from '../components/VehicleImageGallery.vue'
import { FUEL_LABELS, TRANSMISSION_LABELS } from '../constants/vehicleOptions'
import type { VehicleDetail } from '../types/vehicle'
import { formatCurrencyBRL, formatDateTimeBR, formatKm } from '../../../utils/formatters'

const route = useRoute()
const router = useRouter()
const { xs } = useDisplay()

const vehicleId = route.params.id as string

const vehicle = ref<VehicleDetail | null>(null)
const loading = ref(true)
const errorStatus = ref<number | null>(null)
const errorMessage = ref<string | null>(null)

const errorText = computed(() => {
  if (errorStatus.value === 403) return 'Você não tem permissão para visualizar este veículo.'
  if (errorStatus.value === 404) return 'Veículo não encontrado.'
  return errorMessage.value
})

const canRetry = computed(() => errorStatus.value !== 403 && errorStatus.value !== 404)

async function loadVehicle() {
  loading.value = true
  errorStatus.value = null
  errorMessage.value = null

  try {
    const response = await getVehicle(vehicleId)
    vehicle.value = response.data.data
  } catch (caught) {
    const apiError = parseApiError(caught)

    if (apiError.status === 401) {
      redirectToLogin(router, route)
      return
    }

    errorStatus.value = apiError.status
    errorMessage.value = apiError.message
  } finally {
    loading.value = false
  }
}

loadVehicle()

async function refreshVehicle() {
  try {
    const response = await getVehicle(vehicleId)
    vehicle.value = response.data.data
    coverImageFailed.value = false
  } catch (caught) {
    const apiError = parseApiError(caught)

    if (apiError.status === 401) {
      redirectToLogin(router, route)
      return
    }

    errorStatus.value = apiError.status
    errorMessage.value = apiError.message
  }
}

const deleteDialogOpen = ref(false)
const deletingVehicle = ref(false)
const deleteErrorMessage = ref<string | null>(null)

function openDeleteDialog() {
  deleteErrorMessage.value = null
  deleteDialogOpen.value = true
}

function closeDeleteDialog() {
  deleteDialogOpen.value = false
  deleteErrorMessage.value = null
}

async function confirmDeleteVehicle() {
  if (deletingVehicle.value) return

  deletingVehicle.value = true
  deleteErrorMessage.value = null

  try {
    await deleteVehicle(vehicleId)
    router.push({ path: '/vehicles', query: { deleted: '1' } })
  } catch (caught) {
    const apiError = parseApiError(caught)

    if (apiError.status === 401) {
      redirectToLogin(router, route)
    } else if (apiError.status === 404) {
      deleteDialogOpen.value = false
      errorStatus.value = 404
      errorMessage.value = apiError.message
    } else if (apiError.status === 403) {
      deleteErrorMessage.value = 'Você não tem permissão para excluir este veículo.'
    } else {
      deleteErrorMessage.value = apiError.message
    }
  } finally {
    deletingVehicle.value = false
  }
}

const coverImage = computed(() => {
  if (!vehicle.value || vehicle.value.images.length === 0) return null
  return vehicle.value.images.find((image) => image.is_cover) ?? vehicle.value.images[0]
})
const coverImageFailed = ref(false)

const dataRows = computed(() => {
  if (!vehicle.value) return []

  return [
    { label: 'Marca / Modelo', value: `${vehicle.value.marca} / ${vehicle.value.modelo}` },
    { label: 'Versão', value: vehicle.value.versao },
    { label: 'Placa', value: vehicle.value.placa },
    { label: 'Valor', value: formatCurrencyBRL(vehicle.value.valor_venda) },
    { label: 'Quilometragem', value: formatKm(vehicle.value.km) },
    { label: 'Câmbio', value: TRANSMISSION_LABELS[vehicle.value.cambio] },
    { label: 'Combustível', value: FUEL_LABELS[vehicle.value.combustivel] },
    { label: 'Cor', value: vehicle.value.cor },
    { label: 'Chassi', value: vehicle.value.chassi, wide: true },
  ]
})

const dataFieldSkeletons = 9
</script>

<template>
  <div class="vehicle-detail-view">
    <RouterLink to="/vehicles" class="vehicle-detail-back">
      <v-icon icon="mdi-arrow-left" size="18" />
      Voltar
    </RouterLink>

    <!-- Carregando -->
    <template v-if="loading">
      <v-row class="vehicle-detail-main">
        <v-col cols="12" md="4">
          <v-card variant="outlined" class="vehicle-detail-cover">
            <div class="vehicle-detail-cover-frame">
              <v-skeleton-loader type="image" class="vehicle-detail-cover-skeleton" />
            </div>
          </v-card>
        </v-col>

        <v-col cols="12" md="8">
          <v-card variant="outlined" class="vehicle-detail-data">
            <div class="vehicle-detail-data-grid">
              <div
                v-for="n in dataFieldSkeletons"
                :key="n"
                class="vehicle-detail-field"
                :class="{ 'vehicle-detail-field--wide': n === dataFieldSkeletons }"
              >
                <span class="vehicle-detail-field-label">&nbsp;</span>
                <v-skeleton-loader type="text" class="vehicle-detail-field-skeleton" width="70%" />
              </div>
            </div>
          </v-card>
        </v-col>
      </v-row>

      <v-card variant="outlined" class="vehicle-detail-section">
        <h2 class="vehicle-detail-section-title">Imagens</h2>
        <div class="vehicle-detail-gallery">
          <v-skeleton-loader v-for="n in 4" :key="n" type="image" height="140" />
        </div>
      </v-card>

      <v-card variant="outlined" class="vehicle-detail-section">
        <h2 class="vehicle-detail-section-title">Auditoria</h2>
        <div class="vehicle-detail-audit-grid">
          <div v-for="n in 4" :key="n" class="vehicle-detail-field">
            <span class="vehicle-detail-field-label">&nbsp;</span>
            <v-skeleton-loader type="text" width="80%" />
          </div>
        </div>
      </v-card>
    </template>

    <!-- Erro -->
    <template v-else-if="errorMessage">
      <v-alert type="error" variant="tonal" class="vehicle-detail-alert">
        {{ errorText }}
      </v-alert>
      <div class="vehicle-detail-error-actions">
        <v-btn v-if="canRetry" variant="outlined" @click="loadVehicle">Tentar novamente</v-btn>
        <v-btn variant="outlined" to="/vehicles">Voltar para veículos</v-btn>
      </div>
    </template>

    <!-- Conteúdo real -->
    <template v-else-if="vehicle">
      <v-row class="vehicle-detail-main">
        <v-col cols="12" md="4">
          <v-card variant="outlined" class="vehicle-detail-cover">
            <div class="vehicle-detail-cover-frame">
              <img
                v-if="coverImage && !coverImageFailed"
                :src="coverImage.url"
                :alt="`${vehicle.marca} ${vehicle.modelo}`"
                class="vehicle-detail-cover-image"
                @error="coverImageFailed = true"
              />
              <div v-else class="vehicle-detail-cover-fallback" aria-hidden="true">
                <v-icon icon="mdi-car" size="64" />
              </div>
            </div>
          </v-card>
        </v-col>

        <v-col cols="12" md="8">
          <v-card variant="outlined" class="vehicle-detail-data">
            <div class="vehicle-detail-data-grid">
              <div
                v-for="(row, index) in dataRows"
                :key="row.label"
                class="vehicle-detail-field"
                :class="{ 'vehicle-detail-field--wide': row.wide ?? index === dataRows.length - 1 }"
              >
                <span class="vehicle-detail-field-label">{{ row.label }}</span>
                <span class="vehicle-detail-field-value">{{ row.value }}</span>
              </div>
            </div>

            <div class="vehicle-detail-actions">
              <v-btn color="primary" variant="outlined" :to="`/vehicles/${vehicleId}/edit`">Editar</v-btn>
              <v-btn color="error" variant="outlined" @click="openDeleteDialog">Excluir veículo</v-btn>
            </div>
          </v-card>
        </v-col>
      </v-row>

      <VehicleImageGallery :vehicle-id="vehicleId" :images="vehicle.images" @changed="refreshVehicle" />

      <v-card variant="outlined" class="vehicle-detail-section">
        <h2 class="vehicle-detail-section-title">Auditoria</h2>

        <div class="vehicle-detail-audit-grid">
          <div class="vehicle-detail-field">
            <span class="vehicle-detail-field-label">Criado por</span>
            <span class="vehicle-detail-field-value">{{ vehicle.audit.created_by?.name ?? '—' }}</span>
          </div>
          <div class="vehicle-detail-field">
            <span class="vehicle-detail-field-label">Atualizado por</span>
            <span class="vehicle-detail-field-value">{{ vehicle.audit.updated_by?.name ?? '—' }}</span>
          </div>
          <div class="vehicle-detail-field">
            <span class="vehicle-detail-field-label">Criado em</span>
            <span class="vehicle-detail-field-value">{{ formatDateTimeBR(vehicle.audit.created_at) }}</span>
          </div>
          <div class="vehicle-detail-field">
            <span class="vehicle-detail-field-label">Atualizado em</span>
            <span class="vehicle-detail-field-value">{{ formatDateTimeBR(vehicle.audit.updated_at) }}</span>
          </div>
        </div>
      </v-card>

      <v-dialog
        v-model="deleteDialogOpen"
        :persistent="deletingVehicle"
        :width="xs ? 'calc(100vw - 64px)' : undefined"
        :max-width="xs ? 340 : 420"
      >
        <v-card>
          <v-card-title>Excluir veículo?</v-card-title>
          <v-card-text>
            <p>Tem certeza que deseja excluir este veículo? Esta ação não pode ser desfeita.</p>
            <p class="vehicle-detail-delete-identification">{{ vehicle.marca }} {{ vehicle.modelo }} — {{ vehicle.placa }}</p>
            <v-alert
              v-if="deleteErrorMessage"
              type="error"
              variant="tonal"
              density="compact"
              class="vehicle-detail-delete-alert"
            >
              {{ deleteErrorMessage }}
            </v-alert>
          </v-card-text>
          <v-card-actions>
            <v-spacer />
            <v-btn variant="outlined" :disabled="deletingVehicle" @click="closeDeleteDialog">Cancelar</v-btn>
            <v-btn color="error" :loading="deletingVehicle" :disabled="deletingVehicle" @click="confirmDeleteVehicle">
              Excluir veículo
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-dialog>
    </template>
  </div>
</template>

<style scoped>
.vehicle-detail-view {
  display: flex;
  flex-direction: column;
  gap: var(--av-spacing-lg);
  width: 100%;
  max-width: 1220px;
  margin-inline: auto;
}

.vehicle-detail-back {
  display: inline-flex;
  align-items: center;
  gap: var(--av-spacing-xs);
  width: fit-content;
  font-size: 14px;
  font-weight: 600;
  color: rgb(var(--v-theme-on-surface));
  text-decoration: none;
}

.vehicle-detail-main {
  margin-top: 0;
  margin-bottom: 0;
}

.vehicle-detail-alert {
  margin: 0;
}

.vehicle-detail-error-actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--av-spacing-sm);
}

.vehicle-detail-cover {
  padding: 0;
  overflow: hidden;
  background-color: rgb(var(--v-theme-surface));
  border: 1px solid var(--av-border);
  border-radius: var(--av-radius-md);
  box-shadow: var(--av-shadow-sm);
}

.vehicle-detail-cover-frame {
  width: 100%;
  aspect-ratio: 4 / 3;
}

@media (min-width: 960px) {
  .vehicle-detail-cover {
    height: 100%;
  }

  .vehicle-detail-cover-frame {
    height: 100%;
    aspect-ratio: auto;
  }
}

.vehicle-detail-cover-skeleton {
  width: 100%;
  height: 100%;
}

.vehicle-detail-cover-skeleton :deep(.v-skeleton-loader__image) {
  width: 100%;
  height: 100%;
}

.vehicle-detail-cover-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.vehicle-detail-cover-fallback {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: rgb(var(--v-theme-surface-variant));
  color: rgb(var(--v-theme-on-surface-variant));
}

.vehicle-detail-data {
  height: 100%;
  padding: 20px;
  background-color: rgb(var(--v-theme-surface));
  border: 1px solid var(--av-border);
  border-radius: var(--av-radius-md);
  box-shadow: var(--av-shadow-sm);
}

.vehicle-detail-data-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--av-spacing-sm) var(--av-spacing-lg);
  margin-bottom: var(--av-spacing-md);
}

.vehicle-detail-field {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.vehicle-detail-field--wide {
  grid-column: 1 / -1;
}

.vehicle-detail-field-label {
  font-size: 12px;
  font-weight: 600;
  color: rgb(var(--v-theme-on-surface-variant));
  text-transform: uppercase;
  letter-spacing: 0.02em;
}

.vehicle-detail-field-value {
  font-size: 14px;
  overflow-wrap: break-word;
}

.vehicle-detail-field-skeleton :deep(.v-skeleton-loader__text) {
  margin: 4px 0 0;
}

.vehicle-detail-actions {
  display: flex;
  gap: var(--av-spacing-sm);
  flex-wrap: wrap;
}

.vehicle-detail-delete-identification {
  font-weight: 600;
  margin: var(--av-spacing-sm) 0 0;
}

.vehicle-detail-delete-alert {
  margin-top: var(--av-spacing-sm);
}

@media (max-width: 599px) {
  .vehicle-detail-data {
    padding: 16px;
  }

  .vehicle-detail-data-grid {
    grid-template-columns: 1fr;
  }
}

.vehicle-detail-section {
  padding: var(--av-spacing-lg);
  background-color: rgb(var(--v-theme-surface));
  border: 1px solid var(--av-border);
  border-radius: var(--av-radius-md);
  box-shadow: var(--av-shadow-sm);
}

.vehicle-detail-section-title {
  font-size: 16px;
  font-weight: 600;
  margin: 0;
  padding-bottom: var(--av-spacing-sm);
  border-bottom: 1px solid var(--av-border);
  margin-bottom: var(--av-spacing-lg);
}

.vehicle-detail-gallery {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: var(--av-spacing-md);
}

.vehicle-detail-audit-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: var(--av-spacing-md);
}
</style>
