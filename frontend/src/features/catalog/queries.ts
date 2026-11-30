import { useQuery } from '@tanstack/react-query'
import { categoriesApi } from '@/api/endpoints/categories'
import { coursesApi } from '@/api/endpoints/courses'
import { queryKeys } from '@/api/queryKeys'

export function useCourses() {
  return useQuery({
    queryKey: queryKeys.courses,
    queryFn: coursesApi.list,
  })
}

export function useCourse(courseId: string) {
  return useQuery({
    queryKey: queryKeys.course(courseId),
    queryFn: () => coursesApi.get(courseId),
    enabled: Boolean(courseId),
  })
}

export function useCategories(enabled = true) {
  return useQuery({
    queryKey: queryKeys.categories,
    queryFn: categoriesApi.list,
    enabled,
    retry: false,
  })
}
