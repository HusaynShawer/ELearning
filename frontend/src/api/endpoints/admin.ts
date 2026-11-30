import { apiRequest } from '@/api/client'

export const adminApi = {
  updateRole(email: string) {
    const params = new URLSearchParams({ email })
    return apiRequest<void>(`/Admin?${params.toString()}`, {
      method: 'PATCH',
    })
  },
}
