import { Link } from 'react-router-dom'
import {
  Books,
  ChalkboardTeacher,
  Plus,
  Tag,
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
import { Skeleton } from '@/components/ui/Skeleton'
import { StatCard } from '@/components/ui/StatCard'
import { PageHeader } from '@/components/layout/PageHeader'
import {
  useAdminCategories,
  useAdminUserCount,
  useAdminUsers,
} from '@/features/admin/queries'
import { useCourses } from '@/features/catalog/queries'
import { useCourseDetails } from '@/features/instructor/queries'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { formatPrice, pluralize } from '@/lib/format'
import { courseLevelLabels } from '@/types/api'

export function AdminOverviewPage() {
  useDocumentTitle('Admin overview')

  const usersQuery = useAdminUsers()
  const countQuery = useAdminUserCount()
  const categoriesQuery = useAdminCategories()
  const coursesQuery = useCourses()
  const detailQueries = useCourseDetails(coursesQuery.data ?? [])

  const courses = coursesQuery.data ?? []
  const categories = categoriesQuery.data ?? []
  const users = usersQuery.data ?? []

  const lessons = detailQueries.reduce(
    (sum, query) =>
      sum +
      (query.data?.sections.reduce(
        (sectionSum, section) => sectionSum + section.lessons.length,
        0,
      ) ?? 0),
    0,
  )

  const isLoading =
    usersQuery.isLoading || coursesQuery.isLoading || categoriesQuery.isLoading

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin"
        title="Platform overview"
        description="Users, courses, and categories from the endpoints the backend exposes."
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

      {usersQuery.isError || countQuery.isError || categoriesQuery.isError ? (
        <Alert variant="error" title="Some admin data could not load">
          Check that your account has the Admin role and that the API is
          running.
        </Alert>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Users"
          value={countQuery.data ?? users.length}
          hint="Active identities in Identity"
          icon={<UsersThree className="size-5" aria-hidden="true" />}
        />
        <StatCard
          label="Courses"
          value={courses.length}
          hint="Across all instructors"
          icon={<ChalkboardTeacher className="size-5" aria-hidden="true" />}
        />
        <StatCard
          label="Lessons"
          value={lessons}
          hint="Across all courses"
          icon={<Books className="size-5" aria-hidden="true" />}
        />
        <StatCard
          label="Categories"
          value={categories.length}
          hint="Catalog taxonomy"
          icon={<Tag className="size-5" aria-hidden="true" />}
        />
      </div>

      {isLoading ? (
        <div className="grid gap-4 lg:grid-cols-3">
          <Skeleton className="h-64 rounded-card" />
          <Skeleton className="h-64 rounded-card" />
          <Skeleton className="h-64 rounded-card" />
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-3">
              <CardTitle>Users</CardTitle>
              <Link
                to="/admin/users"
                className="text-xs font-semibold text-primary underline-offset-4 hover:underline"
              >
                View all
              </Link>
            </CardHeader>
            <CardContent>
              {users.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No users returned by the API.
                </p>
              ) : (
                <ul className="space-y-2">
                  {users.slice(0, 6).map((name, index) => (
                    <li
                      key={`${name}-${index}`}
                      className="flex items-center gap-3 rounded-lg bg-background px-3 py-2"
                    >
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary-soft text-xs font-bold text-primary">
                        {name.slice(0, 2).toUpperCase()}
                      </span>
                      <span className="truncate text-sm font-medium text-foreground">
                        {name}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-3">
              <CardTitle>Courses</CardTitle>
              <Link
                to="/admin/courses"
                className="text-xs font-semibold text-primary underline-offset-4 hover:underline"
              >
                View all
              </Link>
            </CardHeader>
            <CardContent>
              {courses.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No courses yet.
                </p>
              ) : (
                <ul className="space-y-2">
                  {courses.slice(0, 5).map((course) => {
                    const index = courses.findIndex(
                      (item) => item.courseId === course.courseId,
                    )
                    const detail = detailQueries[index]?.data

                    return (
                      <li
                        key={course.courseId}
                        className="rounded-lg bg-background px-3 py-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-sm font-semibold text-foreground">
                            {course.title}
                          </p>
                          <Badge variant="neutral">
                            {formatPrice(course.price)}
                          </Badge>
                        </div>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {courseLevelLabels[course.level] ?? 'Course'} ·{' '}
                          {pluralize(detail?.sections.length ?? 0, 'section')}
                        </p>
                      </li>
                    )
                  })}
                </ul>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-3">
              <CardTitle>Categories</CardTitle>
              <Link
                to="/admin/categories"
                className="text-xs font-semibold text-primary underline-offset-4 hover:underline"
              >
                Manage
              </Link>
            </CardHeader>
            <CardContent>
              {categories.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No categories yet.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {categories.slice(0, 10).map((category) => (
                    <Badge key={category.id} variant="primary">
                      {category.name}
                    </Badge>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      <Alert variant="warning" title="Admin capabilities are limited by the API">
        The backend exposes category creation, category listing, user listing,
        user count, and a single role endpoint that replaces an account&apos;s
        roles with Instructor. There are no user update, user deactivation,
        course update, course delete, or category update/delete endpoints.
        Course ownership checks also limit edits to the owner.
      </Alert>
    </div>
  )
}
