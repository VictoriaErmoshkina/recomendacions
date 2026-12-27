import { useState } from "react"
import { Poster } from "@/components/poster"
import type { Item } from "@/lib/items"
import { cn } from "@/lib/utils"

interface Props {
  item: Item
  onPickAccount: (account: string) => void
}

const note = "text-xs text-muted-foreground"

export function ItemCard({ item: x, onPickAccount }: Props) {
  const [expanded, setExpanded] = useState(false)
  const accOnlyFromShot = x.acc && !x.src.some((s) => s[0] === x.acc)

  return (
    <article className="flex flex-col gap-2">
      <Poster item={x} badges />

      <h3 className="mt-1 text-[15px] leading-tight font-bold sm:text-base">
        {x.ru}
        {x.orig && x.orig !== x.ru && <span className="font-medium text-muted-foreground"> ({x.orig})</span>}
      </h3>

      <div className="text-[13px] text-muted-foreground">
        <b className="font-semibold text-soft">{x.creator || "—"}</b> · {x.year || "год не установлен"}
        {x.countries.length > 0 && ` · ${x.countries.join(", ")}`}
      </div>

      {x.genres.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {x.genres.map((g) => (
            <span key={g} className="rounded-md bg-muted px-2 py-0.5 text-xs text-soft">
              {g}
            </span>
          ))}
        </div>
      )}

      {x.desc && (
        <p
          title="Нажмите, чтобы развернуть"
          onClick={() => setExpanded(!expanded)}
          className={cn("cursor-pointer text-[13px] leading-snug text-soft", !expanded && "line-clamp-2 sm:line-clamp-3")}
        >
          {x.desc}
        </p>
      )}

      {x.mention && <div className={note}>Проходящее упоминание</div>}
      {x.check && <div className={cn(note, "text-destructive")}>В исходном списке помечено как требующее проверки</div>}
      {x.shot ? (
        <div className={note}>Со скрина: {x.shot.replace(/[:/]/g, " / ")}</div>
      ) : (
        !x.src.length && <div className={note}>Добавлено вручную, не из сохранёнок</div>
      )}

      <div className="mt-auto flex flex-wrap items-center gap-x-2.5 gap-y-1 pt-1 text-[13px]">
        {x.src.map(([handle, url]) => (
          <span key={url} className="inline-flex max-w-full flex-wrap items-center gap-x-1.5">
            <a href={url} target="_blank" rel="noopener" className="py-1 font-bold break-all text-primary hover:underline">
              {handle} ↗
            </a>
            <AccountFilterButton account={handle} onPick={onPickAccount} />
          </span>
        ))}
        {accOnlyFromShot && (
          <span className="inline-flex max-w-full flex-wrap items-center gap-x-1.5">
            <span className="py-1 font-bold break-all text-primary">{x.acc}</span>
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
      className="cursor-pointer rounded-md bg-muted px-[7px] py-0.5 text-[11px] text-muted-foreground hover:text-primary"
    >
      все
    </button>
  )
}
