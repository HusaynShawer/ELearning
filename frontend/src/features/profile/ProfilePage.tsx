import {
  Envelope,
  IdentificationBadge,
  ShieldCheck,
  SignOut,
} from '@phosphor-icons/react'
import { Alert } from '@/components/ui/Alert'
import { Avatar } from '@/components/ui/Avatar'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { PageHeader } from '@/components/layout/PageHeader'
import { useAuth } from '@/contexts/AuthContext'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { formatDateTime } from '@/lib/format'

export function ProfilePage() {
  useDocumentTitle('Profile')

  const { user, session, logout } = useAuth()

  if (!user) return null

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Account"
        title="Your profile"
        description="Your identity comes from the signed-in session. The backend currently exposes no profile read or update endpoint."
      />

      <Card>
        <CardContent className="flex flex-col gap-5 pt-5 sm:flex-row sm:items-center sm:justify-between sm:pt-6">
          <div className="flex items-center gap-4">
            <Avatar name={user.userName} size="lg" />
            <div className="min-w-0">
              <p className="truncate text-xl font-extrabold text-foreground">
                {user.userName}
              </p>
              <p className="truncate text-sm text-muted-foreground">
                {user.email}
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {user.roles.map((role) => (
                  <Badge key={role} variant="primary">
                    {role}
                  </Badge>
                ))}
              </div>
            </div>
          </div>

          <Button
            variant="outline"
            leftIcon={<SignOut className="size-4" />}
            onClick={() => void logout()}
          >
            Sign out
          </Button>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Account details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-start gap-3">
              <IdentificationBadge
                weight="duotone"
                className="mt-0.5 size-5 shrink-0 text-primary"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  User ID
                </p>
                <p className="mt-0.5 font-mono text-sm break-all text-foreground">
                  {user.id || '—'}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Envelope
                weight="duotone"
                className="mt-0.5 size-5 shrink-0 text-primary"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Email
                </p>
                <p className="mt-0.5 text-sm break-all text-foreground">
                  {user.email}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <ShieldCheck
                weight="duotone"
                className="mt-0.5 size-5 shrink-0 text-primary"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Roles
                </p>
                <p className="mt-0.5 text-sm text-foreground">
                  {user.roles.join(', ') || 'No roles in token'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Session</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                Access token expires
              </p>
              <p className="mt-0.5 text-sm text-foreground">
                {session ? formatDateTime(session.accessTokenExpiresAt) : '—'}
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                Refresh token expires
              </p>
              <p className="mt-0.5 text-sm text-foreground">
                {session ? formatDateTime(session.refreshTokenExpiresAt) : '—'}
              </p>
            </div>

            <Alert variant="warning" title="Profile editing is unavailable">
              The backend has no profile update, password change, or avatar
              endpoints yet. This page is read-only until those APIs exist.
            </Alert>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
