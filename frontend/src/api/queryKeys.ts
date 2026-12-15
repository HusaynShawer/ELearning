export const queryKeys = {
  courses: ['courses'] as const,
  course: (courseId: string) => ['courses', courseId] as const,
  sections: (courseId: string) => ['sections', courseId] as const,
  lessons: (sectionId: string) => ['lessons', sectionId] as const,
  categories: ['categories'] as const,
  users: ['users'] as const,
  userCount: ['users', 'count'] as const,
  instructorEnrollments: ['instructor', 'enrollments'] as const,
  myEnrollments: ['enrollments', 'me'] as const,
  learning: (courseId: string) => ['learning', courseId] as const,
}
