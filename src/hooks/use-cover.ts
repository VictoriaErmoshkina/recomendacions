import { useCallback, useSyncExternalStore } from "react"
import { getCover, subscribeCover } from "@/lib/covers"

/** URL обложки; компонент перерисуется, когда обложка найдётся */
export function useCover(id: number) {
  const subscribe = useCallback((fn: () => void) => subscribeCover(id, fn), [id])
  return useSyncExternalStore(subscribe, () => getCover(id))
}
