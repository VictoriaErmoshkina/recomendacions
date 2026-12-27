import { Poster } from "@/components/poster"
import { Button } from "@/components/ui/button"
import type { Collection } from "@/lib/collections"
import { countLabel } from "@/lib/items"

interface Props {
  collection: Collection
  onOpen: () => void
}

/** Подборка дня — большой блок наверху страницы */
export function FeaturedCollection({ collection: c, onOpen }: Props) {
  const preview = c.items.slice(0, 6).map((x) => x.ru)
  const rest = c.items.length - preview.length
  const [left, center, right] = c.items

  return (
    <section
      aria-label="Подборка дня"
      className="flex flex-wrap items-center gap-10 overflow-hidden rounded-[28px] bg-[linear-gradient(120deg,#1a2346_0%,#3a1c4a_55%,#7a2b3a_100%)] p-6 sm:p-14"
    >
      <div className="flex min-w-0 flex-[1_1_100%] flex-col gap-5 sm:flex-[1_1_440px]">
        <span className="self-start rounded-full bg-primary px-3 py-1.5 text-xs font-bold tracking-wide text-primary-foreground uppercase">
          Подборка из поста · {countLabel(c.items)}
        </span>
        <h1 className="font-display text-[30px] leading-[1.02] font-extrabold tracking-[-0.03em] [overflow-wrap:anywhere] sm:text-[56px]">
          {c.title}
        </h1>
        <p className="text-[15px] text-[#dcdce6]">
          <b className="text-white">{c.account}</b> · сохранено из Instagram
        </p>
        <p className="max-w-[32em] text-base leading-relaxed text-[#dcdce6] sm:text-[17px]">
          {preview.join(", ")}
          {rest > 0 && ` и ещё ${rest}`}.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button onClick={onOpen} className="h-12 rounded-[14px] bg-foreground px-5.5 text-[15px] font-bold text-background hover:bg-foreground/90">
            Открыть подборку
          </Button>
          <Button asChild variant="ghost" className="h-12 rounded-[14px] bg-white/12 px-5.5 text-[15px] font-bold hover:bg-white/20">
            <a href={c.url} target="_blank" rel="noopener">
              Исходный пост ↗
            </a>
          </Button>
        </div>
      </div>

      {center && (
        <div aria-hidden className="relative hidden h-[340px] min-w-[300px] flex-[0_1_380px] sm:block">
          {left && <Poster item={left} className="absolute top-10 left-0 w-[170px] -rotate-8 shadow-2xl" titleClassName="text-base" />}
          {right && <Poster item={right} className="absolute top-10 right-0 w-[170px] rotate-8 shadow-2xl" titleClassName="text-base" />}
          <Poster item={center} className="absolute top-0 left-1/2 w-[200px] -translate-x-1/2 shadow-2xl" titleClassName="text-2xl" />
        </div>
      )}
    </section>
  )
}
