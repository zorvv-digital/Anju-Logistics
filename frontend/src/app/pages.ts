import { lazyPage } from "./lazyPage"

export const AnalyticsPage = lazyPage(async () => (await import("@/features/analytics/AnalyticsPage")).AnalyticsPage)
export const HomePage = lazyPage(async () => (await import("@/features/home/HomePage")).HomePage)
export const InvoicePage = lazyPage(async () => (await import("@/features/documents/InvoicePage")).InvoicePage)
export const LoginPage = lazyPage(async () => (await import("@/features/auth/LoginPage")).LoginPage)
export const LrDetailPage = lazyPage(async () => (await import("@/features/bookings/LrDetailPage")).LrDetailPage)
export const LrFormPage = lazyPage(async () => (await import("@/features/bookings/LrFormPage")).LrFormPage)
export const LrListPage = lazyPage(async () => (await import("@/features/bookings/LrListPage")).LrListPage)
export const OwnersPage = lazyPage(async () => (await import("@/features/owners/OwnersPage")).OwnersPage)
export const SheetPage = lazyPage(async () => (await import("@/features/sheet/SheetPage")).SheetPage)

/** Fetch every page's code now, so opening one never has to wait. */
export const preloadPages = () =>
  Promise.all([
    AnalyticsPage, HomePage, InvoicePage, LoginPage, LrDetailPage, LrFormPage, LrListPage, OwnersPage, SheetPage,
  ].map((page) => page.preload()))
