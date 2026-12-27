import { useState } from "react"
import { CollectionCard } from "@/components/collection-card"
import { CollectionPanel } from "@/components/collection-panel"
import { Button } from "@/components/ui/button"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { COLLECTION_SORT_LABEL, sortCollections, type Collection, type CollectionSort } from "@/lib/collections"
import { plural } from "@/lib/items"

/** Сколько подборок видно до «Ещё» */
const INITIAL = 8

interface Props {
  collections: Collection[]
  openId: string
  onOpen: (id: string) => void
  onPickAccount: (account: string) => void
}

export function CollectionsSection({ collections, openId, onOpen, onPickAccount }: Props) {
  const [sort, setSort] = useState<CollectionSort>("size")
  const [all, setAll] = useState(false)
  const sorted = sortCollections(collections, sort)
  const open = collections.find((c) => c.id === openId)
  // открытая подборка всегда видна в сетке, даже если она за пределами первых восьми
  const visible = all ? sorted : sorted.filter((c, i) => i < INITIAL || c.id === openId)
  const hidden = sorted.length - visible.length

  return (
    <section id="collections" aria-labelledby="collections-title" className="mt-14 scroll-mt-4">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div>
          <h2 id="collections-title" className="font-display text-2xl font-bold tracking-tight sm:text-[30px]">
            Подборки из сохранённых постов
          </h2>
          <p className="mt-1.5 text-[15px] text-muted-foreground">
            Каждый пост — отдельная подборка: всё, что в нём советовали, на одной странице
          </p>
        </div>
        <ToggleGroup
          type="single"
          aria-label="Порядок подборок"
          value={sort}
          onValueChange={(v) => v && setSort(v as CollectionSort)}
          className="gap-1.5"
        >
          {(Object.keys(COLLECTION_SORT_LABEL) as CollectionSort[]).map((k) => (
            <ToggleGroupItem
              key={k}
              value={k}
              className="h-9 rounded-full! bg-muted px-3.5 text-sm font-semibold text-soft data-[state=on]:bg-foreground data-[state=on]:text-background"
            >
              {COLLECTION_SORT_LABEL[k]}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>

      <div className="grid grid-cols-1 gap-4 min-[560px]:grid-cols-2 sm:grid-cols-[repeat(auto-fill,minmax(270px,1fr))]">
        {visible.map((c) => (
          <CollectionCard key={c.id} collection={c} active={c.id === openId} onOpen={() => onOpen(c.id)} />
        ))}
      </div>

      {(hidden > 0 || all) && (
        <div className="mt-6 flex justify-center">
          <Button variant="secondary" onClick={() => setAll(!all)} className="h-12 rounded-[14px] px-7 text-[15px] font-bold">
            {all ? "Свернуть" : `Ещё ${hidden} ${plural(hidden, ["подборка", "подборки", "подборок"])}`}
          </Button>
        </div>
      )}

      {open && <CollectionPanel collection={open} onClose={() => onOpen("")} onPickAccount={onPickAccount} />}
    </section>
  )
}
