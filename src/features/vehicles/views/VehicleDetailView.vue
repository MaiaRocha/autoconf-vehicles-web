<script setup lang="ts">
import { useRoute } from 'vue-router'

const route = useRoute()

const dataFields = [
  'Marca / Modelo',
  'Versão',
  'Placa',
  'Valor',
  'Quilometragem',
  'Câmbio',
  'Combustível',
  'Cor',
  'Chassi',
]

const auditFields = ['Criado por', 'Atualizado por', 'Criado em', 'Atualizado em']

const galleryPlaceholders = 4
</script>

<template>
  <div class="vehicle-detail-view">
    <RouterLink to="/vehicles" class="vehicle-detail-back">
      <v-icon icon="mdi-arrow-left" size="18" />
      Voltar
    </RouterLink>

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
              v-for="(field, index) in dataFields"
              :key="field"
              class="vehicle-detail-field"
              :class="{ 'vehicle-detail-field--wide': index === dataFields.length - 1 }"
            >
              <span class="vehicle-detail-field-label">{{ field }}</span>
              <v-skeleton-loader type="text" class="vehicle-detail-field-skeleton" width="70%" />
            </div>
          </div>

          <v-btn color="primary" variant="outlined" :to="`/vehicles/${route.params.id}/edit`">
            Editar
          </v-btn>
        </v-card>
      </v-col>
    </v-row>

    <v-card variant="outlined" class="vehicle-detail-section">
      <h2 class="vehicle-detail-section-title">Imagens</h2>

      <div class="vehicle-detail-gallery">
        <div v-for="n in galleryPlaceholders" :key="n" class="vehicle-detail-gallery-item">
          <v-skeleton-loader type="image" height="140" />
          <v-chip v-if="n === 1" size="small" color="primary" class="vehicle-detail-gallery-badge">
            Capa
          </v-chip>
          <div class="vehicle-detail-gallery-actions">
            <v-btn disabled size="small" variant="text">Definir como capa</v-btn>
            <v-btn disabled size="small" variant="text" color="error">Excluir</v-btn>
          </div>
        </div>

        <div class="vehicle-detail-gallery-upload" aria-disabled="true">
          <v-icon icon="mdi-upload" size="28" />
          <span>Enviar imagens</span>
        </div>
      </div>

      <p class="vehicle-detail-gallery-rules">
        Máximo 5 imagens por envio · Máximo 10 imagens por veículo · JPG, PNG ou WEBP · Máximo 2 MB
        por imagem
      </p>
    </v-card>

    <v-card variant="outlined" class="vehicle-detail-section">
      <h2 class="vehicle-detail-section-title">Auditoria</h2>

      <div class="vehicle-detail-audit-grid">
        <div v-for="field in auditFields" :key="field" class="vehicle-detail-field">
          <span class="vehicle-detail-field-label">{{ field }}</span>
          <v-skeleton-loader type="text" width="80%" />
        </div>
      </div>
    </v-card>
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

.vehicle-detail-cover {
  padding: 0;
  overflow: hidden;
}

.vehicle-detail-cover-frame {
  width: 100%;
  aspect-ratio: 4 / 3;
}

.vehicle-detail-cover-skeleton {
  width: 100%;
  height: 100%;
}

.vehicle-detail-cover-skeleton :deep(.v-skeleton-loader__image) {
  width: 100%;
  height: 100%;
}

.vehicle-detail-data {
  height: 100%;
  padding: 20px;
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

.vehicle-detail-field-skeleton :deep(.v-skeleton-loader__text) {
  margin: 4px 0 0;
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
}

.vehicle-detail-section-title {
  font-size: 16px;
  font-weight: 600;
  margin: 0 0 var(--av-spacing-md);
}

.vehicle-detail-gallery {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: var(--av-spacing-md);
  margin-bottom: var(--av-spacing-md);
}

.vehicle-detail-gallery-item {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: var(--av-spacing-xs);
}

.vehicle-detail-gallery-badge {
  position: absolute;
  top: var(--av-spacing-xs);
  left: var(--av-spacing-xs);
}

.vehicle-detail-gallery-actions {
  display: flex;
  justify-content: space-between;
}

.vehicle-detail-gallery-upload {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--av-spacing-xs);
  min-height: 140px;
  border: 1px dashed var(--av-border);
  border-radius: var(--av-radius-md);
  color: rgb(var(--v-theme-on-surface-variant));
  opacity: 0.7;
  cursor: not-allowed;
}

.vehicle-detail-gallery-rules {
  margin: 0;
  font-size: 13px;
  color: rgb(var(--v-theme-on-surface-variant));
}

.vehicle-detail-audit-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: var(--av-spacing-md);
}
</style>
