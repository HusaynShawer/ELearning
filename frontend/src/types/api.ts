export const CourseLevels = {
  Beginner: 1,
  Intermediate: 2,
  Advanced: 3,
} as const

export type CourseLevel = (typeof CourseLevels)[keyof typeof CourseLevels]

export const courseLevelLabels: Record<CourseLevel, string> = {
  [CourseLevels.Beginner]: 'Beginner',
  [CourseLevels.Intermediate]: 'Intermediate',
  [CourseLevels.Advanced]: 'Advanced',
}

export const CourseStatuses = {
  Draft: 1,
  Published: 2,
  Archived: 3,
} as const

export type CourseStatus = (typeof CourseStatuses)[keyof typeof CourseStatuses]

export const courseStatusLabels: Record<CourseStatus, string> = {
  [CourseStatuses.Draft]: 'Draft',
  [CourseStatuses.Published]: 'Published',
  [CourseStatuses.Archived]: 'Archived',
}

export const LessonTypes = {
  Video: 1,
  Article: 2,
  Quiz: 3,
} as const

export type LessonType = (typeof LessonTypes)[keyof typeof LessonTypes]

export const lessonTypeLabels: Record<LessonType, string> = {
  [LessonTypes.Video]: 'Video',
  [LessonTypes.Article]: 'Article',
  [LessonTypes.Quiz]: 'Quiz',
}

export const EnrollmentStatuses = {
  Active: 1,
  Completed: 2,
  Cancelled: 3,
  Expired: 4,
} as const

export type EnrollmentStatus =
  (typeof EnrollmentStatuses)[keyof typeof EnrollmentStatuses]

export const enrollmentStatusLabels: Record<EnrollmentStatus, string> = {
  [EnrollmentStatuses.Active]: 'Active',
  [EnrollmentStatuses.Completed]: 'Completed',
  [EnrollmentStatuses.Cancelled]: 'Cancelled',
  [EnrollmentStatuses.Expired]: 'Expired',
}

export interface RegisterRequest {
  userName: string
  email: string
  fullName: string
  password: string
  confirmPassword: string
}

export interface RegisterResponse {
  userId: string
}

export interface LoginRequest {
  email: string
  password: string
}

export interface LoginResponse {
  token: string
  userId: string
  email: string
  userName: string
}

export interface RefreshTokenLoginResponse extends LoginResponse {
  tokenExpiresAtUtc: string
  refreshToken: string
  refreshTokenExpiresAtUtc: string
}

export interface RefreshResponse {
  token: string
  tokenExpiresAtUtc: string
  refreshToken: string
  refreshTokenExpiresAtUtc: string
}

export interface Category {
  id: string
  name: string
  slug: string
}

export interface CategoryRequest {
  name: string
  slug: string
}

export type CreateCategoryRequest = CategoryRequest
export type UpdateCategoryRequest = CategoryRequest

export interface CourseLessonSummary {
  title: string
  type: LessonType
  contentUrl: string | null
  durationSeconds: number
  order: number
  isFreePreview: boolean
}

export interface CourseSectionSummary {
  title: string
  order: number
  lessons: CourseLessonSummary[]
}

export interface Course {
  courseId: string
  title: string
  slug: string
  description: string
  thumbnailUrl: string | null
  price: number
  level: CourseLevel
  status: CourseStatus
  instructorId: string
  categoryId: string
  sections: CourseSectionSummary[]
}

export interface CourseLessonRequest {
  title: string
  order: number
  type: LessonType
  contentUrl: string | null
  durationSeconds: number
  isFreePreview: boolean
}

export interface CourseSectionRequest {
  title: string
  order: number
  lessons: CourseLessonRequest[]
}

export interface CourseRequest {
  title: string
  slug: string
  description: string
  thumbnailUrl: string | null
  price: number
  level: CourseLevel
  status: CourseStatus
  instructorId: string
  categoryId: string
  sections: CourseSectionRequest[]
}

export interface SectionLessonSummary {
  title: string | null
  type: LessonType
  contentUrl: string | null
  durationSeconds: number
  order: number
  isFreePreview: boolean
}

export interface Section {
  id: string
  courseId: string
  title: string
  order: number
  lessons: SectionLessonSummary[]
}

export interface CreateSectionRequest {
  courseId: string
  title: string
  order: number
  lessons: CourseLessonRequest[]
}

export type SectionRequest = CreateSectionRequest
export type UpdateSectionRequest = CreateSectionRequest

export interface Lesson {
  id: string
  sectionId: string
  title: string
  type: LessonType
  contentUrl: string | null
  durationSeconds: number
  order: number
  isFreePreview: boolean
}

export interface CreateLessonRequest {
  sectionId: string
  title: string
  type: LessonType
  contentUrl: string | null
  durationSeconds: number
  order: number
  isFreePreview: boolean
}

export type LessonRequest = CreateLessonRequest
export type UpdateLessonRequest = CreateLessonRequest

export interface EnrollmentSummary {
  id: string
  courseId: string
  status: EnrollmentStatus
}

export interface MyEnrollment {
  id: string
  courseId: string
  courseName: string | null
  status: EnrollmentStatus
  enrolledAtUtc: string | null
}

export interface UploadVideoResponse {
  message: string
}
