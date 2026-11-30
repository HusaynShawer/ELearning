import { useMemo, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import {
  ChalkboardTeacher,
  MagnifyingGlass,
  UsersThree,
  X,
} from '@phosphor-icons/react'
import { adminApi } from '@/api/endpoints/admin'
import { queryKeys } from '@/api/queryKeys'
import { Alert } from '@/components/ui/Alert'
import { Avatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { Input } from '@/components/ui/Input'
import { Skeleton } from '@/components/ui/Skeleton'
import { StatCard } from '@/components/ui/StatCard'
import { ErrorState } from '@/components/feedback/ErrorState'
import { PageHeader } from '@/components/layout/PageHeader'
import {
  useAdminUserCount,
  useAdminUsers,
} from '@/features/admin/queries'
import { useToast } from '@/contexts/ToastContext'
import { useDebounce } from '@/hooks/useDebounce'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { getErrorMessage } from '@/lib/errors'

const roleSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
})

type RoleFormValues = z.infer<typeof roleSchema>

export function AdminUsersPage() {
  useDocumentTitle('Users')

  const usersQuery = useAdminUsers()
  const countQuery = useAdminUserCount()
  const queryClient = useQueryClient()
  const { toast } = useToast()
  const [search, setSearch] = useState('')
  const [roleError, setRoleError] = useState<string | null>(null)
  const debouncedSearch = useDebounce(search, 250)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<RoleFormValues>({
    resolver: zodResolver(roleSchema),
    defaultValues: { email: '' },
  })

  const roleMutation = useMutation({
    mutationFn: (values: RoleFormValues) => adminApi.updateRole(values.email),
    onSuccess: (_data, values) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.users })
      toast({
        variant: 'success',
        title: 'Instructor role granted',
        description: `${values.email} now has the Instructor role. They must sign out and back in for the new token to include it.`,
      })
      reset()
      setRoleError(null)
    },
    onError: (error) => setRoleError(getErrorMessage(error)),
  })

  const users = usersQuery.data ?? []

  const filtered = useMemo(() => {
    const term = debouncedSearch.trim().toLowerCase()
    if (!term) return users
    return users.filter((name) => name.toLowerCase().includes(term))
  }, [users, debouncedSearch])

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin"
        title="Users"
        description="Review the user directory and grant instructor access through the role endpoint."
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <StatCard
          label="User count"
          value={countQuery.data ?? users.length}
          icon={<UsersThree className="size-5" aria-hidden="true" />}
        />
        <StatCard
          label="Names returned"
          value={users.length}
          hint="From the user directory endpoint"
        />
      </div>

      {countQuery.isError ? (
        <Alert variant="error" title="Could not load the user count">
          The user directory may still be available below.
        </Alert>
      ) : null}

      <Alert variant="warning" title="User management is limited">
        The API can list users, count users, and replace an account&apos;s
        roles with Instructor. There are no endpoints to create users, edit
        profiles, reset passwords, deactivate accounts, delete users, or assign
        the Admin role.
      </Alert>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
        <Card>
          <CardHeader>
            <CardTitle>User directory</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="max-w-md">
              <Input
                aria-label="Search users"
                placeholder="Search by name"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                leftElement={
                  <MagnifyingGlass className="size-4" aria-hidden="true" />
                }
                rightElement={
                  search ? (
                    <button
                      type="button"
                      onClick={() => setSearch('')}
                      className="pointer-events-auto rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                      aria-label="Clear search"
                    >
                      <X className="size-4" aria-hidden="true" />
                    </button>
                  ) : undefined
                }
              />
            </div>

            {usersQuery.isLoading ? (
              <div className="space-y-2">
                <Skeleton className="h-14 w-full rounded-xl" />
                <Skeleton className="h-14 w-full rounded-xl" />
                <Skeleton className="h-14 w-full rounded-xl" />
              </div>
            ) : usersQuery.isError ? (
              <ErrorState
                title="Could not load users"
                error={usersQuery.error}
                onRetry={() => void usersQuery.refetch()}
              />
            ) : users.length === 0 ? (
              <EmptyState
                className="border-0 bg-transparent py-8"
                icon={
                  <UsersThree
                    weight="duotone"
                    className="size-7"
                    aria-hidden="true"
                  />
                }
                title="No users returned"
                description="The user directory endpoint returned an empty list."
              />
            ) : filtered.length === 0 ? (
              <EmptyState
                className="border-0 bg-transparent py-8"
                icon={
                  <MagnifyingGlass
                    weight="duotone"
                    className="size-7"
                    aria-hidden="true"
                  />
                }
                title="No users match your search"
                description="Try a different name."
              />
            ) : (
              <ul className="divide-y divide-border rounded-xl border border-border">
                {filtered.map((name, index) => (
                  <li
                    key={`${name}-${index}`}
                    className="flex items-center gap-3 px-4 py-3"
                  >
                    <Avatar name={name} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Email, role, and status are not exposed by this endpoint.
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Grant instructor access</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert variant="warning" title="This replaces existing roles">
              The endpoint removes every current role from the account and
              assigns Instructor. Do not use it on admin accounts, and remember
              that the new role only appears after the user signs in again.
            </Alert>

            {roleError ? (
              <Alert variant="error" title="Could not update the role">
                {roleError}
              </Alert>
            ) : null}

            <form
              onSubmit={handleSubmit((values) => roleMutation.mutate(values))}
              className="space-y-4"
              noValidate
            >
              <Input
                label="Account email"
                type="email"
                placeholder="instructor@example.com"
                autoComplete="email"
                hint="The email address used at registration."
                error={errors.email?.message}
                {...register('email')}
              />

              <Button
                type="submit"
                fullWidth
                isLoading={isSubmitting || roleMutation.isPending}
                leftIcon={<ChalkboardTeacher className="size-4" />}
              >
                Make instructor
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
