import type { Db } from "@/domain/types"
import { dummyGst, dummyPan, dummyPhone, dummyTruckSpec } from "./dummyIds"

export const VERSION = 5

/**
 * Bring data saved by an older version up to date.
 * v2: every party gets a GST and every owner a PAN (dummy where none was given)
 * v3: Oct–Nov demo bookings and drivers added to the seed
 * v4: Pee Key Enterprises' seed GST was mistyped (failed the format check)
 * v5: trucks get tyres, length, passing and home town, and owners and drivers a phone (dummy where none was given)
 */
export function upgrade<S extends Db>(saved: S, version: number, seed: Db): S {
  const s = { ...saved }
  if (version < 4) {
    s.parties = s.parties?.map((p) => (p.id === "p4" && p.gst === "32AL1PP8511G1ZG" ? { ...p, gst: "32ALIPP8511G1Z6" } : p))
  }
  if (version < 3) {
    const haveLr = new Set(s.lrs?.map((l) => l.id))
    const haveDriver = new Set(s.drivers?.map((d) => d.id))
    s.lrs = [...(s.lrs ?? []), ...seed.lrs.filter((l) => !haveLr.has(l.id))]
    s.drivers = [...(s.drivers ?? []), ...seed.drivers.filter((d) => !haveDriver.has(d.id))]
  }
  if (version < 2) {
    const seedGst = new Map(seed.parties.map((p) => [p.id, p.gst]))
    const seedPan = new Map(seed.owners.map((o) => [o.id, o.pan]))
    let g = 100, n = 100 // start past the seed's dummies so added ones don't collide
    s.parties = s.parties?.map((p) => (p.gst ? p : { ...p, gst: seedGst.get(p.id) ?? dummyGst(g++) }))
    s.owners = s.owners?.map((o) => (o.pan ? o : { ...o, pan: seedPan.get(o.id) ?? dummyPan(n++) }))
  }
  if (version < 5) {
    // After the steps above, so demo drivers added by v3 are filled in too
    // A list missing from what was saved stays missing, so the demo data fills it in
    let n = 1
    if (s.trucks) {
      s.trucks = s.trucks.map((t, i) => {
        const d = dummyTruckSpec(i)
        return { ...t, tyres: t.tyres ?? d.tyres, feet: t.feet ?? d.feet, passingMt: t.passingMt ?? d.passingMt, homeTown: t.homeTown ?? d.homeTown }
      })
    }
    if (s.owners) s.owners = s.owners.map((o) => (o.phone ? o : { ...o, phone: dummyPhone(n++) }))
    if (s.drivers) s.drivers = s.drivers.map((d) => (d.phone ? d : { ...d, phone: dummyPhone(n++) }))
  }
  return s
}
