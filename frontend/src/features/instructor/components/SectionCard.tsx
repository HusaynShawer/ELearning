import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  PencilSimple,
  PlayCircle,
  Plus,
  Trash,
  UploadSimple,
} from '@phosphor-icons/react'
import { resolveMediaUrl } from '@/api/client'
import { lessonsApi } from '@/api/endpoints/lessons'
import { sectionsApi } from '@/api/endpoints/sections'
import { queryKeys } from '@/api/queryKeys'
import { Alert } from '@/components/ui/Alert'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { Skeleton } from '@/components/ui/Skeleton'
import { LessonTypeIcon } from '@/components/learning/LessonTypeIcon'
import { AddLessonForm } from '@/features/instructor/components/AddLessonForm'
import { AddSectionForm } from '@/features/instructor/components/AddSectionForm'
import { VideoUpload } from '@/features/instructor/components/VideoUpload'
import { useLessons } from '@/features/instructor/queries'
import { useToast } from '@/contexts/ToastContext'
import { getErrorMessage } from '@/lib/errors'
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
  canCreate: boolean
}

export function SectionCard({
  section,
  courseId,
  canEdit,
  canCreate,
}: SectionCardProps) {
  const queryClient = useQueryClient()
  const { toast } = useToast()
  const lessonsQuery = useLessons(section.id)
  const [showAddLesson, setShowAddLesson] = useState(false)
  const [editingSection, setEditingSection] = useState(false)
  const [editingLessonId, setEditingLessonId] = useState<string | null>(null)
  const [uploadLessonId, setUploadLessonId] = useState<string | null>(null)
  const [previewLessonId, setPreviewLessonId] = useState<string | null>(null)
  const [confirmSectionDelete, setConfirmSectionDelete] = useState(false)
  const [confirmLessonDeleteId, setConfirmLessonDeleteId] = useState<
    string | null
  >(null)

  const lessons = lessonsQuery.data ?? []
  const nextOrder =
    lessons.reduce((max, lesson) => Math.max(max, lesson.order), 0) + 1

  const deleteSectionMutation = useMutation({
    mutationFn: () => sectionsApi.remove(section.id),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.sections(courseId),
      })
      void queryClient.invalidateQueries({
        queryKey: queryKeys.course(courseId),
      })
      toast({ variant: 'success', title: 'Section deleted' })
    },
    onError: (error) =>
      toast({
        variant: 'error',
        title: 'Could not delete the section',
        description: getErrorMessage(error),
      }),
  })

  const deleteLessonMutation = useMutation({
    mutationFn: (lessonId: string) => lessonsApi.remove(lessonId),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.lessons(section.id),
      })
      void queryClient.invalidateQueries({
        queryKey: queryKeys.sections(courseId),
      })
      void queryClient.invalidateQueries({
        queryKey: queryKeys.course(courseId),
      })
      toast({ variant: 'success', title: 'Lesson deleted' })
    },
    onError: (error) =>
      toast({
        variant: 'error',
        title: 'Could not delete the lesson',
        description: getErrorMessage(error),
      }),
  })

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
            <div className="flex flex-wrap items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setEditingSection((value) => !value)
                  setShowAddLesson(false)
                }}
                leftIcon={<PencilSimple className="size-4" />}
              >
                {editingSection ? 'Close editor' : 'Edit'}
              </Button>
              {canCreate ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setShowAddLesson((value) => !value)
                    setEditingSection(false)
                  }}
                  leftIcon={<Plus className="size-4" />}
                >
                  Add lesson
                </Button>
              ) : null}
              <Button
                variant="ghost"
                size="sm"
                className="text-destructive hover:bg-destructive-soft"
                onClick={() => setConfirmSectionDelete((value) => !value)}
                leftIcon={<Trash className="size-4" />}
              >
                Delete
              </Button>
            </div>
          ) : null}
        </div>
      </CardHeader>

      <CardContent className="pt-4 sm:pt-4">
        {editingSection ? (
          <div className="mb-4">
            <AddSectionForm
              courseId={courseId}
              nextOrder={nextOrder}
              section={section}
              onSaved={() => setEditingSection(false)}
              onCancel={() => setEditingSection(false)}
            />
          </div>
        ) : null}

        {confirmSectionDelete ? (
          <Alert variant="warning" title="Delete this section?" className="mb-4">
            <div className="space-y-3">
              <p>Every lesson in this section will also be removed.</p>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="danger"
                  size="sm"
                  isLoading={deleteSectionMutation.isPending}
                  onClick={() => deleteSectionMutation.mutate()}
                >
                  Delete section
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setConfirmSectionDelete(false)}
                >
                  Cancel
                </Button>
              </div>
            </div>
          </Alert>
        ) : null}

        {showAddLesson && canCreate ? (
          <div className="mb-4">
            <AddLessonForm
              courseId={courseId}
              sectionId={section.id}
              nextOrder={nextOrder}
              onSaved={() => setShowAddLesson(false)}
              onCancel={() => setShowAddLesson(false)}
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

                  {canEdit ? (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        setEditingLessonId((current) =>
                          current === lesson.id ? null : lesson.id,
                        )
                      }
                      leftIcon={<PencilSimple className="size-4" />}
                    >
                      {editingLessonId === lesson.id ? 'Close' : 'Edit'}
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

                  {canEdit ? (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-destructive hover:bg-destructive-soft"
                      onClick={() =>
                        setConfirmLessonDeleteId((current) =>
                          current === lesson.id ? null : lesson.id,
                        )
                      }
                      leftIcon={<Trash className="size-4" />}
                    >
                      Delete
                    </Button>
                  ) : null}
                </div>

                {confirmLessonDeleteId === lesson.id ? (
                  <div className="mt-3 flex flex-wrap items-center gap-2 rounded-lg border border-destructive/25 bg-destructive-soft px-3 py-2">
                    <p className="min-w-0 flex-1 text-xs font-semibold text-destructive-soft-foreground">
                      Delete “{lesson.title}”?
                    </p>
                    <Button
                      variant="danger"
                      size="sm"
                      isLoading={deleteLessonMutation.isPending}
                      onClick={() => deleteLessonMutation.mutate(lesson.id)}
                    >
                      Delete lesson
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setConfirmLessonDeleteId(null)}
                    >
                      Cancel
                    </Button>
                  </div>
                ) : null}

                {editingLessonId === lesson.id ? (
                  <div className="mt-3">
                    <AddLessonForm
                      courseId={courseId}
                      sectionId={section.id}
                      nextOrder={nextOrder}
                      lesson={lesson}
                      onSaved={() => setEditingLessonId(null)}
                      onCancel={() => setEditingLessonId(null)}
                    />
                  </div>
                ) : null}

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
