import { ChevronDown, Phone, UserRound } from "lucide-react"
import { useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { TRUCK_FILTER_LABEL, TRUCK_STATE_HINT, type TruckRow, type TruckState } from "@/domain/truckList"
import { date } from "@/lib/format"
import { cn } from "@/lib/utils"
import { TruckDetails } from "./TruckDetails"

const stateClass: Record<TruckState, string> = {
  in_transit: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200",
  loading: "bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-200",
  free: "bg-muted text-muted-foreground",
}

/** One truck: where it is now, its owner and last driver. A click shows everything on file about it. */
export function TruckCard({ row }: { row: TruckRow }) {
  const [open, setOpen] = useState(false)
  const { truck, owner, state, current, history, driver } = row
  const last = history[0]

  return (
    <Card className="gap-0 py-0">
      <button
        type="button"
        className="flex w-full flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 text-left hover:bg-muted/50 md:grid md:grid-cols-[1fr_1.4fr_1fr_12rem]"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
      >
        <span className="min-w-36 flex-1">
          <span className="block font-semibold tracking-wide">{truck.number}</span>
          <span className="block text-xs text-muted-foreground">
            {history.length ? `${history.length} trip${history.length > 1 ? "s" : ""} · last ${date(last.date)}` : "No trips with us yet"}
          </span>
        </span>
        <span className="min-w-40 flex-1 text-sm">
          <span className="flex items-center gap-1.5">
            <UserRound className="size-3.5 text-muted-foreground" aria-label="Owner" />
            {owner?.name ?? "No owner on file"}
          </span>
          {owner?.phone && (
            <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Phone className="size-3" aria-label="Phone" /> {owner.phone}
            </span>
          )}
        </span>
        <span className="min-w-32 flex-1 text-sm text-muted-foreground">
          {driver ? <>Driver: <span className="text-foreground">{driver.name}</span></> : "No driver on file"}
        </span>
        <span className="flex items-center justify-end gap-2">
          <span className="text-right">
            <Badge variant="secondary" className={stateClass[state]}>{TRUCK_FILTER_LABEL[state]}</Badge>
            <span className="block text-xs text-muted-foreground">
              {current.length ? `${current.length} LR${current.length > 1 ? "s" : ""} on it` : TRUCK_STATE_HINT[state]}
            </span>
          </span>
          <ChevronDown className={cn("size-4 text-muted-foreground transition-transform", open && "rotate-180")} aria-hidden />
        </span>
      </button>
      {open && <TruckDetails row={row} />}
    </Card>
  )
}
