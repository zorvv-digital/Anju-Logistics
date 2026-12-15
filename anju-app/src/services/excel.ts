import * as XLSX from "xlsx"
import type { Lookups } from "@/domain/lookups"
import { COLUMNS, toRow } from "@/domain/sheet"
import type { Lr } from "@/domain/types"

/** Download bookings with the same columns as the sheet view. */
export function downloadExcel(lrs: Lr[], look: Lookups, fileName: string) {
  const ws = XLSX.utils.json_to_sheet(lrs.map((l) => toRow(l, look)), { header: [...COLUMNS] })
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, "LRs")
  XLSX.writeFile(wb, fileName)
}
