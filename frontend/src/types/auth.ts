export const Roles = {
  Student: 'Student',
  Instructor: 'Instructor',
  Admin: 'Admin',
} as const

export type Role = (typeof Roles)[keyof typeof Roles]

export const allRoles: Role[] = [Roles.Student, Roles.Instructor, Roles.Admin]

export interface AuthUser {
  id: string
  email: string
  userName: string
  roles: Role[]
}

export interface AuthSession {
  accessToken: string
  refreshToken: string
  accessTokenExpiresAt: string
  refreshTokenExpiresAt: string
  user: AuthUser
}


export function getPrimaryRole(roles: Role[]): Role | undefined {
  return [Roles.Admin, Roles.Instructor, Roles.Student].find((role) =>
    roles.includes(role),
  )
}
