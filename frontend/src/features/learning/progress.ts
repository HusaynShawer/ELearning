import type { LocalLessonProgress } from '@/lib/localLearning'
import type { Course, CourseLessonSummary } from '@/types/api'

export interface FlatLesson {
  key: string
  sectionIndex: number
  lessonIndex: number
  sectionTitle: string
  lesson: CourseLessonSummary
}

export function lessonKey(sectionIndex: number, lessonIndex: number): string {
  return `${sectionIndex}-${lessonIndex}`
}

export function flattenCourseLessons(course: Course): FlatLesson[] {
  return course.sections.flatMap((section, sectionIndex) =>
    section.lessons.map((lesson, lessonIndex) => ({
      key: lessonKey(sectionIndex, lessonIndex),
      sectionIndex,
      lessonIndex,
      sectionTitle: section.title,
      lesson,
    })),
  )
}

export interface ProgressStats {
  total: number
  completed: number
  percent: number
}

export function getProgressStats(
  course: Course,
  progress: Record<string, LocalLessonProgress>,
): ProgressStats {
  const lessons = flattenCourseLessons(course)
  const total = lessons.length
  const completed = lessons.filter(
    (lesson) => progress[lesson.key]?.completed,
  ).length
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0

  return { total, completed, percent }
}
