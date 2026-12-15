import { billingPartyId, withStatus } from "@/domain/bookings"
import type { BookingInput, Lr, LrStatus, NewPayment, OwnerDeduction, Party, PaymentSide, SettlementInput } from "@/domain/types"
import { today } from "@/lib/dates"
import { applyBooking } from "./applyBooking"
import { update } from "./localDb"
import { uid } from "./uid"

/** Change one booking and return it as saved. */
function change(lrId: string, fn: (lr: Lr) => Lr) {
  let changed: Lr | undefined
  update(({ lrs }) => {
    const next = lrs.map((l) => (l.id === lrId ? (changed = fn(l)) : l))
    if (!changed) throw new Error("Booking not found")
    return { lrs: next }
  })
  return changed!
}

export async function saveBooking(input: BookingInput) {
  let booking!: Lr
  let party: Party | null = null
  update(({ lrs, parties }) => {
    const existing = input.id ? lrs.find((l) => l.id === input.id) : null
    if (existing === undefined) throw new Error("Booking not found")
    booking = applyBooking(input, existing)

    const payer = parties.find((p) => p.id === billingPartyId(input))
    if (payer && input.billingGst && input.billingGst !== payer.gst) party = { ...payer, gst: input.billingGst }

    return {
      lrs: existing ? lrs.map((l) => (l === existing ? booking : l)) : [booking, ...lrs],
      parties: party ? parties.map((p) => (p === payer ? party! : p)) : parties,
    }
  })
  return { booking, party }
}

export const addPayment = async (lrId: string, side: PaymentSide, payment: NewPayment) =>
  change(lrId, (l) => ({ ...l, [side]: [...l[side], { ...payment, id: uid("pay") }] }))

export const removePayment = async (lrId: string, side: PaymentSide, paymentId: string) =>
  change(lrId, (l) => ({ ...l, [side]: l[side].filter((p) => p.id !== paymentId) }))

export const removeDeduction = async (lrId: string, deductionId: string) =>
  change(lrId, (l) => ({ ...l, ownerDeductions: (l.ownerDeductions ?? []).filter((d) => d.id !== deductionId) }))

export const restoreDeduction = async (lrId: string, deduction: OwnerDeduction) =>
  change(lrId, (l) => ({ ...l, ownerDeductions: [...(l.ownerDeductions ?? []), deduction] }))

export const setStatus = async (lrId: string, status: LrStatus) => change(lrId, (l) => withStatus(l, status, today()))

export const addLocation = async (lrId: string, place: string) =>
  change(lrId, (l) => ({ ...l, locations: [{ id: uid("loc"), at: new Date().toISOString(), place }, ...l.locations] }))

export async function settleOwner({ date, note, lines }: SettlementInput) {
  const lineOf = new Map(lines.map((x) => [x.lrId, x]))
  const changed: Lr[] = []
  update(({ lrs }) => ({
    lrs: lrs.map((l) => {
      const line = lineOf.get(l.id)
      if (!line) return l
      const next = { ...l }
      if (line.pay > 0) next.ownerPayments = [...l.ownerPayments, { id: uid("pay"), date, amount: line.pay, note }]
      if (line.deduction && line.deduction.amount > 0) {
        next.ownerDeductions = [...(l.ownerDeductions ?? []), { id: uid("ded"), date, ...line.deduction }]
      }
      changed.push(next)
      return next
    }),
  }))
  return changed
}
