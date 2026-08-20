<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { useDisplay } from 'vuetify'
import { useRoute, useRouter } from 'vue-router'
import { parseApiError, type ValidationErrors } from '../../../api/apiError'
import { redirectToLogin } from '../../auth/stores/authStore'
import { deleteVehicleImage, setVehicleCoverImage, uploadVehicleImages } from '../api/vehicleApi'
import type { VehicleImage } from '../types/vehicle'
import { formatFileSize } from '../../../utils/formatters'

const props = defineProps<{
  vehicleId: string | number
  images: VehicleImage[]
}>()

const emit = defineEmits<{
  (e: 'changed'): void
}>()

const route = useRoute()
const router = useRouter()
const { xs } = useDisplay()

const MAX_FILES_PER_BATCH = 5
const MAX_TOTAL_IMAGES = 10
const MAX_FILE_SIZE_BYTES = 2 * 1024 * 1024
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp']

interface SelectedImagePreview {
  file: File
  previewUrl: string
}

const fileInputRef = ref<HTMLInputElement | null>(null)
const selectedPreviews = ref<SelectedImagePreview[]>([])
const uploading = ref(false)
const pendingCoverImageId = ref<number | null>(null)
const pendingDeleteImageId = ref<number | null>(null)
const deleteDialogOpen = ref(false)
const imageToDelete = ref<VehicleImage | null>(null)
const successMessage = ref<string | null>(null)
const errorMessages = ref<string[]>([])

const hasSelection = computed(() => selectedPreviews.value.length > 0)

const imageMutationBusy = computed(
  () => uploading.value || pendingCoverImageId.value !== null || pendingDeleteImageId.value !== null
)

const displayImages = computed(() => {
  const cover = props.images.find((image) => image.is_cover)
  if (!cover) return props.images
  return [cover, ...props.images.filter((image) => image.id !== cover.id)]
})

const isAtImageLimit = computed(() => props.images.length >= MAX_TOTAL_IMAGES)

const showImageLimitTooltip = computed(() => isAtImageLimit.value && !imageMutationBusy.value)

function clearFeedback() {
  successMessage.value = null
  errorMessages.value = []
}

function triggerFileInput() {
  fileInputRef.value?.click()
}

function validateFiles(files: File[]): string | null {
  if (files.length > MAX_FILES_PER_BATCH) {
    return `Selecione no máximo ${MAX_FILES_PER_BATCH} imagens por envio.`
  }

  const remainingSlots = MAX_TOTAL_IMAGES - props.images.length
  if (files.length > remainingSlots) {
    return `Este veículo pode ter no máximo ${MAX_TOTAL_IMAGES} imagens.`
  }

  const oversized = files.find((file) => file.size > MAX_FILE_SIZE_BYTES)
  if (oversized) {
    return `A imagem ${oversized.name} ultrapassa o limite de 2 MB.`
  }

  const invalidType = files.find((file) => !ALLOWED_MIME_TYPES.includes(file.type))
  if (invalidType) {
    return `A imagem ${invalidType.name} não é um tipo permitido (use JPG, PNG ou WEBP).`
  }

  return null
}

function createPreviews(files: File[]): SelectedImagePreview[] {
  return files.map((file) => ({ file, previewUrl: URL.createObjectURL(file) }))
}

function revokeSelectionPreviews() {
  for (const preview of selectedPreviews.value) {
    URL.revokeObjectURL(preview.previewUrl)
  }
}

function handleFileInputChange(event: Event) {
  const input = event.target as HTMLInputElement
  const files = Array.from(input.files ?? [])
  if (files.length === 0) return

  errorMessages.value = []
  revokeSelectionPreviews()
  selectedPreviews.value = []

  const validationError = validateFiles(files)
  if (validationError) {
    if (fileInputRef.value) fileInputRef.value.value = ''
    errorMessages.value = [validationError]
    return
  }

  selectedPreviews.value = createPreviews(files)
}

function clearSelection() {
  revokeSelectionPreviews()
  selectedPreviews.value = []
  if (fileInputRef.value) fileInputRef.value.value = ''
  errorMessages.value = []
}

onBeforeUnmount(() => {
  revokeSelectionPreviews()
})

function flattenFileErrors(errors: ValidationErrors): string[] {
  const messages = new Set<string>()

  for (const [key, value] of Object.entries(errors)) {
    if (key === 'files' || key.startsWith('files.')) {
      for (const message of value) messages.add(message)
    }
  }

  return [...messages]
}

function handleActionError(caught: unknown, notFoundMessage: string): number | null {
  const apiError = parseApiError(caught)

  if (apiError.status === 401) {
    redirectToLogin(router, route)
    return apiError.status
  }

  if (apiError.status === 403) {
    errorMessages.value = ['Você não tem permissão para alterar as imagens deste veículo.']
    return apiError.status
  }

  if (apiError.status === 404) {
    errorMessages.value = [notFoundMessage]
    emit('changed')
    return apiError.status
  }

  if (apiError.errors) {
    const flattened = flattenFileErrors(apiError.errors)
    errorMessages.value = flattened.length > 0 ? flattened : [apiError.message]
    return apiError.status
  }

  errorMessages.value = [apiError.message]
  return apiError.status
}

async function handleUpload() {
  if (uploading.value || selectedPreviews.value.length === 0) return

  clearFeedback()
  uploading.value = true

  try {
    await uploadVehicleImages(props.vehicleId, selectedPreviews.value.map((preview) => preview.file))
    revokeSelectionPreviews()
    selectedPreviews.value = []
    if (fileInputRef.value) fileInputRef.value.value = ''
    successMessage.value = 'Imagens enviadas com sucesso.'
    emit('changed')
  } catch (caught) {
    handleActionError(caught, 'Veículo não encontrado.')
  } finally {
    uploading.value = false
  }
}

async function handleSetCover(image: VehicleImage) {
  if (imageMutationBusy.value || image.is_cover) return

  clearFeedback()
  pendingCoverImageId.value = image.id

  try {
    await setVehicleCoverImage(props.vehicleId, image.id)
    successMessage.value = 'Nova capa definida com sucesso.'
    emit('changed')
  } catch (caught) {
    handleActionError(caught, 'Imagem não encontrada.')
  } finally {
    pendingCoverImageId.value = null
  }
}

function openDeleteDialog(image: VehicleImage) {
  imageToDelete.value = image
  deleteDialogOpen.value = true
}

function closeDeleteDialog() {
  deleteDialogOpen.value = false
  imageToDelete.value = null
}

async function confirmDelete() {
  if (!imageToDelete.value || imageMutationBusy.value) return

  const image = imageToDelete.value
  clearFeedback()
  pendingDeleteImageId.value = image.id

  try {
    await deleteVehicleImage(props.vehicleId, image.id)
    closeDeleteDialog()
    successMessage.value = 'Imagem excluída com sucesso.'
    emit('changed')
  } catch (caught) {
    const status = handleActionError(caught, 'Imagem não encontrada.')
    if (status === 404) closeDeleteDialog()
  } finally {
    pendingDeleteImageId.value = null
  }
}
</script>

<template>
  <v-card variant="outlined" class="vehicle-image-gallery">
    <div class="vehicle-image-gallery-header">
      <div class="vehicle-image-gallery-heading">
        <h2 class="vehicle-image-gallery-title">Imagens</h2>
        <p class="vehicle-image-gallery-counter">{{ images.length }} de {{ MAX_TOTAL_IMAGES }} imagens</p>
        <p class="vehicle-image-gallery-helper">A capa é exibida na listagem e como imagem principal do veículo.</p>
      </div>

      <v-tooltip :disabled="!showImageLimitTooltip" text="Limite de 10 imagens atingido." location="top">
        <template #activator="{ props: tooltipProps }">
          <span v-bind="tooltipProps" class="vehicle-image-gallery-add-wrapper">
            <v-btn
              variant="outlined"
              size="small"
              prepend-icon="mdi-image-plus"
              :disabled="imageMutationBusy || isAtImageLimit"
              @click="triggerFileInput"
            >
              Adicionar imagens
            </v-btn>
          </span>
        </template>
      </v-tooltip>
    </div>

    <input
      ref="fileInputRef"
      type="file"
      multiple
      accept="image/jpeg,image/png,image/webp"
      class="vehicle-image-gallery-input"
      @change="handleFileInputChange"
    />

    <v-alert
      v-if="successMessage"
      type="success"
      variant="tonal"
      density="compact"
      closable
      class="vehicle-image-gallery-alert"
      @click:close="successMessage = null"
    >
      {{ successMessage }}
    </v-alert>

    <v-alert v-if="errorMessages.length > 0" type="error" variant="tonal" density="compact" class="vehicle-image-gallery-alert">
      <ul v-if="errorMessages.length > 1" class="vehicle-image-gallery-error-list">
        <li v-for="message in errorMessages" :key="message">{{ message }}</li>
      </ul>
      <template v-else>{{ errorMessages[0] }}</template>
    </v-alert>

    <div v-if="hasSelection" class="vehicle-image-gallery-selection">
      <h3 class="vehicle-image-gallery-subtitle">Imagens selecionadas para envio</h3>

      <div class="vehicle-image-gallery-preview-grid">
        <div v-for="preview in selectedPreviews" :key="preview.previewUrl" class="vehicle-image-gallery-preview-tile">
          <img
            :src="preview.previewUrl"
            :alt="`Pré-visualização de ${preview.file.name}`"
            class="vehicle-image-gallery-preview-image"
          />
          <p class="vehicle-image-gallery-preview-caption">{{ preview.file.name }} — {{ formatFileSize(preview.file.size) }}</p>
        </div>
      </div>

      <div class="vehicle-image-gallery-selection-actions">
        <v-btn variant="text" size="small" :disabled="imageMutationBusy" @click="clearSelection">Limpar seleção</v-btn>
        <v-btn color="primary" :loading="uploading" :disabled="imageMutationBusy" @click="handleUpload">Enviar</v-btn>
      </div>
    </div>

    <template v-if="images.length > 0">
      <h3 class="vehicle-image-gallery-subtitle">Imagens cadastradas</h3>
      <div class="vehicle-image-gallery-grid">
        <div
          v-for="image in displayImages"
          :key="image.id"
          class="vehicle-image-gallery-tile"
          :class="{ 'vehicle-image-gallery-tile--cover': image.is_cover }"
        >
          <div class="vehicle-image-gallery-tile-media">
            <img :src="image.url" alt="Imagem do veículo" class="vehicle-image-gallery-tile-image" />
            <v-chip
              v-if="image.is_cover"
              size="small"
              color="primary"
              variant="flat"
              prepend-icon="mdi-star"
              class="vehicle-image-gallery-tile-badge"
            >
              Capa principal
            </v-chip>
          </div>

          <div class="vehicle-image-gallery-tile-actions">
            <v-tooltip v-if="!image.is_cover" text="Usar como capa" location="top">
              <template #activator="{ props: tooltipProps }">
                <v-btn
                  v-bind="tooltipProps"
                  variant="text"
                  size="small"
                  color="primary"
                  :loading="pendingCoverImageId === image.id"
                  :disabled="imageMutationBusy"
                  aria-label="Usar imagem como capa"
                  class="vehicle-image-gallery-tile-cover-action"
                  @click="handleSetCover(image)"
                >
                  <v-icon icon="mdi-image-star" size="18" start />
                  <span class="vehicle-image-gallery-tile-cover-action-label">Usar como capa</span>
                </v-btn>
              </template>
            </v-tooltip>

            <v-tooltip text="Excluir imagem" location="top">
              <template #activator="{ props: tooltipProps }">
                <v-btn
                  v-bind="tooltipProps"
                  variant="text"
                  size="small"
                  :disabled="imageMutationBusy"
                  aria-label="Excluir imagem"
                  class="vehicle-image-gallery-tile-delete-action"
                  @click="openDeleteDialog(image)"
                >
                  <v-icon icon="mdi-delete-outline" size="18" start />
                  <span class="vehicle-image-gallery-tile-delete-action-label">Excluir</span>
                </v-btn>
              </template>
            </v-tooltip>
          </div>
        </div>
      </div>
    </template>

    <div v-else class="vehicle-image-gallery-empty">
      <p>Nenhuma imagem cadastrada.</p>
    </div>
  </v-card>

  <v-dialog v-model="deleteDialogOpen" :width="xs ? 'calc(100vw - 64px)' : undefined" :max-width="xs ? 340 : 420">
    <v-card>
      <v-card-title>Excluir imagem?</v-card-title>
      <v-card-text>
        <p>Esta ação não pode ser desfeita.</p>
        <v-alert
          v-if="errorMessages.length > 0"
          type="error"
          variant="tonal"
          density="compact"
          class="vehicle-image-gallery-dialog-alert"
        >
          <ul v-if="errorMessages.length > 1" class="vehicle-image-gallery-error-list">
            <li v-for="message in errorMessages" :key="message">{{ message }}</li>
          </ul>
          <template v-else>{{ errorMessages[0] }}</template>
        </v-alert>
      </v-card-text>
      <v-card-actions>
        <v-spacer />
        <v-btn variant="outlined" :disabled="pendingDeleteImageId !== null" @click="closeDeleteDialog">Cancelar</v-btn>
        <v-btn color="error" :loading="pendingDeleteImageId !== null" :disabled="pendingDeleteImageId !== null" @click="confirmDelete">
          Excluir
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<style scoped>
.vehicle-image-gallery {
  padding: var(--av-spacing-lg);
  background-color: rgb(var(--v-theme-surface));
  border: 1px solid var(--av-border);
  border-radius: var(--av-radius-md);
  box-shadow: var(--av-shadow-sm);
}

.vehicle-image-gallery-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--av-spacing-sm);
  flex-wrap: wrap;
  padding-bottom: var(--av-spacing-sm);
  border-bottom: 1px solid var(--av-border);
  margin-bottom: var(--av-spacing-lg);
}

.vehicle-image-gallery-heading {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.vehicle-image-gallery-title {
  font-size: 16px;
  font-weight: 600;
  margin: 0;
}

.vehicle-image-gallery-counter {
  margin: 0;
  font-size: 12px;
  font-weight: 600;
  color: rgb(var(--v-theme-on-surface-variant));
}

.vehicle-image-gallery-helper {
  margin: 0;
  font-size: 11px;
  font-weight: 400;
  color: rgb(var(--v-theme-on-surface-variant));
}

.vehicle-image-gallery-add-wrapper {
  display: inline-block;
}

.vehicle-image-gallery-input {
  display: none;
}

.vehicle-image-gallery-alert {
  margin-bottom: var(--av-spacing-sm);
}

.vehicle-image-gallery-dialog-alert {
  margin-top: var(--av-spacing-sm);
}

.vehicle-image-gallery-error-list {
  margin: 0;
  padding-left: 20px;
}

.vehicle-image-gallery-subtitle {
  font-size: 13px;
  font-weight: 600;
  margin: 0 0 var(--av-spacing-sm);
  color: rgb(var(--v-theme-on-surface-variant));
}

.vehicle-image-gallery-selection {
  display: flex;
  flex-direction: column;
  gap: var(--av-spacing-sm);
  margin-bottom: var(--av-spacing-md);
}

.vehicle-image-gallery-preview-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 180px));
  justify-content: start;
  gap: var(--av-spacing-sm);
}

.vehicle-image-gallery-preview-tile {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.vehicle-image-gallery-preview-image {
  width: 100%;
  aspect-ratio: 4 / 3;
  object-fit: cover;
  display: block;
  border-radius: var(--av-radius-md);
  border: 1px dashed rgb(var(--v-theme-outline));
  background-color: rgb(var(--v-theme-surface-variant));
}

.vehicle-image-gallery-preview-caption {
  margin: 0;
  font-size: 11px;
  line-height: 1.3;
  color: rgb(var(--v-theme-on-surface-variant));
  overflow-wrap: anywhere;
}

.vehicle-image-gallery-selection-actions {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: var(--av-spacing-sm);
  flex-wrap: wrap;
}

.vehicle-image-gallery-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  align-items: start;
  gap: var(--av-spacing-md);
}

.vehicle-image-gallery-tile {
  display: flex;
  flex-direction: column;
  border-radius: var(--av-radius-md);
  overflow: hidden;
  border: 1px solid rgb(var(--v-theme-outline));
  background-color: rgb(var(--v-theme-surface));
}

.vehicle-image-gallery-tile--cover {
  border: 2px solid rgb(var(--v-theme-primary));
  box-shadow: 0 0 0 3px rgba(var(--v-theme-primary), 0.16);
  background-color: rgba(var(--v-theme-primary), 0.04);
}

.vehicle-image-gallery-tile-media {
  position: relative;
  width: 100%;
  aspect-ratio: 4 / 3;
  background-color: rgb(var(--v-theme-surface-variant));
}

.vehicle-image-gallery-tile-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.vehicle-image-gallery-tile-badge {
  position: absolute;
  top: var(--av-spacing-xs);
  left: var(--av-spacing-xs);
  font-weight: 600;
}

.vehicle-image-gallery-tile-actions {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: var(--av-spacing-xs);
  padding: var(--av-spacing-xs) var(--av-spacing-sm);
  border-top: 1px solid rgb(var(--v-theme-outline));
  background-color: rgb(var(--v-theme-surface));
}

.vehicle-image-gallery-tile-cover-action {
  grid-column: 1;
  min-width: 0;
  max-width: 100%;
  overflow: hidden;
  justify-content: flex-start;
  padding-inline: 8px;
}

.vehicle-image-gallery-tile-delete-action {
  grid-column: 2;
  min-width: 36px;
  padding-inline: 6px;
  justify-content: center;
}

.vehicle-image-gallery-tile-cover-action-label,
.vehicle-image-gallery-tile-delete-action-label {
  margin-inline-start: 4px;
}

.vehicle-image-gallery-tile-cover-action-label {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  min-width: 0;
}

@media (min-width: 600px) {
  .vehicle-image-gallery-tile-delete-action-label {
    display: none;
  }
}

.vehicle-image-gallery-empty {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--av-spacing-sm);
  font-size: 13px;
  color: rgb(var(--v-theme-on-surface-variant));
}

@media (max-width: 599px) {
  .vehicle-image-gallery {
    padding: var(--av-spacing-md);
  }

  .vehicle-image-gallery-header {
    flex-direction: column;
    align-items: stretch;
  }

  .vehicle-image-gallery-selection-actions {
    justify-content: stretch;
  }

  .vehicle-image-gallery-selection-actions .v-btn {
    flex: 1 1 auto;
  }

  .vehicle-image-gallery-tile-actions {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: var(--av-spacing-xs);
  }

  .vehicle-image-gallery-tile-cover-action,
  .vehicle-image-gallery-tile-delete-action {
    min-height: 40px;
    margin-inline-start: 0;
  }
}
</style>
