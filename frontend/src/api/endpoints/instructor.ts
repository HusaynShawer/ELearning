import { apiRequest, apiRootRequest } from '@/api/client'
import { ApiError } from '@/lib/errors'
import type { EnrollmentStatus, EnrollmentSummary } from '@/types/api'

export const instructorApi = {
  async enrollments() {
    try {
      return await apiRequest<EnrollmentSummary[]>('/Instructor')
    } catch (error) {
      // The backend returns 404 when an instructor has no courses/enrollments.
      if (error instanceof ApiError && error.status === 404) {
        return []
      }
      throw error
    }
  },

  confirmEnrollment(enrollmentId: string, status: EnrollmentStatus) {
    const params = new URLSearchParams({
      id: enrollmentId,
      status: String(status),
    })

    return apiRootRequest<void>(
      `/Confirm/${encodeURIComponent(enrollmentId)}?${params.toString()}`,
      { method: 'GET' },
    )
  },
}
