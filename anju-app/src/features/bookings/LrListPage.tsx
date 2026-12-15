import { SearchX } from "lucide-react"
import { useMemo } from "react"
import { useSearchParams } from "react-router-dom"
import { PageHeader } from "@/components/common/PageHeader"
import { SearchBox } from "@/components/common/SearchBox"
import { EmptyState } from "@/components/common/states"
import { LrTable } from "./components/LrTable"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { findBookings, type BookingFilter } from "@/domain/bookings"
import { useCompanyLrs, useLookups } from "@/store/selectors"

export function LrListPage() {
  const lrs = useCompanyLrs()
  const look = useLookups()
  const [params, setParams] = useSearchParams()
  const q = params.get("q") ?? ""
  const filter = (params.get("filter") ?? "all") as BookingFilter

  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    if (value && value !== "all") next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  const rows = useMemo(() => findBookings(lrs, q, filter, look), [lrs, q, filter, look])

  return (
    <>
      <PageHeader
        title="Bookings"
        description={`${rows.length} of ${lrs.length} LRs`}
      />
      <div className="flex flex-wrap items-center gap-3">
        <SearchBox label="Search bookings" placeholder="Search LR no, party, place, truck…" value={q} onChange={(v) => update("q", v)} />
        <Tabs value={filter} onValueChange={(v) => update("filter", String(v))}>
          <TabsList>
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="due">Money due</TabsTrigger>
            <TabsTrigger value="road">On the road</TabsTrigger>
            <TabsTrigger value="delivered">Delivered</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
      {lrs.length === 0 ? (
        <EmptyState
          title="No bookings yet"
          description="Create your first LR with New booking at the top."
        />
      ) : rows.length === 0 ? (
        <EmptyState
          icon={SearchX}
          title="No LRs match"
          description="Try another search or filter."
          action={<Button variant="outline" onClick={() => setParams({}, { replace: true })}>Clear filters</Button>}
        />
      ) : (
        <LrTable lrs={rows} />
      )}
    </>
  )
}
