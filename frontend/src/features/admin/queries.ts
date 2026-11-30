import { useQuery } from '@tanstack/react-query'
import { categoriesApi } from '@/api/endpoints/categories'
import { usersApi } from '@/api/endpoints/users'
import { queryKeys } from '@/api/queryKeys'

export function useAdminUsers() {
  return useQuery({
    queryKey: queryKeys.users,
    queryFn: usersApi.list,
  })
}

export function useAdminUserCount() {
  return useQuery({
    queryKey: queryKeys.userCount,
    queryFn: usersApi.count,
  })
}

export function useAdminCategories(enabled = true) {
  return useQuery({
    queryKey: queryKeys.categories,
    queryFn: categoriesApi.list,
    enabled,
    retry: false,
  })
}
