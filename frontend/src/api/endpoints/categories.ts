import { apiRequest } from '@/api/client'
import type { Category, CreateCategoryRequest } from '@/types/api'

export const categoriesApi = {
  list() {
    return apiRequest<Category[]>('/CategoryEndpoint')
  },

  create(body: CreateCategoryRequest) {
    return apiRequest<void>('/CategoryEndpoint', {
      method: 'POST',
      body,
    })
  },
}
