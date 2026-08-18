<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useDisplay } from 'vuetify'
import { FUEL_OPTIONS, TRANSMISSION_OPTIONS } from '../constants/vehicleOptions'
import type { VehicleFilters } from '../types/vehicle'

const { xs } = useDisplay()
const fieldDensity = computed(() => (xs.value ? 'compact' : 'comfortable'))
const props = defineProps<{ modelValue: VehicleFilters }>()
const emit = defineEmits<{ (e: 'update:modelValue', value: VehicleFilters): void}>()
const open = ref(false)
const draft = ref<VehicleFilters>({})

watch(open, (isOpen) => {
  if (isOpen) draft.value = { ...props.modelValue }
})

const activeCount = computed(
  () => Object.values(props.modelValue).filter((value) => value !== undefined && value !== null && value !== '').length
)

function handleClear() {
  draft.value = {}
}

function handleApply() {
  const cleaned: VehicleFilters = {}

  for (const [key, value] of Object.entries(draft.value)) {
    if (value !== undefined && value !== null && value !== '') {
      ;(cleaned as Record<string, unknown>)[key] = value
    }
  }

  emit('update:modelValue', cleaned)
  open.value = false
}
</script>

<template>
  <v-btn variant="outlined" prepend-icon="mdi-filter-variant" @click="open = true">
    Filtros
    <v-chip v-if="activeCount > 0" size="x-small" color="primary" class="vehicle-filters-badge">
      {{ activeCount }}
    </v-chip>
  </v-btn>

  <v-dialog v-model="open" :width="xs ? 'calc(100vw - 64px)' : undefined" :max-width="xs ? 340 : 480">
    <v-card class="vehicle-filters-card">
      <v-card-title class="vehicle-filters-title">Filtros</v-card-title>

      <v-card-text class="vehicle-filters-text">
        <div class="vehicle-filters-grid">
          <v-text-field v-model="draft.placa" label="Placa" variant="outlined" :density="fieldDensity" hide-details />
          <v-text-field v-model="draft.marca" label="Marca" variant="outlined" :density="fieldDensity" hide-details />
          <v-text-field
            v-model="draft.modelo"
            label="Modelo"
            variant="outlined"
            :density="fieldDensity"
            hide-details
          />
          <v-text-field v-model="draft.cor" label="Cor" variant="outlined" :density="fieldDensity" hide-details />
          <v-select
            v-model="draft.cambio"
            label="Câmbio"
            :items="TRANSMISSION_OPTIONS"
            variant="outlined"
            :density="fieldDensity"
            hide-details
            clearable
          />
          <v-select
            v-model="draft.combustivel"
            label="Combustível"
            :items="FUEL_OPTIONS"
            variant="outlined"
            :density="fieldDensity"
            hide-details
            clearable
          />
        </div>
      </v-card-text>

      <v-card-actions class="vehicle-filters-actions">
        <v-btn variant="text" @click="handleClear">Limpar</v-btn>
        <v-spacer />
        <v-btn variant="outlined" @click="open = false">Cancelar</v-btn>
        <v-btn color="primary" @click="handleApply">Aplicar</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<style scoped>
.vehicle-filters-badge {
  margin-left: var(--av-spacing-xs);
}

.vehicle-filters-card {
  width: 100%;
  display: flex;
  flex-direction: column;
  /* Só a área de campos rola; título e ações ficam sempre visíveis. */
  overflow: hidden;
}

.vehicle-filters-text {
  overflow-y: auto;
  flex: 1 1 auto;
}

.vehicle-filters-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--av-spacing-sm) var(--av-spacing-md);
}

.vehicle-filters-actions {
  flex-wrap: wrap;
}

@media (max-width: 599px) {
  .vehicle-filters-card {
    border-radius: 16px;
    max-height: 80dvh;
  }

  .vehicle-filters-grid {
    grid-template-columns: 1fr;
    gap: 10px;
  }

  .vehicle-filters-title {
    padding: 20px 20px 8px;
  }

  .vehicle-filters-text {
    padding: 8px 20px 12px;
  }

  .vehicle-filters-actions {
    padding: 8px 16px 16px;
  }
}
</style>
