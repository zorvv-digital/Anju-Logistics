import { PartyPopper, SearchX } from "lucide-react"
import { useMemo, useState } from "react"
import { useSearchParams } from "react-router-dom"
import { PageHeader } from "@/components/common/PageHeader"
import { SearchBox } from "@/components/common/SearchBox"
import { EmptyState } from "@/components/common/states"
import { Button } from "@/components/ui/button"
import { findOwners, ownerDues, type OwnerDue } from "@/domain/ownerDues"
import { money } from "@/lib/format"
import { useData } from "@/store/dataStore"
import { useLookups } from "@/store/selectors"
import { OwnerCard } from "./OwnerCard"
import { SettleDialog } from "./SettleDialog"

export function OwnersPage() {
  const lrs = useData((s) => s.lrs)
  const trucks = useData((s) => s.trucks)
  const look = useLookups()
  const dues = useMemo(() => ownerDues(lrs, look), [lrs, look])
  const [paying, setPaying] = useState<OwnerDue | null>(null)
  const [params, setParams] = useSearchParams()
  const q = params.get("q") ?? ""
  const search = q.trim()
  const setQ = (v: string) => setParams(v ? { q: v } : {}, { replace: true })

  const shown = findOwners(dues, trucks, q)
  const total = dues.reduce((t, d) => t + d.due, 0)

  return (
    <>
      <PageHeader title="Truck owners" description={`${money(total)} to pay · Logistics and Roadways added together`} />
      {dues.length === 0 ? (
        <EmptyState icon={PartyPopper} title="All owners are paid" description="Balances show up here after a truck is booked." />
      ) : (
        <>
          <SearchBox type="search" label="Search truck owners" placeholder="Search by truck number or owner name…" value={q} onChange={setQ} />
          {search && shown.length > 0 && (
            <p className="-mt-3 text-sm text-muted-foreground">
              {shown.length} of {dues.length} owners match “{search}”
            </p>
          )}
          {shown.length === 0 ? (
            <EmptyState
              icon={SearchX}
              title="No owner or truck matches"
              description={`Nothing found for “${search}”. Check the truck number or the owner's name.`}
              action={<Button variant="outline" onClick={() => setQ("")}>Clear search</Button>}
            />
          ) : (
            <div className="grid items-start gap-4">
              {shown.map((d) => (
                <OwnerCard key={d.owner?.id ?? "unknown"} due={d} onPay={() => setPaying(d)} />
              ))}
            </div>
          )}
        </>
      )}
      {paying && <SettleDialog due={paying} onClose={() => setPaying(null)} />}
    </>
  )
}
