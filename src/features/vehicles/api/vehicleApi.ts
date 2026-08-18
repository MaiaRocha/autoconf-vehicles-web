import { http } from '../../../api/http'
import type { VehicleListParams, VehicleListResponse } from '../types/vehicle'

export function listVehicles(params: VehicleListParams) {
  const query: Record<string, string | number> = {}

  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue
    query[key] = value
  }

  return http.get<VehicleListResponse>('/api/vehicles', { params: query })
}
