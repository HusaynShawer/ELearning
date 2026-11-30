import { useMemo, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  MagnifyingGlass,
  UsersThree,
  X,
} from '@phosphor-icons/react'
import { instructorApi } from '@/api/endpoints/instructor'
import { queryKeys } from '@/api/queryKeys'
import { Alert } from '@/components/ui/Alert'
import { Badge } from '@/components/ui/Badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Skeleton } from '@/components/ui/Skeleton'
import { StatCard } from '@/components/ui/StatCard'
import { ErrorState } from '@/components/feedback/ErrorState'
import { PageHeader } from '@/components/layout/PageHeader'
import {
  useInstructorEnrollments,
  useOwnCourses,
} from '@/features/instructor/queries'
import { useToast } from '@/contexts/ToastContext'
import { useDebounce } from '@/hooks/useDebounce'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { getErrorMessage } from '@/lib/errors'
import {
  EnrollmentStatuses,
  enrollmentStatusLabels,
  type EnrollmentStatus,
  type EnrollmentSummary,
} from '@/types/api'

function EnrollmentStatusSelect({
  enrollment,
}: {
  enrollment: EnrollmentSummary
}) {
  const queryClient = useQueryClient()
  const { toast } = useToast()
  const [error, setError] = useState<string | null>(null)

  const mutation = useMutation({
    mutationFn: (status: EnrollmentStatus) =>
      instructorApi.confirmEnrollment(enrollment.id, status),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.instructorEnrollments,
      })
      toast({
        variant: 'success',
        title: 'Enrollment status updated',
        description: 'The student enrollment now reflects the new status.',
      })
      setError(null)
    },
    onError: (mutationError) =>
      setError(getErrorMessage(mutationError)),
  })

  return (
    <div className="w-full sm:w-44">
      <Select
        aria-label={`Status for enrollment ${enrollment.id.slice(0, 8)}`}
        value={enrollment.status}
        disabled={mutation.isPending}
        onChange={(event) =>
          mutation.mutate(Number(event.target.value) as EnrollmentStatus)
        }
      >
        {Object.entries(enrollmentStatusLabels).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </Select>
      {error ? (
        <p role="alert" className="mt-1 text-xs text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  )
}

export function InstructorStudentsPage() {
  useDocumentTitle('Students')

  const coursesQuery = useOwnCourses()
  const enrollmentsQuery = useInstructorEnrollments()
  const [search, setSearch] = useState('')
  const [courseFilter, setCourseFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const debouncedSearch = useDebounce(search, 250)

  const courseMap = useMemo(
    () =>
      new Map(
        coursesQuery.courses.map((course) => [course.courseId, course]),
      ),
    [coursesQuery.courses],
  )

  const enrollments = enrollmentsQuery.data ?? []

  const filtered = useMemo(() => {
    const term = debouncedSearch.trim().toLowerCase()

    return enrollments.filter((enrollment) => {
      if (courseFilter !== 'all' && enrollment.courseId !== courseFilter) {
        return false
      }

      if (
        statusFilter !== 'all' &&
        enrollment.status !== Number(statusFilter)
      ) {
        return false
      }

      if (!term) return true

      const courseTitle = courseMap.get(enrollment.courseId)?.title ?? ''
      return `${courseTitle} ${enrollment.id}`
        .toLowerCase()
        .includes(term)
    })
  }, [enrollments, courseFilter, statusFilter, debouncedSearch, courseMap])

  const active = enrollments.filter(
    (enrollment) => enrollment.status === EnrollmentStatuses.Active,
  ).length
  const completed = enrollments.filter(
    (enrollment) => enrollment.status === EnrollmentStatuses.Completed,
  ).length

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Instructor"
        title="Students"
        description="Review enrollments across your courses and update their status."
      />

      <Alert variant="warning" title="Student identity is limited by the API">
        Enrollment responses contain only the enrollment ID, course ID, and
        status. The backend does not return student names, emails, or profiles,
        and there is no endpoint to list all students separately.
      </Alert>

      <Alert variant="info" title="A backend quirk can hide enrollments">
        The instructor endpoint returns 404 for the whole list if any one of
        your courses has no enrollments. If the list looks incomplete, check
        each course or ask the backend owner to fix the aggregation.
      </Alert>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Enrollments"
          value={enrollments.length}
          icon={<UsersThree className="size-5" aria-hidden="true" />}
        />
        <StatCard label="Active" value={active} />
        <StatCard label="Completed" value={completed} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Enrollment requests</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 md:grid-cols-3">
            <Input
              aria-label="Search enrollments"
              placeholder="Search by course or enrollment ID"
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

            <Select
              aria-label="Filter by course"
              value={courseFilter}
              onChange={(event) => setCourseFilter(event.target.value)}
            >
              <option value="all">All courses</option>
              {coursesQuery.courses.map((course) => (
                <option key={course.courseId} value={course.courseId}>
                  {course.title}
                </option>
              ))}
            </Select>

            <Select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option value="all">All statuses</option>
              {Object.entries(enrollmentStatusLabels).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
          </div>

          {enrollmentsQuery.isLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-20 w-full rounded-xl" />
              <Skeleton className="h-20 w-full rounded-xl" />
              <Skeleton className="h-20 w-full rounded-xl" />
            </div>
          ) : enrollmentsQuery.isError ? (
            <ErrorState
              title="Could not load enrollments"
              error={enrollmentsQuery.error}
              onRetry={() => void enrollmentsQuery.refetch()}
            />
          ) : enrollments.length === 0 ? (
            <EmptyState
              className="border-0 bg-transparent py-8"
              icon={
                <UsersThree
                  weight="duotone"
                  className="size-7"
                  aria-hidden="true"
                />
              }
              title="No enrollments yet"
              description="When students enroll in your courses, their enrollment records appear here."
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
              title="No enrollments match your filters"
              description="Try a different course, status, or search term."
            />
          ) : (
            <ul className="divide-y divide-border rounded-xl border border-border">
              {filtered.map((enrollment) => {
                const course = courseMap.get(enrollment.courseId)

                return (
                  <li
                    key={enrollment.id}
                    className="grid gap-3 p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate text-sm font-bold text-foreground">
                          {course?.title ?? 'Unknown course'}
                        </p>
                        <Badge
                          variant={
                            enrollment.status ===
                            EnrollmentStatuses.Completed
                              ? 'success'
                              : enrollment.status ===
                                  EnrollmentStatuses.Active
                                ? 'primary'
                                : 'neutral'
                          }
                        >
                          {enrollmentStatusLabels[enrollment.status] ??
                            'Unknown'}
                        </Badge>
                      </div>
                      <p className="mt-1 font-mono text-xs break-all text-muted-foreground">
                        Enrollment {enrollment.id}
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        Student profile is not exposed by the API.
                      </p>
                    </div>

                    <EnrollmentStatusSelect enrollment={enrollment} />
                  </li>
                )
              })}
            </ul>
          )}
        </CardContent>
      </Card>

      <Alert variant="info" title="How status updates work">
        Status changes use the backend&apos;s existing{' '}
        <code className="font-mono text-xs">/Confirm/&#123;id&#125;</code>{' '}
        route. Only the course owner can change an enrollment, and the API
        accepts the status as a query parameter.
      </Alert>
    </div>
  )
}
