import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  ChalkboardTeacher,
  Circle,
  Info,
  LockSimple,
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
import { LessonContent } from '@/features/learning/LessonContent'
import { useLearningCourse } from '@/features/learning/queries'
import {
  flattenCourseLessons,
  getProgressStats,
  lessonKey,
} from '@/features/learning/progress'
import { useEnroll } from '@/features/learning/useEnroll'
import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/contexts/ToastContext'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { cn } from '@/lib/cn'
import { formatDuration, formatPrice } from '@/lib/format'
import {
  localLearningStore,
  useLocalLearningState,
} from '@/lib/localLearning'
import {
  courseLevelLabels,
  lessonTypeLabels,
} from '@/types/api'
import { Roles } from '@/types/auth'

export function LearnPage() {
  const { courseId = '' } = useParams<{ courseId: string }>()
  const courseQuery = useLearningCourse(courseId)
  const { user } = useAuth()
  const { toast } = useToast()
  const learningState = useLocalLearningState()
  const enrollMutation = useEnroll(courseId, courseQuery.data?.course.title)
  const [activeKey, setActiveKey] = useState<string | null>(null)

  useDocumentTitle(
    courseQuery.data
      ? `Learn: ${courseQuery.data.course.title}`
      : 'Learning',
  )

  if (courseQuery.isLoading) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-9 w-2/3" />
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <Skeleton className="h-96 w-full rounded-card" />
          <Skeleton className="h-96 w-full rounded-card" />
        </div>
      </div>
    )
  }

  if (courseQuery.isError) {
    return (
      <ErrorState
        title="Could not load this course"
        error={courseQuery.error}
        onRetry={() => void courseQuery.refetch()}
      />
    )
  }

  const course = courseQuery.data?.course
  const hasFullContent = courseQuery.data?.hasFullContent ?? false

  if (!course || !user) return null

  const enrolledCourseId = course.courseId
  const isAdmin = user.roles.includes(Roles.Admin)
  const isOwner =
    user.roles.includes(Roles.Instructor) &&
    course.instructorId === user.id
  const canManage = isAdmin || isOwner

  const isEnrolled = (learningState.enrollments[user.id] ?? []).some(
    (enrollment) => enrollment.courseId === course.courseId,
  )

  const hasAccess = isEnrolled || canManage || hasFullContent

  if (!hasAccess) {
    return (
      <div className="animate-fade-up space-y-6">
        <Link
          to="/my-learning"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to my learning
        </Link>

        <Card>
          <CardContent className="pt-5 sm:pt-6">
            <EmptyState
              className="border-0 bg-transparent py-8"
              icon={
                <LockSimple
                  weight="duotone"
                  className="size-7"
                  aria-hidden="true"
                />
              }
              title="Enroll to start learning"
              description={`Enroll in “${course.title}” to open its lessons and track your progress.`}
              action={
                <div className="flex flex-col items-center gap-2 sm:flex-row">
                  <Button
                    size="lg"
                    isLoading={enrollMutation.isPending}
                    onClick={() => enrollMutation.mutate()}
                  >
                    Enroll now
                    {course.price > 0
                      ? ` · ${formatPrice(course.price)}`
                      : ''}
                  </Button>

                  <Link
                    to={`/catalog/${course.courseId}`}
                    className={buttonStyles({
                      variant: 'outline',
                      size: 'lg',
                    })}
                  >
                    View course details
                  </Link>
                </div>
              }
            />
          </CardContent>
        </Card>

        <Alert variant="info" title="Already enrolled on another device?">
          The backend does not expose an enrollment status endpoint, so this
          browser cannot detect an existing enrollment. You can continue on
          this device without creating another backend enrollment.
          <div className="mt-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                localLearningStore.enroll(user.id, course.courseId)
                toast({
                  variant: 'info',
                  title: 'Learning access enabled',
                  description:
                    'This course is now available in this browser.',
                })
              }}
            >
              Continue on this device
            </Button>
          </div>
        </Alert>
      </div>
    )
  }

  const lessons = flattenCourseLessons(course)

  if (lessons.length === 0) {
    return (
      <div className="space-y-6">
        <Link
          to="/my-learning"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to my learning
        </Link>

        <EmptyState
          icon={
            <ChalkboardTeacher
              weight="duotone"
              className="size-7"
              aria-hidden="true"
            />
          }
          title="No lessons yet"
          description="This course does not have any lessons. Check back after the instructor adds content."
          action={
            <Link
              to={`/catalog/${course.courseId}`}
              className={buttonStyles({ variant: 'outline' })}
            >
              Course details
            </Link>
          }
        />
      </div>
    )
  }

  const progress = learningState.progress[user.id]?.[course.courseId] ?? {}
  const stats = getProgressStats(course, progress)

  const activeLesson =
    lessons.find((lesson) => lesson.key === activeKey) ??
    lessons.find((lesson) => !progress[lesson.key]?.completed) ??
    lessons[0]

  const activeIndex = lessons.findIndex(
    (lesson) => lesson.key === activeLesson.key,
  )
  const isComplete = progress[activeLesson.key]?.completed ?? false

  function toggleComplete() {
    if (!user) return

    localLearningStore.setLessonComplete(
      user.id,
      enrolledCourseId,
      activeLesson.key,
      !isComplete,
    )
  }

  return (
    <div className="animate-fade-up space-y-5">
      <Link
        to="/my-learning"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to my learning
      </Link>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="primary">
              {courseLevelLabels[course.level] ?? 'Course'}
            </Badge>
            {canManage && !isEnrolled ? (
              <Badge variant="accent">Staff preview</Badge>
            ) : null}
          </div>

          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            {course.title}
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            {stats.completed} of {stats.total} lessons complete
          </p>
        </div>

        <Progress
          className="w-full sm:max-w-64"
          value={stats.completed}
          max={stats.total}
          label="Course progress"
        />
      </div>

      {!hasFullContent ? (
        <Alert variant="info" title="Lesson media needs enrollment confirmation">
          The backend only exposes lesson content after an instructor marks
          your enrollment as Completed. You can still mark lessons complete in
          this browser while you wait. Use “Refresh access” after your
          instructor confirms enrollment.
          <div className="mt-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => void courseQuery.refetch()}
              isLoading={courseQuery.isFetching}
            >
              Refresh access
            </Button>
          </div>
        </Alert>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
        <div className="space-y-4">
          <Card>
            <CardHeader className="border-b border-border">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-muted-foreground">
                <LessonTypeIcon
                  type={activeLesson.lesson.type}
                  className="size-4"
                />
                <span>
                  {lessonTypeLabels[activeLesson.lesson.type] ?? 'Lesson'}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {formatDuration(activeLesson.lesson.durationSeconds)}
                </span>
                {activeLesson.lesson.isFreePreview ? (
                  <Badge variant="success">Free preview</Badge>
                ) : null}
              </div>

              <h2 className="mt-2 text-xl font-extrabold text-foreground">
                {activeLesson.lesson.title}
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {activeLesson.sectionTitle}
              </p>
            </CardHeader>

            <CardContent className="pt-5 sm:pt-6">
              <LessonContent
                lesson={activeLesson.lesson}
                locked={!hasFullContent}
              />

              <div className="mt-6 flex flex-col gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
                <Button
                  variant={isComplete ? 'outline' : 'primary'}
                  onClick={toggleComplete}
                  leftIcon={
                    isComplete ? (
                      <CheckCircle
                        weight="fill"
                        className="size-5 text-success"
                      />
                    ) : (
                      <Circle className="size-5" />
                    )
                  }
                >
                  {isComplete
                    ? 'Completed — mark incomplete'
                    : 'Mark lesson complete'}
                </Button>

                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={activeIndex <= 0}
                    onClick={() =>
                      setActiveKey(lessons[activeIndex - 1]?.key ?? null)
                    }
                    leftIcon={<ArrowLeft className="size-4" />}
                  >
                    Previous
                  </Button>

                  <Button
                    variant="outline"
                    size="sm"
                    disabled={activeIndex >= lessons.length - 1}
                    onClick={() =>
                      setActiveKey(lessons[activeIndex + 1]?.key ?? null)
                    }
                    rightIcon={<ArrowRight className="size-4" />}
                  >
                    Next
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <p className="flex items-start gap-2 text-xs text-muted-foreground">
            <Info
              className="mt-0.5 size-4 shrink-0"
              aria-hidden="true"
            />
            Lesson completion is saved in this browser. The backend does not
            expose lesson progress endpoints yet. When content is available,
            videos uploaded to local storage still cannot be streamed because
            the API has no static file or streaming endpoint.
          </p>
        </div>

        <aside className="lg:sticky lg:top-24">
          <Card>
            <CardHeader>
              <CardTitle>Curriculum</CardTitle>
              <Progress
                className="mt-3"
                value={stats.completed}
                max={stats.total}
                label={`${stats.completed} of ${stats.total}`}
              />
            </CardHeader>

            <CardContent className="max-h-[60vh] overflow-y-auto px-3 pb-3 sm:px-3">
              {course.sections.map((section, sectionIndex) => (
                <div
                  key={`${section.title}-${sectionIndex}`}
                  className="mb-4 last:mb-0"
                >
                  <p className="px-2 py-1.5 text-[11px] font-bold tracking-wide text-muted-foreground uppercase">
                    {sectionIndex + 1}. {section.title}
                  </p>

                  <ul className="space-y-1">
                    {section.lessons.map((lesson, lessonIndex) => {
                      const key = lessonKey(sectionIndex, lessonIndex)
                      const isActive = key === activeLesson.key
                      const isDone = progress[key]?.completed ?? false

                      return (
                        <li key={key}>
                          <button
                            type="button"
                            onClick={() => setActiveKey(key)}
                            aria-current={isActive ? 'step' : undefined}
                            className={cn(
                              'flex w-full items-start gap-2.5 rounded-lg px-2 py-2 text-left transition-colors',
                              isActive
                                ? 'bg-primary-soft text-primary-soft-foreground'
                                : 'hover:bg-muted',
                            )}
                          >
                            {isDone ? (
                              <CheckCircle
                                weight="fill"
                                className="mt-0.5 size-4 shrink-0 text-success"
                                aria-hidden="true"
                              />
                            ) : (
                              <Circle
                                className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                                aria-hidden="true"
                              />
                            )}

                            <span className="min-w-0 flex-1">
                              <span
                                className={cn(
                                  'block text-sm',
                                  isActive
                                    ? 'font-bold'
                                    : 'font-medium',
                                  isDone &&
                                    !isActive &&
                                    'text-muted-foreground line-through',
                                )}
                              >
                                {lesson.title}
                              </span>
                              <span className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                                <LessonTypeIcon
                                  type={lesson.type}
                                  className="size-3.5"
                                />
                                {lessonTypeLabels[lesson.type]} ·{' '}
                                {formatDuration(lesson.durationSeconds)}
                              </span>
                            </span>
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                </div>
              ))}
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  )
}
