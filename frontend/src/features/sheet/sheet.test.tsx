import { screen, within } from "@testing-library/react"
import { describe, expect, test, vi } from "vitest"
import * as XLSX from "xlsx"
import { openApp } from "@/test/app"
import { makeDb } from "@/test/fixtures"

vi.mock("xlsx", async (load) => ({ ...(await load<typeof XLSX>()), writeFile: vi.fn() }))

describe("Sheet view matches the client's Excel", () => {
  test("Rows, oldest first", async () => {
    await openApp("/sheet")
    const rows = within(await screen.findByRole("table")).getAllByRole("row")
    expect(within(rows[0]).getAllByRole("columnheader")).toHaveLength(26)
    const text = rows.slice(1).map((r) => within(r).getAllByRole("cell").map((c) => c.textContent))
    expect(text.map((r) => r[2])).toEqual(["889", "3001", "890", "891"])
    expect(text[0].slice(8, 18)).toEqual(["889", "Beta Nets", "—", "90,000", "50,000", "0", "40,000", "KL 49-H 9086", "85,000", "83,000"])
    expect(text[2][17]).toBe("TOPAY") // To-pay trip
  })
})

describe("Bookings can be downloaded as Excel", () => {
  test("Download", async () => {
    const { user } = await openApp("/sheet", { company: "roadways" })
    await user.click(await screen.findByRole("button", { name: "Download Excel" }))
    await vi.waitFor(() => expect(XLSX.writeFile).toHaveBeenCalled())
    const [book, name] = vi.mocked(XLSX.writeFile).mock.calls[0]
    expect(name).toBe("anju-roadways-2026-11-25.xlsx")
    expect(XLSX.utils.sheet_to_json(book.Sheets.LRs)).toMatchObject([{ "LR NO": 3001, Company: "Anju Roadways" }])
  })
  test("No bookings", async () => {
    await openApp("/sheet", { db: { ...makeDb(), lrs: [] } })
    expect(await screen.findByText("No rows")).toBeVisible()
    expect(screen.getByRole("button", { name: "Download Excel" })).toBeDisabled()
  })
})
