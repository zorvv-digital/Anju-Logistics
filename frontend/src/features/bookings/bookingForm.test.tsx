import { screen, waitFor } from "@testing-library/react"
import { describe, expect, test } from "vitest"
import { openApp, pick, reopenApp, saved, savedLr } from "@/test/app"
import { GOOD_GST, makeDb, OTHER_GST } from "@/test/fixtures"

type User = Awaited<ReturnType<typeof openApp>>["user"]
const box = (label: string) => screen.getByLabelText(label)
const retype = async (user: User, label: string, text: string) => {
  await user.clear(box(label))
  if (text) await user.type(box(label), text)
}
const save = (user: User) => user.click(screen.getByRole("button", { name: "Save" }))
const newest = () => saved().lrs[0]

/** Fill in a new booking from Alpha Traders to Beta Nets. */
async function fillBooking(user: User) {
  await screen.findByRole("heading", { name: "New booking" })
  await pick(user, "Consignor", "Alpha Traders")
  await pick(user, "Consignee", "Beta Nets")
  await pick(user, "From", "Vadodara")
  await pick(user, "To", "Cochin")
  await user.type(box("Material"), "Glass sheets")
  await user.type(box("Bill amount (₹)"), "5000")
}

describe("LR numbers run separately per company", () => {
  test("Company changed on a new booking", async () => {
    const { user } = await openApp("/lr/new")
    await screen.findByRole("heading", { name: "New booking" })
    expect(box("LR number")).toHaveValue("892")
    expect(box("Invoice No")).toHaveValue("892")
    await user.click(screen.getByRole("tab", { name: "Anju Roadways" }))
    expect(box("LR number")).toHaveValue("3002")
  })
  test("starts with the company chosen in the top bar", async () => {
    await openApp("/lr/new", { company: "roadways" })
    await screen.findByRole("heading", { name: "New booking" })
    expect(box("LR number")).toHaveValue("3002")
  })
  test("Company on an existing booking", async () => {
    await openApp("/lr/b1/edit")
    await screen.findByRole("heading", { name: "Edit LR 889" })
    for (const name of ["Anju Logistics", "Anju Roadways"]) expect(screen.getByRole("tab", { name })).toHaveAttribute("aria-disabled", "true")
  })
})

describe("Booking details are checked before saving", () => {
  test("Required details missing: nothing is saved and each field shows a message", async () => {
    const { user } = await openApp("/lr/new")
    await screen.findByRole("heading", { name: "New booking" })
    await save(user)
    expect(await screen.findByText("Please fix the highlighted fields")).toBeVisible()
    for (const m of ["Choose the consignor", "Choose the consignee", "Choose starting place", "Choose destination", "Write what is being sent", "Enter the bill amount"]) {
      expect(screen.getByText(m)).toBeVisible()
    }
    expect(saved().lrs).toHaveLength(4)
  })
  test("a message goes away once the field is changed", async () => {
    const { user } = await openApp("/lr/new")
    await screen.findByRole("heading", { name: "New booking" })
    await save(user)
    await user.type(box("Material"), "X")
    expect(screen.queryByText("Write what is being sent")).not.toBeInTheDocument()
  })
  test("LR number already used, but its own number is fine", async () => {
    const { user } = await openApp("/lr/b1/edit")
    await screen.findByRole("heading", { name: "Edit LR 889" })
    await retype(user, "LR number", "890")
    await save(user)
    expect(await screen.findByText("LR 890 already exists in this company")).toBeVisible()
    await retype(user, "LR number", "889")
    await save(user)
    expect(await screen.findByText("LR updated")).toBeVisible()
  })
})

describe("Saving a booking", () => {
  test("a new booking is saved and opened", async () => {
    const { user } = await openApp("/lr/new")
    await fillBooking(user)
    await pick(user, "Truck number", "KL10AB1234")
    expect(screen.getByDisplayValue("Najeeb · ABCDE1234F")).toBeVisible()
    await user.type(box("Freight to owner (₹)"), "4000")
    await user.type(box("Paid to owner (₹)"), "1000")
    await user.type(box("Receipt (₹)"), "500")
    expect(screen.getByText("₹4,500")).toBeVisible() // left to collect
    expect(screen.getByText("₹3,000")).toBeVisible() // left to pay the owner
    await save(user)
    expect(await screen.findByRole("heading", { name: /^LR 892/ })).toBeVisible()
    expect(screen.getByText("LR 892 booked")).toBeVisible()
    expect(newest()).toMatchObject({
      lrNo: 892, company: "logistics", date: "2026-11-25", consignorId: "p1", consigneeId: "p2", from: "Vadodara", to: "Cochin",
      material: "Glass sheets", billAmount: 5000, truckId: "t2", freight: 4000, status: "booked", receipts: [{ amount: 500 }], ownerPayments: [{ amount: 1000 }],
    })
  })

  test("Coming back: the booking is there and they are still logged in", async () => {
    const { user, unmount } = await openApp("/lr/new", { role: "accountant" })
    await fillBooking(user)
    await save(user)
    await screen.findByRole("heading", { name: /^LR 892/ })
    unmount()
    await reopenApp("/lr")
    expect(await screen.findByText("5 of 5 LRs")).toBeVisible()
    expect(screen.getByRole("button", { name: "Account: Accountant" })).toBeVisible()
  })

  test("to-pay turns off receipts and owner payments", async () => {
    const { user } = await openApp("/lr/new")
    await screen.findByRole("heading", { name: "New booking" })
    await pick(user, "Payment type", "To pay (driver collects)")
    expect(box("Receipt (₹)")).toBeDisabled()
    expect(box("Paid to owner (₹)")).toBeDisabled()
  })
})

describe("Editing a booking keeps its history", () => {
  test("Saved with no changes", async () => {
    const db = makeDb()
    db.lrs[0].ownerDeductions = [{ id: "d", date: "2026-09-20", amount: 500, reason: "commission", note: null }]
    const { user } = await openApp("/lr/b1/edit", { db })
    await screen.findByRole("heading", { name: "Edit LR 889" })
    expect(screen.getByText("₹50,000 received already — enter only a new amount")).toBeVisible()
    expect(screen.getByText("₹83,500 paid or deducted already — enter only a new amount")).toBeVisible()
    await save(user)
    await screen.findByText("LR updated")
    expect(savedLr("b1")).toEqual(db.lrs[0])
  })
})

describe("Billing party GST is remembered", () => {
  test("Billing party changes", async () => {
    const { user } = await openApp("/lr/b2/edit")
    await screen.findByRole("heading", { name: "Edit LR 3001" })
    expect(box("Billing party GST")).toHaveValue(OTHER_GST)
    await pick(user, "Billing party", "Gamma Steel (Consignor)")
    expect(box("Billing party GST")).toHaveValue("BADGST")
    await pick(user, "Billing party", "Another party / new billing party")
    expect(box("Billing party GST")).toHaveValue("")
    await pick(user, "Who pays the bill", "Alpha Traders")
    expect(box("Billing party GST")).toHaveValue(GOOD_GST)
    await save(user)
    await screen.findByText("LR updated")
    expect(savedLr("b2")).toMatchObject({ billTo: "other", billToPartyId: "p1" })
  })

  test("GST entered for the first time", async () => {
    const { user, unmount } = await openApp("/lr/b1/edit")
    await screen.findByRole("heading", { name: "Edit LR 889" })
    await user.type(box("Billing party GST"), "24aafcb1234a1z5")
    expect(screen.getByText("Will be saved to Beta Nets for next time")).toBeVisible()
    await save(user)
    await screen.findByText("LR updated")
    expect(saved().parties.find((p) => p.id === "p2")!.gst).toBe("24AAFCB1234A1Z5")
    unmount()
    const next = await reopenApp("/lr/new")
    await pick(next.user, "Consignee", "Beta Nets")
    expect(box("Billing party GST")).toHaveValue("24AAFCB1234A1Z5")
  })

  test("Wrong GST typed", async () => {
    const { user } = await openApp("/lr/b1/edit")
    await screen.findByRole("heading", { name: "Edit LR 889" })
    await user.type(box("Billing party GST"), "123")
    await save(user)
    expect(await screen.findByText(/should be 15 characters, like 32ALIPP8511G1Z6/)).toBeVisible()
    expect(saved().parties.find((p) => p.id === "p2")!.gst).toBeNull()
  })

  test("Wrong GST already on file", async () => {
    const db = makeDb()
    db.lrs[1].billTo = "consignor"
    const { user } = await openApp("/lr/b2/edit", { db })
    await screen.findByRole("heading", { name: "Edit LR 3001" })
    expect(box("Billing party GST")).toHaveValue("BADGST")
    await save(user)
    expect(await screen.findByText("LR updated")).toBeVisible()
  })
})

describe("Driver link notice after saving a booking", () => {
  const edit = async (id: string) => {
    const { user } = await openApp(`/lr/${id}/edit`)
    await screen.findByRole("heading", { name: /^Edit LR/ })
    return user
  }
  const saveAndPrint = (user: User) => user.click(screen.getByRole("button", { name: "Save and print LR + invoice" }))

  test("Driver has a phone number", async () => {
    const user = await edit("b1")
    await pick(user, "Driver", "Latheesh")
    expect(box("Driver")).toHaveTextContent("Latheesh")
    expect(screen.getByDisplayValue("9037002412")).toBeVisible()
    await save(user)
    const notice = (await screen.findByText("Tracking link sent")).closest("[role=status]")!
    expect(notice).toHaveTextContent("LR 889")
    expect(notice).toHaveTextContent("Latheesh · 90370 02412")
  })
  test("Driver has no phone number", async () => {
    const user = await edit("b1")
    await pick(user, "Driver", "Vipin")
    await save(user)
    expect(await screen.findByText("Add Vipin's phone number to send the location link")).toBeVisible()
  })
  test("Driver unchanged", async () => {
    const user = await edit("b3")
    await save(user)
    await screen.findByText("LR updated")
    expect(screen.queryByText("Tracking link sent")).not.toBeInTheDocument()
  })
  test("Driver unchanged but printed: the notice shows again and the print page opens", async () => {
    const user = await edit("b3")
    await saveAndPrint(user)
    expect(await screen.findByText("Tracking link sent")).toBeInTheDocument()
    await waitFor(() => expect(window.location.pathname).toBe("/lr/b3/print"))
  })
  test("Printing without a driver", async () => {
    const user = await edit("b1")
    await saveAndPrint(user)
    expect(await screen.findByText(/No driver on this LR yet/)).toBeInTheDocument()
  })
})

test("pressing Save again jumps to the first field that was already marked", async () => {
  const { user } = await openApp("/lr/new")
  await screen.findByRole("heading", { name: "New booking" })
  await save(user)
  await screen.findByText("Please fix the highlighted fields")
  expect(box("Consignor")).not.toHaveFocus()
  await save(user)
  await waitFor(() => expect(box("Consignor")).toHaveFocus())
})
