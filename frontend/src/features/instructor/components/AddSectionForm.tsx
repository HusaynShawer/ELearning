import { useEffect, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Plus } from '@phosphor-icons/react'
import { sectionsApi } from '@/api/endpoints/sections'
import { queryKeys } from '@/api/queryKeys'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { useToast } from '@/contexts/ToastContext'
import { getErrorMessage } from '@/lib/errors'

const sectionSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters.'),
  order: z.number().int().min(1, 'Order must be at least 1.'),
})

type SectionFormValues = z.infer<typeof sectionSchema>

interface AddSectionFormProps {
  courseId: string
  nextOrder: number
}

export function AddSectionForm({ courseId, nextOrder }: AddSectionFormProps) {
  const queryClient = useQueryClient()
  const { toast } = useToast()
  const [submitError, setSubmitError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<SectionFormValues>({
    resolver: zodResolver(sectionSchema),
    defaultValues: { title: '', order: nextOrder },
  })

  useEffect(() => {
    setValue('order', nextOrder)
  }, [nextOrder, setValue])

  const mutation = useMutation({
    mutationFn: (values: SectionFormValues) =>
      sectionsApi.create({
        courseId,
        title: values.title,
        order: values.order,
        lessons: [],
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.sections(courseId),
      })
      void queryClient.invalidateQueries({
        queryKey: queryKeys.course(courseId),
      })
      toast({ variant: 'success', title: 'Section added' })
      reset({ title: '', order: nextOrder + 1 })
      setSubmitError(null)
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
        <Alert variant="error" title="Could not add the section">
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
          leftIcon={<Plus className="size-4" />}
          className="sm:mt-7"
        >
          Add section
        </Button>
      </div>
    </form>
  )
}
