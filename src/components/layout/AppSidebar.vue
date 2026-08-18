<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import autoconfMark from '../../assets/brand/autoconf-image.jpg'
import { useAuthStore } from '../../features/auth/stores/authStore'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const loggingOut = ref(false)

async function handleLogout() {
  loggingOut.value = true
  try {
    await authStore.logout()
  } finally {
    loggingOut.value = false
  }
  router.push('/login')
}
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

    <div class="sidebar-footer">
      <v-tooltip text="Sair" location="right">
        <template #activator="{ props: tooltipProps }">
          <button
            v-bind="tooltipProps"
            type="button"
            class="sidebar-item"
            aria-label="Sair"
            :disabled="loggingOut"
            @click="handleLogout"
          >
            <v-icon icon="mdi-logout" size="24" />
          </button>
        </template>
      </v-tooltip>
    </div>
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
  background: none;
  border: none;
  padding: 0;
  font: inherit;
  cursor: pointer;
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

.sidebar-item:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.sidebar-footer {
  display: flex;
  justify-content: center;
  width: 100%;
  margin-top: auto;
}
</style>
