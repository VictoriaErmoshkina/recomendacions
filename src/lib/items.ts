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

const PALETTE = ["#1d2bd8", "#14110f", "#7a1f3d", "#0e5e5a", "#5b3b8c", "#8a4b12", "#23415f", "#3d5a1e", "#9a2617", "#30343f"]

/** Стабильный цвет заглушки обложки */
export function placeholderColor(s: string) {
  let h = 0
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return PALETTE[h % PALETTE.length]
}
