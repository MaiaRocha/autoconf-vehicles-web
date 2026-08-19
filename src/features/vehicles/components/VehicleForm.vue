<script setup lang="ts">
import { ref } from 'vue'
import type { VForm } from 'vuetify/components'
import { FUEL_OPTIONS, TRANSMISSION_OPTIONS } from '../constants/vehicleOptions'
import type { ValidationErrors } from '../../../api/apiError'
import type { VehicleDetail, VehiclePayload } from '../types/vehicle'
import {
  deleteLastCurrencyChar,
  formatIntegerInput,
  parseCurrencyInput,
  parseCurrencyRawInput,
  parseIntegerInput,
  renderCurrencyInputState,
  type CurrencyInputState,
} from '../../../utils/formatters'

const props = defineProps<{
  initialValues?: Partial<VehicleDetail>
  loading?: boolean
  serverErrors?: ValidationErrors | null
  submitLabel: string
}>()

const emit = defineEmits<{
  (e: 'submit', payload: VehiclePayload): void
  (e: 'cancel'): void
}>()

const formRef = ref<InstanceType<typeof VForm> | null>(null)

const placa = ref(props.initialValues?.placa ?? '')
const chassi = ref(props.initialValues?.chassi ?? '')
const marca = ref(props.initialValues?.marca ?? '')
const modelo = ref(props.initialValues?.modelo ?? '')
const versao = ref(props.initialValues?.versao ?? '')
const cor = ref(props.initialValues?.cor ?? '')
const cambio = ref(props.initialValues?.cambio)
const combustivel = ref(props.initialValues?.combustivel)

const valorVendaState = ref<CurrencyInputState>(parseCurrencyRawInput(props.initialValues?.valor_venda ?? ''))
const valorVenda = ref(renderCurrencyInputState(valorVendaState.value))

const km = ref(formatIntegerInput(props.initialValues?.km?.toString() ?? ''))

function handleValorVendaInput(newRaw: string) {
  if (newRaw.length === 0) {
    valorVendaState.value = { integer: '', decimal: null }
  } else if (newRaw.length < valorVenda.value.length) {
    let state = valorVendaState.value
    for (let i = 0; i < valorVenda.value.length - newRaw.length; i++) {
      state = deleteLastCurrencyChar(state)
    }
    valorVendaState.value = state
  } else {
    valorVendaState.value = parseCurrencyRawInput(newRaw)
  }

  valorVenda.value = renderCurrencyInputState(valorVendaState.value)
}

function handleKmInput(newRaw: string) {
  km.value = formatIntegerInput(newRaw)
}

const requiredRule = (label: string) => (value: string) => !!value?.trim() || `${label} é obrigatório.`
const maxLengthRule = (max: number) => (value: string) => !value || value.trim().length <= max || `Máximo de ${max} caracteres.`

const placaRules = [
  requiredRule('A placa'),
  (value: string) => /^[A-Za-z]{3}[0-9][A-Za-z0-9][0-9]{2}$/.test(value.trim()) || 'Informe uma placa válida (ex.: ABC1D23).',
]

const chassiRules = [
  requiredRule('O chassi'),
  (value: string) => /^[A-Za-z0-9]{17}$/.test(value.trim()) || 'O chassi deve ter 17 caracteres alfanuméricos.',
]

const marcaRules = [requiredRule('A marca'), maxLengthRule(100)]
const modeloRules = [requiredRule('O modelo'), maxLengthRule(100)]
const versaoRules = [requiredRule('A versão'), maxLengthRule(100)]
const corRules = [requiredRule('A cor'), maxLengthRule(50)]

const valorVendaRules = [
  requiredRule('O valor de venda'),
  (value: string) => /^\d{1,3}(\.\d{3})*(,\d{0,2})?$/.test(value.trim()) || 'Informe um valor numérico válido (ex.: 150.000,00).',
  (value: string) =>
    !value.trim() ||
    parseCurrencyInput(value) > 0 ||
    'O valor de venda deve ser maior que zero.',
]

const kmRules = [
  requiredRule('A quilometragem'),
  (value: string) => /^\d{1,3}(\.\d{3})*$/.test(value.trim()) || 'Informe um número inteiro válido.',
]

const cambioRules = [(value: unknown) => !!value || 'Selecione o câmbio.']
const combustivelRules = [(value: unknown) => !!value || 'Selecione o combustível.']

async function handleSubmit() {
  const result = await formRef.value?.validate()
  if (!result?.valid) return

  emit('submit', {
    placa: placa.value.trim().toUpperCase(),
    chassi: chassi.value.trim().toUpperCase(),
    marca: marca.value.trim(),
    modelo: modelo.value.trim(),
    versao: versao.value.trim(),
    cor: cor.value.trim(),
    valor_venda: parseCurrencyInput(valorVenda.value),
    km: parseIntegerInput(km.value),
    cambio: cambio.value!,
    combustivel: combustivel.value!,
  })
}
</script>

<template>
  <v-form ref="formRef" @submit.prevent="handleSubmit">
    <v-row class="vehicle-form-grid">
      <v-col cols="12" md="6">
        <v-text-field
          v-model="placa"
          label="Placa"
          placeholder="ABC1D23"
          variant="outlined"
          density="comfortable"
          :rules="placaRules"
          :error-messages="serverErrors?.placa"
          :disabled="loading"
          hide-details="auto"
        />
      </v-col>
      <v-col cols="12" md="6">
        <v-text-field
          v-model="chassi"
          label="Chassi"
          variant="outlined"
          density="comfortable"
          :rules="chassiRules"
          :error-messages="serverErrors?.chassi"
          :disabled="loading"
          hide-details="auto"
        />
      </v-col>
      <v-col cols="12" md="6">
        <v-text-field
          v-model="marca"
          label="Marca"
          variant="outlined"
          density="comfortable"
          :rules="marcaRules"
          :error-messages="serverErrors?.marca"
          :disabled="loading"
          hide-details="auto"
        />
      </v-col>
      <v-col cols="12" md="6">
        <v-text-field
          v-model="modelo"
          label="Modelo"
          variant="outlined"
          density="comfortable"
          :rules="modeloRules"
          :error-messages="serverErrors?.modelo"
          :disabled="loading"
          hide-details="auto"
        />
      </v-col>
      <v-col cols="12" md="6">
        <v-text-field
          v-model="versao"
          label="Versão"
          variant="outlined"
          density="comfortable"
          :rules="versaoRules"
          :error-messages="serverErrors?.versao"
          :disabled="loading"
          hide-details="auto"
        />
      </v-col>
      <v-col cols="12" md="6">
        <v-text-field
          v-model="cor"
          label="Cor"
          variant="outlined"
          density="comfortable"
          :rules="corRules"
          :error-messages="serverErrors?.cor"
          :disabled="loading"
          hide-details="auto"
        />
      </v-col>
      <v-col cols="12" md="6">
        <v-text-field
          :model-value="valorVenda"
          label="Valor de venda"
          placeholder="0,00"
          prefix="R$"
          variant="outlined"
          density="comfortable"
          inputmode="decimal"
          :rules="valorVendaRules"
          :error-messages="serverErrors?.valor_venda"
          :disabled="loading"
          hide-details="auto"
          @update:model-value="handleValorVendaInput"
        />
      </v-col>
      <v-col cols="12" md="6">
        <v-text-field
          :model-value="km"
          label="Quilometragem"
          suffix="km"
          variant="outlined"
          density="comfortable"
          inputmode="numeric"
          :rules="kmRules"
          :error-messages="serverErrors?.km"
          :disabled="loading"
          hide-details="auto"
          @update:model-value="handleKmInput"
        />
      </v-col>
      <v-col cols="12" md="6">
        <v-select
          v-model="cambio"
          label="Câmbio"
          :items="TRANSMISSION_OPTIONS"
          variant="outlined"
          density="comfortable"
          :rules="cambioRules"
          :error-messages="serverErrors?.cambio"
          :disabled="loading"
          hide-details="auto"
        />
      </v-col>
      <v-col cols="12" md="6">
        <v-select
          v-model="combustivel"
          label="Combustível"
          :items="FUEL_OPTIONS"
          variant="outlined"
          density="comfortable"
          :rules="combustivelRules"
          :error-messages="serverErrors?.combustivel"
          :disabled="loading"
          hide-details="auto"
        />
      </v-col>
    </v-row>

    <div class="vehicle-form-actions">
      <v-btn variant="outlined" :disabled="loading" class="vehicle-form-action" @click="emit('cancel')">
        Cancelar
      </v-btn>
      <v-btn type="submit" color="primary" :loading="loading" :disabled="loading" class="vehicle-form-action">
        {{ submitLabel }}
      </v-btn>
    </div>
  </v-form>
</template>

<style scoped>
.vehicle-form-grid {
  margin: 0;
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
