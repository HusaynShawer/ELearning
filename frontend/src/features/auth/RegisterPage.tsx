import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { ArrowRight, Eye, EyeSlash } from '@phosphor-icons/react'
import { authApi } from '@/api/endpoints/auth'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { useToast } from '@/contexts/ToastContext'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { getErrorMessage } from '@/lib/errors'

const registerSchema = z
  .object({
    fullName: z
      .string()
      .min(3, 'Full name must be at least 3 characters.'),
    userName: z
      .string()
      .min(3, 'Username must be at least 3 characters.')
      .max(64, 'Username is too long.'),
    email: z.string().email('Enter a valid email address.'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters.')
      .regex(/[A-Z]/, 'Password must include an uppercase letter.')
      .regex(/[0-9]/, 'Password must include a number.'),
    confirmPassword: z.string().min(1, 'Confirm your password.'),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  })

type RegisterFormValues = z.infer<typeof registerSchema>

export function RegisterPage() {
  useDocumentTitle('Create account')

  const navigate = useNavigate()
  const { toast } = useToast()
  const [showPassword, setShowPassword] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: '',
      userName: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  })

  async function onSubmit(values: RegisterFormValues) {
    setSubmitError(null)

    try {
      await authApi.register(values)
      toast({
        variant: 'success',
        title: 'Account created',
        description: 'Sign in with your new credentials to continue.',
      })
      navigate('/login', {
        replace: true,
        state: { email: values.email },
      })
    } catch (error) {
      setSubmitError(getErrorMessage(error))
    }
  }

  return (
    <div className="animate-fade-up">
      <p className="text-xs font-bold tracking-[0.16em] text-primary uppercase">
        Get started
      </p>
      <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
        Create your account
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        New accounts start with the Student role. Instructor and admin roles
        must be assigned outside this frontend, directly in the identity
        store.
      </p>

      {submitError ? (
        <Alert variant="error" className="mt-6" title="Registration failed">
          {submitError}
        </Alert>
      ) : null}

      <form
        className="mt-6 space-y-4"
        onSubmit={handleSubmit(onSubmit)}
        noValidate
      >
        <Input
          label="Full name"
          autoComplete="name"
          placeholder="Your full name"
          error={errors.fullName?.message}
          {...register('fullName')}
        />

        <Input
          label="Username"
          autoComplete="username"
          placeholder="your-handle"
          error={errors.userName?.message}
          {...register('userName')}
        />

        <Input
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register('email')}
        />

        <Input
          label="Password"
          type={showPassword ? 'text' : 'password'}
          autoComplete="new-password"
          placeholder="Create a password"
          hint="At least 8 characters, including an uppercase letter and a number."
          error={errors.password?.message}
          rightElement={
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? (
                <EyeSlash className="size-4" aria-hidden="true" />
              ) : (
                <Eye className="size-4" aria-hidden="true" />
              )}
            </button>
          }
          {...register('password')}
        />

        <Input
          label="Confirm password"
          type={showPassword ? 'text' : 'password'}
          autoComplete="new-password"
          placeholder="Repeat your password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />

        <Button
          type="submit"
          size="lg"
          fullWidth
          isLoading={isSubmitting}
          rightIcon={<ArrowRight className="size-4" />}
        >
          Create account
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account?{' '}
        <Link
          to="/login"
          className="font-semibold text-primary underline-offset-4 hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  )
}
