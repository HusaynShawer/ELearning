import { apiRequest } from '@/api/client'
import type { CreateSectionRequest, Section } from '@/types/api'

export const sectionsApi = {
  list(courseId: string) {
    return apiRequest<Section[]>(
      `/Section?courseId=${encodeURIComponent(courseId)}`,
    )
  },

  create(body: CreateSectionRequest) {
    return apiRequest<void>('/Section', {
      method: 'POST',
      body,
    })
  },
}
