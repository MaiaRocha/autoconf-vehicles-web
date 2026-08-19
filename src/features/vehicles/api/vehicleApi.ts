import { http } from '../../../api/http'
import type {
  VehicleDetailResponse,
  VehicleListParams,
  VehicleListResponse,
  VehiclePayload,
} from '../types/vehicle'

export function listVehicles(params: VehicleListParams) {
  const query: Record<string, string | number> = {}

  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue
    query[key] = value
  }

  return http.get<VehicleListResponse>('/api/vehicles', { params: query })
}

export function getVehicle(id: string | number) {
  return http.get<VehicleDetailResponse>(`/api/vehicles/${id}`)
}

export function createVehicle(payload: VehiclePayload) {
  return http.post<VehicleDetailResponse>('/api/vehicles', payload)
}

export function updateVehicle(id: string | number, payload: VehiclePayload) {
  return http.patch<VehicleDetailResponse>(`/api/vehicles/${id}`, payload)
}
