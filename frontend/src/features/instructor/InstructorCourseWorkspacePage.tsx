import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  ArrowLeft,
  ChalkboardTeacher,
  Exam,
  Info,
  PencilSimple,
  Trash,
  WarningCircle,
} from '@phosphor-icons/react'
import { coursesApi } from '@/api/endpoints/courses'
import { queryKeys } from '@/api/queryKeys'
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
import { Skeleton } from '@/components/ui/Skeleton'
import { ErrorState } from '@/components/feedback/ErrorState'
import { PageHeader } from '@/components/layout/PageHeader'
import { CourseThumbnail } from '@/features/catalog/components/CourseThumbnail'
import { useCourse } from '@/features/catalog/queries'
import { AddSectionForm } from '@/features/instructor/components/AddSectionForm'
import { EditCourseForm } from '@/features/instructor/components/EditCourseForm'
import { SectionCard } from '@/features/instructor/components/SectionCard'
import { useSections } from '@/features/instructor/queries'
import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/contexts/ToastContext'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { getErrorMessage, isApiError } from '@/lib/errors'
import { formatPrice, pluralize } from '@/lib/format'
import { courseLevelLabels, courseStatusLabels } from '@/types/api'
import { Roles } from '@/types/auth'

export function InstructorCourseWorkspacePage() {
  const { courseId = '' } = useParams<{ courseId: string }>()
  const courseQuery = useCourse(courseId)
  const sectionsQuery = useSections(courseId)
  const { user } = useAuth()
  const { toast } = useToast()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [editingCourse, setEditingCourse] = useState(false)
  const [confirmCourseDelete, setConfirmCourseDelete] = useState(false)

  const isAdmin = user?.roles.includes(Roles.Admin) ?? false

  const deleteCourseMutation = useMutation({
    mutationFn: () => coursesApi.remove(courseId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.courses })
      queryClient.removeQueries({ queryKey: queryKeys.course(courseId) })
      toast({ variant: 'success', title: 'Course deleted' })
      navigate(isAdmin ? '/admin/courses' : '/instructor/courses')
    },
    onError: (error) =>
      toast({
        variant: 'error',
        title: 'Could not delete the course',
        description: getErrorMessage(error),
      }),
  })

  useDocumentTitle(
    courseQuery.data ? `Workspace: ${courseQuery.data.title}` : 'Course workspace',
  )

  if (courseQuery.isLoading) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-9 w-2/3" />
        <Skeleton className="h-48 w-full rounded-card" />
        <Skeleton className="h-72 w-full rounded-card" />
      </div>
    )
  }

  if (courseQuery.isError) {
    if (isApiError(courseQuery.error) && courseQuery.error.status === 404) {
      return (
        <EmptyState
          icon={
            <ChalkboardTeacher
              weight="duotone"
              className="size-7"
              aria-hidden="true"
            />
          }
          title="Course not found"
          description="This course may have been removed or the link is incorrect."
          action={
            <Link to="/instructor/courses" className={buttonStyles()}>
              Back to my courses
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
  if (!course || !user) return null

  const isOwner = course.instructorId === user.id

  if (!isOwner && !isAdmin) {
    return (
      <EmptyState
        icon={
          <WarningCircle
            weight="duotone"
            className="size-7"
            aria-hidden="true"
          />
        }
        title="You do not own this course"
        description="Only the course owner or an administrator can open this workspace."
        action={
          <Link to="/instructor/courses" className={buttonStyles()}>
            Back to my courses
          </Link>
        }
      />
    )
  }

  const canEdit = isOwner || isAdmin
  const canCreate = isOwner
  const sections = sectionsQuery.data ?? []
  const nextOrder =
    sections.reduce((max, section) => Math.max(max, section.order), 0) + 1
  const totalLessons = sections.reduce(
    (sum, section) => sum + section.lessons.length,
    0,
  )

  return (
    <div className="space-y-6">
      <Link
        to="/instructor/courses"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to my courses
      </Link>

      <PageHeader
        eyebrow="Course workspace"
        title={course.title}
        description="Edit course details, manage sections and lessons, and upload video media."
        actions={
          <>
            {canEdit ? (
              <Button
                variant={editingCourse ? 'secondary' : 'outline'}
                size="sm"
                onClick={() => setEditingCourse((value) => !value)}
                leftIcon={<PencilSimple className="size-4" />}
              >
                {editingCourse ? 'Close editor' : 'Edit details'}
              </Button>
            ) : null}
            <Link
              to={`/learn/${course.courseId}`}
              className={buttonStyles({ size: 'sm' })}
            >
              Preview course
            </Link>
            <Link
              to={`/catalog/${course.courseId}`}
              className={buttonStyles({ variant: 'outline', size: 'sm' })}
            >
              Public page
            </Link>
            {canEdit ? (
              <Button
                variant={confirmCourseDelete ? 'secondary' : 'danger'}
                size="sm"
                onClick={() => setConfirmCourseDelete((value) => !value)}
                leftIcon={<Trash className="size-4" />}
              >
                Delete
              </Button>
            ) : null}
          </>
        }
      />

      {editingCourse ? (
        <Card>
          <CardHeader>
            <CardTitle>Edit course details</CardTitle>
          </CardHeader>
          <CardContent>
            <EditCourseForm
              course={course}
              onSaved={() => setEditingCourse(false)}
              onCancel={() => setEditingCourse(false)}
            />
          </CardContent>
        </Card>
      ) : null}

      {confirmCourseDelete ? (
        <Alert variant="error" title="Delete this course?">
          <div className="space-y-3">
            <p>
              This removes the course, every section, and every lesson in it.
              The action cannot be undone.
            </p>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="danger"
                size="sm"
                isLoading={deleteCourseMutation.isPending}
                onClick={() => deleteCourseMutation.mutate()}
              >
                Delete course
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setConfirmCourseDelete(false)}
              >
                Cancel
              </Button>
            </div>
          </div>
        </Alert>
      ) : null}

      <Card className="overflow-hidden">
        <div className="flex flex-col sm:flex-row">
          <CourseThumbnail
            title={course.title}
            thumbnailUrl={course.thumbnailUrl}
            className="h-40 w-full sm:h-auto sm:w-64 sm:shrink-0"
          />

          <CardContent className="flex min-w-0 flex-1 flex-col p-5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="primary">
                {courseLevelLabels[course.level] ?? 'Course'}
              </Badge>
              <Badge variant="neutral">
                {courseStatusLabels[course.status] ?? 'Draft'}
              </Badge>
              <Badge variant="neutral">{formatPrice(course.price)}</Badge>
              <Badge variant="neutral">
                {pluralize(sections.length, 'section')}
              </Badge>
              <Badge variant="neutral">
                {pluralize(totalLessons, 'lesson')}
              </Badge>
            </div>

            <p className="mt-3 line-clamp-3 text-sm text-muted-foreground">
              {course.description}
            </p>

            <dl className="mt-4 grid gap-2 text-xs sm:grid-cols-3">
              <div>
                <dt className="font-semibold text-muted-foreground">Slug</dt>
                <dd className="mt-0.5 font-mono break-all text-foreground">
                  {course.slug}
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-muted-foreground">
                  Course ID
                </dt>
                <dd className="mt-0.5 font-mono break-all text-foreground">
                  {course.courseId}
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-muted-foreground">
                  Category ID
                </dt>
                <dd className="mt-0.5 font-mono break-all text-foreground">
                  {course.categoryId}
                </dd>
              </div>
            </dl>
          </CardContent>
        </div>
      </Card>

      <Alert variant="info" title="Editing is now supported">
        Only the course owner can add new sections and lessons. Owners and
        administrators can edit or delete existing curriculum; deleting a
        course or section also removes the records beneath it.
      </Alert>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Curriculum</CardTitle>
            </CardHeader>
            <CardContent>
              {sectionsQuery.isLoading ? (
                <div className="space-y-3">
                  <Skeleton className="h-24 w-full rounded-card" />
                  <Skeleton className="h-24 w-full rounded-card" />
                </div>
              ) : sectionsQuery.isError ? (
                <ErrorState
                  title="Could not load sections"
                  error={sectionsQuery.error}
                  onRetry={() => void sectionsQuery.refetch()}
                />
              ) : sections.length === 0 ? (
                <EmptyState
                  className="border-0 bg-transparent py-8"
                  icon={
                    <ChalkboardTeacher
                      weight="duotone"
                      className="size-7"
                      aria-hidden="true"
                    />
                  }
                  title="No sections yet"
                  description="Add the first section to start building the curriculum."
                />
              ) : (
                <div className="space-y-3">
                  {sections.map((section) => (
                    <SectionCard
                      key={section.id}
                      section={section}
                      courseId={course.courseId}
                      canEdit={canEdit}
                      canCreate={canCreate}
                    />
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {canCreate ? (
            <Card>
              <CardHeader>
                <CardTitle>Add a section</CardTitle>
              </CardHeader>
              <CardContent>
                <AddSectionForm
                  courseId={course.courseId}
                  nextOrder={nextOrder}
                />
              </CardContent>
            </Card>
          ) : null}
        </div>

        <aside className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Editing notes</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2.5">
                {[
                  'Course, section, and lesson updates save in place.',
                  'Deleting a course or section removes the records beneath it.',
                  'No reorder endpoint; update the order field on each record.',
                  'No quiz, question, attempt, or result endpoints.',
                ].map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2 text-xs text-muted-foreground"
                  >
                    <WarningCircle
                      weight="fill"
                      className="mt-0.5 size-4 shrink-0 text-accent"
                      aria-hidden="true"
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Quiz builder</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent-soft-foreground">
                  <Exam className="size-5" aria-hidden="true" />
                </span>
                <p className="text-xs text-muted-foreground">
                  Quiz lessons exist as an enum value only. There are no quiz
                  authoring, question, attempt, or grading APIs to build
                  against.
                </p>
              </div>
            </CardContent>
          </Card>

          <p className="flex items-start gap-2 text-xs text-muted-foreground">
            <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            Uploaded videos are streamed from the API media endpoint. Open the
            course learn page to preview them as an instructor or administrator.
          </p>
        </aside>
      </div>
    </div>
  )
}
