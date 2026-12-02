import { apiRequest } from '@/api/client'
import type { CreateSectionRequest, Section, UpdateSectionRequest } from '@/types/api'

export const sectionsApi = {
  list(courseId: string) {
    return apiRequest<Section[]>(
      `/Section?courseId=${encodeURIComponent(courseId)}`,
    )
  },

  create(body: CreateSectionRequest) {
    return apiRequest<Section>('/Section', {
      method: 'POST',
      body,
    })
  },

  update(sectionId: string, body: UpdateSectionRequest) {
    return apiRequest<Section>(`/Section/${encodeURIComponent(sectionId)}`, {
      method: 'PUT',
      body,
    })
  },

  remove(sectionId: string) {
    return apiRequest<void>(`/Section/${encodeURIComponent(sectionId)}`, {
      method: 'DELETE',
    })
  },
}
