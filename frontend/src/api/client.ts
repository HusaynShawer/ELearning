import { ApiError } from '@/lib/errors'
import {
  decodeJwt,
  getRolesFromPayload,
  getUserIdFromPayload,
} from '@/lib/jwt'
import { sessionStore } from '@/lib/session'
import type { AuthSession } from '@/types/auth'
import type {
  RefreshResponse,
  RefreshTokenLoginResponse,
} from '@/types/api'

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '/api').replace(
  /\/$/,
  '',
)

const API_ROOT_URL = /^https?:\/\//i.test(API_BASE_URL)
  ? new URL(API_BASE_URL).origin
  : ''

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  body?: unknown
  headers?: HeadersInit
  auth?: boolean
  signal?: AbortSignal
}

function buildUrl(path: string, root = false): string {
  const base = root ? API_ROOT_URL : API_BASE_URL
  return `${base}${path.startsWith('/') ? path : `/${path}`}`
}

export function mediaUrl(path: string): string {
  const segments = path
    .replace(/^\/+/, '')
    .split('/')
    .map(encodeURIComponent)

  return `${API_BASE_URL}/media/videos/${segments.join('/')}`
}

export function resolveMediaUrl(url: string): string {
  return /^https?:\/\//i.test(url) ? url : mediaUrl(url)
}

async function parseError(response: Response): Promise<ApiError> {
  let message = response.statusText || 'Request failed'
  const details: string[] = []

  try {
    const raw = await response.text()
    if (raw) {
      const data: unknown = JSON.parse(raw)
      if (data && typeof data === 'object') {
        const record = data as Record<string, unknown>

        if (typeof record.message === 'string' && record.message.trim()) {
          message = record.message
        } else if (
          typeof record.title === 'string' &&
          record.title.trim()
        ) {
          message = record.title
        }

        if (record.errors && typeof record.errors === 'object') {
          for (const value of Object.values(
            record.errors as Record<string, unknown>,
          )) {
            if (Array.isArray(value)) {
              for (const item of value) {
                if (typeof item === 'string') details.push(item)
              }
            } else if (typeof value === 'string') {
              details.push(value)
            }
          }
        }
      }
    }
  } catch {
    // Keep the status text when the body is not JSON.
  }

  if (response.status === 401 && !message) {
    message = 'Your session has expired. Please sign in again.'
  }

  if (response.status === 403 && !message) {
    message = 'You do not have permission to perform this action.'
  }

  if (response.status === 404 && !message) {
    message = 'The requested resource was not found.'
  }

  return new ApiError(response.status, message, details)
}

async function rawRequest<T>(
  path: string,
  options: RequestOptions,
  token?: string,
  root = false,
): Promise<T> {
  const headers = new Headers(options.headers)

  let body: BodyInit | undefined
  if (options.body instanceof FormData) {
    body = options.body
  } else if (options.body !== undefined) {
    headers.set('Content-Type', 'application/json')
    body = JSON.stringify(options.body)
  }

  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  const response = await fetch(buildUrl(path, root), {
    method: options.method ?? 'GET',
    headers,
    body,
    signal: options.signal,
    cache: 'no-store',
  })

  if (!response.ok) {
    throw await parseError(response)
  }

  if (response.status === 204) {
    return undefined as T
  }

  const text = await response.text()
  if (!text) {
    return undefined as T
  }

  return JSON.parse(text) as T
}

async function authenticatedRequest<T>(
  path: string,
  options: RequestOptions,
  root: boolean,
): Promise<T> {
  const { auth = true, ...rest } = options
  const session = sessionStore.getSnapshot()

  try {
    return await rawRequest<T>(
      path,
      rest,
      auth ? session?.accessToken : undefined,
      root,
    )
  } catch (error) {
    const canRefresh =
      auth &&
      error instanceof ApiError &&
      error.status === 401 &&
      !!session?.refreshToken

    if (!canRefresh) {
      throw error
    }

    const refreshed = await refreshSession()
    return rawRequest<T>(path, rest, refreshed.accessToken, root)
  }
}

export function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  return authenticatedRequest<T>(path, options, false)
}

export function apiRootRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  return authenticatedRequest<T>(path, options, true)
}

let refreshPromise: Promise<AuthSession> | null = null

export function refreshSession(): Promise<AuthSession> {
  if (refreshPromise) return refreshPromise

  const current = sessionStore.getSnapshot()
  if (!current) {
    return Promise.reject(new ApiError(401, 'You are signed out.'))
  }

  refreshPromise = (async () => {
    try {
      const data = await rawRequest<RefreshResponse>(
        '/RefreshTokenEndpoint/refresh',
        {
          method: 'POST',
          body: { refreshToken: current.refreshToken },
        },
      )

      const next: AuthSession = {
        ...current,
        accessToken: data.token,
        refreshToken: data.refreshToken,
        accessTokenExpiresAt: data.tokenExpiresAtUtc,
        refreshTokenExpiresAt: data.refreshTokenExpiresAtUtc,
      }

      sessionStore.setSession(next)
      return next
    } catch (error) {
      sessionStore.expireSession()
      throw error
    }
  })().finally(() => {
    refreshPromise = null
  })

  return refreshPromise
}

export function createSessionFromLogin(
  data: RefreshTokenLoginResponse,
): AuthSession {
  const payload = decodeJwt(data.token)
  const roles = payload ? getRolesFromPayload(payload) : []
  const userId = data.userId || (payload ? getUserIdFromPayload(payload) : null)

  return {
    accessToken: data.token,
    refreshToken: data.refreshToken,
    accessTokenExpiresAt: data.tokenExpiresAtUtc,
    refreshTokenExpiresAt: data.refreshTokenExpiresAtUtc,
    user: {
      id: userId ?? '',
      email: data.email,
      userName: data.userName,
      roles,
    },
  }
}
