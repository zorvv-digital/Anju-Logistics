import { Field } from "@/components/common/Field"
import { ComboField } from "@/features/masters"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { money, text } from "@/lib/format"
import { ownerBalance } from "@/domain/bookingForm"
import { KERALA_DISTRICTS, PASSING_SUGGESTIONS, TYRE_SUGGESTIONS } from "@/domain/truckSpec"
import { useLookups } from "@/store/selectors"
import { BalanceLeft } from "./BalanceText"
import type { SectionProps } from "./types"

export function TruckSection({ draft, errors, set, ownerPaid }: SectionProps & { ownerPaid: number }) {
  const look = useLookups()
  const owner = look.owner(look.ownerOfTruck(draft.truckId))
  const noTruck = !draft.truckId
  const topay = draft.payMode === "topay"
  const left = ownerBalance(draft, ownerPaid) - (Number(draft.paid) || 0)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Truck</CardTitle>
        <CardDescription>You can add this later if the truck isn't fixed yet. Its details fill in from the last time, and changes are saved for next time.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4 sm:grid-cols-2">
        <Field label="Truck number" htmlFor="truck" error={errors.truckId}>
          <ComboField id="truck" kind="trucks" value={draft.truckId} invalid={!!errors.truckId} onChange={(v) => set("truckId", v)} />
        </Field>
        <Field label="Owner · PAN" hint="Filled in from the truck">
          <Input readOnly tabIndex={-1} className="bg-muted" value={owner ? `${owner.name} · ${text(owner.pan)}` : ""} placeholder="Choose a truck" />
        </Field>
        <Field label="Owner phone" htmlFor="ownerPhone" error={errors.ownerPhone} hint={owner ? "Saved to the owner" : undefined}>
          <Input
            id="ownerPhone"
            inputMode="tel"
            placeholder={noTruck ? "Choose a truck" : owner ? "9544800756" : "This truck has no owner on file"}
            disabled={!owner}
            value={draft.ownerPhone}
            aria-invalid={!!errors.ownerPhone}
            onChange={(e) => set("ownerPhone", e.target.value)}
          />
        </Field>
        <Field label="Home town" htmlFor="homeTown" error={errors.homeTown} hint="District of Kerala">
          <Input
            id="homeTown"
            list="kerala-districts"
            placeholder={noTruck ? "Choose a truck" : "Malappuram"}
            disabled={noTruck}
            value={draft.homeTown}
            onChange={(e) => set("homeTown", e.target.value)}
          />
          <datalist id="kerala-districts">
            {KERALA_DISTRICTS.map((d) => <option key={d} value={d} />)}
          </datalist>
        </Field>
        {/* Saved to the truck, so the next booking with it fills them in */}
        <div className="grid grid-cols-3 gap-3 sm:col-span-2">
          <Field label="Tyres (wheel)" htmlFor="tyres" error={errors.tyres}>
            <Input
              id="tyres"
              inputMode="numeric"
              list="tyre-sizes"
              placeholder={noTruck ? "—" : "10"}
              disabled={noTruck}
              value={draft.tyres}
              aria-invalid={!!errors.tyres}
              onChange={(e) => set("tyres", e.target.value)}
            />
            <datalist id="tyre-sizes">
              {TYRE_SUGGESTIONS.map((n) => <option key={n} value={n}>{n} wheel</option>)}
            </datalist>
          </Field>
          <Field label="Length (feet)" htmlFor="feet" error={errors.feet}>
            <Input id="feet" inputMode="decimal" placeholder={noTruck ? "—" : "24"} disabled={noTruck} value={draft.feet} aria-invalid={!!errors.feet} onChange={(e) => set("feet", e.target.value)} />
          </Field>
          <Field label="Passing (MT)" htmlFor="passingMt" error={errors.passingMt}>
            <Input
              id="passingMt"
              inputMode="decimal"
              list="passing-sizes"
              placeholder={noTruck ? "—" : "25"}
              disabled={noTruck}
              value={draft.passingMt}
              aria-invalid={!!errors.passingMt}
              onChange={(e) => set("passingMt", e.target.value)}
            />
            <datalist id="passing-sizes">
              {PASSING_SUGGESTIONS.map((n) => <option key={n} value={n}>{n} MT</option>)}
            </datalist>
          </Field>
        </div>
        <Field label="Driver" htmlFor="driver">
          <ComboField id="driver" kind="drivers" value={draft.driverId} onChange={(v) => set("driverId", v)} />
        </Field>
        <Field label="Driver phone" htmlFor="driverPhone" error={errors.driverPhone} hint={draft.driverId ? "Saved to the driver" : undefined}>
          <Input
            id="driverPhone"
            inputMode="tel"
            placeholder={draft.driverId ? "9037002412" : "Choose a driver"}
            disabled={!draft.driverId}
            value={draft.driverPhone}
            aria-invalid={!!errors.driverPhone}
            onChange={(e) => set("driverPhone", e.target.value)}
          />
        </Field>
        <Field label="Freight to owner (₹)" htmlFor="freight" error={errors.freight}>
          <Input id="freight" inputMode="numeric" placeholder="85000" value={draft.freight} aria-invalid={!!errors.freight} onChange={(e) => set("freight", e.target.value)} />
        </Field>
        <Field
          label={ownerPaid > 0 ? "New payment to owner (₹)" : "Paid to owner (₹)"}
          htmlFor="paid"
          error={errors.paid}
          hint={
            topay
              ? "To pay — the consignee pays the driver directly"
              : ownerPaid > 0
                ? `${money(ownerPaid)} paid or deducted already — enter only a new amount`
                : "Advance or amount paid to the truck owner so far"
          }
        >
          <Input
            id="paid"
            inputMode="numeric"
            placeholder="0"
            disabled={topay}
            value={topay ? "" : draft.paid}
            aria-invalid={!!errors.paid}
            onChange={(e) => set("paid", e.target.value)}
          />
        </Field>
        <Field label="Balance to pay owner" hint={topay ? undefined : "Freight − paid"}>
          <BalanceLeft left={left} total={Number(draft.freight)} topay={topay} />
        </Field>
      </CardContent>
    </Card>
  )
}
