import { useEffect, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Check, Plus } from '@phosphor-icons/react'
import { lessonsApi } from '@/api/endpoints/lessons'
import { queryKeys } from '@/api/queryKeys'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Checkbox } from '@/components/ui/Checkbox'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Textarea'
import { useToast } from '@/contexts/ToastContext'
import { getErrorMessage } from '@/lib/errors'
import { LessonTypes, type Lesson } from '@/types/api'

const lessonSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters.'),
  type: z
    .number()
    .int()
    .min(1, 'Choose a lesson type.')
    .max(2, 'Quiz lessons are not supported by the API.'),
  contentUrl: z.string().max(500, 'Keep content under 500 characters.'),
  durationSeconds: z.number().int().min(0, 'Duration cannot be negative.'),
  order: z.number().int().min(1, 'Order must be at least 1.'),
  isFreePreview: z.boolean(),
})

type LessonFormValues = z.infer<typeof lessonSchema>

interface AddLessonFormProps {
  courseId: string
  sectionId: string
  nextOrder: number
  lesson?: Lesson
  onSaved?: () => void
  onCancel?: () => void
}

export function AddLessonForm({
  courseId,
  sectionId,
  nextOrder,
  lesson,
  onSaved,
  onCancel,
}: AddLessonFormProps) {
  const queryClient = useQueryClient()
  const { toast } = useToast()
  const [submitError, setSubmitError] = useState<string | null>(null)
  const isEditing = Boolean(lesson)

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<LessonFormValues>({
    resolver: zodResolver(lessonSchema),
    defaultValues: {
      title: lesson?.title ?? '',
      type: lesson?.type ?? LessonTypes.Video,
      contentUrl: lesson?.contentUrl ?? '',
      durationSeconds: lesson?.durationSeconds ?? 0,
      order: lesson?.order ?? nextOrder,
      isFreePreview: lesson?.isFreePreview ?? false,
    },
  })

  const lessonType = Number(watch('type'))

  useEffect(() => {
    if (!lesson) {
      setValue('order', nextOrder)
    }
  }, [lesson, nextOrder, setValue])

  const mutation = useMutation({
    mutationFn: (values: LessonFormValues) => {
      const body = {
        sectionId: lesson?.sectionId ?? sectionId,
        title: values.title,
        type: values.type as 1 | 2 | 3,
        contentUrl: values.contentUrl.trim() || null,
        durationSeconds: values.durationSeconds,
        order: values.order,
        isFreePreview: values.isFreePreview,
      }

      return lesson ? lessonsApi.update(lesson.id, body) : lessonsApi.create(body)
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.lessons(sectionId),
      })
      void queryClient.invalidateQueries({
        queryKey: queryKeys.sections(courseId),
      })
      void queryClient.invalidateQueries({
        queryKey: queryKeys.course(courseId),
      })
      toast({
        variant: 'success',
        title: isEditing ? 'Lesson updated' : 'Lesson added',
        description: isEditing
          ? 'The curriculum now reflects the new lesson details.'
          : 'Upload a video or add the next lesson when ready.',
      })
      reset({
        title: '',
        type: LessonTypes.Video,
        contentUrl: '',
        durationSeconds: 0,
        order: nextOrder,
        isFreePreview: false,
      })
      setSubmitError(null)
      onSaved?.()
    },
    onError: (error) => setSubmitError(getErrorMessage(error)),
  })

  return (
    <form
      onSubmit={handleSubmit((values) => mutation.mutate(values))}
      className="space-y-4 rounded-xl border border-border bg-background p-4"
      noValidate
    >
      {submitError ? (
        <Alert
          variant="error"
          title={isEditing ? 'Could not update the lesson' : 'Could not add the lesson'}
        >
          {submitError}
        </Alert>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2">
        <Input
          label="Lesson title"
          placeholder="e.g. Arrays and lists"
          error={errors.title?.message}
          containerClassName="sm:col-span-2"
          {...register('title')}
        />

        <Select
          label="Type"
          error={errors.type?.message}
          {...register('type', { setValueAs: (value) => Number(value) })}
        >
          <option value={LessonTypes.Video}>Video</option>
          <option value={LessonTypes.Article}>Article</option>
          <option value={LessonTypes.Quiz} disabled>
            Quiz — no quiz API
          </option>
        </Select>

        <Input
          label="Duration (seconds)"
          type="number"
          min={0}
          error={errors.durationSeconds?.message}
          {...register('durationSeconds', { valueAsNumber: true })}
        />

        {lessonType === LessonTypes.Article ? (
          <Textarea
            label="Article text or URL"
            placeholder="Write the article body, or paste an external URL."
            hint="Plain text is shown in the lesson player. URLs open externally. Max 500 characters."
            error={errors.contentUrl?.message}
            containerClassName="sm:col-span-2"
            {...register('contentUrl')}
          />
        ) : (
          <Input
            label="External video URL"
            type="url"
            placeholder="https://www.youtube.com/watch?v=…"
            hint="Optional. You can upload an MP4, WebM, or MOV after creating the lesson."
            error={errors.contentUrl?.message}
            containerClassName="sm:col-span-2"
            {...register('contentUrl')}
          />
        )}

        <Input
          label="Order"
          type="number"
          min={1}
          error={errors.order?.message}
          {...register('order', { valueAsNumber: true })}
        />

        <Checkbox
          label="Free preview"
          description="Students can see this lesson without enrolling."
          containerClassName="sm:mt-7"
          {...register('isFreePreview')}
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="submit"
          size="sm"
          isLoading={isSubmitting || mutation.isPending}
          leftIcon={
            isEditing ? (
              <Check className="size-4" />
            ) : (
              <Plus className="size-4" />
            )
          }
        >
          {isEditing ? 'Save lesson' : 'Add lesson'}
        </Button>
        {onCancel ? (
          <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
            Cancel
          </Button>
        ) : null}
      </div>
    </form>
  )
}
