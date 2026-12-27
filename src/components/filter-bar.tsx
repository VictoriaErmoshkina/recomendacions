import { useState, type Ref } from "react"
import { SearchIcon, SlidersHorizontal } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { DEFAULT_SORT, SORT_LABEL, type Filters, type SortKey } from "@/lib/filters"
import { TYPE_PLURAL, type ItemType } from "@/lib/items"
import { cn } from "@/lib/utils"

/** Radix Select не принимает пустое значение — «все» кодируем отдельным ключом */
const ALL = "__all"

const control = "h-11! rounded-xl border-0 bg-muted font-semibold dark:bg-muted dark:hover:bg-accent"

interface Props {
  ref?: Ref<HTMLDivElement>
  filters: Filters
  update: (patch: Partial<Filters>) => void
  typeCounts: Record<ItemType | "all", number>
  countries: [string, number][]
  accounts: [string, number][]
  /** выбранные страна и аккаунт, уже сверенные со списком доступных */
  country: string
  acc: string
}

export function FilterBar({ ref, filters, update, typeCounts, countries, accounts, country, acc }: Props) {
  const [open, setOpen] = useState(false)
  const active = Number(!!acc) + Number(!!country) + Number(filters.rec) + Number(filters.sort !== DEFAULT_SORT)

  return (
    <div
      ref={ref}
      className="sticky top-0 z-10 -mx-4 scroll-mt-0 border-b bg-background/90 px-4 py-3 backdrop-blur-md sm:-mx-10 sm:px-10"
    >
      <div className="flex flex-wrap items-center gap-2.5">
        <ToggleGroup
          type="single"
          aria-label="Тип"
          value={filters.type}
          onValueChange={(v) => v && update({ type: v as Filters["type"] })}
          className="no-scrollbar w-full justify-start overflow-x-auto rounded-[14px] bg-card p-1 sm:w-auto"
        >
          {(Object.keys(TYPE_PLURAL) as (ItemType | "all")[]).map((t) => (
            <ToggleGroupItem
              key={t}
              value={t}
              className="h-9 flex-none rounded-[10px]! px-3 text-sm font-bold text-soft hover:bg-transparent hover:text-foreground data-[state=on]:bg-foreground data-[state=on]:text-background sm:px-3.5"
            >
              {TYPE_PLURAL[t]}
              <span className="font-semibold opacity-55">{typeCounts[t]}</span>
            </ToggleGroupItem>
          ))}
        </ToggleGroup>

        <div className="flex w-full gap-2 sm:contents">
          <div className="relative flex-1 sm:min-w-[240px]">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              aria-label="Поиск"
              placeholder="Поиск: название, автор, страна"
              value={filters.q}
              onChange={(e) => update({ q: e.target.value })}
              className={cn(control, "pl-10 text-base font-medium md:text-sm")}
            />
          </div>
          <Button
            variant="secondary"
            aria-expanded={open}
            aria-controls="more-filters"
            onClick={() => setOpen(!open)}
            className={cn("h-11 rounded-xl sm:hidden", open && "bg-foreground text-background hover:bg-foreground/90")}
          >
            <SlidersHorizontal />
            Фильтры
            {active > 0 && <span className="rounded-full bg-primary px-1.5 text-xs text-primary-foreground">{active}</span>}
          </Button>
        </div>

        <div id="more-filters" className={cn("w-full flex-col gap-2 sm:contents", open ? "flex" : "hidden")}>
          <Select value={filters.sort} onValueChange={(v) => update({ sort: v as SortKey })}>
            <SelectTrigger aria-label="Сортировка" className={cn(control, "w-full sm:w-auto")}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {(Object.keys(SORT_LABEL) as SortKey[]).map((k) => (
                <SelectItem key={k} value={k}>
                  {SORT_LABEL[k]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <CountSelect label="Страна" allLabel="Все страны" value={country} options={countries} onChange={(v) => update({ country: v })} />
          <CountSelect label="Аккаунт" allLabel="Все аккаунты" value={acc} options={accounts} onChange={(v) => update({ acc: v })} />

          <div className="flex items-center gap-2 px-1.5">
            <Checkbox id="rec-only" checked={filters.rec} onCheckedChange={(v) => update({ rec: v === true })} />
            <Label htmlFor="rec-only" className="cursor-pointer font-medium text-soft">
              только рекомендации
            </Label>
          </div>
        </div>
      </div>
    </div>
  )
}

interface CountSelectProps {
  label: string
  allLabel: string
  value: string
  options: [string, number][]
  onChange: (value: string) => void
}

function CountSelect({ label, allLabel, value, options, onChange }: CountSelectProps) {
  return (
    <Select value={value || ALL} onValueChange={(v) => onChange(v === ALL ? "" : v)}>
      <SelectTrigger aria-label={label} className={cn(control, "w-full max-w-full sm:w-auto sm:max-w-64")}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent className="max-h-80">
        <SelectItem value={ALL}>{allLabel}</SelectItem>
        {options.map(([name, n]) => (
          <SelectItem key={name} value={name}>
            {name} ({n})
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
