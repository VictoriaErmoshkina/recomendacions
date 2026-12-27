import { noCreator, type Item, type ItemType } from "@/lib/items"

export type SortKey = "year-desc" | "year-asc" | "title" | "title-desc" | "creator"

export const SORT_LABEL: Record<SortKey, string> = {
  "year-desc": "Год: сначала новые",
  "year-asc": "Год: сначала старые",
  title: "Название: А → Я",
  "title-desc": "Название: Я → А",
  creator: "Режиссёр / автор: А → Я",
}

export const DEFAULT_SORT: SortKey = "year-desc"

export interface Filters {
  type: ItemType | "all"
  genres: string[]
  q: string
  sort: SortKey
  /** только рекомендации — без проходящих упоминаний */
  rec: boolean
  /** показать все жанры на десктопе */
  allG: boolean
  country: string
  acc: string
}

export const DEFAULT_FILTERS: Filters = {
  type: "all",
  genres: [],
  q: "",
  sort: DEFAULT_SORT,
  rec: false,
  allG: false,
  country: "",
  acc: "",
}

/** Записи после фильтра по типу и «только рекомендации» — от них считаются жанры, страны, аккаунты */
export const baseItems = (items: Item[], f: Pick<Filters, "type" | "rec">) =>
  items.filter((x) => (f.type === "all" || x.type === f.type) && (!f.rec || !x.mention))

/** Сколько раз встречается каждое значение; ключи отсортированы по убыванию частоты */
export function countBy(items: Item[], pick: (x: Item) => string[]) {
  const counts = new Map<string, number>()
  for (const x of items) for (const v of pick(x)) counts.set(v, (counts.get(v) ?? 0) + 1)
  return counts
}

export const byFrequency = (counts: Map<string, number>) =>
  [...counts.keys()].sort((a, b) => counts.get(b)! - counts.get(a)! || a.localeCompare(b, "ru"))

const haystack = (x: Item) =>
  [x.ru, x.orig, x.creator, x.countries.join(" "), x.desc, x.accounts.join(" "), x.shot].join(" ").toLowerCase()

export function filterItems(items: Item[], f: Pick<Filters, "acc" | "country" | "genres" | "q">) {
  const q = f.q.trim().toLowerCase()
  return items.filter(
    (x) =>
      (!f.acc || x.accounts.includes(f.acc)) &&
      (!f.country || x.countries.includes(f.country)) &&
      (!f.genres.length || x.genres.some((g) => f.genres.includes(g))) &&
      (!q || haystack(x).includes(q)),
  )
}

const cmpTitle = (a: Item, b: Item) => a.ru.localeCompare(b.ru, "ru")
const noYear = (a: Item, b: Item) => Number(a.ys == null) - Number(b.ys == null)

const COMPARATORS: Record<SortKey, (a: Item, b: Item) => number> = {
  "year-desc": (a, b) => noYear(a, b) || (b.ys ?? 0) - (a.ys ?? 0) || cmpTitle(a, b),
  "year-asc": (a, b) => noYear(a, b) || (a.ys ?? 0) - (b.ys ?? 0) || cmpTitle(a, b),
  title: cmpTitle,
  "title-desc": (a, b) => cmpTitle(b, a),
  creator: (a, b) =>
    Number(noCreator(a.creator)) - Number(noCreator(b.creator)) ||
    a.creator.localeCompare(b.creator, "ru") ||
    cmpTitle(a, b),
}

export const sortItems = (items: Item[], sort: SortKey) => [...items].sort(COMPARATORS[sort])
