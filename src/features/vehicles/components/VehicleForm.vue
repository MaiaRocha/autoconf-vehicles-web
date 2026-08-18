<script setup lang="ts">
const transmissionOptions = ['Manual', 'Automático']
const fuelOptions = ['Gasolina', 'Álcool', 'Flex', 'Diesel', 'Híbrido', 'Elétrico']
</script>

<template>
  <v-row class="vehicle-form-grid">
    <v-col cols="12" md="6">
      <v-text-field label="Placa" placeholder="ABC1D23" variant="outlined" density="comfortable" />
    </v-col>
    <v-col cols="12" md="6">
      <v-text-field label="Chassi" variant="outlined" density="comfortable" />
    </v-col>
    <v-col cols="12" md="6">
      <v-text-field label="Marca" variant="outlined" density="comfortable" />
    </v-col>
    <v-col cols="12" md="6">
      <v-text-field label="Modelo" variant="outlined" density="comfortable" />
    </v-col>
    <v-col cols="12" md="6">
      <v-text-field label="Versão" variant="outlined" density="comfortable" />
    </v-col>
    <v-col cols="12" md="6">
      <v-text-field label="Cor" variant="outlined" density="comfortable" />
    </v-col>
    <v-col cols="12" md="6">
      <v-text-field label="Valor de venda" prefix="R$" variant="outlined" density="comfortable" />
    </v-col>
    <v-col cols="12" md="6">
      <v-text-field label="Quilometragem" suffix="km" variant="outlined" density="comfortable" />
    </v-col>
    <v-col cols="12" md="6">
      <v-select label="Câmbio" :items="transmissionOptions" variant="outlined" density="comfortable" />
    </v-col>
    <v-col cols="12" md="6">
      <v-select label="Combustível" :items="fuelOptions" variant="outlined" density="comfortable" />
    </v-col>
  </v-row>
</template>

<style scoped>
.vehicle-form-grid {
  margin: 0;
}
</style>
