<script setup lang="ts">
const skeletonCount = 6
</script>

<template>
  <div class="vehicle-list-view">
    <div class="vehicle-list-toolbar">
      <v-text-field
        disabled
        placeholder="Buscar veículo..."
        prepend-inner-icon="mdi-magnify"
        density="compact"
        variant="outlined"
        hide-details
        class="vehicle-list-search"
        aria-label="Buscar veículo"
      />
      <v-btn disabled variant="outlined" prepend-icon="mdi-filter-variant"> Filtros </v-btn>
      <v-btn disabled variant="outlined" prepend-icon="mdi-sort"> Ordenar </v-btn>
      <v-spacer />
      <v-btn color="primary" prepend-icon="mdi-plus" to="/vehicles/new"> Novo veículo </v-btn>
    </div>

    <v-row class="vehicle-list-grid">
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
</style>
