import { config } from "@/lib/config"
import { normalize, type Item, type ItemRow } from "@/lib/items"

const PAGE = 1000

function rest(path: string, range?: string) {
  const { supabaseUrl, supabaseAnonKey } = config
  if (!supabaseUrl || !supabaseAnonKey) throw new Error("Не заданы SUPABASE_URL и SUPABASE_ANON_KEY")
  return fetch(`${supabaseUrl}/rest/v1/${path}`, {
    headers: {
      apikey: supabaseAnonKey,
      Authorization: `Bearer ${supabaseAnonKey}`,
      ...(range ? { Range: range } : {}),
    },
  })
}

/** Читает всю таблицу items постранично через REST API Supabase */
export async function loadItems(): Promise<Item[]> {
  const rows: ItemRow[] = []
  for (let from = 0; ; from += PAGE) {
    const r = await rest("items?select=*&order=id.asc", `${from}-${from + PAGE - 1}`)
    if (!r.ok) throw new Error(`Supabase ответил ${r.status}`)
    const page: ItemRow[] = await r.json()
    rows.push(...page)
    if (page.length < PAGE) break
  }
  return rows.map(normalize)
}

/**
 * Названия подборок из таблицы collections: ссылка на пост → название.
 * Таблица необязательная (supabase/collections.sql): без неё подборки получают запасные названия.
 */
export async function loadCollectionTitles(): Promise<Map<string, string>> {
  try {
    const r = await rest("collections?select=post_url,title")
    if (!r.ok) return new Map()
    const rows: { post_url: string; title: string }[] = await r.json()
    return new Map(rows.map((x) => [x.post_url, x.title]))
  } catch {
    return new Map()
  }
}
