import { Route, Routes } from "react-router-dom"
import { AnalyticsPage } from "@/features/analytics/AnalyticsPage"
import { LoginPage } from "@/features/auth/LoginPage"
import { LrDetailPage } from "@/features/bookings/LrDetailPage"
import { LrFormPage } from "@/features/bookings/LrFormPage"
import { LrListPage } from "@/features/bookings/LrListPage"
import { InvoicePage } from "@/features/documents/InvoicePage"
import { HomePage } from "@/features/home/HomePage"
import { OwnersPage } from "@/features/owners/OwnersPage"
import { SheetPage } from "@/features/sheet/SheetPage"
import { AppShell } from "./layout/AppShell"
import { NotFoundPage } from "./NotFoundPage"
import { RequireLogin } from "./RequireLogin"

export function AppRoutes() {
  return (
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
  )
}
