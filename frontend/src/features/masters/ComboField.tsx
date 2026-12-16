import { Check, ChevronsUpDown, Plus } from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { labelOf, MASTER } from "@/domain/masters"
import type { MasterKind } from "@/domain/types"
import { cn } from "@/lib/utils"
import { markRecent } from "@/services/session"
import { QuickAddDialog } from "./QuickAddDialog"
import { useComboItems } from "./useComboItems"

interface Props {
  kind: MasterKind
  value: string | null
  onChange: (id: string | null) => void
  placeholder?: string
  invalid?: boolean
  id?: string
}

/** Searchable dropdown with "+ Add new" that opens a popup instead of a new screen.
 *  The last few picked show at the top under "Recently used". */
export function ComboField({ kind, value, onChange, placeholder, invalid, id }: Props) {
  const { items, recent, others } = useComboItems(kind)
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState("")
  const [adding, setAdding] = useState(false)
  // "+ Add new" closes the dropdown first; the popup opens only once it has fully closed,
  // otherwise its focus-return and the same click land "outside" the popup and dismiss it.
  const [handoff, setHandoff] = useState(false)
  const noun = MASTER[kind].noun
  const selected = items.find((i) => i.id === value)

  const choose = (id: string) => {
    if (id === value) return onChange(null)
    markRecent(kind, id)
    onChange(id)
  }

  const renderItem = (item: (typeof items)[number]) => (
    <CommandItem
      key={item.id}
      value={`${labelOf(kind, item)} ${item.id}`}
      onSelect={() => {
        choose(item.id)
        setOpen(false)
      }}
    >
      <Check className={cn(item.id === value ? "opacity-100" : "opacity-0")} />
      {labelOf(kind, item)}
    </CommandItem>
  )

  const startAdd = () => {
    setHandoff(true)
    setOpen(false)
  }

  const onDropdownDone = (isOpen: boolean) => {
    if (isOpen) return
    if (handoff) setAdding(true)
    else setSearch("")
  }

  const onPopupChange = (o: boolean) => {
    setAdding(o)
    if (!o) {
      setHandoff(false)
      setSearch("")
    }
  }

  return (
    <>
      <Popover open={open} onOpenChange={setOpen} onOpenChangeComplete={onDropdownDone}>
        <PopoverTrigger
          render={
            <Button
              id={id}
              type="button"
              variant="outline"
              role="combobox"
              aria-expanded={open}
              aria-invalid={invalid}
              className={cn("w-full justify-between rounded-lg font-normal", !selected && "text-muted-foreground")}
            />
          }
        >
          <span className="truncate">{selected ? labelOf(kind, selected) : (placeholder ?? `Choose ${noun}`)}</span>
          <ChevronsUpDown className="opacity-50" />
        </PopoverTrigger>
        <PopoverContent className="w-(--anchor-width) min-w-64 p-0" align="start" finalFocus={!handoff}>
          <Command>
            <CommandInput autoFocus placeholder={`Search ${noun}…`} value={search} onValueChange={setSearch} />
            <CommandList>
              <CommandEmpty>No {noun} found.</CommandEmpty>
              {recent.length > 0 && <CommandGroup heading="Recently used">{recent.map(renderItem)}</CommandGroup>}
              <CommandGroup heading={recent.length > 0 ? "All" : undefined}>{others.map(renderItem)}</CommandGroup>
            </CommandList>
            <div className="border-t p-1">
              <Button type="button" variant="ghost" size="sm" className="w-full justify-start text-primary" onClick={startAdd}>
                <Plus /> {search ? `Add "${search}" as new ${noun}` : `Add new ${noun}`}
              </Button>
            </div>
          </Command>
        </PopoverContent>
      </Popover>
      <QuickAddDialog
        kind={kind}
        open={adding}
        initial={search}
        onOpenChange={onPopupChange}
        onCreated={(id) => {
          markRecent(kind, id)
          onChange(id)
        }}
      />
    </>
  )
}
