import { describe, expect, test, vi } from "vitest"
import * as XLSX from "xlsx"
import { makeDb } from "@/test/fixtures"
import type { Lookups } from "@/store/selectors"
import { COLUMNS, downloadExcel, toRow } from "./excel"

vi.mock("xlsx", async (load) => ({ ...(await load<typeof XLSX>()), writeFile: vi.fn() }))

const db = makeDb()
const find = <T extends { id: string }>(xs: T[]) => (id: string | null) => xs.find((x) => x.id === id) ?? null
const look: Lookups = {
  party: find(db.parties), truck: find(db.trucks), owner: find(db.owners), driver: find(db.drivers),
  ownerOfTruck: (id) => db.trucks.find((t) => t.id === id)?.ownerId ?? null,
}
const row = (id: string) => toRow(db.lrs.find((l) => l.id === id)!, look)

describe("Sheet view matches the client's Excel", () => {
  test("columns keep the client's names and order", () => {
    expect(COLUMNS).toEqual([
      "Company", "Date", "LR NO", "Consignor Name", "Consignee Name", "Place From", "Place To", "Material Description", "INV NO",
      "Billing Party", "GST No Billing Party", "Billing Amount", "Receipts", "Discount /TDS", "Billing Balance", "Vehicle No", "Freight",
      "Paid", "Deductions", "Balance", "Owner/Brocker Name", "Owner/Brocker Number", "Driver Name", "Driver No", "Owner/Brocker PAN", "Status",
    ])
  })
  test("Rows", () => {
    expect(Object.values(row("b1"))).toEqual([
      "Anju Logistics", "2026-09-17", 889, "Alpha Traders", "Beta Nets", "Vadodara", "Cochin", "Fishing net", 889, "Beta Nets", "", 90000, 50000,
      0, 40000, "KL 49-H 9086", 85000, 83000, 0, 2000, "Najeeb", "9544800756", "", "", "ABCDE1234F", "On the road",
    ])
  })
  test("another billing party is named", () => expect(row("b4")["Billing Party"]).toBe("Epsilon Foods"))
  test("To-pay trip", () => {
    expect(row("b3")).toMatchObject({ Paid: "TOPAY", Receipts: 30000, "Billing Balance": 0, Balance: 0, "Driver Name": "Latheesh", "Driver No": "9037002412" })
  })
})

describe("Bookings can be downloaded as Excel", () => {
  test("Download has the same columns and rows as the sheet view", () => {
    downloadExcel(db.lrs, look, "anju-all-2026-11-25.xlsx")
    const [book, name] = vi.mocked(XLSX.writeFile).mock.calls[0]
    expect(name).toBe("anju-all-2026-11-25.xlsx")
    const rows = XLSX.utils.sheet_to_json<unknown[]>(book.Sheets.LRs, { header: 1 })
    expect(rows[0]).toEqual([...COLUMNS])
    expect(rows).toHaveLength(5)
    expect(rows[1].slice(0, 3)).toEqual(["Anju Logistics", "2026-09-17", 889])
  })
})
