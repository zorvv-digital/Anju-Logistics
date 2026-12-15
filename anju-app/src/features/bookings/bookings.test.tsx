import { screen, waitFor, within } from "@testing-library/react"
import { describe, expect, test } from "vitest"
import { card, openApp, savedLr } from "@/test/app"
import { makeDb, makeLr } from "@/test/fixtures"

/** LR numbers in the list, top to bottom. */
const listed = () => within(screen.getByRole("table")).getAllByRole("row").slice(1).map((r) => Number(r.querySelector("td > div")!.textContent))

describe("Bookings can be searched and filtered", () => {
  test("newest first", async () => {
    await openApp("/lr")
    await screen.findByText("4 of 4 LRs")
    expect(listed()).toEqual([891, 890, 3001, 889])
  })

  test.each([
    ["kl 49-h", [889]], // truck, any letter case
    ["GJ05", [891, 890]],
    ["3001", [3001]],
    ["kondotty", [3001]],
    ["STEEL PIPES", [3001]],
    ["alpha", [891, 889]], // consignor
    ["delta", [891, 3001]], // consignee
  ])("Search: %s", async (text, expected) => {
    const { user } = await openApp("/lr")
    await user.type(await screen.findByRole("textbox", { name: "Search bookings" }), text)
    expect(listed()).toEqual(expected)
  })

  test("Filter by money due, on the road and delivered", async () => {
    const { user } = await openApp("/lr")
    await user.click(await screen.findByRole("tab", { name: "Money due" }))
    expect(listed()).toEqual([3001, 889])
    await user.click(screen.getByRole("tab", { name: "On the road" }))
    expect(listed()).toEqual([889])
    await user.click(screen.getByRole("tab", { name: "Delivered" }))
    expect(listed()).toEqual([891, 890])
  })

  test("Nothing matches", async () => {
    const { user } = await openApp("/lr?q=zzz")
    expect(await screen.findByText("No LRs match")).toBeVisible()
    await user.click(screen.getByRole("button", { name: "Clear filters" }))
    expect(listed()).toHaveLength(4)
  })

  test("Link to a filtered list", async () => {
    await openApp("/lr?q=alpha&filter=due")
    expect(await screen.findByRole("textbox", { name: "Search bookings" })).toHaveValue("alpha")
    expect(screen.getByRole("tab", { name: "Money due" })).toHaveAttribute("aria-selected", "true")
    expect(listed()).toEqual([889])
  })

  test("no bookings at all", async () => {
    await openApp("/lr", { db: { ...makeDb(), lrs: [] } })
    expect(await screen.findByText("No bookings yet")).toBeVisible()
  })

  test("the top bar search goes to the list with the box ready, and back into it", async () => {
    const { user } = await openApp("/")
    await user.click(await screen.findByRole("link", { name: "Search bookings" }))
    const box = await screen.findByRole("textbox", { name: "Search bookings" })
    expect(box).toHaveFocus()
    box.blur()
    await user.click(screen.getByRole("link", { name: "Search bookings" }))
    expect(box).toHaveFocus()
  })

  test("clicking a row opens the booking", async () => {
    const { user } = await openApp("/lr")
    await user.click(await screen.findByText("3001"))
    expect(await screen.findByRole("heading", { name: /LR 3001/ })).toBeVisible()
  })
})

describe("Booking status moves one step at a time", () => {
  test("Mark loaded", async () => {
    const { user } = await openApp("/lr/b2")
    await user.click(await screen.findByRole("button", { name: "Mark loaded" }))
    expect(await screen.findByRole("button", { name: "Mark delivered" })).toBeVisible()
    expect(savedLr("b2")).toMatchObject({ status: "in_transit", loadedOn: "2026-11-25", deliveredOn: null })
  })
  test("Mark delivered", async () => {
    const { user } = await openApp("/lr/b1")
    await user.click(await screen.findByRole("button", { name: "Mark delivered" }))
    await waitFor(() => expect(savedLr("b1")).toMatchObject({ status: "delivered", loadedOn: "2026-09-18", deliveredOn: "2026-11-25" }))
    expect(screen.queryByRole("button", { name: /^Mark/ })).not.toBeInTheDocument()
  })
  test("Undo delivery", async () => {
    const { user } = await openApp("/lr/b4")
    await user.click(await screen.findByRole("button", { name: "Undo" }))
    await waitFor(() => expect(savedLr("b4")).toMatchObject({ status: "in_transit", loadedOn: "2026-11-02", deliveredOn: null }))
  })
})

describe("Missing bookings are explained", () => {
  test.each(["/lr/nope", "/lr/nope/edit", "/lr/nope/print"])("Wrong link: %s", async (path) => {
    await openApp(path)
    expect(await screen.findByText("LR not found")).toBeVisible()
    expect(screen.getByRole("link", { name: "Back to bookings" })).toHaveAttribute("href", "/lr")
  })
  test("a page that doesn't exist", async () => {
    await openApp("/nowhere")
    expect(await screen.findByText(/not found/i)).toBeVisible()
  })
})

describe("Payments can be recorded on a booking", () => {
  const RECEIVED = "Received from party"
  const addTo = async (path: string, title: string) => {
    const { user } = await openApp(path)
    await screen.findByText(title)
    await user.click(within(card(title)).getByRole("button", { name: "Add" }))
    return { user, dialog: await screen.findByRole("dialog") }
  }

  test("Payment added", async () => {
    const { user, dialog } = await addTo("/lr/b1", RECEIVED)
    expect(within(dialog).getByText("Balance left: ₹40,000")).toBeVisible()
    await user.type(within(dialog).getByLabelText("Amount (₹)"), "15000")
    await user.type(within(dialog).getByLabelText("Note (optional)"), "UPI")
    await user.click(within(dialog).getByRole("button", { name: "Save payment" }))
    expect(await within(card(RECEIVED)).findByText("₹15,000")).toBeVisible()
    expect(within(card(RECEIVED)).getByText("₹25,000 left")).toBeVisible()
    expect(savedLr("b1").receipts.at(-1)).toMatchObject({ amount: 15000, date: "2026-11-25", note: "UPI" })
  })

  test("the rest can be paid in one press", async () => {
    const { user, dialog } = await addTo("/lr/b1", "Paid to Najeeb")
    await user.click(within(dialog).getByRole("button", { name: "Full" }))
    await user.click(within(dialog).getByRole("button", { name: "Save payment" }))
    expect(await within(card("Paid to Najeeb")).findByText("Settled")).toBeVisible()
    expect(within(card("Paid to Najeeb")).queryByRole("button", { name: "Add" })).not.toBeInTheDocument()
  })

  test.each([
    ["", "Enter an amount more than 0"],
    ["0", "Enter an amount more than 0"],
    ["abc", "Enter an amount more than 0"],
    ["40001", "Only ₹40,000 is left on this LR"],
  ])("Payment not accepted: '%s'", async (amount, message) => {
    const { user, dialog } = await addTo("/lr/b1", RECEIVED)
    if (amount) await user.type(within(dialog).getByLabelText("Amount (₹)"), amount)
    await user.click(within(dialog).getByRole("button", { name: "Save payment" }))
    expect(within(dialog).getByRole("alert")).toHaveTextContent(message)
    expect(savedLr("b1").receipts).toHaveLength(1)
  })

  test("Payment not accepted: no date", async () => {
    const { user, dialog } = await addTo("/lr/b1", RECEIVED)
    await user.type(within(dialog).getByLabelText("Amount (₹)"), "10")
    await user.clear(within(dialog).getByLabelText("Date"))
    await user.click(within(dialog).getByRole("button", { name: "Save payment" }))
    expect(within(dialog).getByRole("alert")).toHaveTextContent("Pick a date")
  })
})

describe("To-pay trips settle outside the company", () => {
  test("Payments not offered", async () => {
    await openApp("/lr/b3")
    expect(await screen.findAllByText("Consignee pays the driver directly on delivery.")).toHaveLength(2)
    expect(screen.queryByRole("button", { name: "Add" })).not.toBeInTheDocument()
  })
})

describe("Removed payments can be put back", () => {
  const db = makeDb()
  db.lrs = [makeLr({ ownerPayments: [{ id: "p", date: "2026-09-18", amount: 80000, note: "Advance" }], ownerDeductions: [{ id: "d", date: "2026-09-18", amount: 700, reason: "other", note: "Late" }] })]

  test.each([
    ["payment", "₹80,000", "₹84,300 left"],
    ["deduction", "− ₹700 deducted", "₹5,000 left"],
  ])("Undo: %s", async (kind, shown, leftWithout) => {
    const { user } = await openApp("/lr/lr-x", { db })
    const box = () => within(card("Paid to Najeeb"))
    await screen.findByText(shown)
    expect(box().getByText("₹4,300 left")).toBeVisible()
    await user.click(box().getByRole("button", { name: `Remove ${kind}` }))
    expect(await box().findByText(leftWithout)).toBeVisible()
    expect(screen.queryByText(shown)).not.toBeInTheDocument()
    await user.click(await screen.findByRole("button", { name: "Undo" }))
    expect(await box().findByText("₹4,300 left")).toBeVisible()
    expect(screen.getByText(shown)).toBeVisible()
    expect(savedLr("lr-x").ownerDeductions).toEqual(db.lrs[0].ownerDeductions)
    expect(savedLr("lr-x").ownerPayments).toMatchObject([{ date: "2026-09-18", amount: 80000, note: "Advance" }])
  })
})
