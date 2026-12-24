import { screen } from "@testing-library/react"
import { describe, expect, test } from "vitest"
import seed from "@/api/local/seed.json"
import { upgrade as upgradeData, VERSION } from "@/api/local/upgrade"
import { lrMoney } from "@/domain/money"
import { openApp, putSaved, reopenApp, saved, savedLr, type SavedState } from "@/test/app"
import { makeDb } from "@/test/fixtures"
import oldEntry from "@/test/savedByOldApp.json"

const MISTYPED = "32AL1PP8511G1ZG"
/** Open the app on data from an older version, then return what it was upgraded to. */
async function upgrade(state: Partial<SavedState>, version: number) {
  putSaved({ ...makeDb(), role: "owner", userName: "Owner", company: "all", recent: {}, ...state }, version)
  await reopenApp("/")
  await screen.findByRole("heading", { name: "Today" })
  expect(JSON.parse(localStorage.getItem("anju-demo")!).version).toBe(VERSION)
  return saved()
}

describe("Data is kept between visits", () => {
  test("First visit", async () => {
    const { user } = await reopenApp("/")
    await user.click(await screen.findByRole("button", { name: "Demo: Owner" }))
    await user.click(screen.getByRole("button", { name: "Sign in" }))
    expect(await screen.findByText(`${seed.lrs.length} bookings in all`)).toBeVisible()
  })

  test("Data saved before the clean-up", async () => {
    localStorage.setItem("anju-demo", JSON.stringify(oldEntry))
    const { user } = await reopenApp("/lr/b1")
    expect(await screen.findByText("− ₹700 deducted")).toBeVisible()
    expect(screen.getByText("₹10,000")).toBeVisible()
    expect(screen.getByText("Near Mangalore")).toBeVisible()
    expect(screen.getByRole("button", { name: "Account: Accountant" })).toBeVisible()
    // Saving something new keeps the rest exactly as it was
    await user.click(screen.getByRole("button", { name: "Mark delivered" }))
    const { lrs, ...rest } = saved()
    const { lrs: oldLrs, ...oldRest } = upgradeData(oldEntry.state as never, oldEntry.version, seed as never) as typeof oldEntry.state
    expect(rest).toEqual(oldRest)
    expect(lrs.filter((l) => l.id !== "b1")).toEqual(oldLrs.filter((l) => l.id !== "b1"))
    expect(savedLr("b1")).toEqual({ ...oldLrs.find((l) => l.id === "b1"), status: "delivered", deliveredOn: "2026-11-25" })
  })
})

describe("Older saved data is upgraded", () => {
  test("Missing GST and PAN numbers", async () => {
    const before = makeDb()
    const s = await upgrade({}, 1)
    expect(s.parties.every((p) => p.gst)).toBe(true)
    expect(s.owners.every((o) => o.pan)).toBe(true)
    expect(s.parties.find((p) => p.id === "p1")!.gst).toBe(before.parties[0].gst)
    expect(s.owners.find((o) => o.id === "o1")!.pan).toBe(before.owners[0].pan)
  })

  test("a party the demo data doesn't have gets a recognisable placeholder", async () => {
    const s = await upgrade({ parties: [{ id: "mine", name: "Mine", gst: null, address: null, phone: null }] }, 1)
    expect(s.parties[0].gst).toMatch(/^32DMYF[A-Z]\d{4}[A-Z]1Z\d$/)
  })

  test.each([1, 2])("Missing demo bookings: from version %i", async (version) => {
    const s = await upgrade({}, version)
    expect(s.lrs).toHaveLength(makeDb().lrs.length + seed.lrs.length)
    expect(s.lrs.slice(0, 4)).toEqual(makeDb().lrs)
    expect(s.lrs.reduce((n, l) => n + lrMoney(l).bill, 0)).toBeGreaterThan(0)
    expect(new Set(s.drivers.map((d) => d.id)).size).toBe(s.drivers.length)
  })

  test.each([1, 2, 3])("Mistyped GST number: from version %i", async (version) => {
    const parties = (gst: string) => makeDb().parties.map((p) => (p.id === "p4" ? { ...p, gst } : p))
    const gstOf = (s: SavedState) => s.parties.find((p) => p.id === "p4")!.gst
    expect(gstOf(await upgrade({ parties: parties(MISTYPED) }, version))).toBe("32ALIPP8511G1Z6")
  })

  test("Truck details and phones: only the blanks get dummy values", async () => {
    const db = makeDb()
    const s = await upgrade({ trucks: [{ ...db.trucks[0], tyres: 22, homeTown: "Idukki" }, ...db.trucks.slice(1)] }, 4)
    expect(s.trucks[0]).toMatchObject({ number: "KL 49-H 9086", tyres: 22, homeTown: "Idukki", feet: 17, passingMt: 7 })
    expect(s.trucks.every((t) => t.tyres && t.feet && t.passingMt && t.homeTown)).toBe(true)
    expect(s.owners.slice(0, 2).map((o) => o.phone)).toEqual(["9544800756", "9000000001"])
    expect(s.drivers.find((d) => d.id === "d1")!.phone).toBe("9037002412")
    expect(s.drivers.every((d) => /^9\d{9}$/.test(d.phone!))).toBe(true)
  })

  test("Mistyped GST number: one the user changed is left alone", async () => {
    const s = await upgrade({}, 5)
    expect(s.parties).toEqual([...makeDb().parties, ...seed.parties.filter((p) => p.id.startsWith("pg"))])
    expect(s.lrs.slice(0, 4)).toEqual(makeDb().lrs)
  })

  test("Anju Roadways Gujarat and its records are added, and nothing else changes", async () => {
    const before = makeDb()
    const s = await upgrade({}, 5)
    const gujarat = s.lrs.filter((l) => l.company === "gujarat")
    expect(gujarat.map((l) => l.lrNo)).toEqual([111, 112, 113, 114, 115, 116, 117])
    expect(s.lrs.slice(0, 4)).toEqual(before.lrs)
    expect(s.trucks.slice(0, 3)).toEqual(before.trucks)
    // Every record a Gujarat LR points to is there
    for (const l of gujarat) {
      expect(s.parties.some((p) => p.id === l.consignorId) && s.parties.some((p) => p.id === l.consigneeId)).toBe(true)
      expect(s.trucks.some((t) => t.id === l.truckId) || seed.trucks.some((t) => t.id === l.truckId)).toBe(true)
    }
    // Running the step again adds nothing twice
    const again = upgradeData(s as never, 5, seed as never) as SavedState
    expect(again.lrs).toHaveLength(s.lrs.length)
    expect(again.parties).toHaveLength(s.parties.length)
  })
})

describe("Demo data can be reset", () => {
  test("Reset", async () => {
    const { user } = await openApp("/")
    await user.click(await screen.findByRole("button", { name: "Account: Owner" }))
    await user.click(await screen.findByRole("menuitem", { name: "Reset demo data" }))
    expect(await screen.findByText("Demo data reset")).toBeVisible()
    expect(screen.getByText(`${seed.lrs.length} bookings in all`)).toBeVisible()
    expect(saved()).toMatchObject({ role: "owner", lrs: seed.lrs, parties: seed.parties, recent: {} })
  })
})
