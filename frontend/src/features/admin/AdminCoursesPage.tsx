import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ChalkboardTeacher,
  MagnifyingGlass,
  Plus,
  X,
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
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Skeleton } from '@/components/ui/Skeleton'
import { ErrorState } from '@/components/feedback/ErrorState'
import { PageHeader } from '@/components/layout/PageHeader'
import { useAdminCategories } from '@/features/admin/queries'
import { useCourses } from '@/features/catalog/queries'
import { useCourseDetails } from '@/features/instructor/queries'
import { useDebounce } from '@/hooks/useDebounce'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { formatPrice, pluralize } from '@/lib/format'
import { courseLevelLabels } from '@/types/api'

export function AdminCoursesPage() {
  useDocumentTitle('Courses')

  const coursesQuery = useCourses()
  const categoriesQuery = useAdminCategories()
  const detailQueries = useCourseDetails(coursesQuery.data ?? [])
  const [search, setSearch] = useState('')
  const [levelFilter, setLevelFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const debouncedSearch = useDebounce(search, 250)

  const courses = coursesQuery.data ?? []
  const categories = categoriesQuery.data ?? []

  const categoryMap = useMemo(
    () => new Map(categories.map((category) => [category.id, category.name])),
    [categories],
  )

  const detailMap = useMemo(
    () =>
      new Map(
        courses.map((course, index) => [
          course.courseId,
          detailQueries[index]?.data,
        ]),
      ),
    [courses, detailQueries],
  )

  const filtered = useMemo(() => {
    const term = debouncedSearch.trim().toLowerCase()

    return courses.filter((course) => {
      if (levelFilter !== 'all' && course.level !== Number(levelFilter)) {
        return false
      }

      if (
        categoryFilter !== 'all' &&
        course.categoryId !== categoryFilter
      ) {
        return false
      }

      if (!term) return true

      return `${course.title} ${course.description}`
        .toLowerCase()
        .includes(term)
    })
  }, [courses, levelFilter, categoryFilter, debouncedSearch])

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin"
        title="Courses"
        description="Every course on the platform. Creation is supported; editing and deletion are not."
        actions={
          <Link
            to="/admin/courses/new"
            className={buttonStyles({ size: 'sm' })}
          >
            <Plus className="size-4" aria-hidden="true" />
            Create course
          </Link>
        }
      />

      <Alert variant="warning" title="Course administration is limited">
        The API has no course update or delete endpoint, no publish/unpublish
        action, and no course status field in responses. Administrators can
        create courses and inspect existing ones.
      </Alert>

      <Card>
        <CardHeader>
          <CardTitle>All courses</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 md:grid-cols-3">
            <Input
              aria-label="Search courses"
              placeholder="Search by title or description"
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
              aria-label="Filter by level"
              value={levelFilter}
              onChange={(event) => setLevelFilter(event.target.value)}
            >
              <option value="all">All levels</option>
              {Object.entries(courseLevelLabels).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>

            <Select
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
              disabled={categoriesQuery.isLoading}
            >
              <option value="all">All categories</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </Select>
          </div>

          {coursesQuery.isLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-16 w-full rounded-xl" />
              <Skeleton className="h-16 w-full rounded-xl" />
              <Skeleton className="h-16 w-full rounded-xl" />
            </div>
          ) : coursesQuery.isError ? (
            <ErrorState
              title="Could not load courses"
              error={coursesQuery.error}
              onRetry={() => void coursesQuery.refetch()}
            />
          ) : courses.length === 0 ? (
            <EmptyState
              className="border-0 bg-transparent py-8"
              icon={
                <ChalkboardTeacher
                  weight="duotone"
                  className="size-7"
                  aria-hidden="true"
                />
              }
              title="No courses yet"
              description="Create the first course to populate the catalog."
              action={
                <Link to="/admin/courses/new" className={buttonStyles()}>
                  Create course
                </Link>
              }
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
              title="No courses match your filters"
              description="Try a different search term, level, or category."
            />
          ) : (
            <div className="-mx-5 overflow-x-auto sm:mx-0">
              <table className="w-full min-w-[52rem] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border text-xs font-bold tracking-wide text-muted-foreground uppercase">
                    <th scope="col" className="px-3 py-2">
                      Course
                    </th>
                    <th scope="col" className="px-3 py-2">
                      Level
                    </th>
                    <th scope="col" className="px-3 py-2">
                      Category
                    </th>
                    <th scope="col" className="px-3 py-2">
                      Curriculum
                    </th>
                    <th scope="col" className="px-3 py-2">
                      Price
                    </th>
                    <th scope="col" className="px-3 py-2">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((course) => {
                    const detail = detailMap.get(course.courseId)
                    const lessons =
                      detail?.sections.reduce(
                        (sum, section) => sum + section.lessons.length,
                        0,
                      ) ?? 0

                    return (
                      <tr
                        key={course.courseId}
                        className="border-b border-border last:border-0"
                      >
                        <td className="max-w-xs px-3 py-3">
                          <p className="truncate font-semibold text-foreground">
                            {course.title}
                          </p>
                          <p className="mt-0.5 truncate font-mono text-xs text-muted-foreground">
                            {course.courseId}
                          </p>
                          <p className="mt-0.5 truncate text-xs text-muted-foreground">
                            Instructor {course.instructorId.slice(0, 8)}
                          </p>
                        </td>
                        <td className="px-3 py-3">
                          <Badge variant="primary">
                            {courseLevelLabels[course.level] ?? 'Course'}
                          </Badge>
                        </td>
                        <td className="px-3 py-3 text-muted-foreground">
                          {categoryMap.get(course.categoryId) ??
                            course.categoryId.slice(0, 8)}
                        </td>
                        <td className="px-3 py-3 text-muted-foreground">
                          {pluralize(detail?.sections.length ?? 0, 'section')}{' '}
                          · {pluralize(lessons, 'lesson')}
                        </td>
                        <td className="px-3 py-3 font-semibold text-foreground">
                          {formatPrice(course.price)}
                        </td>
                        <td className="px-3 py-3">
                          <div className="flex flex-wrap gap-2">
                            <Link
                              to={`/catalog/${course.courseId}`}
                              className={buttonStyles({
                                variant: 'outline',
                                size: 'sm',
                              })}
                            >
                              View
                            </Link>
                            <Link
                              to={`/instructor/courses/${course.courseId}`}
                              className={buttonStyles({
                                variant: 'ghost',
                                size: 'sm',
                              })}
                            >
                              Workspace
                            </Link>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
