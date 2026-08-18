import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { parseApiError, type ApiError } from '../../../api/apiError'
import { useAuthStore } from '../../auth/stores/authStore'
import { listVehicles } from '../api/vehicleApi'
import type { PaginationMeta, Vehicle, VehicleFilters, VehicleListParams } from '../types/vehicle'

const SEARCH_DEBOUNCE_MS = 350

export function useVehicles() {
  const router = useRouter()
  const route = useRoute()
  const authStore = useAuthStore()

  const vehicles = ref<Vehicle[]>([])
  const meta = ref<PaginationMeta | null>(null)
  const loading = ref(false)
  const error = ref<ApiError | null>(null)

  const q = ref('')
  const filters = ref<VehicleFilters>({})
  const sort = ref<string[]>([])
  const page = ref(1)
  const perPage = ref(12)

  let requestId = 0

  function buildParams(): VehicleListParams {
    return {
      q: q.value || undefined,
      ...filters.value,
      sort: sort.value.length ? sort.value.join(',') : undefined,
      page: page.value,
      per_page: perPage.value,
    }
  }

  async function loadVehicles() {
    const currentId = ++requestId
    loading.value = true
    error.value = null

    try {
      const response = await listVehicles(buildParams())
      if (currentId !== requestId) return

      vehicles.value = response.data.data
      meta.value = response.data.meta
    } catch (caught) {
      if (currentId !== requestId) return

      const apiError = parseApiError(caught)

      if (apiError.status === 401) {
        authStore.setGuest()
        router.push({ path: '/login', query: { redirect: route.fullPath } })
        return
      }

      error.value = apiError
    } finally {
      if (currentId === requestId) loading.value = false
    }
  }

  function retry() {
    loadVehicles()
  }

  function applyFilters(newFilters: VehicleFilters) {
    filters.value = { ...newFilters }
    page.value = 1
    loadVehicles()
  }

  function clearFilters() {
    filters.value = {}
    q.value = ''
    page.value = 1
    loadVehicles()
  }

  function setSort(tokens: string[]) {
    sort.value = tokens
    page.value = 1
    loadVehicles()
  }

  function setPage(newPage: number) {
    page.value = newPage
    loadVehicles()
  }

  function setPerPage(newPerPage: number) {
    perPage.value = newPerPage
    page.value = 1
    loadVehicles()
  }

  let debounceTimer: ReturnType<typeof setTimeout> | null = null

  watch(q, () => {
    if (debounceTimer) clearTimeout(debounceTimer)
    debounceTimer = setTimeout(() => {
      page.value = 1
      loadVehicles()
    }, SEARCH_DEBOUNCE_MS)
  })

  loadVehicles()

  return {
    vehicles,
    meta,
    loading,
    error,
    q,
    filters,
    sort,
    page,
    perPage,
    loadVehicles,
    retry,
    applyFilters,
    clearFilters,
    setSort,
    setPage,
    setPerPage,
  }
}
