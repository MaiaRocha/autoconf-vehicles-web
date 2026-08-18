<script setup lang="ts">
import { computed } from 'vue'
import VehicleCard from '../components/VehicleCard.vue'
import VehicleFilters from '../components/VehicleFilters.vue'
import VehicleSortMenu from '../components/VehicleSortMenu.vue'
import { useVehicles } from '../composables/useVehicles'
import type { VehicleFilters as VehicleFiltersType } from '../types/vehicle'

const skeletonCount = 6
const perPageOptions = [12, 24, 48]

const {
  vehicles,
  meta,
  loading,
  error,
  q,
  filters,
  sort,
  page,
  perPage,
  retry,
  applyFilters,
  clearFilters,
  setSort,
  setPage,
  setPerPage,
} = useVehicles()

const isInitialLoad = computed(() => loading.value && meta.value === null)

const hasActiveCriteria = computed(() => {
  const hasFilters = Object.values(filters.value).some(
    (value) => value !== undefined && value !== null && value !== ''
  )
  return q.value.trim() !== '' || hasFilters
})

const isEmpty = computed(
  () => !loading.value && !error.value && meta.value !== null && vehicles.value.length === 0
)

function handleApplyFilters(newFilters: VehicleFiltersType) {
  applyFilters(newFilters)
}
</script>

<template>
  <div class="vehicle-list-view">
    <div class="vehicle-list-toolbar">
      <v-text-field
        v-model="q"
        placeholder="Buscar veículo..."
        prepend-inner-icon="mdi-magnify"
        density="compact"
        variant="outlined"
        hide-details
        class="vehicle-list-search"
        aria-label="Buscar veículo"
        clearable
      />
      <VehicleFilters :model-value="filters" @update:model-value="handleApplyFilters" />
      <VehicleSortMenu :model-value="sort" @update:model-value="setSort" />
      <v-spacer />
      <v-btn color="primary" prepend-icon="mdi-plus" to="/vehicles/new"> Novo veículo </v-btn>
    </div>

    <!-- Primeira carga: skeleton -->
    <v-row v-if="isInitialLoad" class="vehicle-list-grid">
      <v-col v-for="n in skeletonCount" :key="n" cols="12" md="6" lg="4">
        <v-card variant="outlined" class="vehicle-card-skeleton">
          <div class="vehicle-card-skeleton-image">
            <v-skeleton-loader type="image" height="100%" />
          </div>
          <div class="vehicle-card-skeleton-body">
            <v-skeleton-loader type="heading, text, text" />
          </div>
        </v-card>
      </v-col>
    </v-row>

    <!-- Erro -->
    <v-alert v-else-if="error" type="error" variant="tonal" class="vehicle-list-alert">
      <div class="vehicle-list-alert-content">
        <span>{{ error.message }}</span>
        <v-btn size="small" variant="outlined" @click="retry">Tentar novamente</v-btn>
      </div>
    </v-alert>

    <!-- Vazio -->
    <div v-else-if="isEmpty" class="vehicle-list-empty">
      <template v-if="hasActiveCriteria">
        <p>Nenhum veículo encontrado com os critérios informados.</p>
        <v-btn variant="outlined" @click="clearFilters">Limpar busca e filtros</v-btn>
      </template>
      <template v-else>
        <p>Nenhum veículo cadastrado.</p>
        <v-btn color="primary" prepend-icon="mdi-plus" to="/vehicles/new">Novo veículo</v-btn>
      </template>
    </div>

    <!-- Resultado -->
    <template v-else>
      <v-progress-linear v-if="loading" indeterminate class="vehicle-list-progress" />

      <v-row class="vehicle-list-grid">
        <v-col v-for="vehicle in vehicles" :key="vehicle.id" cols="12" md="6" lg="4">
          <VehicleCard :vehicle="vehicle" />
        </v-col>
      </v-row>

      <div v-if="meta" class="vehicle-list-pagination">
        <span v-if="meta.total > 0" class="vehicle-list-pagination-summary">
          Mostrando {{ meta.from }}–{{ meta.to }} de {{ meta.total }} veículos
        </span>

        <div class="vehicle-list-pagination-controls">
          <v-select
            :model-value="perPage"
            :items="perPageOptions"
            label="Por página"
            variant="outlined"
            density="compact"
            hide-details
            class="vehicle-list-per-page"
            @update:model-value="setPerPage"
          />

          <v-pagination
            v-if="meta.last_page > 1"
            :model-value="page"
            :length="meta.last_page"
            density="comfortable"
            @update:model-value="setPage"
          />
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.vehicle-list-view {
  display: flex;
  flex-direction: column;
  gap: var(--av-spacing-md);
}

.vehicle-list-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--av-spacing-sm);
}

.vehicle-list-search {
  max-width: 320px;
  flex: 1 1 220px;
}

.vehicle-list-alert-content {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--av-spacing-sm);
}

.vehicle-list-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--av-spacing-md);
  padding: var(--av-spacing-lg) 0;
  text-align: center;
  color: rgb(var(--v-theme-on-surface-variant));
}

.vehicle-list-progress {
  margin-bottom: var(--av-spacing-sm);
}

.vehicle-card-skeleton {
  display: flex;
  border-radius: var(--av-radius-md);
  border-color: var(--av-border);
  overflow: hidden;
}

.vehicle-card-skeleton-image {
  width: 160px;
  flex-shrink: 0;
}

.vehicle-card-skeleton-body {
  flex: 1 1 auto;
  padding: var(--av-spacing-md);
}

.vehicle-list-pagination {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--av-spacing-sm);
}

.vehicle-list-pagination-summary {
  font-size: 13px;
  color: rgb(var(--v-theme-on-surface-variant));
}

.vehicle-list-pagination-controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--av-spacing-sm);
  margin-left: auto;
}

.vehicle-list-per-page {
  width: 110px;
}
</style>
