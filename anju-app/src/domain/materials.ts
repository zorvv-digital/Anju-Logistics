import type { Lr } from "./types"

const MAX_MATCHES = 6

/** Every material used before, most used first, then most recent. */
export function knownMaterials(lrs: Lr[]) {
  const seen = new Map<string, { text: string; count: number; last: string }>()
  for (const lr of lrs) {
    const text = (lr.material ?? "").trim()
    if (!text) continue
    const key = text.toLowerCase()
    const row = seen.get(key)
    if (row) {
      row.count++
      if (lr.date > row.last) row.last = lr.date
    } else seen.set(key, { text, count: 1, last: lr.date })
  }
  return [...seen.values()].sort((a, b) => b.count - a.count || b.last.localeCompare(a.last)).map((r) => r.text)
}

/** Suggestions for what is typed so far: those that start with it, then those that contain it. */
export function matchMaterials(known: string[], typed: string) {
  const q = typed.trim().toLowerCase()
  if (!q) return known.slice(0, MAX_MATCHES)
  const others = known.filter((m) => m.toLowerCase() !== q)
  const starts = others.filter((m) => m.toLowerCase().startsWith(q))
  const contains = known.filter((m) => !m.toLowerCase().startsWith(q) && m.toLowerCase().includes(q))
  return [...starts, ...contains].slice(0, MAX_MATCHES)
}
