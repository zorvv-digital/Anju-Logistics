import type { LrDraft, LrErrors } from "@/domain/bookingForm"

export interface SectionProps {
  draft: LrDraft
  errors: LrErrors
  set: <K extends keyof LrDraft>(key: K, value: LrDraft[K]) => void
}
