import { Poster } from "@/components/poster"
import type { Collection } from "@/lib/collections"
import { countLabel } from "@/lib/items"
import { cn } from "@/lib/utils"

interface Props {
  collection: Collection
  active: boolean
  onOpen: () => void
}

export function CollectionCard({ collection: c, active, onOpen }: Props) {
  const [left, center, right] = c.items
  const rest = c.items.length - 4

  return (
    <article className={cn("flex flex-col gap-3.5 rounded-3xl bg-card p-5 ring-primary transition-shadow", active && "ring-2")}>
      <button
        type="button"
        onClick={onOpen}
        aria-label={`Открыть подборку «${c.title}»`}
        className="flex h-[150px] cursor-pointer items-center justify-center overflow-hidden rounded-2xl bg-[radial-gradient(circle_at_50%_120%,#2f3350_0%,var(--muted)_70%)]"
      >
        {left && <Poster item={left} className="w-[72px] translate-x-3.5 -rotate-9 rounded-[10px] shadow-xl" titleClassName="hidden" />}
        {center && (
          <Poster
            item={center}
            className="relative z-1 w-[84px] rounded-[10px] shadow-2xl"
            titleClassName="inset-x-2 bottom-2 text-[10px]"
          />
        )}
        {right && <Poster item={right} className="w-[72px] -translate-x-3.5 rotate-9 rounded-[10px] shadow-xl" titleClassName="hidden" />}
      </button>

      <div className="flex items-center justify-between gap-2 text-[13px]">
        <span className="font-bold break-all text-primary">{c.account}</span>
        <span className="text-right text-muted-foreground">{countLabel(c.items)}</span>
      </div>
      <h3 className="font-display text-lg leading-tight font-bold">{c.title}</h3>
      <p className="text-[13px] leading-snug text-muted-foreground">
        {c.items
          .slice(0, 4)
          .map((x) => x.ru)
          .join(", ")}
        {rest > 0 ? ` и ещё ${rest}` : ""}
      </p>
      <div className="mt-auto flex gap-2 text-[13px] font-bold">
        <button
          type="button"
          onClick={onOpen}
          className="flex-1 cursor-pointer rounded-xl bg-accent p-2.5 text-center hover:bg-input"
        >
          {active ? "Открыта" : "Открыть"}
        </button>
        <a href={c.url} target="_blank" rel="noopener" className="rounded-xl bg-accent px-3.5 py-2.5 hover:bg-input">
          Пост ↗
        </a>
      </div>
    </article>
  )
}
