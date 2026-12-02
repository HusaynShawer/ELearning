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

  update(courseId: string, body: CourseRequest) {
    return apiRequest<Course>(`/Course/${encodeURIComponent(courseId)}`, {
      method: 'PUT',
      body,
    })
  },

  remove(courseId: string) {
    return apiRequest<void>(`/Course/${encodeURIComponent(courseId)}`, {
      method: 'DELETE',
    })
  },
}
