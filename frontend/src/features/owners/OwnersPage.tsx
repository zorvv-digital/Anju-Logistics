import { IndianRupee, Truck } from "lucide-react"
import { useMemo } from "react"
import { useSearchParams } from "react-router-dom"
import { PageHeader } from "@/components/common/PageHeader"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ownerDues } from "@/domain/ownerDues"
import { money } from "@/lib/format"
import { useData } from "@/store/dataStore"
import { useLookups } from "@/store/selectors"
import { FreightTab } from "./FreightTab"
import { TrucksTab } from "./TrucksTab"

type Tab = "freight" | "trucks"

/** Truck owners: what they are owed (Freight details), and where each truck is (Truck details). */
export function OwnersPage() {
  const lrs = useData((s) => s.lrs)
  const trucks = useData((s) => s.trucks)
  const look = useLookups()
  const dues = useMemo(() => ownerDues(lrs, look), [lrs, look])
  const [params, setParams] = useSearchParams()
  const tab: Tab = params.get("tab") === "trucks" ? "trucks" : "freight"

  /** Change some of the address's settings, keeping the rest. Empty values are dropped. */
  const setParam = (changes: Record<string, string>) => {
    const next = new URLSearchParams(params)
    for (const [k, v] of Object.entries(changes)) {
      if (v) next.set(k, v)
      else next.delete(k)
    }
    setParams(next, { replace: true })
  }
  const total = dues.reduce((t, d) => t + d.due, 0)

  return (
    <>
      <PageHeader
        title="Truck owners"
        description={
          tab === "freight"
            ? `${money(total)} to pay · Logistics and Roadways added together`
            : `${trucks.length} truck${trucks.length === 1 ? "" : "s"} on file · Logistics and Roadways together`
        }
      />
      {/* A new tab starts with an empty search and every truck shown */}
      <Tabs value={tab} onValueChange={(v) => setParam({ tab: v === "trucks" ? "trucks" : "", q: "", show: "" })} className="gap-5">
        <TabsList variant="line" className="h-auto w-full justify-start gap-4 border-b pb-1">
          <TabsTrigger value="freight" className="flex-none px-1 data-active:text-primary">
            <IndianRupee /> Freight details
          </TabsTrigger>
          <TabsTrigger value="trucks" className="flex-none px-1 data-active:text-primary">
            <Truck /> Truck details
          </TabsTrigger>
        </TabsList>
        <TabsContent value="freight" className="space-y-6">
          <FreightTab dues={dues} q={params.get("q") ?? ""} setQ={(q) => setParam({ q })} />
        </TabsContent>
        <TabsContent value="trucks" className="space-y-4">
          <TrucksTab q={params.get("q") ?? ""} show={params.get("show") ?? ""} setParam={setParam} />
        </TabsContent>
      </Tabs>
    </>
  )
}
