import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { createSessionFromLogin, refreshSession } from '@/api/client'
import { authApi } from '@/api/endpoints/auth'
import { isTokenExpired } from '@/lib/jwt'
import { authExpiredEvent, sessionStore } from '@/lib/session'
import type { LoginRequest } from '@/types/api'
import type { AuthSession, AuthUser } from '@/types/auth'

interface AuthContextValue {
  session: AuthSession | null
  user: AuthUser | null
  isReady: boolean
  login: (credentials: LoginRequest) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const session = useSyncExternalStore(
    sessionStore.subscribe,
    sessionStore.getSnapshot,
    sessionStore.getSnapshot,
  )
  const [isReady, setIsReady] = useState(false)
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  useEffect(() => {
    let cancelled = false

    async function bootstrap() {
      const current = sessionStore.getSnapshot()

      if (!current) {
        if (!cancelled) setIsReady(true)
        return
      }

      if (isTokenExpired(current.accessToken, 30)) {
        try {
          await refreshSession()
        } catch {
          // refreshSession clears the expired session.
        }
      }

      if (!cancelled) setIsReady(true)
    }

    void bootstrap()

    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    const handleExpired = () => {
      queryClient.clear()
      navigate('/login?expired=1', { replace: true })
    }

    window.addEventListener(authExpiredEvent, handleExpired)
    return () => window.removeEventListener(authExpiredEvent, handleExpired)
  }, [navigate, queryClient])

  const login = useCallback(
    async (credentials: LoginRequest) => {
      const data = await authApi.login(credentials)
      const next = createSessionFromLogin(data)
      queryClient.clear()
      sessionStore.setSession(next)
    },
    [queryClient],
  )

  const logout = useCallback(async () => {
    const current = sessionStore.getSnapshot()
    sessionStore.clearSession()
    queryClient.clear()
    navigate('/login', { replace: true })

    if (current?.refreshToken) {
      try {
        await authApi.revoke(current.refreshToken)
      } catch {
        // Revoking is best-effort; local session is already cleared.
      }
    }
  }, [navigate, queryClient])

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      user: session?.user ?? null,
      isReady,
      login,
      logout,
    }),
    [session, isReady, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider.')
  }
  return context
}
