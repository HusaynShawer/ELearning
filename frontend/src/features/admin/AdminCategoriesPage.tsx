import { useEffect, useMemo, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import {
  Check,
  MagnifyingGlass,
  PencilSimple,
  Plus,
  Tag,
  Trash,
  X,
} from '@phosphor-icons/react'
import { categoriesApi } from '@/api/endpoints/categories'
import { queryKeys } from '@/api/queryKeys'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { Input } from '@/components/ui/Input'
import { Skeleton } from '@/components/ui/Skeleton'
import { StatCard } from '@/components/ui/StatCard'
import { ErrorState } from '@/components/feedback/ErrorState'
import { PageHeader } from '@/components/layout/PageHeader'
import { useAdminCategories } from '@/features/admin/queries'
import { useToast } from '@/contexts/ToastContext'
import { useDebounce } from '@/hooks/useDebounce'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { getErrorMessage } from '@/lib/errors'
import { slugify } from '@/lib/format'
import type { Category } from '@/types/api'

const categorySchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters.'),
  slug: z
    .string()
    .min(2, 'Slug must be at least 2 characters.')
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      'Use lowercase letters, numbers, and single hyphens.',
    ),
})

type CategoryFormValues = z.infer<typeof categorySchema>

export function AdminCategoriesPage() {
  useDocumentTitle('Categories')

  const categoriesQuery = useAdminCategories()
  const queryClient = useQueryClient()
  const { toast } = useToast()
  const [search, setSearch] = useState('')
  const [slugEdited, setSlugEdited] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
  const debouncedSearch = useDebounce(search, 250)

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: { name: '', slug: '' },
  })

  const name = watch('name')

  useEffect(() => {
    if (!slugEdited) {
      setValue('slug', slugify(name), { shouldValidate: false })
    }
  }, [name, slugEdited, setValue])

  useEffect(() => {
    if (editingCategory) {
      reset({ name: editingCategory.name, slug: editingCategory.slug })
    }
  }, [editingCategory, reset])

  const mutation = useMutation({
    mutationFn: (values: CategoryFormValues) =>
      editingCategory
        ? categoriesApi.update(editingCategory.id, values)
        : categoriesApi.create(values),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.categories })
      toast({
        variant: 'success',
        title: editingCategory ? 'Category updated' : 'Category created',
      })
      reset({ name: '', slug: '' })
      setEditingCategory(null)
      setSlugEdited(false)
      setSubmitError(null)
    },
    onError: (error) => setSubmitError(getErrorMessage(error)),
  })

  const deleteMutation = useMutation({
    mutationFn: (categoryId: string) => categoriesApi.remove(categoryId),
    onSuccess: (_data, categoryId) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.categories })
      toast({ variant: 'success', title: 'Category deleted' })
      setConfirmDeleteId(null)

      if (editingCategory?.id === categoryId) {
        setEditingCategory(null)
        setSlugEdited(false)
        reset({ name: '', slug: '' })
      }
    },
    onError: (error) =>
      toast({
        variant: 'error',
        title: 'Could not delete the category',
        description: getErrorMessage(error),
      }),
  })

  const categories = categoriesQuery.data ?? []

  const filtered = useMemo(() => {
    const term = debouncedSearch.trim().toLowerCase()
    if (!term) return categories
    return categories.filter((category) =>
      `${category.name} ${category.slug}`.toLowerCase().includes(term),
    )
  }, [categories, debouncedSearch])

  function startEditing(category: Category) {
    setEditingCategory(category)
    setSlugEdited(true)
    setSubmitError(null)
    setConfirmDeleteId(null)
  }

  function cancelEditing() {
    setEditingCategory(null)
    setSlugEdited(false)
    setSubmitError(null)
    reset({ name: '', slug: '' })
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin"
        title="Categories"
        description="Create, edit, and remove the catalog taxonomy."
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <StatCard
          label="Categories"
          value={categories.length}
          icon={<Tag className="size-5" aria-hidden="true" />}
        />
        <StatCard
          label="Management"
          value="Full CRUD"
          hint="Create, edit, and delete categories"
        />
      </div>

      <Alert variant="info" title="Category management is available">
        Categories can now be created, edited, and deleted. A category that
        still has courses cannot be deleted.
      </Alert>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
        <Card>
          <CardHeader>
            <CardTitle>Category list</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="max-w-md">
              <Input
                aria-label="Search categories"
                placeholder="Search by name or slug"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                leftElement={
                  <MagnifyingGlass className="size-4" aria-hidden="true" />
                }
                rightElement={
                  search ? (
                    <button
                      type="button"
                      onClick={() => setSearch('')}
                      className="pointer-events-auto rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                      aria-label="Clear search"
                    >
                      <X className="size-4" aria-hidden="true" />
                    </button>
                  ) : undefined
                }
              />
            </div>

            {categoriesQuery.isLoading ? (
              <div className="space-y-2">
                <Skeleton className="h-14 w-full rounded-xl" />
                <Skeleton className="h-14 w-full rounded-xl" />
                <Skeleton className="h-14 w-full rounded-xl" />
              </div>
            ) : categoriesQuery.isError ? (
              <ErrorState
                title="Could not load categories"
                error={categoriesQuery.error}
                onRetry={() => void categoriesQuery.refetch()}
              />
            ) : categories.length === 0 ? (
              <EmptyState
                className="border-0 bg-transparent py-8"
                icon={
                  <Tag
                    weight="duotone"
                    className="size-7"
                    aria-hidden="true"
                  />
                }
                title="No categories yet"
                description="Create the first category so instructors and admins can categorize courses."
              />
            ) : filtered.length === 0 ? (
              <EmptyState
                className="border-0 bg-transparent py-8"
                icon={
                  <MagnifyingGlass
                    weight="duotone"
                    className="size-7"
                    aria-hidden="true"
                  />
                }
                title="No categories match your search"
                description="Try a different name or slug."
              />
            ) : (
              <ul className="divide-y divide-border rounded-xl border border-border">
                {filtered.map((category) => (
                  <li key={category.id} className="px-4 py-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
                        <Tag className="size-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-foreground">
                          {category.name}
                        </p>
                        <p className="truncate font-mono text-xs text-muted-foreground">
                          {category.slug}
                        </p>
                      </div>
                      <p className="font-mono text-xs break-all text-muted-foreground">
                        {category.id}
                      </p>
                      <div className="flex flex-wrap items-center gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => startEditing(category)}
                          leftIcon={<PencilSimple className="size-4" />}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-destructive hover:bg-destructive-soft"
                          onClick={() =>
                            setConfirmDeleteId((current) =>
                              current === category.id ? null : category.id,
                            )
                          }
                          leftIcon={<Trash className="size-4" />}
                        >
                          Delete
                        </Button>
                      </div>
                    </div>

                    {confirmDeleteId === category.id ? (
                      <div className="mt-3 flex flex-wrap items-center gap-2 rounded-lg border border-destructive/25 bg-destructive-soft px-3 py-2">
                        <p className="min-w-0 flex-1 text-xs font-semibold text-destructive-soft-foreground">
                          Delete “{category.name}”?
                        </p>
                        <Button
                          variant="danger"
                          size="sm"
                          isLoading={deleteMutation.isPending}
                          onClick={() => deleteMutation.mutate(category.id)}
                        >
                          Delete category
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setConfirmDeleteId(null)}
                        >
                          Cancel
                        </Button>
                      </div>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>
              {editingCategory ? 'Edit category' : 'Create category'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {submitError ? (
              <Alert
                variant="error"
                className="mb-4"
                title={
                  editingCategory
                    ? 'Could not update'
                    : 'Could not create'
                }
              >
                {submitError}
              </Alert>
            ) : null}

            <form
              onSubmit={handleSubmit((values) => mutation.mutate(values))}
              className="space-y-4"
              noValidate
            >
              <Input
                label="Name"
                placeholder="e.g. Web development"
                error={errors.name?.message}
                {...register('name')}
              />

              <Input
                label="Slug"
                placeholder="web-development"
                hint="Must be unique."
                error={errors.slug?.message}
                {...register('slug', {
                  onChange: () => setSlugEdited(true),
                })}
              />

              <Button
                type="submit"
                fullWidth
                isLoading={isSubmitting || mutation.isPending}
                leftIcon={
                  editingCategory ? (
                    <Check className="size-4" />
                  ) : (
                    <Plus className="size-4" />
                  )
                }
              >
                {editingCategory ? 'Save changes' : 'Create category'}
              </Button>

              {editingCategory ? (
                <Button
                  type="button"
                  variant="ghost"
                  fullWidth
                  onClick={cancelEditing}
                >
                  Cancel edit
                </Button>
              ) : null}
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
