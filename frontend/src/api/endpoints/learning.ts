import { apiRequest } from '@/api/client'
import type { Course } from '@/types/api'

export const learningApi = {
  get(courseId: string) {
    return apiRequest<Course>(
      `/Learning/${encodeURIComponent(courseId)}`,
    )
  },
}
