import { Exam } from '@phosphor-icons/react'
import { UnavailablePage } from '@/features/learning/UnavailablePage'

export function QuizzesPage() {
  return (
    <UnavailablePage
      title="Quizzes and results"
      description="Quizzes are part of the course model as a lesson type, but there is no quiz workflow in the API yet."
      icon={
        <Exam
          weight="duotone"
          className="size-6"
          aria-hidden="true"
        />
      }
      missing={[
        'No quiz, question, option, or answer endpoints.',
        'No quiz attempt or submission endpoints.',
        'No results or grading endpoints.',
        'LessonType.Quiz is only an enum marker on a lesson.',
      ]}
    />
  )
}
