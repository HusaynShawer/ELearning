import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { enrollmentApi } from '@/api/endpoints/enrollment'
import { queryKeys } from '@/api/queryKeys'
import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/contexts/ToastContext'
import { getErrorMessage } from '@/lib/errors'
import { localLearningStore } from '@/lib/localLearning'

export function useEnroll(courseId: string, courseTitle?: string) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const { toast } = useToast()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => enrollmentApi.enroll(courseId),
    onSuccess: () => {
      if (user) {
        localLearningStore.enroll(user.id, courseId)
      }

      void queryClient.invalidateQueries({
        queryKey: queryKeys.learning(courseId),
      })

      toast({
        variant: 'success',
        title: 'Enrollment complete',
        description: `You are now enrolled in ${courseTitle ?? 'this course'}.`,
      })

      navigate(`/learn/${courseId}`)
    },
    onError: (error) => {
      toast({
        variant: 'error',
        title: 'Could not enroll',
        description: getErrorMessage(error),
      })
    },
  })
}
