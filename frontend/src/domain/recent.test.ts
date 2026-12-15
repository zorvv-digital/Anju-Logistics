import { describe, expect, test } from "vitest"
import { makeLr } from "@/test/fixtures"
import { splitRecent } from "./recent"

const places = ["Vadodara", "Cochin", "Surat", "Mumbai", "Pune", "Delhi", "Salem"].map((name, i) => ({ id: `c${i}`, name }))
const parties = ["a", "b", "c", "d", "e", "f", "g"].map((id) => ({ id, name: id, gst: null, phone: null, address: null }))
const ids = (xs: { id: string }[]) => xs.map((x) => x.id)

test("a short list has no recent section", () => {
  expect(splitRecent("parties", parties.slice(0, 5), ["a"], [])).toEqual({ recent: [], others: parties.slice(0, 5) })
})

describe("a longer list", () => {
  test("starts with what was picked last, then what the latest bookings used, without repeats", () => {
    const lrs = [
      makeLr({ date: "2026-09-01", consignorId: "d", consigneeId: "e" }),
      makeLr({ date: "2026-09-20", consignorId: "b", consigneeId: "c", billToPartyId: "a" }),
    ]
    const { recent, others } = splitRecent("parties", parties, ["c", "deleted"], lrs)
    expect(ids(recent)).toEqual(["c", "b", "a", "d", "e"])
    expect(ids(others)).toEqual(["f", "g"])
  })
  test("places are found by name, and blank or unknown ones are skipped", () => {
    const lrs = [makeLr({ from: "cochin", to: "Nowhere" }), makeLr({ from: "", to: "Salem", date: "2026-09-01" })]
    expect(ids(splitRecent("places", places, [], lrs).recent)).toEqual(["c1", "c6"])
  })
  test("trucks and drivers come from the bookings too", () => {
    const trucks = parties.map(({ id }) => ({ id, number: id, ownerId: null }))
    const drivers = parties.map(({ id }) => ({ id, name: id, phone: null }))
    const lrs = [makeLr({ truckId: "f", driverId: "g" })]
    expect(ids(splitRecent("trucks", trucks as never, [], lrs).recent)).toEqual(["f"])
    expect(ids(splitRecent("drivers", drivers as never, [], lrs).recent)).toEqual(["g"])
  })
  test("owners have nothing to go on until one is picked", () => {
    expect(ids(splitRecent("owners", parties as never, [], [makeLr()]).recent)).toEqual([])
  })
})
