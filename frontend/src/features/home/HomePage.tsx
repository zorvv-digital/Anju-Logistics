import { ArrowDownCircle, ArrowUpCircle, IndianRupee, Truck } from "lucide-react"
import { PageHeader } from "@/components/common/PageHeader"
import { StatCard } from "@/components/common/StatCard"
import { byCompany } from "@/domain/bookings"
import { COMPANIES } from "@/domain/labels"
import { totals } from "@/domain/money"
import { OwnerOnly } from "@/features/auth"
import { moneyShort } from "@/lib/format"
import { useCompanyLrs } from "@/store/selectors"
import { CompanySummary } from "./CompanySummary"
import { MoneyToCollect } from "./MoneyToCollect"

export function HomePage() {
  const lrs = useCompanyLrs()
  const t = totals(lrs)
  const companies = COMPANIES.map((company) => ({ company, totals: totals(byCompany(lrs, company)) })).filter((c) => c.totals.count)

  return (
    <>
      <PageHeader title="Today" description="What needs your attention" />
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard label="To collect from parties" value={moneyShort(t.toCollect)} icon={ArrowDownCircle} tint="mint" hint="From billing parties" />
        <StatCard label="To pay truck owners" value={moneyShort(t.toPayOwner)} icon={ArrowUpCircle} tint="rose" hint="Freight still due" />
        <StatCard label="Trucks on the road" value={String(t.onRoad)} icon={Truck} tint="lavender" hint={`${t.count} bookings in all`} />
        <OwnerOnly fallback={<StatCard label="Bookings" value={String(t.count)} icon={IndianRupee} tint="cream" />}>
          <StatCard label="Profit" value={moneyShort(t.profit)} icon={IndianRupee} tint="cream" tone={t.profit < 0 ? "bad" : "default"} hint={`Received ${moneyShort(t.received)}`} />
        </OwnerOnly>
      </div>
      <OwnerOnly>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {companies.map((c) => (
            <CompanySummary key={c.company} {...c} />
          ))}
        </div>
      </OwnerOnly>
      <MoneyToCollect lrs={lrs} />
    </>
  )
}
