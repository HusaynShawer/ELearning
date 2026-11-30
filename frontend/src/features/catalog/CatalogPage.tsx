import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Books,
  Funnel,
  Info,
  MagnifyingGlass,
  X,
} from '@phosphor-icons/react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Skeleton } from '@/components/ui/Skeleton'
import { ErrorState } from '@/components/feedback/ErrorState'
import { PageHeader } from '@/components/layout/PageHeader'
import { CourseCard } from '@/features/catalog/components/CourseCard'
import {
  useCategories,
  useCourses,
} from '@/features/catalog/queries'
import { useAuth } from '@/contexts/AuthContext'
import { useDebounce } from '@/hooks/useDebounce'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import {
  courseLevelLabels,
  type CourseLevel,
} from '@/types/api'
import { Roles } from '@/types/auth'

type LevelFilter = 'all' | `${CourseLevel}`
type PriceFilter = 'all' | 'free' | 'paid'
type SortOption = 'default' | 'price-asc' | 'price-desc' | 'title'

export function CatalogPage() {
  useDocumentTitle('Course catalog')

  const { user } = useAuth()
  const isAdmin = user?.roles.includes(Roles.Admin) ?? false

  const coursesQuery = useCourses()
  const categoriesQuery = useCategories(isAdmin)

  const [search, setSearch] = useState('')
  const [level, setLevel] = useState<LevelFilter>('all')
  const [price, setPrice] = useState<PriceFilter>('all')
  const [sort, setSort] = useState<SortOption>('default')
  const [categoryId, setCategoryId] = useState('all')

  const debouncedSearch = useDebounce(search, 250)

  const courses = coursesQuery.data ?? []

  const filteredCourses = useMemo(() => {
    const term = debouncedSearch.trim().toLowerCase()

    const result = courses.filter((course) => {
      if (
        term &&
        !`${course.title} ${course.description}`
          .toLowerCase()
          .includes(term)
      ) {
        return false
      }

      if (level !== 'all' && course.level !== Number(level)) {
        return false
      }

      if (price === 'free' && course.price > 0) return false
      if (price === 'paid' && course.price <= 0) return false
      if (categoryId !== 'all' && course.categoryId !== categoryId) {
        return false
      }

      return true
    })

    return [...result].sort((a, b) => {
      if (sort === 'price-asc') return a.price - b.price
      if (sort === 'price-desc') return b.price - a.price
      if (sort === 'title') return a.title.localeCompare(b.title)
      return 0
    })
  }, [courses, debouncedSearch, level, price, sort, categoryId])

  const hasActiveFilters =
    search.trim().length > 0 ||
    level !== 'all' ||
    price !== 'all' ||
    sort !== 'default' ||
    categoryId !== 'all'

  function resetFilters() {
    setSearch('')
    setLevel('all')
    setPrice('all')
    setSort('default')
    setCategoryId('all')
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Catalog"
        title="Find your next course"
        description="Browse every course on the platform. Search and filters run locally against the course list returned by the API."
        actions={
          <Badge variant="neutral">
            {filteredCourses.length} of {courses.length} courses
          </Badge>
        }
      />

      <p className="flex items-start gap-2 text-xs text-muted-foreground">
        <Info
          className="mt-0.5 size-4 shrink-0"
          aria-hidden="true"
        />
        The course API has no server-side search or filter parameters, so
        filtering happens in your browser. Category names are admin-only, so
        the category filter is shown to admins only. Draft courses can appear
        because the API does not expose course status.
      </p>

      <div className="rounded-card border border-border bg-card p-4 sm:p-5">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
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
            containerClassName="md:col-span-2 xl:col-span-1"
          />

          <Select
            aria-label="Filter by level"
            value={level}
            onChange={(event) =>
              setLevel(event.target.value as LevelFilter)
            }
          >
            <option value="all">All levels</option>
            {Object.entries(courseLevelLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>

          <Select
            aria-label="Filter by price"
            value={price}
            onChange={(event) =>
              setPrice(event.target.value as PriceFilter)
            }
          >
            <option value="all">All prices</option>
            <option value="free">Free</option>
            <option value="paid">Paid</option>
          </Select>

          <Select
            aria-label="Sort courses"
            value={sort}
            onChange={(event) =>
              setSort(event.target.value as SortOption)
            }
          >
            <option value="default">Default order</option>
            <option value="title">Title A–Z</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
          </Select>

          {isAdmin ? (
            <Select
              aria-label="Filter by category"
              value={categoryId}
              onChange={(event) => setCategoryId(event.target.value)}
              disabled={categoriesQuery.isLoading}
            >
              <option value="all">All categories</option>
              {(categoriesQuery.data ?? []).map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </Select>
          ) : null}
        </div>

        {hasActiveFilters ? (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
              <Funnel className="size-3.5" aria-hidden="true" />
              Active filters
            </span>

            {search.trim() ? (
              <Badge variant="primary">Search: {search.trim()}</Badge>
            ) : null}
            {level !== 'all' ? (
              <Badge variant="primary">
                Level: {courseLevelLabels[Number(level) as CourseLevel]}
              </Badge>
            ) : null}
            {price !== 'all' ? (
              <Badge variant="primary">
                Price: {price === 'free' ? 'Free' : 'Paid'}
              </Badge>
            ) : null}
            {sort !== 'default' ? (
              <Badge variant="primary">Custom sort</Badge>
            ) : null}
            {categoryId !== 'all' ? (
              <Badge variant="primary">Category filter</Badge>
            ) : null}

            <Button
              variant="ghost"
              size="sm"
              onClick={resetFilters}
              className="h-7 px-2 text-xs"
            >
              Reset all
            </Button>
          </div>
        ) : null}
      </div>

      {coursesQuery.isLoading ? (
        <div
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          aria-label="Loading courses"
        >
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-card border border-border bg-card"
            >
              <Skeleton className="h-40 w-full rounded-none" />
              <div className="space-y-3 p-5">
                <div className="flex justify-between gap-2">
                  <Skeleton className="h-5 w-20 rounded-full" />
                  <Skeleton className="h-5 w-14" />
                </div>
                <Skeleton className="h-5 w-4/5" />
                <Skeleton className="h-3.5 w-full" />
                <Skeleton className="h-3.5 w-2/3" />
              </div>
            </div>
          ))}
        </div>
      ) : coursesQuery.isError ? (
        <ErrorState
          title="Could not load the catalog"
          error={coursesQuery.error}
          onRetry={() => void coursesQuery.refetch()}
        />
      ) : courses.length === 0 ? (
        <EmptyState
          icon={
            <Books
              weight="duotone"
              className="size-7"
              aria-hidden="true"
            />
          }
          title="No courses yet"
          description="The catalog is empty. Instructors can create the first course from their workspace."
          action={
            user?.roles.includes(Roles.Instructor) ||
            user?.roles.includes(Roles.Admin) ? (
              <Link
                to="/instructor/courses/new"
                className="inline-flex h-11 items-center justify-center rounded-xl bg-primary px-5 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-hover"
              >
                Create a course
              </Link>
            ) : undefined
          }
        />
      ) : filteredCourses.length === 0 ? (
        <EmptyState
          icon={
            <MagnifyingGlass
              weight="duotone"
              className="size-7"
              aria-hidden="true"
            />
          }
          title="No courses match your filters"
          description="Try a different search term or clear the filters to see every course."
          action={
            <Button variant="outline" onClick={resetFilters}>
              Clear filters
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredCourses.map((course) => (
            <CourseCard key={course.courseId} course={course} />
          ))}
        </div>
      )}
    </div>
  )
}
