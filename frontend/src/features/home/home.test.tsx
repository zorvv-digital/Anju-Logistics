import { screen, within } from "@testing-library/react"
import { describe, expect, test } from "vitest"
import type { Company } from "@/domain/types"
import { card, openApp } from "@/test/app"
import { makeDb, makeLr, payment } from "@/test/fixtures"

const tile = (label: string) => screen.getByText(label).parentElement!.parentElement!
const open = async (options?: { company?: Company; db?: ReturnType<typeof makeDb> }) => {
  await openApp("/", options)
  await screen.findByRole("heading", { name: "Today" })
}

describe("Totals cover the chosen bookings", () => {
  test("Home screen", async () => {
    await open()
    expect(tile("To collect from parties")).toHaveTextContent("₹1.0L")
    expect(tile("To pay truck owners")).toHaveTextContent("₹34K")
    expect(tile("Trucks on the road")).toHaveTextContent("1")
    expect(tile("Trucks on the road")).toHaveTextContent("4 bookings in all")
  })
  test("Home screen: one company", async () => {
    await open({ company: "roadways" })
    expect(tile("To collect from parties")).toHaveTextContent("₹60K")
    expect(tile("To pay truck owners")).toHaveTextContent("₹2K")
    expect(screen.getByText("Anju Roadways")).toBeVisible()
    expect(screen.queryByText("Anju Logistics")).not.toBeInTheDocument()
  })
  test("Oldest bills first", async () => {
    const lrs = [8, 3, 5, 1, 7, 2, 6, 4].map((d) => makeLr({ id: `x${d}`, lrNo: d, date: `2026-10-0${d}` }))
    await open({ db: { ...makeDb(), lrs: [...lrs, makeLr({ id: "paid", lrNo: 99, date: "2026-09-01", receipts: [payment("r", 90000)] })] } })
    const links = within(card("Money to collect")).getAllByRole("link").slice(1)
    expect(links.map((a) => a.getAttribute("href"))).toEqual([1, 2, 3, 4, 5, 6].map((d) => `/lr/x${d}`))
  })
  test("everything collected", async () => {
    await open({ db: { ...makeDb(), lrs: [] } })
    expect(screen.getByText("All bills collected")).toBeVisible()
  })
})
