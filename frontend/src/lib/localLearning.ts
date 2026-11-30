import { useSyncExternalStore } from 'react'

const STORAGE_KEY = 'elevate.learning.v1'

export interface LocalEnrollment {
  courseId: string
  enrolledAt: string
}

export interface LocalLessonProgress {
  completed: boolean
  updatedAt: string
}

export interface LearningState {
  enrollments: Record<string, LocalEnrollment[]>
  progress: Record<string, Record<string, Record<string, LocalLessonProgress>>>
}

const emptyState: LearningState = { enrollments: {}, progress: {} }
const listeners = new Set<() => void>()

function load(): LearningState {
  if (typeof window === 'undefined') return emptyState

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return emptyState
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return emptyState

    const candidate = parsed as Partial<LearningState>
    return {
      enrollments:
        candidate.enrollments && typeof candidate.enrollments === 'object'
          ? candidate.enrollments
          : {},
      progress:
        candidate.progress && typeof candidate.progress === 'object'
          ? candidate.progress
          : {},
    }
  } catch {
    return emptyState
  }
}

let state: LearningState = load()

function emit() {
  for (const listener of listeners) listener()
}

function persist() {
  if (typeof window === 'undefined') return

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Keep the in-memory state when storage is unavailable.
  }
}

function update(next: LearningState) {
  state = next
  persist()
  emit()
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key !== STORAGE_KEY) return
    state = load()
    emit()
  })
}

export const localLearningStore = {
  getSnapshot: () => state,

  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  },

  getEnrollments(userId: string): LocalEnrollment[] {
    return state.enrollments[userId] ?? []
  },

  isEnrolled(userId: string, courseId: string): boolean {
    return (state.enrollments[userId] ?? []).some(
      (enrollment) => enrollment.courseId === courseId,
    )
  },

  enroll(userId: string, courseId: string) {
    if (localLearningStore.isEnrolled(userId, courseId)) return

    const existing = state.enrollments[userId] ?? []
    update({
      ...state,
      enrollments: {
        ...state.enrollments,
        [userId]: [
          ...existing,
          { courseId, enrolledAt: new Date().toISOString() },
        ],
      },
    })
  },

  getCourseProgress(
    userId: string,
    courseId: string,
  ): Record<string, LocalLessonProgress> {
    return state.progress[userId]?.[courseId] ?? {}
  },

  setLessonComplete(
    userId: string,
    courseId: string,
    lessonKey: string,
    completed: boolean,
  ) {
    const userProgress = state.progress[userId] ?? {}
    const courseProgress = userProgress[courseId] ?? {}

    update({
      ...state,
      progress: {
        ...state.progress,
        [userId]: {
          ...userProgress,
          [courseId]: {
            ...courseProgress,
            [lessonKey]: {
              completed,
              updatedAt: new Date().toISOString(),
            },
          },
        },
      },
    })
  },

  resetCourseProgress(userId: string, courseId: string) {
    const userProgress = state.progress[userId]
    if (!userProgress || !userProgress[courseId]) return

    const nextCourseProgress = { ...userProgress }
    delete nextCourseProgress[courseId]

    update({
      ...state,
      progress: {
        ...state.progress,
        [userId]: nextCourseProgress,
      },
    })
  },
}

export function useLocalLearningState(): LearningState {
  return useSyncExternalStore(
    localLearningStore.subscribe,
    localLearningStore.getSnapshot,
    localLearningStore.getSnapshot,
  )
}
