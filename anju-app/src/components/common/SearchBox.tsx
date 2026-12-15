import { Search } from "lucide-react"
import { useLocation } from "react-router-dom"
import { Input } from "@/components/ui/input"
import { PAGE_SEARCH_ID } from "@/lib/pageSearch"

interface Props {
  label: string
  placeholder: string
  value: string
  onChange: (v: string) => void
  /** "search" adds the browser's own clear button */
  type?: "text" | "search"
}

/** A page's own search box. The round search button in the top bar lands here with the box ready to type in. */
export function SearchBox({ label, placeholder, value, onChange, type = "text" }: Props) {
  const { state } = useLocation() as { state: { focusSearch?: boolean } | null }
  return (
    <div className="relative min-w-56 flex-1">
      <Search className="absolute top-3 left-3 size-4 text-muted-foreground" />
      <Input
        id={PAGE_SEARCH_ID}
        type={type}
        aria-label={label}
        className="h-10 rounded-full bg-card pr-4 pl-9"
        placeholder={placeholder}
        autoFocus={!!state?.focusSearch}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  )
}
