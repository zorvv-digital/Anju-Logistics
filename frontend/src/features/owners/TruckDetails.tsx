import { MapPin, Phone, Truck, UserRound, UsersRound } from "lucide-react"
import type { LucideIcon } from "lucide-react"
import type { ReactNode } from "react"
import { Link } from "react-router-dom"
import { CompanyBadge, LrBadge, StatusBadge } from "@/components/common/badges"
import { trucksOf } from "@/domain/ownerDues"
import { TRUCK_FILTER_LABEL, TRUCK_STATE_HINT, type TruckRow } from "@/domain/truckList"
import { date, text } from "@/lib/format"
import { useData } from "@/store/dataStore"
import { useLookups } from "@/store/selectors"

const when = (iso: string) => new Date(iso).toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })

/** A phone number that rings when tapped. */
const Tel = ({ n }: { n: string | null }) =>
  n ? (
    <a href={`tel:${n}`} className="inline-flex items-center gap-1 hover:underline">
      <Phone className="size-3" aria-hidden /> {n}
    </a>
  ) : (
    "—"
  )

function Block({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="rounded-lg bg-muted/40 p-3">
      <h3 className="mb-2 flex items-center gap-1.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        <Icon className="size-3.5" aria-hidden /> {title}
      </h3>
      <dl className="grid grid-cols-[8rem_1fr] gap-x-3 gap-y-1.5 text-sm">{children}</dl>
    </section>
  )
}

const Item = ({ label, children }: { label: string; children: ReactNode }) => (
  <>
    <dt className="text-muted-foreground">{label}</dt>
    <dd className="min-w-0 break-words">{children}</dd>
  </>
)

/** Everything on file about a truck, its owner and its drivers, then every LR it carried. */
export function TruckDetails({ row }: { row: TruckRow }) {
  const allTrucks = useData((s) => s.trucks)
  const { truck, owner, state, current, history, drivers, companies, goods, firstDate, lastSeen } = row
  const otherTrucks = trucksOf(allTrucks, owner).filter((t) => t.id !== truck.id)
  const [last, ...earlier] = drivers

  return (
    <div className="space-y-3 border-t p-3 sm:p-4">
      <div className="grid gap-3 lg:grid-cols-3">
        <Block icon={Truck} title="Truck">
          <Item label="Number">{truck.number}</Item>
          <Item label="Tyres">{truck.tyres ? `${truck.tyres} wheel` : "—"}</Item>
          <Item label="Length">{truck.feet ? `${truck.feet} feet` : "—"}</Item>
          <Item label="Passing">{truck.passingMt ? `${truck.passingMt} MT` : "—"}</Item>
          <Item label="Home town">{text(truck.homeTown)}</Item>
          <Item label="Now">{TRUCK_FILTER_LABEL[state]} · {TRUCK_STATE_HINT[state].toLowerCase()}</Item>
          <Item label="LRs on it">
            {current.length ? (
              <span className="flex flex-wrap gap-1">
                {current.map((l) => (
                  <Link key={l.id} to={`/lr/${l.id}`}><LrBadge company={l.company} lrNo={l.lrNo} /></Link>
                ))}
              </span>
            ) : "None"}
          </Item>
          {lastSeen && (
            <Item label="Last location">
              <span className="inline-flex items-center gap-1"><MapPin className="size-3" aria-hidden /> {lastSeen.place} · {when(lastSeen.at)}</span>
            </Item>
          )}
          <Item label="LRs with us">{history.length ? `${history.length} · ${date(firstDate)} to ${date(history[0].date)}` : "None yet"}</Item>
          <Item label="Carried for">
            {companies.length ? <span className="flex flex-wrap gap-1">{companies.map((c) => <CompanyBadge key={c} company={c} short />)}</span> : "—"}
          </Item>
          <Item label="Goods carried">{goods.length ? goods.join(", ") : "—"}</Item>
        </Block>
        <Block icon={UserRound} title="Owner">
          <Item label="Name">{owner?.name ?? "No owner on file"}</Item>
          <Item label="Phone"><Tel n={owner?.phone ?? null} /></Item>
          <Item label="PAN">{text(owner?.pan)}</Item>
          <Item label="Other trucks">{otherTrucks.length ? otherTrucks.map((t) => t.number).join(", ") : "None"}</Item>
        </Block>
        <Block icon={UsersRound} title="Driver">
          {last ? (
            <>
              <Item label="Last driver">{last.driver.name}</Item>
              <Item label="Phone"><Tel n={last.driver.phone} /></Item>
              <Item label="LRs driven">{last.lrs}</Item>
              {earlier.length > 0 && (
                <Item label="Drove it before">
                  <ul className="space-y-1">
                    {earlier.map(({ driver, lrs }) => (
                      <li key={driver.id}>
                        {driver.name} · {lrs} LR{lrs > 1 ? "s" : ""}
                        {driver.phone && <> · <Tel n={driver.phone} /></>}
                      </li>
                    ))}
                  </ul>
                </Item>
              )}
            </>
          ) : (
            <Item label="Last driver">No driver on file</Item>
          )}
        </Block>
      </div>
      <TruckHistory row={row} />
    </div>
  )
}

/** Every LR the truck carried for us, newest first, with who drove it. */
function TruckHistory({ row }: { row: TruckRow }) {
  const look = useLookups()
  if (!row.history.length) return <p className="text-sm text-muted-foreground">This truck has not carried any LR for us yet.</p>
  return (
    <section aria-label="Trips">
      <h3 className="mb-1 px-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase">Every LR it carried</h3>
      <ul className="divide-y rounded-lg border text-sm" aria-label={`History of ${row.truck.number}`}>
        {row.history.map((lr) => (
          <li key={lr.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-3 py-2">
            <Link to={`/lr/${lr.id}`} className="flex min-w-0 items-center gap-2 hover:underline">
              <LrBadge company={lr.company} lrNo={lr.lrNo} />
              <span className="text-muted-foreground">
                {date(lr.date)} · {lr.from} → {lr.to} · {lr.material}
              </span>
            </Link>
            <span className="flex items-center gap-3 text-xs text-muted-foreground">
              {look.driver(lr.driverId)?.name ?? "No driver"}
              <StatusBadge status={lr.status} />
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
