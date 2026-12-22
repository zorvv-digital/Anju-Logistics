import { describe, expect, test } from "vitest"
import type { BookingInput } from "@/domain/types"
import { putSaved, saved, savedLr, STORAGE_KEY } from "@/test/app"
import { GOOD_GST, makeDb, OTHER_GST } from "@/test/fixtures"
import oldEntry from "@/test/savedByOldApp.json"
import { TODAY } from "@/test/setup"
import { api } from ".."
import seed from "./seed.json"
import { upgrade, VERSION } from "./upgrade"

const start = () => putSaved({ ...makeDb(), role: "owner", userName: "Owner", company: "all", recent: {} })
const booking = (over: Partial<BookingInput> = {}): BookingInput => ({
  company: "logistics", lrNo: 892, date: TODAY, consignorId: "p1", consigneeId: "p2", from: "Vadodara", to: "Cochin", material: "Nets",
  billTo: "consignee", billToPartyId: null, billingGst: null, billAmount: 90000, discount: 0, payMode: "tbb", newReceipt: 0, truckId: "t1",
  driverId: null, freight: 85000, newOwnerPayment: 0, remarks: null, truckSpec: null, ownerPhone: null, driverPhone: null, ...over,
})

describe("load", () => {
  test("first visit: demo data, nobody logged in, and nothing written yet", async () => {
    const { data, session } = await api.load()
    expect(data.lrs).toEqual(seed.lrs)
    expect(session).toEqual({ role: null, userName: null, company: "all", recent: {} })
    expect(localStorage).toHaveLength(0)
  })
  test("data written by the old app is all there", async () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(oldEntry))
    const { data, session } = await api.load()
    // Everything kept, with only the blanks of the newest upgrade filled in
    const upgraded = upgrade(oldEntry.state as never, oldEntry.version, seed as never)
    expect({ ...data, ...session }).toEqual(upgraded)
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!)).toEqual({ state: upgraded, version: VERSION })
  })
  test("data that can't be read is reported, not thrown away", async () => {
    localStorage.setItem(STORAGE_KEY, "{broken")
    await expect(api.load()).rejects.toThrow()
    expect(localStorage.getItem(STORAGE_KEY)).toBe("{broken")
  })
})

describe("saveBooking is one request", () => {
  test("a new booking gets its id, status and first payments from the API", async () => {
    start()
    const { booking: lr, party } = await api.saveBooking(booking({ newReceipt: 1000, newOwnerPayment: 2000 }))
    expect(lr).toMatchObject({ status: "booked", loadedOn: null, deliveredOn: null, includedIn: null, locations: [] })
    expect(lr.receipts).toMatchObject([{ amount: 1000, date: TODAY, note: "Received at booking" }])
    expect(lr.ownerPayments).toMatchObject([{ amount: 2000, date: TODAY, note: "Paid at booking" }])
    expect(party).toBeNull()
    expect(saved().lrs[0]).toEqual(lr)
    expect(saved().lrs).toHaveLength(5)
    expect(lr).not.toHaveProperty("newReceipt")
    expect(lr).not.toHaveProperty("billingGst")
  })
  test("editing keeps everything the form doesn't show", async () => {
    start()
    await api.settleOwner({ date: TODAY, note: "n", lines: [{ lrId: "b1", pay: 0, deduction: { amount: 500, reason: "damages", note: null } }] })
    const before = savedLr("b1")
    const { booking: lr } = await api.saveBooking(booking({ id: "b1", lrNo: 889, newReceipt: 10 }))
    expect(lr).toMatchObject({ id: "b1", date: TODAY, status: "in_transit", loadedOn: "2026-09-18", ownerDeductions: before.ownerDeductions, ownerPayments: before.ownerPayments })
    expect(lr.receipts).toMatchObject([before.receipts[0], { amount: 10, note: "Receipt" }])
    expect(saved().lrs.map((l) => l.id)).toEqual(["b1", "b2", "b3", "b4"])
  })
  test("a new GST number is saved to the billing party with it", async () => {
    start()
    const { party } = await api.saveBooking(booking({ billTo: "other", billToPartyId: "p5", billingGst: OTHER_GST }))
    expect(party).toMatchObject({ id: "p5", name: "Epsilon Foods", gst: OTHER_GST })
    expect(saved().parties.find((p) => p.id === "p5")).toEqual(party)
    expect((await api.saveBooking(booking({ billTo: "consignor", billingGst: GOOD_GST }))).party).toBeNull() // already on file
  })
  test("an unknown booking is refused and nothing changes", async () => {
    start()
    await expect(api.saveBooking(booking({ id: "nope" }))).rejects.toThrow("Booking not found")
    expect(saved().lrs).toEqual(makeDb().lrs)
  })
})

describe("changes to one booking", () => {
  test("payments", async () => {
    start()
    const lr = await api.addPayment("b2", "receipts", { date: TODAY, amount: 5, note: null })
    expect(lr.receipts).toMatchObject([{ amount: 5 }])
    expect(savedLr("b2")).toEqual(lr)
    expect((await api.removePayment("b2", "receipts", lr.receipts[0].id)).receipts).toEqual([])
  })
  test("deductions", async () => {
    start()
    const [lr] = await api.settleOwner({ date: TODAY, note: "n", lines: [{ lrId: "b1", pay: 0, deduction: { amount: 5, reason: "damages", note: null } }] })
    const d = lr.ownerDeductions![0]
    expect((await api.removeDeduction("b1", d.id)).ownerDeductions).toEqual([])
    expect((await api.restoreDeduction("b1", d)).ownerDeductions).toEqual([d])
    expect((await api.restoreDeduction("b2", d)).ownerDeductions).toEqual([d])
  })
  test("status dates", async () => {
    start()
    expect(await api.setStatus("b2", "in_transit")).toMatchObject({ status: "in_transit", loadedOn: TODAY, deliveredOn: null })
    expect(await api.setStatus("b1", "delivered")).toMatchObject({ loadedOn: "2026-09-18", deliveredOn: TODAY })
    expect(await api.setStatus("b1", "in_transit")).toMatchObject({ loadedOn: "2026-09-18", deliveredOn: null })
    expect(await api.setStatus("b1", "booked")).toMatchObject({ loadedOn: "2026-09-18", deliveredOn: null })
  })
  test("locations go on top", async () => {
    start()
    await api.addLocation("b1", "First")
    const lr = await api.addLocation("b1", "Second")
    expect(lr.locations.map((l) => l.place)).toEqual(["Second", "First"])
  })
})

test("settleOwner changes every trip in one request, and no others", async () => {
  start()
  const changed = await api.settleOwner({
    date: "2026-11-20", note: "UPI",
    lines: [{ lrId: "b1", pay: 500, deduction: { amount: 100, reason: "commission", note: null } }, { lrId: "b2", pay: 2000 }],
  })
  expect(changed.map((l) => l.id)).toEqual(["b1", "b2"])
  expect(changed[0].ownerPayments.at(-1)).toMatchObject({ date: "2026-11-20", amount: 500, note: "UPI" })
  expect(changed[0].ownerDeductions).toMatchObject([{ date: "2026-11-20", amount: 100, reason: "commission" }])
  expect(changed[1]).not.toHaveProperty("ownerDeductions")
  expect(saved().lrs).toEqual([...changed, ...makeDb().lrs.slice(2)])
})

test("addMaster gives the item an id", async () => {
  start()
  const place = await api.addMaster("places", { name: "Kochi" })
  expect(place).toMatchObject({ name: "Kochi", id: expect.stringMatching(/^p/) })
  expect(saved().places.at(-1)).toEqual(place)
})

describe("session", () => {
  test("login and logout are remembered", async () => {
    start()
    await api.logout()
    expect(saved()).toMatchObject({ role: null, userName: null })
    expect(await api.login("owner", "0000")).toBeNull()
    expect(saved().role).toBeNull()
    expect(await api.login(" Accounts ", "2222")).toEqual({ role: "accountant", userName: "Accountant" })
    expect(saved()).toMatchObject({ role: "accountant", userName: "Accountant" })
  })
  test("names every object has are not logins", async () => {
    expect(await api.login("constructor", "x")).toBeNull()
  })
  test("the company switch and recent picks are remembered", async () => {
    start()
    await api.savePreferences({ company: "roadways" })
    await api.savePreferences({ recent: { parties: ["p1"] } })
    expect(saved()).toMatchObject({ company: "roadways", recent: { parties: ["p1"] }, role: "owner" })
  })
  test("reset brings the demo data back and keeps the login", async () => {
    start()
    expect((await api.resetDemo()).lrs).toEqual(seed.lrs)
    expect(saved()).toMatchObject({ role: "owner", recent: {}, lrs: seed.lrs })
  })
})

describe("upgrading data saved by an older version", () => {
  test("lists that were never saved come from the demo data, not as empty", async () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ state: { role: "owner", userName: "Owner" }, version: 4 }))
    const { data } = await api.load()
    expect(data.trucks).toEqual(seed.trucks)
    expect(data.owners).toEqual(seed.owners)
    expect(data.drivers).toEqual(seed.drivers)
  })
})
