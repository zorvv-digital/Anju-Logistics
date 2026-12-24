import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"
import { COMPANIES, COMPANY_LABEL, COMPANY_SHORT } from "@/domain/labels"
import type { Company } from "@/domain/types"

const ACTIVE: Record<Company, string> = {
  logistics: "data-active:bg-primary data-active:text-primary-foreground",
  roadways: "data-active:bg-navy data-active:text-white",
  gujarat: "data-active:bg-teal-700 data-active:text-white",
}

interface Props<T extends string> {
  value: T
  onChange: (v: T) => void
  disabled?: boolean
  /** Adds a first tab for all companies together, and shortens the names to fit the top bar */
  withAll?: boolean
}

/** Tabs in each company's own colour. */
export function CompanyTabs<T extends Company | "all">({ value, onChange, disabled, withAll }: Props<T>) {
  return (
    <Tabs value={value} onValueChange={(v) => onChange(v as T)}>
      {/* Full names take three equal columns on phones, wrapping where needed, and one row from tablets up */}
      <TabsList className={withAll ? undefined : "grid h-auto! w-full grid-cols-3 rounded-2xl sm:inline-flex sm:h-9! sm:w-fit sm:rounded-full"}>
        {withAll && <TabsTrigger value="all">All</TabsTrigger>}
        {COMPANIES.map((c) => (
          <TabsTrigger
            key={c}
            value={c}
            disabled={disabled}
            className={cn(ACTIVE[c], !withAll && "h-full min-h-8 rounded-xl leading-tight whitespace-normal sm:h-[calc(100%-1px)] sm:rounded-full sm:whitespace-nowrap")}
          >
            {withAll ? COMPANY_SHORT[c] : COMPANY_LABEL[c]}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  )
}
