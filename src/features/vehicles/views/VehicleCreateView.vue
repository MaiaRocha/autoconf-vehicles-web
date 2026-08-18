<script setup lang="ts">
import VehicleForm from '../components/VehicleForm.vue'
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

      <VehicleForm />

      <div class="vehicle-form-actions">
        <v-btn variant="outlined" to="/vehicles" class="vehicle-form-action">Cancelar</v-btn>
        <v-btn disabled color="primary" class="vehicle-form-action">Salvar veículo</v-btn>
      </div>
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

.vehicle-form-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: var(--av-spacing-sm);
  margin-top: var(--av-spacing-lg);
}

@media (max-width: 599px) {
  .vehicle-form-actions {
    flex-direction: column-reverse;
  }

  .vehicle-form-action {
    width: 100%;
  }
}
</style>
