import { Link, Outlet } from 'react-router-dom'
import { buttonStyles } from '@/components/ui/Button'
import { Logo } from '@/components/layout/Logo'
import { useAuth } from '@/contexts/AuthContext'

const currentYear = new Date().getFullYear()

export function PublicLayout() {
  const { user } = useAuth()

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-4 px-4 sm:px-6 lg:px-8">
          <Logo />

          <nav
            aria-label="Public navigation"
            className="ml-auto hidden items-center gap-6 md:flex"
          >
            <a
              href="/#how-it-works"
              className="text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground"
            >
              How it works
            </a>
            <a
              href="/#roles"
              className="text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground"
            >
              For teams
            </a>
            <Link
              to="/catalog"
              className="text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground"
            >
              Catalog
            </Link>
          </nav>

          <div className="ml-auto flex items-center gap-2 md:ml-0">
            {user ? (
              <Link to="/dashboard" className={buttonStyles({ size: 'sm' })}>
                Go to dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className={buttonStyles({ variant: 'ghost', size: 'sm' })}
                >
                  Sign in
                </Link>
                <Link to="/register" className={buttonStyles({ size: 'sm' })}>
                  Get started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main id="main-content" className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-border bg-card">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-8 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <div>
            <Logo />
            <p className="mt-2 max-w-sm text-sm text-muted-foreground">
              A focused learning platform for students, instructors, and
              administrators.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-sm font-medium text-muted-foreground">
            <Link to="/catalog" className="hover:text-foreground">
              Catalog
            </Link>
            <Link to="/login" className="hover:text-foreground">
              Sign in
            </Link>
            <Link to="/register" className="hover:text-foreground">
              Create account
            </Link>
          </div>
        </div>

        <div className="border-t border-border px-4 py-4 text-center text-xs text-muted-foreground">
          © {currentYear} Elevate. Built on the ELearning API.
        </div>
      </footer>
    </div>
  )
}
