import { apiRequest } from '@/api/client'
import type { Course, CourseRequest } from '@/types/api'

export const coursesApi = {
  list() {
    return apiRequest<Course[]>('/Course')
  },

  get(courseId: string) {
    return apiRequest<Course>(`/Course/${encodeURIComponent(courseId)}`)
  },

  create(body: CourseRequest) {
    return apiRequest<Course>('/Course', {
      method: 'POST',
      body,
    })
  },
}
