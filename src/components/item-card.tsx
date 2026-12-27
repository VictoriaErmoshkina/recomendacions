import { useState } from "react"
import { Badge } from "@/components/ui/badge"
import { ItemCover } from "@/components/item-cover"
import type { Item } from "@/lib/items"
import { cn } from "@/lib/utils"

interface Props {
  item: Item
  onPickAccount: (account: string) => void
}

const note = "mt-1.5 text-[11px] text-muted-foreground sm:text-xs"

export function ItemCard({ item: x, onPickAccount }: Props) {
  const [expanded, setExpanded] = useState(false)
  const accOnlyFromShot = x.acc && !x.src.some((s) => s[0] === x.acc)

  return (
    <article className="flex flex-col">
      <ItemCover item={x} />

      <h3 className="mt-2 mb-0.5 font-serif text-[17px] leading-[1.15] font-bold sm:mt-3 sm:text-[19px]">
        {x.ru}
        {x.orig && x.orig !== x.ru && (
          <i className="text-sm font-medium text-muted-foreground sm:text-base"> ({x.orig})</i>
        )}
      </h3>

      <div className="text-[13px] text-muted-foreground sm:text-sm">
        <b className="font-medium text-foreground">{x.creator || "—"}</b> · {x.year || "год не установлен"}
        {x.countries.length > 0 && ` · ${x.countries.join(", ")}`}
      </div>

      {x.genres.length > 0 && (
        <div className="mt-[7px] flex flex-wrap gap-1">
          {x.genres.map((g) => (
            <Badge key={g} variant="secondary" className="rounded px-[7px] py-px text-[11px] font-normal sm:text-xs">
              {g}
            </Badge>
          ))}
        </div>
      )}

      {x.desc && (
        <p
          title="Нажмите, чтобы развернуть"
          onClick={() => setExpanded(!expanded)}
          className={cn("mt-2 cursor-pointer text-[13px] sm:text-sm", !expanded && "line-clamp-2 sm:line-clamp-3")}
        >
          {x.desc}
        </p>
      )}

      {x.mention && <div className={note}>Проходящее упоминание</div>}
      {x.check && <div className={cn(note, "text-destructive")}>⚠ В исходном списке помечено как требующее проверки</div>}
      {x.shot ? (
        <div className={note}>Со скрина: {x.shot.replace(/:/g, " / ")}</div>
      ) : (
        !x.src.length && <div className={note}>Добавлено вручную, не из сохранёнок</div>
      )}

      <div className="mt-auto flex flex-wrap items-center gap-x-2.5 gap-y-1 pt-2 text-[13px] sm:text-sm">
        {x.src.map(([handle, url]) => (
          <span key={url} className="inline-flex max-w-full flex-wrap items-center gap-x-1">
            <a href={url} target="_blank" rel="noopener" className="py-1 font-medium break-all text-primary hover:underline">
              {handle} ↗
            </a>
            <AccountFilterButton account={handle} onPick={onPickAccount} />
          </span>
        ))}
        {accOnlyFromShot && (
          <span className="inline-flex max-w-full flex-wrap items-center gap-x-1">
            <span className="py-1 font-medium break-all">{x.acc}</span>
            <AccountFilterButton account={x.acc} onPick={onPickAccount} />
          </span>
        )}
      </div>
    </article>
  )
}

function AccountFilterButton({ account, onPick }: { account: string; onPick: (a: string) => void }) {
  return (
    <button
      type="button"
      title="Показать всё из этого аккаунта"
      onClick={() => onPick(account)}
      className="cursor-pointer rounded bg-muted px-[7px] py-0.5 text-xs text-muted-foreground hover:text-primary"
    >
      все
    </button>
  )
}
