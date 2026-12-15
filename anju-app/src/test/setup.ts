import "@testing-library/jest-dom/vitest"
import { cleanup, configure } from "@testing-library/react"
import { toast } from "sonner"
import { afterEach, beforeEach, vi } from "vitest"

// Pages load when first opened, which can take a while when every test file runs at once
configure({ asyncUtilTimeout: 5000 })

/** Every test runs on this day, so dates on screen never change. */
export const TODAY = "2026-11-25"

// Browser features jsdom doesn't have, needed by the dropdowns, dialogs and chart
globalThis.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
}
window.matchMedia = (query: string) =>
  ({ matches: false, media: query, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }) as unknown as MediaQueryList
Element.prototype.scrollIntoView = () => {}
Element.prototype.getAnimations = () => []
Element.prototype.setPointerCapture = () => {}
Element.prototype.releasePointerCapture = () => {}

beforeEach(() => {
  // Only the date is faked; real timers keep animations and typing working
  vi.useFakeTimers({ toFake: ["Date"], now: new Date(`${TODAY}T10:00:00+05:30`) })
  localStorage.clear()
  window.history.replaceState(null, "", "/")
})

afterEach(() => {
  toast.dismiss() // messages outlive the page, so clear them between tests
  cleanup()
  vi.useRealTimers()
  vi.restoreAllMocks()
})
