import { useState } from "react"
import { billingPartyId, nextLrNo } from "@/domain/bookings"
import { checkBooking, draftFromLr, emptyDraft, toBookingInput, type LrDraft, type LrErrors } from "@/domain/bookingForm"
import { sum } from "@/domain/money"
import type { Company, Lr } from "@/domain/types"
import { saveBooking } from "@/services/bookings"
import { useData } from "@/store/dataStore"
import { useSession } from "@/store/sessionStore"

const savedGst = (partyId: string | null) => useData.getState().parties.find((p) => p.id === partyId)?.gst ?? ""

/** Fields that decide who is billed, so changing one can also settle a GST error */
const GST_FIELDS: (keyof LrDraft)[] = ["billingGst", "billTo", "billToPartyId", "consignorId", "consigneeId"]

/** Everything behind the booking form: what is typed, what is wrong with it, and saving it. */
export function useBookingForm(existing: Lr | null) {
  const lrs = useData((s) => s.lrs)
  const companyOnScreen = useSession((s) => s.company)
  const received = sum(existing?.receipts)
  // Deductions settle part of the freight just like payments do
  const ownerPaid = sum(existing?.ownerPayments) + sum(existing?.ownerDeductions)

  const [draft, setDraft] = useState<LrDraft>(() => {
    if (existing) return draftFromLr(existing, savedGst)
    const company: Company = companyOnScreen === "roadways" ? "roadways" : "logistics"
    return emptyDraft(company, nextLrNo(lrs, company))
  })
  const [errors, setErrors] = useState<LrErrors>({})

  const set = <K extends keyof LrDraft>(key: K, value: LrDraft[K]) => {
    setDraft((d) => {
      const next = { ...d, [key]: value }
      // New billing party → fill in the GST we have on file for it (empty if none yet)
      const payer = billingPartyId(next)
      if (payer !== billingPartyId(d)) next.billingGst = savedGst(payer)
      return next
    })
    setErrors((e) => ({ ...e, [key]: undefined, ...(GST_FIELDS.includes(key) && { billingGst: undefined }) }))
  }

  const changeCompany = (company: Company) => setDraft((d) => ({ ...d, company, lrNo: String(nextLrNo(lrs, company)) }))

  /** Save the booking and return it, or show what is wrong and return null. */
  const save = async () => {
    const wrong = checkBooking(draft, lrs, savedGst(billingPartyId(draft)), { received, ownerPaid })
    setErrors(wrong)
    return Object.keys(wrong).length ? null : saveBooking(toBookingInput(draft))
  }

  return { draft, errors, received, ownerPaid, set, changeCompany, save }
}
