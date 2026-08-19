import { http } from '../../../api/http'
import type {
  VehicleDetailResponse,
  VehicleImageListResponse,
  VehicleImageResponse,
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

export function deleteVehicle(id: string | number) {
  return http.delete<void>(`/api/vehicles/${id}`)
}

export function uploadVehicleImages(vehicleId: string | number, files: File[]) {
  const formData = new FormData()

  for (const file of files) {
    formData.append('files[]', file)
  }

  return http.post<VehicleImageListResponse>(`/api/vehicles/${vehicleId}/images`, formData)
}

export function setVehicleCoverImage(vehicleId: string | number, imageId: number) {
  return http.patch<VehicleImageResponse>(`/api/vehicles/${vehicleId}/images/${imageId}/cover`)
}

export function deleteVehicleImage(vehicleId: string | number, imageId: number) {
  return http.delete<void>(`/api/vehicles/${vehicleId}/images/${imageId}`)
}
