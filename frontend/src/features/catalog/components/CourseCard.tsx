import { Link } from 'react-router-dom'
import { ArrowRight } from '@phosphor-icons/react'
import { Badge } from '@/components/ui/Badge'
import { CourseThumbnail } from '@/features/catalog/components/CourseThumbnail'
import { formatPrice } from '@/lib/format'
import { courseLevelLabels, type Course } from '@/types/api'

export function CourseCard({ course }: { course: Course }) {
  return (
    <Link
      to={`/catalog/${course.courseId}`}
      className="group flex h-full flex-col overflow-hidden rounded-card border border-border bg-card transition-colors hover:border-primary/50"
    >
      <CourseThumbnail
        title={course.title}
        thumbnailUrl={course.thumbnailUrl}
        className="h-40 w-full"
      />

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2">
          <Badge variant="primary">
            {courseLevelLabels[course.level] ?? 'Course'}
          </Badge>
          <span className="text-sm font-extrabold text-foreground">
            {formatPrice(course.price)}
          </span>
        </div>

        <h3 className="mt-3 line-clamp-2 text-base font-bold text-foreground transition-colors group-hover:text-primary">
          {course.title}
        </h3>

        <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">
          {course.description}
        </p>

        <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-semibold text-primary">
          View course
          <ArrowRight
            className="size-4 transition-transform group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </span>
      </div>
    </Link>
  )
}
