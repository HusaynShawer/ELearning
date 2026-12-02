import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Check } from '@phosphor-icons/react'
import { coursesApi } from '@/api/endpoints/courses'
import { queryKeys } from '@/api/queryKeys'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Textarea'
import { useAdminCategories } from '@/features/admin/queries'
import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/contexts/ToastContext'
import { getErrorMessage } from '@/lib/errors'
import { slugify } from '@/lib/format'
import {
  CourseStatuses,
  courseLevelLabels,
  courseStatusLabels,
  type Course,
} from '@/types/api'
import { Roles } from '@/types/auth'

const courseSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters.'),
  slug: z
    .string()
    .min(3, 'Slug must be at least 3 characters.')
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      'Use lowercase letters, numbers, and single hyphens.',
    ),
  description: z
    .string()
    .min(10, 'Description must be at least 10 characters.'),
  thumbnailUrl: z.string().url('Enter a valid image URL.').or(z.literal('')),
  price: z.number().min(0, 'Price cannot be negative.'),
  level: z.number().int().min(1).max(3),
  status: z.number().int().min(1).max(3),
  categoryId: z.string().uuid('Select or enter a valid category UUID.'),
})

type CourseFormValues = z.infer<typeof courseSchema>

interface EditCourseFormProps {
  course: Course
  onSaved?: () => void
  onCancel?: () => void
}

export function EditCourseForm({
  course,
  onSaved,
  onCancel,
}: EditCourseFormProps) {
  const { user } = useAuth()
  const { toast } = useToast()
  const queryClient = useQueryClient()
  const isAdmin = user?.roles.includes(Roles.Admin) ?? false
  const categoriesQuery = useAdminCategories(isAdmin)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CourseFormValues>({
    resolver: zodResolver(courseSchema),
    defaultValues: {
      title: course.title,
      slug: course.slug || slugify(course.title),
      description: course.description,
      thumbnailUrl: course.thumbnailUrl ?? '',
      price: course.price,
      level: course.level,
      status: course.status ?? CourseStatuses.Draft,
      categoryId: course.categoryId,
    },
  })

  const mutation = useMutation({
    mutationFn: (values: CourseFormValues) =>
      coursesApi.update(course.courseId, {
        title: values.title,
        slug: values.slug,
        description: values.description,
        thumbnailUrl: values.thumbnailUrl || null,
        price: values.price,
        level: values.level as 1 | 2 | 3,
        status: values.status as 1 | 2 | 3,
        instructorId: course.instructorId,
        categoryId: values.categoryId,
        sections: [],
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.courses })
      void queryClient.invalidateQueries({
        queryKey: queryKeys.course(course.courseId),
      })
      toast({
        variant: 'success',
        title: 'Course updated',
        description: 'The catalog and workspace now show the new details.',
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
        <Alert variant="error" title="Could not update the course">
          {submitError}
        </Alert>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Title"
          placeholder="e.g. Data structures essentials"
          error={errors.title?.message}
          containerClassName="sm:col-span-2"
          {...register('title')}
        />

        <Input
          label="Slug"
          placeholder="data-structures-essentials"
          hint="Must be unique across the platform."
          error={errors.slug?.message}
          {...register('slug')}
        />

        <Input
          label="Price (EGP)"
          type="number"
          min={0}
          step="0.01"
          error={errors.price?.message}
          {...register('price', { valueAsNumber: true })}
        />

        <Textarea
          label="Description"
          placeholder="What will students learn?"
          error={errors.description?.message}
          containerClassName="sm:col-span-2"
          {...register('description')}
        />

        <Input
          label="Thumbnail URL"
          type="url"
          placeholder="https://images.example.com/course.jpg"
          hint="Optional. Leave blank to use the generated cover."
          error={errors.thumbnailUrl?.message}
          containerClassName="sm:col-span-2"
          {...register('thumbnailUrl')}
        />

        <Select
          label="Level"
          error={errors.level?.message}
          {...register('level', {
            setValueAs: (value) => Number(value),
          })}
        >
          {Object.entries(courseLevelLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>

        <Select
          label="Status"
          error={errors.status?.message}
          {...register('status', {
            setValueAs: (value) => Number(value),
          })}
        >
          {Object.entries(courseStatusLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>

        {isAdmin ? (
          <Select
            label="Category"
            hint="Categories are managed in the admin area."
            error={errors.categoryId?.message}
            disabled={categoriesQuery.isLoading}
            containerClassName="sm:col-span-2"
            {...register('categoryId')}
          >
            <option value="">
              {categoriesQuery.isLoading
                ? 'Loading categories…'
                : 'Select a category'}
            </option>
            {(categoriesQuery.data ?? []).map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </Select>
        ) : (
          <Input
            label="Category ID"
            placeholder="00000000-0000-0000-0000-000000000000"
            hint="The category list is admin-only. Ask an admin for the category UUID."
            error={errors.categoryId?.message}
            containerClassName="sm:col-span-2"
            {...register('categoryId')}
          />
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="submit"
          isLoading={isSubmitting || mutation.isPending}
          leftIcon={<Check className="size-4" />}
        >
          Save changes
        </Button>
        {onCancel ? (
          <Button type="button" variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
        ) : null}
      </div>
    </form>
  )
}
