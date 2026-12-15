import { useQuery } from '@tanstack/react-query'
import { coursesApi } from '@/api/endpoints/courses'
import { enrollmentApi } from '@/api/endpoints/enrollment'
import { learningApi } from '@/api/endpoints/learning'
import { queryKeys } from '@/api/queryKeys'
import { isApiError } from '@/lib/errors'
import type { Course } from '@/types/api'

export interface LearningCourseResult {
  course: Course
  hasFullContent: boolean
}

async function fetchLearningCourse(
  courseId: string,
): Promise<LearningCourseResult> {
  try {
    const course = await learningApi.get(courseId)
    return { course, hasFullContent: true }
  } catch (error) {
    if (isApiError(error) && (error.status === 403 || error.status === 404)) {
      const course = await coursesApi.get(courseId)
      return { course, hasFullContent: false }
    }

    throw error
  }
}

export function useLearningCourse(courseId: string) {
  return useQuery({
    queryKey: queryKeys.learning(courseId),
    queryFn: () => fetchLearningCourse(courseId),
    enabled: Boolean(courseId),
  })
}

export function useMyEnrollments() {
  return useQuery({
    queryKey: queryKeys.myEnrollments,
    queryFn: enrollmentApi.list,
  })
}
