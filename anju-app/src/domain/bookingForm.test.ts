import { describe, expect, test } from "vitest"
import { GOOD_GST, makeLr, OTHER_GST, payment } from "@/test/fixtures"
import { TODAY } from "@/test/setup"
import { lrMoney } from "./money"
import { billingPartyId, draftFromLr, draftToLr, emptyDraft, margin, validateLr, type LrDraft } from "./bookingForm"
import type { Lr } from "./types"

const free = () => false
/** A new booking with everything filled in correctly. Override what a test cares about. */
const draft = (over: Partial<LrDraft> = {}): LrDraft => ({
  ...emptyDraft("logistics", 900), consignorId: "p1", consigneeId: "p2", from: "Vadodara", to: "Cochin", material: "Nets",
  billAmount: "90000", truckId: "t1", freight: "85000", ...over,
})
/** Save the form the way the app does. */
const save = (d: LrDraft, existing: Lr | null = null) => draftToLr(d, existing) as Lr

describe("New booking form", () => {
  test("starts on today, to be billed, with the consignee paying", () => {
    expect(emptyDraft("roadways", 3002)).toMatchObject({ company: "roadways", lrNo: "3002", date: TODAY, billTo: "consignee", payMode: "tbb" })
  })
  test("a complete booking has no errors", () => expect(validateLr(draft(), free)).toEqual({}))
})

describe("Booking details are checked before saving", () => {
  test("Required details missing", () => {
    const errors = validateLr(draft({ date: "", consignorId: null, consigneeId: null, from: "", to: "", material: "  " }), free)
    expect(Object.keys(errors).sort()).toEqual(["consigneeId", "consignorId", "date", "from", "material", "to"])
  })
  test.each(["", "0", "-5", "1.5", "abc"])("LR number not valid: '%s'", (lrNo) => {
    expect(validateLr(draft({ lrNo }), free).lrNo).toBe("Enter a valid LR number")
  })
  test("LR number already used", () => {
    expect(validateLr(draft(), (c, n) => c === "logistics" && n === 900).lrNo).toBe("LR 900 already exists in this company")
  })
  test("Same number in the other company", () => {
    expect(validateLr(draft(), (c, n) => c === "roadways" && n === 900).lrNo).toBeUndefined()
  })
  test("Same consignor and consignee", () => {
    expect(validateLr(draft({ consigneeId: "p1" }), free).consigneeId).toMatch(/can't be the same/)
  })
})

describe("Booking amounts are checked before saving", () => {
  test.each(["billAmount", "discount", "receipt", "freight", "paid"] as const)("Not an amount: %s", (field) => {
    for (const bad of ["abc", "-1"]) expect(validateLr(draft({ [field]: bad }), free)[field]).toBe("Enter an amount in rupees")
  })
  test("New booking without a bill amount", () => {
    expect(validateLr(draft({ billAmount: "" }), free).billAmount).toBe("Enter the bill amount")
  })
  test("Existing booking with a zero bill", () => {
    expect(validateLr(draft({ id: "b1", billAmount: "" }), free)).toEqual({})
  })
  test("Discount above the bill", () => {
    expect(validateLr(draft({ discount: "90001" }), free).discount).toMatch(/can't be more/)
  })
  test("Receipt above the balance", () => {
    const at = (receipt: string) => validateLr(draft({ discount: "1000", receipt }), free, { received: 50000, ownerPaid: 0 }).receipt
    expect(at("39000")).toBeUndefined()
    expect(at("39001")).toBe("Only ₹39,000 is left to collect")
  })
  test("Owner payment above the balance", () => {
    const at = (paid: string) => validateLr(draft({ paid }), free, { received: 0, ownerPaid: 80000 }).paid
    expect(at("5000")).toBeUndefined()
    expect(at("5001")).toBe("Only ₹5,000 is due to the owner")
  })
  test("Freight or owner payment without a truck", () => {
    const errors = validateLr(draft({ truckId: null, paid: "100" }), free)
    expect(errors).toEqual({ truckId: "Choose the truck this freight is for", paid: "Choose the truck first" })
  })
  test("to-pay bookings don't check receipts and owner payments", () => {
    expect(validateLr(draft({ payMode: "topay", receipt: "999999", paid: "999999" }), free)).toEqual({})
  })
})

describe("Billing party can be the consignor, the consignee or another party", () => {
  const parties = { consignorId: "p1", consigneeId: "p2", billToPartyId: "p5" }
  test("Another party pays", () => {
    expect(billingPartyId({ ...parties, billTo: "consignor" })).toBe("p1")
    expect(billingPartyId({ ...parties, billTo: "consignee" })).toBe("p2")
    expect(billingPartyId({ ...parties, billTo: "other" })).toBe("p5")
    expect(save(draft({ billTo: "other", billToPartyId: "p5" })).billToPartyId).toBe("p5")
  })
  test("Another party not chosen", () => {
    expect(validateLr(draft({ billTo: "other" }), free).billToPartyId).toMatch(/Choose the billing party/)
    expect(billingPartyId({ ...parties, billToPartyId: undefined, billTo: "other" })).toBeNull()
  })
  test("a party left over from an earlier choice is dropped", () => {
    expect(save(draft({ billTo: "consignee", billToPartyId: "p5" })).billToPartyId).toBeNull()
  })
})

describe("Billing party GST is remembered", () => {
  test("Wrong GST typed", () => {
    expect(validateLr(draft({ billingGst: "BAD" }), free).billingGst).toMatch(/like 32ALIPP8511G1Z6/)
    expect(validateLr(draft({ billingGst: GOOD_GST }), free).billingGst).toBeUndefined()
  })
  test("the form opens with the billing party's GST", () => {
    expect(draftFromLr(makeLr(), (id) => (id === "p2" ? OTHER_GST : "")).billingGst).toBe(OTHER_GST)
  })
})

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
  test("margin is bill less discount less freight", () => expect(margin(draft({ discount: "1000" }))).toBe(4000))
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
