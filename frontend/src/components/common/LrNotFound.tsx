import { Link } from "react-router-dom"
import { buttonVariants } from "@/components/ui/button"
import { ErrorState } from "./states"

/** Shown when a link points to a booking that isn't there. */
export function LrNotFound({ message }: { message: string }) {
  return (
    <ErrorState
      title="LR not found"
      message={message}
      action={
        <Link to="/lr" className={buttonVariants({ variant: "outline" })}>
          Back to bookings
        </Link>
      }
    />
  )
}
