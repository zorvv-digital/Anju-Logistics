import type { Company } from "@/domain/types"
import { ADDRESS, CONTACT, LETTERHEAD } from "./companyDetails"

export function Letterhead({ company, right }: { company: Company; right: React.ReactNode }) {
  const lh = LETTERHEAD[company]
  return (
    <div className="flex items-start justify-between gap-4 border-b-2 border-black pb-3">
      {company === "logistics" ? (
        <div>
          <img src="/logo.png" alt={lh.name} className="mb-1 h-14 w-auto" />
          <p className="text-[11px]">{ADDRESS}</p>
          <p className="text-[11px]">{CONTACT}</p>
        </div>
      ) : (
        <div className="flex items-start gap-3">
          <img src="/logo-mark.png" alt="" className="size-14" />
          <div>
            <p className="text-2xl font-black tracking-wide text-navy">{lh.name}</p>
            <p className="text-[11px]">{ADDRESS}</p>
            <p className="text-[11px]">{CONTACT}</p>
          </div>
        </div>
      )}
      <div className="text-right text-xs">{right}</div>
    </div>
  )
}
