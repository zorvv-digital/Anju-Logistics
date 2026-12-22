import { screen } from "@testing-library/react"
import { describe, expect, test } from "vitest"
import { openApp, pick, saved } from "@/test/app"
import { makeDb } from "@/test/fixtures"

type User = Awaited<ReturnType<typeof openApp>>["user"]
const box = (label: string) => screen.getByLabelText(label)
const retype = async (user: User, label: string, text: string) => {
  await user.clear(box(label))
  if (text) await user.type(box(label), text)
}
const save = (user: User) => user.click(screen.getByRole("button", { name: "Save" }))

/** Najeeb's first truck already has its details on file. */
const dbWithSpec = () => {
  const db = makeDb()
  db.trucks[0] = { ...db.trucks[0], tyres: 10, feet: 24, passingMt: 16, homeTown: "Malappuram" }
  return db
}

async function editB1(db = dbWithSpec()) {
  const { user } = await openApp("/lr/b1/edit", { db })
  await screen.findByRole("heading", { name: /Edit/ })
  return user
}

describe("Truck, owner and driver details on the booking", () => {
  test("Filled in from what is on file", async () => {
    await editB1()
    expect(box("Tyres (wheel)")).toHaveValue("10")
    expect(box("Length (feet)")).toHaveValue("24")
    expect(box("Passing (MT)")).toHaveValue("16")
    expect(box("Home town")).toHaveValue("Malappuram")
    expect(box("Owner phone")).toHaveValue("9544800756")
  })
  test("Another truck brings its own details, blank where nothing is on file", async () => {
    const user = await editB1()
    await pick(user, "Truck number", "GJ05CD7777")
    expect(box("Tyres (wheel)")).toHaveValue("")
    expect(box("Home town")).toHaveValue("")
    expect(box("Owner phone")).toHaveValue("")
  })
  test("Changes are saved to the truck, its owner and the driver", async () => {
    const user = await editB1()
    await retype(user, "Tyres (wheel)", "12")
    await retype(user, "Passing (MT)", "25")
    await retype(user, "Home town", "Kannur")
    await retype(user, "Owner phone", "9000000123")
    await pick(user, "Driver", "Vipin")
    await user.type(box("Driver phone"), "9000000456")
    await save(user)
    await screen.findByText("LR updated")
    const s = saved()
    expect(s.trucks.find((t) => t.id === "t1")).toMatchObject({ tyres: 12, feet: 24, passingMt: 25, homeTown: "Kannur" })
    expect(s.owners.find((o) => o.id === "o1")!.phone).toBe("9000000123")
    expect(s.drivers.find((d) => d.id === "d2")!.phone).toBe("9000000456")
    expect(Object.keys(s.lrs.find((l) => l.id === "b1")!)).not.toContain("truckSpec")
  })
  test("A cleared box keeps what is on file", async () => {
    const user = await editB1()
    await retype(user, "Home town", "")
    await retype(user, "Owner phone", "")
    await save(user)
    await screen.findByText("LR updated")
    expect(saved().trucks.find((t) => t.id === "t1")!.homeTown).toBe("Malappuram")
    expect(saved().owners.find((o) => o.id === "o1")!.phone).toBe("9544800756")
  })
  test("Wrong numbers are caught before saving", async () => {
    const user = await editB1()
    await retype(user, "Tyres (wheel)", "ten")
    await retype(user, "Length (feet)", "-3")
    await retype(user, "Owner phone", "12345")
    await save(user)
    expect(await screen.findByText("Enter the number of tyres, like 10")).toBeVisible()
    expect(screen.getByText("Enter a number, like 24")).toBeVisible()
    expect(screen.getByText("Enter a 10-digit mobile number")).toBeVisible()
    expect(saved().trucks[0].tyres).toBe(10)
  })
  test("Nothing to fill in until a truck and driver are picked", async () => {
    await openApp("/lr/new")
    await screen.findByRole("heading", { name: "New booking" })
    for (const label of ["Tyres (wheel)", "Length (feet)", "Passing (MT)", "Home town", "Owner phone", "Driver phone"]) expect(box(label)).toBeDisabled()
  })
})
