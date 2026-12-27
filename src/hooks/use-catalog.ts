import { useEffect, useState } from "react"
import { loadCollectionTitles, loadItems } from "@/lib/api"
import { buildCollections, type Collection } from "@/lib/collections"
import { loadCovers } from "@/lib/covers"
import type { Item } from "@/lib/items"

export interface Catalog {
  items: Item[]
  collections: Collection[]
}

type State = { status: "loading" } | { status: "error"; error: string } | ({ status: "ready" } & Catalog)

export function useCatalog() {
  const [state, setState] = useState<State>({ status: "loading" })

  useEffect(() => {
    let cancelled = false
    Promise.all([loadItems(), loadCollectionTitles()])
      .then(([items, titles]) => {
        if (cancelled) return
        setState({ status: "ready", items, collections: buildCollections(items, titles) })
        loadCovers(items)
      })
      .catch((e: Error) => !cancelled && setState({ status: "error", error: e.message }))
    return () => {
      cancelled = true
    }
  }, [])

  return state
}
