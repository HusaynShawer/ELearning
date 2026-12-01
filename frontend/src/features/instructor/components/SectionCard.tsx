import { useState } from 'react'
import { PlayCircle, Plus, UploadSimple } from '@phosphor-icons/react'
import { resolveMediaUrl } from '@/api/client'
import { Alert } from '@/components/ui/Alert'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { Skeleton } from '@/components/ui/Skeleton'
import { LessonTypeIcon } from '@/components/learning/LessonTypeIcon'
import { AddLessonForm } from '@/features/instructor/components/AddLessonForm'
import { VideoUpload } from '@/features/instructor/components/VideoUpload'
import { useLessons } from '@/features/instructor/queries'
import { formatDuration, pluralize } from '@/lib/format'
import {
  LessonTypes,
  lessonTypeLabels,
  type Section,
} from '@/types/api'

interface SectionCardProps {
  section: Section
  courseId: string
  canEdit: boolean
}

export function SectionCard({ section, courseId, canEdit }: SectionCardProps) {
  const lessonsQuery = useLessons(section.id)
  const [showAddLesson, setShowAddLesson] = useState(false)
  const [uploadLessonId, setUploadLessonId] = useState<string | null>(null)
  const [previewLessonId, setPreviewLessonId] = useState<string | null>(null)

  const lessons = lessonsQuery.data ?? []
  const nextOrder =
    lessons.reduce((max, lesson) => Math.max(max, lesson.order), 0) + 1

  return (
    <Card>
      <CardHeader className="border-b border-border">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-xs font-extrabold text-primary">
              {section.order}
            </span>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-foreground">
                {section.title}
              </h3>
              <p className="text-xs text-muted-foreground">
                {pluralize(lessons.length, 'lesson')}
              </p>
            </div>
          </div>

          {canEdit ? (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowAddLesson((value) => !value)}
              leftIcon={<Plus className="size-4" />}
            >
              Add lesson
            </Button>
          ) : null}
        </div>
      </CardHeader>

      <CardContent className="pt-4 sm:pt-4">
        {showAddLesson ? (
          <div className="mb-4">
            <AddLessonForm
              courseId={courseId}
              sectionId={section.id}
              nextOrder={nextOrder}
              onCreated={() => setShowAddLesson(false)}
            />
          </div>
        ) : null}

        {lessonsQuery.isLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-14 w-full rounded-xl" />
            <Skeleton className="h-14 w-full rounded-xl" />
          </div>
        ) : lessonsQuery.isError ? (
          <Alert variant="error" title="Could not load lessons">
            The lesson list endpoint returned an error for this section.
          </Alert>
        ) : lessons.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border bg-background px-4 py-6 text-center text-sm text-muted-foreground">
            No lessons in this section yet.
          </p>
        ) : (
          <ul className="space-y-2">
            {lessons.map((lesson) => (
              <li
                key={lesson.id}
                className="rounded-xl border border-border bg-background px-3.5 py-3"
              >
                <div className="flex flex-wrap items-center gap-3">
                  <LessonTypeIcon type={lesson.type} />

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {lesson.title}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {lessonTypeLabels[lesson.type] ?? 'Lesson'} ·{' '}
                      {formatDuration(lesson.durationSeconds)}
                    </p>
                  </div>

                  {lesson.isFreePreview ? (
                    <Badge variant="success">Preview</Badge>
                  ) : null}

                  {lesson.type === LessonTypes.Video &&
                  lesson.contentUrl ? (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        setPreviewLessonId((current) =>
                          current === lesson.id ? null : lesson.id,
                        )
                      }
                      leftIcon={<PlayCircle className="size-4" />}
                    >
                      Watch
                    </Button>
                  ) : null}

                  {canEdit && lesson.type === LessonTypes.Video ? (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        setUploadLessonId((current) =>
                          current === lesson.id ? null : lesson.id,
                        )
                      }
                      leftIcon={<UploadSimple className="size-4" />}
                    >
                      Video
                    </Button>
                  ) : null}
                </div>

                {previewLessonId === lesson.id && lesson.contentUrl ? (
                  <video
                    controls
                    preload="metadata"
                    className="mt-3 w-full rounded-lg border border-border bg-black"
                    src={resolveMediaUrl(lesson.contentUrl)}
                  >
                    Your browser does not support embedded video.
                  </video>
                ) : null}

                {canEdit && uploadLessonId === lesson.id ? (
                  <VideoUpload
                    courseId={courseId}
                    sectionId={section.id}
                    lessonId={lesson.id}
                  />
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
