import { Field } from "@/components/common/Field"
import { StatTile } from "@/components/common/StatTile"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import type { OwnerDue } from "@/domain/ownerDues"
import { money } from "@/lib/format"
import { SettleTripRow } from "./SettleTripRow"
import { useSettlement } from "./useSettlement"

/**
 * Pay a truck owner. Trips are listed one line each; clicking a trip opens it to change its
 * amount or add a deduction (commission, damages, or another reason written down).
 * Typing a total spreads it over the trips oldest first.
 */
export function SettleDialog({ due, onClose }: { due: OwnerDue; onClose: () => void }) {
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-lg">
        <SettleForm due={due} onClose={onClose} />
      </DialogContent>
    </Dialog>
  )
}

function SettleForm({ due, onClose }: { due: OwnerDue; onClose: () => void }) {
  const s = useSettlement(due, onClose)
  const { paying, deducted, left } = s.totals

  return (
    <>
      <DialogHeader>
        <DialogTitle>Pay {due.owner?.name}</DialogTitle>
        <DialogDescription>
          {money(due.due)} due across {s.trips.length} trip{s.trips.length > 1 ? "s" : ""}. Click a trip to change its amount or make a deduction.
        </DialogDescription>
      </DialogHeader>
      <form
        className="grid gap-3"
        onSubmit={(e) => {
          e.preventDefault()
          s.save()
        }}
      >
        <Field label="Total to pay now (₹)" htmlFor="settle-amount" hint="Spread over the trips, oldest first.">
          <div className="flex gap-2">
            <Input
              id="settle-amount"
              autoFocus
              inputMode="decimal"
              value={s.total}
              onFocus={(e) => e.target.select()}
              onChange={(e) => s.changeTotal(e.target.value)}
            />
            <Button type="button" variant="outline" onClick={s.payInFull}>
              Full
            </Button>
          </div>
        </Field>

        <ul className="divide-y overflow-hidden rounded-xl border">
          {s.trips.map((trip) => (
            <SettleTripRow
              key={trip.lr.id}
              trip={trip}
              open={s.openId === trip.lr.id}
              showErrors={s.showErrors}
              onToggle={() => s.toggle(trip.lr.id)}
              onChange={(patch) => s.change(trip.lr.id, patch)}
            />
          ))}
        </ul>

        <dl className="grid grid-cols-3 gap-2 text-sm">
          <StatTile label="Paying now" value={money(paying)} tint="mint" className="py-2 [&>dd]:tracking-normal" />
          <StatTile label="Deducted" value={money(deducted)} tint="rose" className="py-2 [&>dd]:tracking-normal" />
          <StatTile label="Still due" value={money(left)} tint="sky" bad={left > 0} className="py-2 [&>dd]:tracking-normal" />
        </dl>

        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Date" htmlFor="settle-date">
            <Input id="settle-date" type="date" value={s.date} onChange={(e) => s.setDate(e.target.value)} />
          </Field>
          <Field label="Note (optional)" htmlFor="settle-note">
            <Input id="settle-note" placeholder="UPI ref, cash, cheque no…" value={s.note} onChange={(e) => s.setNote(e.target.value)} />
          </Field>
        </div>
        {s.formError && <p className="text-sm font-medium text-destructive">{s.formError}</p>}
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit">{paying > 0 ? `Pay ${money(paying)}` : "Save deduction"}</Button>
        </DialogFooter>
      </form>
    </>
  )
}
