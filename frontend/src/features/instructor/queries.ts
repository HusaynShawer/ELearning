import { useQueries, useQuery } from '@tanstack/react-query'
import { coursesApi } from '@/api/endpoints/courses'
import { instructorApi } from '@/api/endpoints/instructor'
import { lessonsApi } from '@/api/endpoints/lessons'
import { sectionsApi } from '@/api/endpoints/sections'
import { queryKeys } from '@/api/queryKeys'
import { useAuth } from '@/contexts/AuthContext'
import { isApiError } from '@/lib/errors'
import { Roles } from '@/types/auth'
import type { Course, Lesson, Section } from '@/types/api'

async function listSections(courseId: string): Promise<Section[]> {
  try {
    return await sectionsApi.list(courseId)
  } catch (error) {
    if (isApiError(error) && error.status === 404) return []
    throw error
  }
}

async function listLessons(sectionId: string): Promise<Lesson[]> {
  try {
    return await lessonsApi.list(sectionId)
  } catch (error) {
    if (isApiError(error) && error.status === 404) return []
    throw error
  }
}

export function useOwnCourses() {
  const { user } = useAuth()
  const query = useQuery({
    queryKey: queryKeys.courses,
    queryFn: coursesApi.list,
  })

  const isAdmin = user?.roles.includes(Roles.Admin) ?? false
  const courses = isAdmin
    ? (query.data ?? [])
    : (query.data ?? []).filter((course) => course.instructorId === user?.id)

  return { ...query, courses }
}

export function useCourseDetails(courses: Course[]) {
  return useQueries({
    queries: courses.map((course) => ({
      queryKey: queryKeys.course(course.courseId),
      queryFn: () => coursesApi.get(course.courseId),
      staleTime: 30_000,
    })),
  })
}

export function useSections(courseId: string) {
  return useQuery({
    queryKey: queryKeys.sections(courseId),
    queryFn: () => listSections(courseId),
    enabled: Boolean(courseId),
  })
}

export function useLessons(sectionId: string) {
  return useQuery({
    queryKey: queryKeys.lessons(sectionId),
    queryFn: () => listLessons(sectionId),
    enabled: Boolean(sectionId),
  })
}

export function useInstructorEnrollments() {
  return useQuery({
    queryKey: queryKeys.instructorEnrollments,
    queryFn: instructorApi.enrollments,
  })
}
