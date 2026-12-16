import { screen, waitFor, within } from "@testing-library/react"
import { describe, expect, test } from "vitest"
import { card, openApp, pick, saved, savedLr } from "@/test/app"
import { makeDb, makeLr } from "@/test/fixtures"

const ownerNames = () => screen.getAllByRole("button", { name: "Pay" }).map((b) => b.closest("[data-slot=card]")!.querySelector("[data-slot=card-title]")!.textContent)

/** Open the pay dialog for an owner. */
async function openPay(owner = "Najeeb", db = makeDb()) {
  const { user } = await openApp("/owners", { db })
  await screen.findByText(owner)
  await user.click(within(card(owner)).getByRole("button", { name: "Pay" }))
  const dialog = await screen.findByRole("dialog", { name: `Pay ${owner}` })
  const box = (label: string) => within(dialog).getByLabelText(label)
  const retype = async (label: string, text: string) => {
    await user.clear(box(label))
    if (text) await user.type(box(label), text)
  }
  return {
    user, dialog, box, retype,
    openTrip: (lrNo: number) => user.click(within(dialog).getByRole("button", { name: new RegExp(`^LR ${lrNo}`) })),
    trip: (lrNo: number) => within(dialog).getByRole("button", { name: new RegExp(`^LR ${lrNo}`) }),
    press: (name: string | RegExp) => user.click(within(dialog).getByRole("button", { name })),
    tile: (label: string) => within(dialog).getByText(label).parentElement!,
  }
}
/** Two trips of ₹85,000 for one owner, newest first. */
const twoTrips = () => ({ ...makeDb(), lrs: [makeLr({ id: "new", lrNo: 12, date: "2026-09-20" }), makeLr({ id: "old", lrNo: 11, date: "2026-09-01" })] })

describe("One balance per truck owner", () => {
  test("Trips in both companies, largest first", async () => {
    await openApp("/owners")
    await screen.findByText("Najeeb")
    expect(ownerNames()).toEqual(["Kareem", "Najeeb"])
    expect(within(card("Najeeb")).getByText("₹4,000")).toBeVisible()
    expect(screen.getByText(/^₹34,000 to pay/)).toBeVisible()
  })
  test("Company switch", async () => {
    await openApp("/owners", { company: "roadways" })
    await screen.findByText("Najeeb")
    expect(within(card("Najeeb")).getByText("₹4,000")).toBeVisible()
  })
  test("Figures add up, and the trips can be listed", async () => {
    const { user } = await openApp("/owners")
    await screen.findByText("Najeeb")
    const box = within(card("Najeeb"))
    expect(box.getByText("₹1,35,000")).toBeVisible()
    expect(box.getByText("₹1,31,000")).toBeVisible()
    await user.click(box.getByRole("button", { name: "Show trips" }))
    expect(box.getAllByRole("link").map((a) => a.getAttribute("href"))).toEqual(["/lr/b1", "/lr/b2"])
  })
  test("nobody to pay", async () => {
    await openApp("/owners", { db: { ...makeDb(), lrs: [] } })
    expect(await screen.findByText("All owners are paid")).toBeVisible()
  })
})

describe("Owners can be found by name or truck", () => {
  test.each([["kl49h9086", "Najeeb"], ["KL-10.AB", "Najeeb"], ["kare", "Kareem"]])("Truck typed differently, or by name: %s", async (text, owner) => {
    const { user } = await openApp("/owners")
    await user.type(await screen.findByRole("searchbox", { name: "Search truck owners" }), text)
    expect(ownerNames()).toEqual([owner])
    expect(screen.getByText(/^1 of 2 owners match/)).toBeVisible()
  })
  test("no match", async () => {
    const { user } = await openApp("/owners?q=zzz")
    expect(await screen.findByText("No owner or truck matches")).toBeVisible()
    await user.click(screen.getByRole("button", { name: "Clear search" }))
    expect(ownerNames()).toHaveLength(2)
  })
})

describe("A total is spread over trips oldest first", () => {
  test("Part payment", async () => {
    const { retype, trip, press } = await openPay("Najeeb", twoTrips())
    await retype("Total to pay now (₹)", "100000")
    expect(trip(11)).toHaveTextContent("₹85,000")
    expect(trip(12)).toHaveTextContent("₹15,000 of ₹85,000")
    await press("Pay ₹1,00,000")
    await screen.findByText("₹1,00,000 paid to Najeeb · ₹70,000 still due")
    expect(savedLr("old").ownerPayments).toMatchObject([{ amount: 85000, date: "2026-11-25", note: "Part payment" }])
    expect(savedLr("new").ownerPayments).toMatchObject([{ amount: 15000, note: "Part payment" }])
  })
  test("One trip changed by hand", async () => {
    const { retype, openTrip, box, tile, press } = await openPay("Najeeb", twoTrips())
    await openTrip(11)
    await retype("Pay on this trip (₹)", "5000")
    expect(box("Total to pay now (₹)")).toHaveValue("90000")
    expect(tile("Still due")).toHaveTextContent("₹80,000")
    await press("Full")
    expect(box("Total to pay now (₹)")).toHaveValue("170000")
  })
})

describe("Deductions can be made while paying", () => {
  test("Deduction on a fully paid trip", async () => {
    const { user, openTrip, press, box, tile } = await openPay()
    await openTrip(889)
    await press("Deduct")
    await user.type(box("Deduction (₹)"), "500")
    expect(box("Pay on this trip (₹)")).toHaveValue("1500")
    expect(tile("Paying now")).toHaveTextContent("₹3,500")
    expect(tile("Deducted")).toHaveTextContent("₹500")
    expect(tile("Still due")).toHaveTextContent("₹0")
    await press("Pay ₹3,500")
    await screen.findByText("₹3,500 paid to Najeeb · ₹500 deducted")
    expect(savedLr("b1").ownerDeductions).toMatchObject([{ amount: 500, reason: "commission", note: null, date: "2026-11-25" }])
  })
  test("Deduction only", async () => {
    const { user, openTrip, press, box, retype } = await openPay()
    await retype("Total to pay now (₹)", "0")
    await openTrip(889)
    await press("Deduct")
    await user.type(box("Deduction (₹)"), "200")
    await press("Save deduction")
    await screen.findByText("₹200 deducted · ₹3,800 still due")
    expect(savedLr("b1").ownerPayments).toHaveLength(1)
    expect(savedLr("b1").ownerDeductions).toMatchObject([{ amount: 200 }])
    expect(savedLr("b2")).toEqual(makeDb().lrs[1])
  })
  test("Other reason not written", async () => {
    const { user, openTrip, press, box, dialog } = await openPay()
    await openTrip(889)
    await press("Deduct")
    await user.type(box("Deduction (₹)"), "200")
    await pick(user, "Reason", "Others")
    await openTrip(889) // close it, to see that saving opens it again
    await press(/^Pay ₹/)
    expect(within(dialog).getByText("Write the reason for the deduction")).toBeVisible()
    expect(within(dialog).getByText("Fix the highlighted trip")).toBeVisible()
    await user.type(box("Reason for the deduction"), "Late delivery")
    await press(/^Pay ₹/)
    await waitFor(() => expect(savedLr("b1").ownerDeductions).toMatchObject([{ amount: 200, reason: "other", note: "Late delivery" }]))
  })
  test("a deduction can be taken off again", async () => {
    const { user, openTrip, press, box, tile } = await openPay()
    await openTrip(889)
    await press("Deduct")
    await user.type(box("Deduction (₹)"), "200")
    await press("Remove deduction")
    expect(tile("Deducted")).toHaveTextContent("₹0")
  })
})

describe("Settlements are checked before saving", () => {
  const unchanged = () => expect(saved().lrs).toEqual(makeDb().lrs)

  test.each([["2001", "Only ₹2,000 is due on this trip"], ["abc", "Enter the amount in rupees"], ["-1", "Enter the amount in rupees"]])("More than is due, or not an amount: %s", async (amount, message) => {
    const { openTrip, retype, press, dialog } = await openPay()
    await openTrip(889)
    await retype("Pay on this trip (₹)", amount)
    expect(within(dialog).getByText(message)).toBeVisible()
    await press(/^(Pay ₹|Save deduction)/)
    expect(within(dialog).getByText("Fix the highlighted trip")).toBeVisible()
    unchanged()
  })
  test("Nothing entered", async () => {
    const { retype, press, dialog } = await openPay()
    await retype("Total to pay now (₹)", "0")
    await press("Save deduction")
    expect(within(dialog).getByText("Enter an amount to pay or a deduction")).toBeVisible()
    unchanged()
  })
  test("no date", async () => {
    const { retype, press, dialog } = await openPay()
    await retype("Date", "")
    await press(/^Pay ₹/)
    expect(within(dialog).getByText("Pick a date")).toBeVisible()
    unchanged()
  })
})

describe("Settlements are recorded on each trip", () => {
  test("Saved, with the note that was written", async () => {
    const { user, box, press } = await openPay()
    await user.type(box("Note (optional)"), "UPI 123")
    await press("Pay ₹4,000")
    await waitFor(() => expect(screen.queryByText("Najeeb")).not.toBeInTheDocument())
    for (const id of ["b1", "b2"]) expect(savedLr(id).ownerPayments.at(-1)).toMatchObject({ amount: 2000, note: "UPI 123" })
    expect(saved().lrs.slice(2)).toEqual(makeDb().lrs.slice(2))
  })
  test("No note written", async () => {
    const { press } = await openPay()
    await press("Pay ₹4,000")
    await waitFor(() => expect(savedLr("b1").ownerPayments.at(-1)!.note).toBe("Weekly settlement"))
  })
})
