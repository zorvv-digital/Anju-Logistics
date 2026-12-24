import { useState } from "react"
import { billingPartyId, nextLrNo } from "@/domain/bookings"
import { checkBooking, draftFromLr, emptyDraft, NO_TRUCK, toBookingInput, type LrDraft, type LrErrors } from "@/domain/bookingForm"
import { sum } from "@/domain/money"
import type { Company, Lr } from "@/domain/types"
import { saveBooking } from "@/services/bookings"
import { useData } from "@/store/dataStore"
import { useSession } from "@/store/sessionStore"

const savedGst = (partyId: string | null) => useData.getState().parties.find((p) => p.id === partyId)?.gst ?? ""

const asText = (n: number | null | undefined) => (n == null ? "" : String(n))

/** What is on file for a truck and its owner, as the form shows it */
function truckOnFile(truckId: string | null): Partial<LrDraft> {
  const { trucks, owners } = useData.getState()
  const t = trucks.find((x) => x.id === truckId)
  if (!t) return NO_TRUCK
  const owner = owners.find((o) => o.id === t.ownerId)
  return { tyres: asText(t.tyres), feet: asText(t.feet), passingMt: asText(t.passingMt), homeTown: t.homeTown ?? "", ownerPhone: owner?.phone ?? "" }
}
const driverPhoneOnFile = (driverId: string | null) => useData.getState().drivers.find((d) => d.id === driverId)?.phone ?? ""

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
    if (existing) {
      const d = draftFromLr(existing, savedGst)
      return { ...d, ...truckOnFile(d.truckId), driverPhone: driverPhoneOnFile(d.driverId) }
    }
    const company: Company = companyOnScreen === "all" ? "logistics" : companyOnScreen
    return emptyDraft(company, nextLrNo(lrs, company))
  })
  const [errors, setErrors] = useState<LrErrors>({})

  const set = <K extends keyof LrDraft>(key: K, value: LrDraft[K]) => {
    setDraft((d) => {
      const next = { ...d, [key]: value }
      // New billing party → fill in the GST we have on file for it (empty if none yet)
      const payer = billingPartyId(next)
      if (payer !== billingPartyId(d)) next.billingGst = savedGst(payer)
      // New truck or driver → fill in what we have on file for them
      if (next.truckId !== d.truckId) Object.assign(next, truckOnFile(next.truckId))
      if (next.driverId !== d.driverId) next.driverPhone = driverPhoneOnFile(next.driverId)
      return next
    })
    setErrors((e) => ({
      ...e,
      [key]: undefined,
      ...(GST_FIELDS.includes(key) && { billingGst: undefined }),
      // Another truck or driver brings its own details, so earlier mistakes no longer apply
      ...(key === "truckId" && { tyres: undefined, feet: undefined, passingMt: undefined, homeTown: undefined, ownerPhone: undefined }),
      ...(key === "driverId" && { driverPhone: undefined }),
    }))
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
