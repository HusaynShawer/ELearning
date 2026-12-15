import { apiRequest } from '@/api/client'
import { isApiError } from '@/lib/errors'
import type { MyEnrollment } from '@/types/api'

export const enrollmentApi = {
  enroll(courseId: string) {
    return apiRequest<void>('/Enrollment', {
      method: 'POST',
      body: { courseId },
    })
  },

  async list(): Promise<MyEnrollment[]> {
    try {
      return await apiRequest<MyEnrollment[]>('/Enrollment/enrollments')
    } catch (error) {
      if (isApiError(error) && error.status === 404) {
        return []
      }
      throw error
    }
  },
}
