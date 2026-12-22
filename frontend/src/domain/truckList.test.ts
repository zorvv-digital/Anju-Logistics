import { describe, expect, test } from "vitest"
import { makeDb, makeLr } from "@/test/fixtures"
import { makeLookups } from "./lookups"
import { findTrucks, truckCounts, truckRows } from "./truckList"

const db = makeDb()
const look = makeLookups(db)
const rows = truckRows(db.trucks, db.lrs, look)
const numbers = (r: typeof rows) => r.map((x) => x.truck.number)

describe("Where each truck is", () => {
  test("On the road, loading, or no LR, busiest first", () => {
    expect(rows.map((r) => [r.truck.number, r.state])).toEqual([
      ["KL 49-H 9086", "in_transit"],
      ["KL10AB1234", "loading"],
      ["GJ05CD7777", "free"],
    ])
  })
  test("A truck with LRs loading and one on the road counts as on the road", () => {
    const lrs = [makeLr({ id: "a", status: "booked" }), makeLr({ id: "b", status: "in_transit" })]
    expect(truckRows(db.trucks, lrs, look)[0]).toMatchObject({ state: "in_transit", current: [{ id: "a" }, { id: "b" }] })
  })
  test("A truck that never carried for us has no LR", () => {
    expect(truckRows(db.trucks, [], look).every((r) => r.state === "free" && r.history.length === 0)).toBe(true)
  })
  test("History is newest first, and the driver is the last one who drove it", () => {
    const t3 = rows.find((r) => r.truck.id === "t3")!
    expect(t3.history.map((l) => l.lrNo)).toEqual([891, 890])
    expect(t3.driver?.name).toBe("Latheesh")
    expect(t3.owner?.name).toBe("Kareem")
  })
  test("Counts per filter", () => {
    expect(truckCounts(rows)).toEqual({ all: 3, in_transit: 1, loading: 1, free: 1 })
  })
})

describe("Finding a truck", () => {
  test.each([
    ["all", "", ["KL 49-H 9086", "KL10AB1234", "GJ05CD7777"]],
    ["loading", "", ["KL10AB1234"]],
    ["all", "kl-49 h", ["KL 49-H 9086"]],
    ["all", "kareem", ["GJ05CD7777"]],
    ["all", "lathee", ["GJ05CD7777"]],
    ["in_transit", "kareem", []],
  ] as const)("%s, searching “%s”", (filter, search, expected) => {
    expect(numbers(findTrucks(rows, filter, search))).toEqual(expected)
  })
})

describe("Everything on file about a truck", () => {
  const lrs = [
    makeLr({ id: "a", date: "2026-09-01", driverId: "d1", material: "Doors", status: "delivered" }),
    makeLr({ id: "b", date: "2026-09-10", driverId: "d2", company: "roadways", material: "Doors ", status: "delivered" }),
    makeLr({
      id: "c", date: "2026-09-20", driverId: "d2", material: "Steel", status: "in_transit",
      locations: [{ id: "x", at: "2026-09-21T08:00:00Z", place: "Mangalore" }, { id: "y", at: "2026-09-22T09:00:00Z", place: "Kannur" }],
    }),
  ]
  const t1 = truckRows(db.trucks, lrs, look).find((r) => r.truck.id === "t1")!
  test("Drivers, newest first, with how many LRs each", () => {
    expect(t1.drivers.map((d) => [d.driver.name, d.lrs])).toEqual([["Vipin", 2], ["Latheesh", 1]])
    expect(t1.driver?.name).toBe("Vipin")
  })
  test("Companies, goods, first LR and last location", () => {
    expect(t1).toMatchObject({ companies: ["logistics", "roadways"], goods: ["Steel", "Doors"], firstDate: "2026-09-01" })
    expect(t1.lastSeen?.place).toBe("Kannur")
  })
  test("No location once nothing is on the road", () => {
    expect(rows.every((r) => r.state === "in_transit" || r.lastSeen === null)).toBe(true)
  })
})
