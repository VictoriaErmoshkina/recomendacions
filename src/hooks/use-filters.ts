import { useCallback, useEffect, useState } from "react"
import { DEFAULT_FILTERS, type Filters } from "@/lib/filters"

const STORAGE_KEY = "saved-ui"

function restore(): Filters {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}")
    return { ...DEFAULT_FILTERS, ...saved, genres: Array.isArray(saved.genres) ? saved.genres : [] }
  } catch {
    return DEFAULT_FILTERS
  }
}

/** Состояние фильтров, которое переживает перезагрузку страницы */
export function useFilters() {
  const [filters, setFilters] = useState(restore)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(filters))
    } catch {
      /* хранилище недоступно */
    }
  }, [filters])

  const update = useCallback((patch: Partial<Filters>) => setFilters((f) => ({ ...f, ...patch })), [])

  return [filters, update] as const
}
