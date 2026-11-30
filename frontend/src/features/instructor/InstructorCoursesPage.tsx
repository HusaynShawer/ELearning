import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Books,
  MagnifyingGlass,
  Plus,
  X,
} from '@phosphor-icons/react'
import { Alert } from '@/components/ui/Alert'
import { Badge } from '@/components/ui/Badge'
import { buttonStyles } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { Input } from '@/components/ui/Input'
import { Skeleton } from '@/components/ui/Skeleton'
import { ErrorState } from '@/components/feedback/ErrorState'
import { PageHeader } from '@/components/layout/PageHeader'
import { CourseThumbnail } from '@/features/catalog/components/CourseThumbnail'
import {
  useCourseDetails,
  useOwnCourses,
} from '@/features/instructor/queries'
import { useDebounce } from '@/hooks/useDebounce'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { formatPrice, pluralize } from '@/lib/format'
import { courseLevelLabels } from '@/types/api'

export function InstructorCoursesPage() {
  useDocumentTitle('My courses')

  const coursesQuery = useOwnCourses()
  const detailQueries = useCourseDetails(coursesQuery.courses)
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search, 250)

  const filtered = useMemo(() => {
    const term = debouncedSearch.trim().toLowerCase()
    if (!term) return coursesQuery.courses

    return coursesQuery.courses.filter((course) =>
      `${course.title} ${course.description}`.toLowerCase().includes(term),
    )
  }, [coursesQuery.courses, debouncedSearch])

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Instructor"
        title="My courses"
        description="Open a course workspace to add sections, lessons, and media."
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

      <Alert variant="warning" title="Editing is limited by the API">
        The backend exposes course creation, section creation, lesson creation,
        and video upload only. There are no update or delete endpoints for
        courses, sections, or lessons yet.
      </Alert>

      <div className="max-w-md">
        <Input
          aria-label="Search your courses"
          placeholder="Search your courses"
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

      {coursesQuery.isLoading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-80 rounded-card" />
          ))}
        </div>
      ) : coursesQuery.isError ? (
        <ErrorState
          title="Could not load your courses"
          error={coursesQuery.error}
          onRetry={() => void coursesQuery.refetch()}
        />
      ) : coursesQuery.courses.length === 0 ? (
        <EmptyState
          icon={
            <Books weight="duotone" className="size-7" aria-hidden="true" />
          }
          title="No courses yet"
          description="Create a course shell, then build its curriculum from the workspace."
          action={
            <Link to="/instructor/courses/new" className={buttonStyles()}>
              Create your first course
            </Link>
          }
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={
            <MagnifyingGlass
              weight="duotone"
              className="size-7"
              aria-hidden="true"
            />
          }
          title="No courses match your search"
          description="Try a different title or description."
          action={
            <button
              type="button"
              onClick={() => setSearch('')}
              className={buttonStyles({ variant: 'outline' })}
            >
              Clear search
            </button>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((course) => {
            const index = coursesQuery.courses.findIndex(
              (item) => item.courseId === course.courseId,
            )
            const detail = detailQueries[index]?.data
            const lessons =
              detail?.sections.reduce(
                (sum, section) => sum + section.lessons.length,
                0,
              ) ?? 0

            return (
              <Card key={course.courseId} className="overflow-hidden">
                <CourseThumbnail
                  title={course.title}
                  thumbnailUrl={course.thumbnailUrl}
                  className="h-36 w-full"
                />

                <CardContent className="pt-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="primary">
                      {courseLevelLabels[course.level] ?? 'Course'}
                    </Badge>
                    <Badge variant="neutral">
                      {formatPrice(course.price)}
                    </Badge>
                  </div>

                  <h2 className="mt-2 line-clamp-2 text-lg font-bold text-foreground">
                    {course.title}
                  </h2>
                  <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                    {course.description}
                  </p>

                  <p className="mt-3 text-xs font-medium text-muted-foreground">
                    {pluralize(detail?.sections.length ?? 0, 'section')} ·{' '}
                    {pluralize(lessons, 'lesson')}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <Link
                      to={`/instructor/courses/${course.courseId}`}
                      className={buttonStyles({ size: 'sm' })}
                    >
                      Open workspace
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </Link>
                    <Link
                      to={`/catalog/${course.courseId}`}
                      className={buttonStyles({
                        variant: 'outline',
                        size: 'sm',
                      })}
                    >
                      Public page
                    </Link>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
