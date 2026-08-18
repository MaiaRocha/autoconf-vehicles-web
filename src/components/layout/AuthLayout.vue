<script setup lang="ts">
import autoconfLogo from '../../assets/brand/autoconf-logo.png'

defineProps<{
  title: string
}>()
</script>

<template>
  <div class="auth-layout">
    <div class="auth-layout-panel" aria-hidden="true">
      <div class="auth-layout-panel-content">
        <img :src="autoconfLogo" alt="Autoconf" class="auth-layout-brand-logo" />
        <p class="auth-layout-brand-tagline">Gestão simples de veículos.</p>
      </div>
    </div>

    <div class="auth-layout-content">
      <div class="auth-layout-content-inner">
        <div class="auth-layout-mobile-header">
          <img :src="autoconfLogo" alt="Autoconf" class="auth-layout-mobile-logo" />
          <h1 class="auth-layout-mobile-title">{{ title }}</h1>
        </div>

        <slot />
      </div>

      <p class="auth-layout-footer">© 2026 Autoconf — Todos os direitos reservados</p>
    </div>
  </div>
</template>

<style scoped>
.auth-layout {
  display: flex;
  min-height: 100dvh;
  background-color: rgb(var(--v-theme-background));
}

.auth-layout-panel {
  flex: 1 1 45%;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: rgb(var(--v-theme-primary));
  color: #fff;
  padding: var(--av-spacing-lg);
}

.auth-layout-panel-content {
  max-width: 380px;
  text-align: center;
}

.auth-layout-brand-logo {
  display: block;
  width: 336px;
  height: auto;
  object-fit: contain;
  margin: 0 auto var(--av-spacing-md);
}

.auth-layout-brand-tagline {
  margin: 0;
  font-size: 21px;
  color: rgba(255, 255, 255, 0.85);
}

.auth-layout-content {
  flex: 1 1 55%;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: var(--av-spacing-lg);
  overflow-y: auto;
}

.auth-layout-content-inner {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
}

.auth-layout-mobile-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--av-spacing-sm);
  margin-bottom: var(--av-spacing-lg);
  text-align: center;
}

.auth-layout-mobile-logo {
  display: block;
  width: 264px;
  height: auto;
  object-fit: contain;
}

.auth-layout-mobile-title {
  font-size: 20px;
  font-weight: 600;
  color: rgb(var(--v-theme-on-surface));
  margin: 0;
}

.auth-layout-footer {
  margin: var(--av-spacing-lg) 0 0;
  padding-top: var(--av-spacing-md);
  font-size: 12px;
  text-align: center;
  color: rgb(var(--v-theme-on-surface-variant));
}

@media (min-width: 960px) {
  .auth-layout-mobile-header {
    display: none;
  }
}

@media (max-width: 959px) {
  .auth-layout-panel {
    display: none;
  }

  .auth-layout-content {
    flex: 1 1 100%;
  }
}
</style>
