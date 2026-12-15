import { BrowserRouter, Route, Routes } from "react-router-dom"
import { AppShell } from "./layout/AppShell"
import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"
import { AnalyticsPage } from "@/features/analytics/AnalyticsPage"
import { HomePage } from "@/features/home/HomePage"
import { InvoicePage } from "@/features/documents/InvoicePage"
import { LoginPage } from "@/features/auth/LoginPage"
import { LrDetailPage } from "@/features/bookings/LrDetailPage"
import { LrFormPage } from "@/features/bookings/LrFormPage"
import { LrListPage } from "@/features/bookings/LrListPage"
import { NotFoundPage } from "./NotFoundPage"
import { OwnersPage } from "@/features/owners/OwnersPage"
import { SheetPage } from "@/features/sheet/SheetPage"

export default function App() {
  return (
    <TooltipProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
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
        </Routes>
      </BrowserRouter>
      {/* print:hidden so a message still on screen never ends up on the printed LR / invoice */}
      <Toaster position="top-center" className="print:hidden" />
    </TooltipProvider>
  )
}
