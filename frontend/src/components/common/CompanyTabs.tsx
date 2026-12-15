import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { COMPANIES, COMPANY_LABEL, COMPANY_SHORT } from "@/domain/labels"
import type { Company } from "@/domain/types"

const ACTIVE: Record<Company, string> = {
  logistics: "data-active:bg-primary data-active:text-primary-foreground",
  roadways: "data-active:bg-navy data-active:text-white",
}

interface Props<T extends string> {
  value: T
  onChange: (v: T) => void
  disabled?: boolean
  /** Adds a first tab for both companies, and shortens the names to fit the top bar */
  withBoth?: boolean
}

/** Tabs in each company's own colour. */
export function CompanyTabs<T extends Company | "all">({ value, onChange, disabled, withBoth }: Props<T>) {
  return (
    <Tabs value={value} onValueChange={(v) => onChange(v as T)}>
      <TabsList>
        {withBoth && <TabsTrigger value="all">Both</TabsTrigger>}
        {COMPANIES.map((c) => (
          <TabsTrigger key={c} value={c} disabled={disabled} className={ACTIVE[c]}>
            {withBoth ? COMPANY_SHORT[c] : COMPANY_LABEL[c]}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  )
}
