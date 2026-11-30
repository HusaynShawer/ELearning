import { SealCheck } from '@phosphor-icons/react'
import { UnavailablePage } from '@/features/learning/UnavailablePage'

export function CertificatesPage() {
  return (
    <UnavailablePage
      title="Certificates"
      description="Certificates depend on completion tracking and a certificate service, neither of which exists in the backend yet."
      icon={
        <SealCheck
          weight="duotone"
          className="size-6"
          aria-hidden="true"
        />
      }
      missing={[
        'No endpoint to mark an enrollment or course as completed.',
        'No certificate issue, list, or download endpoints.',
        'No lesson progress read or write endpoints.',
        'No PDF generation or verification service.',
      ]}
    />
  )
}
