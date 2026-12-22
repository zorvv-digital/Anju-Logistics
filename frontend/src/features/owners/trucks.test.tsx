import { screen, within } from "@testing-library/react"
import { describe, expect, test } from "vitest"
import { openApp } from "@/test/app"
import { makeDb } from "@/test/fixtures"

/** Truck numbers on the Truck details tab, top to bottom. */
const truckNumbers = () => [...document.querySelectorAll("[data-slot=card] > button[aria-expanded] .font-semibold")].map((el) => el.textContent)

async function openTrucks(path = "/owners?tab=trucks", db = makeDb()) {
  const r = await openApp(path, { db })
  await screen.findByRole("tab", { name: "Truck details", selected: true })
  return r
}

describe("Truck owners has two tabs", () => {
  test("Freight details opens first, as before", async () => {
    await openApp("/owners")
    expect(await screen.findByRole("tab", { name: "Freight details", selected: true })).toBeVisible()
    expect(screen.getByText(/^₹34,000 to pay/)).toBeVisible()
    expect(screen.getAllByRole("button", { name: "Pay" })).toHaveLength(2)
  })
  test("Truck details lists every truck, and the address keeps the tab", async () => {
    const { user } = await openApp("/owners")
    await user.click(await screen.findByRole("tab", { name: "Truck details" }))
    expect(window.location.search).toBe("?tab=trucks")
    expect(screen.getByText("3 trucks on file · Logistics and Roadways together")).toBeVisible()
    expect(truckNumbers()).toEqual(["KL 49-H 9086", "KL10AB1234", "GJ05CD7777"])
    expect(screen.queryByRole("button", { name: "Pay" })).toBeNull()
  })
})

describe("Truck filters", () => {
  test.each([
    ["In transit", ["KL 49-H 9086"]],
    ["Loading", ["KL10AB1234"]],
    ["No LR", ["GJ05CD7777"]],
    ["All trucks", ["KL 49-H 9086", "KL10AB1234", "GJ05CD7777"]],
  ])("%s", async (filter, expected) => {
    const { user } = await openTrucks("/owners?tab=trucks&show=free")
    await user.click(screen.getByRole("tab", { name: new RegExp(`^${filter}`) }))
    expect(truckNumbers()).toEqual(expected)
  })
  test("Each filter shows its count", async () => {
    await openTrucks()
    const tabs = within(screen.getByRole("tablist", { name: "Show trucks" })).getAllByRole("tab")
    expect(tabs.map((t) => t.textContent)).toEqual(["All trucks3", "In transit1", "Loading1", "No LR1"])
  })
  test("Search by truck, owner or driver, inside the filter", async () => {
    const { user } = await openTrucks()
    await user.type(screen.getByLabelText("Search trucks"), "kareem")
    expect(truckNumbers()).toEqual(["GJ05CD7777"])
    await user.click(screen.getByRole("tab", { name: /^In transit/ }))
    expect(screen.getByText("No truck matches")).toBeVisible()
    await user.click(screen.getByRole("button", { name: "Clear search" }))
    expect(truckNumbers()).toEqual(["KL 49-H 9086"])
  })
  test("Nothing in a filter", async () => {
    const db = { ...makeDb(), lrs: [] }
    await openTrucks("/owners?tab=trucks&show=loading", db)
    expect(screen.getByText("No trucks: loading")).toBeVisible()
  })
})

describe("A truck's history", () => {
  test("A click lists every LR it carried, newest first, with the driver", async () => {
    const { user } = await openTrucks()
    const row = screen.getByText("GJ05CD7777").closest("button")!
    expect(within(row).getByText("Kareem")).toBeVisible()
    expect(within(row).getByText("2 trips · last 02 Nov 2026")).toBeVisible()
    await user.click(row)
    const history = screen.getByRole("list", { name: "History of GJ05CD7777" })
    expect(within(history).getAllByRole("link").map((a) => a.getAttribute("href"))).toEqual(["/lr/b4", "/lr/b3"])
    expect(within(history).getByText("Latheesh")).toBeVisible()
  })
})

describe("A truck's details", () => {
  test("Truck, owner and drivers, with phones", async () => {
    const db = makeDb()
    db.lrs[0] = { ...db.lrs[0], driverId: "d2", locations: [{ id: "x", at: "2026-09-19T08:00:00Z", place: "Mangalore" }] }
    db.lrs.push({ ...db.lrs[0], id: "old", lrNo: 800, date: "2026-08-01", driverId: "d1", status: "delivered", locations: [] })
    const { user } = await openTrucks("/owners?tab=trucks", db)
    await user.click(screen.getByText("KL 49-H 9086").closest("button")!)
    const truck = within(screen.getByRole("region", { name: "Truck" }))
    expect(truck.getByText(/Mangalore/)).toBeVisible()
    expect(truck.getByText("2 · 01 Aug 2026 to 17 Sept 2026")).toBeVisible()
    const owner = within(screen.getByRole("region", { name: "Owner" }))
    expect(owner.getByText("ABCDE1234F")).toBeVisible()
    expect(owner.getByRole("link", { name: /9544800756/ })).toHaveAttribute("href", "tel:9544800756")
    expect(owner.getByText("KL10AB1234")).toBeVisible()
    const driver = within(screen.getByRole("region", { name: "Driver" }))
    expect(driver.getByText("Vipin")).toBeVisible()
    expect(driver.getByText(/Latheesh · 1 LR/)).toBeVisible()
    expect(driver.getByRole("link", { name: /9037002412/ })).toBeVisible()
  })
})
