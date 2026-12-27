import { useState, type Ref } from "react"
import { SlidersHorizontal } from "lucide-react"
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
    <div ref={ref} className="sticky top-0 z-10 border-b bg-background px-3 py-2 sm:px-4 sm:py-3">
      <div className="mx-auto flex max-w-[1240px] flex-wrap items-center gap-2 sm:gap-2.5">
        <ToggleGroup
          type="single"
          aria-label="Тип"
          value={filters.type}
          onValueChange={(v) => v && update({ type: v as Filters["type"] })}
          className="no-scrollbar w-full justify-start overflow-x-auto rounded-[10px] bg-muted p-1 sm:w-auto"
        >
          {(Object.keys(TYPE_PLURAL) as (ItemType | "all")[]).map((t) => (
            <ToggleGroupItem
              key={t}
              value={t}
              className="h-[38px] flex-none rounded-[7px]! px-3 text-[15px] font-medium hover:bg-transparent data-[state=on]:bg-background data-[state=on]:text-primary data-[state=on]:shadow-sm sm:h-10 sm:px-3.5 sm:text-base"
            >
              {TYPE_PLURAL[t]}
              <small className="text-muted-foreground">{typeCounts[t]}</small>
            </ToggleGroupItem>
          ))}
        </ToggleGroup>

        <div className="flex w-full gap-2 sm:contents">
          <Input
            type="search"
            aria-label="Поиск"
            placeholder="Поиск: название, автор, страна"
            value={filters.q}
            onChange={(e) => update({ q: e.target.value })}
            className="h-[42px] flex-1 rounded-[10px] text-base sm:h-11 sm:min-w-[220px] md:text-base"
          />
          <Button
            variant={open ? "default" : "outline"}
            aria-expanded={open}
            aria-controls="more-filters"
            onClick={() => setOpen(!open)}
            className={cn("h-[42px] rounded-[10px] sm:hidden", open && "bg-foreground text-background hover:bg-foreground/90")}
          >
            <SlidersHorizontal />
            Фильтры
            {active > 0 && (
              <span className="rounded-full bg-primary px-1.5 text-xs text-primary-foreground">{active}</span>
            )}
          </Button>
        </div>

        <div
          id="more-filters"
          className={cn("w-full flex-col gap-2 sm:contents", open ? "flex" : "hidden")}
        >
          <Select value={filters.sort} onValueChange={(v) => update({ sort: v as SortKey })}>
            <SelectTrigger aria-label="Сортировка" className="h-11! w-full rounded-[10px] sm:w-auto">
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

          <CountSelect
            label="Страна"
            allLabel="Все страны"
            value={country}
            options={countries}
            onChange={(v) => update({ country: v })}
          />
          <CountSelect
            label="Аккаунт"
            allLabel="Все аккаунты"
            value={acc}
            options={accounts}
            onChange={(v) => update({ acc: v })}
          />

          <div className="flex items-center gap-2">
            <Checkbox id="rec-only" checked={filters.rec} onCheckedChange={(v) => update({ rec: v === true })} />
            <Label htmlFor="rec-only" className="cursor-pointer font-normal text-muted-foreground">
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
      <SelectTrigger aria-label={label} className="h-11! w-full max-w-full rounded-[10px] sm:w-auto sm:max-w-64">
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
