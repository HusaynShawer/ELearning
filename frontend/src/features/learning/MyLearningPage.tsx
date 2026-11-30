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
import { Alert } from '@/components/ui/Alert'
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
} from '@/types/api'

function EnrolledCourseCard({
  course,
  enrolledAt,
  progress,
}: {
  course: Course
  enrolledAt: string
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

            <span className="text-xs text-muted-foreground">
              Enrolled {formatDate(enrolledAt)}
            </span>
          </div>
        </div>
      </div>
    </Card>
  )
}

export function MyLearningPage() {
  useDocumentTitle('My learning')

  const { user } = useAuth()
  const learningState = useLocalLearningState()

  const enrollments = user
    ? (learningState.enrollments[user.id] ?? [])
    : []

  const courseQueries = useQueries({
    queries: enrollments.map((enrollment) => ({
      queryKey: queryKeys.course(enrollment.courseId),
      queryFn: () => coursesApi.get(enrollment.courseId),
      staleTime: 30_000,
    })),
  })

  const isLoading = courseQueries.some((query) => query.isLoading)

  if (enrollments.length === 0) {
    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow="Learning"
          title="My learning"
          description="Your enrolled courses, progress, and next lessons."
        />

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

        <Alert variant="info" title="How enrollment is tracked">
          The backend does not expose a “my enrollments” endpoint yet, so
          enrollments are stored in this browser. Enrolling on another device
          will not appear here.
        </Alert>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Learning"
        title="My learning"
        description="Continue where you left off. Progress is stored in this browser."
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

      <Alert variant="info" title="Local enrollment tracking">
        The backend has no endpoint to list your enrollments or read lesson
        progress yet. This page combines the enrollment records saved in this
        browser with live course data from the API.
      </Alert>

      {isLoading ? (
        <div className="space-y-4" aria-label="Loading your courses">
          {enrollments.map((enrollment) => (
            <Card key={enrollment.courseId} className="overflow-hidden">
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
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {enrollments.map((enrollment, index) => {
            const query = courseQueries[index]
            const course = query.data

            if (query.isLoading) {
              return (
                <Card
                  key={enrollment.courseId}
                  className="overflow-hidden"
                >
                  <div className="flex flex-col sm:flex-row">
                    <Skeleton className="h-40 w-full rounded-none sm:h-auto sm:w-56" />
                    <div className="flex-1 space-y-3 p-5">
                      <Skeleton className="h-5 w-24 rounded-full" />
                      <Skeleton className="h-6 w-3/4" />
                      <Skeleton className="h-3.5 w-full" />
                    </div>
                  </div>
                </Card>
              )
            }

            if (query.isError || !course) {
              return (
                <Card key={enrollment.courseId}>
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
                key={enrollment.courseId}
                course={course}
                enrolledAt={enrollment.enrolledAt}
                progress={progress}
              />
            )
          })}
        </div>
      )}

      <p className="flex items-start gap-2 text-xs text-muted-foreground">
        <Info
          className="mt-0.5 size-4 shrink-0"
          aria-hidden="true"
        />
        Progress tracking, completion, and certificates require backend
        endpoints that do not exist yet. The lesson player saves completion
        locally so the experience remains usable.
      </p>
    </div>
  )
}
