import { Trash2 } from "lucide-react"
import type { ReactNode } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface Props {
  kind: "Payment" | "Deduction"
  amount: ReactNode
  details: ReactNode
  onRemove: () => Promise<void>
  /** Puts it back when Undo is pressed */
  onUndo: () => Promise<void>
}

/** One payment or deduction on a booking, with remove and undo. */
export function PaymentRow({ kind, amount, details, onRemove, onUndo }: Props) {
  const remove = async () => {
    await onRemove()
    toast(`${kind} removed`, { action: { label: "Undo", onClick: () => void onUndo() } })
  }
  return (
    <li className="flex items-center justify-between gap-2 py-2">
      <div>
        <p className={cn("font-medium tabular-nums", kind === "Deduction" && "text-destructive")}>{amount}</p>
        <p className="text-xs text-muted-foreground">{details}</p>
      </div>
      <Button variant="ghost" size="icon-sm" aria-label={`Remove ${kind.toLowerCase()}`} onClick={remove}>
        <Trash2 />
      </Button>
    </li>
  )
}
