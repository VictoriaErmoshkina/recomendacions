import { useEffect, useState } from "react"
import { loadItems } from "@/lib/api"
import { loadCovers } from "@/lib/covers"
import type { Item } from "@/lib/items"

type State = { status: "loading" } | { status: "error"; error: string } | { status: "ready"; items: Item[] }

export function useItems() {
  const [state, setState] = useState<State>({ status: "loading" })

  useEffect(() => {
    let cancelled = false
    loadItems()
      .then((items) => {
        if (cancelled) return
        setState({ status: "ready", items })
        loadCovers(items)
      })
      .catch((e: Error) => !cancelled && setState({ status: "error", error: e.message }))
    return () => {
      cancelled = true
    }
  }, [])

  return state
}
