import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { topParties } from "@/domain/analytics"
import { billingPartyId } from "@/domain/bookings"
import type { Lr } from "@/domain/types"
import { money } from "@/lib/format"
import { useLookups } from "@/store/selectors"
import { BILLED_COLOR } from "./colors"

/** The five parties billed most in the period. */
export function TopParties({ lrs, label }: { lrs: Lr[]; label: string }) {
  const look = useLookups()
  const parties = topParties(lrs, (lr) => look.party(billingPartyId(lr))?.name)
  return (
    <Card>
      <CardHeader>
        <CardTitle>Top billing parties</CardTitle>
        <CardDescription>Billed in {label}</CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="grid gap-3">
          {parties.map(({ name, billed }) => (
            <li key={name} className="grid gap-1">
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="truncate">{name}</span>
                <span className="font-medium tabular-nums">{money(billed)}</span>
              </div>
              <div className="h-2 rounded-full bg-muted">
                <div className="h-2 rounded-full" style={{ width: `${(billed / parties[0].billed) * 100}%`, background: BILLED_COLOR }} />
              </div>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}
