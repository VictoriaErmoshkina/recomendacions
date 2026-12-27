import { useDeferredValue, useMemo, useRef } from "react"
import { FilterBar } from "@/components/filter-bar"
import { GenreChips } from "@/components/genre-chips"
import { ItemCard } from "@/components/item-card"
import { SiteHeader } from "@/components/site-header"
import { useFilters } from "@/hooks/use-filters"
import { useItems } from "@/hooks/use-items"
import { baseItems, byFrequency, countBy, filterItems, sortItems } from "@/lib/filters"
import { ITEM_TYPES, type Item } from "@/lib/items"

export default function App() {
  const state = useItems()
  const items = state.status === "ready" ? state.items : []

  return (
    <>
      <SiteHeader items={items} />
      {state.status === "ready" ? (
        <Catalog items={items} />
      ) : (
        <Empty>
          {state.status === "loading" ? "Загружаю список…" : `Не получилось загрузить данные: ${state.error}`}
        </Empty>
      )}
    </>
  )
}

function Catalog({ items }: { items: Item[] }) {
  const [filters, update] = useFilters()
  const barRef = useRef<HTMLDivElement>(null)
  const q = useDeferredValue(filters.q)

  const typeCounts = useMemo(
    () => ({
      all: items.length,
      ...Object.fromEntries(ITEM_TYPES.map((t) => [t, items.filter((x) => x.type === t).length])),
    }) as Record<(typeof ITEM_TYPES)[number] | "all", number>,
    [items],
  )

  // жанры, страны и аккаунты считаются от записей выбранного типа
  const { type, rec, sort } = filters
  const base = useMemo(() => baseItems(items, { type, rec }), [items, type, rec])
  const facets = useMemo(() => {
    const genres = countBy(base, (x) => x.genres)
    const countries = countBy(base, (x) => x.countries)
    const accounts = countBy(base, (x) => x.accounts)
    return {
      genres,
      countries,
      accounts,
      genreList: byFrequency(genres).map((g) => [g, genres.get(g)!] as [string, number]),
      countryList: byFrequency(countries).map((c) => [c, countries.get(c)!] as [string, number]),
      accountList: [...accounts.keys()].sort((a, b) => a.localeCompare(b)).map((a) => [a, accounts.get(a)!] as [string, number]),
    }
  }, [base])

  // выбор, которого нет среди записей текущего типа, не применяется
  const genres = useMemo(() => filters.genres.filter((g) => facets.genres.has(g)), [filters.genres, facets])
  const country = facets.countries.has(filters.country) ? filters.country : ""
  const acc = facets.accounts.has(filters.acc) ? filters.acc : ""

  const shown = useMemo(
    () => sortItems(filterItems(base, { acc, country, genres, q }), sort),
    [base, acc, country, genres, q, sort],
  )

  const pickAccount = (a: string) => {
    update({ acc: a })
    window.scrollTo({ top: barRef.current?.offsetTop ?? 0 })
  }

  const summary = [
    `Показано: ${shown.length}`,
    acc && `аккаунт: ${acc}`,
    country && `страна: ${country}`,
    genres.length > 0 && `жанры: ${genres.join(", ")}`,
  ]
    .filter(Boolean)
    .join(" · ")

  return (
    <>
      <FilterBar
        ref={barRef}
        filters={filters}
        update={update}
        typeCounts={typeCounts}
        countries={facets.countryList}
        accounts={facets.accountList}
        country={country}
        acc={acc}
      />
      <GenreChips
        genres={facets.genreList}
        selected={genres}
        expanded={filters.allG}
        onToggle={(g) => update({ genres: genres.includes(g) ? genres.filter((x) => x !== g) : [...genres, g] })}
        onClear={() => update({ genres: [] })}
        onExpand={(allG) => update({ allG })}
      />
      <div className="mx-auto max-w-[1240px] px-3 pt-2 text-sm text-muted-foreground sm:px-4 sm:pt-3">{summary}</div>
      <main className="mx-auto max-w-[1240px] px-3 pt-3 pb-12 sm:px-4 sm:pt-4 sm:pb-[60px]">
        {shown.length ? (
          <div className="grid grid-cols-1 gap-x-3 gap-y-5 min-[341px]:grid-cols-2 sm:grid-cols-[repeat(auto-fill,minmax(190px,1fr))] sm:gap-x-[18px] sm:gap-y-[26px]">
            {shown.map((x) => (
              <ItemCard key={x.id} item={x} onPickAccount={pickAccount} />
            ))}
          </div>
        ) : (
          <Empty>Ничего не найдено — попробуйте убрать часть фильтров.</Empty>
        )}
      </main>
    </>
  )
}

function Empty({ children }: { children: React.ReactNode }) {
  return <p className="py-15 text-center text-muted-foreground">{children}</p>
}
