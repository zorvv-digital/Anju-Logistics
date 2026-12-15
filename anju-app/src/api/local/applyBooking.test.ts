import { describe, expect, test } from "vitest"
import { draftFromLr, emptyDraft, toBookingInput, type LrDraft } from "@/domain/bookingForm"
import { lrMoney } from "@/domain/money"
import type { Lr } from "@/domain/types"
import { makeLr, payment } from "@/test/fixtures"
import { TODAY } from "@/test/setup"
import { applyBooking } from "./applyBooking"

const draft = (over: Partial<LrDraft> = {}): LrDraft => ({
  ...emptyDraft("logistics", 900), consignorId: "p1", consigneeId: "p2", from: "Vadodara", to: "Cochin", material: "Nets",
  billAmount: "90000", truckId: "t1", freight: "85000", ...over,
})
/** Save the form the way the app does. */
const save = (d: LrDraft, existing: Lr | null = null) => applyBooking(toBookingInput(d), existing)

describe("Saving the form", () => {
  test("a new booking starts as booked with its first payments", () => {
    const lr = save(draft({ material: " Nets ", remarks: "  ", receipt: "1000", paid: "2000", discount: "500" }))
    expect(lr).toMatchObject({ lrNo: 900, material: "Nets", remarks: null, billAmount: 90000, discount: 500, freight: 85000, status: "booked", includedIn: null })
    expect(lr.receipts).toMatchObject([{ amount: 1000, date: TODAY, note: "Received at booking" }])
    expect(lr.ownerPayments).toMatchObject([{ amount: 2000, date: TODAY, note: "Paid at booking" }])
  })
  test("to-pay bookings record no payments", () => {
    const lr = save(draft({ payMode: "topay", receipt: "1000", paid: "2000" }))
    expect([lr.receipts, lr.ownerPayments]).toEqual([[], []])
  })
})

describe("Editing a booking keeps its history", () => {
  const old = makeLr({
    receipts: [payment("r1", 50000)], ownerPayments: [payment("o1", 80000)], includedIn: 884, status: "delivered",
    loadedOn: "2026-09-18", deliveredOn: "2026-09-20", remarks: "Handle with care", locations: [{ id: "l", at: "2026-09-19T00:00:00Z", place: "Mangalore" }],
  })
  const edit = (lr: Lr, over: Partial<LrDraft> = {}) => save({ ...draftFromLr(lr, () => ""), ...over }, lr)

  test("unchanged save keeps receipts, owner payments, status, dates and locations", () => expect(edit(old)).toEqual(old))
  test("New receipt while editing", () => {
    const lr = edit(old, { receipt: "1000", paid: "500" })
    expect(lr.receipts.map((r) => [r.amount, r.note])).toEqual([[50000, null], [1000, "Receipt"]])
    expect(lr.ownerPayments.map((r) => [r.amount, r.note])).toEqual([[80000, null], [500, "Paid"]])
    expect(lrMoney(lr)).toMatchObject({ toCollect: 39000, toPayOwner: 4500 })
  })
})

// Editing used to drop the deductions, so the owner was owed the money again
test("Saved with no changes: deductions stay and the owner's balance does not move", () => {
  const old = makeLr({
    ownerPayments: [payment("o1", 50000)],
    ownerDeductions: [{ id: "d1", date: "2026-09-19", amount: 5000, reason: "damages", note: null }],
  })
  const after = save(draftFromLr(old, () => ""), old)
  expect(after.ownerDeductions).toEqual(old.ownerDeductions)
  expect(lrMoney(after)).toEqual(lrMoney(old))
})
