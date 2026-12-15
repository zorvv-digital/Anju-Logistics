/** YYYY-MM-DD in local (IST) time. toISOString() would shift to UTC and give yesterday before 5:30 am. */
export const localIso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`

export const today = () => localIso(new Date())

/** Local-time date from YYYY-MM-DD (new Date("2026-09-01") would be UTC). */
export const parseIso = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number)
  return new Date(y, m - 1, d)
}

export const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)
