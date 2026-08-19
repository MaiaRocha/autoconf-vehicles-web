<script setup lang="ts">
import { ref } from 'vue'
import { FUEL_LABELS, TRANSMISSION_LABELS } from '../constants/vehicleOptions'
import type { Vehicle } from '../types/vehicle'
import { formatCurrencyBRL, formatKm } from '../../../utils/formatters'

const props = defineProps<{
  vehicle: Vehicle
}>()

const imageFailed = ref(false)

const specs = [
  { label: 'Placa', value: () => props.vehicle.placa },
  { label: 'Valor de venda', value: () => formatCurrencyBRL(props.vehicle.valor_venda) },
  { label: 'Quilometragem', value: () => formatKm(props.vehicle.km) },
  { label: 'Câmbio', value: () => TRANSMISSION_LABELS[props.vehicle.cambio] },
  { label: 'Combustível', value: () => FUEL_LABELS[props.vehicle.combustivel] },
]
</script>

<template>
  <v-card
    variant="outlined"
    class="vehicle-card"
    :to="`/vehicles/${vehicle.id}`"
    :aria-label="`Ver detalhes de ${vehicle.marca} ${vehicle.modelo}`"
  >
    <div class="vehicle-card-image">
      <img
        v-if="vehicle.cover_image && !imageFailed"
        :src="vehicle.cover_image.url"
        :alt="`${vehicle.marca} ${vehicle.modelo}`"
        class="vehicle-card-image-el"
        @error="imageFailed = true"
      />
      <div v-else class="vehicle-card-image-fallback" aria-hidden="true">
        <v-icon icon="mdi-car" size="40" />
      </div>
    </div>

    <div class="vehicle-card-body">
      <h3 class="vehicle-card-title">{{ vehicle.marca }} {{ vehicle.modelo }}</h3>
      <p class="vehicle-card-subtitle">{{ vehicle.versao }}</p>

      <div class="vehicle-card-specs">
        <div v-for="spec in specs" :key="spec.label" class="vehicle-card-spec">
          <span class="vehicle-card-spec-label">{{ spec.label }}</span>
          <span class="vehicle-card-spec-value">{{ spec.value() }}</span>
        </div>
      </div>

      <span class="vehicle-card-link">Ver detalhes</span>
    </div>
  </v-card>
</template>

<style scoped>
.vehicle-card {
  display: flex;
  border-radius: var(--av-radius-md);
  border-color: var(--av-border);
  overflow: hidden;
  height: 100%;
  text-decoration: none;
  color: inherit;
  background-color: rgb(var(--v-theme-surface));
  box-shadow: var(--av-shadow-sm);
  transition: box-shadow var(--av-transition-fast), transform var(--av-transition-fast);
}

@media (hover: hover) and (pointer: fine) {
  .vehicle-card:hover {
    box-shadow: var(--av-shadow-hover);
    transform: translateY(-1px);
  }
}

.vehicle-card:focus-visible {
  outline: 2px solid rgb(var(--v-theme-primary));
  outline-offset: 2px;
}

.vehicle-card-image {
  width: 160px;
  flex-shrink: 0;
  background-color: rgb(var(--v-theme-surface-variant));
}

.vehicle-card-image-el {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.vehicle-card-image-fallback {
  width: 100%;
  height: 100%;
  min-height: 140px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: rgb(var(--v-theme-on-surface-variant));
}

.vehicle-card-body {
  flex: 1 1 auto;
  padding: var(--av-spacing-md);
  min-width: 0;
}

.vehicle-card-title {
  font-size: 16px;
  font-weight: 600;
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.vehicle-card-subtitle {
  margin: 2px 0 var(--av-spacing-sm);
  font-size: 13px;
  color: rgb(var(--v-theme-on-surface-variant));
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.vehicle-card-specs {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 6px var(--av-spacing-sm);
}

.vehicle-card-spec {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.vehicle-card-spec-label {
  font-size: 11px;
  font-weight: 600;
  color: rgb(var(--v-theme-on-surface-variant));
  text-transform: uppercase;
  letter-spacing: 0.02em;
}

.vehicle-card-spec-value {
  font-size: 13px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.vehicle-card-link {
  display: inline-block;
  margin-top: var(--av-spacing-sm);
  font-size: 13px;
  font-weight: 600;
  color: rgb(var(--v-theme-primary));
}
</style>
