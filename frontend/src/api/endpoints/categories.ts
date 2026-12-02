import { apiRequest } from '@/api/client'
import type {
  Category,
  CreateCategoryRequest,
  UpdateCategoryRequest,
} from '@/types/api'

export const categoriesApi = {
  list() {
    return apiRequest<Category[]>('/CategoryEndpoint')
  },

  create(body: CreateCategoryRequest) {
    return apiRequest<Category>('/CategoryEndpoint', {
      method: 'POST',
      body,
    })
  },

  update(categoryId: string, body: UpdateCategoryRequest) {
    return apiRequest<Category>(
      `/CategoryEndpoint/${encodeURIComponent(categoryId)}`,
      {
        method: 'PUT',
        body,
      },
    )
  },

  remove(categoryId: string) {
    return apiRequest<void>(
      `/CategoryEndpoint/${encodeURIComponent(categoryId)}`,
      {
        method: 'DELETE',
      },
    )
  },
}
