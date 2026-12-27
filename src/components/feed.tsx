import { useDeferredValue, useMemo, useState } from "react"
import { FilterBar } from "@/components/filter-bar"
import { GenreChips } from "@/components/genre-chips"
import { ItemCard } from "@/components/item-card"
import { Button } from "@/components/ui/button"
import { baseItems, byFrequency, countBy, filterItems, sortItems, type Filters } from "@/lib/filters"
import { ITEM_TYPES, type Item, type ItemType } from "@/lib/items"

/** Сколько карточек добавляет «Показать ещё» */
const PAGE = 48

interface Props {
  items: Item[]
  filters: Filters
  update: (patch: Partial<Filters>) => void
  onPickAccount: (account: string) => void
}

/** Лента всех рекомендаций с фильтрами и сортировкой */
export function Feed({ items, filters, update, onPickAccount }: Props) {
  const q = useDeferredValue(filters.q)
  const { type, rec, sort } = filters

  const typeCounts = useMemo(
    () =>
      ({
        all: items.length,
        ...Object.fromEntries(ITEM_TYPES.map((t) => [t, items.filter((x) => x.type === t).length])),
      }) as Record<ItemType | "all", number>,
    [items],
  )

  // жанры, страны и аккаунты считаются от записей выбранного типа
  const base = useMemo(() => baseItems(items, { type, rec }), [items, type, rec])
  const facets = useMemo(() => {
    const genres = countBy(base, (x) => x.genres)
    const countries = countBy(base, (x) => x.countries)
    const accounts = countBy(base, (x) => x.accounts)
    const pairs = (counts: Map<string, number>, keys: string[]) => keys.map((k) => [k, counts.get(k)!] as [string, number])
    return {
      genres,
      countries,
      accounts,
      genreList: pairs(genres, byFrequency(genres)),
      countryList: pairs(countries, byFrequency(countries)),
      accountList: pairs(accounts, [...accounts.keys()].sort((a, b) => a.localeCompare(b))),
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

  // при смене фильтров лента снова начинается с первой страницы
  const resetKey = [type, rec, sort, acc, country, genres.join("|"), q].join("\n")
  const [more, setMore] = useState({ key: resetKey, n: PAGE })
  const limit = more.key === resetKey ? more.n : PAGE

  const summary = [
    `Показано: ${shown.length}`,
    acc && `аккаунт: ${acc}`,
    country && `страна: ${country}`,
    genres.length > 0 && `жанры: ${genres.join(", ")}`,
  ]
    .filter(Boolean)
    .join(" · ")

  return (
    <section id="feed" aria-labelledby="feed-title" className="mt-16 scroll-mt-4 sm:mt-[72px]">
      <h2 id="feed-title" className="font-display text-2xl font-bold tracking-tight sm:text-[30px]">
        Все рекомендации
      </h2>
      <p className="mt-1.5 mb-4 text-[15px] text-muted-foreground">
        Единая лента из всех постов и скринов — с фильтрами и сортировкой
      </p>

      <FilterBar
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
      <p className="mt-3.5 text-sm text-muted-foreground">{summary}</p>

      {shown.length ? (
        <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-[repeat(auto-fill,minmax(210px,1fr))] sm:gap-x-[18px] sm:gap-y-8">
          {shown.slice(0, limit).map((x) => (
            <ItemCard key={x.id} item={x} onPickAccount={onPickAccount} />
          ))}
        </div>
      ) : (
        <p className="py-15 text-center text-muted-foreground">Ничего не найдено — попробуйте убрать часть фильтров.</p>
      )}

      {shown.length > limit && (
        <div className="mt-8 flex justify-center">
          <Button
            variant="secondary"
            onClick={() => setMore({ key: resetKey, n: limit + PAGE })}
            className="h-12 rounded-[14px] px-7 text-[15px] font-bold"
          >
            Показать ещё · {shown.length - limit}
          </Button>
        </div>
      )}
    </section>
  )
}
