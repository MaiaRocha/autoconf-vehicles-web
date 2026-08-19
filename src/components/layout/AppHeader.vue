<script setup lang="ts">
import { useRoute } from 'vue-router'
import autoconfLogo from '../../assets/brand/autoconf-logo.png'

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
    <div class="app-header-brand">
      <img :src="autoconfLogo" alt="Autoconf" class="app-header-logo" />
      <h1 class="app-header-title">{{ route.meta.title }}</h1>
    </div>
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

.app-header-brand {
  display: contents;
}

.app-header-logo {
  display: block;
  height: 32px;
  width: auto;
  object-fit: contain;
  flex-shrink: 0;
}

.app-header-title {
  font-size: 18px;
  font-weight: 600;
  color: rgb(var(--v-theme-on-surface));
  margin: 0;
}

@media (max-width: 599px) {
  .app-header {
    display: grid;
    grid-template-columns: 40px 1fr 40px;
    align-items: center;
  }

  .app-header-logo {
    height: 24px;
  }

  .app-header-brand {
    grid-column: 2;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
    min-width: 0;
  }

  .app-header-title {
    text-align: center;
    max-width: 100%;
  }

  .app-header-spacer {
    display: none;
  }

  .app-header-actions {
    grid-column: 3;
  }
}

.app-header-spacer {
  flex: 1 1 auto;
}

.app-header-actions {
  width: 40px;
  height: 40px;
}
</style>
