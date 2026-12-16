import { render, screen } from "@testing-library/react"
import { Suspense } from "react"
import { expect, test, vi } from "vitest"
import { ErrorBoundary } from "@/components/common/ErrorBoundary"
import { lazyPage } from "./lazyPage"

const show = (Page: ReturnType<typeof lazyPage>) => render(<ErrorBoundary><Suspense fallback="Loading"><Page /></Suspense></ErrorBoundary>)

test("a page shows once its file has arrived", async () => {
  show(lazyPage(async () => () => <p>Bookings</p>))
  expect(screen.getByText("Loading")).toBeVisible()
  expect(await screen.findByText("Bookings")).toBeVisible()
})

test("a page fetched earlier shows at once, with no loading message", async () => {
  const Page = lazyPage(async () => () => <p>Bookings</p>)
  await Page.preload()
  show(Page)
  expect(screen.getByText("Bookings")).toBeVisible()
})

test("a page whose file can't be fetched says what to do", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {})
  show(lazyPage(() => Promise.reject(new TypeError("Failed to fetch dynamically imported module"))))
  expect(await screen.findByText(/This page couldn't be opened\. Check your internet and reload/)).toBeVisible()
})
