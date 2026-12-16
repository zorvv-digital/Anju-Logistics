import { ChevronDown, MinusCircle } from "lucide-react"
import { CompanyBadge } from "@/components/common/badges"
import { Field } from "@/components/common/Field"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { DEDUCTION_LABEL } from "@/domain/labels"
import { amountError, deducting, leftOnTrip, paying, tripError, type SettleTrip } from "@/domain/settlement"
import { date, money } from "@/lib/format"
import { cn } from "@/lib/utils"
import { DeductionFields } from "./DeductionFields"

interface Props {
  trip: SettleTrip
  open: boolean
  /** Also show what is missing, once Pay has been pressed */
  showErrors: boolean
  onToggle: () => void
  onChange: (patch: Partial<SettleTrip>) => void
}

/** One trip in the pay dialog: a single line that opens to change the amount or add a deduction. */
export function SettleTripRow({ trip, open, showErrors, onToggle, onChange }: Props) {
  const { lr, due } = trip
  const error = showErrors ? tripError(trip) : amountError(trip)
  const pay = paying(trip)
  const deduction = deducting(trip)
  const left = leftOnTrip(trip)

  return (
    <li className={cn(open && "bg-muted/40")}>
      <button
        type="button"
        aria-expanded={open}
        className="flex w-full items-center gap-3 px-3 py-2.5 text-left hover:bg-muted/60"
        onClick={onToggle}
      >
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-1.5 font-medium whitespace-nowrap">
            LR {lr.lrNo} <CompanyBadge company={lr.company} short />
          </span>
          <span className="block truncate text-xs text-muted-foreground">
            {date(lr.date)} · {lr.to}
          </span>
        </span>
        <span className="text-right text-sm tabular-nums">
          <span className={cn("block font-semibold", error && "text-destructive")}>
            {money(pay)}
            {pay !== due && <span className="font-normal text-muted-foreground"> of {money(due)}</span>}
          </span>
          {deduction > 0 && (
            <span className="block text-xs text-destructive">
              − {money(deduction)} {DEDUCTION_LABEL[trip.reason].toLowerCase()}
            </span>
          )}
        </span>
        <ChevronDown className={cn("size-4 shrink-0 text-muted-foreground transition-transform", open && "rotate-180")} />
      </button>

      {open && (
        <div className="grid gap-3 px-3 pt-1 pb-3">
          <div className="flex flex-wrap items-end gap-2">
            <Field label="Pay on this trip (₹)" htmlFor={`pay-${lr.id}`} className="w-36">
              <Input
                id={`pay-${lr.id}`}
                autoFocus
                inputMode="decimal"
                className="bg-card tabular-nums"
                value={trip.pay}
                aria-invalid={!!error}
                onFocus={(e) => e.target.select()}
                onChange={(e) => onChange({ pay: e.target.value })}
              />
            </Field>
            {!trip.deducting && (
              <Button type="button" variant="outline" className="text-destructive" onClick={() => onChange({ deducting: true })}>
                <MinusCircle /> Deduct
              </Button>
            )}
          </div>
          {trip.deducting && <DeductionFields trip={trip} showErrors={showErrors} onChange={onChange} />}
          {error ? (
            <p className="text-xs font-medium text-destructive">{error}</p>
          ) : (
            left > 0 && <p className="text-xs text-muted-foreground">{money(left)} will still be due on this trip</p>
          )}
        </div>
      )}
    </li>
  )
}
