import { ChevronDown, Truck } from "lucide-react"
import { useState } from "react"
import { Link } from "react-router-dom"
import { Avatar } from "@/components/common/Avatar"
import { CompanyBadge } from "@/components/common/badges"
import { StatTile } from "@/components/common/StatTile"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { lrMoney } from "@/domain/money"
import { trucksOf, type OwnerDue } from "@/domain/ownerDues"
import type { Lr } from "@/domain/types"
import { date, money } from "@/lib/format"
import { useData } from "@/store/dataStore"
import { useLookups } from "@/store/selectors"

/** What one truck owner is owed, with their unpaid trips. */
export function OwnerCard({ due, onPay }: { due: OwnerDue; onPay: () => void }) {
  const [open, setOpen] = useState(false)
  const allTrucks = useData((s) => s.trucks)
  const look = useLookups()
  // Every truck this owner has on file (not just the ones on unpaid trips)
  const trucks = trucksOf(allTrucks, due.owner)
  const truckNos = trucks.map((t) => t.number).join(", ")
  const name = due.owner?.name ?? "Unknown owner"

  return (
    <Card>
      <CardHeader>
        <div className="flex min-w-0 items-center gap-3">
          <Avatar name={name} className="size-10" />
          <div className="min-w-0">
            <CardTitle className="truncate">{name}</CardTitle>
            {/* Truck numbers in place of PAN (PAN is still on the owner record and on printouts) */}
            <CardDescription className="flex min-w-0 items-center gap-1.5" title={truckNos}>
              <Truck className="size-3.5 shrink-0" aria-label={trucks.length > 1 ? "Trucks" : "Truck"} />
              <span className="truncate">
                <span className="font-semibold tracking-wide text-foreground/80">{truckNos || "No truck on file"}</span>
                {" · "}
                {due.lrs.length} unpaid trip{due.lrs.length > 1 ? "s" : ""}
                {due.owner?.phone && ` · ${due.owner.phone}`}
              </span>
            </CardDescription>
          </div>
        </div>
        <CardAction>
          <Button onClick={onPay}>Pay</Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        <dl className="grid grid-cols-3 gap-2 text-sm">
          <StatTile label="Freight" value={money(due.freight)} tint="sky" />
          <StatTile label="Paid" value={money(due.paid)} tint="mint" note={due.deducted > 0 && <>+ {money(due.deducted)} deducted</>} />
          <StatTile label="Balance" value={money(due.due)} tint="rose" bad />
        </dl>
        <Button variant="ghost" size="sm" className="mt-2" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
          <ChevronDown className={open ? "rotate-180" : ""} /> {open ? "Hide" : "Show"} trips
        </Button>
        {open && (
          <ul className="mt-2 divide-y text-sm">
            {due.lrs.map((lr) => (
              <UnpaidTrip key={lr.id} lr={lr} truckNo={trucks.length > 1 ? (look.truck(lr.truckId)?.number ?? "—") : null} />
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}

/** The truck is only worth naming when the owner has more than one. */
function UnpaidTrip({ lr, truckNo }: { lr: Lr; truckNo: string | null }) {
  const m = lrMoney(lr)
  return (
    <li className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2">
      <Link to={`/lr/${lr.id}`} className="flex items-center gap-2 hover:underline">
        LR {lr.lrNo} <CompanyBadge company={lr.company} short />
        <span className="text-muted-foreground">
          {date(lr.date)} · {lr.to}
          {truckNo && ` · ${truckNo}`}
        </span>
      </Link>
      <span className="flex gap-3 text-xs tabular-nums">
        <span><span className="text-muted-foreground">Freight </span>{money(m.freight)}</span>
        <span><span className="text-muted-foreground">Paid </span><span className="text-emerald-600">{money(m.ownerPaid)}</span></span>
        {m.ownerDeducted > 0 && <span><span className="text-muted-foreground">Ded </span>{money(m.ownerDeducted)}</span>}
        <span><span className="text-muted-foreground">Bal </span><span className="font-medium text-destructive">{money(m.toPayOwner)}</span></span>
      </span>
    </li>
  )
}
