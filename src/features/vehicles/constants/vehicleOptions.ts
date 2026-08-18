import type { FuelType, TransmissionType } from '../types/vehicle'

export const TRANSMISSION_LABELS: Record<TransmissionType, string> = {
  manual: 'Manual',
  automatico: 'Automático',
}

export const FUEL_LABELS: Record<FuelType, string> = {
  gasolina: 'Gasolina',
  alcool: 'Álcool',
  flex: 'Flex',
  diesel: 'Diesel',
  hibrido: 'Híbrido',
  eletrico: 'Elétrico',
}

export const TRANSMISSION_OPTIONS = (Object.entries(TRANSMISSION_LABELS) as [TransmissionType, string][]).map(
  ([value, title]) => ({ title, value })
)

export const FUEL_OPTIONS = (Object.entries(FUEL_LABELS) as [FuelType, string][]).map(([value, title]) => ({
  title,
  value,
}))
