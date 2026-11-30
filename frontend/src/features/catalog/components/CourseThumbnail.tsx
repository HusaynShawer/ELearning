import { useState } from 'react'
import { BookOpen } from '@phosphor-icons/react'
import { cn } from '@/lib/cn'

interface CourseThumbnailProps {
  title: string
  thumbnailUrl: string | null
  className?: string
}

export function CourseThumbnail({
  title,
  thumbnailUrl,
  className,
}: CourseThumbnailProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null)
  const showImage = Boolean(thumbnailUrl) && failedUrl !== thumbnailUrl

  return (
    <div
      className={cn(
        'relative overflow-hidden bg-primary-soft',
        className,
      )}
    >
      {showImage ? (
        <img
          src={thumbnailUrl ?? undefined}
          alt=""
          loading="lazy"
          onError={() => setFailedUrl(thumbnailUrl ?? null)}
          className="size-full object-cover"
        />
      ) : (
        <div className="surface-grid flex size-full flex-col items-center justify-center gap-2 bg-primary-soft px-4 text-center">
          <BookOpen
            weight="duotone"
            className="size-9 text-primary"
            aria-hidden="true"
          />
          <span className="line-clamp-2 text-xs font-semibold text-primary-soft-foreground">
            {title}
          </span>
        </div>
      )}
    </div>
  )
}
