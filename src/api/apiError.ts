import axios from 'axios'

export type ValidationErrors = Record<string, string[]>

export interface ApiError {
  message: string
  errors: ValidationErrors | null
  status: number | null
}

export function parseApiError(error: unknown): ApiError {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { message?: string; errors?: ValidationErrors } | undefined

    return {
      message: data?.message ?? error.message,
      errors: data?.errors ?? null,
      status: error.response?.status ?? null,
    }
  }

  return {
    message: error instanceof Error ? error.message : 'Erro inesperado.',
    errors: null,
    status: null,
  }
}
