import {
  Article,
  Exam,
  VideoCamera,
  type Icon,
} from '@phosphor-icons/react'
import { LessonTypes, type LessonType } from '@/types/api'
import { cn } from '@/lib/cn'

const icons: Record<LessonType, Icon> = {
  [LessonTypes.Video]: VideoCamera,
  [LessonTypes.Article]: Article,
  [LessonTypes.Quiz]: Exam,
}

interface LessonTypeIconProps {
  type: LessonType
  className?: string
}

export function LessonTypeIcon({
  type,
  className,
}: LessonTypeIconProps) {
  const Icon = icons[type] ?? Article

  return (
    <Icon
      weight="duotone"
      className={cn('size-5 text-primary', className)}
      aria-hidden="true"
    />
  )
}
