import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  CaretDown,
  ChalkboardTeacher,
  GraduationCap,
  Info,
  UsersThree,
} from '@phosphor-icons/react'
import { Alert } from '@/components/ui/Alert'
import { Badge } from '@/components/ui/Badge'
import { Button, buttonStyles } from '@/components/ui/Button'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { Progress } from '@/components/ui/Progress'
import { Skeleton } from '@/components/ui/Skeleton'
import { ErrorState } from '@/components/feedback/ErrorState'
import { LessonTypeIcon } from '@/components/learning/LessonTypeIcon'
import { CourseThumbnail } from '@/features/catalog/components/CourseThumbnail'
import { useCourse } from '@/features/catalog/queries'
import {
  flattenCourseLessons,
  getProgressStats,
} from '@/features/learning/progress'
import { useMyEnrollments } from '@/features/learning/queries'
import { useEnroll } from '@/features/learning/useEnroll'
import { useAuth } from '@/contexts/AuthContext'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { isApiError } from '@/lib/errors'
import { formatDuration, formatPrice } from '@/lib/format'
import { useLocalLearningState } from '@/lib/localLearning'
import {
  courseLevelLabels,
  lessonTypeLabels,
  type CourseLessonSummary,
} from '@/types/api'
import { Roles } from '@/types/auth'

function LessonRow({ lesson }: { lesson: CourseLessonSummary }) {
  return (
    <li className="flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-muted/60">
      <LessonTypeIcon type={lesson.type} />

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-foreground">
          {lesson.title}
        </p>
        <p className="text-xs text-muted-foreground">
          {lessonTypeLabels[lesson.type] ?? 'Lesson'}
        </p>
      </div>

      {lesson.isFreePreview ? (
        <Badge variant="success">Preview</Badge>
      ) : null}

      <span className="shrink-0 text-xs text-muted-foreground">
        {formatDuration(lesson.durationSeconds)}
      </span>
    </li>
  )
}

export function CourseDetailPage() {
  const { courseId = '' } = useParams<{ courseId: string }>()
  const courseQuery = useCourse(courseId)
  const enrollmentsQuery = useMyEnrollments()
  const { user } = useAuth()
  const learningState = useLocalLearningState()
  const enrollMutation = useEnroll(courseId, courseQuery.data?.title)

  useDocumentTitle(courseQuery.data?.title ?? 'Course details')

  if (courseQuery.isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-4 w-full max-w-xl" />
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="space-y-6">
            <Skeleton className="h-64 w-full rounded-card" />
            <Skeleton className="h-80 w-full rounded-card" />
          </div>
          <Skeleton className="h-80 w-full rounded-card" />
        </div>
      </div>
    )
  }

  if (courseQuery.isError) {
    const notFound =
      isApiError(courseQuery.error) && courseQuery.error.status === 404

    if (notFound) {
      return (
        <EmptyState
          icon={
            <Info
              weight="duotone"
              className="size-7"
              aria-hidden="true"
            />
          }
          title="Course not found"
          description="This course may have been removed, or the link is incorrect."
          action={
            <Link to="/catalog" className={buttonStyles()}>
              Back to catalog
            </Link>
          }
        />
      )
    }

    return (
      <ErrorState
        title="Could not load this course"
        error={courseQuery.error}
        onRetry={() => void courseQuery.refetch()}
      />
    )
  }

  const course = courseQuery.data
  if (!course) return null

  const flatLessons = flattenCourseLessons(course)
  const totalLessons = flatLessons.length
  const totalDuration = flatLessons.reduce(
    (sum, item) => sum + item.lesson.durationSeconds,
    0,
  )

  const isAdmin = user?.roles.includes(Roles.Admin) ?? false
  const isOwner = user?.roles.includes(Roles.Instructor)
    ? course.instructorId === user?.id
    : false
  const canManage = isAdmin || isOwner

  const isEnrolled = (enrollmentsQuery.data ?? []).some(
    (enrollment) => enrollment.courseId === course.courseId,
  )

  const progress = user
    ? (learningState.progress[user.id]?.[course.courseId] ?? {})
    : {}

  const progressStats = getProgressStats(course, progress)

  return (
    <div className="animate-fade-up space-y-6">
      <Link
        to="/catalog"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to catalog
      </Link>

      <div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="primary">
            {courseLevelLabels[course.level] ?? 'Course'}
          </Badge>
          {course.price <= 0 ? (
            <Badge variant="success">Free</Badge>
          ) : null}
        </div>

        <h1 className="mt-3 max-w-3xl text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
          {course.title}
        </h1>

        <p className="mt-3 max-w-3xl text-sm text-muted-foreground sm:text-base">
          {course.description}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
        <div className="space-y-6">
          <Card className="overflow-hidden">
            <CourseThumbnail
              title={course.title}
              thumbnailUrl={course.thumbnailUrl}
              className="h-52 w-full sm:h-72"
            />
          </Card>

          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <CardTitle>Course curriculum</CardTitle>
                <div className="flex flex-wrap gap-1.5">
                  <Badge variant="neutral">
                    {course.sections.length} sections
                  </Badge>
                  <Badge variant="neutral">
                    {totalLessons} lessons
                  </Badge>
                  <Badge variant="neutral">
                    {formatDuration(totalDuration)}
                  </Badge>
                </div>
              </div>
            </CardHeader>

            <CardContent>
              {course.sections.length === 0 ? (
                <EmptyState
                  className="border-0 bg-transparent py-8"
                  icon={
                    <ChalkboardTeacher
                      weight="duotone"
                      className="size-7"
                      aria-hidden="true"
                    />
                  }
                  title="Curriculum not published yet"
                  description="The instructor has not added sections or lessons to this course."
                />
              ) : (
                <div>
                  {course.sections.map((section, sectionIndex) => {
                    const sectionDuration = section.lessons.reduce(
                      (sum, lesson) => sum + lesson.durationSeconds,
                      0,
                    )

                    return (
                      <details
                        key={`${section.title}-${sectionIndex}`}
                        open={sectionIndex === 0}
                        className="group border-b border-border last:border-0"
                      >
                        <summary className="flex cursor-pointer list-none items-center gap-3 py-4 [&::-webkit-details-marker]:hidden">
                          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-xs font-extrabold text-primary">
                            {sectionIndex + 1}
                          </span>

                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-bold text-foreground">
                              {section.title}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {section.lessons.length} lessons ·{' '}
                              {formatDuration(sectionDuration)}
                            </p>
                          </div>

                          <CaretDown
                            className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
                            aria-hidden="true"
                          />
                        </summary>

                        {section.lessons.length === 0 ? (
                          <p className="pb-4 pl-11 text-sm text-muted-foreground">
                            No lessons in this section yet.
                          </p>
                        ) : (
                          <ul className="space-y-1 pb-4">
                            {section.lessons.map((lesson, lessonIndex) => (
                              <LessonRow
                                key={`${lesson.title}-${lessonIndex}`}
                                lesson={lesson}
                              />
                            ))}
                          </ul>
                        )}
                      </details>
                    )
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <aside className="lg:sticky lg:top-24">
          <Card>
            <CardContent className="pt-5 sm:pt-6">
              <p className="text-3xl font-extrabold tracking-tight text-foreground">
                {formatPrice(course.price)}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {course.price > 0
                  ? 'One-time price · no payment gateway connected'
                  : 'Free course'}
              </p>

              <div className="mt-5">
                {canManage ? (
                  <Link
                    to={`/instructor/courses/${course.courseId}`}
                    className={buttonStyles({
                      fullWidth: true,
                      size: 'lg',
                    })}
                  >
                    <ChalkboardTeacher
                      className="size-4"
                      aria-hidden="true"
                    />
                    Open course workspace
                  </Link>
                ) : isEnrolled ? (
                  <Link
                    to={`/learn/${course.courseId}`}
                    className={buttonStyles({
                      fullWidth: true,
                      size: 'lg',
                    })}
                  >
                    Continue learning
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                ) : enrollmentsQuery.isLoading ? (
                  <Button size="lg" fullWidth isLoading>
                    Checking enrollment
                  </Button>
                ) : (
                  <Button
                    size="lg"
                    fullWidth
                    isLoading={enrollMutation.isPending}
                    onClick={() => enrollMutation.mutate()}
                    leftIcon={<GraduationCap className="size-5" />}
                  >
                    Enroll now
                  </Button>
                )}
              </div>

              {isEnrolled ? (
                <Progress
                  className="mt-5"
                  value={progressStats.completed}
                  max={progressStats.total}
                  label={`${progressStats.completed} of ${progressStats.total} lessons complete`}
                />
              ) : null}

              {!canManage && course.price > 0 ? (
                <Alert
                  variant="warning"
                  className="mt-5"
                  title="No payment gateway"
                >
                  The backend has no checkout endpoint. Enrolling records your
                  enrollment directly without a payment step.
                </Alert>
              ) : null}

              <dl className="mt-5 space-y-3 border-t border-border pt-5 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Level</dt>
                  <dd className="font-semibold text-foreground">
                    {courseLevelLabels[course.level] ?? '—'}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Sections</dt>
                  <dd className="font-semibold text-foreground">
                    {course.sections.length}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Lessons</dt>
                  <dd className="font-semibold text-foreground">
                    {totalLessons}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Total duration</dt>
                  <dd className="font-semibold text-foreground">
                    {formatDuration(totalDuration)}
                  </dd>
                </div>
              </dl>

              <p className="mt-5 flex items-start gap-2 text-xs text-muted-foreground">
                <UsersThree
                  className="mt-0.5 size-4 shrink-0"
                  aria-hidden="true"
                />
                Your enrollment is saved to your account across devices.
                Lesson progress is stored only in this browser.
              </p>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  )
}
