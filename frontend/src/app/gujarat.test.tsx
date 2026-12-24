import { screen } from "@testing-library/react"
import { describe, expect, test } from "vitest"
import { openApp } from "@/test/app"
import { makeDb, makeLr } from "@/test/fixtures"

const withGujarat = () => {
  const db = makeDb()
  db.lrs.push(makeLr({ id: "g1", company: "gujarat", lrNo: 117, date: "2026-11-27", material: "Tin plate", truckId: "t3" }))
  return db
}

describe("Anju Roadways Gujarat works like the other companies", () => {
  test("Top bar: All, then each company", async () => {
    await openApp("/lr", { db: withGujarat() })
    const tabs = await screen.findAllByRole("tab")
    expect(tabs.slice(0, 4).map((t) => t.textContent)).toEqual(["All", "Logistics", "Roadways", "Gujarat"])
  })
  test("Its own LR numbers on a new booking", async () => {
    const { user } = await openApp("/lr/new", { db: withGujarat() })
    await screen.findByRole("heading", { name: "New booking" })
    await user.click(screen.getByRole("tab", { name: "Anju Roadways Gujarat" }))
    expect(screen.getByLabelText("LR number")).toHaveValue("118")
  })
  test("Picked in the top bar: only its bookings", async () => {
    await openApp("/lr", { db: withGujarat(), company: "gujarat" })
    expect(await screen.findAllByText(/117/)).not.toHaveLength(0)
    expect(screen.queryByText(/889/)).toBeNull()
  })
  test("Picked in the top bar: a new booking starts in it", async () => {
    await openApp("/lr/new", { db: withGujarat(), company: "gujarat" })
    await screen.findByRole("heading", { name: "New booking" })
    expect(screen.getByLabelText("LR number")).toHaveValue("118")
  })
})
