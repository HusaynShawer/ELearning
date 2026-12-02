import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { ArrowRight, Info } from '@phosphor-icons/react'
import { coursesApi } from '@/api/endpoints/courses'
import { queryKeys } from '@/api/queryKeys'
import { Alert } from '@/components/ui/Alert'
import { Button, buttonStyles } from '@/components/ui/Button'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Textarea'
import { PageHeader } from '@/components/layout/PageHeader'
import { useAdminCategories } from '@/features/admin/queries'
import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/contexts/ToastContext'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { getErrorMessage } from '@/lib/errors'
import { slugify } from '@/lib/format'
import {
  CourseLevels,
  CourseStatuses,
  courseLevelLabels,
  courseStatusLabels,
} from '@/types/api'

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
  thumbnailUrl: z
    .string()
    .url('Enter a valid image URL.')
    .or(z.literal('')),
  price: z.number().min(0, 'Price cannot be negative.'),
  level: z.number().int().min(1).max(3),
  status: z.number().int().min(1).max(3),
  categoryId: z.string().uuid('Select or enter a valid category UUID.'),
})

type CourseFormValues = z.infer<typeof courseSchema>

interface CourseCreatePageProps {
  audience: 'instructor' | 'admin'
}

export function CourseCreatePage({ audience }: CourseCreatePageProps) {
  useDocumentTitle('Create course')

  const { user } = useAuth()
  const navigate = useNavigate()
  const { toast } = useToast()
  const queryClient = useQueryClient()
  const isAdmin = audience === 'admin'
  const categoriesQuery = useAdminCategories(isAdmin)

  const [slugEdited, setSlugEdited] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CourseFormValues>({
    resolver: zodResolver(courseSchema),
    defaultValues: {
      title: '',
      slug: '',
      description: '',
      thumbnailUrl: '',
      price: 0,
      level: CourseLevels.Beginner,
      status: CourseStatuses.Draft,
      categoryId: '',
    },
  })

  const title = watch('title')

  useEffect(() => {
    if (!slugEdited) {
      setValue('slug', slugify(title), { shouldValidate: false })
    }
  }, [title, slugEdited, setValue])

  const createMutation = useMutation({
    mutationFn: (values: CourseFormValues) =>
      coursesApi.create({
        title: values.title,
        slug: values.slug,
        description: values.description,
        thumbnailUrl: values.thumbnailUrl || null,
        price: values.price,
        level: values.level as 1 | 2 | 3,
        status: values.status as 1 | 2 | 3,
        instructorId: user?.id ?? '',
        categoryId: values.categoryId,
        sections: [],
      }),
    onSuccess: (course) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.courses })
      toast({
        variant: 'success',
        title: 'Course created',
        description: 'Add sections and lessons from the course workspace.',
      })

      navigate(
        isAdmin
          ? '/admin/courses'
          : `/instructor/courses/${course.courseId}`,
      )
    },
    onError: (error) => setSubmitError(getErrorMessage(error)),
  })

  function onSubmit(values: CourseFormValues) {
    setSubmitError(null)
    createMutation.mutate(values)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={isAdmin ? 'Admin' : 'Instructor'}
        title="Create a course"
        description="Courses are created through the real course API. The backend assigns you as the owner automatically."
        actions={
          <Link
            to={isAdmin ? '/admin/courses' : '/instructor/courses'}
            className={buttonStyles({ variant: 'outline', size: 'sm' })}
          >
            Back to courses
          </Link>
        }
      />

      {submitError ? (
        <Alert variant="error" title="Could not create the course">
          {submitError}
        </Alert>
      ) : null}

      {isAdmin && categoriesQuery.isError ? (
        <Alert variant="error" title="Could not load categories">
          {getErrorMessage(categoriesQuery.error)}
        </Alert>
      ) : null}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <Card>
          <CardHeader>
            <CardTitle>Course details</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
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
              {...register('slug', {
                onChange: () => setSlugEdited(true),
              })}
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
              hint="You can change this later from the course workspace."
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
          </CardContent>
        </Card>

        <Alert variant="info" title="Curriculum comes next">
          This API creates the course shell first. Add sections, lessons, and
          media from the course workspace after the course exists.
        </Alert>

        {isAdmin && !categoriesQuery.isLoading && (categoriesQuery.data ?? []).length === 0 ? (
          <Alert variant="warning" title="No categories exist yet">
            Create a category first so the course can reference it.{' '}
            <Link
              to="/admin/categories"
              className="font-semibold underline underline-offset-4"
            >
              Manage categories
            </Link>
          </Alert>
        ) : null}

        <div className="flex flex-wrap items-center gap-3">
          <Button
            type="submit"
            size="lg"
            isLoading={isSubmitting || createMutation.isPending}
            rightIcon={<ArrowRight className="size-4" />}
          >
            Create course
          </Button>
          <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <Info className="size-4" aria-hidden="true" />
            You can edit course details and status from the workspace later.
          </span>
        </div>
      </form>
    </div>
  )
}
