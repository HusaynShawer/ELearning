import { apiRequest } from '@/api/client'

export const enrollmentApi = {
  enroll(courseId: string) {
    return apiRequest<void>('/Enrollment', {
      method: 'POST',
      body: { courseId },
    })
  },
}
