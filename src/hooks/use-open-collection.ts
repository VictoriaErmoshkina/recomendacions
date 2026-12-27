import { useCallback, useEffect, useState } from "react"

/** Открытая подборка хранится в адресе (#c=<код поста>), чтобы ссылкой можно было поделиться */
const read = () => {
  const m = window.location.hash.match(/^#c=(.+)$/)
  return m ? decodeURIComponent(m[1]) : ""
}

export function useOpenCollection() {
  const [id, setId] = useState(read)

  useEffect(() => {
    const sync = () => setId(read())
    window.addEventListener("hashchange", sync)
    return () => window.removeEventListener("hashchange", sync)
  }, [])

  const open = useCallback((next: string) => {
    if (next) window.location.hash = `c=${encodeURIComponent(next)}`
    else history.replaceState(null, "", window.location.pathname + window.location.search)
    setId(next)
  }, [])

  return [id, open] as const
}
