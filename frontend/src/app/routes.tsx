import { useEffect } from "react"
import { Route, Routes } from "react-router-dom"
import { ErrorBoundary } from "@/components/common/ErrorBoundary"
import { AppShell } from "./layout/AppShell"
import { NotFoundPage } from "./NotFoundPage"
import {
  AnalyticsPage, HomePage, InvoicePage, LoginPage, LrDetailPage, LrFormPage, LrListPage, OwnersPage, preloadPages, SheetPage,
} from "./pages"
import { RequireLogin } from "./RequireLogin"

export function AppRoutes() {
  // With the first page on screen, fetch the rest, so moving around never has to wait.
  // A failure here doesn't matter: the page is fetched again when it is opened.
  useEffect(() => {
    preloadPages().catch(() => {})
  }, [])

  return (
    // For login and print. Pages inside AppShell have their own, so the menu stays when one breaks.
    <ErrorBoundary>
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
    </ErrorBoundary>
  )
}
