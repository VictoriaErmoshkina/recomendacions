import type { Item } from "@/lib/items"

/* Обложки: Википедия + Open Library, кэш в localStorage. Пустая строка — искали и не нашли. */

const CACHE_KEY = "saved-covers-v1"

let cache: Record<number, string> = {}
try {
  cache = JSON.parse(localStorage.getItem(CACHE_KEY) || "{}")
} catch {
  /* приватный режим или битый JSON — работаем без кэша */
}

const listeners = new Map<number, Set<() => void>>()

function setCover(id: number, url: string) {
  cache[id] = url
  listeners.get(id)?.forEach((fn) => fn())
}

function saveCache() {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache))
  } catch {
    /* переполнение или запрет хранилища */
  }
}

export const getCover = (id: number) => cache[id] || ""

export function subscribeCover(id: number, fn: () => void) {
  let set = listeners.get(id)
  if (!set) listeners.set(id, (set = new Set()))
  set.add(fn)
  return () => {
    set.delete(fn)
  }
}

type Lang = "ru" | "en"

interface WikiPage {
  title: string
  thumbnail?: { source: string }
}

interface WikiResponse {
  query?: {
    pages?: WikiPage[]
    normalized?: { from: string; to: string }[]
    redirects?: { from: string; to: string }[]
  }
}

const wikiApi = (lang: Lang, params: Record<string, string | number>): Promise<WikiResponse> =>
  fetch(
    `https://${lang}.wikipedia.org/w/api.php?` +
      new URLSearchParams({
        action: "query",
        format: "json",
        origin: "*",
        formatversion: "2",
        redirects: "1",
        prop: "pageimages",
        piprop: "thumbnail",
        pithumbsize: "500",
        pilicense: "any",
        ...Object.fromEntries(Object.entries(params).map(([k, v]) => [k, String(v)])),
      }),
  ).then((r) => r.json())

/** Точный поиск по подсказке wiki («en:Aftersun»), пачками по 40 заголовков */
async function byTitles(lang: Lang, items: { id: number; title: string }[]) {
  for (let i = 0; i < items.length; i += 40) {
    const part = items.slice(i, i + 40)
    try {
      const { query } = await wikiApi(lang, { titles: part.map((x) => x.title).join("|") })
      const norm = Object.fromEntries((query?.normalized ?? []).map((n) => [n.from, n.to]))
      const redir = Object.fromEntries((query?.redirects ?? []).map((n) => [n.from, n.to]))
      const img = Object.fromEntries(
        (query?.pages ?? []).filter((p) => p.thumbnail).map((p) => [p.title, p.thumbnail!.source]),
      )
      for (const x of part) {
        let t = norm[x.title] || x.title
        t = redir[t] || t
        if (img[t]) setCover(x.id, img[t])
      }
    } catch {
      /* сеть — попробуем в следующий раз */
    }
  }
}

/** Поиск обложки по названию. null — была ошибка сети (не кэшируем), "" — не нашли */
async function search(x: Item): Promise<string | null> {
  let errors = 0
  const typeWord = { film: "фильм", series: "сериал", book: "книга", show: "шоу" }[x.type]

  if (x.type === "book") {
    try {
      const j = await fetch(
        "https://openlibrary.org/search.json?" + new URLSearchParams({ title: x.orig || x.ru, limit: "3", fields: "cover_i" }),
      ).then((r) => r.json())
      const doc = (j.docs ?? []).find((d: { cover_i?: number }) => d.cover_i)
      if (doc) return `https://covers.openlibrary.org/b/id/${doc.cover_i}-M.jpg`
    } catch {
      errors++
    }
  }

  const enWord = x.type === "film" ? "film" : x.type === "series" ? "TV series" : "book"
  const queries: [Lang, string, string][] = [
    ["ru", `${x.ru} ${typeWord} ${x.ys ?? ""}`, x.ru],
    ["en", `${x.orig || x.ru} ${x.ys ?? ""} ${enWord}`, x.orig || x.ru],
  ]
  for (const [lang, q, title] of queries) {
    try {
      const { query } = await wikiApi(lang, { generator: "search", gsrsearch: q, gsrlimit: 1 })
      const page = query?.pages?.[0]
      // первое значимое слово названия должно быть в заголовке статьи — отсекаем случайные совпадения
      const key = title.toLowerCase().split(/[\s,.:;!?()«»]+/).find((w) => w.length > 2) ?? ""
      if (page?.thumbnail && page.title.toLowerCase().includes(key)) return page.thumbnail.source
    } catch {
      errors++
    }
  }
  return errors ? null : ""
}

let started = false

/** Догружает недостающие обложки для всех записей; вызывается один раз после загрузки данных */
export async function loadCovers(items: Item[]) {
  for (const x of items) if (x.coverUrl) setCover(x.id, x.coverUrl)
  if (started) return
  started = true

  const need = items.filter((x) => !(x.id in cache))
  const hinted = (lang: Lang) =>
    need.filter((x) => x.wiki.startsWith(`${lang}:`)).map((x) => ({ id: x.id, title: x.wiki.slice(3) }))
  await Promise.all([byTitles("en", hinted("en")), byTitles("ru", hinted("ru"))])
  saveCache()

  const rest = need.filter((x) => !cache[x.id] && !x.check && !/гайд|воркбук|кулинария|религия/.test(x.genres.join()))
  let k = 0
  const worker = async () => {
    while (k < rest.length) {
      const x = rest[k++]
      const url = await search(x)
      if (url !== null) setCover(x.id, url)
    }
  }
  await Promise.all([worker(), worker(), worker(), worker()])
  saveCache()
}
