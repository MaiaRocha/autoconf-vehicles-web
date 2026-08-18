export type TransmissionType = 'manual' | 'automatico'

export type FuelType = 'gasolina' | 'alcool' | 'flex' | 'diesel' | 'hibrido' | 'eletrico'

export interface VehicleImage {
  id: number
  path: string
  url: string
  is_cover: boolean
  created_at: string
  updated_at: string
}

export interface Vehicle {
  id: number
  placa: string
  chassi: string
  marca: string
  modelo: string
  versao: string
  valor_venda: string
  cor: string
  km: number
  cambio: TransmissionType
  combustivel: FuelType
  created_at: string
  updated_at: string
  cover_image: VehicleImage | null
}

export interface VehicleFilters {
  placa?: string
  marca?: string
  modelo?: string
  cor?: string
  cambio?: TransmissionType
  combustivel?: FuelType
}

export interface VehicleListParams extends VehicleFilters {
  q?: string
  sort?: string
  page?: number
  per_page?: number
}

export interface PaginationLinks {
  first: string | null
  last: string | null
  prev: string | null
  next: string | null
}

export interface PaginationMeta {
  current_page: number
  from: number | null
  last_page: number
  per_page: number
  to: number | null
  total: number
  path: string
}

export interface VehicleListResponse {
  data: Vehicle[]
  links: PaginationLinks
  meta: PaginationMeta
}
