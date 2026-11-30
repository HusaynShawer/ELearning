import { Link } from 'react-router-dom'
import {
  Books,
  Certificate,
  ChalkboardTeacher,
  ChartBar,
  UsersThree,
} from '@phosphor-icons/react'
import { Alert } from '@/components/ui/Alert'
import { Badge } from '@/components/ui/Badge'
import { buttonStyles } from '@/components/ui/Button'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { Progress } from '@/components/ui/Progress'
import { Skeleton } from '@/components/ui/Skeleton'
import { StatCard } from '@/components/ui/StatCard'
import { ErrorState } from '@/components/feedback/ErrorState'
import { PageHeader } from '@/components/layout/PageHeader'
import {
  useCourseDetails,
  useInstructorEnrollments,
  useOwnCourses,
} from '@/features/instructor/queries'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { pluralize } from '@/lib/format'
import {
  EnrollmentStatuses,
  enrollmentStatusLabels,
  type EnrollmentStatus,
} from '@/types/api'

const statusBarClasses: Record<EnrollmentStatus, string> = {
  [EnrollmentStatuses.Active]: 'bg-primary',
  [EnrollmentStatuses.Completed]: 'bg-success',
  [EnrollmentStatuses.Cancelled]: 'bg-destructive',
  [EnrollmentStatuses.Expired]: 'bg-muted-foreground',
}

export function InstructorAnalyticsPage() {
  useDocumentTitle('Analytics')

  const coursesQuery = useOwnCourses()
  const enrollmentsQuery = useInstructorEnrollments()
  const detailQueries = useCourseDetails(coursesQuery.courses)

  const courses = coursesQuery.courses
  const enrollments = enrollmentsQuery.data ?? []

  const totalLessons = detailQueries.reduce(
    (sum, query) =>
      sum +
      (query.data?.sections.reduce(
        (sectionSum, section) => sectionSum + section.lessons.length,
        0,
      ) ?? 0),
    0,
  )

  const completed = enrollments.filter(
    (enrollment) => enrollment.status === EnrollmentStatuses.Completed,
  ).length
  const completionRate =
    enrollments.length > 0
      ? Math.round((completed / enrollments.length) * 100)
      : 0

  const statusCounts = Object.values(EnrollmentStatuses).map((status) => ({
    status,
    count: enrollments.filter((enrollment) => enrollment.status === status)
      .length,
  }))

  const perCourse = courses.map((course, index) => {
    const detail = detailQueries[index]?.data
    const courseEnrollments = enrollments.filter(
      (enrollment) => enrollment.courseId === course.courseId,
    )

    return {
      course,
      sections: detail?.sections.length ?? 0,
      lessons:
        detail?.sections.reduce(
          (sum, section) => sum + section.lessons.length,
          0,
        ) ?? 0,
      enrollments: courseEnrollments.length,
      active: courseEnrollments.filter(
        (enrollment) => enrollment.status === EnrollmentStatuses.Active,
      ).length,
      completed: courseEnrollments.filter(
        (enrollment) => enrollment.status === EnrollmentStatuses.Completed,
      ).length,
    }
  })

  if (coursesQuery.isError) {
    return (
      <ErrorState
        title="Could not load analytics"
        error={coursesQuery.error}
        onRetry={() => void coursesQuery.refetch()}
      />
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Instructor"
        title="Analytics"
        description="Enrollment and curriculum metrics derived from the course and enrollment APIs."
        actions={
          <Link
            to="/instructor/students"
            className={buttonStyles({ variant: 'outline', size: 'sm' })}
          >
            Manage students
          </Link>
        }
      />

      {enrollmentsQuery.isError ? (
        <Alert variant="error" title="Enrollment metrics unavailable">
          The instructor enrollment endpoint returned an error.
        </Alert>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Courses"
          value={courses.length}
          icon={<ChalkboardTeacher className="size-5" aria-hidden="true" />}
        />
        <StatCard
          label="Lessons"
          value={totalLessons}
          icon={<Books className="size-5" aria-hidden="true" />}
        />
        <StatCard
          label="Enrollments"
          value={enrollments.length}
          icon={<UsersThree className="size-5" aria-hidden="true" />}
        />
        <StatCard
          label="Completion rate"
          value={`${completionRate}%`}
          hint={`${completed} completed`}
          icon={<Certificate className="size-5" aria-hidden="true" />}
        />
      </div>

      {coursesQuery.isLoading ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <Skeleton className="h-72 rounded-card" />
          <Skeleton className="h-72 rounded-card" />
        </div>
      ) : courses.length === 0 ? (
        <EmptyState
          icon={
            <ChartBar weight="duotone" className="size-7" aria-hidden="true" />
          }
          title="No analytics yet"
          description="Create a course and receive enrollments to populate this dashboard."
          action={
            <Link to="/instructor/courses/new" className={buttonStyles()}>
              Create a course
            </Link>
          }
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
          <Card>
            <CardHeader>
              <CardTitle>Course performance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {perCourse.map((item) => (
                  <div
                    key={item.course.courseId}
                    className="rounded-xl border border-border bg-background p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-foreground">
                          {item.course.title}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {pluralize(item.sections, 'section')} ·{' '}
                          {pluralize(item.lessons, 'lesson')}
                        </p>
                      </div>
                      <Badge variant="primary">
                        {pluralize(item.enrollments, 'enrollment')}
                      </Badge>
                    </div>

                    <div className="mt-3 grid gap-2 text-xs sm:grid-cols-2">
                      <p className="text-muted-foreground">
                        Active:{' '}
                        <span className="font-semibold text-foreground">
                          {item.active}
                        </span>
                      </p>
                      <p className="text-muted-foreground">
                        Completed:{' '}
                        <span className="font-semibold text-foreground">
                          {item.completed}
                        </span>
                      </p>
                    </div>

                    <Progress
                      className="mt-3"
                      value={item.completed}
                      max={Math.max(item.enrollments, 1)}
                      label="Completion"
                    />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <aside className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Enrollment status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {statusCounts.map((item) => {
                  const percent =
                    enrollments.length > 0
                      ? Math.round((item.count / enrollments.length) * 100)
                      : 0

                  return (
                    <div key={item.status}>
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-medium text-foreground">
                          {enrollmentStatusLabels[item.status]}
                        </span>
                        <span className="text-muted-foreground">
                          {item.count} · {percent}%
                        </span>
                      </div>
                      <div className="mt-1 h-2 overflow-hidden rounded-full bg-muted">
                        <div
                          className={`h-full rounded-full ${statusBarClasses[item.status]}`}
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  )
                })}
              </CardContent>
            </Card>

            <Alert variant="warning" title="Metrics the API cannot provide">
              There is no revenue, time-series, lesson-level progress, or
              per-student performance data. Enrollment responses do not
              include timestamps or student identities.
            </Alert>
          </aside>
        </div>
      )}
    </div>
  )
}
