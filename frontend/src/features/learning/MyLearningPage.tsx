import { Link } from 'react-router-dom'
import { useQueries } from '@tanstack/react-query'
import {
  ArrowRight,
  BookOpen,
  GraduationCap,
  Info,
} from '@phosphor-icons/react'
import { coursesApi } from '@/api/endpoints/courses'
import { queryKeys } from '@/api/queryKeys'
import { Badge } from '@/components/ui/Badge'
import { buttonStyles } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { Progress } from '@/components/ui/Progress'
import { Skeleton } from '@/components/ui/Skeleton'
import { ErrorState } from '@/components/feedback/ErrorState'
import { PageHeader } from '@/components/layout/PageHeader'
import { CourseThumbnail } from '@/features/catalog/components/CourseThumbnail'
import { getProgressStats } from '@/features/learning/progress'
import { useMyEnrollments } from '@/features/learning/queries'
import { useAuth } from '@/contexts/AuthContext'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { formatDate } from '@/lib/format'
import {
  useLocalLearningState,
  type LocalLessonProgress,
} from '@/lib/localLearning'
import {
  courseLevelLabels,
  type Course,
  type MyEnrollment,
} from '@/types/api'

function EnrolledCourseCard({
  course,
  enrollment,
  progress,
}: {
  course: Course
  enrollment: MyEnrollment
  progress: Record<string, LocalLessonProgress>
}) {
  const stats = getProgressStats(course, progress)
  const complete = stats.total > 0 && stats.completed === stats.total

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-col sm:flex-row">
        <CourseThumbnail
          title={course.title}
          thumbnailUrl={course.thumbnailUrl}
          className="h-40 w-full sm:h-auto sm:w-56 sm:shrink-0 sm:self-stretch"
        />

        <div className="flex min-w-0 flex-1 flex-col p-5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="primary">
              {courseLevelLabels[course.level] ?? 'Course'}
            </Badge>
            {complete ? (
              <Badge variant="success">Completed</Badge>
            ) : (
              <Badge variant="neutral">{stats.percent}% complete</Badge>
            )}
          </div>

          <h2 className="mt-2 line-clamp-2 text-lg font-bold text-foreground">
            {course.title}
          </h2>

          <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
            {course.description}
          </p>

          <Progress
            className="mt-4 max-w-md"
            value={stats.completed}
            max={stats.total}
            label={`${stats.completed} of ${stats.total} lessons complete`}
          />

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Link
              to={`/learn/${course.courseId}`}
              className={buttonStyles({ size: 'sm' })}
            >
              {complete ? 'Review course' : 'Continue learning'}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>

            <Link
              to={`/catalog/${course.courseId}`}
              className={buttonStyles({ variant: 'ghost', size: 'sm' })}
            >
              Course details
            </Link>

            {enrollment.enrolledAtUtc ? (
              <span className="text-xs text-muted-foreground">
                Enrolled {formatDate(enrollment.enrolledAtUtc)}
              </span>
            ) : null}
          </div>
        </div>
      </div>
    </Card>
  )
}

function EnrolledCourseSkeleton() {
  return (
    <Card className="overflow-hidden">
      <div className="flex flex-col sm:flex-row">
        <Skeleton className="h-40 w-full rounded-none sm:h-auto sm:w-56" />
        <div className="flex-1 space-y-3 p-5">
          <Skeleton className="h-5 w-24 rounded-full" />
          <Skeleton className="h-6 w-3/4" />
          <Skeleton className="h-3.5 w-full" />
          <Skeleton className="h-2 w-2/3 rounded-full" />
        </div>
      </div>
    </Card>
  )
}

export function MyLearningPage() {
  useDocumentTitle('My learning')

  const { user } = useAuth()
  const learningState = useLocalLearningState()
  const enrollmentsQuery = useMyEnrollments()
  const enrollments = enrollmentsQuery.data ?? []

  const courseQueries = useQueries({
    queries: enrollments.map((enrollment) => ({
      queryKey: queryKeys.course(enrollment.courseId),
      queryFn: () => coursesApi.get(enrollment.courseId),
      staleTime: 30_000,
    })),
  })

  const isLoadingCourses = courseQueries.some((query) => query.isLoading)

  const header = (
    <PageHeader
      eyebrow="Learning"
      title="My learning"
      description="Your enrolled courses, progress, and next lessons."
      actions={
        <Link
          to="/catalog"
          className={buttonStyles({ variant: 'outline', size: 'sm' })}
        >
          <BookOpen className="size-4" aria-hidden="true" />
          Browse catalog
        </Link>
      }
    />
  )

  const progressNote = (
    <p className="flex items-start gap-2 text-xs text-muted-foreground">
      <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      Lesson progress is still stored in this browser. Completion and
      certificates require backend endpoints that do not exist yet.
    </p>
  )

  if (enrollmentsQuery.isLoading) {
    return (
      <div className="space-y-6">
        {header}
        <div className="space-y-4" aria-label="Loading your courses">
          <EnrolledCourseSkeleton />
          <EnrolledCourseSkeleton />
        </div>
      </div>
    )
  }

  if (enrollmentsQuery.isError) {
    return (
      <div className="space-y-6">
        {header}
        <ErrorState
          title="Could not load your enrollments"
          error={enrollmentsQuery.error}
          onRetry={() => void enrollmentsQuery.refetch()}
        />
      </div>
    )
  }

  if (enrollments.length === 0) {
    return (
      <div className="space-y-6">
        {header}

        <EmptyState
          icon={
            <GraduationCap
              weight="duotone"
              className="size-7"
              aria-hidden="true"
            />
          }
          title="You have not enrolled in a course yet"
          description="Browse the catalog and enroll in your first course to start learning."
          action={
            <Link to="/catalog" className={buttonStyles()}>
              Browse the catalog
            </Link>
          }
        />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {header}

      {isLoadingCourses ? (
        <div className="space-y-4" aria-label="Loading your courses">
          {enrollments.map((enrollment) => (
            <EnrolledCourseSkeleton key={enrollment.id} />
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {enrollments.map((enrollment, index) => {
            const query = courseQueries[index]
            const course = query.data

            if (query.isLoading) {
              return <EnrolledCourseSkeleton key={enrollment.id} />
            }

            if (query.isError || !course) {
              return (
                <Card key={enrollment.id}>
                  <CardContent className="pt-5 sm:pt-6">
                    <ErrorState
                      className="border-0 bg-transparent py-6"
                      title="Could not load this course"
                      error={query.error}
                      onRetry={() => void query.refetch()}
                    />
                  </CardContent>
                </Card>
              )
            }

            const progress = user
              ? (learningState.progress[user.id]?.[course.courseId] ?? {})
              : {}

            return (
              <EnrolledCourseCard
                key={enrollment.id}
                course={course}
                enrollment={enrollment}
                progress={progress}
              />
            )
          })}
        </div>
      )}

      {progressNote}
    </div>
  )
}
