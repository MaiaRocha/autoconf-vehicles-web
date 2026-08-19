const currencyFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})

const numberFormatter = new Intl.NumberFormat('pt-BR')

export function formatCurrencyBRL(value: number | string): string {
  const numeric = typeof value === 'string' ? Number(value) : value
  return currencyFormatter.format(numeric)
}

export function formatKm(value: number): string {
  return `${numberFormatter.format(value)} km`
}

const dateTimeFormatter = new Intl.DateTimeFormat('pt-BR', {
  dateStyle: 'short',
  timeStyle: 'short',
})

export function formatDateTimeBR(iso: string): string {
  return dateTimeFormatter.format(new Date(iso))
}

const fileSizeFormatter = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 })

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${fileSizeFormatter.format(bytes / 1024)} KB`
  return `${fileSizeFormatter.format(bytes / (1024 * 1024))} MB`
}

export interface CurrencyInputState {
  integer: string
  decimal: string | null
}

export function parseCurrencyRawInput(raw: string): CurrencyInputState {
  const commaIndex = raw.lastIndexOf(',')

  if (commaIndex !== -1) {
    return {
      integer: raw.slice(0, commaIndex).replace(/\D/g, ''),
      decimal: raw.slice(commaIndex + 1).replace(/\D/g, '').slice(0, 2),
    }
  }

  const dotIndex = raw.lastIndexOf('.')

  if (dotIndex !== -1) {
    const trailing = raw.slice(dotIndex + 1).replace(/\D/g, '')

    if (trailing.length < 3) {
      return { integer: raw.slice(0, dotIndex).replace(/\D/g, ''), decimal: trailing }
    }
  }

  return { integer: raw.replace(/\D/g, ''), decimal: null }
}

export function renderCurrencyInputState(state: CurrencyInputState): string {
  const grouped = state.integer ? numberFormatter.format(BigInt(state.integer)) : ''
  if (state.decimal === null) return grouped
  return `${grouped || '0'},${state.decimal}`
}

export function deleteLastCurrencyChar(state: CurrencyInputState): CurrencyInputState {
  if (state.decimal !== null && state.decimal.length > 0) {
    return { ...state, decimal: state.decimal.slice(0, -1) }
  }
  if (state.decimal !== null) {
    return { integer: state.integer, decimal: null }
  }
  return { ...state, integer: state.integer.slice(0, -1) }
}

export function formatCurrencyInput(raw: string): string {
  return renderCurrencyInputState(parseCurrencyRawInput(raw))
}

export function parseCurrencyInput(display: string): number {
  const parsed = Number(display.replace(/\./g, '').replace(',', '.'))
  return Number.isFinite(parsed) ? parsed : 0
}

export function formatIntegerInput(raw: string): string {
  const digits = raw.replace(/\D/g, '')
  return digits ? numberFormatter.format(BigInt(digits)) : ''
}

export function parseIntegerInput(display: string): number {
  const digits = display.replace(/\D/g, '')
  return digits ? Number(digits) : 0
}
