import { SearchX, Truck } from "lucide-react"
import { useMemo } from "react"
import { SearchBox } from "@/components/common/SearchBox"
import { EmptyState } from "@/components/common/states"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { findTrucks, TRUCK_FILTER_LABEL, TRUCK_FILTERS, truckCounts, truckRows, type TruckFilter } from "@/domain/truckList"
import { useData } from "@/store/dataStore"
import { useLookups } from "@/store/selectors"
import { TruckCard } from "./TruckCard"

interface Props {
  q: string
  /** The chosen filter, as it is kept in the address ("" for all trucks) */
  show: string
  setParam: (changes: Record<string, string>) => void
}

/** Every truck on file, filtered by where it is now, with its history on a click. */
export function TrucksTab({ q, show, setParam }: Props) {
  const trucks = useData((s) => s.trucks)
  const lrs = useData((s) => s.lrs)
  const look = useLookups()
  const rows = useMemo(() => truckRows(trucks, lrs, look), [trucks, lrs, look])
  const counts = truckCounts(rows)
  const filter = (TRUCK_FILTERS as string[]).includes(show) ? (show as TruckFilter) : "all"
  const shown = findTrucks(rows, filter, q)
  const search = q.trim()

  if (rows.length === 0) {
    return <EmptyState icon={Truck} title="No trucks yet" description="Trucks show up here once they are added on a booking." />
  }

  return (
    <>
      <div>
        <Tabs value={filter} onValueChange={(v) => setParam({ show: v === "all" ? "" : String(v) })}>
          {/* Two rows of two on phones, one row from tablets up */}
          <TabsList aria-label="Show trucks" className="grid h-auto! w-full grid-cols-2 rounded-2xl sm:inline-flex sm:h-9! sm:w-fit sm:rounded-full">
            {TRUCK_FILTERS.map((f) => (
              <TabsTrigger key={f} value={f} className="h-8 px-3 sm:h-[calc(100%-1px)]">
                {TRUCK_FILTER_LABEL[f]}
                <span className="rounded-full bg-muted px-1.5 text-xs tabular-nums text-muted-foreground">{counts[f]}</span>
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>
      <SearchBox type="search" label="Search trucks" placeholder="Search by truck number, owner or driver…" value={q} onChange={(v) => setParam({ q: v })} />
      {shown.length === 0 ? (
        search ? (
          <EmptyState
            icon={SearchX}
            title="No truck matches"
            description={`Nothing found for “${search}” in ${TRUCK_FILTER_LABEL[filter].toLowerCase()}.`}
            action={<Button variant="outline" onClick={() => setParam({ q: "" })}>Clear search</Button>}
          />
        ) : (
          <EmptyState icon={Truck} title={`No trucks: ${TRUCK_FILTER_LABEL[filter].toLowerCase()}`} description="Pick another filter to see the rest." />
        )
      ) : (
        <div className="grid items-start gap-3">
          {shown.map((r) => (
            <TruckCard key={r.truck.id} row={r} />
          ))}
        </div>
      )}
    </>
  )
}
