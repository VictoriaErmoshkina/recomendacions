import type { Item } from "@/lib/items"

/** Пост, из которого в каталоге меньше записей, подборкой не считается — он есть только в общей ленте */
export const MIN_COLLECTION_SIZE = 3

export interface Collection {
  /** короткий код поста из ссылки — для адреса #c=… */
  id: string
  url: string
  account: string
  title: string
  items: Item[]
}

/** «https://www.instagram.com/reel/Db_Wv7oRLFX/» → «Db_Wv7oRLFX» */
export const postId = (url: string) => url.replace(/\/+$/, "").split("/").pop() ?? url

/**
 * Запасное название, пока для поста нет строки в таблице collections:
 * первое предложение самого частого описания среди записей поста («Подборка уютных осенних фильмов 90-х…»)
 */
export function fallbackTitle(items: Item[], account: string) {
  const counts = new Map<string, number>()
  for (const x of items) if (x.desc) counts.set(x.desc, (counts.get(x.desc) ?? 0) + 1)
  const desc = [...counts].sort((a, b) => b[1] - a[1])[0]?.[0]
  const sentence = desc?.split(/(?<=[.!?])\s/)[0].replace(/[.!?]+$/, "").trim()
  if (!sentence) return `Подборка ${account}`
  return sentence.length > 90 ? `${sentence.slice(0, 88).trimEnd()}…` : sentence
}

/** Группирует записи по исходным постам; titles — названия из таблицы collections по ссылке на пост */
export function buildCollections(items: Item[], titles: Map<string, string>): Collection[] {
  const byPost = new Map<string, { account: string; items: Item[] }>()
  for (const x of items) {
    for (const [account, url] of x.src) {
      const group = byPost.get(url) ?? { account, items: [] }
      group.items.push(x)
      byPost.set(url, group)
    }
  }
  return [...byPost]
    .filter(([, g]) => g.items.length >= MIN_COLLECTION_SIZE)
    .map(([url, g]) => ({
      id: postId(url),
      url,
      account: g.account,
      title: titles.get(url) || fallbackTitle(g.items, g.account),
      items: g.items,
    }))
    .sort((a, b) => b.items.length - a.items.length || a.title.localeCompare(b.title, "ru"))
}

export type CollectionSort = "size" | "account"

export const COLLECTION_SORT_LABEL: Record<CollectionSort, string> = {
  size: "Самые большие",
  account: "По аккаунтам",
}

export function sortCollections(list: Collection[], sort: CollectionSort) {
  if (sort === "size") return list
  return [...list].sort((a, b) => a.account.localeCompare(b.account) || b.items.length - a.items.length)
}

/** Подборка дня для главного блока: меняется раз в сутки, из самых больших */
export function featuredCollection(list: Collection[], date = new Date()) {
  const big = list.filter((c) => c.items.length >= 8)
  const pool = big.length ? big : list
  if (!pool.length) return undefined
  const day = Math.floor(date.getTime() / 86_400_000)
  return pool[day % pool.length]
}
