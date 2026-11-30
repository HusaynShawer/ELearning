import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { LoadingScreen } from '@/components/feedback/LoadingScreen'
import { useAuth } from '@/contexts/AuthContext'

export function RequireAuth() {
  const { user, isReady } = useAuth()
  const location = useLocation()

  if (!isReady) {
    return <LoadingScreen label="Preparing your workspace…" />
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return <Outlet />
}
