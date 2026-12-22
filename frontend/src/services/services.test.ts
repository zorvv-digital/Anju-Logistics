import { beforeEach, describe, expect, test, vi } from "vitest"
import { api } from "@/api"
import { useData } from "@/store/dataStore"
import { useSession } from "@/store/sessionStore"
import { putSaved, saved } from "@/test/app"
import { makeDb } from "@/test/fixtures"
import { TODAY } from "@/test/setup"
import { loadApp, resetDemo } from "./appData"
import { addLocation, addPayment, removeDeduction, removePayment, restoreDeduction, saveBooking, setStatus } from "./bookings"
import { addMaster } from "./masters"
import { settleOwner } from "./owners"
import { login, logout, markRecent, setCompany } from "./session"

const onScreen = (id: string) => useData.getState().lrs.find((l) => l.id === id)!
/** What the user sees must always match what was saved. */
const expectInStep = () => {
  const { parties, owners, trucks, drivers, places, lrs, role, userName, company, recent } = saved()
  expect(useData.getState()).toEqual({ parties, owners, trucks, drivers, places, lrs })
  expect(useSession.getState()).toEqual({ role, userName, company, recent })
}

beforeEach(async () => {
  putSaved({ ...makeDb(), role: "owner", userName: "Owner", company: "all", recent: {} })
  await loadApp()
})

test("loading fills the store", expectInStep)

describe("every action shows what was saved", () => {
  const input = {
    company: "logistics", lrNo: 892, date: TODAY, consignorId: "p1", consigneeId: "p2", from: "A", to: "B", material: "M", billTo: "consignee",
    billToPartyId: null, billingGst: "24AAFCB1234A1Z5", billAmount: 1, discount: 0, payMode: "tbb", newReceipt: 0, truckId: null, driverId: null,
    freight: 0, newOwnerPayment: 0, remarks: null, truckSpec: null, ownerPhone: null, driverPhone: null,
  } as const

  test("booking", async () => {
    const lr = await saveBooking(input)
    expect(useData.getState().lrs[0]).toEqual(lr)
    expect(useData.getState().parties.find((p) => p.id === "p2")!.gst).toBe("24AAFCB1234A1Z5")
    await saveBooking({ ...input, id: lr.id, material: "Changed" })
    expect(useData.getState().lrs).toHaveLength(5)
    expectInStep()
  })
  test("payments, deductions, status and location", async () => {
    await addPayment("b1", "receipts", { date: TODAY, amount: 1, note: null })
    await removePayment("b1", "receipts", "r1")
    await settleOwner({ date: TODAY, note: "n", lines: [{ lrId: "b1", pay: 1, deduction: { amount: 1, reason: "damages", note: null } }, { lrId: "b2", pay: 1 }] })
    const [d] = onScreen("b1").ownerDeductions!
    await removeDeduction("b1", d.id)
    expect(onScreen("b1").ownerDeductions).toEqual([])
    await restoreDeduction("b1", d)
    await setStatus("b1", "delivered")
    await addLocation("b1", "Here")
    expect(onScreen("b1")).toMatchObject({ status: "delivered", receipts: [{ amount: 1 }], ownerDeductions: [d], locations: [{ place: "Here" }] })
    expectInStep()
  })
  test("new item, company, recent picks, login and reset", async () => {
    const id = await addMaster("places", { name: "Kochi" })
    expect(useData.getState().places.at(-1)).toEqual({ id, name: "Kochi" })
    await setCompany("roadways")
    for (const pick of ["p1", "p2", "p1"]) await markRecent("parties", pick)
    expect(useSession.getState().recent.parties).toEqual(["p1", "p2"])
    expectInStep()
    await resetDemo()
    expectInStep()
    await logout()
    expect(await login("owner", "bad")).toBe(false)
    expect(useSession.getState().role).toBeNull()
    expect(await login("owner", "1111")).toBe(true)
    expectInStep()
  })
  test("only the last 20 picks are kept", async () => {
    for (let i = 0; i < 25; i++) await markRecent("parties", `x${i}`)
    expect(useSession.getState().recent.parties).toHaveLength(20)
  })
})

test("when saving fails, the screen does not pretend it worked", async () => {
  vi.spyOn(api, "setStatus").mockRejectedValue(new Error("offline"))
  await expect(setStatus("b1", "delivered")).rejects.toThrow("offline")
  expect(onScreen("b1").status).toBe("in_transit")
  expectInStep()
})
