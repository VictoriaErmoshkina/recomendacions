import { config } from "@/lib/config"
import { normalize, type Item, type ItemRow } from "@/lib/items"

const PAGE = 1000

/** Читает всю таблицу items постранично через REST API Supabase */
export async function loadItems(): Promise<Item[]> {
  const { supabaseUrl, supabaseAnonKey } = config
  if (!supabaseUrl || !supabaseAnonKey) throw new Error("Не заданы SUPABASE_URL и SUPABASE_ANON_KEY")

  const rows: ItemRow[] = []
  for (let from = 0; ; from += PAGE) {
    const r = await fetch(`${supabaseUrl}/rest/v1/items?select=*&order=id.asc`, {
      headers: {
        apikey: supabaseAnonKey,
        Authorization: `Bearer ${supabaseAnonKey}`,
        Range: `${from}-${from + PAGE - 1}`,
      },
    })
    if (!r.ok) throw new Error(`Supabase ответил ${r.status}`)
    const page: ItemRow[] = await r.json()
    rows.push(...page)
    if (page.length < PAGE) break
  }
  return rows.map(normalize)
}
