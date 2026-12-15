import { api } from "@/api"
import type { SettlementInput } from "@/domain/types"
import { putLrs } from "@/store/dataStore"

/** Pay an owner across several trips, with any deductions. */
export async function settleOwner(input: SettlementInput) {
  putLrs(await api.settleOwner(input))
}
