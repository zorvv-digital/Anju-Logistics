import { screen, within } from "@testing-library/react"
import { describe, expect, test } from "vitest"
import type { Lr } from "@/domain/types"
import { card, openApp } from "@/test/app"
import { makeDb, makeLr } from "@/test/fixtures"

const bill = (date: string, billAmount: number, over: Partial<Lr> = {}) => makeLr({ id: date + billAmount, date, billAmount, freight: billAmount / 2, ...over })
const open = async (query: string, lrs?: Lr[], role: "owner" | "accountant" = "owner") =>
  openApp(`/analytics${query}`, { role, db: lrs ? { ...makeDb(), lrs } : undefined })
const tile = (label: string) => screen.getAllByText(label).map((e) => e.parentElement!.parentElement!).find((e) => e.className.includes("min-h-36"))!
const cells = (row: HTMLElement) => within(row).getAllByRole("cell").map((c) => c.textContent)

describe("Only the owner sees analytics", () => {
  test("Accountant opens analytics", async () => {
    await open("", undefined, "accountant")
    expect(await screen.findByText("Only the owner can see analytics")).toBeVisible()
    expect(screen.queryByText("Billed")).not.toBeInTheDocument()
  })
})

describe("Figures can be shown for a period", () => {
  const lrs = [bill("2026-11-10", 1000), bill("2026-10-10", 2000), bill("2026-10-20", 3000)]

  test("starts with all time", async () => {
    await open("", lrs)
    expect(await screen.findByText("Billed in 10 Oct – 25 Nov 2026")).toBeVisible()
    expect(tile("Bookings")).toHaveTextContent("3")
    expect(tile("Billed")).toHaveTextContent("₹6K")
  })
  test("Browsing", async () => {
    const { user } = await open("", lrs)
    await user.click(await screen.findByRole("tab", { name: "Monthly" }))
    expect(tile("Billed")).toHaveTextContent("₹1K")
    await user.click(screen.getByRole("button", { name: "Previous month" }))
    expect(tile("Billed")).toHaveTextContent("₹5K")
    expect(within(card("Top billing parties")).getByText("Billed in October 2026")).toBeVisible()
    expect(within(card("Top billing parties")).getByText("₹5,000")).toBeVisible()
    await user.click(screen.getByRole("button", { name: "This month" }))
    expect(tile("Billed")).toHaveTextContent("₹1K")
  })
  test("Future periods", async () => {
    await open("?p=month", lrs)
    expect(await screen.findByRole("button", { name: "Next month" })).toBeDisabled()
  })
  test("Dates the wrong way round", async () => {
    await open("?p=custom&from=2026-10-31&to=2026-10-01", lrs)
    expect(await screen.findByText("Billed in 1 Oct – 31 Oct 2026")).toBeVisible()
    expect(tile("Billed")).toHaveTextContent("₹5K")
  })
  test("Shared link", async () => {
    await open("?p=month&a=2026-10-15", lrs)
    expect(await screen.findByText("Billed in October 2026")).toBeVisible()
    expect(screen.getByRole("tab", { name: "Monthly" })).toHaveAttribute("aria-selected", "true")
  })
  test("the short buttons under the chart change the period too", async () => {
    const { user } = await open("", lrs)
    await user.click(await screen.findByRole("button", { name: "1Y" }))
    expect(screen.getByText("Billed in 2026")).toBeVisible()
  })
})

describe("Empty periods lead to real bookings", () => {
  const lrs = [bill("2026-09-10", 1000)]
  test("Current period is empty", async () => {
    await open("?p=month", lrs)
    expect(await screen.findByText("Nothing booked in November 2026 yet — showing September 2026, the latest month with bookings.")).toBeVisible()
    expect(tile("Billed")).toHaveTextContent("₹1K")
  })
  test("Empty period chosen", async () => {
    const { user } = await open("?p=month&a=2026-10-01", lrs)
    expect(await screen.findByText("No bookings in October 2026")).toBeVisible()
    await user.click(screen.getByRole("button", { name: "Jump to latest bookings (September 2026)" }))
    expect(tile("Billed")).toHaveTextContent("₹1K")
  })
  test("no bookings at all", async () => {
    await open("", [])
    expect(await screen.findByText("Bookings you add will show up here.")).toBeVisible()
  })
})

describe("Figures are compared with the period before", () => {
  test("Month on month", async () => {
    await open("?p=month", [bill("2026-11-10", 112000), bill("2026-10-10", 100000)])
    await screen.findByText("Billed in November 2026")
    expect(tile("Billed")).toHaveTextContent("▲ 12% vs last month")
    expect(tile("Bookings")).toHaveTextContent("Same as last month")
    expect(tile("Profit")).toHaveTextContent("50% margin · ▲ 12% vs last month")
  })
  test("a fall", async () => {
    await open("?p=month", [bill("2026-11-10", 50000), bill("2026-10-10", 100000)])
    await screen.findByText("Billed in November 2026")
    expect(tile("Billed")).toHaveTextContent("▼ 50% vs last month")
  })
  test("Chosen dates", async () => {
    await open("?p=custom&from=2026-11-01&to=2026-11-30", [bill("2026-11-10", 200), bill("2026-10-02", 100), bill("2026-10-01", 900)])
    await screen.findByText("Billed in 1 Nov – 30 Nov 2026")
    expect(tile("Billed")).toHaveTextContent("▲ 100% vs previous 30 days")
  })
  test("Nothing to compare", async () => {
    await open("?p=month", [bill("2026-11-10", 1000)])
    await screen.findByText("Billed in November 2026")
    expect(tile("Billed")).toHaveTextContent("Nothing last month to compare")
  })
  test("all time is not compared", async () => {
    await open("", [bill("2026-11-10", 1000)])
    await screen.findByText("Top billing parties")
    expect(tile("Billed")).toHaveTextContent("₹1K per booking")
  })
})

describe("Billed and freight are charted", () => {
  test("Chart matches totals, and a point shows its details", async () => {
    const { user } = await open("?p=week&a=2026-11-18", [bill("2026-11-18", 1000), bill("2026-11-18", 3000)])
    const point = await screen.findByLabelText("Wed, 18 Nov 2026: Billed ₹4,000, Freight ₹2,000")
    expect(screen.getAllByLabelText(/^\w{3}, \d+ Nov 2026: Billed/)).toHaveLength(7)
    await user.hover(point)
    const tip = screen.getByText("Wed, 18 Nov 2026").closest("[role=status]")!
    expect(tip).toHaveTextContent("₹2,000Profit")
    expect(tip).toHaveTextContent("2Bookings")
  })
  test("Table", async () => {
    const { user } = await open("?p=week&a=2026-11-18", [bill("2026-11-18", 1000), bill("2026-11-20", 3000)])
    await user.click(await screen.findByRole("button", { name: "Table" }))
    const rows = within(within(card("Billed and freight")).getByRole("table")).getAllByRole("row").slice(1)
    expect(rows).toHaveLength(8)
    expect(cells(rows[2])).toEqual(["Wed, 18 Nov 2026", "1", "₹1,000", "₹500", "₹500"])
    expect(cells(rows[7])).toEqual(["Total", "2", "₹4,000", "₹2,000", "₹2,000"])
  })
})

describe("Figures are split by party and company", () => {
  test("Top parties", async () => {
    await open("", ["p1", "p2", "p3", "p4", "p5", "p6"].map((consigneeId, i) => bill("2026-11-10", (i + 1) * 100, { consigneeId })))
    await screen.findByText("Top billing parties")
    expect(within(card("Top billing parties")).getAllByRole("listitem").map((li) => li.textContent)).toEqual([
      "Zeta Ropes₹600", "Epsilon Foods₹500", "Delta Doors₹400", "Gamma Steel₹300", "Beta Nets₹200",
    ])
  })
  test("each company", async () => {
    await open("", [bill("2026-11-10", 1000), bill("2026-11-11", 600, { company: "roadways" })])
    await screen.findByText("By company")
    const rows = within(card("By company")).getAllByRole("row").slice(1)
    expect(rows.map(cells)).toEqual([["Anju Logistics", "1", "₹1,000", "₹500", "50%"], ["Anju Roadways", "1", "₹600", "₹300", "50%"], ["Anju Roadways Gujarat", "0", "₹0", "₹0", "—"]])
  })
})
