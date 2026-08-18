import { http } from '../../../api/http'
import type { AuthResponse, LoginPayload, RegisterPayload, User } from '../types/auth'

export function getCsrfCookie() {
  return http.get('/sanctum/csrf-cookie')
}

export async function register(payload: RegisterPayload): Promise<User> {
  const response = await http.post<AuthResponse>('/api/auth/register', payload)
  return response.data.data
}

export async function login(payload: LoginPayload): Promise<User> {
  const response = await http.post<AuthResponse>('/api/auth/login', payload)
  return response.data.data
}

export async function me(): Promise<User> {
  const response = await http.get<AuthResponse>('/api/auth/me')
  return response.data.data
}

export function logout(): Promise<void> {
  return http.post('/api/auth/logout')
}
