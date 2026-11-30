import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BookOpen,
  ChartBar,
  ChalkboardTeacher,
  CheckCircle,
  Compass,
  GraduationCap,
  ShieldCheck,
  Sparkle,
  Target,
  VideoCamera,
} from '@phosphor-icons/react'
import { buttonStyles } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { useAuth } from '@/contexts/AuthContext'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

const features = [
  {
    icon: Compass,
    title: 'A catalog that stays organized',
    description:
      'Search and filter courses by level and price, then open a structured curriculum with sections and lessons.',
  },
  {
    icon: VideoCamera,
    title: 'Lessons built for focus',
    description:
      'Move through video and article lessons in a distraction-free player, with a curriculum sidebar that keeps you oriented.',
  },
  {
    icon: ChartBar,
    title: 'Teaching tools that fit',
    description:
      'Create courses, add sections and lessons, upload media, and review enrollments from one instructor workspace.',
  },
  {
    icon: ShieldCheck,
    title: 'Role-aware by design',
    description:
      'Students, instructors, and administrators each get a focused workspace with protected routes and clear permissions.',
  },
]

const roles = [
  {
    icon: GraduationCap,
    name: 'Students',
    description:
      'Browse the catalog, enroll in courses, and learn through a clean lesson player with progress tracking.',
    points: ['Course catalog', 'Enrollment', 'Lesson player', 'My learning'],
  },
  {
    icon: ChalkboardTeacher,
    name: 'Instructors',
    description:
      'Build a curriculum section by section, add lessons, upload videos, and keep an eye on enrollments.',
    points: ['Create courses', 'Curriculum builder', 'Video uploads', 'Students'],
  },
  {
    icon: ShieldCheck,
    name: 'Administrators',
    description:
      'Manage categories, review every course, and keep track of the people using the platform.',
    points: ['Categories', 'User directory', 'Course oversight', 'Platform stats'],
  },
]

const steps = [
  {
    number: '01',
    title: 'Create an account',
    description:
      'Register in a few seconds. New accounts start as students, ready to explore the catalog.',
  },
  {
    number: '02',
    title: 'Find your course',
    description:
      'Browse by level or price, open the curriculum, and enroll in the course that fits your goals.',
  },
  {
    number: '03',
    title: 'Start learning',
    description:
      'Open the lesson player, work through each section, and keep your place as you go.',
  },
]

export function LandingPage() {
  useDocumentTitle('Learn, teach, grow')

  const { user } = useAuth()
  const primaryAction = user ? '/dashboard' : '/register'
  const primaryLabel = user ? 'Go to dashboard' : 'Create free account'

  return (
    <div>
      <section className="surface-grid relative overflow-hidden border-b border-border">
        <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-16 lg:px-8 lg:py-24">
          <div className="animate-fade-up">
            <Badge variant="primary" className="gap-1.5">
              <Sparkle weight="fill" className="size-3.5" aria-hidden="true" />
              A focused learning workspace
            </Badge>

            <h1 className="mt-5 text-4xl leading-[1.08] font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              Learn with focus.
              <br />
              <span className="text-primary">Teach with clarity.</span>
            </h1>

            <p className="mt-5 max-w-xl text-base text-muted-foreground sm:text-lg">
              Elevate brings course discovery, structured curricula, and
              teaching tools into one calm workspace — for students,
              instructors, and administrators.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                to={primaryAction}
                className={buttonStyles({ size: 'lg' })}
              >
                {primaryLabel}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>

              <Link
                to="/catalog"
                className={buttonStyles({ variant: 'outline', size: 'lg' })}
              >
                Browse the catalog
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
              {['Role-based access', 'Structured courses', 'Accessible by default'].map(
                (item) => (
                  <span key={item} className="inline-flex items-center gap-1.5">
                    <CheckCircle
                      weight="fill"
                      className="size-4 text-primary"
                      aria-hidden="true"
                    />
                    {item}
                  </span>
                ),
              )}
            </div>
          </div>

          <div className="relative animate-fade-up lg:justify-self-end">
            <div
              aria-hidden="true"
              className="absolute -top-6 -right-4 size-24 rounded-3xl bg-accent-soft"
            />
            <div
              aria-hidden="true"
              className="absolute -bottom-5 -left-5 size-16 rounded-2xl bg-primary-soft"
            />

            <div className="relative rounded-card border border-border bg-card p-5 sm:p-6">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="flex size-11 items-center justify-center rounded-xl bg-primary-soft text-primary">
                    <BookOpen
                      weight="duotone"
                      className="size-6"
                      aria-hidden="true"
                    />
                  </span>
                  <div>
                    <p className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
                      Course preview
                    </p>
                    <p className="text-sm font-bold text-foreground">
                      Data structures essentials
                    </p>
                  </div>
                </div>
                <Badge variant="accent">Beginner</Badge>
              </div>

              <div className="mt-5 space-y-2.5">
                {[
                  { title: 'Welcome and setup', type: 'Video', done: true },
                  { title: 'Arrays and lists', type: 'Article', done: true },
                  { title: 'Stacks and queues', type: 'Video', done: false },
                  { title: 'Practice checkpoint', type: 'Quiz', done: false },
                ].map((lesson, index) => (
                  <div
                    key={lesson.title}
                    className="flex items-center gap-3 rounded-xl border border-border bg-background px-3.5 py-3"
                  >
                    <span
                      className={
                        lesson.done
                          ? 'flex size-7 items-center justify-center rounded-full bg-success-soft text-success'
                          : 'flex size-7 items-center justify-center rounded-full bg-muted text-xs font-bold text-muted-foreground'
                      }
                    >
                      {lesson.done ? (
                        <CheckCircle
                          weight="fill"
                          className="size-4"
                          aria-hidden="true"
                        />
                      ) : (
                        index + 1
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {lesson.title}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {lesson.type}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-5 rounded-xl bg-primary-soft p-3.5">
                <div className="flex items-center justify-between text-xs font-semibold text-primary-soft-foreground">
                  <span>Course progress</span>
                  <span>50%</span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/70">
                  <div className="h-full w-1/2 rounded-full bg-primary" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="max-w-2xl">
          <p className="text-xs font-bold tracking-[0.16em] text-primary uppercase">
            Why Elevate
          </p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            Everything you need to keep learning moving
          </h2>
          <p className="mt-3 text-base text-muted-foreground">
            A clean interface on top of a real course API — no mock data, no
            dead ends.
          </p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {features.map((feature) => {
            const Icon = feature.icon

            return (
              <div
                key={feature.title}
                className="rounded-card border border-border bg-card p-5 sm:p-6"
              >
                <span className="flex size-11 items-center justify-center rounded-xl bg-primary-soft text-primary">
                  <Icon
                    weight="duotone"
                    className="size-6"
                    aria-hidden="true"
                  />
                </span>
                <h3 className="mt-4 text-base font-bold text-foreground">
                  {feature.title}
                </h3>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  {feature.description}
                </p>
              </div>
            )
          })}
        </div>
      </section>

      <section
        id="roles"
        className="border-y border-border bg-card py-16 lg:py-20"
      >
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold tracking-[0.16em] text-primary uppercase">
              Built for every role
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
              One platform, three focused workspaces
            </h2>
          </div>

          <div className="mt-10 grid gap-4 lg:grid-cols-3">
            {roles.map((role) => {
              const Icon = role.icon

              return (
                <div
                  key={role.name}
                  className="flex flex-col rounded-card border border-border bg-background p-6"
                >
                  <span className="flex size-12 items-center justify-center rounded-2xl bg-primary text-on-primary">
                    <Icon
                      weight="fill"
                      className="size-6"
                      aria-hidden="true"
                    />
                  </span>
                  <h3 className="mt-4 text-lg font-bold text-foreground">
                    {role.name}
                  </h3>
                  <p className="mt-1.5 text-sm text-muted-foreground">
                    {role.description}
                  </p>

                  <ul className="mt-4 space-y-2">
                    {role.points.map((point) => (
                      <li
                        key={point}
                        className="flex items-center gap-2 text-sm text-foreground"
                      >
                        <CheckCircle
                          weight="fill"
                          className="size-4 text-primary"
                          aria-hidden="true"
                        />
                        {point}
                      </li>
                    ))}
                  </ul>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <section
        id="how-it-works"
        className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20"
      >
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <p className="text-xs font-bold tracking-[0.16em] text-primary uppercase">
              How it works
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
              From discovery to your first lesson
            </h2>
            <p className="mt-3 text-base text-muted-foreground">
              A simple path into the platform. Your account, your courses, and
              your progress — all in one place.
            </p>

            <div className="mt-6 flex items-center gap-3 rounded-xl border border-border bg-card p-4">
              <Target
                weight="duotone"
                className="size-6 shrink-0 text-primary"
                aria-hidden="true"
              />
              <p className="text-sm text-muted-foreground">
                Tip: instructors and admins are provisioned by role in the
                backend, so the right tools appear automatically.
              </p>
            </div>
          </div>

          <ol className="space-y-4">
            {steps.map((step) => (
              <li
                key={step.number}
                className="flex gap-4 rounded-card border border-border bg-card p-5"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-sm font-extrabold text-accent-soft-foreground">
                  {step.number}
                </span>
                <div>
                  <h3 className="text-base font-bold text-foreground">
                    {step.title}
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {step.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="px-4 pb-16 sm:px-6 lg:px-8 lg:pb-20">
        <div className="surface-grid mx-auto flex w-full max-w-6xl flex-col items-start gap-6 rounded-card bg-sidebar p-8 text-sidebar-foreground sm:p-10 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Ready to start?
            </h2>
            <p className="mt-2 text-sm text-sidebar-foreground/80 sm:text-base">
              Join the platform, explore the catalog, and make your next course
              count.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              to={primaryAction}
              className={buttonStyles({ variant: 'accent', size: 'lg' })}
            >
              {primaryLabel}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link
              to="/login"
              className={buttonStyles({
                variant: 'outline',
                size: 'lg',
                className:
                  'border-white/25 bg-transparent text-white hover:bg-white/10',
              })}
            >
              Sign in
            </Link>
          </div>
        </div>
      </section>

    </div>
  )
}
