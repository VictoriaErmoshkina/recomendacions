import { useEffect, useRef } from "react"
import { XIcon } from "lucide-react"
import { ItemCard } from "@/components/item-card"
import { Button } from "@/components/ui/button"
import type { Collection } from "@/lib/collections"
import { countLabel } from "@/lib/items"

interface Props {
  collection: Collection
  onClose: () => void
  onPickAccount: (account: string) => void
}

/** Открытая подборка: все записи из одного поста */
export function CollectionPanel({ collection: c, onClose, onPickAccount }: Props) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    ref.current?.scrollIntoView({ behavior: "smooth", block: "start" })
  }, [c.id])

  return (
    <section
      ref={ref}
      id="collection"
      aria-labelledby="collection-title"
      className="mt-6 scroll-mt-4 rounded-[28px] bg-[#13131a] p-5 sm:p-8"
    >
      <div className="mb-6 flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div className="flex min-w-0 flex-col gap-1.5">
          <span className="text-[13px] font-bold text-primary">
            {c.account} · {countLabel(c.items)}
          </span>
          <h2 id="collection-title" className="font-display text-xl font-bold sm:text-[26px]">
            {c.title}
          </h2>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="secondary" className="h-10 rounded-xl font-bold">
            <a href={c.url} target="_blank" rel="noopener">
              Исходный пост ↗
            </a>
          </Button>
          <Button variant="secondary" size="icon" onClick={onClose} aria-label="Закрыть подборку" className="size-10 rounded-xl">
            <XIcon />
          </Button>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-[repeat(auto-fill,minmax(190px,1fr))] sm:gap-x-4">
        {c.items.map((x) => (
          <ItemCard key={x.id} item={x} onPickAccount={onPickAccount} />
        ))}
      </div>
    </section>
  )
}
