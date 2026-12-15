import { Suspense, useEffect } from "react"
import { Route, Routes } from "react-router-dom"
import { ErrorBoundary } from "@/components/common/ErrorBoundary"
import { LoadingState } from "@/components/common/states"
import { AppShell } from "./layout/AppShell"
import { lazyPage } from "./lazyPage"
import { NotFoundPage } from "./NotFoundPage"
import { RequireLogin } from "./RequireLogin"

const AnalyticsPage = lazyPage(async () => (await import("@/features/analytics/AnalyticsPage")).AnalyticsPage)
const HomePage = lazyPage(async () => (await import("@/features/home/HomePage")).HomePage)
const InvoicePage = lazyPage(async () => (await import("@/features/documents/InvoicePage")).InvoicePage)
const LoginPage = lazyPage(async () => (await import("@/features/auth/LoginPage")).LoginPage)
const LrDetailPage = lazyPage(async () => (await import("@/features/bookings/LrDetailPage")).LrDetailPage)
const LrFormPage = lazyPage(async () => (await import("@/features/bookings/LrFormPage")).LrFormPage)
const LrListPage = lazyPage(async () => (await import("@/features/bookings/LrListPage")).LrListPage)
const OwnersPage = lazyPage(async () => (await import("@/features/owners/OwnersPage")).OwnersPage)
const SheetPage = lazyPage(async () => (await import("@/features/sheet/SheetPage")).SheetPage)

const PAGES = [AnalyticsPage, HomePage, InvoicePage, LoginPage, LrDetailPage, LrFormPage, LrListPage, OwnersPage, SheetPage]

export function AppRoutes() {
  // With the first page on screen, fetch the rest, so moving around never has to wait.
  // A failure here doesn't matter: the page is fetched again when it is opened.
  useEffect(() => {
    for (const page of PAGES) page.preload().catch(() => {})
  }, [])

  return (
    // For login and print. Pages inside AppShell have their own, so the menu stays on screen.
    <ErrorBoundary>
      <Suspense fallback={<LoadingState />}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<RequireLogin />}>
            <Route path="/lr/:id/print" element={<InvoicePage />} />
            <Route element={<AppShell />}>
              <Route index element={<HomePage />} />
              <Route path="lr" element={<LrListPage />} />
              <Route path="lr/new" element={<LrFormPage />} />
              <Route path="lr/:id" element={<LrDetailPage />} />
              <Route path="lr/:id/edit" element={<LrFormPage />} />
              <Route path="owners" element={<OwnersPage />} />
              <Route path="analytics" element={<AnalyticsPage />} />
              <Route path="sheet" element={<SheetPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Route>
        </Routes>
      </Suspense>
    </ErrorBoundary>
  )
}
