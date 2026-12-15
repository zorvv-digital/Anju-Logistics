import { screen, waitFor, within } from "@testing-library/react"
import { describe, expect, test } from "vitest"
import { openApp, pick, reopenApp, saved } from "@/test/app"
import { makeDb, makeLr } from "@/test/fixtures"

const openForm = async () => {
  const view = await openApp("/lr/new")
  await screen.findByRole("heading", { name: "New booking" })
  return view
}
const options = (group: HTMLElement) => within(group).getAllByRole("option").map((o) => o.textContent)

describe("Saved items can be picked from a searchable list", () => {
  test("Picked", async () => {
    const { user } = await openForm()
    await user.click(screen.getByLabelText("Consignor"))
    await user.type(await screen.findByPlaceholderText("Search party…"), "omeg")
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["Omega Pipes"])
    await user.click(screen.getByRole("option", { name: "Omega Pipes" }))
    expect(screen.getByLabelText("Consignor")).toHaveTextContent("Omega Pipes")
  })
  test("Picked again", async () => {
    const { user } = await openForm()
    await pick(user, "From", "Cochin")
    expect(screen.getByLabelText("From")).toHaveTextContent("Cochin")
    await waitFor(() => expect(screen.queryByRole("option")).not.toBeInTheDocument())
    await pick(user, "From", "Cochin")
    expect(screen.getByLabelText("From")).toHaveTextContent("Choose place")
  })
})

describe("Recent choices come first", () => {
  test("Long list", async () => {
    const { user } = await openForm()
    await pick(user, "Consignor", "Omega Pipes")
    await waitFor(() => expect(saved().recent.parties).toEqual(["p7"]))
    await user.click(screen.getByLabelText("Consignee"))
    const recent = await screen.findByRole("group", { name: "Recently used" })
    // The one just picked, then those on the latest bookings
    expect(options(recent)).toEqual(["Omega Pipes", "Alpha Traders", "Delta Doors", "Epsilon Foods", "Beta Nets"])
    expect(options(screen.getByRole("group", { name: "All" }))).toEqual(["Gamma Steel", "Zeta Ropes"])
  })
  test("Short list", async () => {
    const { user } = await openForm()
    await user.click(screen.getByLabelText("Truck number"))
    expect(await screen.findAllByRole("option")).toHaveLength(3)
    expect(screen.queryByText("Recently used")).not.toBeInTheDocument()
  })
})

describe("New items can be added from the form", () => {
  test("Added", async () => {
    const { user, unmount } = await openForm()
    await user.type(screen.getByLabelText("Bill amount (₹)"), "777")
    await user.click(screen.getByLabelText("Consignor"))
    await user.type(await screen.findByPlaceholderText("Search party…"), "Sigma Glass")
    expect(screen.getByText("No party found.")).toBeVisible()
    await user.click(screen.getByRole("button", { name: 'Add "Sigma Glass" as new party' }))
    const dialog = await screen.findByRole("dialog", { name: "New party" })
    expect(within(dialog).getByLabelText("Party name")).toHaveValue("Sigma Glass")
    await user.type(within(dialog).getByLabelText("Phone (optional)"), "9562080175")
    await user.click(within(dialog).getByRole("button", { name: "Save and use" }))
    expect(await screen.findByText("Party added")).toBeVisible()
    await waitFor(() => expect(screen.getByLabelText("Consignor")).toHaveTextContent("Sigma Glass"))
    expect(screen.getByLabelText("Bill amount (₹)")).toHaveValue("777")
    expect(saved().parties.at(-1)).toMatchObject({ name: "Sigma Glass", phone: "9562080175", gst: null, address: null })
    // The popup's own form must not have saved the booking underneath
    expect(saved().lrs).toHaveLength(4)
    unmount()
    const next = await reopenApp("/lr/new")
    await pick(next.user, "Consignee", "Sigma Glass")
    expect(screen.getByLabelText("Consignee")).toHaveTextContent("Sigma Glass")
  })

  test("Truck with a new owner", async () => {
    const { user } = await openForm()
    await user.click(screen.getByLabelText("Truck number"))
    await user.click(await screen.findByRole("button", { name: "Add new truck" }))
    const truck = await screen.findByRole("dialog", { name: "New truck" })
    await user.type(within(truck).getByLabelText("Truck number"), "kl 55 zz 1111")
    await user.click(within(truck).getByRole("button", { name: "Save and use" }))
    expect(within(truck).getByText("Owner is required")).toBeVisible()
    await user.click(within(truck).getByRole("combobox"))
    await user.click(await screen.findByRole("button", { name: "Add new owner" }))
    const owner = await screen.findByRole("dialog", { name: "New truck owner" })
    await user.type(within(owner).getByLabelText("Owner or broker name"), "Sameer")
    await user.click(within(owner).getByRole("button", { name: "Save and use" }))
    await waitFor(() => expect(within(truck).getByRole("combobox")).toHaveTextContent("Sameer"))
    await user.click(within(truck).getByRole("button", { name: "Save and use" }))
    await waitFor(() => expect(screen.getByLabelText("Truck number")).toHaveTextContent("KL55ZZ1111"))
    const { owners, trucks } = saved()
    expect(trucks.at(-1)).toMatchObject({ number: "KL55ZZ1111", ownerId: owners.at(-1)!.id })
  })
})

describe("New items are checked", () => {
  test("Duplicate and wrong format are not saved", async () => {
    const { user } = await openForm()
    await user.click(screen.getByLabelText("Consignor"))
    await user.click(await screen.findByRole("button", { name: "Add new party" }))
    const dialog = await screen.findByRole("dialog", { name: "New party" })
    await user.type(within(dialog).getByLabelText("Party name"), "ALPHA traders")
    await user.type(within(dialog).getByLabelText("GST number (optional)"), "12")
    await user.click(within(dialog).getByRole("button", { name: "Save and use" }))
    expect(within(dialog).getByText("This party already exists")).toBeVisible()
    expect(within(dialog).getByText(/should be 15 characters/)).toBeVisible()
    expect(saved().parties).toHaveLength(7)
  })
})

describe("Materials are suggested from earlier bookings", () => {
  const openWith = async (materials: string[]) => {
    const { user } = await openApp("/lr/new", { db: { ...makeDb(), lrs: materials.map((material, i) => makeLr({ id: `m${i}`, lrNo: i + 1, material })) } })
    await screen.findByRole("heading", { name: "New booking" })
    return { user, box: screen.getByLabelText("Material") }
  }

  test("most used first, six at most", async () => {
    const { user, box } = await openWith(["Nets", "Doors", "Doors", "Pipes", "Glass", "Steel", "Wood", "Rope", "doors"])
    await user.click(box)
    const names = screen.getAllByRole("option").map((o) => o.textContent)
    expect(names).toHaveLength(6)
    expect(names[0]).toBe("Doors")
  })
  test("Completing a material", async () => {
    const { user, box } = await openWith(["Fishing Net 12 MT"])
    await user.type(box, "fish")
    await user.tab()
    expect(box).toHaveValue("Fishing Net 12 MT")
    expect(box).toHaveFocus()
  })
  test("arrow keys and Enter pick another match", async () => {
    const { user, box } = await openWith(["Net A", "Net A", "Net B"])
    await user.type(box, "net{ArrowDown}{Enter}")
    expect(box).toHaveValue("Net B")
    await user.clear(box)
    await user.type(box, "net{Escape}")
    expect(screen.queryByRole("option")).not.toBeInTheDocument()
  })
  test("New material", async () => {
    const { user, box } = await openWith(["Nets"])
    await user.type(box, "Marble")
    await user.tab()
    expect(box).toHaveValue("Marble")
    expect(box).not.toHaveFocus()
  })
})
