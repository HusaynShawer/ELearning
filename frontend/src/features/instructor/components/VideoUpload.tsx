import { useId, useRef, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { UploadSimple } from '@phosphor-icons/react'
import { lessonsApi } from '@/api/endpoints/lessons'
import { queryKeys } from '@/api/queryKeys'
import { Alert } from '@/components/ui/Alert'
import { Button, buttonStyles } from '@/components/ui/Button'
import { useToast } from '@/contexts/ToastContext'
import { getErrorMessage } from '@/lib/errors'

interface VideoUploadProps {
  courseId: string
  sectionId: string
  lessonId: string
}

export function VideoUpload({
  courseId,
  sectionId,
  lessonId,
}: VideoUploadProps) {
  const inputId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const queryClient = useQueryClient()
  const { toast } = useToast()
  const [file, setFile] = useState<File | null>(null)
  const [uploadError, setUploadError] = useState<string | null>(null)

  const mutation = useMutation({
    mutationFn: () => {
      if (!file) throw new Error('Choose a video file first.')
      return lessonsApi.uploadVideo(lessonId, file)
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.lessons(sectionId),
      })
      void queryClient.invalidateQueries({
        queryKey: queryKeys.sections(courseId),
      })
      void queryClient.invalidateQueries({
        queryKey: queryKeys.course(courseId),
      })
      toast({
        variant: 'success',
        title: 'Video uploaded',
        description:
          'The file is stored on the API server. Streaming still needs a backend static-file endpoint.',
      })
      setFile(null)
      setUploadError(null)
      if (inputRef.current) inputRef.current.value = ''
    },
    onError: (error) => setUploadError(getErrorMessage(error)),
  })

  return (
    <div className="mt-2 space-y-2">
      {uploadError ? (
        <Alert variant="error" title="Upload failed">
          {uploadError}
        </Alert>
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        <label
          htmlFor={inputId}
          className={buttonStyles({
            variant: 'outline',
            size: 'sm',
            className: 'min-h-11 cursor-pointer',
          })}
        >
          <UploadSimple className="size-4" aria-hidden="true" />
          Choose video
        </label>
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept=".mp4,.webm,.mov,video/mp4,video/webm,video/quicktime"
          className="sr-only"
          onChange={(event) => {
            setFile(event.target.files?.[0] ?? null)
            setUploadError(null)
          }}
        />

        <Button
          size="sm"
          isLoading={mutation.isPending}
          disabled={!file}
          onClick={() => mutation.mutate()}
        >
          Upload
        </Button>

        {file ? (
          <span className="max-w-full truncate text-xs text-muted-foreground">
            {file.name} · {(file.size / 1024 / 1024).toFixed(1)} MB
          </span>
        ) : (
          <span className="text-xs text-muted-foreground">
            MP4, WebM, or MOV
          </span>
        )}
      </div>
    </div>
  )
}
