<script setup lang="ts">
import { computed, ref } from 'vue'
import { useDisplay } from 'vuetify'
import AppHeader from './AppHeader.vue'
import AppSidebar from './AppSidebar.vue'

const { mdAndUp } = useDisplay()
const mobileDrawerOpen = ref(false)

const drawerOpen = computed({
  get: () => mdAndUp.value || mobileDrawerOpen.value,
  set: (value) => { if (!mdAndUp.value) mobileDrawerOpen.value = value },
})

function toggleDrawer() {
  mobileDrawerOpen.value = !mobileDrawerOpen.value
}
</script>

<template>
  <v-navigation-drawer
    v-model="drawerOpen"
    :permanent="mdAndUp"
    :temporary="!mdAndUp"
    :width="72"
    color="primary"
  >
    <AppSidebar />
  </v-navigation-drawer>

  <v-app-bar :height="64" flat color="surface" class="app-shell-bar">
    <AppHeader :show-menu-button="!mdAndUp" @toggle-menu="toggleDrawer" />
  </v-app-bar>

  <v-main>
    <div class="app-shell-content">
      <router-view />
    </div>
  </v-main>
</template>

<style scoped>
.app-shell-bar {
  border-bottom: 1px solid var(--av-border);
}

.app-shell-content {
  max-width: var(--av-content-max-width);
  margin-inline: auto;
  padding: var(--av-spacing-lg);
}
</style>
