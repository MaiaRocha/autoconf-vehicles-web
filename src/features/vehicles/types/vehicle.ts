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

interface VehicleBase {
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
}

export interface Vehicle extends VehicleBase {
  cover_image: VehicleImage | null
}

export interface VehicleUserSummary {
  id: number
  name: string
  email: string
}

export interface VehicleAudit {
  created_by: VehicleUserSummary | null
  updated_by: VehicleUserSummary | null
  created_at: string
  updated_at: string
}

// Show/store/update não trazem cover_image (isso só existe no index) —
// mas sempre trazem owner/audit/images (eager-load fixo no controller).
export interface VehicleDetail extends VehicleBase {
  owner: VehicleUserSummary
  audit: VehicleAudit
  images: VehicleImage[]
}

export interface VehiclePayload {
  placa: string
  chassi: string
  marca: string
  modelo: string
  versao: string
  valor_venda: number
  cor: string
  km: number
  cambio: TransmissionType
  combustivel: FuelType
}

export interface VehicleDetailResponse {
  data: VehicleDetail
}

export interface VehicleImageListResponse {
  data: VehicleImage[]
}

export interface VehicleImageResponse {
  data: VehicleImage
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
