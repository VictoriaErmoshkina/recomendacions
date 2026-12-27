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

const chip = "h-[34px] min-w-0 flex-none rounded-full border px-3 text-sm font-normal whitespace-nowrap"

export function GenreChips({ genres, selected, expanded, onToggle, onClear, onExpand }: Props) {
  if (!genres.length) return null
  const hiddenCount = genres.length - DESKTOP_LIMIT

  return (
    <div className="no-scrollbar mx-auto flex max-w-[1240px] gap-1.5 overflow-x-auto px-3 pt-2.5 pb-0.5 sm:flex-wrap sm:px-4 sm:pt-3.5 sm:pb-0">
      {genres.map(([g, n], i) => {
        const on = selected.includes(g)
        return (
          <Toggle
            key={g}
            pressed={on}
            onPressedChange={() => onToggle(g)}
            className={cn(
              chip,
              "hover:bg-muted data-[state=on]:border-foreground data-[state=on]:bg-foreground data-[state=on]:text-background",
              !expanded && !on && i >= DESKTOP_LIMIT && "sm:hidden",
            )}
          >
            {g}
            <small className={cn("text-muted-foreground", on && "text-inherit opacity-70")}>{n}</small>
          </Toggle>
        )
      })}
      {hiddenCount > 0 && (
        <button
          type="button"
          onClick={() => onExpand(!expanded)}
          className={cn(chip, "hidden cursor-pointer border-dashed text-primary sm:inline-flex sm:items-center")}
        >
          {expanded ? "свернуть" : `ещё жанры (${hiddenCount})`}
        </button>
      )}
      {selected.length > 0 && (
        <button
          type="button"
          onClick={onClear}
          className={cn(chip, "inline-flex cursor-pointer items-center border-dashed text-primary")}
        >
          сбросить жанры
        </button>
      )}
    </div>
  )
}
