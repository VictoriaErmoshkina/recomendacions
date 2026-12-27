export type ItemType = "film" | "series" | "book" | "show"

/** Строка таблицы public.items (см. supabase/schema.sql) */
export interface ItemRow {
  id: number
  type: ItemType
  ru: string
  orig: string | null
  creator: string | null
  year: string | null
  ys: number | null
  genres: string[] | null
  countries: string[] | null
  descr: string | null
  src: [string, string][] | null
  acc: string | null
  shot: string | null
  mention: boolean | null
  needs_check: boolean | null
  wiki: string | null
  cover_url: string | null
}

/** Нормализованная запись для фронта: без null, со списком аккаунтов */
export interface Item {
  id: number
  type: ItemType
  ru: string
  orig: string
  creator: string
  year: string
  ys: number | null
  genres: string[]
  countries: string[]
  desc: string
  /** [аккаунт, ссылка на пост] */
  src: [string, string][]
  acc: string
  shot: string
  mention: boolean
  check: boolean
  wiki: string
  coverUrl: string
  /** все аккаунты: из ссылок и со скрина */
  accounts: string[]
}

export const ITEM_TYPES: ItemType[] = ["film", "series", "book", "show"]

export const TYPE_LABEL: Record<ItemType, string> = {
  film: "Фильм",
  series: "Сериал",
  book: "Книга",
  show: "Шоу/подкаст",
}

export const TYPE_PLURAL: Record<ItemType | "all", string> = {
  all: "Все",
  film: "Фильмы",
  series: "Сериалы",
  book: "Книги",
  show: "Шоу и подкасты",
}

export function normalize(x: ItemRow): Item {
  const src = x.src ?? []
  const acc = x.acc ?? ""
  return {
    id: x.id,
    type: x.type,
    ru: x.ru,
    orig: x.orig ?? "",
    creator: x.creator ?? "",
    year: x.year ?? "",
    ys: x.ys,
    genres: x.genres ?? [],
    countries: x.countries ?? [],
    desc: x.descr ?? "",
    src,
    acc,
    shot: x.shot ?? "",
    mention: !!x.mention,
    check: !!x.needs_check,
    wiki: x.wiki ?? "",
    coverUrl: x.cover_url ?? "",
    accounts: [...new Set([...src.map((s) => s[0]), ...(acc ? [acc] : [])])],
  }
}

/** Автор не указан или указан заглушкой — такие уходят в конец при сортировке по автору */
export const noCreator = (c: string) =>
  !c || /^(не установлен|—|автор поста|автор не указан|составитель)/.test(c)

/** Пары цветов для градиента-заглушки, пока обложка не найдена */
const GRADIENTS: [string, string][] = [
  ["#f5b56b", "#3a1c4a"],
  ["#5b6cff", "#1a2346"],
  ["#3f8a6a", "#0e2a20"],
  ["#d9653b", "#3a160b"],
  ["#b0456b", "#3a0f20"],
  ["#2f8fa0", "#0b262b"],
  ["#c9a23b", "#3a2c0b"],
  ["#8f3a8f", "#240b24"],
  ["#9a2617", "#2a0b07"],
  ["#4a7bd1", "#0f1d3a"],
  ["#6c6cd9", "#17173a"],
  ["#4b5563", "#111827"],
]

/** Стабильный градиент заглушки обложки */
export function placeholderGradient(s: string) {
  let h = 0
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0
  const [from, to] = GRADIENTS[h % GRADIENTS.length]
  return `linear-gradient(160deg, ${from} 0%, ${to} 100%)`
}

/** Русское множественное число: plural(3, ["фильм", "фильма", "фильмов"]) → «фильма» */
export function plural(n: number, [one, few, many]: [string, string, string]) {
  const m10 = n % 10
  const m100 = n % 100
  if (m10 === 1 && m100 !== 11) return one
  if (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) return few
  return many
}

export const TYPE_FORMS: Record<ItemType, [string, string, string]> = {
  film: ["фильм", "фильма", "фильмов"],
  series: ["сериал", "сериала", "сериалов"],
  book: ["книга", "книги", "книг"],
  show: ["шоу", "шоу", "шоу"],
}

/** «11 фильмов · 1 сериал» */
export function countLabel(items: Item[]) {
  return ITEM_TYPES.map((t) => {
    const n = items.filter((x) => x.type === t).length
    return n ? `${n} ${plural(n, TYPE_FORMS[t])}` : ""
  })
    .filter(Boolean)
    .join(" · ")
}
