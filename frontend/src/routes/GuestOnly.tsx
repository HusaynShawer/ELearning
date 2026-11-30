import { Navigate, Outlet } from 'react-router-dom'
import { LoadingScreen } from '@/components/feedback/LoadingScreen'
import { useAuth } from '@/contexts/AuthContext'

export function GuestOnly() {
  const { user, isReady } = useAuth()

  if (!isReady) {
    return <LoadingScreen label="Loading…" />
  }

  if (user) {
    return <Navigate to="/dashboard" replace />
  }

  return <Outlet />
}
