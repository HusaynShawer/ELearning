import { apiRequest } from '@/api/client'

export const usersApi = {
  list() {
    return apiRequest<string[]>('/UserEndpoint/users')
  },

  count() {
    return apiRequest<number>('/UserEndpoint/users/count')
  },
}
