import { PartyPopper, SearchX } from "lucide-react"
import { useState } from "react"
import { SearchBox } from "@/components/common/SearchBox"
import { EmptyState } from "@/components/common/states"
import { Button } from "@/components/ui/button"
import { findOwners, type OwnerDue } from "@/domain/ownerDues"
import { useData } from "@/store/dataStore"
import { OwnerCard } from "./OwnerCard"
import { SettleDialog } from "./SettleDialog"

/** What each truck owner is owed, with Pay. */
export function FreightTab({ dues, q, setQ }: { dues: OwnerDue[]; q: string; setQ: (q: string) => void }) {
  const trucks = useData((s) => s.trucks)
  const [paying, setPaying] = useState<OwnerDue | null>(null)
  const search = q.trim()
  const shown = findOwners(dues, trucks, q)

  return (
    <>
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
