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
