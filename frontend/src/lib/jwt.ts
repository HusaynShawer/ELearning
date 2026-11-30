import { allRoles, type Role } from '@/types/auth'

const NAME_IDENTIFIER_CLAIM =
  'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'
const NAME_CLAIM =
  'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'
const EMAIL_CLAIM =
  'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress'

export interface JwtPayload {
  exp?: number
  role?: unknown
  roles?: unknown
  [key: string]: unknown
}

export function decodeJwt(token: string): JwtPayload | null {
  try {
    const segments = token.split('.')
    if (segments.length < 2) return null

    const normalized = segments[1].replace(/-/g, '+').replace(/_/g, '/')
    const padded = normalized.padEnd(
      Math.ceil(normalized.length / 4) * 4,
      '=',
    )
    const decoded = atob(padded)
    const json = decodeURIComponent(
      decoded
        .split('')
        .map((char) => `%${char.charCodeAt(0).toString(16).padStart(2, '0')}`)
        .join(''),
    )

    return JSON.parse(json) as JwtPayload
  } catch {
    return null
  }
}

export function getTokenExpiry(token: string): number | null {
  const payload = decodeJwt(token)
  return typeof payload?.exp === 'number' ? payload.exp * 1000 : null
}

export function isTokenExpired(token: string, skewSeconds = 30): boolean {
  const expiry = getTokenExpiry(token)
  if (expiry === null) return true
  return expiry <= Date.now() + skewSeconds * 1000
}

export function getRolesFromPayload(payload: JwtPayload): Role[] {
  const raw = payload.role ?? payload.roles
  const values = Array.isArray(raw) ? raw : typeof raw === 'string' ? [raw] : []

  const roles = values.filter(
    (value): value is Role =>
      typeof value === 'string' && allRoles.includes(value as Role),
  )

  return [...new Set(roles)]
}

export function getUserIdFromPayload(payload: JwtPayload): string | null {
  const candidates = [
    payload[NAME_IDENTIFIER_CLAIM],
    payload.nameid,
    payload.sub,
  ]

  for (const candidate of candidates) {
    if (typeof candidate === 'string' && candidate.length > 0) {
      return candidate
    }
  }

  return null
}

export function getNameFromPayload(payload: JwtPayload): string | null {
  const candidates = [payload[NAME_CLAIM], payload.unique_name, payload.name]

  for (const candidate of candidates) {
    if (typeof candidate === 'string' && candidate.length > 0) {
      return candidate
    }
  }

  return null
}

export function getEmailFromPayload(payload: JwtPayload): string | null {
  const candidates = [payload[EMAIL_CLAIM], payload.email]

  for (const candidate of candidates) {
    if (typeof candidate === 'string' && candidate.length > 0) {
      return candidate
    }
  }

  return null
}
