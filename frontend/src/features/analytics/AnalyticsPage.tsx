import { BarChart3, Lock } from "lucide-react"
import { PageHeader } from "@/components/common/PageHeader"
import { EmptyState } from "@/components/common/states"
import { Button } from "@/components/ui/button"
import { periodRange, rangeLabel } from "@/domain/analytics"
import { COMPANY_LABEL } from "@/domain/labels"
import { useIsOwner } from "@/store/selectors"
import { useSession } from "@/store/sessionStore"
import { ChartCard } from "./ChartCard"
import { CompanyBreakdown } from "./CompanyBreakdown"
import { FigureTiles } from "./FigureTiles"
import { PeriodFilter } from "./PeriodFilter"
import { TopParties } from "./TopParties"
import { useAnalytics } from "./useAnalytics"

export function AnalyticsPage() {
  if (useIsOwner()) return <Analytics />
  return <EmptyState icon={Lock} title="Only the owner can see analytics" description="Log in with the owner account to view profit and trends." />
}

function Analytics() {
  const company = useSession((s) => s.company)
  const { period, setFilter, lrs, label, now, before, beforeName } = useAnalytics()
  const { kind, range, latest } = period

  return (
    <>
      <PageHeader
        title="Analytics"
        description={`${company === "all" ? "Logistics and Roadways" : COMPANY_LABEL[company]} · change company from the switch at the top`}
      />
      <PeriodFilter period={period} label={label} setFilter={setFilter} />
      {lrs.length === 0 ? (
        <EmptyState
          icon={BarChart3}
          title={`No bookings in ${label}`}
          description={latest ? "Pick another period, or jump to where the latest bookings are." : "Bookings you add will show up here."}
          action={
            latest && (
              <Button variant="outline" onClick={() => setFilter(kind === "custom" ? { p: "month", a: latest } : { a: latest })}>
                Jump to latest bookings ({rangeLabel("month", periodRange("month", latest))})
              </Button>
            )
          }
        />
      ) : (
        <>
          <FigureTiles now={now} before={before} beforeName={beforeName} since={range.from} />
          <ChartCard lrs={lrs} range={range} kind={kind} label={label} total={now} setFilter={setFilter} />
          <div className="grid gap-4 md:grid-cols-2">
            <TopParties lrs={lrs} label={label} />
            <CompanyBreakdown lrs={lrs} label={label} />
          </div>
        </>
      )}
    </>
  )
}
