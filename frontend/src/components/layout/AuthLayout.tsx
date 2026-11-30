import { Outlet } from 'react-router-dom'
import { CheckCircle } from '@phosphor-icons/react'
import { Logo } from '@/components/layout/Logo'

const highlights = [
  'Structured courses with sections and lessons',
  'Role-based spaces for students, instructors, and admins',
  'A clean, accessible experience on every screen size',
]

export function AuthLayout() {
  return (
    <div className="grid min-h-dvh bg-background lg:grid-cols-2">
      <aside className="surface-grid hidden flex-col justify-between bg-sidebar p-10 text-sidebar-foreground lg:flex">
        <Logo tone="inverse" />

        <div className="max-w-md">
          <p className="text-xs font-bold tracking-[0.2em] text-sidebar-muted uppercase">
            Welcome to Elevate
          </p>
          <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-white">
            Learn with focus.
            <br />
            Teach with clarity.
          </h1>
          <p className="mt-4 text-base text-sidebar-foreground/80">
            One workspace for discovering courses, building curricula, and
            keeping learning organized.
          </p>

          <ul className="mt-8 space-y-3">
            {highlights.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm">
                <CheckCircle
                  weight="fill"
                  className="mt-0.5 size-5 shrink-0 text-sidebar-muted"
                  aria-hidden="true"
                />
                <span className="text-sidebar-foreground/90">{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-xs text-sidebar-muted">
          Connected to your ELearning backend. No mock data.
        </p>
      </aside>

      <div className="flex min-h-dvh flex-col">
        <header className="flex items-center justify-between p-5 lg:hidden">
          <Logo />
        </header>

        <main
          id="main-content"
          className="flex flex-1 items-center justify-center px-4 py-8 sm:px-6"
        >
          <div className="w-full max-w-md">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
