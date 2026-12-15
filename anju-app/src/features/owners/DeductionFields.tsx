import { X } from "lucide-react"
import { Field } from "@/components/common/Field"
import { SimpleSelect } from "@/components/common/SimpleSelect"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { DEDUCTION_LABEL } from "@/domain/labels"
import { deducting, type SettleTrip } from "@/domain/settlement"
import type { DeductionReason } from "@/domain/types"

const REASONS = (Object.keys(DEDUCTION_LABEL) as DeductionReason[]).map((value) => ({ value, label: DEDUCTION_LABEL[value] }))

interface Props {
  trip: SettleTrip
  showErrors: boolean
  onChange: (patch: Partial<SettleTrip>) => void
}

/** Amount and reason taken off one trip. */
export function DeductionFields({ trip, showErrors, onChange }: Props) {
  const id = trip.lr.id
  return (
    <div className="grid gap-2 rounded-lg bg-tint-rose/60 p-2.5 sm:grid-cols-[8rem_1fr_auto] sm:items-end">
      <Field label="Deduction (₹)" htmlFor={`ded-${id}`}>
        <Input
          id={`ded-${id}`}
          autoFocus
          inputMode="decimal"
          placeholder="0"
          className="bg-card tabular-nums"
          value={trip.ded}
          onChange={(e) => onChange({ ded: e.target.value })}
        />
      </Field>
      <Field label="Reason" htmlFor={`reason-${id}`}>
        <SimpleSelect<DeductionReason> id={`reason-${id}`} value={trip.reason} options={REASONS} onChange={(reason) => onChange({ reason })} />
      </Field>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="order-last justify-self-start sm:order-none sm:size-8 sm:px-0"
        aria-label="Remove deduction"
        onClick={() => onChange({ deducting: false, ded: "", note: "", reason: "commission" })}
      >
        <X /> <span className="sm:hidden">Remove deduction</span>
      </Button>
      {trip.reason === "other" && (
        <Field label="Reason for the deduction" htmlFor={`note-${id}`} className="sm:col-span-3">
          <Input
            id={`note-${id}`}
            className="bg-card"
            placeholder="e.g. Late delivery, shortage of 2 bags…"
            value={trip.note}
            aria-invalid={showErrors && !trip.note.trim() && deducting(trip) > 0}
            onChange={(e) => onChange({ note: e.target.value })}
          />
        </Field>
      )}
    </div>
  )
}
