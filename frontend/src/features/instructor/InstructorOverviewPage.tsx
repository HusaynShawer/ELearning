import { Link } from 'react-router-dom'
import {
  Books,
  Certificate,
  ChalkboardTeacher,
  ChartBar,
  Plus,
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
import { formatPrice, pluralize } from '@/lib/format'
import {
  courseLevelLabels,
  enrollmentStatusLabels,
  EnrollmentStatuses,
  type Course,
  type EnrollmentSummary,
} from '@/types/api'

function courseLessonCount(course: Course | undefined): number {
  if (!course) return 0
  return course.sections.reduce(
    (sum, section) => sum + section.lessons.length,
    0,
  )
}

function EnrollmentRow({
  enrollment,
  course,
}: {
  enrollment: EnrollmentSummary
  course: Course | undefined
}) {
  return (
    <li className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-background px-3.5 py-3">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
        <UsersThree className="size-5" aria-hidden="true" />
      </span>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-foreground">
          {course?.title ?? 'Unknown course'}
        </p>
        <p className="truncate font-mono text-xs text-muted-foreground">
          Enrollment {enrollment.id.slice(0, 8)}
        </p>
      </div>

      <Badge
        variant={
          enrollment.status === EnrollmentStatuses.Completed
            ? 'success'
            : enrollment.status === EnrollmentStatuses.Active
              ? 'primary'
              : 'neutral'
        }
      >
        {enrollmentStatusLabels[enrollment.status] ?? 'Unknown'}
      </Badge>
    </li>
  )
}

export function InstructorOverviewPage() {
  useDocumentTitle('Instructor overview')

  const coursesQuery = useOwnCourses()
  const enrollmentsQuery = useInstructorEnrollments()
  const detailQueries = useCourseDetails(coursesQuery.courses)

  const courses = coursesQuery.courses
  const enrollments = enrollmentsQuery.data ?? []

  const lessons = detailQueries.reduce(
    (sum, query) => sum + courseLessonCount(query.data),
    0,
  )
  const completed = enrollments.filter(
    (enrollment) => enrollment.status === EnrollmentStatuses.Completed,
  ).length

  const courseMap = new Map(
    courses.map((course) => [course.courseId, course]),
  )

  if (coursesQuery.isError) {
    return (
      <ErrorState
        title="Could not load your courses"
        error={coursesQuery.error}
        onRetry={() => void coursesQuery.refetch()}
      />
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Instructor"
        title="Teaching overview"
        description="Your courses, curriculum size, and enrollment activity in one place."
        actions={
          <Link
            to="/instructor/courses/new"
            className={buttonStyles({ size: 'sm' })}
          >
            <Plus className="size-4" aria-hidden="true" />
            Create course
          </Link>
        }
      />

      {enrollmentsQuery.isError ? (
        <Alert variant="error" title="Could not load enrollments">
          Enrollment analytics are unavailable right now. Your courses are
          still accessible.
        </Alert>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Courses"
          value={courses.length}
          hint="Owned by your account"
          icon={<ChalkboardTeacher className="size-5" aria-hidden="true" />}
        />
        <StatCard
          label="Lessons"
          value={lessons}
          hint="Across all your courses"
          icon={<Books className="size-5" aria-hidden="true" />}
        />
        <StatCard
          label="Enrollments"
          value={enrollments.length}
          hint="All statuses"
          icon={<UsersThree className="size-5" aria-hidden="true" />}
        />
        <StatCard
          label="Completed"
          value={completed}
          hint="Confirmed enrollments"
          icon={<Certificate className="size-5" aria-hidden="true" />}
        />
      </div>

      {coursesQuery.isLoading ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <Skeleton className="h-64 rounded-card" />
          <Skeleton className="h-64 rounded-card" />
        </div>
      ) : courses.length === 0 ? (
        <EmptyState
          icon={
            <ChalkboardTeacher
              weight="duotone"
              className="size-7"
              aria-hidden="true"
            />
          }
          title="Create your first course"
          description="Start with a course shell, then add sections, lessons, and media from the workspace."
          action={
            <Link to="/instructor/courses/new" className={buttonStyles()}>
              Create course
            </Link>
          }
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-3">
              <CardTitle>Your courses</CardTitle>
              <Link
                to="/instructor/courses"
                className="text-xs font-semibold text-primary underline-offset-4 hover:underline"
              >
                View all
              </Link>
            </CardHeader>
            <CardContent className="space-y-2">
              {courses.slice(0, 4).map((course) => {
                const index = courses.findIndex(
                  (item) => item.courseId === course.courseId,
                )
                const detail = detailQueries[index]?.data

                return (
                  <Link
                    key={course.courseId}
                    to={`/instructor/courses/${course.courseId}`}
                    className="flex items-center gap-3 rounded-xl border border-border bg-background px-3.5 py-3 transition-colors hover:border-primary/40"
                  >
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
                      <ChalkboardTeacher
                        className="size-5"
                        aria-hidden="true"
                      />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {course.title}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {courseLevelLabels[course.level]} ·{' '}
                        {pluralize(courseLessonCount(detail), 'lesson')}
                      </p>
                    </div>
                    <span className="text-sm font-bold text-foreground">
                      {formatPrice(course.price)}
                    </span>
                  </Link>
                )
              })}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-3">
              <CardTitle>Recent enrollments</CardTitle>
              <Link
                to="/instructor/students"
                className="text-xs font-semibold text-primary underline-offset-4 hover:underline"
              >
                View students
              </Link>
            </CardHeader>
            <CardContent>
              {enrollments.length === 0 ? (
                <p className="rounded-xl border border-dashed border-border bg-background px-4 py-8 text-center text-sm text-muted-foreground">
                  No enrollments yet. Students will appear here after they
                  enroll in one of your courses.
                </p>
              ) : (
                <ul className="space-y-2">
                  {enrollments.slice(0, 5).map((enrollment) => (
                    <EnrollmentRow
                      key={enrollment.id}
                      enrollment={enrollment}
                      course={courseMap.get(enrollment.courseId)}
                    />
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <Alert variant="warning" title="Current API limitations">
          Course, section, and lesson editing and deletion are supported from
          the course workspace. Enrollment lists still omit student names,
          emails, and profiles. Quiz authoring and results endpoints do not
          exist.
        </Alert>

        <Card>
          <CardHeader>
            <CardTitle>Analytics</CardTitle>
          </CardHeader>
          <CardContent>
            <Link
              to="/instructor/analytics"
              className={buttonStyles({ variant: 'outline', fullWidth: true })}
            >
              <ChartBar className="size-4" aria-hidden="true" />
              Open analytics
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
