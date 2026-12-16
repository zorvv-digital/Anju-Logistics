import { useNavigate, useParams } from "react-router-dom"
import { toast } from "sonner"
import { LrNotFound } from "@/components/common/LrNotFound"
import { PageHeader } from "@/components/common/PageHeader"
import { Button } from "@/components/ui/button"
import type { Lr } from "@/domain/types"
import { useLookups, useLr } from "@/store/selectors"
import { announceTrackingLink } from "./components/trackingNotice"
import { MoneySection } from "./form/MoneySection"
import { ShipmentSection } from "./form/ShipmentSection"
import { TruckSection } from "./form/TruckSection"
import { useBookingForm } from "./form/useBookingForm"

export function LrFormPage() {
  const { id } = useParams()
  const existing = useLr(id)
  if (id && !existing) return <LrNotFound message="It may have been deleted." />
  // key resets the form when moving between LRs
  return <LrForm key={id ?? "new"} existing={existing} />
}

function LrForm({ existing }: { existing: Lr | null }) {
  const navigate = useNavigate()
  const look = useLookups()
  const { draft, errors, received, ownerPaid, set, changeCompany, save } = useBookingForm(existing)
  const section = { draft, errors, set }

  const submit = async (andPrint: boolean) => {
    const hadDriver = existing?.driverId ?? null
    // Only a field marked by an earlier press, so the first press never moves the cursor
    const alreadyMarked = document.querySelector<HTMLElement>("[aria-invalid=true]")
    const lr = await save()
    if (!lr) {
      toast.error("Please fix the highlighted fields")
      alreadyMarked?.focus()
      return
    }
    toast.success(existing ? "LR updated" : `LR ${lr.lrNo} booked`)
    // Printing the LR = truck is being dispatched, so always (re)send then; a plain save only for a new driver
    const driver = look.driver(lr.driverId)
    if (driver && (andPrint || lr.driverId !== hadDriver)) announceTrackingLink(driver, lr)
    else if (andPrint && !lr.driverId) toast.info("No driver on this LR yet — add one to send the location link")
    navigate(andPrint ? `/lr/${lr.id}/print` : `/lr/${lr.id}`)
  }

  return (
    <form
      className="space-y-6"
      onSubmit={(e) => {
        e.preventDefault()
        submit(false)
      }}
    >
      <PageHeader title={existing ? `Edit LR ${existing.lrNo}` : "New booking"} description="Grey boxes fill in by themselves" />
      <ShipmentSection {...section} onCompany={changeCompany} />
      <MoneySection {...section} received={received} />
      <TruckSection {...section} ownerPaid={ownerPaid} />
      <div className="sticky bottom-0 -mx-4 flex flex-wrap justify-end gap-2 border-t bg-background/95 p-4 backdrop-blur md:-mx-6 md:px-6">
        <Button type="button" variant="ghost" onClick={() => navigate(-1)}>
          Cancel
        </Button>
        <Button type="submit" variant="outline">
          Save
        </Button>
        <Button type="button" onClick={() => submit(true)}>
          Save and print LR + invoice
        </Button>
      </div>
    </form>
  )
}
