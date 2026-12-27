import { Toggle } from "@/components/ui/toggle"
import { cn } from "@/lib/utils"

/** Сколько жанров видно на десктопе до «ещё жанры»; на телефоне лента прокручивается и показывает все */
const DESKTOP_LIMIT = 14

interface Props {
  genres: [string, number][]
  selected: string[]
  expanded: boolean
  onToggle: (genre: string) => void
  onClear: () => void
  onExpand: (expanded: boolean) => void
}

const chip = "h-8 min-w-0 flex-none rounded-full px-3 text-[13px] font-semibold whitespace-nowrap"

export function GenreChips({ genres, selected, expanded, onToggle, onClear, onExpand }: Props) {
  if (!genres.length) return null
  const hiddenCount = genres.length - DESKTOP_LIMIT

  return (
    <div className="no-scrollbar -mx-4 flex gap-1.5 overflow-x-auto px-4 pt-4 sm:mx-0 sm:flex-wrap sm:px-0">
      {genres.map(([g, n], i) => {
        const on = selected.includes(g)
        return (
          <Toggle
            key={g}
            pressed={on}
            onPressedChange={() => onToggle(g)}
            className={cn(
              chip,
              "bg-muted text-soft hover:bg-accent hover:text-foreground data-[state=on]:bg-primary data-[state=on]:text-primary-foreground",
              !expanded && !on && i >= DESKTOP_LIMIT && "sm:hidden",
            )}
          >
            {g}
            <span className="opacity-55">{n}</span>
          </Toggle>
        )
      })}
      {hiddenCount > 0 && (
        <button
          type="button"
          onClick={() => onExpand(!expanded)}
          className={cn(chip, "hidden cursor-pointer border-[1.5px] border-dashed border-input text-primary sm:inline-flex sm:items-center")}
        >
          {expanded ? "свернуть" : `ещё жанры (${hiddenCount})`}
        </button>
      )}
      {selected.length > 0 && (
        <button
          type="button"
          onClick={onClear}
          className={cn(chip, "inline-flex cursor-pointer items-center border-[1.5px] border-dashed border-input text-primary")}
        >
          сбросить жанры
        </button>
      )}
    </div>
  )
}
