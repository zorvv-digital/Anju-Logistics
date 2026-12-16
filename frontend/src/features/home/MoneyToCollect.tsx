import { ChevronRight } from "lucide-react"
import { Link } from "react-router-dom"
import { Avatar } from "@/components/common/Avatar"
import { CompanyBadge } from "@/components/common/badges"
import { EmptyState } from "@/components/common/states"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { billingPartyId, unpaidBills } from "@/domain/bookings"
import { lrMoney } from "@/domain/money"
import type { Lr } from "@/domain/types"
import { date, money } from "@/lib/format"
import { useLookups } from "@/store/selectors"

const SHOWN = 6

/** The oldest unpaid bills, so they get chased first. */
export function MoneyToCollect({ lrs }: { lrs: Lr[] }) {
  const look = useLookups()
  const unpaid = unpaidBills(lrs).slice(0, SHOWN)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Money to collect</CardTitle>
        <CardDescription>Oldest unpaid bills first</CardDescription>
        <CardAction>
          <Link to="/lr?filter=due" className={buttonVariants({ variant: "outline", size: "sm" })}>
            See all <ChevronRight />
          </Link>
        </CardAction>
      </CardHeader>
      <CardContent>
        {unpaid.length === 0 ? (
          <EmptyState title="All bills collected" description="Nothing pending from parties right now." />
        ) : (
          <ul className="grid gap-1">
            {unpaid.map((lr) => (
              <UnpaidBill key={lr.id} lr={lr} party={look.party(billingPartyId(lr))?.name ?? "Unknown party"} />
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}

function UnpaidBill({ lr, party }: { lr: Lr; party: string }) {
  return (
    <li>
      <Link to={`/lr/${lr.id}`} className="-mx-2 flex items-center gap-3 rounded-xl px-2 py-2.5 transition-colors hover:bg-muted">
        <Avatar name={party} />
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold">{party}</p>
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span className="truncate">LR {lr.lrNo} · {date(lr.date)} · {lr.to}</span>
            <span className="hidden sm:inline-flex">
              <CompanyBadge company={lr.company} short />
            </span>
          </p>
        </div>
        <span className="shrink-0 font-bold text-destructive tabular-nums">{money(lrMoney(lr).toCollect)}</span>
        <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
      </Link>
    </li>
  )
}
