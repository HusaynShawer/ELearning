import { apiRequest } from '@/api/client'
import type {
  CreateLessonRequest,
  Lesson,
  UploadVideoResponse,
} from '@/types/api'

export const lessonsApi = {
  list(sectionId: string) {
    return apiRequest<Lesson[]>(
      `/Lesson?sectionId=${encodeURIComponent(sectionId)}`,
    )
  },

  create(body: CreateLessonRequest) {
    return apiRequest<Lesson>('/Lesson', {
      method: 'POST',
      body,
    })
  },

  uploadVideo(lessonId: string, file: File) {
    const form = new FormData()
    form.append('video', file)

    return apiRequest<UploadVideoResponse>(
      `/Lesson/${encodeURIComponent(lessonId)}/video`,
      {
        method: 'POST',
        body: form,
      },
    )
  },
}
