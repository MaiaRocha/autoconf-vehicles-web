<script setup lang="ts">
import { useRoute } from 'vue-router'
defineProps<{ showMenuButton: boolean}>()

const emit = defineEmits<{ (e: 'toggle-menu'): void}>()
const route = useRoute()
</script>

<template>
  <div class="app-header">
    <v-btn
      v-if="showMenuButton"
      icon="mdi-menu" variant="text" aria-label="Abrir menu" @click="emit('toggle-menu')"
    />
    <h1 class="app-header-title">{{ route.meta.title }}</h1>
    <div class="app-header-spacer" />
    <div class="app-header-actions" aria-hidden="true" />
  </div>
</template>

<style scoped>
.app-header {
  display: flex;
  align-items: center;
  gap: var(--av-spacing-sm);
  width: 100%;
  height: 100%;
  padding-inline: var(--av-spacing-md);
}

.app-header-title {
  font-size: 18px;
  font-weight: 600;
  color: rgb(var(--v-theme-on-surface));
  margin: 0;
}

.app-header-spacer {
  flex: 1 1 auto;
}

.app-header-actions {
  width: 40px;
  height: 40px;
}
</style>
