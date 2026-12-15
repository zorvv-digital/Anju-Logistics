import { screen } from "@testing-library/react"
import { describe, expect, test, vi } from "vitest"
import { openApp } from "@/test/app"
import { GOOD_GST, makeDb, OTHER_GST } from "@/test/fixtures"

/** Open the print page; returns the invoice and the lorry receipt. */
async function print(id: string, db = makeDb()) {
  const { container, user } = await openApp(`/lr/${id}/print`, { db })
  await screen.findByRole("button", { name: "Print / Save PDF" })
  const [invoice, receipt, ...more] = container.querySelectorAll<HTMLElement>(".sheet")
  expect(more).toHaveLength(0)
  return { invoice, receipt, user }
}

describe("Invoice and lorry receipt for a booking", () => {
  test("Invoice", async () => {
    const { invoice } = await print("b2")
    for (const text of ["INVOICE", "Delta Doors", `GST No: ${OTHER_GST}`, "Invoice No: 3001", "5 Oct 2026", "KL10AB1234", "Vadodara", "Kondotty", "Steel pipes", "₹60,000"]) {
      expect(invoice).toHaveTextContent(text)
    }
    expect(invoice).toHaveTextContent("Topay/Paid/TBB: TBB")
  })
  test("Lorry receipt", async () => {
    const { receipt } = await print("b3")
    for (const text of ["CONSIGNEE COPY", "Beta Nets", "Gamma Steel", "Vadodara → Cochin", "GJ05CD7777", "Doors", "G.C. No890"]) expect(receipt).toHaveTextContent(text)
    expect(receipt).toHaveTextContent("Topay ☑ Paid ☐ TBB ☐")
  })
  test("Another billing party", async () => {
    const { invoice, receipt } = await print("b4")
    expect(invoice).toHaveTextContent("Epsilon Foods")
    expect(invoice).not.toHaveTextContent("Delta Doors")
    expect(receipt).toHaveTextContent(`Alpha Traders Main RoadGST No:${GOOD_GST}`)
    expect(receipt).toHaveTextContent("Delta Doors")
    expect(receipt).not.toHaveTextContent("Epsilon Foods")
  })
  test("the button opens the browser's print window", async () => {
    const printWindow = vi.fn()
    vi.stubGlobal("print", printWindow)
    const { user } = await print("b1")
    await user.click(screen.getByRole("button", { name: "Print / Save PDF" }))
    expect(printWindow).toHaveBeenCalledOnce()
    vi.unstubAllGlobals()
  })
})

describe("Company letterhead", () => {
  test("Roadways booking", async () => {
    const { invoice, receipt } = await print("b2")
    for (const page of [invoice, receipt]) {
      expect(page).toHaveTextContent("For, ANJU ROADWAYS")
      expect(page).not.toHaveTextContent("ANJU LOGISTICS")
    }
  })
  test("Logistics booking", async () => {
    const { invoice } = await print("b1")
    expect(invoice).toHaveTextContent("For, ANJU LOGISTICS")
    expect(invoice).toHaveTextContent("GST: 24COOPB8522C1Z8")
  })
})

describe("Amount in words", () => {
  test.each([[90000, "Rs. Ninety Thousand Only"], [125500, "Rs. One Lakh Twenty Five Thousand Five Hundred Only"]])("Round thousands and Lakhs: %s", async (billAmount, words) => {
    const db = makeDb()
    db.lrs[0].billAmount = billAmount
    expect((await print("b1", db)).invoice).toHaveTextContent(words)
  })
})
