import { money } from "@/lib/format"
import { parseAmount } from "@/lib/parseAmount"
import { oldestFirst } from "./bookings"
import { lrMoney } from "./money"
import type { DeductionReason, Lr, SettleLine } from "./types"

/** One trip while paying its owner. Amounts are kept as typed so a box can be empty or half finished. */
export interface SettleTrip {
  lr: Lr
  due: number
  pay: string
  /** Deduction box shown */
  deducting: boolean
  ded: string
  reason: DeductionReason
  note: string
}

const round = (n: number) => Math.round(n * 100) / 100
/** A half-typed amount counts as 0 in totals */
const orZero = (n: number) => (Number.isNaN(n) ? 0 : n)
const typedDeduction = (t: SettleTrip) => (t.deducting ? parseAmount(t.ded) : 0)

export const paying = (t: SettleTrip) => orZero(parseAmount(t.pay))
export const deducting = (t: SettleTrip) => orZero(typedDeduction(t))
/** Most that can still be paid on this trip once the deduction is taken off */
const mostPayable = (t: SettleTrip) => Math.max(0, t.due - deducting(t))
/** What stays open on this trip afterwards */
export const leftOnTrip = (t: SettleTrip) => round(t.due - paying(t) - deducting(t))

/** Every unpaid trip, oldest first, paid in full until changed. */
export const startSettlement = (lrs: Lr[]): SettleTrip[] =>
  oldestFirst(lrs).map((lr) => {
    const due = lrMoney(lr).toPayOwner
    return { lr, due, pay: String(due), deducting: false, ded: "", reason: "commission", note: "" }
  })

/** Split an amount across slots in order: each is filled up to its cap before the next gets anything. */
export function fillInOrder(caps: number[], amount: number) {
  let left = amount
  return caps.map((cap) => {
    const take = Math.max(0, Math.min(cap, left))
    left = round(left - take)
    return take
  })
}

/** Spread a total over the trips, oldest first, so a part payment leaves the newest open. */
export function spreadTotal(trips: SettleTrip[], total: number): SettleTrip[] {
  const takes = fillInOrder(trips.map(mostPayable), total)
  return trips.map((t, i) => ({ ...t, pay: String(takes[i]) }))
}

/** The most that can be paid over all the trips. */
export const fullPayment = (trips: SettleTrip[]) => trips.reduce((n, t) => n + mostPayable(t), 0)

/** Change one trip. A new or bigger deduction comes off that trip's payment first. */
export function changeTrip(trips: SettleTrip[], lrId: string, patch: Partial<SettleTrip>): SettleTrip[] {
  return trips.map((t) => {
    if (t.lr.id !== lrId) return t
    const next = { ...t, ...patch }
    const deductionChanged = "ded" in patch || "deducting" in patch
    return deductionChanged && parseAmount(next.pay) > mostPayable(next) ? { ...next, pay: String(mostPayable(next)) } : next
  })
}

export function settlementTotals(trips: SettleTrip[]) {
  const owed = trips.reduce((n, t) => n + t.due, 0)
  const pay = round(trips.reduce((n, t) => n + paying(t), 0))
  const deducted = round(trips.reduce((n, t) => n + deducting(t), 0))
  return { owed, paying: pay, deducted, left: round(Math.max(0, owed - pay - deducted)) }
}

/** Wrong amounts: shown as soon as they're typed */
export function amountError(t: SettleTrip): string | null {
  const pay = parseAmount(t.pay)
  const ded = typedDeduction(t)
  if (Number.isNaN(pay) || pay < 0) return "Enter the amount in rupees"
  if (Number.isNaN(ded) || ded < 0) return "Enter the deduction in rupees"
  if (round(pay + ded) > t.due) return `Only ${money(t.due)} is due on this trip`
  return null
}

/** Everything wrong with a trip, including a missing reason (shown once Pay is pressed) */
export const tripError = (t: SettleTrip): string | null =>
  amountError(t) ?? (typedDeduction(t) > 0 && t.reason === "other" && !t.note.trim() ? "Write the reason for the deduction" : null)

/** What to save: only trips with a payment or a deduction. */
export const settleLines = (trips: SettleTrip[]): SettleLine[] =>
  trips
    .map((t) => ({
      lrId: t.lr.id,
      pay: paying(t),
      deduction: deducting(t) > 0 ? { amount: deducting(t), reason: t.reason, note: t.note.trim() || null } : undefined,
    }))
    .filter((line) => line.pay > 0 || line.deduction)
