import type { AuthSession } from '@/types/auth'

const STORAGE_KEY = 'elevate.auth.v1'
const EXPIRED_EVENT = 'elevate:auth-expired'

const listeners = new Set<() => void>()

function isAuthSession(value: unknown): value is AuthSession {
  if (!value || typeof value !== 'object') return false
  const session = value as Partial<AuthSession>
  return (
    typeof session.accessToken === 'string' &&
    typeof session.refreshToken === 'string' &&
    typeof session.accessTokenExpiresAt === 'string' &&
    typeof session.refreshTokenExpiresAt === 'string' &&
    !!session.user &&
    typeof session.user.id === 'string' &&
    typeof session.user.email === 'string' &&
    typeof session.user.userName === 'string' &&
    Array.isArray(session.user.roles)
  )
}

function load(): AuthSession | null {
  if (typeof window === 'undefined') return null

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed: unknown = JSON.parse(raw)
    return isAuthSession(parsed) ? parsed : null
  } catch {
    return null
  }
}

let session: AuthSession | null = load()

function emit() {
  for (const listener of listeners) listener()
}

function persist() {
  if (typeof window === 'undefined') return

  try {
    if (session) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session))
    } else {
      window.localStorage.removeItem(STORAGE_KEY)
    }
  } catch {
    // Storage can be unavailable in private browsing; keep in-memory session.
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key !== STORAGE_KEY) return
    session = load()
    emit()
  })
}

export const sessionStore = {
  getSnapshot: () => session,

  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  },

  setSession(next: AuthSession) {
    session = next
    persist()
    emit()
  },

  clearSession() {
    session = null
    persist()
    emit()
  },

  expireSession() {
    session = null
    persist()
    emit()
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event(EXPIRED_EVENT))
    }
  },
}

export const authExpiredEvent = EXPIRED_EVENT
