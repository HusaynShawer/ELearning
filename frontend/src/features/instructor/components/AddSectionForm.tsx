import { useEffect, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Check, Plus } from '@phosphor-icons/react'
import { sectionsApi } from '@/api/endpoints/sections'
import { queryKeys } from '@/api/queryKeys'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { useToast } from '@/contexts/ToastContext'
import { getErrorMessage } from '@/lib/errors'
import type { Section } from '@/types/api'

const sectionSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters.'),
  order: z.number().int().min(1, 'Order must be at least 1.'),
})

type SectionFormValues = z.infer<typeof sectionSchema>

interface AddSectionFormProps {
  courseId: string
  nextOrder: number
  section?: Section
  onSaved?: () => void
  onCancel?: () => void
}

export function AddSectionForm({
  courseId,
  nextOrder,
  section,
  onSaved,
  onCancel,
}: AddSectionFormProps) {
  const queryClient = useQueryClient()
  const { toast } = useToast()
  const [submitError, setSubmitError] = useState<string | null>(null)
  const isEditing = Boolean(section)

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<SectionFormValues>({
    resolver: zodResolver(sectionSchema),
    defaultValues: {
      title: section?.title ?? '',
      order: section?.order ?? nextOrder,
    },
  })

  useEffect(() => {
    if (!section) {
      setValue('order', nextOrder)
    }
  }, [nextOrder, section, setValue])

  const mutation = useMutation({
    mutationFn: (values: SectionFormValues) => {
      const body = {
        courseId,
        title: values.title,
        order: values.order,
        lessons: [],
      }

      return section
        ? sectionsApi.update(section.id, body)
        : sectionsApi.create(body)
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.sections(courseId),
      })
      void queryClient.invalidateQueries({
        queryKey: queryKeys.course(courseId),
      })
      toast({
        variant: 'success',
        title: isEditing ? 'Section updated' : 'Section added',
      })
      reset({
        title: section?.title ?? '',
        order: section?.order ?? nextOrder + 1,
      })
      setSubmitError(null)
      onSaved?.()
    },
    onError: (error) => setSubmitError(getErrorMessage(error)),
  })

  return (
    <form
      onSubmit={handleSubmit((values) => mutation.mutate(values))}
      className="space-y-4"
      noValidate
    >
      {submitError ? (
        <Alert
          variant="error"
          title={
            isEditing ? 'Could not update the section' : 'Could not add the section'
          }
        >
          {submitError}
        </Alert>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_8rem_auto] sm:items-start">
        <Input
          label="Section title"
          placeholder="e.g. Getting started"
          error={errors.title?.message}
          {...register('title')}
        />

        <Input
          label="Order"
          type="number"
          min={1}
          error={errors.order?.message}
          {...register('order', { valueAsNumber: true })}
        />

        <Button
          type="submit"
          isLoading={isSubmitting || mutation.isPending}
          leftIcon={
            isEditing ? (
              <Check className="size-4" />
            ) : (
              <Plus className="size-4" />
            )
          }
          className="sm:mt-7"
        >
          {isEditing ? 'Save section' : 'Add section'}
        </Button>
      </div>

      {onCancel ? (
        <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
          Cancel
        </Button>
      ) : null}
    </form>
  )
}
