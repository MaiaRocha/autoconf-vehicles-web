<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useDisplay } from 'vuetify'

const { xs } = useDisplay()
const props = defineProps<{ modelValue: string[]}>()
const emit = defineEmits<{ (e: 'update:modelValue', value: string[]): void}>()

const OPTIONS = [
  { title: 'Marca A–Z', value: 'marca', opposite: '-marca' },
  { title: 'Marca Z–A', value: '-marca', opposite: 'marca' },
  { title: 'Menor preço', value: 'valor_venda', opposite: '-valor_venda' },
  { title: 'Maior preço', value: '-valor_venda', opposite: 'valor_venda' },
  { title: 'Menor quilometragem', value: 'km', opposite: '-km' },
  { title: 'Maior quilometragem', value: '-km', opposite: 'km' },
  { title: 'Mais recentes', value: '-created_at', opposite: 'created_at' },
  { title: 'Mais antigos', value: 'created_at', opposite: '-created_at' },
]

const open = ref(false)
const draft = ref<string[]>([])

watch(open, (isOpen) => {
  if (isOpen) draft.value = [...props.modelValue]
})

const activeCount = computed(() => props.modelValue.length)

const optionsWithState = computed(() =>
  OPTIONS.map((option) => {
    const index = draft.value.indexOf(option.value)
    return {
      ...option,
      selected: index !== -1,
      priority: index !== -1 ? index + 1 : null,
      disabled: draft.value.includes(option.opposite),
    }
  })
)

function toggle(value: string) {
  const index = draft.value.indexOf(value)
  draft.value = index === -1 ? [...draft.value, value] : draft.value.filter((v) => v !== value)
}

function handleClear() {
  draft.value = []
}

function handleApply() {
  emit('update:modelValue', draft.value)
  open.value = false
}
</script>

<template>
  <v-btn variant="outlined" prepend-icon="mdi-sort" @click="open = true">
    Ordenar
    <v-chip v-if="activeCount > 0" size="x-small" color="primary" class="vehicle-sort-badge">
      {{ activeCount }}
    </v-chip>
  </v-btn>

  <v-dialog v-model="open" :width="xs ? 'calc(100vw - 64px)' : undefined" :max-width="xs ? 340 : 480">
    <v-card class="vehicle-sort-card">
      <v-card-title class="vehicle-sort-title">Ordenar veículos</v-card-title>

      <v-card-text class="vehicle-sort-text">
        <div class="vehicle-sort-list">
          <label
            v-for="option in optionsWithState"
            :key="option.value"
            class="vehicle-sort-option"
            :class="{ 'vehicle-sort-option--disabled': option.disabled }"
          >
            <v-checkbox
              :model-value="option.selected"
              :disabled="option.disabled"
              density="compact"
              hide-details
              class="vehicle-sort-option-checkbox"
              @update:model-value="toggle(option.value)"
            />
            <span class="vehicle-sort-option-title">{{ option.title }}</span>
            <v-chip v-if="option.priority" size="x-small" color="primary" class="vehicle-sort-option-priority">
              {{ option.priority }}
            </v-chip>
          </label>
        </div>
      </v-card-text>

      <v-card-actions class="vehicle-sort-actions">
        <v-btn variant="text" @click="handleClear">Limpar</v-btn>
        <v-spacer />
        <v-btn variant="outlined" @click="open = false">Cancelar</v-btn>
        <v-btn color="primary" @click="handleApply">Aplicar</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<style scoped>
.vehicle-sort-badge {
  margin-left: var(--av-spacing-xs);
}

.vehicle-sort-card {
  width: 100%;
  display: flex;
  flex-direction: column;
  /* Só a área de critérios rola; título e ações ficam sempre visíveis. */
  overflow: hidden;
}

.vehicle-sort-text {
  overflow-y: auto;
  flex: 1 1 auto;
}

.vehicle-sort-list {
  display: flex;
  flex-direction: column;
  gap: var(--av-spacing-sm) var(--av-spacing-md);
}

.vehicle-sort-option {
  display: flex;
  align-items: center;
  gap: var(--av-spacing-xs);
  cursor: pointer;
}

.vehicle-sort-option--disabled {
  cursor: not-allowed;
  opacity: 0.6;
}

.vehicle-sort-option-checkbox {
  flex: 0 0 auto;
}

.vehicle-sort-option-title {
  flex: 1 1 auto;
}

.vehicle-sort-option-priority {
  flex: 0 0 auto;
}

.vehicle-sort-actions {
  flex-wrap: wrap;
}

@media (max-width: 599px) {
  .vehicle-sort-card {
    border-radius: 16px;
    max-height: 80dvh;
  }

  .vehicle-sort-list {
    gap: 10px;
  }

  .vehicle-sort-title {
    padding: 20px 20px 8px;
  }

  .vehicle-sort-text {
    padding: 8px 20px 12px;
  }

  .vehicle-sort-actions {
    padding: 8px 16px 16px;
  }
}
</style>
