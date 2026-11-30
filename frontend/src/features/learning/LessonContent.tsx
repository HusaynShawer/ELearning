import {
  ArrowSquareOut,
  Article,
  Exam,
  FileVideo,
  Info,
  LockSimple,
} from '@phosphor-icons/react'
import { Alert } from '@/components/ui/Alert'
import { EmptyState } from '@/components/ui/EmptyState'
import { LessonTypeIcon } from '@/components/learning/LessonTypeIcon'
import {
  LessonTypes,
  lessonTypeLabels,
  type CourseLessonSummary,
} from '@/types/api'

type VideoSource =
  | { kind: 'youtube' | 'vimeo' | 'video'; src: string }
  | { kind: 'external'; src: string }
  | { kind: 'relative' }
  | { kind: 'empty' }

function resolveVideoSource(url: string | null): VideoSource {
  if (!url) return { kind: 'empty' }

  if (!/^https?:\/\//i.test(url)) {
    return { kind: 'relative' }
  }

  const youtube = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/,
  )
  if (youtube) {
    return {
      kind: 'youtube',
      src: `https://www.youtube.com/embed/${youtube[1]}`,
    }
  }

  const vimeo = url.match(/vimeo\.com\/(\d+)/)
  if (vimeo) {
    return {
      kind: 'vimeo',
      src: `https://player.vimeo.com/video/${vimeo[1]}`,
    }
  }

  try {
    const pathname = new URL(url).pathname.toLowerCase()
    if (/\.(mp4|webm|mov|ogg)$/.test(pathname)) {
      return { kind: 'video', src: url }
    }
  } catch {
    return { kind: 'external', src: url }
  }

  return { kind: 'external', src: url }
}

function VideoContent({ lesson }: { lesson: CourseLessonSummary }) {
  const source = resolveVideoSource(lesson.contentUrl)

  if (source.kind === 'empty') {
    return (
      <EmptyState
        className="border-0 bg-muted/40 py-10"
        icon={
          <FileVideo
            weight="duotone"
            className="size-7"
            aria-hidden="true"
          />
        }
        title="No video attached"
        description="This lesson does not have a video URL yet."
      />
    )
  }

  if (source.kind === 'relative') {
    return (
      <Alert variant="warning" title="Video streaming is not available">
        This lesson points to a video uploaded to the backend&apos;s local
        storage. The API does not expose a static file or streaming endpoint
        yet, so the file cannot be played here. Instructors can attach an
        external video URL instead.
      </Alert>
    )
  }

  if (source.kind === 'youtube' || source.kind === 'vimeo') {
    return (
      <div className="overflow-hidden rounded-xl border border-border bg-black">
        <iframe
          src={source.src}
          title={lesson.title}
          className="aspect-video w-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      </div>
    )
  }

  if (source.kind === 'video') {
    return (
      <video
        controls
        preload="metadata"
        className="w-full rounded-xl border border-border bg-black"
        src={source.src}
      >
        Your browser does not support embedded video.
      </video>
    )
  }

  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <div className="flex items-start gap-3">
        <Info
          className="mt-0.5 size-5 shrink-0 text-primary"
          aria-hidden="true"
        />
        <div className="min-w-0">
          <p className="text-sm font-bold text-foreground">
            External video link
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            This URL is not a recognized video embed. Open it in a new tab to
            watch the lesson.
          </p>
          <a
            href={source.src}
            target="_blank"
            rel="noreferrer noopener"
            className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-primary underline-offset-4 hover:underline"
          >
            Open video
            <ArrowSquareOut className="size-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  )
}

function ArticleContent({ lesson }: { lesson: CourseLessonSummary }) {
  if (!lesson.contentUrl) {
    return (
      <EmptyState
        className="border-0 bg-muted/40 py-10"
        icon={
          <Article
            weight="duotone"
            className="size-7"
            aria-hidden="true"
          />
        }
        title="No article content"
        description="This article lesson does not have any content yet."
      />
    )
  }

  if (/^https?:\/\//i.test(lesson.contentUrl)) {
    return (
      <div className="rounded-xl border border-border bg-card p-5">
        <p className="text-sm font-bold text-foreground">Reading link</p>
        <p className="mt-1 text-sm text-muted-foreground">
          This article is hosted externally. Open it in a new tab to read.
        </p>
        <a
          href={lesson.contentUrl}
          target="_blank"
          rel="noreferrer noopener"
          className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-primary underline-offset-4 hover:underline"
        >
          Open article
          <ArrowSquareOut className="size-4" aria-hidden="true" />
        </a>
      </div>
    )
  }

  return (
    <div className="prose-content rounded-xl border border-border bg-card p-5 text-sm sm:p-6">
      {lesson.contentUrl}
    </div>
  )
}

export function LessonContent({
  lesson,
  locked = false,
}: {
  lesson: CourseLessonSummary
  locked?: boolean
}) {
  if (lesson.type === LessonTypes.Quiz) {
    return (
      <EmptyState
        className="border-0 bg-muted/40 py-10"
        icon={
          <Exam
            weight="duotone"
            className="size-7"
            aria-hidden="true"
          />
        }
        title="Quizzes are not available yet"
        description="The backend marks this lesson as a quiz, but it does not expose quiz questions, answers, attempts, or results."
      />
    )
  }

  if (locked) {
    return (
      <EmptyState
        className="border-0 bg-muted/40 py-10"
        icon={
          <LockSimple
            weight="duotone"
            className="size-7"
            aria-hidden="true"
          />
        }
        title="Lesson content is locked"
        description="The backend only returns lesson media after an instructor marks your enrollment as Completed. Your local progress controls remain available."
      />
    )
  }

  if (lesson.type === LessonTypes.Article) {
    return <ArticleContent lesson={lesson} />
  }

  return (
    <div>
      <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-muted-foreground">
        <LessonTypeIcon type={lesson.type} className="size-4" />
        {lessonTypeLabels[lesson.type] ?? 'Lesson'}
      </div>
      <VideoContent lesson={lesson} />
    </div>
  )
}
