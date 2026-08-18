<script setup lang="ts">
import { useRoute } from 'vue-router'
import autoconfMark from '../../assets/brand/autoconf-image.jpg'

const route = useRoute()
</script>

<template>
  <div class="sidebar">
    <div class="sidebar-brand">
      <img :src="autoconfMark" alt="Autoconf" class="sidebar-brand-logo" />
    </div>

    <nav class="sidebar-nav" aria-label="Navegação principal">
      <v-tooltip text="Veículos" location="right">
        <template #activator="{ props: tooltipProps }">
          <RouterLink
            v-bind="tooltipProps"
            to="/vehicles"
            class="sidebar-item"
            :class="{ 'sidebar-item--active': route.path.startsWith('/vehicles') }"
            aria-label="Veículos"
          >
            <v-icon icon="mdi-car-multiple" size="24" />
          </RouterLink>
        </template>
      </v-tooltip>
    </nav>
  </div>
</template>

<style scoped>
.sidebar {
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-block: var(--av-spacing-md);
  gap: var(--av-spacing-lg);
}

.sidebar-brand {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
}

.sidebar-brand-logo {
  width: 44px;
  height: 44px;
  object-fit: contain;
  border-radius: 22%;
}

.sidebar-nav {
  display: flex;
  flex-direction: column;
  gap: var(--av-spacing-sm);
  width: 100%;
  align-items: center;
}

.sidebar-item {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  border-radius: var(--av-radius-md);
  color: rgba(255, 255, 255, 0.75);
  text-decoration: none;
  transition:
    background-color var(--av-transition-fast),
    color var(--av-transition-fast);
}

.sidebar-item:hover {
  background-color: rgba(255, 255, 255, 0.12);
  color: #fff;
}

.sidebar-item:focus-visible {
  outline: 2px solid #fff;
  outline-offset: 2px;
}

.sidebar-item--active {
  background-color: rgba(255, 255, 255, 0.2);
  color: #fff;
}
</style>
