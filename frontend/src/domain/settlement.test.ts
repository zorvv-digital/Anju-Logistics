import { describe, expect, test } from "vitest"
import { makeLr, payment } from "@/test/fixtures"
import { amountError, changeTrip, fillInOrder, settleLines, settlementTotals, spreadTotal, startSettlement, tripError } from "./settlement"

const due = (id: string, date: string, amount: number) => makeLr({ id, date, ownerPayments: [payment("p", 85000 - amount)] })
/** Two trips, ₹2,000 and ₹3,000 due, given newest first. */
const trips = () => startSettlement([due("new", "2026-09-20", 3000), due("old", "2026-09-01", 2000)])
const pays = (ts: ReturnType<typeof trips>) => ts.map((t) => t.pay)

test("starts by paying every trip in full, oldest first", () => {
  expect(trips().map((t) => [t.lr.id, t.due, t.pay])).toEqual([["old", 2000, "2000"], ["new", 3000, "3000"]])
})

describe("spreading a total", () => {
  test("fills the oldest first", () => expect(pays(spreadTotal(trips(), 2500))).toEqual(["2000", "500"]))
  test("leaves room for deductions", () => {
    const withDeduction = changeTrip(trips(), "old", { deducting: true, ded: "400" })
    expect(pays(spreadTotal(withDeduction, 2500))).toEqual(["1600", "900"])
  })
  test("stops at what is due", () => expect(pays(spreadTotal(trips(), 99999))).toEqual(["2000", "3000"]))
})

describe("changing one trip", () => {
  test("a deduction comes off that trip's payment first", () => {
    expect(pays(changeTrip(trips(), "old", { deducting: true, ded: "500" }))).toEqual(["1500", "3000"])
  })
  test("a deduction that still fits leaves the payment alone", () => {
    const partPaid = changeTrip(trips(), "old", { pay: "1000" })
    expect(pays(changeTrip(partPaid, "old", { deducting: true, ded: "500" }))).toEqual(["1000", "3000"])
  })
})

describe("what is wrong with a trip", () => {
  const wrong = (patch: Parameters<typeof changeTrip>[2]) => changeTrip(trips(), "old", patch)[0]
  test("amounts", () => {
    expect(amountError(wrong({ pay: "x" }))).toBe("Enter the amount in rupees")
    expect(amountError(wrong({ deducting: true, ded: "-1" }))).toBe("Enter the deduction in rupees")
    expect(amountError(wrong({ pay: "2000.5" }))).toBe("Only ₹2,000 is due on this trip")
    expect(amountError(wrong({ pay: "2000" }))).toBeNull()
  })
  test("a deduction left open but then hidden does not count", () => {
    expect(amountError(wrong({ deducting: false, ded: "9999" }))).toBeNull()
  })
  test("another reason has to be written down", () => {
    const open = { deducting: true, ded: "10", reason: "other" as const }
    expect(amountError(wrong(open))).toBeNull()
    expect(tripError(wrong({ ...open, note: " " }))).toBe("Write the reason for the deduction")
    expect(tripError(wrong({ ...open, note: "Late" }))).toBeNull()
  })
})

test("totals ignore half-typed amounts and never go below zero", () => {
  expect(settlementTotals(trips())).toEqual({ owed: 5000, paying: 5000, deducted: 0, left: 0 })
  expect(settlementTotals(changeTrip(trips(), "old", { pay: "-" }))).toEqual({ owed: 5000, paying: 3000, deducted: 0, left: 2000 })
  expect(settlementTotals(changeTrip(trips(), "old", { pay: "9000" })).left).toBe(0)
})

test("only trips with a payment or deduction are sent", () => {
  const ts = changeTrip(changeTrip(trips(), "old", { pay: "0" }), "new", { deducting: true, ded: "100", reason: "other", note: " Late " })
  expect(settleLines(ts)).toEqual([{ lrId: "new", pay: 2900, deduction: { amount: 100, reason: "other", note: "Late" } }])
})

describe("A total is spread over trips oldest first", () => {
  test("Part payment", () => {
    expect(fillInOrder([85000, 85000], 100000)).toEqual([85000, 15000])
  })
  test("never more than each trip can take", () => {
    expect(fillInOrder([100, 50, 80], 120)).toEqual([100, 20, 0])
    expect(fillInOrder([100, 50], 500)).toEqual([100, 50])
    expect(fillInOrder([0.1, 0.2], 0.3)).toEqual([0.1, 0.2])
  })
})
