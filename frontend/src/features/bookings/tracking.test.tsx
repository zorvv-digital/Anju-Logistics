import { screen, within } from "@testing-library/react"
import { describe, expect, test, vi } from "vitest"
import { card, openApp, savedLr } from "@/test/app"
import { makeDb } from "@/test/fixtures"

describe("Location updates can be recorded", () => {
  test("Update added", async () => {
    const db = makeDb()
    db.lrs[0].locations = [1, 2, 3, 4, 5].map((n) => ({ id: `l${n}`, at: "2026-11-20T06:00:00.000Z", place: `Stop ${n}` }))
    const { user } = await openApp("/lr/b1", { db })
    await user.click(await screen.findByRole("button", { name: "Update" }))
    await user.type(within(await screen.findByRole("dialog")).getByLabelText("Place"), "Near Mangalore{Enter}")
    await within(card("Location")).findByText("Near Mangalore")
    const places = within(card("Location")).getAllByRole("listitem").map((li) => li.querySelector("span")!.textContent)
    expect(places).toEqual(["Near Mangalore", "Stop 1", "Stop 2", "Stop 3", "Stop 4"])
    expect(savedLr("b1").locations).toHaveLength(6)
    expect(savedLr("b1").locations[0]).toMatchObject({ place: "Near Mangalore", at: "2026-11-25T04:30:00.000Z" })
  })
  test("Empty place", async () => {
    const { user } = await openApp("/lr/b1")
    await user.click(await screen.findByRole("button", { name: "Update" }))
    const dialog = await screen.findByRole("dialog")
    await user.click(within(dialog).getByRole("button", { name: "Save" }))
    expect(within(dialog).getByText("Enter where the truck is")).toBeVisible()
    expect(savedLr("b1").locations).toEqual([])
  })
})

describe("Tracking link can be copied", () => {
  test("Copied", async () => {
    const { user } = await openApp("/lr/b1")
    const copy = vi.spyOn(navigator.clipboard, "writeText")
    await user.click(await screen.findByRole("button", { name: "Link" }))
    expect(await screen.findByText("Tracking link copied. Send it to the driver on WhatsApp.")).toBeVisible()
    expect(copy).toHaveBeenCalledWith(`${window.location.origin}/track/b1`)
  })
})
