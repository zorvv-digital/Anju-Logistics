import { screen, waitFor, within } from "@testing-library/react"
import { describe, expect, test } from "vitest"
import { openApp, reopenApp, saved } from "@/test/app"

const signIn = async (username: string, pin: string) => {
  const { user } = await openApp("/login", { role: null })
  if (username) await user.type(screen.getByLabelText("Username"), username)
  if (pin) await user.type(screen.getByLabelText("PIN"), pin)
  await user.click(screen.getByRole("button", { name: "Sign in" }))
}

describe("Login is needed", () => {
  test.each(["/", "/lr", "/lr/new", "/owners", "/analytics", "/sheet", "/lr/b1", "/lr/b1/print"])("Not logged in: %s goes to login", async (path) => {
    await openApp(path, { role: null })
    expect(await screen.findByRole("button", { name: "Sign in" })).toBeVisible()
    expect(window.location.pathname).toBe("/login")
  })

  test.each([["owner", "1111"], ["OWNER", "1111"], [" accounts ", "2222"]])("Right details: %s", async (name, pin) => {
    await signIn(name, pin)
    expect(await screen.findByRole("heading", { name: "Today" })).toBeVisible()
  })

  test.each([
    ["owner", "9999", "Wrong username or PIN"],
    ["nobody", "1111", "Wrong username or PIN"],
    ["", "", "Enter username and PIN"],
    ["owner", "", "Enter username and PIN"],
  ])("Wrong details: '%s' / '%s'", async (name, pin, message) => {
    await signIn(name, pin)
    expect(await screen.findByText(message)).toBeVisible()
    expect(window.location.pathname).toBe("/login")
  })

  test("Log out", async () => {
    const { user } = await openApp("/")
    await user.click(await screen.findByRole("button", { name: "Account: Owner" }))
    await user.click(await screen.findByRole("menuitem", { name: "Log out" }))
    expect(await screen.findByRole("button", { name: "Sign in" })).toBeVisible()
  })
})

describe("Profit is only for the owner", () => {
  const pages = [["/", "Today", "Profit"], ["/lr/b1", "Details", "Profit"], ["/lr/b1/edit", "Edit LR 889", "Margin"]] as const

  test.each(pages)("Accountant: %s", async (path, ready, word) => {
    await openApp(path, { role: "accountant" })
    expect(await screen.findByText(ready)).toBeVisible()
    expect(screen.queryByText(word)).not.toBeInTheDocument()
    expect(screen.queryByRole("link", { name: "Analytics" })).not.toBeInTheDocument()
  })

  test.each(pages)("Owner: %s", async (path, ready, word) => {
    await openApp(path)
    expect(await screen.findByText(ready)).toBeVisible()
    expect(screen.getAllByText(word).length).toBeGreaterThan(0)
    expect(screen.getByRole("link", { name: "Analytics" })).toBeVisible()
  })
})

describe("Company switch", () => {
  test("One company", async () => {
    const { user, unmount } = await openApp("/lr")
    expect(await screen.findByText("4 of 4 LRs")).toBeVisible()
    await user.click(screen.getByRole("tab", { name: "Roadways" }))
    expect(await screen.findByText("1 of 1 LRs")).toBeVisible()

    await user.click(screen.getByRole("link", { name: "Home" }))
    expect(await screen.findByText("1 bookings in all")).toBeVisible()
    await user.click(screen.getByRole("link", { name: "Analytics" }))
    expect(await screen.findByText(/^Anju Roadways · change company/)).toBeVisible()
    await user.click(screen.getByRole("link", { name: "Sheet view" }))
    await screen.findByRole("heading", { name: "Sheet view" }) // Analytics has a table too, and stays up until the sheet opens
    const rows = within(await screen.findByRole("table")).getAllByRole("row")
    expect(rows).toHaveLength(2)

    // Remembered on the next visit
    await waitFor(() => expect(saved().company).toBe("roadways"))
    unmount()
    await reopenApp("/lr")
    expect(await screen.findByText("1 of 1 LRs")).toBeVisible()
  })
})
