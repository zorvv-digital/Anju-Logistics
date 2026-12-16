const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 })

export const money = (n: number | null | undefined) => (n == null ? "—" : inr.format(n))

/** ₹2.4L / ₹38K style for dashboard tiles */
export function moneyShort(n: number) {
  const abs = Math.abs(n)
  if (abs >= 1e7) return `₹${(n / 1e7).toFixed(1)}Cr`
  if (abs >= 1e5) return `₹${(n / 1e5).toFixed(1)}L`
  if (abs >= 1e3) return `₹${(n / 1e3).toFixed(0)}K`
  return inr.format(n)
}

export function date(iso: string | null | undefined) {
  if (!iso) return "—"
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? "—" : d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })
}

export const text = (v: string | null | undefined) => (v && v.trim() ? v : "—")
