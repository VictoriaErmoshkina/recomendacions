import { useState } from "react"
import { useCover } from "@/hooks/use-cover"
import { placeholderGradient, TYPE_LABEL, type Item } from "@/lib/items"
import { cn } from "@/lib/utils"

interface Props {
  item: Item
  className?: string
  /** класс подписи на заглушке, пока обложка не загрузилась */
  titleClassName?: string
  /** метка типа и флажок «требует проверки» */
  badges?: boolean
}

/** Обложка 2:3; пока картинки нет — градиент с названием */
export function Poster({ item, className, titleClassName, badges = false }: Props) {
  const url = useCover(item.id)
  const [loaded, setLoaded] = useState("")
  const [failed, setFailed] = useState("")
  const has = !!url && loaded === url

  return (
    <div
      className={cn("relative aspect-[2/3] overflow-hidden rounded-2xl", className)}
      style={{ background: placeholderGradient(item.ru + item.type) }}
    >
      {url && failed !== url && (
        <img
          src={url}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          onLoad={() => setLoaded(url)}
          onError={() => setFailed(url)}
          className={cn("absolute inset-0 size-full object-cover opacity-0 transition-opacity duration-400", has && "opacity-100")}
        />
      )}
      {!has && (
        <span
          className={cn(
            "absolute inset-x-3.5 bottom-3.5 font-display text-lg leading-[1.05] font-bold [overflow-wrap:anywhere] text-white",
            titleClassName,
          )}
        >
          {item.ru}
        </span>
      )}
      {badges && (
        <div className="absolute inset-x-3 top-3 flex justify-between gap-2">
          <span className="rounded-md bg-black/55 px-2 py-0.5 text-[11px] font-bold text-white backdrop-blur-sm">
            {TYPE_LABEL[item.type]}
          </span>
          {item.check && (
            <span className="rounded-md bg-destructive px-[7px] py-0.5 text-[11px] font-bold text-white" title="Требует проверки">
              !
            </span>
          )}
        </div>
      )}
    </div>
  )
}
